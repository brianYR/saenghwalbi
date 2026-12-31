/* 부모님이 카카오톡 링크로 여는 허락 화면 (4.2). 앱을 설치하지 않아도 되고, 아무 데도 보내지 않음(index.html의 보안 정책이 막음)
   이 브라우저에만 둠: ydn-ok-v1 = {k {공개 열쇠: 도장 열쇠 d}, l 마지막 열쇠, c {아이: {n 별명, s 공개 열쇠}}, a {답한 부탁: 답}}. 카카오톡이 이것을 잊거나 휴대폰을 바꾸면 부모님 링크로 이음 */
(()=>{'use strict';
const F=window.ydnOkc,KY='ydn-ok-v1',M=document.getElementById('m'),$=i=>document.getElementById(i),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),won=n=>Number(n).toLocaleString('ko-KR')+'원',WK='일월화수목금토';
let mem={};const st=()=>{let s=mem;try{s=JSON.parse(localStorage.getItem(KY))||{}}catch(_){}return{k:{},a:{},c:{},...s}},put=s=>{mem=s;try{localStorage.setItem(KY,JSON.stringify(s));return true}catch(_){return false}};
const day=d=>{const x=new Date(d+'T00:00:00');return x.getMonth()+1+'월 '+x.getDate()+'일 ('+WK[x.getDay()]+')'},when=t=>{const d=new Date(t);return d.getMonth()+1+'월 '+d.getDate()+'일 '+(d.getHours()<12?'오전 ':'오후 ')+(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0')};
const show=h=>{M.innerHTML=h;scrollTo(0,0)},stop=(t,s)=>show('<h1>'+t+'</h1><p class="note">'+s+'</p>');
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand('copy')}catch(_){}a.remove();return r}}
/* 카카오톡 안의 화면은 공유 창이 없을 수 있어, 그때는 복사해 드림 */
async function send(t,say){if(navigator.share)try{await navigator.share({text:t});return}catch(e){if(e.name==='AbortError')return}say(await copy(t)?'복사했습니다. 카카오톡 대화로 돌아가 붙여 넣고 보내 주세요.':'복사하지 못했습니다. 이 휴대폰의 다른 브라우저에서 링크를 열어 주세요.')}
const qr=F.qr,nm=c=>esc((st().c[c]||{}).n||'아이'),back=(a,b,w)=>{b.onclick=()=>send('이 글을 복사하고 유돈노미 어린이에서 \'답 넣기\'를 눌러 주세요.\n'+a,t=>{w.textContent=t})};
function reply(title,a){show('<h1>'+title+'</h1><p class="note" id="w" role="status">아이가 답을 받아야 앱에 적힙니다.</p><button class="go" id="s">아이에게 답 보내기</button>');back(a,$('s'),$('w'))}
/* 부모님 링크(되찾기 링크): 도장 열쇠와 아이 목록이 들어 있어, 어느 화면에서 열어도 바로 허락할 수 있음 */
const link=async()=>location.href.split('#')[0]+'#'+await (s=>{const K=Object.keys(s.k);return F.pack({v:1,y:'key',k:K.map(x=>[x,s.k[x]]),c:Object.entries(s.c).map(([c,x])=>[c,x.n,K.indexOf(x.s)])})})(st());
/* 등록 */
async function reg(o,h){
 const n=Date.now(),was=(st().c[o.c]||{}).n;if(n-o.t>F.TEN){stop('10분이 지난 링크입니다','아이 앱의 부모님 창에서 다시 시작해 주세요.');return}if(o.t-n>F.SKEW){stop('두 휴대폰의 시계가 다릅니다','날짜와 시간을 자동으로 맞춘 뒤 다시 해 주세요.');return}
 show('<h1>이 휴대폰으로 허락할까요?</h1><p class="note">아이가 체크한 것을 이 휴대폰에서 허락합니다. 아이 앱의 네 자리 번호는 없어집니다.</p>'+(st().l?'':'<p class="note">다른 아이를 이미 등록하셨으면 부모님 링크를 먼저 누른 뒤 등록해 주세요.</p>')+'<label for="nm">아이 이름이나 별명</label><input id="nm" class="l" maxlength="10" autocomplete="off" placeholder="예: 첫째" value="'+esc(was||'')+'"><button class="go" id="y">등록하기</button>');
 $('y').onclick=async function(){this.disabled=true;const b=$('nm').value.trim().slice(0,10)||'아이';if(Date.now()-o.t>F.TEN){reg(o,h);return}
  const s=st();let k=s.l&&s.k[s.l]?{s:s.l,d:s.k[s.l]}:null;if(!k){k=await F.keys();s.k[k.s]=k.d;s.l=k.s}{const L=Object.entries(s.c).filter(([c])=>c!==o.c).map(x=>x[1].n);let n=b,i=2;while(L.includes(n))n=b+' '+i++;s.c[o.c]={n,s:k.s}}
  if(!put(s)||!localStorage.getItem(KY)){stop('이 화면에는 저장할 수 없습니다','비공개로 연 화면이면 보통 화면으로 다시 열어 주세요.');return}
  const a=await F.enroll(k,o.r,h,Date.now()),u=await link();
  show('<h1>아이 휴대폰으로 이 QR을 찍어 주세요</h1>'+qr(a)+'<button class="gh" id="s">떨어져 있으면 답 보내기</button><p class="note" id="w" role="status"></p><div class="box warn"><b>부모님 링크를 꼭 저장해 주세요</b><p class="note">허락할 때마다 누르는 링크입니다. 카카오톡 \'나와의 채팅\'과 배우자에게 보내 두세요. 누구나 허락할 수 있는 링크이니 아이에게는 보내지 마세요.</p><button class="go" id="k">부모님 링크 저장하기</button><p class="note" id="kw" role="status"></p></div>');
  back(a,$('s'),$('w'));$('k').onclick=()=>keep(u,$('kw'))}}
