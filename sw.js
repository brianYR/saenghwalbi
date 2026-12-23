const CACHE='saenghwalbi-v163';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 온라인이면 항상 서버에 새 버전이 있는지 확인하고(브라우저 캐시 무시), 오프라인이면 저장된 버전으로 엽니다.
// 잠에서 깬 직후처럼 통신이 응답 없이 멈춰 있으면 WAIT만큼만 기다리고 저장된 버전으로 엽니다(빈 화면으로 멈추지 않게). 늦게 온 응답은 다음 번을 위해 저장됩니다.
const WAIT=3000;
const saved=q=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('./index.html'):undefined));
function answer(e,go,ok){
  let put;const net=go().then(r=>{if(ok(r)){const c=r.clone();put=caches.open(CACHE).then(x=>x.put(e.request,c))}return r});
  e.waitUntil(net.then(()=>put).catch(()=>{}));
  const slow=new Promise(f=>setTimeout(f,WAIT)).then(()=>saved(e.request)).then(r=>r||net);
  return Promise.race([net,slow]).catch(()=>saved(e.request).then(r=>r||Response.error()));
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // 화면 열기(탐색) 요청은 요청 그대로 보내 리디렉트(opaqueredirect)를 그대로 돌려줌: 로그인(Cloudflare Access) 기간이 끝나면 로그인 화면이 나오도록.
  if(e.request.mode==='navigate'){e.respondWith(answer(e,()=>fetch(e.request),r=>r.ok&&r.type==='basic'));return}
  e.respondWith(answer(e,()=>fetch(u.href,{cache:'no-cache'}),r=>r.ok));
});
