/* 어린이: 부모님께 허락받기, 아이 앱 쪽 (4.2). 글자와 도장은 okc.js, 부모님이 여는 화면은 ok/. 서버와 주고받지 않음
   옆에 있을 때: '부모님 확인'을 누르면 허락받을 것과 카메라가 함께 나옴 → 부모님이 보고 '아이 허락' 화면에서 QR을 띄움 → 비추면 끝. 멀리 있을 때: 카카오톡 링크와 답 글
   허락하는 부모님의 공개 열쇠는 기록 안의 par.kp = [{i 패스키 번호, s 공개 열쇠, t 등록한 때}]
   KEY-ask = {c 이 아이 앱의 번호, q {부탁 번호: {h 내용의 지문, t 만든 때, u 링크, j 내용, K 칸마다의 이름, O 칸마다 고를 값, y 줄 돈의 이름, w 부모님 창을 여는 부탁이면 어느 창, o 카카오톡으로 보냄}}, g 기다리는 등록 {r, t, u, o}, lt 마지막으로 쓴 QR의 때, mx 이 휴대폰에서 본 가장 늦은 때}. 한 번 쓴 부탁은 지워서 같은 답이 두 번 쓰이지 않음 */
(root=>{'use strict';
root.ydnAsk=B=>{
const F=root.ydnOkc,LS=localStorage,KA=B.key+'-ask',$=B.$,DAY=864e5,MAX=60,URL0=new URL('../ok/',B.src).href;
const st=()=>{try{return JSON.parse(LS.getItem(KA))||{}}catch(_){return{}}},put=s=>LS.setItem(KA,JSON.stringify(s)),ids=()=>(B.kp()||[]).map(k=>k.i);
/* 시계를 뒤로 돌려 전에 찍어 둔 QR을 쓰는 것을 막음 */
const mark=()=>{const s=st(),n=Date.now();if(B.kp()&&!((s.mx||0)>n-30000)){s.mx=n;put(s)}};
const live=()=>{const g=st().g;return g&&Math.abs(Date.now()-g.t)<F.TEN?g:null};
const dt=t=>{const d=new Date(t);return d.getMonth()+1+'월 '+d.getDate()+'일 '+(d.getHours()<12?'오전 ':'오후 ')+(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0')};
const js=(g,f)=>root[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL(f,B.src).href;s.onload=ok;s.onerror=()=>{s.remove();no(Error('net'))};document.head.appendChild(s)});
/* ── 부탁 ── 같은 내용이면 전에 만든 것을 다시 씀(보낸 링크의 답도 그대로 쓰이게). 부모님 창을 여는 것은 10분만 */
async function make(o,x){const j=JSON.stringify([o,x]),s=st(),q=s.q||{},was=Object.keys(q).find(r=>q[r].j===j&&Date.now()-q[r].t<(x.w?F.TEN/2:DAY));if(was)return{r:was,...q[was]};
 const r=F.rid(),t=Date.now(),p=await F.pack({v:1,r,t,...o}),e={h:await F.sha(p),t,u:URL0+'#'+p,j,...x},z=st(),a=z.q||{};a[r]=e;z.q={};Object.keys(a).filter(k=>t-a[k].t<30*DAY).sort((m,n)=>a[n].t-a[m].t).slice(0,30).forEach(k=>{z.q[k]=a[k]});put(z);return{r,...e}}
const line=i=>'· '+(i.y==='ck'?+i.d.slice(8)+'일 '+i.n+' '+(i.w<0?'못 지켰어요 −'+B.won(-i.w):i.k==='f'?'지켰어요':B.won(i.w)):i.y==='mt'?'보태 주실 돈 '+B.won(i.a):'약속 쿠폰: '+i.r);
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}}
async function send(t,done){if(navigator.share)try{await navigator.share({text:t});done();return}catch(e){if(e.name==='AbortError')return}await copy(t);done();B.toast('복사했어요. 카카오톡 부모님 대화에 붙여 넣어 주세요')}
/* ── 멀리 있을 때 ── '답 넣기'는 카카오톡으로 보낸 뒤에만 나옴 */
const FAR=on=>'<button class="ghost" type="button" id="akS">💬 멀리 있으면 카카오톡으로 보내기</button><div id="akA"'+(on?'':' hidden')+'><button class="ghost" type="button" id="akR">답 넣기</button><p class="note">부모님의 답이 오면 그 글을 복사하고 눌러요.</p><div id="akP" hidden><textarea class="inp" id="akT" rows="3" placeholder="여기를 길게 눌러 붙여 넣어 주세요" aria-label="부모님의 답"></textarea></div></div>',SAY='<p class="note" id="akN" role="status"></p>',say=t=>{const e=$('akN');if(e)e.textContent=t;else B.toast(t)};
function far(m,s,reg){$('akT').oninput=function(){if(F.find(this.value).length)take(this.value)};
 $('akS').onclick=()=>send(s+'\n'+m.u,()=>{const z=st(),e=reg?z.g:(z.q||{})[m.r];if(e){e.o=1;put(z)}if($('akA'))$('akA').hidden=false});
 $('akR').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(_){if($('akP')){$('akP').hidden=false;$('akT').focus()}return}if(!F.find(t).length){say('복사한 글에 부모님의 답이 없어요. 부모님의 답을 길게 눌러 복사해 주세요.');return}take(t)}}
/* ── 카메라 ── 창이 열리면 바로 켜지고, 창이 닫히거나 바뀌면 꺼짐. got이 참을 돌려주면 멈춤 */
const CAM='<video id="akC" class="akc" playsinline muted autoplay></video>';
async function cam(got){const v=$('akC');let s=null;const stop=()=>{if(s)s.getTracks().forEach(t=>t.stop());s=null};
 try{await js('jsQR','jsqr.js');s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:1280}}})}catch(e){if(v.isConnected){v.hidden=true;say(e.message==='net'?'인터넷에 연결한 뒤 다시 열어 주세요.':'카메라를 쓸 수 없어요. 휴대폰 설정에서 카메라를 허용해 주세요.')}return}
 if(!v.isConnected){stop();return}v.srcObject=s;v.play().catch(()=>{});const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});let last='';
 (async function look(){if(!v.isConnected||document.hidden){stop();if(v.isConnected)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&v.isConnected)cam(got)},{once:true});return}
  if(v.videoWidth&&!on){const k=Math.min(1,900/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=root.jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});if(r&&r.data!==last){last=r.data;const a=F.find(r.data);if(!a.length)say('부모님 화면의 QR이 아니에요.');else if(await got(a[0],r.data)){stop();return}}}
  setTimeout(look,120)})()}
