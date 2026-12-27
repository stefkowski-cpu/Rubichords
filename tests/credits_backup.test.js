const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'), storage=fs.readFileSync(require('node:path').join(__dirname,'../storage.js'),'utf8');
const slice=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const ctx={uid:()=>Math.random().toString(36).slice(2),GRIP_NAME_RE:/^[A-G][#b]?(?:m|7)?$/,SECTION_TYPES:['Verse','Chorus'],ALL_KEYS:['G','C','F','D','Em','Am']};
vm.createContext(ctx);
vm.runInContext(slice('const CREDIT_FIELDS=','function songFolderIds(')+slice('const STARTER_KEY','function ensureStarterGroup(')+slice('function noteToSemitone(','\n}\n')+'\n}\n'+slice('function parseChordRoot(','\n}\n')+'\n}\n'+storage.slice(0,storage.indexOf('async function rcMediaTx')),ctx);
(async()=>{
 let original=vm.runInContext('starterSong(STARTER_DEFS[0])',ctx);
 let first=await ctx.rcSanitizeSong(JSON.parse(JSON.stringify(original)));
 assert.equal(first.bundledId,original.bundledId);assert.deepEqual(JSON.parse(JSON.stringify(first.credits)),JSON.parse(JSON.stringify(original.credits)));
 let again=await ctx.rcSanitizeSong(JSON.parse(JSON.stringify(first)));
 assert.equal(again.bundledId,original.bundledId);assert.deepEqual(JSON.parse(JSON.stringify(again.credits)),JSON.parse(JSON.stringify(original.credits)));
 // Umgestimmt bleibt es eine Vorlage, auch wenn die Kennung schon einmal verloren ging
 const up={C:'D',F:'G',G:'A'},tuned=JSON.parse(JSON.stringify(original));tuned.key='D';tuned.sections.forEach(s=>s.lines.forEach(l=>l.chords.forEach(c=>{c.chord=up[c.chord[0]]+c.chord.slice(1);})));delete tuned.bundledId;
 assert.equal((await ctx.rcSanitizeSong(JSON.parse(JSON.stringify(tuned)))).bundledId,original.bundledId);
 tuned.sections[0].lines[0].chords[0].chord='F';assert.equal((await ctx.rcSanitizeSong(tuned)).bundledId,undefined,'ein einzelner anderer Akkord ist eine eigene Fassung');
 original.sections[0].lines[0].text='Geänderter selbst geschriebener Text';
 let altered=await ctx.rcSanitizeSong(original);assert.equal(altered.bundledId,undefined);
 let own=await ctx.rcSanitizeSong({...original,id:'own-song',credits:{music:'Example',lyrics:'Example',arrangement:'Own',source:'Own',rights:'own',copyright:'Test'},folderIds:['f','g']});
 assert.deepEqual(JSON.parse(JSON.stringify(own.folderIds)),['f','g']);assert.equal(own.credits.copyright,'Test');
 console.log('Credits and bundled identity: songfile/backup sanitizer round-trip, edited template not protected, multi-folder preserved.');
})().catch(e=>{console.error(e);process.exit(1)});
