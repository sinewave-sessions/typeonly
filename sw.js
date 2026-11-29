// Offline-first: serve from cache instantly, refresh the cache in the background.
const C='typeonly-v4', FILES=['./','index.html','manifest.json','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin) return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const hit=await cache.match(req,{ignoreSearch:true}) || (req.mode==='navigate' ? await cache.match('index.html') : undefined);
    const net=fetch(req).then(r=>{ if(r&&r.ok) cache.put(req,r.clone()); return r; }).catch(()=>null);
    if(hit){ e.waitUntil(net); return hit; }
    return (await net) || new Response('Offline',{status:503});
  })());
});
