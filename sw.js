/* MOEX Terminal PWA: офлайн-кэш оболочки; данные — всегда из сети */
const CACHE='moex-terminal-v17';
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
  /* данные (свечи, цены, список акций) — только сеть, без кэша SW */
  if(u.pathname.indexOf('/data/')>=0)return;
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
  /* остальное (иконки и т.п.) — cache-first */
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request)));
});
