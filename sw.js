const CACHE='myincome-shell-v1.1.10'; const BASE=new URL('./',self.location.href); const shell=['./','index.html','app.mjs?v=1.1.10','api.mjs?v=1.1.10','vault.mjs?v=1.1.10','config.mjs','manifest.webmanifest','icon.svg','settings.svg','apple-touch-icon.png','favicon-32.png','favicon.ico','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('myincome-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==BASE.origin||!u.href.startsWith(BASE.href)||!shell.some(p=>new URL(p,BASE).href===u.href))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});

