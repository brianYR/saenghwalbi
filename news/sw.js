self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mulumpyo-')){const c=await caches.open(k);for(const r of await c.keys())if(r.url.startsWith(self.registration.scope))await c.delete(r)}await self.registration.unregister()})()));
