const V="tudien-v20";
const SHELL=["./","index.html","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
const DATA=["data/vi.json","data/zh.json","data/phrases.json","data/hsk.json","data/hv.json","data/emoji.json","data/grammar.json","data/toeic.json","data/quiz.json","data/toeic_quiz.json","data/toeic_guide.json","data/toeic_syn.json","data/toeic_em.json","data/strokes/idx.json","lib/hanzi-writer.min.js"];
self.addEventListener("install",e=>{
  e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(SHELL);for(const u of DATA){try{await c.add(u)}catch(_){}}self.skipWaiting()})());
});
self.addEventListener("activate",e=>{
  e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})());
});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V),u=new URL(e.request.url),shell=e.request.mode==="navigate"||/\/(index\.html)?$/.test(u.pathname)||/sw\.js$/.test(u.pathname);
    if(shell){try{const r=await fetch(e.request,{cache:"no-cache"});if(r.ok){c.put(e.request,r.clone());return r}}catch(_){}}
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(hit)return hit;
    try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}
    catch(_){return (await c.match("index.html"))||Response.error()}
  })());
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil((async()=>{const cs=await clients.matchAll({type:"window",includeUncontrolled:true});if(cs.length)return cs[0].focus();return clients.openWindow("./")})());
});
self.addEventListener("push",e=>{
  let d={};
  try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"HSK hôm nay",{body:d.body||"",icon:"icons/icon-192.png",badge:"icons/icon-192.png",tag:"hsk-daily",data:{url:d.url||"./"}}));
});
