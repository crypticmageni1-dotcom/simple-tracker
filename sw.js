const CACHE_NAME="mtracker-v3";
const FILES=["./","./index.html","./farmers.html","./css/style.css","./js/auth.js","./js/app.js","./js/autopilot.js","./manifest.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(response=>{if(e.request.method==="GET"&&response.status===200){const copy=response.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,copy))}return response}).catch(()=>caches.match("./index.html"))) )});
