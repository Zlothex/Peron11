/* çevrimdışı oynama: internet varsa yenisini al, yoksa kayıtlıyı aç. Müzikler oyun açıldıktan sonra arkada kaydedilir. */
const C='peron11-v10',D=['./','index.html','manifest.json','icon.png','icon-192.png'],M=['ana','kosu','fabrika','final','defter','kasaba','istanbul','tren','munih','yurt','telefon','arsiv','yol'].map(a=>'muzik/'+a+'.mp3').concat(['istanbul','ruhr','maden1','maden2','maden3','maden4','yurt','ders','evler','ford','kadinlar','paydos','doktor','sirkeci1','sirkeci2','ucak','munih1','munih2'].map(a=>'gorsel/'+a+'.jpg'));
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(D)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('peron11-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='muzik')e.waitUntil(caches.open(C).then(c=>Promise.all(M.map(m=>c.match(m).then(r=>r||c.add(m)).catch(()=>{})))))});
const muzikMi=u=>u.includes('/muzik/');
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const ag=()=>fetch(e.request).then(r=>{if(r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
if(muzikMi(e.request.url))return e.respondWith(caches.match(e.request).then(r=>r||ag()));
e.respondWith(ag().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