const keep=(u,w)=>send('유돈노미 부모님 링크: 눌러서 허락 QR 보여 주기 (아이에게 보내지 마세요)\n'+u,()=>{w.textContent='복사했습니다. \'나와의 채팅\'에 붙여 넣어 주세요.'});
/* 부탁 보고 허락하기 */
function ask(o,h,k){
 const it=Array.isArray(o.it)?o.it.slice(0,80):[],v=it.map(i=>i.y==='ck'?i.w:i.y==='cp'||i.y==='sv'?1:null);let pay=0,amt=null,d='';
 const btn=(i,n,t)=>'<button type="button" data-i="'+i+'" data-n="'+(n==null?'':n)+'" aria-pressed="'+(v[i]===n)+'">'+t+'</button>',row=(b,s,i,L)=>'<div class="it"><b>'+b+'</b>'+(s?'<small>'+s+'</small>':'')+'<div class="op">'+L.map(x=>btn(i,x[0],x[1])).join('')+'</div></div>';
 let H='',G='';it.forEach((i,x)=>{
  if(i.y==='ck'){if(i.d!==d){H+=(d?'</div>':'')+'<h2>'+day(i.d)+'</h2><div class="box">';d=i.d}
   const O=(Array.isArray(i.o)?i.o:[i.w]).map(Number);H+=row(esc(i.n),(i.k==='f'?(i.q===3?'못 지켰어요':'지켰어요'):i.q===2?'반만':'했어요')+(i.t?' · '+esc(i.t):''),x,O.map(n=>[n,i.k==='f'?(n<0?'벌금 '+won(-n):'지킴'):n?won(n):'안 됨']))}
  else if(i.y==='cp'||i.y==='sv')G+=row('약속 쿠폰: '+esc(i.r),esc(i.p||''),x,[[1,'확인했어요'],[0,i.y==='sv'?'취소':'아직이에요']]);
  else if(i.y==='mt')G+=row('저금통에 보태 줄 돈 '+won(i.a),'새로 저금한 '+won(i.b)+'에 대한 돈입니다. 직접 주신 뒤에 눌러 주세요.',x,[[1,'줬어요'],[0,'안 줘요']]);
  else if(i.y==='us')G+=row('쿠폰: '+esc(i.r),'함께하신 뒤에 눌러 주세요.',x,[[1,'함께했어요']])});
 if(d)H+='</div>';
 const due=()=>o.due==null?0:o.due+it.reduce((n,i,x)=>n+(i.y==='ck'&&v[x]!=null?v[x]:0),0);
 show('<h1>'+nm(o.c)+'의 부탁</h1><p class="note">'+when(o.t)+'. 아이가 적은 대로 골라 두었습니다. 다른 것만 바꿔 주세요.</p>'+H+(G?'<h2>보상과 쿠폰</h2><div class="box">'+G+'</div>':'')+(o.due!=null?'<div class="box" id="p"></div>':'')+'<button class="go" id="y"></button>');
 const draw=()=>{const n=v.filter(x=>x!=null).length,a=due();if($('p')){if(a<=0){pay=0;$('p').innerHTML='<b>줄 돈은 없습니다</b>'+(a<0?'<p class="note">벌금이 '+won(-a)+' 더 많아 다음 상금에서 뺍니다.</p>':'')}else{if(amt==null||amt>a||!pay)amt=a;$('p').innerHTML='<b>고른 대로면 줄 돈은 '+won(a)+'입니다</b><div class="op"><button type="button" id="pg" aria-pressed="'+!!pay+'">지금 줬어요</button></div>'+(pay?'<input id="pa" inputmode="numeric" aria-label="준 금액" value="'+amt.toLocaleString('ko-KR')+'">':'');$('pg').onclick=()=>{pay=!pay;draw()};if(pay)$('pa').onchange=function(){amt=Math.max(0,Math.min(a,+this.value.replace(/\D/g,'')||0));this.value=amt.toLocaleString('ko-KR')}}}
  const c=n+(pay?1:0);$('y').disabled=!c;$('y').textContent=c?'고른 대로 '+c+'개 허락하기':'고른 것이 없습니다'};
 M.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';/* 고른 것을 다시 누르면 이번에는 답하지 않음 */v[+b.dataset.i]=on?+b.dataset.n:null;[].forEach.call(b.parentNode.children,x=>x.setAttribute('aria-pressed',on&&x===b));draw()};draw();
 $('y').onclick=async function(){if($('pa'))$('pa').onchange();this.disabled=true;await done(o,h,k,v.concat(pay&&amt>0?amt:null),'허락했습니다')}}
