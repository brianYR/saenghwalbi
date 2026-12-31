// 유돈노미 어린이: 이 폴더(kids/)만 맡는 서비스 워커. 유돈노미 원본(맨 위 sw.js)과 따로 움직입니다. student/build.py가 만듭니다.
// 온라인이면 늘 새 버전을 받고, 인터넷이 없거나 3초 넘게 응답이 없으면 저장해 둔 것으로 엽니다.
const CACHE='ydn-kids-student-4.2';
const SHARED=['../student/app.js','../student/pet.js','../student/game.js','../student/app.css','../student/game.css','../student/pet.css'];
// 앱 주인이 등록한 기기(sync)나 부모님을 등록한 휴대폰(okc·ask, QR을 쓸 때 jsqr·qr)에서만 부르는 파일. 미리 받지 않고, 부른 적이 있는 기기에만 저장해 둠
const OPT=['../student/sync.js','../student/okc.js','../student/ask.js','../student/jsqr.js','../ok/qr.js'];
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'].concat(SHARED);
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
// 이 앱의 옛 캐시만 지웁니다(원본·다른 학생판 캐시는 건드리지 않음).
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ydn-kids-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const WAIT=3000;
const shared=new Set(SHARED.concat(OPT).map(f=>new URL(f,self.registration.scope).href));
const saved=q=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('./index.html'):undefined));
self.addEventListener('fetch',e=>{
  const u=e.request.url.split('?')[0];
  if(e.request.method==='POST'&&u===self.registration.scope+'share'){e.respondWith(e.request.formData().then(d=>(['title','text','url'].map(k=>d.get(k)||'').join(' ').match(/\[유돈노미 [AR]\.[^\]]*\]/g)||['-']).join('')).catch(()=>'-').then(t=>Response.redirect('./#ok='+encodeURIComponent(t),303)));return}
  if(e.request.method!=='GET'||!(u.startsWith(self.registration.scope)||shared.has(u)))return;
  let put;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();put=caches.open(CACHE).then(x=>x.put(e.request,c))}return r});
  e.waitUntil(net.then(()=>put).catch(()=>{}));
  const slow=new Promise(f=>setTimeout(f,WAIT)).then(()=>saved(e.request)).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved(e.request).then(r=>r||Response.error())));
});
