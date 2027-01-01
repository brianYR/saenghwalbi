// 인터넷이 없을 때를 맡는다. 새 호를 낼 때는 고치지 않아도 된다(app.js, app.css 를 크게 바꾸면 SHELL 숫자를 올린다)
const P='mulumpyo-',SHELL=P+'shell-v2',KEEP=P+'issues',FONT=P+'fonts-1',HOME=self.registration.scope;
const CORE=['./','app.js','app.css','issues.json','manifest.webmanifest','icons/icon-192.png'],FONTS=['fonts.css','dohyeon.woff2','noto-400.woff2','noto-700.woff2'].map(f=>'fonts/'+f);
const fresh=l=>l.map(f=>new Request(f,{cache:'reload'}));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  await (await caches.open(SHELL)).addAll(fresh(CORE));
  const v=await (await fetch('version.json',{cache:'no-store'})).json();await (await caches.open(KEEP)).addAll(fresh(['issue/'+v.latest+'.html']));
  const f=await caches.open(FONT);for(const u of FONTS)if(!await f.match(u))await f.add(u);
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(P)&&![SHELL,KEEP,FONT].includes(k))await caches.delete(k);await self.clients.claim()})()));
const none=()=>new Response('<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><style>:root{color-scheme:light dark}body{font:17px/1.7 sans-serif;margin:0;padding:40px 22px;text-align:center;word-break:keep-all}</style><body><p>이 신문은 아직 이 휴대폰에 담기지 않았습니다.<br>인터넷이 될 때 한 번 열면 그다음부터는 없어도 읽을 수 있습니다.</p><p><a href="javascript:history.back()">돌아가기</a></p></body></html>',{headers:{'content-type':'text/html; charset=utf-8'}});
const kept=async(name,key)=>(await caches.open(name)).match(key);
const net=(e,name,key)=>{const go=(async()=>{const r=await fetch(e.request,{cache:'no-cache'}),c=r.clone();if(r.ok&&r.type==='basic')await (await caches.open(name)).put(key,c);return r})();e.waitUntil(go.catch(()=>{}));
  const slow=new Promise(f=>setTimeout(f,3000)).then(()=>kept(name,key)).then(r=>r||go);
  return Promise.race([go,slow]).then(async r=>r.ok?r:await kept(name,key)||r).catch(async()=>await kept(name,key)||(e.request.mode==='navigate'?none():Response.error()))};
self.addEventListener('fetch',e=>{const u=e.request.url.split('#')[0];if(e.request.method!=='GET'||!u.startsWith(HOME))return;
  const f=u.slice(HOME.length).split('?')[0];
  if(f==='version.json'||f==='sw.js')return;
  if(f===''||f==='index.html')e.respondWith(net(e,SHELL,HOME));
  else if(f.startsWith('fonts/'))e.respondWith(kept(FONT,HOME+f).then(r=>r||net(e,FONT,HOME+f)));
  else e.respondWith(net(e,f.startsWith('issue/')?KEEP:SHELL,HOME+f))});
