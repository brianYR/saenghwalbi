const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path');
/* 어린이 4.4: 양치질을 1번 · 2번 · 3번으로 적기. 4.3까지 적은 것과 허락한 금액이 그대로인지도 봄.  node test/brush.js  (SHOT=폴더 를 주면 화면을 저장) */
const R=path.join(__dirname,'..'),O='https://brianyr.github.io',ok=(c,m)=>{if(!c)throw Error('✗ '+m);console.log('✓ '+m)};
(async()=>{const b=await chromium.launch(),errs=[],c=await b.newContext({...devices['iPhone SE'],deviceScaleFactor:2,serviceWorkers:'block',locale:'ko-KR',timezoneId:'Asia/Seoul'});
 await c.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==O)return r.abort();let f=R+u.pathname.replace('/saenghwalbi','');if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'})});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));const shot=async n=>{if(process.env.SHOT){await p.waitForTimeout(2600);await p.screenshot({path:process.env.SHOT+'/'+n+'.png'})}};
 const D=()=>p.evaluate(()=>window.__ydn.D()),day=k=>{const d=new Date(Date.now()-k*864e5+9*36e5);return d.toISOString().slice(0,10)},cell=async(k,i='aa')=>(await D()).ck.c[day(k)+'|'+i];
 await p.goto(O+'/saenghwalbi/kids/');
 await p.evaluate(g=>{const D=window.__ydn.D(),c={};c[g[4]+'|aa']={k:1,a:400,v:400};c[g[3]+'|aa']={k:2,a:400,v:200};c[g[2]+'|aa']={k:1,a:400};c[g[1]+'|aa']={k:2,a:400};
  D.ck={s:g[4],nt:'',it:[['aa','양치질',400,'p',2],['bb','샤워·로션·드라이',500,'p',0],['cc','9시 30분 취침',500,'f',0]].map(q=>({i:q[0],n:q[1],a:q[2],k:q[3],h:q[4],t:'',w:[],m:'o',s:'',x:''})),c,o:{},py:[]};localStorage.setItem('ydn-kids-v1',JSON.stringify(D))},[0,1,2,3,4].map(day));
 await p.reload();await p.click('nav [data-v=chk]');
 ok((await cell(4)).v===400&&(await cell(3)).v===200&&await p.evaluate(()=>window.__ydn.ckDue())===600,'4.3까지 허락한 금액과 받을 돈이 그대로');
 const lab=i=>p.$$eval('[data-cki='+i+']',l=>l.map(x=>x.textContent).join());ok(await lab('aa')==='1번,2번,3번'&&await lab('bb')==='했어요'&&await lab('cc')==='못 지켰어요,지켰어요','양치질만 1번 · 2번 · 3번');
 const on=()=>p.$$eval('[data-cki=aa][aria-pressed=true]',l=>l.map(x=>x.textContent).join());
 await p.click('[data-cki=aa][data-ckv="1"]');ok((await cell(0)).q===1&&await on()==='1번','1번 누름');await p.click('[data-cki=aa][data-ckv="2"]');ok((await cell(0)).q===2&&await on()==='2번','나중에 2번으로 바꿈');await shot('1');
 await p.click('[data-cki=aa][data-ckv="2"]');ok(!await cell(0),'같은 것을 다시 누르면 지워짐');await p.click('[data-cki=aa][data-ckv="2"]');
 await p.reload();await p.click('nav [data-v=chk]');ok((await cell(0)).q===2,'앱을 다시 열어도 남음');
 const keys=await p.evaluate(()=>window.__ydn.famItems().filter(x=>x.y==='ck').map(x=>[x.n,x.w]));ok(JSON.stringify(keys)==='[["양치질",400],["양치질",200],["양치질 2번",200]]','QR 허락에 횟수와 금액이 넘어가고, 옛 기록은 옛 금액');
 /* 부모님 창 */
 await p.click('nav [data-v=set]');await p.click('#rwPar');await p.fill('#pA','2580');await p.fill('#pB','2580');await p.click('#pS');await p.click('#kwC');await p.click('nav [data-v=chk]');await p.click('#ckPar');await p.fill('#pA','2580');await p.click('#pS');await p.waitForSelector('#ckY');
 const sel=await p.$$eval('.cka [aria-pressed=true]',l=>l.map(x=>x.textContent).join('|'));ok(sel==='3번 400원|2번 200원|2번 200원','부모님 창에 아이가 적은 대로 골라져 있음: '+sel);
 await shot('2');ok(await p.evaluate(()=>{const s=document.getElementById('sbox');return s.scrollWidth<=s.clientWidth}),'부모님 창이 가로로 넘치지 않음');
 await p.click('#ckY');ok((await cell(0)).v===200&&(await cell(0)).q===2&&(await cell(2)).v===400&&(await cell(1)).v===200,'허락한 금액');
 /* 한 칸 고치기 */
 await p.click('#ckE');await p.click('[data-ckc="'+day(0)+'|aa"]');await p.click('#ccQ [data-n="400"]');await p.click('#ccS');ok((await cell(0)).v===400&&(await cell(0)).q===2,'부모님이 금액을 고쳐도 아이가 적은 횟수는 남음');
 await p.click('[data-ckc="'+day(0)+'|aa"]');await p.click('#ccQ [data-n="200"]');await p.click('#ccS');await p.click('#ckB');
 /* 약속 고치기 */
 await p.click('#ckS');await p.click('[data-cke=aa]');ok(await p.isHidden('#cHb')&&await p.isVisible('#cQ1'),"양치 약속에는 '반만' 대신 횟수 설명");await shot('3');await p.click('#cC1');await p.click('[data-cke=bb]');ok(await p.isVisible('#cHb')&&await p.isHidden('#cQ1'),"다른 약속의 '반만'은 그대로");await p.click('#cC1');await p.click('#kwC');
 ok(/2번 했어요/.test(await p.textContent('#ck'))&&/200원/.test(await p.textContent('#ck')),'허락한 뒤 아이 화면에 2번, 200원');await shot('4');
 ok(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=0,'가로로 넘치지 않음');
 console.log('오류',errs);await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)});
