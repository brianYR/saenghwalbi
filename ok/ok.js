/* 부모님의 '아이 허락' 화면 (4.2). 확인 → QR. 아무 데도 보내지 않음(index.html의 보안 정책이 막음)
   열쇠는 주소의 #k= 뒤와 이 브라우저의 저장 공간(ydn-ok)에 함께 둠. 아이폰은 홈 화면 아이콘과 Safari의 저장 공간이 달라서, 아이콘이 #k=까지 든 지금 주소로 만들어지게 함(manifest를 빼면 Safari는 지금 주소를 씀). 그래도 비었으면 이 화면에서 아이 QR을 비춰 다시 등록 */
(()=>{'use strict';
const F=window.ydnOkc,M=document.getElementById('m'),$=i=>document.getElementById(i),UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1,ICON=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!IOS){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.appendChild(l)}
let K=[],tk=0,inst=null;const show=h=>{clearInterval(tk);M.onclick=null;M.innerHTML=h;scrollTo(0,0)};
/* 새 열쇠를 더함. 넷까지, 새것부터 */
function load(L){let o=[];try{o=JSON.parse(localStorage.getItem('ydn-ok'))||[]}catch(_){}const was=o.length;K=[...new Set(L.concat(K,o))].filter(k=>F.KEY.test(k)).slice(0,4);const add=L.some(k=>!o.includes(k));if(K.length){try{localStorage.setItem('ydn-ok',JSON.stringify(K))}catch(_){}history.replaceState(null,'',location.pathname+'#k='+K.join('.'))}return add&&(was?2:1)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if($('in'))$('in').hidden=false});
const HOME=()=>ICON?'':'<div class="box"><b>홈 화면에 \'아이 허락\' 두기</b><p class="note">'+(IOS?'Safari의 공유 단추를 누르고 \'홈 화면에 추가\'를 눌러 주세요.':'브라우저 메뉴에서 \'홈 화면에 추가\'를 눌러 주세요.')+' 다음부터는 아이콘만 누르면 됩니다.</p><button class="gh" id="in"'+(inst?'':' hidden')+'>홈 화면에 추가</button></div>';
const WAY={a:['확인','이 QR을 아이 앱으로 비춰 주세요'],p:['확인하고 돈도 모두 줬어요','이 QR을 아이 앱으로 비춰 주세요'],o:['아이 앱의 부모님 창 열기','부모님 창을 여는 QR입니다'],w:['아이 앱의 기록 모두 지우기','기록을 모두 지우는 QR입니다']};
function home(fresh){if(!K.length){scan();return}const b=(w,c)=>'<button class="'+c+'" data-w="'+w+'">'+WAY[w][0]+'</button>';
 show('<h1>아이 허락</h1><p class="note" id="n">'+(fresh?'등록했습니다. 아이 앱에서 \'찍었어요\'를 눌러 주세요.':'아이 화면의 약속과 금액을 보신 뒤 눌러 주세요.')+'</p>'+b('a','go')+b('p','gh')+'<details><summary>더 보기</summary><button class="gh" id="ad">아이 더하기</button><button class="gh" id="sp">다른 부모님 휴대폰에 더하기</button>'+b('o','gh')+b('w','gh')+'</details>'+HOME());
 if($('in'))$('in').onclick=()=>{if(inst){inst.prompt();inst=null}$('in').hidden=true};$('ad').onclick=scan;
 $('sp').onclick=()=>{show('<h1>다른 부모님 휴대폰의 카메라로 찍어 주세요</h1><p class="note">열린 화면을 그 휴대폰의 홈 화면에 추가하면 됩니다. 이 QR을 찍은 휴대폰은 허락할 수 있으니 아이에게는 보여 주지 마세요.</p>'+F.qr(location.origin+location.pathname+'#k='+K.join('.'))+'<button class="go" id="b">다 됐어요</button>');$('b').onclick=()=>home()};
 M.onclick=e=>{const x=e.target.closest('[data-w]');if(x)flash(x.dataset.w)}}
/* 1분 동안 쓸 수 있는 QR */
async function flash(w){const t=Date.now(),a=await F.sign(K,w);
 show('<h1>'+WAY[w][1]+'</h1>'+(w==='a'?'':w==='p'?'<p class="note">아이 화면에 나온 돈을 모두 준 것으로 적습니다.</p>':'<p class="note">아이 휴대폰을 직접 들고 계실 때만 비춰 주세요.</p>')+F.qr(F.link(a))+'<p class="note" id="t"></p><button class="go" id="b">다 됐어요</button>');$('b').onclick=()=>home();
 const f=()=>{const n=Math.ceil((t+F.NEAR-Date.now())/1000);if(n<=0||n>60){home();return}$('t').textContent=n+'초 동안 쓸 수 있습니다'};f();tk=setInterval(f,500)}
/* 아이 앱의 등록 QR을 이 화면에서 비춤: 둘째를 더할 때, 아이콘의 등록이 지워졌을 때 */
function scan(){show('<h1>아이 앱의 QR을 비춰 주세요</h1><p class="note">'+(K.length?'더할 아이 앱의 부모님 창에서 \'QR로 허락하기\'를 누르면 나옵니다.':'처음이면 아이 앱의 부모님 창에서 \'QR로 허락하기\'를, 다시 등록할 때는 \'부모님 확인 → 부모님 휴대폰을 다시 등록해요\'를 누르면 나옵니다.')+'</p><p class="note" id="n" role="status"></p><button class="go" id="c">카메라 켜기</button><video id="v" playsinline muted autoplay hidden></video>'+(K.length?'<button class="gh" id="b">그만두기</button>':''));
 if($('b'))$('b').onclick=()=>home();$('c').onclick=()=>{$('c').hidden=true;$('v').hidden=false;F.cam($('v'),'../student/jsqr.js?v=1',t=>{const L=F.keys(t);if(!L.length){$('n').textContent='아이 앱의 등록 QR이 아닙니다.';return false}load(L);home(1);return true},t=>{$('n').textContent=t})}}
const start=()=>{const n=load(F.keys(location.hash));home(n&&!ICON)};addEventListener('hashchange',start);start()})();
