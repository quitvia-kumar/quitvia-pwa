const C='quitvia-v4.14';
const CORE=['./','index.html','manifest.json','icons/icon-192.png','icons/icon-512.png','legal.html','landing.html'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>Promise.all(CORE.map(a=>c.add(a))))
  // Only take over once every core asset is cached; a failed install
  // leaves the previous worker/cache serving the app.
  .then(()=>self.skipWaiting())
  .catch(err=>{caches.delete(C);throw err})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(e.request.mode==='navigate'){
    // SPA fallback is for navigations only.
    e.respondWith(fetch(e.request).then(r=>{
      if(!r.ok)throw new Error('bad response');
      const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});return r;
    }).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
  }else{
    e.respondWith(caches.match(e.request).then(m=>{
      const net=fetch(e.request).then(r=>{
        if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});}
        return r;
      }).catch(()=>m||Response.error());
      return m||net;
    }));
  }
});
