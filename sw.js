const SCOPE=self.registration.scope;
const PREFIX='rubichord:'+SCOPE+':';
const CACHE=PREFIX+'0.11.1';
const FILES=['./','index.html','library-store.js?v=4','storage.js?v=14','help.js?v=11','manifest.json?v=2','icon.svg?v=2','icon-192.png?v=2','icon-180.png?v=2','icon-512.png?v=2','audio/ATTRIBUTION.md','LEGAL.md','SONG_LICENSES.md','audio/sample-manifest.json'];
const ASSETS=new Set(FILES.map(p=>new URL(p,SCOPE).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll([...ASSETS]);
 const manifest=await (await cache.match(new URL('audio/sample-manifest.json',SCOPE))).json();
 await cache.addAll(manifest.files.map(f=>new URL(f.path,SCOPE).href));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(SCOPE))return;
 if(req.mode==='navigate' && (url.pathname===new URL(SCOPE).pathname||url.pathname===new URL('index.html',SCOPE).pathname)){
   e.respondWith(caches.open(CACHE).then(async c=>await c.match(new URL('index.html',SCOPE))||fetch(req)));return;
 }
 if(ASSETS.has(url.href)||/^audio\/(piano|guitar-acoustic|guitar-electric|guitar-nylon|xylophone)\/[A-G]s?\d\.mp3$/.test(url.pathname.slice(new URL(SCOPE).pathname.length)))
   e.respondWith(caches.open(CACHE).then(async c=>await c.match(req)||fetch(req)));
});
