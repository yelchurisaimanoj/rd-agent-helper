const CACHE='rd-shell-v14';
const ASSETS=['./','./index.html','./styles-v7.css?v=14','./app-v7.js?v=14','./ui.js?v=14','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
const ASSET_PATHS=['/','index.html','app.js','styles.css','app-v7.js','styles-v7.css','ui.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];

// Cache the shell for offline use, but never store an empty or failed response.
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(function(u){
    return fetch(u,{cache:'reload'}).then(function(r){
      if(!r||!r.ok)return;
      return r.clone().text().then(function(t){ if(t&&t.length)c.put(u,r); });
    }).catch(function(){});
  }))));
});

// A new cache name drops the previous shell, so a bad cached copy cannot survive an update.
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));})
    .then(function(){return self.clients.claim();}));
});

// Network first, revalidating with the host; the cache is only a fallback when the network fails.
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(!ASSET_PATHS.some(function(p){return url.pathname.endsWith(p);}))return;
  if(url.pathname.endsWith('config.js'))return;
  e.respondWith(
    fetch(e.request,{cache:'no-cache'}).then(function(r){
      if(r&&r.ok)return r;
      return caches.match(e.request).then(function(c){return c||r;});
    }).catch(function(){
      return caches.match(e.request).then(function(c){
        return c||new Response('Offline',{status:503,statusText:'Offline',headers:{'Content-Type':'text/plain'}});
      });
    })
  );
});
