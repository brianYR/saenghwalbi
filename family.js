/* 아이가 체크한 것을 부모님이 유돈노미에서 보고 허락하기 (12.20-338, 사용자 요청 12-31 "비밀번호를 입력하는 것 말고 부모님께 알림을 보내서 승인", "엄마 아빠는 생활비 앱을 쓰는데 그것도 연동하는 방법으로")
   보이는 곳(사용자 결정 12-31): 통계 탭 '요약' 아래의 '아이 확인', 설정 탭 '앱'의 '다른 사람과 함께 쓰기' 다음 줄(사용·쓰지 않음). 정착될 때까지는 우리 가족 휴대폰에서만 보임: 앱 주인이 등록한 기기(rgOn)나, 설정의 '다른 사람과 함께 쓰기' 줄을 이어서 일곱 번 누른 휴대폰(sb-fam). 그 밖의 휴대폰은 이 파일을 부르지 않고 서버에도 묻지 않음. 보이기만 하고 '사용'을 고르지 않았으면 서버에 묻지 않음.
   암호와 보증서는 student/fam.js, 아이 앱 쪽은 student/link.js, 서버는 push/worker.js의 /f/.
   ★ 가계부의 기록(S, spends)은 읽지도 고치지도 않음. 이 휴대폰의 열쇠는 IndexedDB(yudonomi-fam)에 꺼낼 수 없는 모양으로 둠. 기록 파일과 기기 간 동기화에 넣지 않음.
   me = {id, tk 기기 표, f 가족, root 뿌리, c 이 휴대폰의 보증서, s·x 열쇠, sp·xp 공개 열쇠, nm {아이 휴대폰: 부르는 이름}, m 저녁 알림 시각(분), K 연결한 휴대폰 목록(인터넷이 없을 때 쓰는 번호를 내려고), on 알림을 켰는지, off '쓰지 않음'을 고름(연결은 남겨 두고 묻지도 알리지도 않음), pn 끌 때 알림이 켜져 있었는지}
   sb-fam: '1' 연결함, '0' 줄만 보임 */
(root=>{'use strict';
root.ydFamily=B=>{
const F=root.ydnFam,P=F.api(B.PU),$=B.$,esc=B.esc,won=B.won,WK='일월화수목금토';
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('yudonomi-fam',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}),
 tx=async(m,f)=>{const d=await db();try{return await new Promise((ok,no)=>{const t=d.transaction('k',m),q=f(t.objectStore('k'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})}finally{d.close()}},
 keep=async()=>{await tx('readwrite',s=>s.put(me,'me'));localStorage.setItem('sb-fam','1')},drop=async()=>{me=null;Q=[];M=[];localStorage.setItem('sb-fam','0');await tx('readwrite',s=>s.delete('me')).catch(()=>{})};
let me=null,M=[],Q=[],err='',bad=0,badT=0,on1=0,last=0,at=0,sel={},own={},pr=null,pt=0,pb=0,msg='',epOk=0;
const vis=()=>document.visibilityState==='visible',cut=()=>bad>=3&&Date.now()-badT>600000;
const kids=()=>M.filter(m=>m.r==='c'),nameOf=id=>{const n=(me.nm||{})[id];if(n)return n;const i=kids().findIndex(m=>m.id===id);return kids().length>1?'아이 '+(i+1):'아이'};
const live=()=>!!me&&!me.off,wait=()=>live()?Q.reduce((n,q)=>n+q.it.length,0):0;
/* 받기 */
async function step(){const r=await P('get',{d:me.id,k:me.tk});if(!me)return;
 if(r.s===401){if(!bad)badT=Date.now();bad++;throw Error('auth')}if(r.s!==200)throw Error('srv');bad=0;
 const T=[];for(const m of r.j.M)if(await F.trusted(me.root,me.f,m))T.push(m);
 const L=[];for(const q of r.j.Q){const k=T.find(m=>m.id===q.c&&m.r==='c');if(!k)continue;let o;try{o=await F.open(await F.pairKey(me.x,k.x,k.id,me.id),q.b,'req|'+k.id+'|'+me.id)}catch(_){L.push({c:q.c,no:1,it:[],gv:[],lg:[]});continue}
  const D=new Set(r.j.A.filter(a=>a.c===q.c).map(a=>a.i)),oth=r.j.A.filter(a=>a.c===q.c&&a.p!==me.id).length;L.push({...o,c:q.c,it:(o.it||[]).filter(x=>!D.has(x.i)),gv:(o.gv||[]).filter(x=>!D.has(x.i)),oth})}
 M=T;Q=L;at=Date.now();{const k=JSON.stringify(T.map(m=>({...m,l:0})));if(k!==JSON.stringify(me.K||[])){me.K=JSON.parse(k);await keep()}}if(!me.c){const m=T.find(m=>m.id===me.id);if(m){me.c=m.c;await keep()}}
 await pushUp(r.j.ep,r.j.m).catch(e=>console.log('가족 알림',String(e)))}
async function run(){if(!live()||on1||B.TUT)return;on1=1;last=Date.now();try{await step();err=''}catch(e){err=e.message}on1=0;draw();if(isOpen())pop()}
/* ── 알림 ── 가계부 알림과 같은 주소를 씀(앱 하나에 주소 하나). 주소가 바뀌었거나 서버에 없을 때만 다시 올림 */
const reg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,n)=>setTimeout(()=>n(Error('sw')),10000))]);
const can=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
async function pushUp(ep,m,test){epOk=0;if(!me.on||!can()||Notification.permission!=='granted')return 0;
 const r=await reg();let s=await r.pushManager.getSubscription();if(!test&&s&&m===me.m&&await F.sha(s.endpoint)===ep){epOk=1;return 200}
 for(let i=0;i<2;i++){const q=await fetch(B.PU+'/key');if(!q.ok)throw Error('key');const k=(await q.json()).key;
  if(s&&s.options&&s.options.applicationServerKey&&F.b64(s.options.applicationServerKey)!==k){await s.unsubscribe().catch(()=>{});s=null}
  if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:F.unb(k)});
  const j=s.toJSON(),z=await P('push',{d:me.id,k:me.tk,ep:j.endpoint,p:j.keys.p256dh,a:j.keys.auth,m:me.m,key:k,...(test?{test:1}:{})});
  if(z.s===200){epOk=1;return 200}if(z.s!==409)return z.s}
 return 409}