async function done(o,h,k,v,t){const a=await F.answer(k,o.r,h,v),s=st();s.a[o.r]=a;Object.keys(s.a).slice(0,-20).forEach(r=>{delete s.a[r]});put(s);reply(t,a)}
function gate(o,h,k){if(Math.abs(Date.now()-o.t)>F.TEN){stop('10분이 지난 부탁입니다','아이 앱에서 다시 보내 주세요.');return}
 show('<h1>'+(o.w==='wipe'?'아이 앱의 기록을 모두 지울까요?':'아이 휴대폰에서 부모님 창을 열까요?')+'</h1><div class="box warn"><b>아이 휴대폰을 직접 들고 계실 때만 눌러 주세요</b></div><button class="go" id="y">허락하기</button>');$('y').onclick=function(){this.disabled=true;done(o,h,k,[1],'허락했습니다')}}
/* 옆에 있을 때: 부모님 링크를 열면 바로 1분짜리 QR. 아이가 둘이면 이름을 먼저 고름. w: F.show의 a 허락 · p 용돈도 줌 · o 부모님 창 열기 */
let tk=0;async function near(c,w){clearInterval(tk);w=w||'a';const s=st(),L=Object.keys(s.c).filter(x=>s.k[s.c[x].s]);if(!L.length){stop('부모님 확인','아이 앱의 부모님 창에서 먼저 등록해 주세요.');return}
 c=c&&L.includes(c)?c:L.length===1?L[0]:'';const K=c&&s.c[c].s,t=Date.now(),a=c&&await F.show({s:K,d:s.k[K]},c,w,t),u=await link(),bt=(k,v,on,x)=>'<button type="button" data-'+k+'="'+v+'" aria-pressed="'+on+'">'+x+'</button>';
 show('<h1>'+(!c?'누구를 허락할까요?':nm(c)+(w==='o'?' 앱의 부모님 창 열기':' 허락하기'))+'</h1>'+(L.length>1?'<div class="op">'+L.map(x=>bt('c',x,x===c,nm(x))).join('')+'</div>':'')+(c?'<p class="note">'+(w==='o'?'아이 휴대폰을 직접 들고 계실 때만 찍어 주세요. 약속과 금액을 바꿀 수 있는 창이 열립니다.':'아이 화면의 약속과 금액을 보신 뒤, 아이가 이 QR을 찍게 해 주세요.')+'</p><div id="q">'+qr(a)+'<p class="note c" id="t"></p></div>'+(w==='o'?'<button class="gh" data-w="a">돌아가기</button>':'<div class="op c">'+bt('w',w==='p'?'a':'p',w==='p',(w==='p'?'☑':'☐')+' 받을 돈도 모두 줬어요')+'</div>'):'')+(w==='o'?'':'<details><summary>더 보기</summary>'+(c?'<button class="gh" data-w="o">아이 앱의 부모님 창 열기</button>':'')+'<button class="gh" id="kk">부모님 링크 다시 저장하기</button><p class="note" id="kw" role="status"></p></details>'));
 if($('kk'))$('kk').onclick=()=>keep(u,$('kw'));
 M.onclick=e=>{const b=e.target.closest('[data-c],[data-w]');if(b)near(b.dataset.c||c,b.dataset.w)};
 if(!c)return;const tick=()=>{const e=$('t'),n=Math.ceil((t+F.NEAR-Date.now())/1000);if(!e){clearInterval(tk);return}if(n<=0||n>60){clearInterval(tk);$('q').innerHTML='<button class="go" data-w="'+w+'">QR 다시 보기</button>';return}e.textContent=n+'초 동안 쓸 수 있습니다'};tick();tk=setInterval(tick,500)}
