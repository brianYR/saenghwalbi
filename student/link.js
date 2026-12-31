/* 어린이: 부모님 휴대폰에서 허락하기, 아이 앱 쪽 (4.1). 암호와 보증서는 fam.js, 부모님 쪽은 맨 위 family.js, 서버는 push/worker.js의 /f/
   연결한 휴대폰과 부모님 창에서 '연결하기'를 누른 휴대폰만 불러옴. 연결하지 않은 휴대폰은 서버에 아무것도 묻지 않음.

   KEY-fam = {d 기기 번호, k 기기 표, f 가족, root 뿌리, x 잠금 열쇠, n {기다리는 것: 보낼 번호}, h 마지막으로 올린 내용의 지문, w 마지막으로 올린 번호들, lg 번호로 허락한 일, at 마지막으로 맞춘 때, np 부모님 휴대폰 수, na·nn 서버가 이어서 거절한 처음 때와 횟수}
   이 휴대폰만의 것이라 기록 파일과 기기 간 동기화에 넣지 않음.

   번호(n)는 기다리는 것마다 아무렇게나 만듦. 아이가 체크를 바꾸면 '기다리는 것'의 이름이 달라져 새 번호가 되므로, 바꾸기 전 것에 한 답은 쓰이지 않음. 쓴 번호는 지워서 같은 답이 두 번 쓰이지 않음 */
