const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),html=read('index.html'),src=read('help.js'),sw=read('sw.js');
const store={},opened=[];
const ctx={document:{addEventListener(){},body:{dataset:{view:'listView'},classList:{contains:()=>false,toggle(){}}},getElementById:()=>null,querySelector:()=>null},window:{addEventListener(){}},STARTER_KEY:'starter',rcStore:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},setTimeout:f=>f()};
vm.createContext(ctx);vm.runInContext(src+';openWelcome=()=>{opened.push(1);helpSave(HELP_SEEN_KEY,"1");};',Object.assign(ctx,{opened}));
const get=s=>vm.runInContext(s,ctx);
// Jedes Fragezeichen fuehrt zu einem Thema, jedes Thema steht in der Uebersicht
const topics=new Set(JSON.parse(get('JSON.stringify(Object.keys(HELP_TOPICS))')));
for(const [,k] of html.matchAll(/data-help="([a-z]+)"/g))assert(k==='here'||topics.has(k),'Thema fehlt: '+k);
for(const [,k] of html.matchAll(/helpMark\('([a-z]+)'\)/g))assert(topics.has(k),'Thema fehlt: '+k);
assert.deepEqual(new Set(JSON.parse(get('JSON.stringify(HELP_ORDER.flatMap(g=>g[1]))'))),topics);
for(const k of JSON.parse(get('JSON.stringify(Object.values(HELP_VIEWS))')))assert(topics.has(k));
// Nur beim allerersten Start, nicht fuer bestehende Bibliotheken oder Backups
store.starter='1';ctx.helpInit();assert.equal(opened.length,0);
store.starter='auto';ctx.helpInit();assert.equal(opened.length,1);ctx.helpInit();assert.equal(opened.length,1);
// Offline verfuegbar, im Backup enthalten, keine Netzwerkzugriffe
assert(sw.includes("'help.js?v=10'")&&html.includes('src="help.js?v=10"'));
for(const k of ['rubichord_help_seen','rubichord_help_marks'])assert(read('storage.js').includes(k));
assert.doesNotMatch(src,/fetch\(|XMLHttpRequest|https?:\/\//);
console.log('Help: topics, question marks, first start only, offline.');
