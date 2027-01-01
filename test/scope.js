const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
/* 12.20-359: 세 앱을 한 기기에 따로 설치할 수 있는지(설치 범위와 식별 이름).  node test/scope.js */
const R=path.join(__dirname,'..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png'},ok=(c,m)=>{if(!c)throw Error('✗ '+m);console.log('✓ '+m)};
const srv=http.createServer((q,s)=>{let f=R+decodeURIComponent(new URL(q.url,'http://x').pathname).replace('/saenghwalbi','');if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f)||f.includes('..')){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))});
srv.listen(0,'127.0.0.1',async()=>{const O='http://127.0.0.1:'+srv.address().port,U=O+'/saenghwalbi/',b=await chromium.launch();let code=0;try{
 const c=await b.newContext({locale:'ko-KR'}),errs=[],M={};
 for(const k of['','kids/','teen/']){const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+k);const d=await c.newCDPSession(p),m=await d.send('Page.getAppManifest'),e=await d.send('Page.getInstallabilityErrors');
  ok(!m.errors.length,(k||'유돈노미')+' manifest 오류 없음');const x=e.installabilityErrors.map(i=>i.errorId).filter(i=>i!=='in-incognito');ok(!x.length,(k||'유돈노미')+' 설치할 수 있음 '+x);M[k]={id:m.manifest.id,scope:m.manifest.scope,start:m.manifest.startUrl};await p.close()}
 console.log(M);
 ok(new Set(Object.values(M).map(m=>m.id)).size===3,'식별 이름이 서로 다름');ok(M[''].id===U,'유돈노미의 식별 이름은 그대로(이미 설치한 앱이 이어짐)');
 ok(!(U+'kids/').startsWith(M[''].scope)&&!(U+'teen/').startsWith(M[''].scope),'유돈노미의 범위에 kids/·teen/이 들지 않음');
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U);const at=await p.evaluate(()=>location.href);ok(at===U+'index.html#home','폴더 주소로 열면 범위 안의 주소로 바뀜 '+at);ok((await p.textContent('#sharePv')).trim().endsWith(U),'보내는 주소는 짧은 주소 그대로');
 await p.evaluate(()=>localStorage.setItem('zz','1'));await p.goto(M[''].start);ok(await p.evaluate(()=>localStorage.getItem('zz'))==='1','기록 자리는 그대로');
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(async()=>!!await caches.match('./index.html'));await c.setOffline(true);await p.goto(M[''].start);ok(await p.title()==='유돈노미','인터넷 없이도 열림');
 /* 카카오톡 안에서는 기본 브라우저로 넘김(goOut) */const k=await b.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 Chrome/130 Safari/537.36 KAKAOTALK 10.0',serviceWorkers:'block'}),kp=await k.newPage();kp.on('pageerror',e=>errs.push(e.message));await kp.goto(U);await kp.waitForTimeout(800);
 ok(!errs.length,'화면 오류 없음 '+errs)}catch(e){console.error(String(e).slice(0,500));code=1}await b.close();srv.close();process.exit(code)});
