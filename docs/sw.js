/* 여등모 GPS 기록: 한 번 열어 둔 페이지와 지도 조각을 휴대폰에 저장해서 산에서 신호가 약해도 열리게 함 */
const APP='ydm-gps-app-v2',MAP='ydm-gps-map-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','help.html','help/1.jpg','help/2.jpg','help/3.jpg','help/4.jpg','help/5a.jpg','help/5.jpg'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==APP&&k!==MAP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/map/')){e.respondWith(caches.open(MAP).then(async c=>{const hit=await c.match(q);if(hit)return hit;const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}));return}
 e.respondWith(fetch(q).then(r=>{if(r.ok){const cl=r.clone();caches.open(APP).then(c=>c.put(q,cl))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))))});
