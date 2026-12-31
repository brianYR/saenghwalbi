/* 어린이: 부모님께 허락받기, 아이 앱 쪽 (4.2). 글자와 도장은 okc.js, 부모님 화면은 ok/. 서버와 주고받지 않음
   같이 있을 때만: '부모님 확인'을 누르면 허락받을 것과 카메라가 함께 나옴 → 부모님이 보고 '아이 허락'에서 '확인' → 나온 QR을 비추면 끝
   열쇠는 기록 안의 par.kp. KEY-ask = {lt 마지막으로 쓴 허락의 때, mx 이 휴대폰에서 본 가장 늦은 때} */
(root=>{'use strict';
root.ydnAsk=B=>{
const F=root.ydnOkc,KA=B.key+'-ask',$=B.$,at=f=>new URL(f,B.src).href,z='#ok=';
const st=()=>{try{return JSON.parse(localStorage.getItem(KA))||{}}catch(_){return{}}},put=s=>localStorage.setItem(KA,JSON.stringify(s));
/* 시계를 뒤로 돌려 전에 찍어 둔 QR을 쓰는 것을 막음 */
const mark=()=>{const s=st(),n=Date.now();if(B.kp()&&!((s.mx||0)>n-30000)){s.mx=n;put(s)}};
const line=i=>'· '+(i.y==='ck'?+i.d.slice(8)+'일 '+i.n+' '+(i.w<0?'못 지켰어요 −'+B.won(-i.w):i.k==='f'?'지켰어요':B.won(i.w)):i.y==='mt'?'보태 주실 돈 '+B.won(i.a):'약속 쿠폰: '+i.r),row=(a,b)=>'<div class="row"><b>'+a+'</b><b class="num">'+B.won(b)+'</b></div>';
const SAY='<p class="note" id="akN" role="status"></p>',say=t=>{const e=$('akN');if(e)e.textContent=t;else B.toast(t)},CAM='<video id="akC" class="akc" playsinline muted autoplay></video>',END='<button class="ghost" type="button" id="akB">닫기</button>',LOST='<button class="kmore pf" type="button" id="akF">부모님 휴대폰을 다시 등록해요</button>';
const cam=got=>F.cam($('akC'),at('jsqr.js'),got,say);
/* 화면에 보여 준 것. 허락은 이 목록에만 적힘. s = 허락한 뒤 받을 돈 */
function list(){const it=B.items().filter(i=>i.y!=='pay'),ls=it.filter(i=>i.y==='ck').concat(it.filter(i=>i.y==='cp'||i.y==='sv')),mt=it.find(i=>i.y==='mt')||null;return{ls,mt,s:(B.payKey()?B.due():0)+ls.reduce((n,i)=>n+(i.y==='ck'?i.w:0),0)}}
function home(){mark();const L=list(),days=new Set(L.ls.filter(i=>i.y==='ck').map(i=>i.d)).size,X='<button class="kmore pf" type="button" id="akO">부모님 창 열기</button>'+LOST+END,h='<h3>부모님 허락</h3>';
 if(!L.ls.length&&!L.mt&&L.s<=0)B.sheet(h+'<p class="note">지금은 허락받을 것이 없어요.</p>'+X);
 else{B.sheet(h+'<div class="rwb">'+(L.ls.length?'<b>허락받을 것 '+L.ls.length+'개'+(days>1?' ('+days+'일 치)':'')+'</b><p class="note akl">'+L.ls.map(i=>B.esc(line(i))).join('<br>')+'</p>':'')+(L.s>0?row('받을 돈',L.s):'')+(L.mt?row('저금통에 보태 주실 돈',L.mt.a):'')+'</div><p class="note">부모님께 보여 드리고, 부모님 화면의 QR을 비춰요.</p>'+SAY+CAM+X);
  cam(t=>near(t,L));}
 $('akB').onclick=B.closeSheet;$('akO').onclick=()=>gate('부모님 창 열기','o');$('akF').onclick=again}
/* 번호 없이 부모님 창 열기(o)나 모두 지우기(w): 부모님의 QR로 한 번 */
function gate(msg,w){mark();B.sheet('<h3>'+msg+'</h3><p class="note">부모님 화면의 \'더 보기\'에서 \''+(w==='w'?'아이 앱의 기록 모두 지우기':'아이 앱의 부모님 창 열기')+'\'를 누르고, 나온 QR을 비춰요.</p>'+SAY+CAM+LOST+END);cam(t=>near(t,null,w));$('akB').onclick=B.closeSheet;$('akF').onclick=again}
/* 옆에서 찍은 QR. 찍어 둔 사진은 1분 남짓 뒤, 또는 더 나중 것을 쓴 뒤에는 쓸 수 없음 */
async function near(text,L,w){const a=F.find(text),s=st(),n=Date.now(),k=B.kp(),no=t=>{say(t);return false};
 if(!a)return no('부모님 화면의 QR이 아니에요.');
 if(!k||!await F.good(k,a))return no('이 앱에 등록한 부모님의 QR이 아니에요. 부모님 화면의 \'더 보기\'에서 \'아이 더하기\'를 눌러 주세요.');
 if((s.mx||0)-n>120000)return no('휴대폰 시계가 뒤로 가 있어요. 날짜와 시간을 자동으로 맞춰 주세요.');
 if(n-a.t>F.NEAR+30000||a.t-n>30000)return no('시간이 지난 QR이에요. 부모님께 확인을 다시 눌러 달라고 해 주세요.');
 if(a.t<=(s.lt||0))return no('이미 쓴 QR이에요. 부모님께 확인을 다시 눌러 달라고 해 주세요.');
 if((/[ow]/.test(a.w)?a.w:'')!==(w||''))return no('다른 일을 허락하는 QR이에요. 부모님 화면에서 다시 골라 주세요.');
 s.lt=a.t;s.mx=n;put(s);if(w)B.enter(w==='w'?'wipe':'par');else give(L,a.w==='p');return true}
/* 허락을 적고 결과를 크게 보여 줌. 허락하면 줄 돈이 달라지므로 준 돈은 그 뒤에 적음 */
function give(L,paid){if(!B.apply(L.ls.map(i=>({key:i.key,v:i.y==='ck'?i.w:1})),1)){say('기록하지 못했어요. 앱을 닫았다가 다시 열어 주세요.');return}
 let got=0,add=0;if(paid){if(L.mt){B.apply([{key:L.mt.key,v:1}],1);if(!B.items().some(i=>i.key===L.mt.key))add=L.mt.a}const k=B.payKey(),d=k?B.due():0;if(d>0){B.apply([{key:k,v:d}],1);if(B.payKey()!==k)got=d}}
 const left=B.payKey()?B.due():0;B.sheet('<h3>✅ 부모님이 허락했어요</h3><div class="rwb">'+(L.ls.length?'<b>'+L.ls.length+'개</b><p class="note akl">'+L.ls.map(i=>B.esc(line(i))).join('<br>')+'</p>':'')+(got?row('받은 돈으로 적었어요',got):left>0?row('부모님께 받을 돈',left):'')+(add?row('저금통에 넣었어요',add):'')+'</div><button class="go" type="button" id="akB">확인</button>');$('akB').onclick=B.closeSheet}
/* 휴대폰 기본 카메라로 찍어 이 앱이 열림. 아이폰은 기본 카메라로 찍으면 홈 화면 앱이 아니라 Safari가 열려 기록이 없으므로 앱에서 찍으라고 알려 줌 */
async function come(t){const a=F.find(z+t);
 if(B.kp()&&a){const w=/[ow]/.test(a.w)?a.w:'';if(w)gate(w==='o'?'부모님 창 열기':'기록 모두 지우기',w);else home();await near(z+t,w?null:list(),w);return}
 B.sheet('<h3>앱에서 찍어 주세요</h3><p class="note">기본 카메라로 찍으면 이 화면이 따로 열려서 기록에 적히지 않아요. 홈 화면의 <b>유돈노미 어린이</b>를 열고 <b>매일 체크 → 부모님 확인</b>을 누른 뒤 비춰 주세요.</p><button class="go" type="button" id="akB">확인</button>');$('akB').onclick=B.closeSheet}
/* ── 등록 ── 부모님이 이 QR을 한 번 찍으면 끝. 부모님이 여러 분이어도 같은 QR */
function code(k,next,btn,back,more){B.sheet('<h3>부모님 휴대폰 등록하기</h3><p class="note">부모님 휴대폰의 카메라로 찍어 주세요. \'아이 허락\' 아이콘이 이미 있으면, 그 안의 \'더 보기 → 아이 더하기\'로 찍어 주세요.</p><div id="akG"></div>'+SAY+'<button class="go" type="button" id="akQ">'+btn+'</button>'+(more||'')+(back?'<button class="ghost" type="button" id="akB">그만두기</button>':''));
 F.js('qrcode',at('../ok/qr.js')).then(()=>{if($('akG'))$('akG').innerHTML=F.qr(at('../ok/')+'#k='+k)}).catch(()=>say('인터넷에 연결한 뒤 다시 열어 주세요.'));$('akQ').onclick=next;if(back)$('akB').onclick=back}
/* 부모님 창에서 */
function view(){if(!B.open()){B.closeSheet();return}const k=B.kp();
 if(!k){const n=F.key();code(n,()=>{if(!B.open()){B.closeSheet();return}B.adopt(n);put({});mark();B.closeSheet();B.toast('등록했어요. 이제 부모님 휴대폰으로 허락해요')},'찍었어요',B.back);return}
 code(k,B.back,'다 됐어요',null,'<button class="kmore pf" type="button" id="akX">그만 쓰기</button>');
 $('akX').onclick=()=>{let go=0;B.ask('QR로 허락하기를 그만 쓸까요?<br><small class="sub">기록은 그대로 있어요. 먼저 부모님 번호를 새로 정해요.</small>','번호 정하기',()=>{go=1},()=>go?B.unlink(leave):view())}}
/* 부모님 휴대폰을 바꿨거나 '아이 허락'이 지워졌을 때. 누구나 할 수 있는 대신 그날이 부모님 창에 남음 */
function again(){let go=0;B.ask('부모님 휴대폰을 다시 등록할까요?<br><small class="sub">부모님과 함께 해 주세요. 다시 등록한 날은 부모님 창에 남아요.</small>','등록하기',()=>{go=1},()=>{if(!go){B.closeSheet();return}B.log();code(B.kp(),B.closeSheet,'찍었어요')})}
const leave=()=>localStorage.removeItem(KA);
mark();return{changed:mark,home,gate,view,come,leave}}
})(window);
