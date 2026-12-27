const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const first=html.indexOf('// CC0 metadata from Wikidata'),last=html.indexOf('function clearNewSongQuery()',first);
const calls=[];let fail=false;
const claim=id=>({rank:'normal',mainsnak:{datavalue:{value:{id}}}});
const label=value=>({labels:{en:{value}}});
const ctx={URL,URLSearchParams,Date,AbortController,Map,Set,JSON,fetch:async (url,options)=>{
 const u=new URL(url),q=u.searchParams;calls.push([q,options]);assert.equal(u.origin,'https://www.wikidata.org');assert.equal(options.credentials,'omit');
 if(fail)return {ok:false,status:429,headers:{get:()=> '120'}};
 let data;
 if(q.get('action')==='query')data={query:{search:[{title:'Q100'},{title:'bad'}]}};
 else if(q.get('ids')==='Q100')data={entities:{Q100:{...label('Orbit'),claims:{P175:[claim('Q200')]}}}};
 else if(q.get('ids')==='Q200')data={entities:{Q200:label('Test Artist')}};
 else throw Error('unexpected '+q);
 return {ok:true,status:200,json:async()=>data};
}};
vm.createContext(ctx);vm.runInContext(html.slice(first,last),ctx);
const run=s=>vm.runInContext(s,ctx),json=v=>JSON.parse(JSON.stringify(v));
(async()=>{
 const items=json(await run("researchWikidataSongs('Orbit','Test Artist',new AbortController().signal)"));
 assert.deepEqual(items,[{title:'Orbit',artist:'Test Artist',local:false}]);
 assert.match(calls[0][0].get('srsearch'),/haswbstatement:P31=Q7366/);
 assert.equal(calls.length,3);
 assert.deepEqual(json(run("researchLocalMatches([{title:'Étoile',artist:'Test Artist'}],'etoile artist')")),[{title:'Étoile',artist:'Test Artist',local:true}]);
 assert.equal(run("researchMergeHits([{title:'Orbit',artist:'Test Artist'}],[{title:'Orbit',artist:'Test Artist'}]).length"),1);
 fail=true;await assert.rejects(run("researchWikidataSongs('Test','',new AbortController().signal)"),/429/);assert(run('researchBackoff>Date.now()+100000'));
 assert.match(html,/650\)/);assert.match(html,/researchAbort\?\.abort\(\)/);
 console.log('Wikidata: mocked search, title/performer only, deduplication, 429 backoff, abort/debounce.');
})().catch(e=>{console.error(e);process.exitCode=1});