/* 창: 허락받을 것 + 카메라. 매일 체크로 줄 돈은 허락하면 달라지므로 멀리 보낼 때는 지금 금액(due)만 보내고, 부모님 화면이 고른 것과 더해 보여 줌 */
async function home(){mark();
 const all=B.items().filter(i=>i.y!=='pay'),ck=all.filter(i=>i.y==='ck').slice(0,MAX),it=ck.concat(all.filter(i=>i.y!=='ck').slice(0,20)),days=new Set(ck.map(i=>i.d)).size,pay=B.payKey(),due=pay?B.due():0,sum=due+ck.reduce((n,i)=>n+i.w,0),ls=it.filter(i=>i.y!=='mt'),mt=it.find(i=>i.y==='mt'),row=(a,b)=>'<div class="row"><b>'+a+'</b><b class="num">'+B.won(b)+'</b></div>',X='<button class="kmore pf" type="button" id="akO">부모님 창 열기</button><button class="ghost" type="button" id="akB">닫기</button>',h='<h3>부모님 허락</h3>';
 if(!it.length&&due<=0)B.sheet(h+'<p class="note">지금은 허락받을 것이 없어요.</p>'+X);
 else{const m=await make({y:'ask',k:ids(),...F.shut(it),...(pay?{due}:{})},{K:it.map(i=>i.key),O:it.map(i=>i.o||0),y:pay});
  B.sheet(h+'<div class="rwb">'+(ls.length?'<b>허락받을 것 '+ls.length+'개'+(days>1?' ('+days+'일 치)':'')+'</b><p class="note akl">'+ls.map(i=>B.esc(line(i))).join('<br>')+'</p>':'')+(sum>0?row('받을 돈',sum):'')+(mt?row('저금통에 보태 주실 돈',mt.a):'')+'</div><p class="note">부모님께 보여 드리고, 부모님 화면의 QR을 비춰요.</p>'+SAY+CAM+FAR(m.o)+X);
  far(m,'허락을 부탁해요'+(it.length?' ('+it.length+'개)\n'+it.slice(0,6).map(line).join('\n')+(it.length>6?'\n· 그 밖에 '+(it.length-6)+'개':''):'\n· 매일 체크로 받을 돈 '+B.won(due)));cam((a,t)=>near(a,t,ls,mt))}
 $('akB').onclick=B.closeSheet;$('akO').onclick=()=>gate('부모님 창 열기','par')}
