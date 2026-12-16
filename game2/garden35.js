const cacheName='jian-v35.1',root=new URL('./',self.location).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);await c.addAll(['./','./garden35.webmanifest','./crest35.svg'])
 const files=['spirits/','portraits/','lands/mob','west/yao','west/land'].flatMap((k,i)=>Array.from({length:i===2||i===3?16:13},(_,j)=>k+j+'.webp'))
 for(let j=0;j<files.length;j+=6)await Promise.allSettled(files.slice(j,j+6).map(f=>c.add(f)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET'||!req.url.startsWith(root))return
 const u=new URL(req.url),page=u.pathname===new URL(root).pathname||u.pathname.endsWith('/index.html')
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName),key=page?root:req,old=await cache.match(key)
 if(!page&&old)return old
 try{const response=await fetch(req);if(response.ok)await cache.put(key,response.clone()).catch(()=>{});return response.ok||!old?response:old}catch{return old||Response.error()}
 })())
})