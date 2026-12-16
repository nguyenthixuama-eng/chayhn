/* Chơi ngoại tuyến: tải sẵn toàn bộ game khi cài. Có mạng thì luôn lấy bản mới, mất mạng thì dùng bản đã lưu. */
const CACHE='chay-pho-dbb8a99b';
const FILES=['./',
 './index.html',
 './style.css',
 './manifest.json',
 './pwa.js',
 './game.js',
 './ui.js',
 './assets.js',
 './people.js',
 './vehicles.js',
 './street.js',
 './three.min.js',
 './fonts/baloo-2-latin-500-normal.woff2',
 './fonts/baloo-2-latin-700-normal.woff2',
 './fonts/baloo-2-latin-800-normal.woff2',
 './fonts/baloo-2-vietnamese-500-normal.woff2',
 './fonts/baloo-2-vietnamese-700-normal.woff2',
 './fonts/baloo-2-vietnamese-800-normal.woff2',
 './apple-touch-icon.png',
 './icons/icon-192.png',
 './icons/icon-512.png',
 './icons/maskable-192.png',
 './icons/maskable-512.png',
 './icons/apple-touch-icon.png',
 './icons/favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('chay-pho-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
