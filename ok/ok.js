/* 부모님이 QR(멀리 있으면 카카오톡 링크)로 여는 허락 화면 (4.2). 앱을 설치하지 않고, 아무 데도 보내지 않고(index.html의 보안 정책이 막음), 아무것도 저장하지 않음
   허락하는 열쇠는 휴대폰의 패스키(student/okc.js) */
(()=>{'use strict';
const F=window.ydnOkc,M=document.getElementById('m'),$=i=>document.getElementById(i),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),won=n=>Number(n).toLocaleString('ko-KR')+'원',WK='일월화수목금토';
const day=d=>{const x=new Date(d+'T00:00:00');return x.getMonth()+1+'월 '+x.getDate()+'일 ('+WK[x.getDay()]+')'};
const show=h=>{M.onclick=null;M.innerHTML=h;scrollTo(0,0)},stop=(t,s)=>show('<h1>'+t+'</h1><p class="note">'+s+'</p>');
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand('copy')}catch(_){}a.remove();return r}}
async function send(t,say){if(navigator.share)try{await navigator.share({text:t});return}catch(e){if(e.name==='AbortError')return}say(await copy(t)?'복사했습니다. 카카오톡 대화에 붙여 넣어 주세요.':'복사하지 못했습니다.')}
/* 답: 옆에 있으면 아이가 찍고, 멀리 있으면 글로 보냄 */
function reply(t,a){show('<h1>'+t+'</h1><p class="note">아이 휴대폰으로 이 QR을 찍어 주세요.</p>'+F.qr(a)+'<button class="gh" id="s">멀리 있으면 답 보내기</button><p class="note" id="w" role="status"></p>');
 $('s').onclick=()=>send('이 글을 복사하고 유돈노미 어린이에서 \'답 넣기\'를 눌러 주세요.\n'+a,x=>{$('w').textContent=x})}
/* 얼굴·지문을 확인하는 단추. 그만두면 다시 누를 수 있게 */
const tap=(f,no)=>{$('y').onclick=async function(){this.disabled=true;$('e').textContent='';try{await f()}catch(x){if(!$('y'))return;$('y').disabled=false;$('e').textContent=x&&x.name==='NotAllowedError'?no:'이 휴대폰에서 하지 못했습니다. 화면 잠금(얼굴, 지문, 번호)이 켜져 있는지 확인해 주세요.'}}},ERR='<p class="note" id="e" role="alert"></p>';
function late(o){const n=Date.now();if(n-o.t>F.TEN){stop('10분이 지났습니다','아이 앱에서 다시 시작해 주세요.');return true}if(o.t-n>F.SKEW){stop('두 휴대폰의 시계가 다릅니다','날짜와 시간을 자동으로 맞춘 뒤 다시 해 주세요.');return true}return false}
function reg(o){if(late(o))return;show('<h1>이 휴대폰으로 허락할까요?</h1><p class="note">아이가 체크한 것을 얼굴이나 지문으로 허락합니다. 휴대폰이 \'패스키\'를 저장할지 물으면 저장해 주세요.</p><button class="go" id="y">등록하기</button>'+ERR);
 tap(async()=>{if(late(o))return;reply('이제 아이 차례입니다',F.enroll(await F.create(),o.r))},'등록하지 않았습니다. 다시 누르실 수 있습니다.')}
