const cacheName='tempo-v1'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','style.css','app.js','plan.js','landscape.svg','icon.svg','app.webmanifest'])))
self.onfetch=e=>e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
