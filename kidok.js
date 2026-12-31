/* 아이 허락: 아이가 어린이 앱에 적은 것을 부모님이 유돈노미에서 QR로 허락 (12.20-340, 사용자 요청 12-31)
   홈 화면의 '아이 허락'(ok/)과 하는 일, 단추 이름, QR이 모두 같음. ★ 아이 앱(student/ask.js)이 이 이름들로 안내하므로 ok/ok.js의 이름과 어긋나지 않게 할 것
   보이는 곳: 설정 탭 '앱'의 '아이 허락'에서 '사용'을 고른 휴대폰만 통계 탭 '요약' 맨 아래에 나옴. 고르지 않은 휴대폰은 이 파일을 부르지 않음
   ★ 서버를 거치지 않음. 가계부 기록(S, spends)은 읽지도 고치지도 않고, 등록 열쇠는 기록 파일과 기기 간 동기화에 넣지 않음
   sb-kidok: '1' 사용, '0' 쓰지 않음(등록은 남음). ydn-ok: 열쇠 목록. ok/와 같은 저장 공간을 쓰는 휴대폰(갤럭시)은 한쪽에서 등록하면 이어지고, 아이폰은 홈 화면 앱마다 달라 유돈노미에서 한 번 더 비춤 */
(root=>{'use strict';
root.ydKidOk=B=>{
const F=root.ydnOkc,$=B.$,on=()=>localStorage.getItem('sb-kidok')==='1'&&keys().length>0;
const keys=()=>{try{const o=JSON.parse(localStorage.getItem('ydn-ok'));return Array.isArray(o)?o.filter(k=>F.KEY.test(k)):[]}catch(_){return[]}},
 set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(_){B.toast('이 휴대폰에 저장하지 못했습니다');return false}},
 /* 새 열쇠부터 넷까지. ok/ok.js의 load와 같음 */
 add=L=>set('ydn-ok',JSON.stringify([...new Set(L.concat(keys()))].slice(0,4)))&&set('sb-kidok','1');
/* okc.js의 link는 ok/ 기준 주소라 여기서는 따로 만듦 */
const kid=a=>new URL('kids/',location.href).href.split('#')[0]+'#ok='+a,okp=()=>new URL('ok/',location.href).href.split('#')[0]+'#k='+keys().join('.');
const WAY={a:'확인',p:'확인하고 돈도 모두 줬어요',o:'아이 앱의 부모님 창 열기',w:'아이 앱의 기록 모두 지우기'};
const p=t=>`<p class="sub">${t}</p>`,bt=(k,t,c='ghost')=>`<button type="button" class="${c}" data-ko="${k}">${t}</button>`;
let tk=0,ref='';
const pop=(t,h)=>{clearInterval(tk);if(!$('pop').hidden)B.closePop();B.openPop(t,`<div id="koP">${h}</div>`,ref,'ko','ko')},end=()=>{clearInterval(tk);B.closePop()};
/* 1분 동안 쓸 수 있는 QR */
async function flash(w){const t=Date.now(),a=await F.sign(keys(),w);
 pop('아이 앱으로 비춰 주세요',(w==='a'?'':p(w==='p'?'아이 화면에 나온 돈을 모두 준 것으로 적습니다.':`<b class="ink">${WAY[w]}</b><br>아이 휴대폰을 직접 들고 계실 때만 비춰 주세요.`))+F.qr(kid(a))+'<p class="sub kot" id="koT"></p>'+bt('x','다 됐어요','go'));
 const e=$('koT'),f=()=>{const n=Math.ceil((t+F.NEAR-Date.now())/1000);if(!e.isConnected)clearInterval(tk);else if(n<=0||n>60)end();else e.textContent=n+'초 동안 쓸 수 있습니다'};f();tk=setInterval(f,500)}
const more=()=>pop('아이 허락 더 보기',bt('ad','아이 더하기')+bt('sp','다른 부모님 휴대폰에 더하기')+bt('o',WAY.o)+bt('w',WAY.w)),
 share=()=>pop('다른 부모님 휴대폰에 더하기',p('그 휴대폰의 카메라로 찍고, 열린 화면을 홈 화면에 추가하면 됩니다. 그분도 유돈노미를 쓰시면 설정 탭의 \'아이 허락\'에서 비추셔도 됩니다.')+p('이 QR을 찍은 휴대폰은 허락할 수 있으니 아이에게는 보여 주지 마세요.')+F.qr(okp())+bt('x','다 됐어요','go'));
/* 아이 앱의 등록 QR(또는 다른 부모님의 '더하기' QR)을 비춤 */
function scan(){pop('아이 앱의 QR을 비춰 주세요',`<ol class="rsl"><li>아이 휴대폰에서 <b>유돈노미 어린이</b>의 부모님 창을 열고 'QR로 허락하기'를 누릅니다.</li><li>'카메라 켜기'를 누르고, 아이 화면에 나온 QR을 비춥니다.</li></ol>${p('아이가 이미 다른 부모님 휴대폰에 등록되어 있어도 같은 QR을 비추시면 됩니다.')}<p class="sub" id="koN" role="status"></p>${bt('c','카메라 켜기','go')}<video id="koV" playsinline muted autoplay hidden></video>`)}
function cam(b){const v=$('koV');b.hidden=true;v.hidden=false;$('koN').textContent='';
 F.cam(v,'student/jsqr.js?v=1',t=>{const L=F.keys(t);if(!L.length){$('koN').textContent='아이 앱의 등록 QR이 아닙니다.';return false}if(!add(L))return true;
  draw();pop('등록했습니다',p("<b class=\"ink\">아이 앱에서 '찍었어요'를 눌러 주세요.</b> 그래야 등록이 끝납니다.")+p("허락하실 때는 통계 탭 '요약' 맨 아래의 '아이 허락'에서 '확인'을 누르시면 됩니다.")+bt('x','확인','go'));return true},
  t=>{if(!$('koN'))return;$('koN').textContent=t;b.hidden=false})}
const DO={x:end,m:more,ad:scan,sp:share};
document.addEventListener('click',e=>{const b=e.target.closest('#koP [data-ko],#koC [data-ko]');if(!b||B.TUT)return;const k=b.dataset.ko;if(b.closest('#koC'))ref=b.id;if(k==='c')cam(b);else if(DO[k])DO[k]();else flash(k)});
/* 통계 탭의 칸과 설정 탭의 줄 */
function draw(){const y=on();$('koSt').hidden=!y;$('seKoN').textContent=y?'사용':'';for(const b of $('koSeg').children)b.setAttribute('aria-pressed',(b.dataset.kv==='1')===y);
 $('koC').innerHTML=y?p('아이 화면의 약속과 금액을 보신 뒤 눌러 주세요.')+`<button type="button" class="go" id="koA" data-ko="a">${WAY.a}</button><button type="button" class="ghost" id="koG" data-ko="p">${WAY.p}</button><button type="button" class="link" id="koM" data-ko="m">더 보기</button>`:''}
function use(v){if(!v){set('sb-kidok','0');draw();return}if(on())return;ref='koY';if(!keys().length){scan();return}if(set('sb-kidok','1')){draw();B.toast("통계 탭 '요약' 맨 아래에 나옵니다")}}
draw();return{use,draw}}
})(window);