/* 번호 없이 부모님 창 열기: 부모님이 허락한 답으로 한 번 */
async function gate(msg,w){if(!B.kp()){lost();return}mark();
 const m=await make({y:'op',k:ids(),w},{w});B.sheet('<h3>'+msg+'</h3><p class="note">부모님 화면의 \'더 보기\'에서 \''+(w==='wipe'?'아이 앱의 기록 모두 지우기':'아이 앱의 부모님 창 열기')+'\'를 누르고, 나온 QR을 비춰요.</p>'+SAY+CAM+FAR(m.o)+'<button class="kmore pf" type="button" id="akF">부모님이 허락할 수 없게 됐어요</button><button class="ghost" type="button" id="akB">닫기</button>');
 far(m,w==='wipe'?'앱의 기록을 모두 지우려고 해요. 허락해 주세요.':'부모님 창을 열어 주세요.');cam((a,t)=>near(a,t,[],null,w));$('akF').onclick=lost;$('akB').onclick=B.closeSheet}
/* 옆에서 찍은 QR. 부모님이 보신 화면의 것(ls, mt)만 적은 대로 허락하고 결과를 크게 보여 줌. 찍어 둔 사진은 1분 남짓 뒤, 또는 더 나중 QR을 쓴 뒤에는 쓸 수 없음 */
async function near(a,text,ls,mt,w){const s=st(),n=Date.now(),kp=B.kp();
 if(a.y!=='Q'){await take(text);return !$('akC')}
 if(!kp||!await F.okA(kp,a,'near')){say('이 앱에 등록한 부모님의 QR이 아니에요. 아이가 둘이면 부모님 화면에서 이름을 확인해 주세요.');return}
 if((s.mx||0)-n>F.SKEW){say('휴대폰 시계가 뒤로 가 있어요. 날짜와 시간을 자동으로 맞춰 주세요.');return}
 if(n-a.t>F.NEAR+30000||a.t-n>30000){say('시간이 지난 QR이에요. 부모님께 확인을 다시 눌러 달라고 해 주세요.');return}
 if(a.t<=(s.lt||0)){say('이미 쓴 QR이에요. 부모님께 확인을 다시 눌러 달라고 해 주세요.');return}
 const go={o:'par',w:'wipe'}[a.w];if(go){if(go!==(w||'par')){say('다른 일을 허락하는 QR이에요. 부모님 화면에서 다시 골라 주세요.');return}s.lt=a.t;s.mx=n;put(s);B.enter(go);return 1}
 if(w){say('허락하는 QR이에요. 부모님 화면의 \'더 보기\'에서 골라 주세요.');return}
 s.lt=a.t;s.mx=n;put(s);if(!B.apply(ls.map(i=>({key:i.key,v:i.y==='ck'?i.w:1})),1)){say('답을 적지 못했어요.');return}
 let got=0,add=0;if(a.w==='p'){if(mt){B.apply([{key:mt.key,v:1}],1);if(!B.items().some(i=>i.key===mt.key))add=mt.a}const k=B.payKey(),d=k?B.due():0;if(d>0){B.apply([{key:k,v:d}],1);if(B.payKey()!==k)got=d}}
 const row=(t,x)=>'<div class="row"><b>'+t+'</b><b class="num">'+B.won(x)+'</b></div>',left=B.payKey()?B.due():0;
 B.sheet('<h3>✅ 부모님이 허락했어요</h3><div class="rwb">'+(ls.length?'<b>'+ls.length+'개</b><p class="note akl">'+ls.map(i=>B.esc(line(i))).join('<br>')+'</p>':'')+(got?row('받은 돈으로 적었어요',got):left>0?row('부모님께 받을 돈',left):'')+(add?row('저금통에 넣었어요',add):'')+'</div><button class="go" type="button" id="akB">확인</button>');$('akB').onclick=B.closeSheet;return 1}