const NO='허락하지 않았습니다. 등록한 휴대폰이 맞으면 다시 눌러 주세요.';
function gate(o,h){if(late(o))return;show('<h1>'+(o.w==='wipe'?'아이 앱의 기록을 모두 지울까요?':'아이 앱의 부모님 창을 열까요?')+'</h1><p class="note">아이 휴대폰을 직접 들고 계실 때만 허락해 주세요.</p><button class="go" id="y">허락하기</button>'+ERR);tap(async()=>reply('허락했습니다',await F.answer(o.k,o.r,h,'1')),NO)}
function ask(o,h){
 const it=F.open(o),v=it.map(i=>i.y==='ck'?i.w:i.y==='cp'||i.y==='sv'?1:null);let pay=false,amt=null,d='';
 const row=(b,s,i,L)=>'<div class="it"><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')+'<div class="op">'+L.map(x=>'<button type="button" data-i="'+i+'" data-n="'+x[0]+'" aria-pressed="'+(v[i]===x[0])+'">'+x[1]+'</button>').join('')+'</div></div>';
 let H='',G='';it.forEach((i,x)=>{
  if(i.y==='ck'){if(i.d!==d){H+=(d?'</div>':'')+'<h2>'+day(i.d)+'</h2><div class="box">';d=i.d}
   H+=row(esc(i.n),(i.k==='f'?(i.q===3?'못 지켰어요':'지켰어요'):i.q===2?'반만':'했어요')+(i.t?' · '+esc(i.t):''),x,i.o.map(Number).map(n=>[n,i.k==='f'?(n<0?'벌금 '+won(-n):'지킴'):n?won(n):'안 됨']))}
  else if(i.y==='mt')G+=row('저금통에 보태 줄 돈 '+won(i.a),'새로 저금한 '+won(i.b)+'에 대한 돈입니다. 직접 주신 뒤에 눌러 주세요.',x,[[1,'줬어요'],[0,'안 줘요']]);
  else if(i.y==='us')G+=row('쿠폰: '+esc(i.r),'함께하신 뒤에 눌러 주세요.',x,[[1,'함께했어요']]);
  else G+=row('약속 쿠폰: '+esc(i.r),esc(i.p),x,[[1,'확인했어요'],[0,i.y==='sv'?'취소':'아직이에요']])});
 if(d)H+='</div>';
 const due=()=>o.due==null?0:o.due+it.reduce((n,i,x)=>n+(i.y==='ck'&&v[x]!=null?v[x]:0),0);
 show('<h1>아이의 부탁</h1>'+(it.length?'<p class="note">아이가 적은 대로 골라 두었습니다. 다른 것만 바꿔 주세요.</p>':'')+H+(G?'<h2>보상과 쿠폰</h2><div class="box">'+G+'</div>':'')+(o.due!=null?'<div class="box" id="p"></div>':'')+'<button class="go" id="y"></button>'+ERR);
 const draw=()=>{const a=due();if($('p')){if(a<=0){pay=false;$('p').innerHTML='<b>줄 돈은 없습니다</b>'+(a<0?'<p class="note">벌금이 '+won(-a)+' 더 많아 다음 상금에서 뺍니다.</p>':'')}else{if(amt==null||amt>a||!pay)amt=a;$('p').innerHTML='<b>줄 돈 '+won(a)+'</b><div class="op"><button type="button" id="pg" aria-pressed="'+pay+'">'+(pay?'☑':'☐')+' 지금 줬어요</button></div>'+(pay?'<input id="pa" inputmode="numeric" aria-label="준 금액" value="'+amt.toLocaleString('ko-KR')+'">':'');$('pg').onclick=()=>{pay=!pay;draw()};if(pay)$('pa').onchange=function(){amt=Math.max(0,Math.min(a,+this.value.replace(/\D/g,'')||0));this.value=amt.toLocaleString('ko-KR')}}}
  const c=v.filter(x=>x!=null).length;$('y').disabled=!c&&!pay;$('y').textContent=c?c+'개 허락하기':pay?'줬다고 알리기':'고른 것이 없습니다'};
 M.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';/* 고른 것을 다시 누르면 이번에는 답하지 않음 */v[+b.dataset.i]=on?+b.dataset.n:null;[].forEach.call(b.parentNode.children,x=>x.setAttribute('aria-pressed',on&&x===b));draw()};draw();
 tap(async()=>{if($('pa'))$('pa').onchange();const x=it.map((i,n)=>v[n]==null?'-':i.y==='ck'?i.o.indexOf(v[n]):v[n]).join('')+(pay&&amt>0?'_'+amt:'');reply('허락했습니다',await F.answer(o.k,o.r,h,x))},NO)}
/* 카카오톡 안의 화면에서는 패스키를 쓸 수 없어 휴대폰의 브라우저로 넘김. 저절로 넘어가지 않을 때를 위해 단추와 방법도 보여 줌 */
function out(){const k=/KAKAOTALK/i.test(navigator.userAgent),go=()=>{location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)};
 show('<h1>휴대폰 브라우저에서 열어 주세요</h1><p class="note">이 화면에서는 얼굴이나 지문을 쓸 수 없습니다. '+(k?'아래를 눌러도 열리지 않으면 화면의 메뉴에서 \'다른 브라우저로 열기\'를 눌러 주세요.':'링크를 복사해 Safari나 크롬, 삼성 인터넷에 붙여 넣어 주세요.')+'</p>'+(k?'<button class="go" id="y">브라우저에서 열기</button>':'')+'<button class="gh" id="c">링크 복사하기</button><p class="note" id="w" role="status"></p>');
 $('c').onclick=async()=>{$('w').textContent=await copy(location.href)?'복사했습니다.':'복사하지 못했습니다.'};if(k){$('y').onclick=go;setTimeout(go,400)}}
async function start(){
 const p=location.hash.slice(1);if(!p){stop('부모님 확인','아이 앱에 나온 QR을 휴대폰 카메라로 찍어 주세요.');return}
 if(/KAKAOTALK/i.test(navigator.userAgent)||!window.PublicKeyCredential){out();return}
 let o;try{o=await F.unpack(p)}catch(_){stop('읽지 못했습니다','링크가 잘렸거나 휴대폰이 오래되었을 수 있습니다. 아이 앱에서 다시 해 주세요.');return}
 const h=await F.sha(p);if(o.y==='reg')reg(o);else if(o.y==='op')gate(o,h);else if(o.y==='ask')ask(o,h);else stop('새 버전이 필요합니다','화면을 닫았다가 다시 열어 주세요.')}
addEventListener('hashchange',start);start()})();
