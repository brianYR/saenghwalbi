const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path'),{DatabaseSync}=require('node:sqlite');
/* 부모님 휴대폰으로 허락하기를 화면에서 시험(12.20-338): 아이, 아빠, 엄마 휴대폰을 따로 띄우고 서버(push/worker.js)는 안에서 돌림. 실제 서버에는 닿지 않음
   node test/family-app.js  (Playwright가 있어야 함. SHOT=폴더 를 주면 화면을 저장) */
const R=path.join(__dirname,'..'),F=require(R+'/student/fam.js'),O='https://brianyr.github.io';
function d1(){const db=new DatabaseSync(':memory:');const st=(q,a=[])=>({bind:(...x)=>st(q,x),_(){const s=db.prepare(q);return /^\s*(SELECT|WITH)|RETURNING/i.test(q)?{results:s.all(...a),meta:{changes:0}}:{results:[],meta:{changes:Number(s.run(...a).changes)}}},async first(c){const r=this._().results[0];return r===undefined?null:c?r[c]:r},async all(){return this._()},async run(){return this._()}});
 return{db,prepare:q=>st(q),async batch(L){db.exec('BEGIN');try{const r=L.map(x=>x._());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}}
const ok=(c,m)=>{if(!c)throw Error('✗ '+m);console.log('✓ '+m)};
(async()=>{
 const W=(await import('data:text/javascript;base64,'+fs.readFileSync(R+'/push/worker.js').toString('base64'))).default;
 const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',K='ABCDEFGH0123456789A',key=K+AB[[...K].reduce((s,c,i)=>s+AB.indexOf(c)*(i+1),0)%31];
 const env={DB:d1(),OWNER:await F.sha(await F.regOf(key))};let net=1,calls=[];
 const b=await chromium.launch();const errs=[];
 const ctx=async(name,dev)=>{const c=await b.newContext({...devices[dev],serviceWorkers:'block',locale:'ko-KR',timezoneId:'Asia/Seoul'});
  await c.route('**/*',async r=>{const u=new URL(r.request().url());
   if(u.origin===O){let f=R+u.pathname.replace('/saenghwalbi','');if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f))return r.fulfill({status:404});const t={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/json'}[path.extname(f)]||'application/octet-stream';let B=fs.readFileSync(f);if(f===R+'/index.html')B=B.toString().replace('let FM=null;',"let FM=null;Object.defineProperty(window,'FM',{get:()=>FM});window.__c=()=>closePop();window.__g=i=>seGo(i);window.__i=()=>closeIntro();");return r.fulfill({body:B,contentType:t})}
   if(u.host.startsWith('yudonomi-push')){if(!net)return r.abort();calls.push(name+u.pathname);const q=r.request(),m=q.method(),x=await W.fetch(new Request(u,{method:m,headers:{Origin:O,'Content-Type':'application/json'},...(m==='POST'?{body:q.postData()}:{})}),env);return r.fulfill({status:x.status,headers:Object.fromEntries(x.headers),body:Buffer.from(await x.arrayBuffer())})}
   return r.abort()});
  const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>m.type()==='error'&&!/ERR_FAILED|Failed to load/.test(m.text())&&errs.push(name+' console: '+m.text()));return p};
 const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:path.join(process.env.SHOT,n+'.png')})};
 /* 아이 */
 const kid=await ctx('kid','iPhone 13');await kid.goto(O+'/saenghwalbi/kids/');
 await kid.evaluate(()=>{const t=new Date(),y=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),a=y(new Date(t-864e5)),T=y(t);const D=window.__ydn.D();D.ck={s:a,nt:'저녁에 외출했으면\n들어와서 바로 하면 인정',it:[['aa','양치질',400,'p',''],['bb','샤워',500,'p','저녁 먹기 전'],['cc','9시 30분 취침',500,'f','']].map(q=>({i:q[0],n:q[1],a:q[2],k:q[3],h:0,t:q[4],w:[],m:'o',s:'',x:''})),c:{[a+'|cc']:{k:3,a:500}},o:{},py:[]};D.par.cps.push({u:'u1',p:'사고 싶은 것 하루 기다리기',r:'주말 영화 고르기',s:'open',d:T,e:''});localStorage.setItem('ydn-kids-v1',JSON.stringify(D))});
 await kid.reload();calls.length=0;await kid.waitForTimeout(700);ok(!calls.length&&!await kid.evaluate(()=>!!window.ydnFam),'연결 안 한 아이 앱은 서버에 묻지 않고 파일도 부르지 않음');
 await kid.click('nav [data-v=set]');await kid.click('#rwPar');await kid.fill('#pA','2580');await kid.fill('#pB','2580');await kid.click('#pS');await shot(kid,'k1');
 /* 아빠 */
 const mk=async(n,d)=>{const p=await ctx(n,d);await p.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{get:()=>true})});await p.goto(O+'/saenghwalbi/#home');await p.waitForTimeout(1200);return p};
 const dad=await mk('dad','iPhone 13');ok(!await dad.evaluate(()=>!!window.ydnFam)&&!await dad.$('#seFm'),'연결 안 한 유돈노미에는 아무것도 나오지 않음');
 const setup=async p=>{await p.evaluate(()=>{for(const i of['intro','ask','tut','coach','help']){const e=document.getElementById(i);if(e)e.hidden=true}document.querySelector('main').inert=document.querySelector('nav').inert=false;location.hash='#edit'});await p.waitForTimeout(300);await p.evaluate(()=>{const s=document.querySelector('#seSh summary');for(let i=0;i<7;i++)s.click()});await p.waitForSelector('#seFm[open] [data-fm=yes]');ok((await p.textContent('#seFmN'))==='쓰지 않음'&&!await p.$('#fmSt'),'줄만 나오고 처음에는 쓰지 않음');await p.click('[data-fm=yes]');await p.waitForSelector('[data-fm=s-make]')};
 await setup(dad);await shot(dad,'d1');await dad.click('[data-fm=s-make]');await dad.fill('#fmKey',key);await dad.click('[data-fm=mk]');await dad.waitForSelector('#seFm[open] [data-fm=code]');await dad.waitForTimeout(400);await shot(dad,'d2');
 const link=async(by,c,nm)=>{await by.evaluate(()=>{const d=document.getElementById('seFm');d.open=true});await by.click('#fmBox [data-fm=code]');await by.fill('#fmCode',c.toLowerCase());await by.click('[data-fm=look]');await by.waitForSelector('[data-fm=admit]');if(nm)await by.fill('#fmNm',nm);await shot(by,'admit-'+(nm?'kid':'mom'));await by.click('[data-fm=admit]')};
 await kid.click('[data-p=fam]');await kid.click('#lkN');const kc=await kid.textContent('#lkC');await shot(kid,'k2');await link(dad,kc,'첫째');
 await kid.waitForFunction(()=>window.__ydn.LK().on,null,{timeout:15000});ok(1,'아이 휴대폰 연결');await kid.waitForTimeout(800);await shot(kid,'k3');
 const mom=await mk('mom','Galaxy S9+');await setup(mom);await mom.click('[data-fm=s-join]');await mom.waitForSelector('#fmShow');const mc=await mom.textContent('#fmShow');await link(dad,mc);await mom.waitForSelector('#seFm[open]',{timeout:15000});ok(1,'엄마 휴대폰 연결');
 /* 아이가 체크 */
 await kid.click('#lkB');await kid.click('#kwC');await kid.click('nav [data-v=chk]');await kid.click('[data-cki=aa][data-ckv="1"]');await kid.click('[data-cki=bb][data-ckv="1"]');
 await kid.click('nav [data-v=goal]');await kid.click('#rwKid');await kid.click('[data-ask]');await shot(kid,'k4');await kid.click('#kwC');await kid.waitForTimeout(2600);
 for(const p of[dad,mom]){await p.evaluate(()=>{location.hash='#home'});await p.evaluate(()=>FM._.run());await p.waitForTimeout(600)}
 ok(!/아이/.test(await dad.textContent('#v-home')),'지출 탭에는 나오지 않음');for(const p of[dad,mom]){await p.evaluate(()=>{location.hash='#month'});await p.waitForTimeout(400)}ok(/첫째 4개/.test(await dad.textContent('#fmSt')),'아빠 통계 탭 요약 아래에 나옴: '+await dad.textContent('#fmCard'));await shot(dad,'d3');
 await dad.click('#fmSt [data-fm^="see-"]');await dad.waitForSelector('#fmPop .fmr');ok((await dad.textContent('#popT'))==='첫째 확인하기','보기를 누르면 그 아이의 창');await shot(dad,'d4');
 ok(await dad.locator('#fmPop .fmr').count()===4,'기다리는 것 네 개');
 /* 샤워 금액을 300원으로, 취침 벌금은 지킴으로 */
 const r=(p,t)=>p.locator('#fmPop .fmr',{hasText:t});await r(dad,'샤워').locator('[data-fm^="o-"]').click();await dad.fill('#fmA','300');await dad.click('#popT');await dad.waitForTimeout(400);await r(dad,'취침').getByText('지킴',{exact:true}).click();await shot(dad,'d5');
 await dad.click('[data-fm^="ok-"]');await dad.waitForTimeout(800);ok(await dad.locator('#fmPop .fmr').count()===1,'허락한 뒤 쿠폰만 남음');
 /* 아이가 창을 열어 둔 동안에는 바뀌지 않음 */
 await mom.evaluate(()=>FM.open());await mom.waitForTimeout(700);await shot(mom,'m1');ok(await mom.locator('#fmPop .fmr').count()===1,'엄마 화면에서도 확인한 것은 빠짐');await mom.locator('[data-fm^="y-"]').click();await mom.waitForTimeout(700);
 await kid.evaluate(()=>window.__ydn.LK().run());await kid.waitForTimeout(900);
 let D=await kid.evaluate(()=>window.__ydn.D());const v=Object.fromEntries(Object.entries(D.ck.c).map(([k,c])=>[k.slice(11),c.v]));ok(v.aa===400&&v.bb===300&&v.cc===0,'아이 앱에 금액까지 반영 '+JSON.stringify(v));ok(D.par.cps[0].s==='ready','쿠폰 받음');ok(await kid.evaluate(()=>window.__ydn.ckDue())===700&&!D.recs.length,'받을 돈 700원, 받은 돈 기록은 아직 없음');
 await kid.click('nav [data-v=chk]');await shot(kid,'k5');ok(env.DB.db.prepare('SELECT count(*) n FROM fans').get().n===0&&env.DB.db.prepare('SELECT count(*) n FROM freq').get().n===0,'다 반영한 뒤 서버에 요청과 답이 남지 않음');
 /* 바꾼 뒤의 옛 답은 쓰이지 않음 */
 await kid.click('[data-cki=cc][data-ckv="1"]');await kid.waitForTimeout(2500);await dad.evaluate(()=>FM._.run());await dad.waitForTimeout(500);await dad.evaluate(()=>FM.open());await dad.waitForSelector('[data-fm^="ok-"]');net=0;await kid.click('[data-cki=cc][data-ckv="3"]');await kid.waitForTimeout(2500);net=1;await dad.click('[data-fm^="ok-"]');await dad.waitForTimeout(600);await kid.evaluate(()=>window.__ydn.LK().run());await kid.waitForTimeout(900);
 D=await kid.evaluate(()=>window.__ydn.D());ok(Object.entries(D.ck.c).filter(([k,c])=>k.endsWith('cc')&&c.k===3&&c.v===undefined).length===1,'아이가 바꾼 칸에는 옛 허락이 쓰이지 않고 다시 기다림');
 await dad.evaluate(()=>FM._.run());await dad.waitForTimeout(500);ok(await dad.evaluate(()=>FM._.Q.reduce((n,q)=>n+q.it.length,0))===1,'바꾼 것이 부모님께 다시 감');
 /* 번호로 허락 */
 await kid.click('#ckPar');await kid.fill('#pA','2580');await kid.click('#pS');await kid.click('#ckY');await kid.waitForTimeout(500);await kid.click('#kwC');await kid.waitForTimeout(3000);await dad.evaluate(()=>FM._.run());await dad.waitForTimeout(500);await dad.evaluate(()=>FM.open());await dad.waitForTimeout(400);const tx=await dad.textContent('#fmPop');ok(/번호로 허락한 일/.test(tx)&&/확인할 것이 없습니다/.test(tx),'번호로 허락한 일이 부모님께 보임');await shot(dad,'d6');
 /* 다시 열어도 이어짐, 가계부 기록은 그대로 */
 await dad.goto(O+'/saenghwalbi/?fam#month');await dad.reload();await dad.goto(O+'/saenghwalbi/?fam#month');await dad.waitForSelector('#fmPop',{timeout:8000});ok(!dad.url().includes('?fam'),'알림으로 열면 확인 창이 바로 열림');
 await dad.evaluate(()=>{__i();__c();location.hash='#edit'});await dad.waitForTimeout(300);await dad.evaluate(()=>__g('seFm'));await dad.waitForTimeout(500);await shot(dad,'d7');
 /* 어두운 화면, 끊기, 다시 연결, 지우기 */
 await dad.emulateMedia({colorScheme:'dark'});await kid.emulateMedia({colorScheme:'dark'});await dad.waitForTimeout(300);await shot(dad,'d8');
 await kid.click('nav [data-v=chk]');await kid.click('[data-cki=aa][data-ckv="1"]').catch(()=>{});await kid.waitForTimeout(2600);await dad.evaluate(()=>{location.hash='#month';FM.open()});await dad.waitForTimeout(900);await shot(dad,'d9');await dad.evaluate(()=>{__i();__c();location.hash='#edit'});await dad.waitForTimeout(200);await dad.evaluate(()=>{__g('seFm')});await dad.waitForTimeout(400);
 /* 쓰지 않음 → 사용 */
 await dad.evaluate(()=>{location.hash='#edit'});await dad.click('[data-fm=no]');await dad.waitForTimeout(500);calls.length=0;await dad.evaluate(()=>{FM._.run();document.dispatchEvent(new Event('visibilitychange'));location.hash='#month'});await dad.waitForTimeout(700);ok(!await dad.$('#fmSt')&&!calls.some(c=>c.startsWith('dad/f')),'쓰지 않음: 통계 탭에서 사라지고 서버에 묻지 않음');await shot(dad,'d11');
 await dad.reload();await dad.waitForTimeout(1500);ok(!await dad.$('#fmSt')&&(await dad.textContent('#seFmN'))==='쓰지 않음','다시 열어도 쓰지 않음');
 await dad.evaluate(()=>{__i();location.hash='#edit'});await dad.waitForTimeout(400);await dad.evaluate(()=>__g('seFm'));await dad.waitForTimeout(400);await dad.click('[data-fm=yes]');await dad.waitForTimeout(900);ok(await dad.evaluate(()=>FM._.M.filter(m=>m.r==='c').length)===1&&!!await dad.$('#fmSt'),'다시 사용: 연결이 이어짐');
 const c1=await dad.evaluate(()=>FM._.M.find(m=>m.r==='c').id);await dad.click('[data-fm="x-'+c1+'"]');await shot(dad,'d10');await dad.locator('.sheet:not([hidden]) button',{hasText:/^끊기$/}).last().click();await dad.waitForTimeout(900);ok(await dad.evaluate(()=>FM._.M.filter(m=>m.r==='c').length)===0,'아빠가 아이 휴대폰 연결을 끊음');
 await kid.evaluate(()=>window.__ydn.LK().run());await kid.waitForTimeout(700);await kid.evaluate(()=>window.__ydn.LK().run()).catch(()=>{});await kid.waitForTimeout(700);await shot(kid,'k6');console.log('끊긴 아이',await kid.evaluate(()=>[window.__ydn.LK().on,localStorage.getItem('ydn-kids-v1-fam')?.length,window.__ydn.D().recs.length,Object.keys(window.__ydn.D().ck.c).length]));
 const ov=await dad.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(ov<=0,'가로로 넘치지 않음');
 {const p=await ctx('owner','iPhone 13');await p.addInitScript(()=>localStorage.setItem('sb-sync',JSON.stringify({d:'x'.repeat(20),k:'y'.repeat(43)})));await p.goto(O+'/saenghwalbi/#home');await p.waitForTimeout(1500);ok(!!await p.$('#seSh + #seFm')&&!calls.some(c=>c.startsWith('owner/f')),'주인이 등록한 기기에는 줄이 저절로 나오고, 켜기 전에는 가족 서버에 묻지 않음')}
 console.log('오류',errs);await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error(e);process.exit(1)});
