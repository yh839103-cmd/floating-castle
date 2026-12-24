const C='castle-v20-3d';
const FILES=['./','./index.html','./js/data.js','./js/engine.js','./js/world.js','./js/actors.js','./js/combat.js','./js/ui.js','./js/story.js','./js/create.js','./js/live.js','./js/life.js','./js/main.js','./js/r3d.js','./js/r3d-models.js','./js/r3d-foes.js','./js/r3d-world.js','./js/r3d-mat.js','./js/r3d-post.js','./js/r3d-items.js','./js/r3d-map.js','./js/ui-rich.js','./js/net.js','./css/ui.css','./js/vendor/three.js','./assets/models.bin','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});return r}).catch(()=>caches.match(e.request)))});
