/* 어린이: 카카오톡으로 부탁하고 허락받기, 아이 앱 쪽 (4.2). 글자와 도장은 okc.js, 부모님이 여는 화면은 ok/. 서버와 주고받지 않음
   허락하는 사람(한 명)의 공개 열쇠는 기록 안의 par.kp = {s 공개 열쇠, t 등록한 때, n 부모님 화면에 보일 아이 별명}
   KEY-ask = {q {부탁 번호: {h 내용의 지문, K 칸마다의 이름, t 보낸 때, w 부모님 창을 여는 부탁이면 어느 창}}, g 기다리는 등록 {r, h, t, n, c}, c 이 아이 앱의 번호(다시 등록해도 부모님 화면에 같은 아이로 나오게), lt 마지막으로 받은 QR의 때, mx 이 휴대폰에서 본 가장 늦은 때}. 한 번 쓴 부탁은 지워서 같은 답이 두 번 쓰이지 않음 */
(root=>{'use strict';
root.ydnAsk=B=>{
const F=root.ydnOkc,LS=localStorage,KA=B.key+'-ask',$=B.$,esc=B.esc,DAY=864e5,MAX=40,URL0=new URL('../ok/',B.src).href;
const st=()=>{try{return JSON.parse(LS.getItem(KA))||{}}catch(_){return{}}},put=s=>LS.setItem(KA,JSON.stringify(s));
const live=()=>{const g=st().g;return g&&Math.abs(Date.now()-g.t)<F.TEN?g:null};
/* 시계를 뒤로 돌려 전에 찍어 둔 QR을 쓰는 것을 막음: 본 적이 있는 가장 늦은 때보다 2분 넘게 앞이면 QR을 받지 않음. 부모님의 카카오톡 답을 받으면 다시 셈 */
const mark=()=>{const s=st(),n=Date.now();if(B.kp()&&!((s.mx||0)>n-30000)){s.mx=n;put(s)}},back_=()=>(st().mx||0)-Date.now()>F.SKEW;
const dt=t=>{const d=new Date(t);return d.getMonth()+1+'월 '+d.getDate()+'일 '+(d.getHours()<12?'오전 ':'오후 ')+(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0')};
const HEAD='<h3>💬 부모님 허락</h3>',BACK='<button class="ghost" type="button" id="akB">닫기</button>';
/* ── 보내기 ── 누르기 전에 글을 만들어 둠(아이폰은 누른 뒤 오래 걸리면 공유 창을 열지 않음) */
async function make(o){const r=F.rid(),p=await F.pack({v:1,r,t:Date.now(),...o});return{r,h:await F.sha(p),u:URL0+'#'+p}}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}}
async function send(t,done){if(navigator.share)try{await navigator.share({text:t});done();return}catch(e){if(e.name==='AbortError')return}await copy(t);done();B.toast('복사했어요. 카카오톡 부모님 대화에 붙여 넣어 주세요')}
function keep(m,x){const s=st(),q=s.q||{};q[m.r]={h:m.h,t:Date.now(),...x};const L=Object.keys(q).filter(r=>Date.now()-q[r].t<30*DAY).sort((a,b)=>q[b].t-q[a].t).slice(0,30);s.q={};L.forEach(r=>{s.q[r]=q[r]});put(s)}
const line=i=>'· '+(i.y==='ck'?+i.d.slice(8)+'일 '+i.n+' '+(i.w<0?'못 지켰어요':i.k==='f'?'지켰어요':B.won(i.w)):i.y==='pay'?'매일 체크로 받을 돈 '+B.won(i.a):i.y==='mt'?'보태 주실 돈 '+B.won(i.a):i.y==='us'?'함께한 쿠폰: '+i.r:'약속 쿠폰: '+i.r);
/* 아이가 보는 창: 기다리는 것을 며칠 치든 한 번에 보내고, 답을 받음 */
const list=L=>L.map(i=>esc(line(i))).join('<br>');
async function home(){
 const all=B.items(),ck=all.filter(i=>i.y==='ck').slice(0,MAX),it=ck.concat(all.filter(i=>i.y!=='ck').slice(0,MAX)),days=new Set(ck.map(i=>i.d)).size,sum=B.payKey()?B.more().due+ck.reduce((n,i)=>n+i.w,0):0,near={it:it.filter(i=>i.y==='ck'||i.y==='cp'||i.y==='sv'),w:'par'},rest=it.filter(i=>i.y==='mt'||i.y==='us');mark();
 B.sheet(HEAD+(it.length?'<div class="rwb"><b>'+(near.it.length?'허락받을 것 '+near.it.length+'개'+(days>1?' ('+days+'일 치)':''):'부모님이 확인할 것')+'</b><p class="note akl aks">'+list(near.it)+'</p>'+(rest.length?'<p class="note akl">카카오톡이나 부모님 창에서 확인할 것<br>'+list(rest)+'</p>':'')+(sum>0?'<div class="row"><b>허락하면 받을 돈</b><b class="num">'+B.won(sum)+'</b></div>':'')+'</div><button class="go" type="button" id="akN1">📷 QR 비추기</button><p class="note">부모님이 옆에 계시면 이 화면을 보여 드리고, 부모님 휴대폰에 나온 QR을 찍어요.</p><button class="ghost" type="button" id="akS" disabled>💬 떨어져 있으면 카카오톡으로 보내기</button>':'<p class="note">지금은 보낼 것이 없어요. 체크한 뒤에 다시 눌러 주세요.</p>')+recv('허락 받기',it.length)+'<button class="kmore pf" type="button" id="akO">부모님 창 열기</button>'+BACK);
 $('akB').onclick=B.closeSheet;$('akO').onclick=()=>gate('부모님 창을 열까요?','par');wire(home,near);if(!it.length)return;$('akN1').onclick=()=>scan(home,near);
 /* 매일 체크로 줄 돈은 허락하면 달라지므로 지금 금액(due)만 보내고, 부모님 화면이 고른 것과 더해 보여 줌 */
 const more=B.more(),pay=!!B.payKey(),K=it.filter(i=>i.y!=='pay'),m=await make({y:'ask',n:B.kp().n,p:F.tag(B.kp().s),it:K.map(({key,o,...i})=>({...i,...(o?{o}:{})})),due:pay?more.due:null,nt:more.nt||'',rst:more.rst||''}),b=$('akS');if(!b)return;b.disabled=false;
 b.onclick=()=>send((B.kp().n||'아이')+'가 허락을 부탁해요 ('+it.length+'개)\n'+it.slice(0,6).map(line).join('\n')+(it.length>6?'\n· 그 밖에 '+(it.length-6)+'개':'')+'\n'+m.u,()=>{keep(m,{K:K.map(i=>i.key),y:pay?B.payKey():''});const n=$('akN');if(n)n.textContent='보냈으면 부모님의 답을 기다려요. 답이 오면 그 글을 복사하고 허락 받기를 눌러요.'});
}
/* ── 받기 ── 복사한 답, 부모님 화면의 QR, 갤럭시의 공유. 모두 같은 글 */
const recv=(t,noq)=>'<p class="note" id="akN" role="status">'+(noq?'카카오톡으로 답이 오면 그 글을 복사하고 '+t+'를 눌러요.':'옆에 계시면 부모님 화면의 QR을 비추고, 답을 복사했으면 '+t+'를 눌러요.')+'</p><div class="rowb"><button class="ghost" type="button" id="akR">'+t+'</button>'+(noq?'':'<button class="ghost" type="button" id="akQ">📷 QR 비추기</button>')+'</div><div id="akP" hidden><textarea class="inp" id="akT" rows="3" placeholder="여기를 길게 눌러 부모님의 답을 붙여 넣어 주세요" aria-label="부모님의 답"></textarea></div>';
function wire(back,near){
 const box=()=>{$('akP').hidden=false;$('akT').focus()};$('akT').oninput=function(){if(F.find(this.value).length)take(this.value)};
 $('akR').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(_){if($('akP'))box();return}if(!F.find(t).length){if($('akN'))$('akN').textContent='복사한 글에 부모님의 답이 없어요. 카카오톡에서 부모님의 답을 길게 눌러 복사해 주세요.';return}take(t)};
 if($('akQ'))$('akQ').onclick=()=>scan(back,near)}
const js=(g,f)=>root[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=new URL(f,B.src).href;s.onload=ok;s.onerror=()=>{s.remove();no(Error('net'))};document.head.appendChild(s)});
async function scan(back,near){
 B.sheet(HEAD+'<p class="note" id="akV" role="status">부모님 화면의 QR을 네모 안에 비춰 주세요.</p><video id="akC" class="akc" playsinline muted autoplay></video><button class="ghost" type="button" id="akB">돌아가기</button>');
 const v=$('akC'),say=t=>{const e=$('akV');if(e)e.textContent=t};let s=null;const stop=()=>{if(s)s.getTracks().forEach(t=>t.stop())};$('akB').onclick=()=>{stop();back()};
 try{await js('jsQR','jsqr.js');s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){say(e.message==='net'?'인터넷에 연결한 뒤 다시 눌러 주세요.':'카메라를 쓸 수 없어요. 휴대폰 설정에서 카메라를 허용하거나, 답을 복사해 주세요.');return}
 if(!v.isConnected){stop();return}v.srcObject=s;v.play().catch(()=>{});const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 (function look(){if(!v.isConnected||document.hidden){stop();if(v.isConnected)back();return}
  if(v.videoWidth){const k=Math.min(1,640/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=root.jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});const z=r&&F.seen(r.data);if(z){stop();side(z,back,near);return}if(r&&F.find(r.data).length){stop();take(r.data);return}}
  setTimeout(look,150)})()}
