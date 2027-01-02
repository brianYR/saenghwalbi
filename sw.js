const CACHE='saenghwalbi-v367';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
const FAQ='./faq.js';
// '아이 허락'이 쓰는 파일. '사용'을 고른 휴대폰이 업데이트 바로 뒤 인터넷 없이 열어도 되게 함께 받아 두고, 못 받아도 설치를 막지 않습니다.
const KIDOK=['./kidok.js','./student/okc.js','./ok/qr.js'];
// '궁금하면'의 언어 모델(lm/ 폴더, 15MB)은 faq.js가 따로 받아 여기에 넣어 둡니다. 새 버전이 나와도 다시 받지 않게 지우지 않습니다.
const LM='saenghwalbi-lm';
// 묻고 답하는 파일(faq.js)은 크고 없어도 앱이 열리므로, 내려받지 못해도 설치를 막지 않고 처음 물어볼 때 다시 받습니다.
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))).then(()=>Promise.all([FAQ,...KIDOK].map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{}))))).then(()=>self.skipWaiting()))});
// 이 앱(saenghwalbi-)의 옛 캐시만 지움. 같은 주소의 학생판(kids/·teen/)이 쓰는 ydn- 캐시는 건드리지 않음(12.20-334)
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('saenghwalbi')&&k!==CACHE&&k!==LM).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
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
// 알림(push/worker.js가 보냄). 아이폰은 받은 알림을 화면에 띄우지 않으면 허용을 거두므로, 글을 읽지 못해도 꼭 띄웁니다.
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()||{}}catch(_){}
  e.waitUntil(self.registration.showNotification(d.t||'가계부 적을 시간입니다',{body:d.b||'쓰신 돈을 잠깐 적어 두세요.',icon:'./icons/icon-192.png',tag:'yd-note',renotify:true,lang:'ko'}));
});
// 알림을 누르면 열려 있는 앱을 앞으로 가져오고(적던 것 그대로), 없으면 지출 탭으로 엽니다.
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{
    const c=L.find(x=>x.url.startsWith(self.registration.scope));
    return c?c.focus().catch(()=>self.clients.openWindow('./index.html#home')):self.clients.openWindow('./index.html#home')}));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/lm/'))return;
  // 화면 열기(탐색) 요청은 요청 그대로 보내 리디렉트(opaqueredirect)를 그대로 돌려줌: 로그인(Cloudflare Access) 기간이 끝나면 로그인 화면이 나오도록.
  if(e.request.mode==='navigate'){e.respondWith(answer(e,()=>fetch(e.request),r=>r.ok&&r.type==='basic'));return}
  // faq.js?v=12.20-183처럼 주소에 버전이 붙어 있어, 저장해 둔 것과 같은 버전이면 기다리지 않고 바로 엽니다.
  const net=()=>answer(e,()=>fetch(u.href,{cache:'no-cache'}),r=>r.ok);
  if(u.pathname.endsWith('/faq.js')&&(u.searchParams.get('v')||'').endsWith('-'+CACHE.split('-v')[1])){e.respondWith(caches.open(CACHE).then(c=>c.match(FAQ)).then(r=>r||net()));return}
  e.respondWith(net());
});
