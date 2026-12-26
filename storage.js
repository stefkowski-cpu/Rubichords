'use strict';
// RubiChord's independent local data and backup format.
const RC_DB='rubichord-media-v1', RC_PREFIX='rubichord_', RC_LIMIT=120*1024*1024;
const rcText=(v,n=100000)=>typeof v==='string'?v.slice(0,n):'';
const rcSafeId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
function rcId(v){return rcSafeId(v)?v:uid();}
function rcChord(c){
  if(!c||typeof c.chord!=='string'||!GRIP_NAME_RE.test(c.chord))throw Error('Ungültiger Akkord');
  return {id:rcId(c.id),chord:c.chord,charIndex:Math.max(0,Math.min(100000,Math.floor(Number(c.charIndex)||0)))};
}
async function rcSanitizeSong(s){
  if(!s||typeof s.title!=='string'||!Array.isArray(s.sections)||s.sections.length>10000)throw Error('Ungültige Songdatei');
  const sections=s.sections.map(sec=>{
    if(!sec||!Array.isArray(sec.lines))throw Error('Ungültiger Abschnitt');
    const lines=sec.lines.map(l=>{
      if(!l||!Array.isArray(l.chords))throw Error('Ungültige Songzeile');
      return {id:rcId(l.id),text:rcText(l.text),chords:l.chords.map(rcChord)};
    });
    const sp={};
    for(const [k,v] of Object.entries(sec._spacerChords||{}))if(/^__(?:pre|post)\d+$/.test(k)&&Array.isArray(v))sp[k]=v.map(rcChord);
    return {id:rcId(sec.id),type:SECTION_TYPES.includes(sec.type)?sec.type:'Verse',label:rcText(sec.label,160),lines,_spacerChords:sp};
  });
  const result={id:rcId(s.id),title:rcText(s.title,300)||'Importierter Song',artist:rcText(s.artist,300),key:ALL_KEYS.includes(s.key)?s.key:'C',
    bpm: Number.isFinite(s.bpm)&&s.bpm>0?s.bpm:null,createdAt:Number.isFinite(Date.parse(s.createdAt))?new Date(s.createdAt).toISOString():new Date().toISOString(),
    notes:rcText(s.notes),sections,history:Array.isArray(s.history)?s.history.slice(-100).filter(x=>x&&typeof x==='object').map(h=>({timestamp:rcText(h.timestamp,50),category:rcText(h.category,200),detail:rcText(h.detail,1000)})):[]};
  if(rcSafeId(s.folderId))result.folderId=s.folderId;
  if(typeof s.favorite==='boolean')result.favorite=s.favorite;
  if(typeof s.meter==='string'&&/^\d{1,2}\/\d{1,2}$/.test(s.meter))result.meter=s.meter;
  for(const key of ['lineBars','scrollSpeed'])if(Number.isFinite(s[key])&&s[key]>0)result[key]=s[key];
  if(Array.isArray(s.customGrips))result.customGrips=s.customGrips.filter(validGrip).map(rcGrip);
  if(s.image){const img=await normalizeImportedImage(s.image);if(img)result.image=img;}
  return result;
}
function rcGrip(g){return g.kind==='piano'?{kind:'piano',name:g.name,color:g.color,notes:[...g.notes]}:{name:g.name,color:g.color,frets:[...g.frets],capo:g.capo||0,...(g.barre?{barre:{fret:g.barre.fret,from:g.barre.from,to:g.barre.to}}:{})};}
function rcDb(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(RC_DB,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('recordings',{keyPath:'id'});
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Speicher blockiert. Andere App-Fenster schließen.'));
  });
}
async function rcMediaTx(mode,op){
  const db=await rcDb();
  try{return await new Promise((resolve,reject)=>{
    const tx=db.transaction('recordings',mode);
    let req;
    tx.oncomplete=()=>resolve(req?.result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Speicherfehler'));
    try{req=op(tx.objectStore('recordings'));}catch(e){tx.abort();reject(e);}
  });}finally{db.close();}
}
const rcAllRecordings=()=>rcMediaTx('readonly',s=>s.getAll());
async function rcSaveRecording(blob,meta={}){
  if(!(blob instanceof Blob)||!blob.size||blob.size>RC_LIMIT)throw Error('Aufnahme zu groß oder leer');
  await rcMediaTx('readwrite',s=>s.put({id:uid(),createdAt:new Date().toISOString(),blob,meta}));
}
let rcAudioUrl='';
function rcShowAudio(blob){
  const el=document.getElementById('rcAudioPreview'),btn=document.getElementById('rcSaveAudio');
  if(rcAudioUrl)URL.revokeObjectURL(rcAudioUrl);
  rcAudioUrl=blob?URL.createObjectURL(blob):'';
  if(el){el.pause();if(rcAudioUrl)el.src=rcAudioUrl;else el.removeAttribute('src');el.hidden=!blob;}
  if(btn)btn.hidden=!blob;
}
async function rcRenderRecordings(){
  const el=document.getElementById('rcRecordingList');if(!el)return;
  el.replaceChildren();
  try{
    const rows=await rcAllRecordings();
    if(!rows.length){el.textContent='Noch keine Audioaufnahmen gespeichert.';return;}
    rows.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
    for(const r of rows){
      const row=document.createElement('div'), label=document.createElement('p');
      label.textContent=new Date(r.createdAt).toLocaleString('de-DE')+' · '+Math.ceil(r.blob.size/1024)+' KB';
      row.append(label);
      const download=document.createElement('button');download.className='btn quiet';download.textContent='Audio speichern';
      download.onclick=()=>rcDownload(r.blob,'rubichord-'+r.id+(/mp4|aac/.test(r.blob.type)?'.m4a':'.webm'));
      const del=document.createElement('button');del.className='btn quiet';del.textContent='Löschen';del.onclick=async()=>{if(confirm('Aufnahme löschen?')){await rcMediaTx('readwrite',s=>s.delete(r.id));rcRenderRecordings();}};
      row.append(download,del);el.append(row);
    }
  }catch{el.textContent='Aufnahmespeicher nicht verfügbar.';}
}
function rcDownload(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function rcSnapshot(){
  const result={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(RC_PREFIX))result[k]=localStorage.getItem(k);}return result;
}
async function requestDurableStorage(){
  try{const p=await navigator.storage?.persist?.();toast(p?'Dauerhafter Speicher bestätigt. Backups bleiben wichtig.':'Browser garantiert keinen dauerhaften Speicher. Bitte Backups erstellen.');}catch{toast('Dauerhafter Speicher nicht verfügbar.');}
}
function rcBlobData(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});}
async function rcExportBackup(){
  if(document.body.dataset.view==='songView'&&flushText()===false)throw Error('Änderungen nicht gespeichert');
  const data={type:'rubichord-backup',version:1,exportedAt:new Date().toISOString(),settings:rcSnapshot(),recordings:[]};
  const items=await rcAllRecordings();
  if(items.reduce((sum,r)=>sum+r.blob.size,0)>RC_LIMIT)throw Error('Aufnahmen zu groß für ein gemeinsames Backup. Bitte einzeln exportieren.');
  for(const r of items)data.recordings.push({id:r.id,createdAt:r.createdAt,meta:r.meta,mime:r.blob.type,base64:await rcBlobData(r.blob)});
  const name='rubichord-backup-'+new Date().toISOString().slice(0,10)+'.json';
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare?.({files:[file]})&&navigator.share){
    try{await navigator.share({files:[file]});toast('Backup bereitgestellt');return;}catch(e){if(e.name==='AbortError')return;}
  }
  rcDownload(blob,name);toast('Backup-Datei bereitgestellt');
}
async function rcValidateBackup(data){
  if(data.version!==1||!data.settings||!Array.isArray(data.recordings))throw Error('Unbekanntes Backupformat');
  const src=data.settings, next={};
  const parse=(key,defaultValue)=>src[key]===undefined?defaultValue:JSON.parse(src[key]);
  const ss=parse(STORAGE_KEY,[]);if(!Array.isArray(ss))throw Error('Songliste ungültig');
  const cleaned=await Promise.all(ss.map(rcSanitizeSong));
  if(new Set(cleaned.map(s=>s.id)).size!==cleaned.length)throw Error('Doppelte Song-ID');
  next[STORAGE_KEY]=JSON.stringify(cleaned);
  const ff=parse(FOLDERS_KEY,[]);if(!Array.isArray(ff))throw Error('Ordner ungültig');
  next[FOLDERS_KEY]=JSON.stringify(ff.filter(f=>f&&rcSafeId(f.id)).map(f=>({id:f.id,name:rcText(f.name,160),color:/^#[0-9a-f]{6}$/i.test(f.color)?f.color:'#0f3460'})));
  const gg=parse(GRIP_STORAGE,[]);if(!Array.isArray(gg))throw Error('Griffe ungültig');next[GRIP_STORAGE]=JSON.stringify(gg.filter(validGrip).map(rcGrip));
  const cc=parse('rubichord_chordColors',{}),colors={...DEFAULT_CHORD_COLORS};
  for(const k of Object.keys(colors))if(/^#[0-9a-f]{6}$/i.test(cc?.[k]))colors[k]=cc[k];
  next.rubichord_chordColors=JSON.stringify(colors);
  const simple=[VIEW_KEY,COVER_KEY,LAST_SONG_KEY,CHORD_GRAYSCALE_KEY,FONT_KEY,CP_AUTO_KEY,DIAGRAM_KIND_KEY,JAM_DUR_KEY,JAM_DUR_MODE_KEY,'rubichord_darkmode','rubichord_instrument','rubichord_player_sound','rubichord_player_view','rubichord_player_diagram','rubichord_edit_grip','rubichord_edit_palette','rubichord_chord_kind','rubichord_grip_key','rubichord_jr_minChordDuration'];
  for(const k of simple)if(typeof src[k]==='string'&&src[k].length<200)next[k]=src[k];
  for(const k of [HISTORY_KEY,KNOWN_KEY,RECENT_KEY,FOLDER_STATE_KEY,'rubichord_jr_recordings']){
    if(typeof src[k]==='string'&&src[k].length<1500000){const value=JSON.parse(src[k]);if(value&&typeof value==='object')next[k]=JSON.stringify(value);}
  }
  // Angelernte Pedal-Signale mitnehmen; der MIDI-Zugriff wird auf jedem Geraet neu erlaubt
  if(typeof src[PEDAL_KEY]==='string'&&src[PEDAL_KEY].length<1000){const p=JSON.parse(src[PEDAL_KEY])||{},own={};
    for(const a of ['next','prev','play'])if(typeof p[a]==='string'&&/^(?:key:[^\x00-\x1f]{1,40}|midi:(?:(?:cc|note|pc)\d{1,3}|start|stop))$/.test(p[a]))own[a]=p[a];
    next[PEDAL_KEY]=JSON.stringify(own);}
  const recordings=[];let total=0;const ids=new Set();
  for(const r of data.recordings){
    if(!r||!rcSafeId(r.id)||ids.has(r.id)||typeof r.base64!=='string'||!/^audio\/[a-z0-9.+-]+(?:;[^<>]*)?$/i.test(r.mime))throw Error('Ungültige Aufnahme');
    ids.add(r.id);total+=r.base64.length;if(total>RC_LIMIT*1.4)throw Error('Backup zu groß');
    const bytes=Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0));
    recordings.push({id:r.id,createdAt:Number.isFinite(Date.parse(r.createdAt))?new Date(r.createdAt).toISOString():new Date().toISOString(),blob:new Blob([bytes],{type:r.mime}),meta:{}});
  }
  return {next,recordings,count:cleaned.length};
}
function rcWriteSnapshot(values){for(const k of Object.keys(rcSnapshot()))localStorage.removeItem(k);for(const [k,v] of Object.entries(values))localStorage.setItem(k,v);}
async function rcRestoreBackup(data){
  const {next,recordings,count}=await rcValidateBackup(data);
  if(!confirm('Backup mit '+count+' Songs und '+recordings.length+' Aufnahmen wiederherstellen? Der aktuelle RubiChord-Datenbestand wird ersetzt.'))return;
  const previous=rcSnapshot();
  try{
    rcWriteSnapshot(next);
    await rcMediaTx('readwrite',s=>{s.clear();for(const r of recordings)s.put(r);});
  }catch(e){rcWriteSnapshot(previous);throw e;}
  location.reload();
}