/* 옆에서 찍은 QR. 부모님이 보신 화면(near.it)의 것만 적고, 적은 것을 크게 보여 줌. 찍어 둔 사진은 1분 남짓 뒤, 또는 더 나중 QR을 쓴 뒤에는 쓸 수 없음 */
async function side(a,back,near){const kp=B.kp(),s=st(),n=Date.now(),no=t=>{back();const e=$('akN');if(e)e.textContent=t;B.toast(t)};
 if(!kp||a.c!==kp.c||!await F.okQ(kp.s,a)){no(kp&&a.c!==kp.c?'다른 아이의 QR이에요. 부모님 화면에서 이름을 골라 주세요.':'등록한 부모님의 QR이 아니에요.');return}
 if(back_()){no('휴대폰 시계가 뒤로 가 있어요. 날짜와 시간을 자동으로 맞추거나, 카카오톡으로 보내 주세요.');return}
 if(n-a.t>F.NEAR+30000||a.t-n>30000){no('시간이 지난 QR이에요. 부모님께 새 QR을 보여 달라고 해 주세요.');return}
 if(a.t<=(s.lt||0)){no('이미 쓴 QR이에요. 부모님께 새 QR을 보여 달라고 해 주세요.');return}
 s.lt=a.t;s.mx=Math.max(s.mx||0,n);put(s);
 if(a.w==='o'){B.enter(near&&near.w||'par');return}
 const L=near&&near.it||[];if(L.length&&!B.apply(L.map(i=>({key:i.key,v:i.y==='ck'?i.w:1})))){no('답을 적지 못했어요.');return}
 let got=0;const k=B.payKey();if(a.w==='p'&&k&&B.more().due>0){got=B.more().due;B.apply([{key:k,v:got}]);if(B.payKey()===k)got=0}
 if(!L.length&&!got){no('지금은 허락할 것이 없어요.');return}
 B.sheet('<h3>✅ 부모님이 허락했어요</h3>'+(L.length?'<div class="rwb"><b>'+L.length+'개</b><p class="note akl aks">'+list(L)+'</p></div>':'')+(got?'<div class="row"><b>받은 돈으로 적었어요</b><b class="num">'+B.won(got)+'</b></div>':B.more().due>0?'<div class="row"><span>부모님께 받을 돈</span><b class="num">'+B.won(B.more().due)+'</b></div>':'')+'<button class="go" type="button" id="akB">확인</button>');$('akB').onclick=B.closeSheet}
