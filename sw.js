/* MTSS PWA: офлайн-кэш, страница — сначала из сети */
const CACHE='mtss-pwa-v2';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-512-maskable.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  let u;try{u=new URL(e.request.url);}catch(err){return;}
  if(u.origin!==location.origin)return;
  /* страница — network-first: обновления сайта видны сразу */
  if(e.request.mode==='navigate'||u.pathname.endsWith('index.html')){
    e.respondWith(
      fetch(e.request).then(r=>{
        const c=r.clone();caches.open(CACHE).then(cc=>cc.put(e.request,c));
        return r;
      }).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html')))
    );
    return;
  }
  /* остальное — cache-first */
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