/* 휴대폰 기본 카메라로 찍거나 카카오톡에서 공유해 이 앱이 열림. 아이폰은 기본 카메라로 찍으면 홈 화면 앱이 아니라 Safari가 열려 기록이 없으므로 앱에서 찍으라고 알려 줌 */
async function come(t){const a=F.find(t.includes('[')?t:'#ok='+t)[0],g=live();if(!a||a.y!=='Q'&&(B.kp()||g)){take(t.includes('[')?t:'#ok='+t);return}
 if(!B.kp()||a.y!=='Q'){B.sheet('<h3>앱에서 찍어 주세요</h3><p class="note">기본 카메라로 찍으면 이 화면이 따로 열려서 기록에 적히지 않아요. 홈 화면의 <b>유돈노미 어린이</b>를 열고 <b>매일 체크 → 부모님 확인</b>을 누른 뒤 비춰 주세요.</p><button class="go" type="button" id="akB">확인</button>');$('akB').onclick=B.closeSheet;return}
 const z='#ok='+t;if(a.w==='o'||a.w==='w'){await gate(a.w==='o'?'부모님 창 열기':'기록 모두 지우기',a.w==='o'?'par':'wipe');await near(a,z,[],null,a.w==='o'?'par':'wipe');return}
 const it=B.items();await home();await near(a,z,it.filter(i=>i.y==='ck').slice(0,MAX).concat(it.filter(i=>i.y==='cp'||i.y==='sv').slice(0,20)),it.find(i=>i.y==='mt'))}
/* ── 멀리서 온 답을 확인하고 적음 ── quiet면 새 답이 없을 때 아무 말도 하지 않음 */
let on=0;async function take(text,quiet){if(on)return;on=1;let bad='';try{bad=await take1(text)}catch(_){bad='답을 읽지 못했어요. 다시 해 주세요.'}on=0;if(bad&&!quiet)say(bad)}
async function take1(text){
 let n=0,bad='',go='';
 for(const a of F.find(text)){
  if(a.y==='R'){const s=st(),g=live();if(!g||g.r!==a.r){bad=st().g&&st().g.r===a.r?'10분이 지나 이 등록은 쓸 수 없어요. 처음부터 다시 해 주세요.':'이 앱에서 부탁한 등록이 아니에요.';continue}
   if(!/^[\w-]{87}$/.test(a.s)||!/^[\w-]{10,400}$/.test(a.i)){bad='등록하는 답이 맞지 않아요.';continue}
   clearInterval(tk);delete s.g;put(s);B.adopt({i:a.i,s:a.s,t:Date.now()});B.closeSheet();B.toast('등록했어요. 이제 부모님 휴대폰으로 허락해요');return''}
  const s=st(),q=(s.q||{})[a.r],kp=B.kp();if(!q||!kp){bad='이미 받았거나, 이 앱에서 보낸 부탁의 답이 아니에요.';continue}
  if(!await F.okA(kp,a,q.h)){bad='등록한 부모님의 답이 아니에요.';continue}
  delete s.q[a.r];
  if(q.w){put(s);if(a.x!=='1')continue;if(Math.abs(Date.now()-q.t)<F.TEN)go=q.w;else bad='10분이 지나 이 답으로는 창을 열 수 없어요.';continue}
  /* 칸마다 한 글자: 매일 체크는 고른 차례, 나머지는 1이나 0, -는 답하지 않음. _ 뒤는 준 돈. 허락을 먼저 적고, 그 금액이 더해진 뒤에 준 돈을 적음 */
  const[v,p]=a.x.split('_'),L=q.K.map((key,i)=>{const c=v[i];return c==null||c==='-'?null:{key,v:q.O[i]?q.O[i][+c]:+c}}).filter(Boolean);
  if(v.length!==q.K.length||L.some(x=>!Number.isInteger(x.v))||!B.apply(L)){bad='답을 적지 못했어요.';continue}put(s);
  if(p&&q.y){const was=B.payKey();B.apply([{key:q.y,v:+p}]);B.toast(B.payKey()!==was?'부모님이 허락했어요. 받은 돈 '+B.won(+p)+'도 적었어요':'허락은 적었어요. 줄 돈이 그사이 달라져서 준 돈은 못 적었어요')}
  n++}
 if(go){B.enter(go);return''}if(n){B.closeSheet();return''}return bad}