/* 답을 확인하고 적음. quiet면 새 답이 없을 때 아무 말도 하지 않음 */
let on=0;async function take(text,quiet){if(on)return;on=1;try{await take1(text,quiet)}catch(_){B.toast('답을 읽지 못했어요. 다시 해 주세요')}on=0}
async function take1(text,quiet){
 let n=0,bad='',open='';
 for(const a of F.find(text)){
  if(a.y==='R'){const g=live();if(!g||g.r!==a.r){bad=st().g&&st().g.r===a.r?'10분이 지나 이 등록은 쓸 수 없어요. 처음부터 다시 해 주세요.':'이 앱에서 부탁한 등록이 아니에요.';continue}
   if(Math.abs(a.t-g.t)>F.TEN+F.SKEW||!await F.okR(a,g.h)){bad='등록하는 답이 맞지 않아요.';continue}await sure(g,a);return}
  const s=st(),q=(s.q||{})[a.r],kp=B.kp();if(!q||!kp){bad='이미 받았거나, 이 앱에서 보낸 부탁의 답이 아니에요.';continue}
  if(!await F.okA(kp.s,a,q.h)){bad='등록한 부모님의 답이 아니에요.';continue}
  const v=F.vals(a.x);
  if(q.w){delete s.q[a.r];put(s);if(v[0]===1){if(Math.abs(Date.now()-q.t)<F.TEN)open=q.w;else bad='10분이 지나 이 답으로는 창을 열 수 없어요.'}continue}
  /* 허락을 먼저 적고, 그 금액이 더해진 뒤에 준 돈을 적음 */
  if(v.length!==q.K.length+1||!B.apply(q.K.map((key,i)=>({key,v:v[i]})).filter(x=>x.v!=null))){bad='답을 적지 못했어요.';continue}
  const pay=v[q.K.length];if(pay!=null&&q.y){const was=B.payKey();B.apply([{key:q.y,v:pay}]);B.toast(B.payKey()!==was?'부모님이 확인했어요. 받은 돈 '+B.won(pay)+'도 적었어요':'허락은 적었어요. 줄 돈이 그사이 달라져서 준 돈은 못 적었어요')}
  const z=st();delete z.q[a.r];z.mx=Date.now();put(z);n++}
 if(open){B.enter(open);return}
 if(n){B.closeSheet();return}
 if(bad&&!quiet){const e=$('akN');if(e)e.textContent=bad;else if($('sheet').hidden||$('akC')){B.toast(bad);if($('akC'))B.closeSheet()}else B.toast(bad)}
}
/* ── 한 명 등록 ── 부모님 창에서만 시작. 부탁은 10분 동안만 쓸 수 있음(부모님 화면과 아이 앱이 저마다의 시계로 확인) */
function enroll(){if(!B.open()){B.closeSheet();return}
 B.sheet('<h3>📷 QR · 카카오톡으로 허락하기</h3><p class="note">부모님 <b>한 분</b>을 등록해요. 부모님이 두 분이면 등록한 뒤에 나오는 부모님 링크를 함께 쓰시면 돼요. 부모님 휴대폰의 카메라로 다음 화면의 QR을 찍거나, 카카오톡으로 링크를 보내 눌러 주세요. 등록하면 이 앱의 부모님 번호는 없어져요.</p><p class="note">약속과 금액은 두 휴대폰의 화면과 카카오톡 대화로만 오가고, 앱을 만든 사람에게는 오지 않아요.</p><label class="lbl" for="akM">부모님 화면에 보일 아이 별명 (안 적어도 돼요)</label><input class="inp" id="akM" maxlength="10" autocomplete="off" placeholder="예: 첫째"><button class="go" type="button" id="akS">링크 만들기</button><button class="ghost" type="button" id="akB">돌아가기</button>');
 if(B.kp())$('akM').value=B.kp().n||'';
 $('akB').onclick=B.back;$('akS').onclick=async function(){this.disabled=true;const n=$('akM').value.trim().slice(0,10),t=Date.now(),c=B.kp()&&B.kp().c||st().c||F.rid(),m=await make({y:'reg',n,c});if(!B.open())return;const s=st();s.c=c;s.g={r:m.r,h:m.h,t,n,c,u:m.u};put(s);wait()}}
