const CACHE='deck-opener-v3';
const FILES=['./','./index.html',
'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js',
'https://cdn.jsdelivr.net/npm/fzstd@0.1.1/umd/index.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE)
  .then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'}))))
  .then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(k=>Promise.all(k.filter(n=>n.startsWith('deck-opener-')&&n!=CACHE).map(n=>caches.delete(n))))
  .then(()=>self.clients.claim())));
// Page: newest copy when online, saved copy when offline. Libraries: saved copy first.
self.addEventListener('fetch',e=>{
  const saved=()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}));
  e.respondWith(e.request.mode=='navigate'
    ?fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(!r.ok)return saved().then(s=>s||r);const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(saved)
    :saved().then(r=>r||fetch(e.request)));
});
