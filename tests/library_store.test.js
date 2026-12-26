const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../library-store.js'),'utf8');
const map=new Map([['rubichord_songs','[{"id":"own","title":"Exercise","image":"data:image/png;base64,AAAA"}]'],['rubichord_darkmode','light'],['unrelated','unchanged']]);
let state=null,fail=false,corrupt=false;
function tab(){
 const localStorage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const ctx={Blob,window:{localStorage,sessionStorage:{getItem:()=>null}},console,mockRead:async()=>state,mockWrite:async(values,expected,recordings,verified)=>{
  if(fail)throw Error('quota');
  if((state?.revision||0)!==expected)throw Error('anderen Fenster');
  state={revision:expected+1,values:{...values},migrationVerified:verified??true};
  if(corrupt&&!verified)state.values.rubichord_songs='[]';
  return state.revision;
 }};
 vm.createContext(ctx);vm.runInContext(source,ctx);vm.runInContext('rcReadState=mockRead;rcWriteState=mockWrite;',ctx);
 return s=>vm.runInContext(s,ctx);
}
(async()=>{
 const original=map.get('rubichord_songs');
 fail=true;let run=tab();await run('rcInitialize()');assert.equal(run('rcFallback'),true);assert.equal(run('rcStore.getItem("rubichord_songs")'),original);
 assert.equal(map.has('rubichord_migration_v03'),false);
 fail=false;corrupt=true;run=tab();await run('rcInitialize()');assert.equal(run('rcFallback'),true);assert.equal(run('rcStore.getItem("rubichord_songs")'),original);assert.equal(map.has('rubichord_migration_v03'),false);
 corrupt=false;run=tab();await run('rcInitialize()');assert.equal(run('rcFallback'),false);
 assert.equal(state.migrationVerified,true);assert.equal(map.get('rubichord_songs'),original);assert.equal(map.get('unrelated'),'unchanged');
 assert.equal(JSON.parse(map.get('rubichord_migration_v03')).counts.images,1);
 assert.throws(()=>run('rcVerifyMigration({rubichord_songs:"[]",rubichord_darkmode:"light"},{rubichord_songs:"[]",rubichord_darkmode:"dark"})'),/Rückvergleich/);
 const second=tab();await second('rcInitialize()');
 run('rcStore.setItem("rubichord_darkmode","dark")');await run('rcFlush()');
 second('rcStore.setItem("rubichord_darkmode","other")');await assert.rejects(second('rcFlush()'),/Notfallmodus/);
 assert.equal(state.values.rubichord_darkmode,'dark');assert.equal(map.get('rubichord_darkmode'),'light');assert.equal(second('rcFallbackPersisted'),true);
 fail=true;run('rcStore.setItem("rubichord_darkmode","blue")');await assert.rejects(run('rcFlush()'),/Notfallmodus/);
 assert.notEqual(run('rcFallbackKey'),second('rcFallbackKey'));
 assert.equal(JSON.parse(map.get(run('rcFallbackKey'))).values.rubichord_darkmode,'blue');
 assert.equal(JSON.parse(map.get(second('rcFallbackKey'))).values.rubichord_darkmode,'other');
 assert.throws(()=>run('rcStore.setItem("unrelated","changed")'),/Fremder Speicher/);
 console.log('Library store: verified migration, interrupted retry, untouched originals, fallback copies and isolated stale tabs.');
})().catch(e=>{console.error(e);process.exitCode=1;});
