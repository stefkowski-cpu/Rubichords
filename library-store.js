'use strict';
// IndexedDB is authoritative only after a verified migration. Legacy keys remain
// unchanged through at least v0.4.0. Emergency working copies are separate.
const RC_DB='rubichord-media-v1', RC_PREFIX='rubichord_', RC_DB_VERSION=2;
const RC_MIGRATED='rubichord_migration_v03',RC_FALLBACK='rubichord_fallback_v03_';
let rcDatabase=null,rcOpening=null,rcValues=Object.create(null),rcRevision=0,rcQueue=Promise.resolve(),
 rcPending=0,rcSaveError=null,rcLocked=false,rcReady=false,rcStoredBytes=0,rcFallback=false,rcFallbackReason='',rcFallbackKey='',rcFallbackPersisted=false;
function rcOwnValues(values){const out=Object.create(null);for(const [k,v] of Object.entries(values||{}))if(k.startsWith(RC_PREFIX)&&k!==RC_MIGRATED&&!k.startsWith(RC_FALLBACK)&&typeof v==='string')out[k]=v;return out;}
function rcReadLegacy(store){const out={};for(let i=0;i<store.length;i++){const k=store.key(i);if(k.startsWith(RC_PREFIX)&&k!==RC_MIGRATED&&!k.startsWith(RC_FALLBACK))out[k]=store.getItem(k);}return out;}
function rcCheckLegacy(values){
 for(const k of ['rubichord_songs','rubichord_folders','rubichord_custom_grips_v1','rubichord_chord_history']){
   if(k in values&&!Array.isArray(JSON.parse(values[k])))throw Error('Ungültiger lokaler Altbestand: '+k);
 }
 if(values.rubichord_chordColors){const c=JSON.parse(values.rubichord_chordColors);if(!c||typeof c!=='object'||Array.isArray(c))throw Error('Ungültige Akkordfarben');}
}
function rcVerifyMigration(expected,actual){
 const a=rcOwnValues(expected),b=rcOwnValues(actual);
 const count=v=>{const songs=JSON.parse(v.rubichord_songs||'[]');return {songs:songs.length,folders:JSON.parse(v.rubichord_folders||'[]').length,grips:JSON.parse(v.rubichord_custom_grips_v1||'[]').length+songs.reduce((n,s)=>n+(Array.isArray(s.customGrips)?s.customGrips.length:0),0),images:songs.filter(s=>!!s.image).length};};
 const ca=count(a),cb=count(b);
 if(JSON.stringify(ca)!==JSON.stringify(cb)||Object.keys(a).length!==Object.keys(b).length||Object.keys(a).some(k=>a[k]!==b[k]))throw Error('Migration: Rückvergleich fehlgeschlagen');
 return ca;
}
function rcDb(){
 if(rcDatabase)return Promise.resolve(rcDatabase);
 if(rcOpening)return rcOpening;
 rcOpening=new Promise((resolve,reject)=>{
  const req=indexedDB.open(RC_DB,RC_DB_VERSION);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('recordings'))db.createObjectStore('recordings',{keyPath:'id'});if(!db.objectStoreNames.contains('library'))db.createObjectStore('library',{keyPath:'id'});};
  req.onerror=()=>reject(req.error||Error('Lokaler Speicher nicht verfügbar'));
  req.onblocked=()=>reject(Error('Bitte alle älteren RubiChord-Fenster schließen und erneut öffnen.'));
  req.onsuccess=()=>{rcDatabase=req.result;rcDatabase.onversionchange=()=>{rcDatabase.close();rcDatabase=null;rcEnterFallback(rcValues,'App wurde aktualisiert. Bitte neu laden.');};resolve(rcDatabase);};
 }).finally(()=>{rcOpening=null;});
 return rcOpening;
}
async function rcReadState(){
 const db=await rcDb();return new Promise((resolve,reject)=>{const tx=db.transaction('library','readonly'),req=tx.objectStore('library').get('state');
 tx.oncomplete=()=>resolve(req.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Bibliothek nicht lesbar'));});
}
// The state and optional recordings change in a single transaction. No partial restore.
async function rcWriteState(values,expected,recordings,migrationVerified=true){
 const db=await rcDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction(recordings===undefined?['library']:['library','recordings'],'readwrite');
  const lib=tx.objectStore('library'), get=lib.get('state');let reason, revision;
  tx.oncomplete=()=>resolve(revision);
  tx.onerror=tx.onabort=()=>reject(reason||tx.error||Error('Daten konnten nicht gespeichert werden'));
  get.onsuccess=()=>{
   try{
    const current=get.result, actual=current?.revision??0;
    if(actual!==expected){reason=Error('Die Bibliothek wurde in einem anderen Fenster geändert. Bitte dieses Fenster sichern und neu laden.');tx.abort();return;}
    revision=actual+1;lib.put({id:'state',revision,values:rcOwnValues(values),migrationVerified,updatedAt:new Date().toISOString()});
    if(recordings!==undefined){const media=tx.objectStore('recordings');media.clear();for(const recording of recordings)media.put(recording);}
   }catch(e){reason=e;tx.abort();}
  };
 });
}
// Bewusst zur Hauptbibliothek gewechselt: Diese Arbeitskopien oeffnen sich nicht mehr von selbst, bleiben aber sicherbar.
const RC_SETTLED='rubichord-erledigte-arbeitskopien';
function rcSettled(){try{const v=JSON.parse(window.localStorage.getItem(RC_SETTLED));return Array.isArray(v)?v:[];}catch{return [];}}
function rcSettleCopies(){try{window.localStorage.setItem(RC_SETTLED,JSON.stringify(rcRecoveryCopies().map(c=>c.key)));}catch{}}
function rcRecoveryCopies(){
 const copies=[];try{const store=window.localStorage;for(let i=0;i<store.length;i++){const k=store.key(i);if(!k?.startsWith(RC_FALLBACK))continue;
 try{const item=JSON.parse(store.getItem(k));rcCheckLegacy(item.values);if(item.values&&typeof item.at==='string')copies.push({...item,key:k});}catch{}}
 }catch{}return copies.sort((a,b)=>b.at.localeCompare(a.at));
}
function rcEnterFallback(values,reason){
 rcFallback=true;rcFallbackPersisted=false;rcFallbackReason=String(reason||'IndexedDB nicht verfügbar');rcSaveError=null;rcReady=true;rcValues=rcOwnValues(values);
 // Unique key per opening, never update another tab's emergency copy.
 if(!rcFallbackKey)rcFallbackKey=RC_FALLBACK+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
 rcStoredBytes=new Blob([JSON.stringify(rcValues)]).size;rcPaintState();
}
async function rcInitialize(){
 let state,legacy={};const copies=rcRecoveryCopies();
 try{
  try{legacy=rcReadLegacy(window.localStorage);rcCheckLegacy(legacy);}catch(e){if(!copies.length)legacy=null;}
  state=await rcReadState();
  if(!state||state.migrationVerified!==true){
   if(!legacy)throw Error('Altbestand nicht lesbar');
   // Pending migrations are overwritten as a single state, never appended.
   try{
    await rcWriteState(legacy,state?.revision??0,undefined,false);
    state=await rcReadState();rcVerifyMigration(legacy,state.values);
    await rcWriteState(state.values,state.revision,undefined,true);
    state=await rcReadState();
    if(state.migrationVerified!==true)throw Error('Migration nicht bestätigt');
    rcVerifyMigration(legacy,state.values);
   }catch(e){
    // Concurrent successful migration may be accepted only if it matches all legacy values.
    const other=await rcReadState().catch(()=>null);
    if(!other?.migrationVerified)throw e;
    rcVerifyMigration(legacy,other.values);state=other;
   }
   try{window.localStorage.setItem(RC_MIGRATED,JSON.stringify({version:3,at:new Date().toISOString(),counts:rcVerifyMigration(legacy,state.values)}));}catch{}
  }
  if(!state?.values||!Number.isInteger(state.revision))throw Error('Bibliothek beschädigt');
  rcCheckLegacy(state.values);rcValues=rcOwnValues(state.values);rcRevision=state.revision;rcReady=true;
  rcStoredBytes=new Blob([JSON.stringify(rcValues)]).size;
  // Do not silently overwrite recovered emergency work, even if IndexedDB works again.
  const settled=rcSettled(),open=copies.filter(c=>!settled.includes(c.key));
  if(open.length&&!window.sessionStorage?.getItem('rubichord_resume_main'))rcEnterFallback(open[0].values,'Notfall-Arbeitskopie vorhanden. Sichere sie extern und führe sie bewusst mit der Hauptbibliothek zusammen.');
  rcPaintState();
 }catch(e){
  if(!legacy&&!copies.length&&!state?.values)throw e;
  rcEnterFallback(copies[0]?.values||(state?.migrationVerified===true?state.values:legacy)||legacy,e.message+' – falls bereits migriert wurde, kann der Altbestand älter sein.');
 }
}
function rcSnapshot(){return {...rcValues};}
function rcStoreChanged(){
 if(!rcReady||rcLocked)throw Error('Bibliothek ist gerade gesperrt');
}
const rcStore={
 get length(){return Object.keys(rcValues).length;},
 key(i){return Object.keys(rcValues)[i]??null;},
 getItem(k){return rcValues[k]??null;},
 setItem(k,v){if(!String(k).startsWith(RC_PREFIX)||k===RC_MIGRATED||k.startsWith(RC_FALLBACK))throw Error('Fremder Speicher');rcStoreChanged();v=String(v);if(rcValues[k]===v)return;rcValues[k]=v;rcScheduleWrite();},
 removeItem(k){if(!String(k).startsWith(RC_PREFIX)||k===RC_MIGRATED||k.startsWith(RC_FALLBACK))throw Error('Fremder Speicher');rcStoreChanged();if(k in rcValues){delete rcValues[k];rcScheduleWrite();}}
};
function rcPersistFallback(){
 try{window.localStorage.setItem(rcFallbackKey,JSON.stringify({at:new Date().toISOString(),values:rcSnapshot()}));rcFallbackPersisted=true;rcSaveError=null;}
 catch(e){rcFallbackPersisted=false;rcSaveError=Error('Notfallkopie passt nicht in den Gerätespeicher. Änderungen nur im Arbeitsspeicher!');}
 rcPaintState();
}
function rcScheduleWrite(){
 if(rcFallback){rcStoredBytes=new Blob([JSON.stringify(rcValues)]).size;rcPersistFallback();return;}
 const snapshot=rcSnapshot();rcPending++;rcPaintState();
 rcQueue=rcQueue.then(async()=>{
  if(rcFallback)return;
  try{rcRevision=await rcWriteState(snapshot,rcRevision);rcStoredBytes=new Blob([JSON.stringify(snapshot)]).size;}
  catch(e){rcEnterFallback(rcValues,e.message);rcPersistFallback();}
 }).finally(()=>{rcPending--;rcPaintState();});
}
async function rcFlush(){await rcQueue;if(rcFallback)throw Error('Notfallmodus: Hauptbibliothek nicht gespeichert. Bitte Notfallkopie exportieren.');if(rcSaveError)throw rcSaveError;}
async function rcRetrySave(){if(rcFallback){rcPersistFallback();return;}await rcQueue;}
function rcPaintState(){
 if(typeof document==='undefined')return;
 const el=document.getElementById('rcSaveStatus'),banner=document.getElementById('rcStorageWarning'),msg=document.getElementById('rcStorageWarningText');
 const label=rcFallback?(rcFallbackPersisted?'Notfallkopie lokal':'Notfallmodus – Hauptbibliothek nicht gespeichert'):rcPending?'Wird gespeichert …':rcReady?'Lokal gespeichert':'Speicher wird geöffnet …';
 if(el){el.textContent=label;el.dataset.state=rcFallback?'error':rcPending?'busy':'ok';}
 if(banner){banner.hidden=!rcFallback;if(msg)msg.textContent=rcFallback?label+' – '+rcFallbackReason+(rcSaveError?' '+rcSaveError.message:''):'';}
}
function rcWhenReady(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else queueMicrotask(fn);}
async function rcBoot(source){
 const overlay=document.getElementById('rcBoot');
 try{
  await rcInitialize();
  const script=document.createElement('script');script.textContent=source;document.body.appendChild(script);
  if(!window.rcAppInitialized)throw Error('App konnte nicht vollständig gestartet werden');
  overlay.hidden=true;
  window.addEventListener('beforeunload',event=>{if(rcPending||(rcFallback&&!rcFallbackPersisted)){event.preventDefault();event.returnValue='';}});
 }catch(e){
  document.getElementById('rcBootStatus').textContent='Bibliothek nicht geöffnet: '+e.message+' Deine Daten bleiben erhalten.';
  document.getElementById('rcBootRetry').hidden=false;
  document.getElementById('rcBootExport').hidden=false;
 }
}
async function rcExportLegacy(){
 try{const state=await rcReadState().catch(()=>null);const values=state?.values||rcReadLegacy(window.localStorage);
 rcDownload(new Blob([JSON.stringify({type:'rubichord-backup',version:2,includesAudio:false,settings:values,recordings:[]})],{type:'application/json'}),'rubichord-notfall-bibliothek.json');
 }catch(e){alert('Notfall-Export fehlgeschlagen: '+e.message);}
}