const noPush=()=>!can()?(B.IOS&&!navigator.standalone?'아이폰에서는 홈 화면의 유돈노미 아이콘으로 열어야 알림을 켤 수 있습니다.':'이 휴대폰에서는 알림을 받을 수 없습니다. 앱을 열면 기다리는 것이 보입니다.'):Notification.permission==='denied'?'휴대폰에서 유돈노미 알림이 막혀 있습니다. 휴대폰 설정에서 유돈노미 알림을 허용해 주세요.':'';
async function turnOn(){const a=await Notification.requestPermission();if(a!=='granted')return'알림이 허용되지 않았습니다';me.on=1;await keep();const s=await pushUp('',-1,1).catch(()=>0);return s===200?'알림을 켰습니다. 시험 알림이 곧 도착합니다':'알림 서버에 연결하지 못했습니다. 잠시 뒤 다시 눌러 주세요'}
/* ── 화면 ── */
if(!$('fmCss')){const e=document.createElement('style');e.id='fmCss';const L='--btn:#008575;--onbtn:#fff',D='--btn:#8fe0d5;--onbtn:#04240f',W=':is(#fmSt,#fmBox,#popB:has([data-fm]))';e.textContent=`/* 청록(사용자 결정 12-31, '조금만 더 밝게'). 밝은 화면은 흰 글자가 읽히는 가장 밝은 값(4.5:1) */${W}{${D}}@media(prefers-color-scheme:light){:root:not([data-mode=dark]) ${W}{${L}}}:root[data-mode=light] ${W}{${L}}#fmSt h3 span,#fmSt em{color:var(--btn);font-style:normal}#fmSt .card{padding-top:6px;padding-bottom:6px}#fmSt .fmr:first-child{border-top:0}#fmBox .seg button[aria-pressed=true]{background:var(--btn);color:var(--onbtn)}.fmk{margin:14px 0 2px;font-size:17px}.fmk:first-child{margin-top:0}.fmd{margin:12px 0 2px;font-size:14px;font-weight:700;color:var(--mut)}.fmr{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.fmr>span:first-child{flex:1;min-width:0;font-size:15px;font-weight:600;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}.fmr small{display:block;color:var(--mut);font-size:12.5px;font-weight:500}.fmb{display:flex;gap:6px;flex:none}.fmb .essb{height:44px;padding:0 10px;font-size:14px;color:var(--ink);white-space:nowrap}.fmb .essb[aria-pressed=true],.fmb .essb.y{background:var(--btn);border-color:var(--btn);color:var(--onbtn);font-weight:700}.fmo{display:flex;align-items:center;gap:8px;padding:0 0 8px}.fmo label{flex:1;font-size:13px;color:var(--mut)}.fmo input{width:130px;margin:0;text-align:right}.fmc{margin:12px 0;text-align:center;font-size:32px;font-weight:700;letter-spacing:.08em}body:has(#fmPop) #ask{z-index:6}#fmCode,#fmKey{text-transform:uppercase;letter-spacing:.06em}`;document.head.append(e)}
const p=(t,c='sub')=>`<p class="${c}" style="margin:4px 0 8px">${t}</p>`,bt=(k,t,c='ghost',x='')=>`<button type="button" class="${c}" data-fm="${k}"${x}>${t}</button>`,
 when=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'},
 dn=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일 (${WK[new Date(d+'T00:00:00').getDay()]})`,hm=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),tx2=t=>`${t<720?'오전':'오후'} ${Math.floor(t/60)%12||12}시${t%60?` ${t%60}분`:''}`;
const val=(q,x)=>{const k=q.c+x.i;return sel[k]!==undefined?sel[k]:x.w},
 word=(x,v)=>x.k==='f'?(v<0?'벌금 '+won(-v):'지킴'):v>0?won(v):'안 됨';
function kidH(q,i){if(pk&&q.c!==pk)return'';const n=esc(nameOf(q.c)),hd=pk?'':`<h4 class="fmk">${n}</h4>`;if(q.no)return hd+p('이 휴대폰에서 내용을 열지 못했습니다. 아이 휴대폰에서 연결을 끊고 다시 연결해 주세요.');
 const cp=q.it.filter(x=>x.y!=='ck'),ck=q.it.filter(x=>x.y==='ck');let day='',h=hd;
 if(q.rst)h+=p(`<b>${dn(q.rst)}에 아이 앱의 부모님 번호를 새로 정했습니다.</b> 직접 하신 것이 아니면 아이와 이야기해 주세요.`);
 if(!q.it.length&&!q.gv.length)h+=p(q.oth?'다른 부모님 휴대폰에서 확인했습니다.':'지금은 확인할 것이 없습니다.');
 h+=cp.map(x=>`<div class="fmr"><span>${esc(x.p||'약속')}<small>${x.y==='sv'?`돈을 모아 생긴 쿠폰: ${esc(x.r)}. 저금통에 적힌 돈은 모두 ${won(+q.tg||0)}입니다`:`지켰다고 합니다. 쿠폰: ${esc(x.r)}`}</small></span><span class="fmb">${bt('n-'+i+'-'+x.i,x.y==='sv'?'취소':'아직','essb')}${bt('y-'+i+'-'+x.i,'확인','essb y')}</span></div>`).join('');
 h+=ck.map(x=>{const v=val(q,x),O=x.o.includes(v)?x.o:x.o.concat(v),k=q.c+x.i;let s='';if(x.d!==day){day=x.d;s=`<p class="fmd">${dn(day)}</p>`}
  return s+`<div class="fmr"><span>${esc(x.n)}<small>${x.k==='f'?(x.q===3?'못 지켰다고 적음':'지켰다고 적음'):x.q===2?'반만 했다고 적음':'했다고 적음'}${x.t?' · '+esc(x.t):''}</small></span><span class="fmb">${O.map(o=>bt('v-'+i+'-'+x.i+'-'+o,word(x,o),'essb',` aria-pressed="${o===v}"`)).join('')}${bt('o-'+i+'-'+x.i,'⋯','essb',` aria-label="${esc(x.n)} 다른 금액" aria-expanded="${!!own[k]}"`)}</span></div>`+(own[k]?`<div class="fmo"><label for="fmA">다른 금액 (${x.k==='f'?'벌금':'상금'}, 원)</label><input class="memo" id="fmA" data-fa="${i}-${x.i}" inputmode="numeric" maxlength="9" value="${v?Math.abs(v):''}"></div>`:'')}).join('');
 if(ck.length)h+=bt('ok-'+i,`고른 대로 ${ck.length}칸 허락하기`,'go')+(q.nt?`<details><summary class="sub"><span style="margin-left:14px">우리 집 규칙 보기</span></summary>${p(esc(q.nt).replace(/\n/g,'<br>'))}</details>`:'');
 if(q.gv.length)h+=give(q,i);
 if((q.lg||[]).length)h+=p('번호로 한 일: '+q.lg.slice(-3).reverse().map(l=>`${when(l.t)} ${l.k==='ck'?`매일 체크 ${+l.n}칸`:l.k==='op'?'아이 앱의 부모님 창을 엶':'쿠폰 '+(+l.n)+'장'}`).join(', '),'note');
 return h}
const isOpen=()=>!$('pop').hidden&&!!$('fmPop');
let pk='';const left=()=>Q.reduce((n,q)=>n+(pk&&q.c!==pk?0:q.no?1:q.it.length),0);
function pop(){const a=document.activeElement;if(a&&a.id==='fmA')return;const b=$('popBox'),y=b.scrollTop,h=(err?p(ERR[err]||ERR.srv,'note'):'')+(Q.length?Q.map(kidH).join(''):p('지금은 확인할 것이 없습니다.'))+kids().filter(m=>!pk||m.id===pk).map(m=>bt('cd-'+m.id,esc(nameOf(m.id))+' 앱을 여는 번호 보기')).join('');
 if(!isOpen())B.openPop((pk?nameOf(pk):'아이')+' 확인하기',`<div id="fmPop"></div>`,'fmCard','fm','');const e=$('fmPop');if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;b.scrollTop=y}}
const ERR={net:'인터넷에 연결되면 새로 받습니다.',srv:'서버가 잠시 답하지 않습니다. 조금 뒤에 다시 받습니다.',auth:'서버가 이 휴대폰의 연결을 확인하지 못했습니다.'};
/* 직접 준 뒤에 누르는 것: 매일 체크로 줄 돈, 보태기, 쿠폰 */
function give(q,i){return'<p class="fmd">주신 뒤에 누르기</p>'+q.gv.map(x=>{const u=i+'-'+x.i,R=(a,t,b)=>`<div class="fmr"><span>${a}<small>${t}</small></span><span class="fmb">${b}</span></div>`;
 return x.y==='pay'?R('줄 돈 '+won(x.a),'매일 체크 상금에서 벌금과 이미 주신 돈을 뺀 금액',bt('gp-'+u,'줬어요','essb y')):x.y==='mt'?R('보태 줄 돈 '+won(x.a),`저금통에 ${won(x.b)}을 새로 넣음${x.g?' · '+esc(x.g):''}`,bt('gn-'+u,'안 줘요','essb')+bt('gm-'+u,'줬어요','essb y')):R(esc(x.r),'아이가 받은 쿠폰',bt('gu-'+u,'함께했어요','essb y'))}).join('')}
/* 아이 앱의 부모님 창을 여는 한 번 쓰는 번호. 서버에 묻지 않고 두 휴대폰이 아는 열쇠로 만듦 */
let ct=0;async function codeShow(c){const m=M.find(o=>o.id===c);if(!m)return;const e=await F.pairKey(me.x,m.x,c,me.id);let was=0;B.openPop(nameOf(c)+' 앱 열기',p('아이 앱에서 부모님 창을 열 때 이 번호를 넣어 주세요. 약속과 금액을 정하거나 기록을 고칠 때 씁니다.')+'<p class="fmc" id="fmOne" data-fm="" aria-live="off"></p><p class="note" id="fmOneT"></p>'+p('한 번만 쓸 수 있고 1분마다 바뀝니다. 인터넷이 없어도 됩니다.','note'),'fmCard','fm','');
 clearInterval(ct);const go=async()=>{const o=$('fmOne');if(!o){clearInterval(ct);return}const t=F.minute();$('fmOneT').textContent=60-Math.floor(Date.now()/1000)%60+'초 뒤에 바뀝니다';if(t!==was){was=t;const v=await F.once(e,t);o.textContent=v.slice(0,3)+' '+v.slice(3)}};go();ct=setInterval(go,1000)}
/* 통계 탭 '요약' 아래. 아이마다 한 줄, 확인할 것이 없으면 모두 한 줄 */
const brief=q=>{if(q.no)return'내용을 열지 못했습니다';const c=[...new Set(q.it.filter(x=>x.y==='ck').map(x=>x.n))],k=q.it.length-q.it.filter(x=>x.y==='ck').length,L=c.slice(0,3).map(esc);if(c.length>3)L.push(`그 밖에 ${c.length-3}가지`);if(k)L.push(`쿠폰 ${k}장`);if(q.rst)L.push('부모님 번호를 새로 정함');q.gv.forEach(x=>{if(x.y!=='us')L.push((x.y==='pay'?'줄 돈 ':'보태 줄 돈 ')+won(x.a))});return L.join(', ')};
function card(){let e=$('fmSt');if(!live()||B.TUT){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='fmSt';$('svS').append(e)}
 const R=(a,t,x)=>`<div class="fmr"><span>${a}<small>${t}</small></span>${x?`<span class="fmb">${x}</span>`:''}</div>`,L=Q.filter(q=>q.no||q.it.length||q.rst||q.gv.some(x=>x.y!=='us')),K=kids();
 const b=cut()?R('연결이 끊긴 것 같습니다','다른 휴대폰에서 끊었거나 가족을 새로 만든 때입니다',bt('set','설정','essb')):!at?R(err?'확인하지 못했습니다':'확인하는 중입니다',err?ERR[err]||ERR.srv:'잠시만 기다려 주세요',K.length?bt('open','보기','essb'):''):!K.length?R('연결한 아이 휴대폰이 없습니다','설정에서 연결해 주세요',bt('set','설정','essb')):
  L.length?L.map(q=>R(esc(nameOf(q.c))+(q.it.length?` <em>${q.it.length}개</em>`:''),brief(q),bt('see-'+q.c,'보기','essb y'))).join(''):R('확인할 것이 없습니다',K.map(m=>esc(nameOf(m.id))).join(', ')+' · '+when(at)+' 확인',bt('open','보기','essb'));
 const h=`<h3 class="hu"><span>아이 확인</span></h3><div class="card" id="fmCard" tabindex="-1">${b}${at&&err&&!cut()?p(ERR[err]||ERR.srv,'note'):''}</div>`;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
/* 설정 탭 '앱' 화면의 한 줄 */
function row(){if($('seFm'))return;const d=document.createElement('details');d.className='sg';d.id='seFm';d.innerHTML='<summary id="fmSum"><span class="m" style="width:auto">아이 확인<br><small>어린이 앱의 체크와 쿠폰</small></span><span class="io"></span><span class="num sub" id="seFmN"></span></summary><div class="sgi" id="fmBox"></div>';$('seSh').after(d);d.addEventListener('toggle',()=>{if(d.open){draw();run()}});draw()}
function draw(){card();const e=$('seFm');if(!e)return;const n=wait(),on=live();$('seFmN').textContent=B.TUT?'':!on?'쓰지 않음':cut()?'끊김':n?n+'개':'사용 중';if(!e.open)return;const a=document.activeElement;if(a&&$('fmBox').contains(a)&&a.tagName==='INPUT')return;
 const no=noPush(),sg=`<div class="seg" role="group" aria-label="아이 확인">${bt('no','쓰지 않음','',` aria-pressed="${!on}"`)}${bt('yes','사용','',` aria-pressed="${on}"`)}</div>`,h=p('사용하면 통계 탭의 요약 아래에 아이가 체크한 것이 나옵니다.')+sg+(!on?(me?p('이 휴대폰의 연결은 남아 있습니다. 다시 \'사용\'을 누르면 이어서 보입니다.','note'):''):cut()?p('이 휴대폰의 연결이 끊긴 것 같습니다. 다른 부모님 휴대폰에서 끊었거나 가족을 새로 만든 때입니다.')+bt('out','이 휴대폰의 연결 지우기','go'):
  (err?p(ERR[err]||ERR.srv,'note'):'')+(kids().length?bt('open',n?`확인할 것 ${n}개 보기`:'아이 확인하기','go'):p('아직 연결한 아이 휴대폰이 없습니다. 아이 앱의 부모님 탭 → 보상 정하기 → 부모님 휴대폰으로 허락하기에서 연결 글자를 본 뒤, 아래를 눌러 넣어 주세요.'))+bt('code','휴대폰 연결하기',kids().length?'ghost':'go')+
  '<p class="sgl">알림</p>'+(no?p(no):me.on&&epOk?`<div class="er"><label for="fmT">저녁에 모아서 알리는 시각</label><input class="memo" type="time" id="fmT" value="${hm(me.m)}" required></div>`+p(`매일 ${tx2(me.m)}에 기다리는 것이 있을 때만 한 번 알려 드립니다. 약속 쿠폰은 바로 알려 드립니다(아이마다 하루 세 번까지).`,'note')+bt('off','이 알림 끄기'):p('아이가 확인을 기다리면 휴대폰 알림으로 알려 드립니다.')+bt('on','알림 켜기','go'))+
  '<p class="sgl">연결한 휴대폰</p>'+M.map(m=>`<div class="fmr"><span>${m.r==='c'?esc(nameOf(m.id)):'부모님'}${m.id===me.id?' (이 휴대폰)':''}<small>마지막으로 연결한 때: ${when(m.l)}</small></span><span class="fmb">${m.r==='c'?bt('nm-'+m.id,'이름','essb'):''}${bt('x-'+m.id,'끊기','essb')}</span></div>`).join('')+p('약속과 금액은 가족의 휴대폰에서만 열리고 서버는 읽지 못합니다. 아이 이름은 이 휴대폰에만 있습니다.','note'));
 const b=$('fmBox');if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}}
/* 처음 연결하는 창 */
const ios=()=>B.IOS&&!navigator.standalone;
function setup(){B.openPop('아이 확인 연결하기',ios()?p('아이폰에서는 홈 화면의 유돈노미 아이콘으로 열어서 연결해 주세요. 인터넷 창에서 연결하면 홈 화면 앱에는 나타나지 않습니다.'):
 p('아이가 체크한 것을 이 휴대폰에서 보고 허락합니다.')+bt('s-make','가족 처음 만들기','go')+p('기기 간 동기화에 쓰는 등록 열쇠가 필요합니다. 가족에서 한 분만 하시면 됩니다.','note')+bt('s-join','이미 만든 가족에 들어가기')+p('이 휴대폰에 나온 글자를 먼저 연결한 부모님 휴대폰에 넣습니다. 열쇠는 필요 없습니다.','note'),'fmSum','fm','')}
const ms=t=>{const e=$('fmMs');if(e)e.textContent=t},MS='<p class="note" id="fmMs" role="status"></p>';
const done=async z=>{me={nm:{},m:1260,on:0,...z};await keep();bad=0;err='';row();await run()};
const setGo=()=>{B.closePop();location.hash='#edit';if(B.seGo)setTimeout(()=>B.seGo('seFm'),60)};
async function make(again){const k=F.keyFix(($('fmKey')||{}).value);if(!k){ms('열쇠가 맞지 않습니다. 20글자를 다시 봐 주세요');return}ms('만드는 중입니다…');let r;try{r=await F.make(P,k,again)}catch(_){ms('서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}
 if(r.s===409){ms('이미 만든 가족이 있습니다. 다른 휴대폰에서 만드셨으면 뒤로 가서 \'이미 만든 가족에 들어가기\'를 눌러 주세요.');const e=$('fmMs');if(e&&!$('fmAg'))e.insertAdjacentHTML('afterend',`<div id="fmAg">${bt('s-again','전의 연결을 모두 끊고 새로 만들기')}</div>`);return}
 if(r.s!==200){ms(r.s===403?'서버가 이 열쇠를 받지 않습니다. 적어 둔 열쇠가 맞는지 봐 주세요':'만들지 못했습니다. 조금 뒤에 다시 해 주세요');return}
 try{await done(r.me)}catch(_){ms('이 휴대폰에 열쇠를 저장하지 못했습니다');return}B.toast('가족을 만들었습니다');setGo()}
async function join(){B.openPop('가족에 들어가기',p('글자를 만드는 중입니다…')+MS,'fmSum','fm','');let a;try{a=await F.ask(P,'p')}catch(_){ms('서버에 닿지 못했습니다. 인터넷을 확인하고 다시 해 주세요');return}
 if(a.s!==200){ms(a.s===404?'아직 만든 가족이 없습니다. 먼저 한 분이 가족을 만들어 주세요.':'지금은 연결할 수 없습니다. 조금 뒤에 다시 해 주세요.');return}
 pr=a;$('popB').innerHTML=p("먼저 연결한 부모님 휴대폰의 유돈노미에서 설정 탭 → '앱' → '아이 확인' → '휴대폰 연결하기'를 누르고 이 글자를 넣어 주세요. 10분 동안만 쓸 수 있습니다.")+`<p class="fmc" id="fmShow">${F.codeShow(a.c)}</p>`+MS;ms('기다리는 중입니다.');clearInterval(pt);pt=setInterval(poll,2500)}
async function poll(){if(!pr||Date.now()-pr.t>=F.FT){clearInterval(pt);pr=null;if($('fmShow')){$('fmShow').remove();ms('10분이 지나 글자가 사라졌습니다. 처음부터 다시 해 주세요.')}return}if(pb||!vis())return;pb=1;
 try{const a=pr,q=await F.asked(P,a);if(q&&q.f){clearInterval(pt);pr=null;await done({...a.k,id:a.id,tk:a.tk,f:q.f,root:q.root,c:null});B.toast('연결했습니다');setGo()}}catch(_){}pb=0}
let fz=null;async function code(){const c=F.codeFix($('fmCode').value);if(!c){ms('여덟 글자를 다시 봐 주세요');return}ms('찾는 중입니다…');let z;try{z=await F.look(P,me,c)}catch(_){ms('서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}
 if(z.e){ms(z.e===429?'여러 번 틀렸습니다. 10분 뒤에 다시 해 주세요':'그 글자의 휴대폰을 찾지 못했습니다. 글자가 맞는지, 10분이 지나지 않았는지 봐 주세요');return}
 fz=z;$('popB').innerHTML=(z.m.r==='c'?p('<b class="ink">아이 휴대폰을 찾았습니다.</b> 이 휴대폰에서 부를 이름을 적어 주세요. 이름은 서버로 보내지 않습니다.')+'<input class="memo" id="fmNm" type="text" maxlength="12" autocomplete="off" placeholder="예: 첫째" aria-label="아이를 부르는 이름">':p('<b class="ink">부모님 휴대폰을 찾았습니다.</b> 연결하면 그 휴대폰에서도 아이가 체크한 것을 보고 허락할 수 있습니다. 부모님 휴대폰이 맞을 때만 연결해 주세요.'))+bt('admit','연결하기','go')+MS}
async function admit(){if(!fz)return;const z=fz,n=($('fmNm')||{}).value;ms('연결하는 중입니다…');let s;try{if(!me.c)throw Error('cert');s=await F.admit(P,me,z)}catch(_){ms('연결하지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}
 if(s!==200){ms('연결하지 못했습니다. 글자를 새로 만들어 다시 해 주세요. 휴대폰은 모두 열 대, 부모님은 네 대까지입니다');return}fz=null;if(n&&n.trim()){me.nm={...me.nm,[z.m.id]:n.trim().slice(0,12)};await keep()}B.closePop();B.toast('연결했습니다');run()}
/* 서버가 더 알리지 않게. 닿지 못하면 끄지 않음(껐다고 하고 알림이 오면 안 됨). 이미 끊긴 휴대폰은 알림도 없음 */
async function quiet(){const r=await P('push',{d:me.id,k:me.tk,off:1}).catch(()=>null);if(r&&(r.s===200||r.s===401))return 1;B.toast('끄지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return 0}
/* 답 보내기 */
async function send(q,L,t){if(!L.length||pb)return;pb=1;const k=M.find(m=>m.id===q.c);try{const o=[];for(const[x,v]of L)o.push([x.i,await F.answer(me,me.f,k,x.i,v)]);const r=await P('ans',{d:me.id,k:me.tk,c:q.c,L:o});if(r.s!==200)throw 0;
  const I=new Set(L.map(a=>a[0].i));q.it=q.it.filter(x=>!I.has(x.i));q.gv=q.gv.filter(x=>!I.has(x.i));B.toast(r.j.n<L.length?'그사이 바뀌었거나 다른 휴대폰에서 확인한 것이 있습니다. 다시 봐 주세요':t);draw();if(!left()&&!q.gv.length&&isOpen()&&r.j.n===L.length)B.closePop();else if(isOpen())pop()}catch(_){B.toast('보내지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요')}pb=0;run()}
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-fm]');if(!b||B.TUT)return;const[a,i,id,...v]=b.dataset.fm.split(/-(?=.)/),k=b.dataset.fm,q=Q[+i],x=q&&q.it.find(o=>k.startsWith(a+'-'+i+'-'+o.i));
 if(k==='open'){pk='';pop();run()}else if(k.startsWith('see-')){pk=k.slice(4);pop();run()}else if(k==='set')setGo();else if(k.startsWith('cd-'))codeShow(k.slice(3));
 else if(/^g[pmnu]-/.test(k)){const g=Q[+i],y=g&&g.gv.find(o=>k===a+'-'+i+'-'+o.i);if(!y)return;const say=(t,s,f,ok='네, 줬어요')=>B.ask(t,`<p class="sub">${s}</p>`,ok,f);
  if(a==='gp'){let v=y.a;B.ask('실제로 주셨나요?',`<p class="sub">아이 앱에 받은 돈으로 적히고, 쓸 돈과 모을 돈에 나뉘어 들어갑니다. 일부만 주셨으면 금액을 고쳐 주세요.</p><div class="fmo"><label for="fmPa">준 금액 (원)</label><input class="memo" id="fmPa" inputmode="numeric" maxlength="9" value="${y.a}"></div>`,'네, 줬어요',()=>{if(!(v>0)||v>y.a){B.toast(v>y.a?`줄 돈은 ${won(y.a)}입니다. 그보다 많이는 적을 수 없습니다`:'준 금액을 적어 주세요');return}send(g,[[y,v]],won(v)+'을 줬다고 적었습니다')});$('fmPa').addEventListener('input',e=>{v=+e.target.value.replace(/\D/g,'')||0;e.target.value=v||''})}
  else if(a==='gm')say(won(y.a)+'을 실제로 주셨나요?','받은 돈으로 적히고 저금통에 들어갑니다.',()=>send(g,[[y,1]],'보태 준 돈을 적었습니다'));
  else if(a==='gn')say('이번에는 보태지 않을까요?','새로 넣은 돈은 셈한 것으로 하고, 다음에 넣는 돈부터 다시 셉니다.',()=>send(g,[[y,0]],'이번에는 넘어갔습니다'),'네, 넘어가기');
  else say(`'${esc(y.r)}' 쿠폰을 함께 쓰셨나요?`,'쓴 쿠폰으로 적힙니다.',()=>send(g,[[y,1]],'쿠폰을 썼다고 적었습니다'),'네, 함께했습니다')}
 else if(k==='yes'){if(live())return;if(!me){setup();return}me.off=0;me.on=me.pn||0;await keep();draw();run()}
 else if(k==='no'){if(!live())return;if(me.on&&!await quiet())return;me.pn=me.on;me.on=0;me.off=1;epOk=0;await keep();draw();B.toast('아이 확인을 껐습니다')}
else if(k==='s-make')B.openPop('가족 만들기',p('등록 열쇠를 넣어 주세요. 기기 간 동기화에 등록할 때 적어 둔 20글자입니다. 앱은 열쇠를 저장하지 않습니다. 아이 휴대폰에는 넣지 마세요.')+'<input class="memo" id="fmKey" type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="30" placeholder="20글자" aria-label="등록 열쇠">'+bt('mk','만들기','go')+MS,'fmSum','fm','');
 else if(k==='mk'){b.disabled=true;await make();b.disabled=false}else if(k==='s-again')B.ask('전의 연결을 모두 끊을까요?','<p class="sub">지금 연결된 부모님과 아이 휴대폰이 모두 끊기고, 하나씩 다시 연결해야 합니다. 아이의 기록은 그대로 있습니다.</p>','끊고 새로 만들기',()=>make(1));
 else if(k==='s-join')join();else if(k==='code'){fz=null;B.openPop('휴대폰 연결하기',p('아이 휴대폰이나 다른 부모님 휴대폰에 나온 여덟 글자를 넣어 주세요.')+'<input class="memo" id="fmCode" type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="12" placeholder="여덟 글자" aria-label="연결 글자">'+bt('look','찾기','go')+MS,'fmSum','fm','')}
 else if(k==='look'){b.disabled=true;await code();b.disabled=false}else if(k==='admit'){b.disabled=true;await admit();b.disabled=false}
 else if(k==='on'){b.disabled=true;let t;try{t=await turnOn()}catch(_){t='알림을 켜지 못했습니다'}B.toast(t);draw();b.disabled=false}
 else if(k==='off'){if(!await quiet())return;me.on=0;epOk=0;await keep();draw();B.toast('아이 알림을 껐습니다. 가계부 알림은 그대로입니다')}
 else if(k==='out')B.ask('이 휴대폰의 연결을 지울까요?','<p class="sub">가계부 기록은 그대로 있습니다.</p>','지우기',async()=>{await drop();draw()});
 else if(a==='nm'){const c=k.slice(3);B.openPop('아이 이름',p('이 휴대폰에서만 쓰는 이름입니다.')+`<input class="memo" id="fmNm" type="text" maxlength="12" autocomplete="off" value="${esc((me.nm||{})[c]||'')}" aria-label="아이를 부르는 이름">`+bt('ns-'+c,'저장','go'),'fmSum','fm','')}
 else if(a==='ns'){const c=k.slice(3),n=$('fmNm').value.trim().slice(0,12);me.nm={...me.nm};if(n)me.nm[c]=n;else delete me.nm[c];await keep();B.closePop();draw()}
 else if(a==='x'){const c=k.slice(2),my=c===me.id,m=M.find(o=>o.id===c)||{};B.ask(my?'이 휴대폰의 연결을 끊을까요?':(m.r==='c'?`'${esc(nameOf(c))}' 휴대폰`:'다른 부모님 휴대폰')+'의 연결을 끊을까요?',`<p class="sub">${m.r==='c'?'아이 앱에는 부모님 번호가 없어서, 다시 연결할 때까지 허락하거나 약속을 고칠 수 없습니다. 번호로 돌아가시려면 먼저 아이 앱의 부모님 창에서 ‘연결 끊기’를 눌러 주세요.':'그 휴대폰에서는 아이가 체크한 것을 볼 수 없습니다.'} 다시 쓰려면 새로 연결해야 합니다.</p>`,'끊기',async()=>{const r=await P('cut',{d:me.id,k:me.tk,id:c}).catch(()=>null);if(!r||r.s!==200){B.toast('끊지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}if(my)await drop();B.toast('연결을 끊었습니다');draw();run()})}
 else if(!x&&a!=='ok')return;
 else if(a==='v'){sel[q.c+x.i]=+k.slice((a+'-'+i+'-'+x.i+'-').length);delete own[q.c+x.i];pop()}
 else if(a==='o'){const z=q.c+x.i,o=own[z];own={};if(!o)own[z]=1;pop();const e=$('fmA');if(e)e.focus()}
 else if(a==='y')send(q,[[x,1]],'확인했습니다. 아이 앱을 열면 쿠폰이 나옵니다');
 else if(a==='n'){if(x.y==='sv')B.ask('이 쿠폰을 취소할까요?','<p class="sub">아이가 모은 돈은 그대로이고, 다음에 모으는 돈부터 다시 셉니다.</p>','취소하기',()=>send(q,[[x,0]],'쿠폰을 취소했습니다'),'그대로 두기');else send(q,[[x,0]],'아직이라고 알렸습니다')}
 else if(a==='ok'&&q){const L=q.it.filter(o=>o.y==='ck').map(o=>[o,val(q,o)]);b.disabled=true;send(q,L,'허락했습니다. 아이 앱을 열면 반영됩니다')}
});
document.addEventListener('input',e=>{const f=e.target.dataset&&e.target.dataset.fa;if(!f)return;const j=f.indexOf('-'),q=Q[+f.slice(0,j)],x=q&&q.it.find(o=>o.i===f.slice(j+1));if(!x)return;const n=Math.min(1e6,+e.target.value.replace(/\D/g,'')||0);e.target.value=n||'';sel[q.c+x.i]=x.k==='f'?-n||0:n});
document.addEventListener('focusout',e=>{if(e.target.id==='fmA')setTimeout(()=>{if(isOpen())pop()},150)});
document.addEventListener('change',async e=>{if(e.target.id!=='fmT'||!me||!/^\d\d:\d\d$/.test(e.target.value))return;const v=e.target.value;me.m=+v.slice(0,2)*60+ +v.slice(3,5);await keep();const s=await pushUp('',-1).catch(()=>0);B.toast(s===200?'알림 시각을 바꿨습니다':'인터넷에 연결되면 바뀝니다')});
document.addEventListener('visibilitychange',()=>{if(vis())run()});addEventListener('online',()=>run());
setInterval(()=>{if(me&&vis()&&Date.now()-last>(isOpen()||($('seFm')||{}).open?20000:300000))run()},5000);
const ready=(async()=>{try{me=await tx('readonly',s=>s.get('me'))||null;if(me)M=me.K||[]}catch(_){me=null}row();if(!me)return;row();if(!me.off)await run();else draw()})();
return{card,show:()=>ready.then(()=>{if(!me)localStorage.setItem('sb-fam','0');row();$('seSh').open=false;B.seGo('seFm')}),open:()=>ready.then(()=>{if(live()){pk='';pop();run()}}),push:()=>{if(me)run()},ready,get on(){return!!me&&!!me.on},_:{get me(){return me},get Q(){return Q},get M(){return M},run}}}
})(window);