(root=>{'use strict';
root.ydnLink=B=>{
const F=root.ydnFam,P=F.api(B.pu),KF=B.key+'-fam',LS=localStorage,$=B.$,DAY=864e5;
const st=()=>{try{const s=JSON.parse(LS.getItem(KF));return s&&s.d?s:null}catch(_){return null}},put=o=>{const s=st();if(!s)return;for(const k in o)if(o[k]===undefined)delete s[k];else s[k]=o[k];LS.setItem(KF,JSON.stringify(s))};
let on=0,again=0,tm=0,last=0,err='',pr=null,pt=0;
const cut=()=>{const s=st();return!!s&&s.nn>=3&&Date.now()-s.na>=600000};
/* 기다리는 것에 번호를 붙임 */
function number(L){const n=(st()||{}).n||{},o={};L.forEach(x=>{o[x.key]=n[x.key]||F.rid(12)});return o}
async function step(){
 const s=st(),r=await P('get',{d:s.d,k:s.k});if(!st()||st().d!==s.d)return;
 if(r.s===401){put({na:s.nn?s.na:Date.now(),nn:(s.nn||0)+1});throw Error('auth')}if(r.s!==200)throw Error('srv');
 if(s.nn)put({na:undefined,nn:undefined});
 const ps=[];for(const m of r.j.M)if(m.r==='p'&&await F.trusted(s.root,s.f,m))ps.push(m);
 const x=await F.unjwk(s.x),n=s.n||{},by={};Object.keys(n).forEach(k=>{by[n[k]]=k});
 /* 답: 도장이 맞는 것만. 창이 열려 있으면(부모님이 보고 있거나 고르는 중) 닫힌 뒤에 */
 const ok=[],ack=[];for(const a of r.j.A){const p=ps.find(m=>m.id===a.p);let v;try{if(!p)throw 0;v=await F.readAns(x,s.f,s.d,p,a)}catch(_){ack.push(a.i);continue}ack.push(a.i);if(by[a.i])ok.push({i:a.i,key:by[a.i],v})}
 if(ok.length){if(B.busy()){again=1;return}const m={...(st().n||{})};ok.forEach(o=>{if(m[o.key]===o.i)delete m[o.key]});if(!B.apply(ok))throw Error('save');put({n:m})}
 /* 올리기 */
 const items=B.items(),ids=number(items);put({n:ids,np:ps.length});
 const lg=(st().lg||[]).filter(l=>Date.now()-l.t<14*DAY),body={v:1,it:items.map(({key,...o})=>({i:ids[key],...o})),...B.more(),lg},K=body.it.map(o=>o.i);
 const h=await F.sha(JSON.stringify([body,ps.map(p=>p.id)])),any=K.length||lg.length;
 if(ack.length||h!==s.h&&(any||r.j.up)||any&&!r.j.up&&ps.length){
  const b={};if(any)for(const p of ps)b[p.id]=await F.seal(await F.pairKey(x,p.x,s.d,p.id),{...body,at:Date.now()},'req|'+s.d+'|'+p.id);
  const was=new Set(s.w||[]),now=body.it.some(o=>o.y==='cp'&&!was.has(o.i));
  const q=await P('put',{d:s.d,k:s.k,w:K,b,ack,...(now?{now:1}:{})});
  if(q.s!==200)throw Error('srv');put({h,w:K})}
 put({at:Date.now()})}
async function run(){if(!st())return;if(on){again=1;return}on=1;again=0;last=Date.now();try{await step();err=''}catch(e){err=e.message}on=0;note();if(again)plan(3000)}
const plan=ms=>{clearTimeout(tm);tm=setTimeout(run,ms)};
/* 기록이 바뀔 때마다(app.js의 store). 잇달아 누르는 것은 모아서 한 번에 */
const changed=()=>{if(st())plan(1500)};
/* 번호로 허락한 일은 부모님 휴대폰에도 보이게 적어 둠 */
const pin=(k,n)=>{const s=st();if(!s)return;put({lg:(s.lg||[]).concat({t:Date.now(),k,n}).slice(-20)});plan(500)};
const vis=()=>document.visibilityState==='visible';
setInterval(()=>{if(!vis()||!st())return;if(Date.now()-last>(B.items().length?20000:300000))run()},5000);
document.addEventListener('visibilitychange',()=>{if(vis())run()});addEventListener('online',()=>run());
/* ── 창 ── 부모님 번호를 넣은 뒤에만(B.open) */
const when=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const stat=()=>{const s=st();return!s?'':cut()?'연결이 끊긴 것 같아요. 연결을 끊고 다시 연결해 주세요.':!s.np&&s.at?'연결된 부모님 휴대폰이 없어요. 부모님 번호로 허락해 주세요.':err==='net'?'인터넷에 연결되면 보내요. 급하면 부모님 번호로 허락해 주세요.':err?'서버가 잠깐 답하지 않아요. 조금 뒤에 다시 보내요.':s.at?when(s.at)+' 맞췄어요. 부모님 휴대폰 '+(s.np||0)+'대와 연결되어 있어요.':'맞추는 중이에요.'};
function note(){const e=$('lkS');if(e)e.textContent=stat()}
function view(){if(!B.open()){B.closeSheet();return}
 const head='<h3>📱 부모님 휴대폰으로 허락하기</h3>';
 if(st()){B.sheet(head+'<p class="note" id="lkS" role="status"></p><p class="note">아이가 체크하면 부모님 휴대폰에 알림이 가요. 매일 체크는 저녁에 한 번 모아서, 약속 쿠폰은 바로 알려요. 번호로 허락하는 것도 그대로 돼요.</p><button class="ghost" type="button" id="lkB">돌아가기</button><button class="kmore pf" type="button" id="lkX">연결 끊기</button>');
  note();$('lkB').onclick=B.back;$('lkX').onclick=()=>B.ask('부모님 휴대폰과 연결을 끊을까요?<br><small class="sub">용돈 기록과 체크한 것은 그대로 있어요. 허락은 부모님 번호로 해요.</small>','끊기',()=>{leave()},view);run();return}
 const live=pr&&Date.now()-pr.t<F.FT;
 B.sheet(head+(live?'<p class="note">부모님 휴대폰의 유돈노미에서 \'휴대폰 연결하기\'를 누르고 이 글자를 넣어 주세요. 10분 동안만 쓸 수 있어요.</p><p class="lkc" id="lkC">'+F.codeShow(pr.c)+'</p><p class="note" id="lkM" role="status">부모님 휴대폰을 기다리고 있어요.</p>'
  :'<p class="note">번호를 넣는 대신 부모님 휴대폰에서 보고 허락할 수 있어요. 아이가 체크한 약속과 금액은 잠가서 보내고, 부모님 휴대폰에서만 열려요.</p><p class="note" id="lkM" role="status"></p><button class="go" type="button" id="lkN">연결 글자 보기</button>')+'<button class="ghost" type="button" id="lkB">돌아가기</button>');
 $('lkB').onclick=B.back;if($('lkN'))$('lkN').onclick=async function(){this.disabled=true;$('lkM').textContent='준비하는 중이에요…';let a,m='';try{a=await F.ask(P,'c',1);if(a.s!==200)m=a.s===404?'아직 만든 가족이 없어요. 부모님 휴대폰의 유돈노미에서 먼저 가족을 만들어 주세요.':'지금은 연결할 수 없어요. 조금 뒤에 다시 해 주세요.'}catch(_){m='인터넷에 연결한 뒤 다시 눌러 주세요.'}
  if(m){if($('lkM')){$('lkM').textContent=m;if($('lkN'))$('lkN').disabled=false}return}pr=a;clearInterval(pt);pt=setInterval(poll,2500);if($('lkN'))view()}}
let pb=0;async function poll(){if(!pr||Date.now()-pr.t>=F.FT){clearInterval(pt);pr=null;if($('lkC'))view();return}if(pb||!vis())return;pb=1;
 try{const a=pr,q=await F.asked(P,a);if(q&&q.f){const x=await F.jwk(a.k.x);LS.setItem(KF,JSON.stringify({d:a.id,k:a.tk,f:q.f,root:q.root,x,n:{},lg:[]}));clearInterval(pt);pr=null;B.toast('부모님 휴대폰과 연결했어요');if($('lkC'))view();else run()}}catch(_){}pb=0}
/* 연결 끊기, 모두 지우기 */
function leave(){const s=st();LS.removeItem(KF);clearTimeout(tm);err='';if(s)P('cut',{d:s.d,k:s.k}).catch(()=>{})}
if(st())setTimeout(run,300);
return{changed,pin,view,leave,run,get on(){return!!st()&&!cut()&&(st().np||0)>0},get linked(){return!!st()},line:stat}}
})(window);