let tk=0;function wait(){const g=live();clearInterval(tk);if(!g){B.closeSheet();B.toast('10분이 지났어요. 부모님 창에서 다시 시작해 주세요');return}B.shut();
 B.sheet('<h3>허락할 사람 등록하기</h3><p class="lkc" id="akL"></p><p class="note" style="text-align:center;margin-top:0">부모님 휴대폰의 카메라로 찍어 주세요. 시간이 지나면 쓸 수 없어요.</p><div id="akG"></div><button class="ghost" type="button" id="akS">💬 카카오톡으로 링크 보내기</button>'+recv('등록 마치기')+'<button class="ghost" type="button" id="akB">그만두기</button>');
 js('qrcode','../ok/qr.js').then(()=>{if($('akG'))$('akG').innerHTML=F.qr(g.u)}).catch(()=>{});
 const tick=()=>{const e=$('akL'),z=live();if(!e){clearInterval(tk);return}if(!z||z.r!==g.r){clearInterval(tk);if(!z)wait();return}const s=Math.max(0,Math.ceil((g.t+F.TEN-Date.now())/1000));e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};tick();tk=setInterval(tick,1000);
 $('akS').onclick=()=>send((g.n||'아이')+' 앱의 허락하는 사람으로 등록해 주세요. 10분 안에 눌러 주세요.\n'+g.u,()=>{});$('akB').onclick=()=>{const s=st();delete s.g;put(s);B.closeSheet()};wire(wait)}
