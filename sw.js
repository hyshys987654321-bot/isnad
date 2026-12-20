// مشجر الأسانيد — يعمل دون إنترنت
const VER='isnad-v1';
const CORE=['./','index.html','manifest.webmanifest','dagre.min.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER&&k!=='isnad-data').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  // كتب الحديث والخطوط: من الذاكرة أولاً، ثم من الإنترنت مرة واحدة
  if(u.pathname.includes('/data/')||u.host.includes('fonts.g')){
    e.respondWith(caches.open('isnad-data').then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}));
    return;
  }
  // صفحة التطبيق: من الإنترنت إن أمكن (ليصل التحديث)، وإلا من الذاكرة
  if(u.origin===location.origin){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(VER).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
  }
});