/* ── 등록 ── 부모님 창에서만 시작. 10분 동안만 쓸 수 있음(부모님 화면과 아이 앱이 저마다의 시계로 확인) */
async function enroll(){const r=F.rid(),t=Date.now(),c=st().c||F.rid(),p=await F.pack({v:1,y:'reg',r,t,c});if(!B.open()){B.closeSheet();return}const s=st();s.c=c;s.g={r,t,u:URL0+'#'+p};put(s);wait()}
let tk=0;function wait(){const g=live();clearInterval(tk);if(!g){B.closeSheet();B.toast('10분이 지났어요. 부모님 창에서 다시 시작해 주세요');return}B.shut();
 const no=()=>{const s=st();delete s.g;put(s);B.closeSheet()},NO='<button class="ghost" type="button" id="akB">그만두기</button>',H='<h3>부모님 휴대폰 등록하기</h3><p class="note">';
 B.sheet(H+'① 부모님 휴대폰의 카메라로 이 QR을 찍고 \'등록하기\'를 눌러요.'+(B.kp()?'':' 등록하면 네 자리 번호는 없어져요.')+'</p><div id="akG"></div>'+SAY+'<button class="go" type="button" id="akQ">다음</button>'+FAR(g.o)+NO);
 js('qrcode','../ok/qr.js').then(()=>{if($('akG'))$('akG').innerHTML=F.qr(g.u)}).catch(()=>say('인터넷에 연결한 뒤 다시 열어 주세요.'));far(g,'유돈노미 어린이에서 허락하는 부모님으로 등록해 주세요. 10분 안에 눌러 주세요.',1);$('akB').onclick=no;
 $('akQ').onclick=()=>{B.sheet(H+'② 부모님 화면에 나온 QR을 비춰요.</p>'+SAY+CAM+'<i id="akG" hidden></i>'+NO);$('akB').onclick=no;cam(async(a,t)=>{if(a.y!=='R'){say('등록하는 QR이 아니에요.');return}await take(t);return !$('akC')})};
 tk=setInterval(()=>{if(!$('akG')){clearInterval(tk);return}const z=live();if(!z||z.r!==g.r){clearInterval(tk);if(!z)wait()}},1000)}
/* 부모님 창에서 '보기' */
function view(){if(!B.open()){B.closeSheet();return}const L=B.kp();if(!L){enroll();return}
 B.sheet('<h3>📷 QR로 허락하기</h3><div class="rwb"><b>허락하는 휴대폰 '+L.length+'대</b>'+L.map((k,i)=>'<div class="row"><span>'+dt(k.t)+' 등록</span>'+(L.length>1?'<button class="chip" type="button" data-akd="'+i+'">지우기</button>':'')+'</div>').join('')+'</div>'+(L.length<4?'<button class="go" type="button" id="akE">다른 부모님 휴대폰 더하기</button>':'')+'<button class="ghost" type="button" id="akB">돌아가기</button><button class="kmore pf" type="button" id="akX">그만 쓰기</button>');
 $('akB').onclick=B.back;if($('akE'))$('akE').onclick=enroll;document.querySelectorAll('[data-akd]').forEach(b=>{b.onclick=()=>B.ask('이 휴대폰을 지울까요?<br><small class="sub">'+dt(L[+b.dataset.akd].t)+'에 등록한 휴대폰으로는 허락할 수 없게 돼요.</small>','지우기',()=>B.drop(L[+b.dataset.akd].i),view)});
 $('akX').onclick=()=>{let go=0;B.ask('QR로 허락하기를 그만 쓸까요?<br><small class="sub">기록은 그대로 있어요. 먼저 부모님 번호를 새로 정해요.</small>','번호 정하기',()=>{go=1},()=>go?B.unlink(leave):view())}}
/* 등록한 휴대폰을 모두 잃었을 때: 번호를 잊었을 때와 같은 길(보상이 꺼지고, 새로 정한 날이 부모님 창에 남음) */
const lost=()=>B.reset('<small class="sub">다른 부모님 휴대폰을 등록해 두셨으면 그 휴대폰으로 허락할 수 있어요.</small><br>',leave);
function leave(){const c=st().c;put(c?{c}:{})}
/* 답을 복사하고 돌아왔을 때 저절로 받기: 붙여넣기를 이미 허용한 안드로이드 크롬에서만. 아이폰은 한 번 눌러야 함 */
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState!=='visible'||!Object.values(st().q||{}).some(q=>q.o)&&!(live()||{}).o)return;try{const p=await navigator.permissions.query({name:'clipboard-read'});if(p.state!=='granted')return;await new Promise(f=>setTimeout(f,400));const t=await navigator.clipboard.readText(),q=st().q||{},g=live();if(F.find(t).some(a=>a.y==='A'?q[a.r]:g&&g.r===a.r))take(t,1)}catch(_){}});
mark();return{changed:mark,home,gate,view,wait,take,come,leave,line:()=>B.kp()?'부모님 휴대폰 '+B.kp().length+'대로 허락해요.':''}}
})(window);