async function start(){clearInterval(tk);M.onclick=null;
 const p=location.hash.slice(1);if(!p){near();return}
 let o;try{o=await F.unpack(p)}catch(_){stop('링크를 읽지 못했습니다','링크가 잘렸거나 휴대폰이 오래되었을 수 있습니다. 아이에게 다시 보내 달라고 해 주세요.');return}
 if(o.y==='key'){history.replaceState(null,'',location.pathname);const s=st();try{for(const[a,d]of o.k)await F.answer({s:a,d},'x','x',[1])}catch(_){stop('부모님 링크를 읽지 못했습니다','링크 전체를 다시 눌러 주세요.');return}o.k.forEach(([a,d])=>{s.k[a]=d;s.l=a});(o.c||[]).forEach(([c,n,i])=>{if(o.k[i])s.c[c]={n:String(n),s:o.k[i][0]}});put(s);near();return}
 const h=await F.sha(p);if(o.y==='reg'){reg(o,h);return}
 const s=st(),K=Object.keys(s.k).find(x=>F.tag(x)===o.p);if(!K){stop('이 화면은 아직 등록되어 있지 않습니다','카카오톡 \'나와의 채팅\'에 저장한 <b>부모님 링크</b>를 한 번 누른 뒤, 아이가 보낸 링크를 다시 눌러 주세요.');return}
 if(s.a[o.r]){reply('이미 답한 부탁입니다',s.a[o.r]);return}
 const k={s:K,d:s.k[K]};if(o.y==='op')gate(o,h,k);else if(o.y==='ask')ask(o,h,k);else stop('새 버전이 필요합니다','화면을 닫았다가 다시 열어 주세요.')}
addEventListener('hashchange',start);start()})();