async function sure(g,a){const n=await F.two(g.h,a.s);clearInterval(tk);
 B.sheet('<h3>부모님 화면의 숫자와 같나요?</h3><p class="lkc">'+n+'</p><p class="note">같으면 등록을 마쳐요. 다르면 다른 휴대폰이 답한 것이니 그만둬 주세요.</p><div class="rowb"><button class="ghost" type="button" id="akB">달라요</button><button class="go" type="button" id="akY">같아요</button></div>');
 $('akB').onclick=()=>{const s=st();delete s.g;put(s);B.closeSheet()};$('akY').onclick=()=>{if(!live()){wait();return}put({c:g.c});B.adopt({s:a.s,t:Date.now(),n:g.n,c:g.c});B.closeSheet();B.toast('등록했어요. 이제 부모님 휴대폰에서 허락해요')}}
/* 부모님 창에서 '보기' */
function view(){if(!B.open()){B.closeSheet();return}if(!B.kp()){enroll();return}
 B.sheet('<h3>📷 QR · 카카오톡으로 허락하기</h3><div class="rwb"><b>부모님을 등록했어요</b><p class="note">등록한 때 '+dt(B.kp().t)+'<br>이때 직접 등록하신 것이 아니면 아이와 이야기해 주세요.</p></div><p class="note">휴대폰을 바꾸셨으면 다시 등록하지 않아도 돼요. 새 휴대폰에서 부모님 링크를 열어 주세요.</p><button class="ghost" type="button" id="akB">돌아가기</button><button class="ghost" type="button" id="akE">다른 사람으로 바꾸기</button><button class="kmore pf" type="button" id="akX">그만 쓰기</button>');
 $('akB').onclick=B.back;$('akE').onclick=enroll;$('akX').onclick=()=>{let go=0;B.ask('카카오톡으로 허락하기를 그만 쓸까요?<br><small class="sub">용돈 기록과 체크한 것은 그대로 있어요. 먼저 이 앱에서 쓸 부모님 번호를 새로 정해요.</small>','번호 정하기',()=>{go=1},()=>go?B.unlink(leave):view())}}
/* 번호 없이 부모님 창 열기: 부모님이 허락한 답으로 한 번, 10분 안에 */
async function gate(msg,w){if(!B.kp()){lostV();return}
 B.sheet('<h3>'+msg+'</h3><p class="note">부모님이 이 휴대폰을 들고 계실 때 써요. 부모님 링크에서 \'아이 앱의 부모님 창 열기\'를 누르고 그 QR을 비추면 한 번 열려요.</p><button class="ghost" type="button" id="akS" disabled>💬 카카오톡으로 부탁 보내기</button>'+recv('답 받기')+BACK+'<button class="kmore pf" type="button" id="akF">부모님이 허락할 수 없게 됐어요</button>');
 $('akB').onclick=B.closeSheet;$('akF').onclick=lostV;mark();wire(()=>gate(msg,w),{it:[],w});
 const m=await make({y:'op',n:B.kp().n,p:F.tag(B.kp().s),w}),b=$('akS');if(!b)return;b.disabled=false;b.onclick=()=>send((B.kp().n||'아이')+(w==='wipe'?' 앱의 기록을 모두 지우려고 해요. 허락해 주세요.\n':' 앱의 부모님 창을 열어 주세요.\n')+m.u,()=>keep(m,{w}))}
/* 부모님 휴대폰과 부모님 링크를 모두 잃었을 때: 번호를 잊었을 때와 같은 길(보상이 꺼지고, 새로 정한 날이 부모님 창에 남음) */
const lostV=()=>B.reset('<small class="sub">휴대폰을 바꾸셨으면 카카오톡 \'나와의 채팅\'에 저장한 부모님 링크를 먼저 열어 보세요.</small><br>',leave);
function leave(){const c=st().c;put(c?{c}:{})}
/* 답을 복사하고 돌아왔을 때 저절로 받기: 붙여넣기를 이미 허용한 안드로이드 크롬에서만. 아이폰은 한 번 눌러야 함 */
async function auto(){if(document.visibilityState!=='visible'||!Object.keys(st().q||{}).length&&!live())return;try{const p=await navigator.permissions.query({name:'clipboard-read'});if(p.state!=='granted')return;await new Promise(f=>setTimeout(f,400));const t=await navigator.clipboard.readText(),q=st().q||{},g=live();if(F.find(t).some(a=>a.y==='A'?q[a.r]:g&&g.r===a.r))take(t,1)}catch(_){}}
document.addEventListener('visibilitychange',auto);
mark();return{changed:mark,home,gate,view,wait,take,leave,line:()=>B.kp()?'부모님을 등록했어요 ('+dt(B.kp().t)+').':''}}
})(window);
