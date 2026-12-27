'use strict';
// RubiChord's independent local data and backup format.
const RC_LIMIT=120*1024*1024, RC_FILE_LIMIT=180*1024*1024;
const rcText=(v,n=100000)=>typeof v==='string'?v.slice(0,n):'';
const rcSafeId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
function rcId(v){return rcSafeId(v)?v:uid();}
function rcChord(c){
  if(!c||typeof c.chord!=='string'||!(GRIP_NAME_RE.test(c.chord)||(typeof isValidChord==='function'&&isValidChord(c.chord))))throw Error('Ungültiger Akkord');
  return {id:rcId(c.id),chord:c.chord,charIndex:Math.max(0,Math.min(100000,Math.floor(Number(c.charIndex)||0))),...(typeof validLen==='function'&&validLen(c.len)?{len:c.len}:{}),...(c.newBar===true?{newBar:true}:{}),...(c.wait===true?{wait:true}:{})};
}
// Gleicher Text, gleiche Stellen und jeder Akkord um denselben Abstand verschoben
function rcTunedLike(sections,key,original){
  const pc=n=>{const p=parseChordRoot(n);return p&&typeof noteToSemitone(p.root)==='number'?[noteToSemitone(p.root),p.modifier]:null;};
  const parts=name=>name.split('/').map(pc),a=pc(key||''),b=pc(original.key);
  if(!a||!b||a[1]!==b[1]||sections.length!==original.sections.length)return false;
  const same=(x,y)=>{const p=parts(x),q=parts(y),d=p[0]&&q[0]?(p[0][0]-q[0][0]+12)%12:-1;
    if(d<0||p.length!==q.length)return -1;
    return p.every((v,i)=>v&&q[i]&&(v[0]-q[i][0]+12)%12===d&&v[1]===q[i][1])?d:-1;};
  const want=(a[0]-b[0]+12)%12;
  return sections.every((sec,i)=>{const o=original.sections[i];
    return sec.type===o.type&&sec.label===o.label&&!Object.values(sec._spacerChords||{}).some(v=>v.length)&&sec.lines.length===o.lines.length&&sec.lines.every((l,j)=>{const m=o.lines[j];
      return l.text===m.text&&l.chords.length===m.chords.length&&l.chords.every((c,k)=>c.charIndex===m.chords[k].charIndex&&same(c.chord,m.chords[k].chord)===want);});});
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
    return {id:rcId(sec.id),type:SECTION_TYPES.includes(sec.type)?sec.type:'Verse',label:rcText(sec.label,160),lines,_spacerChords:sp,...(typeof METERS!=='undefined'&&METERS[sec.meter]?{meter:sec.meter}:{})};
  });
  const result={id:rcId(s.id),title:rcText(s.title,300)||'Importierter Song',artist:rcText(s.artist,300),key:ALL_KEYS.includes(s.key)?s.key:'C',
    bpm: Number.isFinite(s.bpm)&&s.bpm>0?s.bpm:null,createdAt:Number.isFinite(Date.parse(s.createdAt))?new Date(s.createdAt).toISOString():new Date().toISOString(),
    notes:rcText(s.notes),sections,history:Array.isArray(s.history)?s.history.slice(-100).filter(x=>x&&typeof x==='object').map(h=>({timestamp:rcText(h.timestamp,50),category:rcText(h.category,200),detail:rcText(h.detail,1000)})):[]};
  if(Array.isArray(s.folderIds)){result.folderIds=[...new Set(s.folderIds.filter(rcSafeId))];result.folderId=result.folderIds[0]||null;}
  else if(Object.prototype.hasOwnProperty.call(s,'folderId'))result.folderId=rcSafeId(s.folderId)?s.folderId:null;
  if(typeof normalizeCredits==='function'&&normalizeCredits(s.credits))result.credits=normalizeCredits(s.credits);
  // Auch ohne Kennung erkennen: fruehere Backups verloren sie nach dem Transponieren
  if(typeof STARTER_DEFS!=='undefined'&&STARTER_DEFS.some(d=>s.id==='starter-song-'+d.slug)){
    const def=STARTER_DEFS.find(d=>s.id==='starter-song-'+d.slug);
    const original=starterSong(def);
    // Tonart und Kapo sind Spieleinstellungen: Eine umgestimmte Vorlage bleibt eine Vorlage
    if(rcTunedLike(result.sections,s.key,original)&&s.title===original.title&&s.artist===original.artist){
      result.bundledId=def.slug;result.credits=original.credits;
    }
  }
  if(typeof s.favorite==='boolean')result.favorite=s.favorite;
  if(s.chordLengths===true)result.chordLengths=true;
  if(typeof s.meter==='string'&&/^\d{1,2}\/\d{1,2}$/.test(s.meter))result.meter=s.meter;
  for(const key of ['lineBars','scrollSpeed','chordSec'])if(Number.isFinite(s[key])&&s[key]>0)result[key]=s[key];
  if(Number.isInteger(s.capo)&&s.capo>=0&&s.capo<=11)result.capo=s.capo;
  if(['beat','half','1','2','4'].includes(s.chordEvery))result.chordEvery=s.chordEvery;
  if(Array.isArray(s.customGrips))result.customGrips=s.customGrips.filter(validGrip).map(rcGrip);
  if(typeof s.image==='string'&&s.image.length<=1100000&&/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s.image))result.image=s.image;
  return result;
}
function rcGrip(g){return g.kind==='piano'?{kind:'piano',name:g.name,color:g.color,notes:[...g.notes]}:{name:g.name,color:g.color,frets:[...g.frets],capo:g.capo||0,...(g.barre?{barre:{fret:g.barre.fret,from:g.barre.from,to:g.barre.to}}:{})};}
async function rcMediaTx(mode,op){
 const db=await rcDb();
 if(mode==='readwrite'){if(rcFallback)throw Error('Aufnahmen im Notfallmodus nicht veränderbar');await rcFlush();if(rcLocked)throw Error('Speicher beschäftigt');rcLocked=true;}
 try{return await new Promise((resolve,reject)=>{
  const write=mode==='readwrite',tx=db.transaction(write?['library','recordings']:['recordings'],mode);let req,revision,reason;
  tx.oncomplete=()=>{if(write)rcRevision=revision;resolve(req?.result);};
  tx.onabort=tx.onerror=()=>reject(reason||tx.error||Error('Speicherfehler'));
  const run=()=>{try{req=op(tx.objectStore('recordings'));}catch(e){reason=e;tx.abort();}};
  if(!write){run();return;}
  const lib=tx.objectStore('library'),get=lib.get('state');
  get.onsuccess=()=>{const state=get.result;if(state?.revision!==rcRevision){reason=Error('Bibliothek wurde in einem anderen Fenster geändert');tx.abort();return;}
   revision=rcRevision+1;lib.put({...state,revision});run();};
 });}finally{if(mode==='readwrite')rcLocked=false;}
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
async function rcValidateBackup(data){
  if(![1,2].includes(data.version)||!data.settings||typeof data.settings!=='object'||!Array.isArray(data.recordings))throw Error('Unbekanntes Backupformat');
  const src=data.settings, next={};
 if(Array.isArray(src)||typeof src[STORAGE_KEY]!=='string')throw Error('Songliste im Backup fehlt');
  const parse=(key,defaultValue)=>src[key]===undefined?defaultValue:JSON.parse(src[key]);
  const ss=parse(STORAGE_KEY,[]);if(!Array.isArray(ss))throw Error('Songliste ungültig');
  const cleaned=await Promise.all(ss.map(rcSanitizeSong));
  if(new Set(cleaned.map(s=>s.id)).size!==cleaned.length)throw Error('Doppelte Song-ID');
  next[STORAGE_KEY]=JSON.stringify(cleaned);
  const ff=parse(FOLDERS_KEY,[]);if(!Array.isArray(ff))throw Error('Ordner ungültig');
  next[FOLDERS_KEY]=JSON.stringify(ff.filter(f=>f&&rcSafeId(f.id)).map(f=>({id:f.id,name:rcText(f.name,160),color:/^#[0-9a-f]{6}$/i.test(f.color)?f.color:'#0f3460',...(f.defaultOwn===true?{defaultOwn:true}:{})})));
  const validFolders=new Set(JSON.parse(next[FOLDERS_KEY]).map(f=>f.id));
  for(const s of cleaned){if(Array.isArray(s.folderIds)){s.folderIds=s.folderIds.filter(id=>validFolders.has(id));s.folderId=s.folderIds[0]||null;}else if(s.folderId&&!validFolders.has(s.folderId))s.folderId=null;}
  next[STORAGE_KEY]=JSON.stringify(cleaned);
  next.rubichord_starter_v1='1';
  const sl=parse(SETLIST_KEY,[]);if(!Array.isArray(sl))throw Error('Setlists ungültig');next[SETLIST_KEY]=JSON.stringify(sl.map(cleanSetlist).filter(Boolean));
  const gg=parse(GRIP_STORAGE,[]);if(!Array.isArray(gg))throw Error('Griffe ungültig');next[GRIP_STORAGE]=JSON.stringify(gg.filter(validGrip).map(rcGrip));
  const cc=parse('rubichord_chordColors',{}),colors={...DEFAULT_CHORD_COLORS};
  for(const k of Object.keys(colors))if(/^#[0-9a-f]{6}$/i.test(cc?.[k]))colors[k]=cc[k];
  next.rubichord_chordColors=JSON.stringify(colors);
  const simple=[VIEW_KEY,COVER_KEY,LAST_SONG_KEY,CHORD_GRAYSCALE_KEY,FONT_KEY,CP_AUTO_KEY,DIAGRAM_KIND_KEY,JAM_DUR_KEY,JAM_DUR_MODE_KEY,'rubichord_darkmode','rubichord_theme_other','rubichord_instrument','rubichord_player_sound','rubichord_player_view','rubichord_player_diagram','rubichord_sound_len','rubichord_known_grips','rubichord_known_kind','rubichord_help_seen','rubichord_help_marks','rubichord_research_online','rubichord_edit_grip','rubichord_edit_palette','rubichord_chord_kind','rubichord_grip_key','rubichord_jr_minChordDuration','rubichord_backup_reminder_days','rubichord_backup_last'];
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
    recordings.push({id:r.id,createdAt:Number.isFinite(Date.parse(r.createdAt))?new Date(r.createdAt).toISOString():new Date().toISOString(),blob:new Blob([bytes],{type:r.mime}),meta:rcRecordingMeta(r.meta)});
  }
  return {next,recordings,count:cleaned.length,includesAudio:data.version===1?true:data.includesAudio!==false};
}
function rcRecordingMeta(meta){
 const out={};if(!meta||typeof meta!=='object')return out;
 if(typeof meta.key==='string')out.key=meta.key.slice(0,40);
 if(Number.isFinite(meta.bpm))out.bpm=meta.bpm;
 if(Array.isArray(meta.chordEvents))out.chordEvents=meta.chordEvents.slice(0,100000).filter(e=>e&&typeof e==='object').map(e=>Object.fromEntries(Object.entries(e).filter(([k,v])=>k!=='__proto__'&&k!=='constructor'&&(typeof v==='string'&&v.length<100||typeof v==='number'&&Number.isFinite(v)||typeof v==='boolean'))));
 return out;
}
const rcFormatSize=n=>{const [v,u]=n<1024?[n,'B']:n<1048576?[n/1024,'KB']:n<1073741824?[n/1048576,'MB']:[n/1073741824,'GB'];return v.toLocaleString('de-DE',{maximumFractionDigits:v<100?1:0})+'\u00a0'+u;};
const RC_LAST='rubichord_backup_last',RC_REMINDER='rubichord_backup_reminder_days';
let rcPrepared=null,rcStaged=null,rcRestoreBusy=false,rcPreparing=false;
function openStorageView(){setView('storageView');setHeader('Speicher & Backup',true);setActiveNav('navPrefs');rcRefreshStorage();}
async function rcRefreshStorage(){
 const el=id=>document.getElementById(id);
 rcPaintState();
 el('rcReminder').value=rcStore.getItem(RC_REMINDER)||'7';
 if(rcFallback)el('rcIncludeAudio').checked=false;
 let last;try{last=JSON.parse(rcStore.getItem(RC_LAST)||'null');}catch{}
 el('rcLastBackup').textContent=last&&Number.isFinite(Date.parse(last.at))?'Letzter Export: '+new Date(last.at).toLocaleString('de-DE'):'Noch kein Backup erstellt';
 el('rcBackupInfo').textContent=last?.confirmed?'Datei geschrieben.':last?'Prüfe, ob die Datei an ihrem Ort liegt.':'Speichere die Datei außerhalb der App, zum Beispiel in iCloud Drive.';
 try{const recordings=await rcAllRecordings();el('rcAudioRow').hidden=!recordings.length;el('rcLibraryCount').textContent=songs.length+' Songs · '+recordings.length+' Aufnahmen';el('rcLibrarySize').textContent='Songs und Einstellungen: '+rcFormatSize(rcStoredBytes)+(recordings.length?' · Aufnahmen: '+rcFormatSize(recordings.reduce((n,r)=>n+r.blob.size,0)):'');}catch(e){el('rcLibraryCount').textContent='Aufnahmespeicher nicht verfügbar.';}
 try{const e=await navigator.storage?.estimate?.();el('rcQuotaWrap').hidden=!e?.quota;if(e?.quota){const part=e.usage/e.quota;el('rcQuotaBar').style.width=Math.min(100,100*part)+'%';el('rcQuotaBar').parentElement.hidden=part<.5;el('rcQuotaText').textContent='Mit App und Klängen belegt: '+rcFormatSize(e.usage)+' von etwa '+rcFormatSize(e.quota);}}catch{}
 try{const p=await navigator.storage?.persisted?.();rcPaintProtection(p);}catch{rcPaintProtection();}
 rcRenderRecordings();
 const recovery=document.getElementById('rcRecovery');recovery.hidden=!rcFallback&&!rcRecoveryCopies().length;
 const list=document.getElementById('rcRecoveryList');list.replaceChildren();
 for(const copy of rcRecoveryCopies()){
  const b=document.createElement('button');b.className='btn quiet';b.textContent='Arbeitskopie sichern · '+new Date(copy.at).toLocaleString('de-DE');
  b.onclick=()=>rcDownload(new Blob([JSON.stringify({type:'rubichord-backup',version:2,includesAudio:false,settings:copy.values,recordings:[]})],{type:'application/json'}),'RubiChord-Arbeitskopie-'+copy.at.replace(/[:.]/g,'-')+'.rubichord');list.append(b);
 }
}
async function rcResumeMain(){
 try{
  const state=await rcReadState();if(!state?.migrationVerified)throw Error('Hauptbibliothek noch nicht vollständig migriert.');
  if(!confirm('Zur Hauptbibliothek wechseln? Sichere deine Notfalländerungen zuerst extern. Arbeitskopien bleiben erhalten.'))return;
  if(rcFallback&&!rcFallbackPersisted){rcPersistFallback();if(!rcFallbackPersisted){alert('Arbeitskopie nicht lokal gesichert. Bitte zuerst extern exportieren.');return;}}
  rcSettleCopies();window.sessionStorage.setItem('rubichord_resume_main','1');location.reload();
 }catch(e){alert('Hauptbibliothek nicht verfügbar: '+e.message);}
}
// Schutz vor automatischem Loeschen: true = zugesagt, false = noch nicht, sonst nicht pruefbar
function rcPaintProtection(state,refused){
 const text=document.getElementById('rcPersistence'),btn=document.getElementById('rcProtectBtn');
 text.toggleAttribute('data-ok',state===true);
 text.textContent=state===true?'✓ Vor automatischem Löschen geschützt'
  :state!==false?'Ob dein Browser die Songs schützt, lässt sich hier nicht prüfen. Sichere sie regelmäßig als Backup.'
  :refused?'Der Browser hat den Schutz abgelehnt. Oft klappt es, wenn du RubiChord als App installierst. Bis dahin hilft ein Backup.'
  :'Der Browser darf deine Songs löschen, wenn der Speicherplatz knapp wird.';
 btn.hidden=state!==false;btn.textContent=refused?'Nochmal versuchen':'Songs davor schützen';
}
async function requestDurableStorage(){
 let ok;try{ok=await navigator.storage.persist();}catch{}
 rcPaintProtection(ok,ok===false);
 if(ok)toast('Deine Songs sind jetzt geschützt.');
}
function rcSetReminder(v){if(['0','7','14','30'].includes(v))rcStore.setItem(RC_REMINDER,v);}
function rcCheckReminder(){try{const days=Number(rcStore.getItem(RC_REMINDER)??7);const last=JSON.parse(rcStore.getItem(RC_LAST)||'null');if(days>0&&songs.some(s=>!s.bundledId)&&(!last||Date.now()-Date.parse(last.at)>days*86400000))setTimeout(()=>toast('Tipp: Bibliothek unter Einstellungen → Speicher & Backup sichern.'),1200);}catch{}}
function rcBlobData(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});}
async function rcMakeBackup(includeAudio,emergency=false){
 if(!emergency)await rcFlush();
 const revision=rcRevision,settings=rcSnapshot();
 if(emergency&&typeof songs!=='undefined')settings[STORAGE_KEY]=JSON.stringify(songs);
 const data={type:'rubichord-backup',version:2,exportedAt:new Date().toISOString(),includesAudio:includeAudio,settings,recordings:[]};
 if(includeAudio){
  const items=await rcAllRecordings();
  if(items.reduce((sum,r)=>sum+r.blob.size,0)>RC_LIMIT)throw Error('Audio über 120 MB. Bitte Aufnahmen separat sichern oder Audio abwählen.');
  for(const r of items)data.recordings.push({id:r.id,createdAt:r.createdAt,meta:rcRecordingMeta(r.meta),mime:r.blob.type,base64:await rcBlobData(r.blob)});
 }
 if(!emergency){const state=await rcReadState();if(state?.revision!==revision||rcRevision!==revision||rcPending)throw Error('Bibliothek wurde während der Sicherung geändert. Bitte nochmals vorbereiten.');}
 const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
 if(blob.size>RC_FILE_LIMIT)throw Error('Backup über 180 MB. Audio separat sichern.');
 return new File([blob],'RubiChord-'+(emergency?'Notfall-':'Backup-')+new Date().toISOString().replace(/[:.]/g,'-')+'.rubichord',{type:'application/json'});
}
async function rcExportBackup(){
 if(rcPreparing)return;rcPreparing=true;rcPrepared=null;document.getElementById('rcExportActions').hidden=true;const btn=document.getElementById('rcPrepareBtn');btn.disabled=true;btn.textContent='Backup wird vorbereitet …';
 try{
  if(document.body.dataset.view==='songView'&&flushText()===false)throw Error('Änderungen nicht gespeichert');
  rcPrepared=await rcMakeBackup(document.getElementById('rcIncludeAudio').checked,rcFallback);
  document.getElementById('rcExportFileInfo').textContent=rcPrepared.name+' · '+rcFormatSize(rcPrepared.size);
  document.getElementById('rcSaveFile').hidden=typeof window.showSaveFilePicker!=='function';
  document.getElementById('rcShareFile').hidden=!navigator.share||!navigator.canShare?.({files:[rcPrepared]});
  document.getElementById('rcExportActions').hidden=false;
 }finally{rcPreparing=false;btn.disabled=false;btn.textContent='Jetzt Backup erstellen';}
}
async function rcMarkExport(confirmed){try{if(rcFallback)return;rcStore.setItem(RC_LAST,JSON.stringify({at:new Date().toISOString(),confirmed}));await rcFlush();}catch{}rcRefreshStorage();}
async function rcSavePrepared(){if(!rcPrepared)return;try{const handle=await window.showSaveFilePicker({suggestedName:rcPrepared.name,types:[{description:'RubiChord Backup',accept:{'application/json':['.rubichord']}}]});const writer=await handle.createWritable();await writer.write(rcPrepared);await writer.close();toast('Backup-Datei gespeichert');await rcMarkExport(true);}catch(e){if(e.name!=='AbortError')toast('Datei nicht gespeichert. Teilen oder Download versuchen.');}}
async function rcSharePrepared(){if(!rcPrepared)return;try{await navigator.share({files:[rcPrepared],title:'RubiChord Backup'});toast('Backup an die gewählte App übergeben');await rcMarkExport(false);}catch(e){if(e.name!=='AbortError')toast('Teilen fehlgeschlagen. Download verwenden.');}}
function rcDownloadPrepared(){if(!rcPrepared)return;rcDownload(rcPrepared,rcPrepared.name);toast('Download gestartet – gespeicherte Datei prüfen.');rcMarkExport(false);}
async function rcEmergencyExport(){try{const f=await rcMakeBackup(true,true);rcDownload(f,f.name);}catch(e){try{const f=await rcMakeBackup(false,true);rcDownload(f,f.name);alert('Notfallbackup ohne Audio erstellt. Aufnahmen separat sichern.');}catch(err){alert('Notfallbackup nicht möglich: '+err.message);}}}
async function rcRestoreBackup(data){
 if(data.type!=='rubichord-backup')throw Error('Keine RubiChord-Backupdatei');
 rcStaged=await rcValidateBackup(data);
 document.querySelector('input[name="rcRestoreMode"][value="merge"]').checked=true;
 document.getElementById('rcDuplicateMode').value='keep';document.getElementById('rcRestoreStatus').textContent='';
 document.getElementById('rcRestoreSummary').textContent=rcStaged.count+' Songs · '+rcStaged.recordings.length+' Aufnahmen'+(!rcStaged.includesAudio?' (Audio nicht enthalten; vorhandene Aufnahmen bleiben erhalten)':'');
 document.getElementById('rcRestoreModal').classList.add('visible');
}
function rcCancelRestore(){if(rcRestoreBusy)return;rcStaged=null;document.getElementById('rcRestoreModal').classList.remove('visible');}
function rcMergeLibrary(current,staged,media,strategy){
 const result={...current},read=(obj,key)=>JSON.parse(obj[key]||'[]');
 const songMap=new Map(),ss=read(current,STORAGE_KEY),ff=read(current,FOLDERS_KEY),gg=read(current,GRIP_STORAGE),folderMap=new Map();
 for(const f of read(staged.next,FOLDERS_KEY)){
  const old=ff.find(x=>x.id===f.id);if(!old){ff.push(f);folderMap.set(f.id,f.id);}
  else if(old.name===f.name)folderMap.set(f.id,f.id);
  else{const id=uid();ff.push({...f,id});folderMap.set(f.id,id);}
 }
 for(const s of read(staged.next,STORAGE_KEY)){
  if(Array.isArray(s.folderIds)){s.folderIds=[...new Set(s.folderIds.map(id=>folderMap.get(id)||id).filter(id=>ff.some(f=>f.id===id)))];s.folderId=s.folderIds[0]||null;}
  else if(s.folderId&&folderMap.has(s.folderId))s.folderId=folderMap.get(s.folderId);
  const i=ss.findIndex(x=>x.id===s.id);
  if(i<0)ss.push(s);else if(strategy==='replace'&&!ss[i].bundledId)ss[i]=s;else if(strategy==='copy'){const copy={...s,id:uid(),title:s.title+' (Kopie)'};delete copy.bundledId;ss.push(copy);songMap.set(s.id,copy.id);}
 }
 const ll=read(current,SETLIST_KEY);
 for(const l of read(staged.next,SETLIST_KEY)){for(const x of l.items)if(songMap.has(x.songId))x.songId=songMap.get(x.songId); // Listen aus dem Backup zeigen auf die mitgebrachten Kopien
  const i=ll.findIndex(x=>x.id===l.id);if(i<0)ll.push(l);else if(strategy==='replace')ll[i]=l;else if(strategy==='copy'&&JSON.stringify(ll[i])!==JSON.stringify(l))ll.push({...l,id:uid(),name:l.name+' (Kopie)'});}
 for(const g of read(staged.next,GRIP_STORAGE))if(!gg.some(x=>x.name===g.name&&(x.kind||'guitar')===(g.kind||'guitar')))gg.push(g);
 result[STORAGE_KEY]=JSON.stringify(ss);result[FOLDERS_KEY]=JSON.stringify(ff);result[GRIP_STORAGE]=JSON.stringify(gg);result[SETLIST_KEY]=JSON.stringify(ll);
 const recordings=[...media];for(const r of staged.recordings){const i=recordings.findIndex(x=>x.id===r.id);if(i<0)recordings.push(r);else if(strategy==='replace')recordings[i]=r;else if(strategy==='copy')recordings.push({...r,id:uid()});}
 return {values:result,recordings};
}
async function rcApplyRestore(){
 if(!rcStaged||rcRestoreBusy)return;if(rcFallback){document.getElementById('rcRestoreStatus').textContent='Im Notfallmodus keine Wiederherstellung. Zuerst Arbeitskopie sichern und Hauptbibliothek öffnen.';return;}const mode=document.querySelector('input[name="rcRestoreMode"]:checked').value,strategy=document.getElementById('rcDuplicateMode').value;
 if(mode==='replace'&&!confirm('Aktuelle Bibliothek und Einstellungen ersetzen? Sichere sie vorher in einer eigenen Backup-Datei.'))return;
 rcRestoreBusy=true;let ownsLock=false;const status=document.getElementById('rcRestoreStatus'),apply=document.getElementById('rcRestoreApply'),cancel=document.getElementById('rcRestoreCancel');
 apply.disabled=cancel.disabled=true;status.textContent='Daten werden geprüft und gespeichert …';
 try{
  await rcFlush();if(rcLocked)throw Error('Speicher beschäftigt');rcLocked=true;ownsLock=true;
  const media=await rcAllRecordings();
  const next=mode==='merge'?rcMergeLibrary(rcSnapshot(),rcStaged,media,strategy):{values:rcStaged.next,recordings:rcStaged.includesAudio?rcStaged.recordings:media};
  rcRevision=await rcWriteState(next.values,rcRevision,next.recordings);rcValues=rcOwnValues(next.values);
  try{sessionStorage.removeItem(SONG_EDIT_STORAGE);}catch{}
  rcStaged=null;location.reload();
 }catch(e){status.textContent='Nicht wiederhergestellt – bisherige Daten unverändert: '+e.message;}
 finally{if(ownsLock)rcLocked=false;rcRestoreBusy=false;apply.disabled=cancel.disabled=false;}
}
