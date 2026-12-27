const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const storage=fs.readFileSync(require('node:path').join(__dirname,'../storage.js'),'utf8');
const cache=new Map([['chordsheet_songs','PRIVATE'],['rubichord_songs','[]']]);
let nextId=0;
const ctx={
 uid:()=>String(++nextId), GRIP_NAME_RE:/^[A-Za-z0-9 #/+-]+$/, SECTION_TYPES:['Verse','Chorus'],ALL_KEYS:['C','G','Am'],
 validGrip:g=>g.name==='Am',normalizeImportedImage:async()=>'',STORAGE_KEY:'rubichord_songs',FOLDERS_KEY:'rubichord_folders',SETLIST_KEY:'rubichord_setlists',cleanSetlist:x=>x&&x.id?x:null,GRIP_STORAGE:'rubichord_custom_grips_v1',
 DEFAULT_CHORD_COLORS:{C:'#abcdef'},VIEW_KEY:'rubichord_catalog_wall',COVER_KEY:'rubichord_cover',LAST_SONG_KEY:'rubichord_last_song',CHORD_GRAYSCALE_KEY:'rubichord_mono',
 FONT_KEY:'rubichord_font_size',CP_AUTO_KEY:'rubichord_cp_auto',DIAGRAM_KIND_KEY:'rubichord_player_diagram_kind_v72',PEDAL_KEY:'rubichord_pedal',JAM_DUR_KEY:'rubichord_jam_duration',JAM_DUR_MODE_KEY:'rubichord_jam_dur_mode',
 HISTORY_KEY:'rubichord_chord_history',KNOWN_KEY:'rubichord_known_chords',RECENT_KEY:'rubichord_recent',FOLDER_STATE_KEY:'rubichord_folder_state',
 localStorage:{get length(){return cache.size},key:i=>[...cache.keys()][i],getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)},
 Blob,Uint8Array,atob
};
vm.createContext(ctx);vm.runInContext(storage,ctx);
(async()=>{
 const s={id:'x',title:'Own exercise',key:'G',sections:[{id:'y',type:'Verse',label:'Verse',lines:[{id:'z',text:'My original words',chords:[{id:'c',chord:'G',charIndex:0}]}]}],sourceUrl:'https://example.invalid/',image:'https://example.invalid/'};
 const cleaned=await ctx.rcSanitizeSong(s);
 assert.equal(cleaned.sections[0].lines[0].chords[0].chord,'G');assert.equal(cleaned.sourceUrl,undefined);assert.equal(cleaned.image,undefined);
 const data={version:1,settings:{rubichord_songs:JSON.stringify([s]),chordsheet_songs:'NEVER',rubichord_chordColors:'{"C":"#123456"}'},recordings:[{id:'rec',createdAt:'2026-01-01',base64:'AQID',mime:'audio/webm'}]};
 const ready=await ctx.rcValidateBackup(data);assert.equal(ready.count,1);assert.equal(ready.recordings[0].blob.size,3);assert.equal(ready.next.chordsheet_songs,undefined);
 const merged=ctx.rcMergeLibrary({rubichord_songs:'[]'},ready,[],'keep');assert.equal(cache.get('chordsheet_songs'),'PRIVATE');assert.equal(JSON.parse(merged.values.rubichord_songs)[0].title,'Own exercise');
 const same=ctx.rcMergeLibrary(merged.values,ready,merged.recordings,'keep');assert.equal(JSON.parse(same.values.rubichord_songs).length,1);assert.equal(same.recordings.length,1);
 const copied=ctx.rcMergeLibrary(merged.values,ready,merged.recordings,'copy');assert.equal(JSON.parse(copied.values.rubichord_songs).length,2);assert.equal(copied.recordings.length,2);
 const without=await ctx.rcValidateBackup({...data,version:2,includesAudio:false,recordings:[]});assert.equal(without.includesAudio,false);
 const pedal=await ctx.rcValidateBackup({...data,settings:{...data.settings,rubichord_midi:'1',rubichord_pedal:JSON.stringify({next:'midi:note21',prev:'key:Enter',play:'<b>x</b>',other:'key:a'})}});
 assert.deepEqual(JSON.parse(pedal.next.rubichord_pedal),{next:'midi:note21',prev:'key:Enter'});assert.equal(pedal.next.rubichord_midi,undefined);
 await assert.rejects(ctx.rcValidateBackup({...data,version:99}),/Backupformat/);
 await assert.rejects(ctx.rcValidateBackup({...data,recordings:[{id:'rec',base64:'AQID',mime:'text/html'}]}),/Aufnahme/);
 assert.doesNotMatch(html,/SongChordNAS|https?:\/\/(?:api\.|fonts\.|itunes\.)|cdn\.jsdelivr/);
 assert.match(html,/id="newSongPanel"/);assert.match(html,/https:\/\/duckduckgo\.com\/\?q=/);assert.match(html,/https:\/\/www\.wikidata\.org\/w\/api\.php/);assert.doesNotMatch(html,/SongChordNAS|importBrowserUrl|searchWithAI|autoImport|api\.openai\.com/);
 console.log('Local backup: schema, song cleanup, media bytes, invalid media and version rejection, isolated storage.');
})().catch(err=>{console.error(err);process.exitCode=1;});
