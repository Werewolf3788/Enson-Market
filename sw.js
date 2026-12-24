/* Keeps a copy of the PLU and breaker pages on the phone so they open at once on bad or no wifi.
   Pages: open the saved copy, then fetch the newest one quietly for next time.
   Photos: saved the first time they show, then never downloaded again.
   Sheet data is saved by index.html itself (localStorage). Audio goes straight to the network: Safari asks
   for it in byte ranges, which a saved copy can't answer.
   shortcut: a photo replaced under the same file name keeps its old picture, change CACHE when that happens. */
const CACHE='enson-v1';
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./breakers.html'])))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('enson-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url),page=e.request.mode==='navigate';
  if(e.request.method!=='GET'||u.origin!==location.origin||!(page||/\/images\//i.test(u.pathname)))return;
  const key=u.origin+u.pathname;
  const saved=caches.open(CACHE).then(c=>c.match(key));
  const fresh=()=>fetch(key,page?{cache:'no-cache'}:{}).then(async r=>{
    if(r.ok&&!r.redirected){const copy=r.clone();await caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{})}
    return r});
  if(page){const f=fresh();e.waitUntil(f.catch(()=>{}));e.respondWith(saved.then(r=>r||f))}
  else e.respondWith(saved.then(r=>r||fresh()));
});
