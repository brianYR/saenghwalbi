/* 유돈노미 학생판 공통 코드 (student-4.4)
   어린이(kids/, 12세 이하)와 청소년(teen/, 18세 이하)이 이 파일 하나를 함께 씁니다. 두 판의 차이는 아래 MODES에만 둡니다.
   유돈노미 원본(맨 위 index.html)과 코드는 나누지 않고, 색과 '통장은 나누고 쓸 돈은 한 숫자로' 생각만 따릅니다.
   - 어린이: 통 2개(쓸 돈 · 모을 돈). 용돈을 받으면 정해 둔 비율로 나눠 넣음. 선물은 저금통 목표로 모아서 꺼내 씀
     (2.1, 12-30 Brian 결정: '나눌 돈' 통을 뺌. 예전 나눌 돈 기록과 돈은 모을 돈으로 옮김)
   - 청소년: 통장 4개(받는 · 쓰는 · 고정 · 모으는). 용돈 날에 '옮길 돈'을 알려 주고, 쓸 돈 한 숫자를 보여 줌
   ★ 앱 주인이 등록한 기기에서만 PC의 넓은 화면과 기기 간 동기화가 나옴(REG·WD, student/sync.js). 등록하지 않은 기기에서는 아무것도 바뀌지 않고 그 말도 나오지 않음
   기록은 휴대폰 안 localStorage에만 둡니다(어린이 'ydn-kids-v1', 청소년 'ydn-teen-v1'. 안의 v가 판 번호).
   - 3.0 어린이: 부모님 보상(보태기·쿠폰). 3.2: 장날 게임을 빼고(12-30 Brian), 정한 금액을 모으면 생기는 쿠폰을 더함
   - 3.4 어린이: 게임 '숨 한 번'(student/games/, 저금통 탭의 🎮 게임). 용돈 기록과 섞이지 않게 최고 기록만 GKEY에 따로 둠
   - 3.5 어린이: 게임 '내려간다'(둘이 겨루기 포함)와 '식기 전에'를 더하고, 🎮 게임을 누르면 고르는 화면이 먼저 나옴
   - 3.6 어린이: '매일 체크' 탭. 아이가 체크한 상금·벌금은 부모님이 번호를 넣고 허락해야 셈하고, '줬어요'를 눌러야 받은 돈이 됨(D.ck)
   - 3.7 어린이: 양치질에서 '반만'을 빼고, 매일 체크 탭을 맨 왼쪽으로(여는 화면은 그대로 '내 돈')
   - 3.8 어린이: 돈을 모으면 자라는 생물(student/pet/, 저금통 탭의 작은 창). 저금통에서 꺼내면 잠깐 시들고, 목표를 다 모아 꺼내면 시들지 않음(D.pet)
   - 3.9 어린이: 매일 체크의 금액 이름을 '○월 상금 − 벌금', '부모님께 받을 돈'으로(부모님 창에서는 '줄 돈'). 셈은 그대로
   - 4.0 어린이: 매일 체크에서 '외출했어요' 단추를 뺌(12-30 Brian). 우리 집 규칙은 부모님 확인 창에서 언제나 펼쳐 볼 수 있음. '줄 돈'에 준 금액을 적는 칸(일부만 줄 때)
   - 4.2 어린이: 부모님이 '아이 허락' 화면에서 '확인'을 눌러 QR을 띄우면 아이가 찍고, 등록하면 부모님 번호를 없앰(student/okc.js · ask.js, 부모님 화면은 ok/). 서버를 거치지 않음. 부모님 휴대폰과 나눈 열쇠는 par.kp. 4.1의 서버로 허락하기는 없앰
   - 4.3 어린이: 부모님 탭의 '앱 주소 보내기'와, 받은 휴대폰에서 주소를 열면 나오는 설치 안내(맨 아래 '설치' 묶음)
   - 4.4 어린이: 양치질은 '했어요' 대신 1번 · 2번 · 3번 가운데 고름(칸의 q). 세 번이면 정한 금액 */
(function(){
'use strict';
var MODES={
  kids:{key:'ydn-kids-v1',ver:'kids-4.4',title:'유돈노미 어린이',kid:true,file:'유돈노미어린이',
    acs:[{id:'spend',ic:'🛍️',name:'쓸 돈',role:'바로 쓰는 돈'},{id:'save',ic:'🐷',name:'모을 돈',role:'저금통에 모으는 돈'}],split:{spend:70,save:30},
    OUT:[['snack','🍪','간식'],['school','✏️','학용품'],['play','🎮','놀이'],['gift','🎁','선물'],['etc','📦','기타']],
    IN:[['allow','💰','용돈'],['present','🧧','세뱃돈·선물'],['help','👍','심부름'],['etc','📦','기타']],
    INX:[['match','🤝','부모님 보태기'],['check','✅','매일 체크 상금']], /* 적기에서는 고를 수 없고, 부모님이 확인했을 때만 생기는 받은 돈 */
    catAc:{},inAc:'spend',outAc:'spend',
    GEMO:['🎮','🧸','📚','⚽','🎨','🚲','🎧','👟','🎁','🐶'],
    tabs:[['chk','✅','매일 체크'],['home','🏠','내 돈'],['add','✏️','적기'],['goal','🐷','저금통'],['set','👪','부모님']],
    kinds:[['in','💰 받았어요'],['out','🛒 썼어요']],quick:[100,500,1000,5000,10000]},
  teen:{key:'ydn-teen-v1',ver:'teen-2.5',title:'유돈노미 청소년',kid:false,file:'유돈노미청소년',
    acs:[{id:'inbox',ic:'📥',name:'받는 통장',role:'용돈·알바가 들어오는 곳'},{id:'spend',ic:'💳',name:'쓰는 통장',role:'체크카드로 매일 쓰는 돈'},{id:'fixed',ic:'📱',name:'고정 소비 통장',role:'휴대폰·구독이 빠지는 곳',opt:true},{id:'save',ic:'🎯',name:'모으는 통장',role:'목표를 위해 모으는 돈'}],
    OUT:[['food','🍔','식비·간식'],['move','🚌','교통'],['study','📚','학용품·책'],['look','👕','옷·꾸미기'],['fun','🎬','놀이·문화'],['game','🎮','게임·앱'],['gift','🎁','선물·경조'],['sub','📱','통신·구독'],['etc','📦','기타']],
    IN:[['allow','💰','용돈'],['job','💼','아르바이트'],['got','🧧','받은 돈'],['etc','📦','기타']],
    catAc:{sub:'fixed'},inAc:'inbox',outAc:'spend',
    GEMO:['🎯','📱','🎧','👟','💻','✈️','🎮','📚','🎁','🏦'],
    tabs:[['home','🏠','쓸 돈'],['add','✏️','적기'],['look','📊','살펴보기'],['goal','🎯','목표'],['set','⚙️','설정']],
    kinds:[['in','들어온 돈'],['out','나간 돈'],['move','옮긴 돈']],quick:[1000,5000,10000,50000]}
};
var CFG=window.YDN_CFG||{mode:'teen'},MODE=MODES[CFG.mode]?CFG.mode:'teen',M=MODES[MODE],KEY=CFG.key||M.key,KID=M.kid;
var OUT=M.OUT,IN=M.IN,INA=(M.INX||[]).concat(IN);
var canSave=true,D;
/* ── 주인이 등록한 기기인지 ── 이 앱에서 등록했거나(KEY-reg), 같은 브라우저의 유돈노미에 등록되어 있거나(sb-sync, 읽기만 함). 시험용 이름(CFG.key)으로 열면 가계부의 등록은 보지 않음 */
var SRC=(document.currentScript||{}).src||'',SB=CFG.sb||(CFG.key?'':'sb-sync'),SY=null,WD=false,idL=0;
function regOn(){function on(k){try{return !!(k&&(JSON.parse(localStorage.getItem(k))||{}).d)}catch(e){return false}}return on(KEY+'-reg')||on(SB)}
var REG=regOn(),PCQ=window.matchMedia?window.matchMedia('(min-width:1000px)'):null;

/* ── 저장 ── */
function blank(){var b={v:2,mode:MODE,recs:[],goals:[],acs:{},split:M.split||{},fixed:[],posted:{},allow:{a:0,day:0},plans:{},seq:1};if(KID)b.par=blankPar();return b}
function fill(d){var b=blank();for(var k in b)if(d[k]==null)d[k]=b[k];if(KID){d.par=fixPar(d.par);if(d.ck!=null){var c=fixCk(d.ck);if(c)d.ck=c;else delete d.ck}if(d.pet!=null){var q=fixPet(d.pet);if(q)d.pet=q;else delete d.pet}}return d}
/* 1.0판(통장 없음) 기록을 2.0판으로: 들어온 돈·나간 돈은 쓸 돈(쓰는 통장)에, 저금통에 넣고 뺀 돈은 쓸 돈 ↔ 모을 돈 옮기기로. 숫자는 그대로 */
function migrate(d){
  if(d.v===2)return dropGive(fill(d));
  try{localStorage.setItem(KEY+'-bak-v1',JSON.stringify(d))}catch(e){}
  var n=fill({v:2,mode:MODE,recs:[],goals:d.goals||[],fixed:d.fixed||[],posted:d.posted||{},allow:d.allow||{a:0,day:0},seq:d.seq||1});
  (d.recs||[]).forEach(function(r){
    var x={};for(var k in r)x[k]=r[k];
    if(r.t==='in'||r.t==='out')x.ac='spend';
    else if(r.t==='save'){x.t='move';x.from='spend';x.to='save'}
    else if(r.t==='take'){x.t='move';x.from='save';x.to='spend'}
    n.recs.push(x);
  });
  var cs=cycleStartOf(n);if(cs)n.plans[cs]='v1';
  return dropGive(n);
}
/* 어린이 2.1: 예전 '나눌 돈'(give) 통의 돈과 기록을 모을 돈(save)으로. 합계는 그대로. 바꾸기 전 기록은 -bak-give에 남김 */
function dropGive(d){
  if(MODE!=='kids')return d;
  var has=JSON.stringify(d.recs).indexOf('"give"')>=0||(d.split&&d.split.give!=null)||(d.acs&&d.acs.give);
  if(!has)return d;
  try{localStorage.setItem(KEY+'-bak-give',JSON.stringify(d))}catch(e){}
  var out=[];
  d.recs.forEach(function(r){
    var x={};for(var k in r)x[k]=r[k];
    if(x.t==='in'&&x.sp&&x.sp.give!=null){x.sp.save=(x.sp.save||0)+x.sp.give;delete x.sp.give}
    if(x.ac==='give')x.ac='save';
    if(x.t==='move'){if(x.from==='give')x.from='save';if(x.to==='give')x.to='save';
      if(x.from===x.to){if(x.g==null)return;x={id:x.id,t:'tag',g:x.g,a:r.to==='save'?x.a:-x.a,d:x.d};if(r.gn)x.gn=r.gn}}
    out.push(x);
  });
  d.recs=out;
  if(d.split&&d.split.give!=null){d.split.save=(d.split.save||0)+d.split.give;delete d.split.give}
  if(d.acs)delete d.acs.give;
  return d;
}
function load(){
  try{var s=localStorage.getItem(KEY);localStorage.setItem(KEY+'-t','1');localStorage.removeItem(KEY+'-t');
    if(s){var d=JSON.parse(s);if(d&&Array.isArray(d.recs)){var before=s,m=migrate(d),after=JSON.stringify(m);if(after!==before)localStorage.setItem(KEY,after);return m}}}catch(e){canSave=false}
  return blank();
}
var LK=null;/* 부모님이 QR로 허락하기(student/ask.js). 부르기 전에는 null */
function store(){matchTick();saveTick();petTick();if(!canSave)return;try{if(SY)SY.save();else localStorage.setItem(KEY,JSON.stringify(D));if(LK)LK.changed()}catch(e){canSave=false;$('nos').hidden=false}}

/* ── 작은 도구 ── */
function $(id){return document.getElementById(id)}
function won(n){return (n<0?'-':'')+Math.abs(Math.round(n)).toLocaleString('ko-KR')+'원'}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function pad(n){return(n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function now(){return window.__ydnNow?new Date(window.__ydnNow):new Date()}
function today(){return ymd(now())}
function ym(s){return s.slice(0,7)}
function lastDay(y,m){return new Date(y,m,0).getDate()}
function addMonth(s,k){var y=+s.slice(0,4),m=+s.slice(5,7)-1+k;y+=Math.floor(m/12);m=((m%12)+12)%12;return y+'-'+pad(m+1)}
function dueDate(mo,day){return mo+'-'+pad(Math.min(day,lastDay(+mo.slice(0,4),+mo.slice(5,7))))}
function daysBetween(a,b){return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5)}
/* 등록한 기기에서는 번호를 시각으로 만듦(두 기기가 같은 번호를 쓰지 않게). 그 밖에는 1, 2, 3… */
function nid(){if(!REG)return D.seq++;idL=Math.max(Date.now()*1000+Math.floor(Math.random()*1000),idL+1);return idL}
function find(arr,k){for(var i=0;i<arr.length;i++)if(arr[i][0]===k)return arr[i];return arr[arr.length-1]}
function goalById(id){for(var i=0;i<D.goals.length;i++)if(D.goals[i].id===id)return D.goals[i];return null}
function num(v){return parseInt(String(v||'').replace(/[^0-9]/g,''),10)||0}
function mdy(s){return (+s.slice(5,7))+'/'+(+s.slice(8))}
function ro(w){var c=w.charCodeAt(w.length-1)-44032;return w+(c>=0&&c<11172&&c%28&&c%28!==8?'으로':'로')} // '쓸 돈으로', '토스 체크로'
function jo(w,a,b){var c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172&&c%28?a:b} // 받침에 따라 붙일 말(을/를 등)만 돌려줌

/* ── 통장(통) ── */
function acDef(id){for(var i=0;i<M.acs.length;i++)if(M.acs[i].id===id)return M.acs[i];return M.acs[0]}
function acOn(id){var a=acDef(id);return !a.opt||!(D.acs[id]&&D.acs[id].off)}
function acName(id){return (D.acs[id]&&D.acs[id].name)||acDef(id).name}
function acList(){return M.acs.filter(function(a){return acOn(a.id)})}
function fixedAc(){return acOn('fixed')&&M.acs.some(function(a){return a.id==='fixed'})?'fixed':'spend'}
function bals(){
  var b={};M.acs.forEach(function(a){b[a.id]=0});
  D.recs.forEach(function(r){
    if(r.t==='in'){if(r.sp){for(var k in r.sp)b[k]=(b[k]||0)+r.sp[k]}else b[r.ac]=(b[r.ac]||0)+r.a}
    else if(r.t==='out')b[r.ac]=(b[r.ac]||0)-r.a;
    else if(r.t==='move'){b[r.from]=(b[r.from]||0)-r.a;b[r.to]=(b[r.to]||0)+r.a}
  });
  return b;
}
/* 목표에 넣은 돈: 모을 돈(모으는 통장) 안에 붙인 이름표. 다른 통에서 옮겨 오며 붙이거나(move+g), 이미 모은 돈에 붙임(tag) */
function gPart(r){if(r.g==null)return 0;if(r.t==='tag'||r.t==='in')return r.a;/* in+g는 3.0 부모님 보태기 */if(r.t==='move')return r.to==='save'?r.a:r.from==='save'?-r.a:0;return 0}
function goalSaved(gid,mo){var s=0;D.recs.forEach(function(r){if(r.g===gid&&(!mo||ym(r.d)===mo))s+=gPart(r)});return s}
function tagged(){var s=0;D.recs.forEach(function(r){s+=gPart(r)});return s}
function freeSave(b){return (b||bals()).save-tagged()}

/* ── 매달 나가는 돈(청소년): 정한 날이 지나면 그 달 기록을 한 번만 만듦 ── */
function postFixed(){
  if(KID)return;var t=today(),cm=ym(t),ch=false;
  D.fixed.forEach(function(f){
    for(var m=f.start;m<=cm;m=addMonth(m,1)){
      var k=f.id+'|'+m,dd=dueDate(m,f.day);if(D.posted[k]||dd>t)continue;
      D.recs.push({id:nid(),t:'out',a:f.a,c:'sub',m:f.name,d:dd,fx:f.id,ac:fixedAc()});D.posted[k]=1;ch=true;
    }
  });
  if(ch)store();
}
function cycleStartOf(d){var day=d.allow&&d.allow.day;if(!(day>=1))return null;var t=today(),cm=ym(t),dd=dueDate(cm,day);return dd<=t?dd:dueDate(addMonth(cm,-1),day)}
function nextAllowDate(){var d=D.allow.day;if(!(d>=1))return null;var t=today(),cm=ym(t),dd=dueDate(cm,d);return dd>t?dd:dueDate(addMonth(cm,1),d)}
function allowGot(cs){return D.recs.some(function(r){return r.t==='in'&&r.c==='allow'&&r.d>=cs})}
function goalShare(g,cm){var sm=Math.max(0,goalSaved(g.id,cm)),left=g.target-goalSaved(g.id);if(!(g.monthly>0)||left<=0)return 0;return Math.max(0,Math.min(g.monthly,left+sm)-sm)}

/* 옮길 돈(청소년): 용돈이 받는 통장에 들어오면 고정 소비 통장 → 목표 → 쓰는 통장 차례로 나눔(원본의 '옮길 돈'과 같은 생각) */
function planRows(){
  var b=bals(),avail=Math.max(0,b.inbox),rows=[],fx=fixedAc()==='fixed'?D.fixed.reduce(function(s,f){return s+f.a},0):0,cm=ym(today());
  function take(a){var x=Math.min(a,avail);avail-=x;return x}
  if(fx>0)rows.push({to:'fixed',a:take(fx),want:fx});
  D.goals.forEach(function(g){var w=g.monthly>0?Math.min(g.monthly,Math.max(0,g.target-goalSaved(g.id))):0;if(w>0)rows.push({to:'save',g:g.id,a:take(w),want:w})});
  var rest=Math.max(0,D.allow.a-fx-rows.filter(function(r){return r.to==='save'}).reduce(function(s,r){return s+r.want},0));
  if(rest>0)rows.push({to:'spend',a:take(rest),want:rest});
  return rows.filter(function(r){return r.a>0||r.want>0});
}
function planNeeded(){if(KID||!(D.allow.a>0))return null;var cs=cycleStartOf(D);if(!cs||D.plans[cs]||!allowGot(cs))return null;return cs}

/* 쓸 돈 한 숫자(청소년) = 받는 통장 + 쓰는 통장 − 다음 용돈 전까지 나갈 정기 지출 중 고정 소비 통장에 없는 만큼 − 이번 달 목표에 아직 못 넣은 몫 */
function spendable(){
  postFixed();
  var t=today(),cm=ym(t),end=nextAllowDate(),endLbl;
  if(!end){end=addMonth(cm,1)+'-01';endLbl='이번 달 말까지'}else endLbl='다음 용돈('+(+end.slice(5,7))+'월 '+(+end.slice(8))+'일) 전까지';
  var b=bals(),fx=0,fxN=[];
  D.fixed.forEach(function(f){for(var m=cm;m<=ym(end);m=addMonth(m,1)){var dd=dueDate(m,f.day);if(m<f.start)continue;if(dd>t&&dd<end&&!D.posted[f.id+'|'+m]){fx+=f.a;fxN.push(f.name)}}});
  var fxCover=fixedAc()==='fixed'?Math.max(0,b.fixed):0,fxShort=Math.max(0,fx-fxCover);
  var gl=0;D.goals.forEach(function(g){gl+=goalShare(g,cm)});
  var have=b.inbox+b.spend,sp=have-fxShort-gl,days=Math.max(1,daysBetween(t,end)),daily=sp/days,st=null;
  var base=D.allow.a-D.fixed.reduce(function(s,f){return s+f.a},0)-D.goals.reduce(function(s,g){return s+(g.monthly||0)},0);
  if(sp<=0)st=4;else if(base>0){var r=daily/(base/30);st=r>=1.2?1:r>=0.8?2:r>=0.4?3:4}
  return{b:b,have:have,fx:fx,fxN:fxN,fxShort:fxShort,gl:gl,sp:sp,days:days,daily:daily,st:st,endLbl:endLbl};
}
var ST=[null,['여유','--st1'],['적정','--st2'],['주의','--st3'],['비상','--st4']];

/* ── 통계: 한 달의 들어온 돈·나간 돈·분류별 나간 돈. 통끼리 옮긴 돈(move)과 목표 이름표(tag)는 쓴 돈이 아니라 넣지 않음 ── */
function monthStat(mo){var s={inn:0,out:0,cats:{},icats:{},n:0};D.recs.forEach(function(r){if(ym(r.d)!==mo)return;if(r.t==='in'){s.inn+=r.a;s.icats[r.c]=(s.icats[r.c]||0)+r.a;s.n++}else if(r.t==='out'){s.out+=r.a;s.cats[r.c]=(s.cats[r.c]||0)+r.a;s.n++}});return s}
/* 어린이: 이번 달 통계 카드(첫 화면, 최근 기록 위). '쓴 돈'·'받은 돈' 버튼으로 바꿔 봄(카드 길이는 그대로) */
var kidView='out',kidMore=false,goalsAll=false;
function kidChartHtml(){
  var t0=now(),mo=ym(today()),st=monthStat(mo),m=t0.getMonth()+1,isOut=kidView==='out';
  if(!D.recs.length)return '<div class="khd"><b>📊 '+m+'월에 있었던 일</b></div><div class="empty" style="padding:10px 4px 4px">아직 기록이 없어요.<br>✏️ 적기에서 처음 받은 용돈을 적어 보세요.</div>';
  var h='<div class="khd"><b>📊 '+m+'월에 있었던 일</b><small>'+m+'월에 적은 기록만 세요</small></div>'+
    '<div class="seg kseg" id="kidSeg"><button type="button" data-kv="out" aria-pressed="'+isOut+'">쓴 돈 '+won(st.out)+'</button><button type="button" data-kv="in" aria-pressed="'+!isOut+'">받은 돈 '+won(st.inn)+'</button></div>';
  var arr=isOut?OUT:INA,cats=isOut?st.cats:st.icats,tot=isOut?st.out:st.inn;
  var lbl='<span class="sub" style="font-weight:700">'+(isOut?'어디에 썼을까?':'어디서 받았을까?')+'</span>';
  if(!tot)return h+'<div class="krow">'+lbl+'</div><div class="empty" style="padding:10px 4px 4px">'+m+'월에는 아직 '+(isOut?'쓴':'받은')+' 돈이 없어요.<br>'+(isOut?'쓰면':'받으면')+' 여기에 막대로 보여요.</div>';
  var mx=0;arr.forEach(function(c){if((cats[c[0]]||0)>mx)mx=cats[c[0]]});
  /* 2.6: 한 화면에 들어가게 많은 순 3개만 먼저 보이고, 나머지는 '더 보기'로 펼침 */
  var list=arr.filter(function(c){return cats[c[0]]}).sort(function(a,b){return cats[b[0]]-cats[a[0]]}),more=list.length>3?list.length-3:0;
  h+='<div class="krow">'+lbl+(more?'<button type="button" class="kmore" data-kmore="1">'+(kidMore?'접기 ▴':'나머지 '+more+'개 더 보기 ▾')+'</button>':'')+'</div>';
  return h+'<div class="kbars">'+list.slice(0,more&&!kidMore?3:list.length).map(function(c){var v=cats[c[0]];
    return '<div class="kb"><i>'+c[1]+'</i><span class="kn">'+c[2]+'</span><div class="kbar"><b class="'+(isOut?'bo':'bi')+'" style="width:'+Math.max(4,Math.round(v/mx*100))+'%"></b></div><b class="num">'+won(v)+'<small>'+Math.round(v/tot*100)+'%</small></b></div>'}).join('')+'</div>';
}
/* 청소년: 고른 달까지 최근 6개월의 들어온 돈과 나간 돈 */
function trendHtml(end){
  var ms=[],mx=1,first=null;for(var i=5;i>=0;i--)ms.push(addMonth(end,-i));
  D.recs.forEach(function(r){if((r.t==='in'||r.t==='out')&&(!first||r.d<first))first=r.d});
  var st=ms.map(function(m){var x=monthStat(m);mx=Math.max(mx,x.inn,x.out);return x});
  var any=st.some(function(x){return x.n});
  if(!any)return '<div class="empty">최근 6개월에 들어온 돈·나간 돈 기록이 없어요.</div>';
  return '<div class="tl"><span><i class="dot di"></i>들어온 돈</span><span><i class="dot do"></i>나간 돈</span></div>'+ms.map(function(m,i){var x=st[i],lb=(+m.slice(5))+'월'+(i===0||m.slice(5)==='01'?'<small>'+m.slice(0,4)+'</small>':'');
    if(!x.n)return '<div class="tr'+(m===end?' cur':'')+'"><span class="tm">'+lb+'</span><span class="sub tn">'+(first&&m<ym(first)?'쓰기 전':'기록 없음')+'</span></div>';
    return '<div class="tr'+(m===end?' cur':'')+'"><span class="tm">'+lb+'</span><div class="tb"><div class="tbar"><b class="bi" style="width:'+(x.inn?Math.max(2,Math.round(x.inn/mx*100)):0)+'%"></b></div><span class="num">'+won(x.inn)+'</span><div class="tbar"><b class="bo" style="width:'+(x.out?Math.max(2,Math.round(x.out/mx*100)):0)+'%"></b></div><span class="num">'+won(x.out)+'</span></div></div>'}).join('');
}

/* ── 화면 뼈대 ── */
function build(){
  document.title=M.title;if(KID)document.body.classList.add('kid');
  var sec={};
  sec.home=KID?
    /* 2.4: 남은 돈과 이번 달 기록(쓴 돈·받은 돈 유형별)을 카드 하나에. 2.5: 맨 위에 '지금 쓸 수 있는 돈'(쓸 돈 통) 큰 숫자를 되살리고 쓸 돈 칸은 그 숫자로 합침. 같은 금액은 한 번만 */
    '<div class="hl"><div class="card hero kcard"><button type="button" class="ktop" id="kTop" data-ac="spend"></button><div class="acs" id="acs"></div>'+
    '<div class="ksep"></div><div id="kidChart"></div></div><div id="alerts"></div></div><div class="hr">'+
    '<div class="kh3"><h3>최근 기록</h3><button class="kmore" id="recAll" type="button" hidden></button></div><div class="list" id="recent"></div><p class="note" id="moLine"></p></div>'
   :'<div class="hl"><div class="card hero"><div class="row"><span style="font-weight:700">더 쓸 수 있는 돈</span><span class="st" id="stTag"></span></div><div class="big" id="spend">0원</div><div class="sub" id="daily"></div><div class="calc" id="calc"></div></div>'+
    '<button class="go" id="allowBtn" type="button" hidden></button><div id="alerts"></div>'+
    '<h3>내 통장</h3><div class="acs" id="acs"></div>'+
    '<div class="card wk" style="margin-top:12px"><div class="row"><b>이번 주</b><span class="sub" id="wkRange"></span></div><div id="wk"></div></div></div><div class="hr">'+
    '<h3>최근 기록</h3><div class="list" id="recent"></div></div>';
  sec.add='<h2>'+(KID?'용돈 적기':'적기')+'</h2><div class="seg" id="kind">'+M.kinds.map(function(k){return '<button type="button" data-k="'+k[0]+'">'+k[1]+'</button>'}).join('')+'</div>'+
    '<input class="amt" id="amt" inputmode="numeric" placeholder="0원" autocomplete="off" aria-label="금액">'+
    '<div class="qk" id="quick">'+M.quick.map(function(v){return '<button type="button" data-v="'+v+'">+'+(v>=10000&&!KID?(v/10000)+'만':v>=1000&&!KID?(v/1000)+'천':v.toLocaleString('ko-KR'))+'</button>'}).join('')+'<button type="button" data-v="0">지우기</button></div>'+
    '<div id="catBox"><span class="lbl" id="catLbl"></span><div class="cats" id="cats"></div></div>'+
    '<div id="acBox"><span class="lbl" id="acLbl"></span><div class="chips" id="acChips"></div><div id="acBox2"><span class="lbl" id="acLbl2"></span><div class="chips" id="acChips2"></div></div><div class="split" id="split" hidden></div></div>'+
    '<input class="memo" id="memo" maxlength="40" enterkeyhint="done" placeholder="'+(KID?'무엇을? (안 적어도 돼요)':'메모 (선택)')+'">'+
    (KID?/* 2.6: 한 화면에 들어가게 '언제?'와 날짜, 적기 버튼을 한 줄에 */
      '<p class="warn" id="addWarn" hidden></p><div class="kdr"><label class="kdl"><span>언제?</span><input class="inp" id="day" type="date" aria-label="날짜"></label><button class="go" id="save" type="button" disabled>적기</button></div>'
     :'<input class="inp" id="day" type="date" aria-label="날짜"><p class="warn" id="addWarn" hidden></p><button class="go" id="save" type="button" disabled>기록하기</button>');
  sec.look='<div class="mnav"><button type="button" id="mPrev" aria-label="이전 달">‹</button><h2 id="mTitle"></h2><button type="button" id="mNext" aria-label="다음 달">›</button></div>'+
    '<div class="card"><div class="row"><span>들어온 돈</span><b class="num plus" id="lkIn"></b></div><div class="row"><span>나간 돈</span><b class="num minus" id="lkOut"></b></div><div class="row"><span>목표에 모은 돈</span><b class="num" id="lkSave"></b></div></div>'+
    '<h3>최근 6개월 흐름</h3><div class="card" id="lkTrend"></div><h3>분류별 들어온 돈 <small class="sub" style="font-weight:500">(괄호는 지난달과 차이)</small></h3><div class="card" id="lkInCats"></div><h3>분류별 나간 돈 <small class="sub" style="font-weight:500">(괄호는 지난달과 차이)</small></h3><div class="card" id="lkCats"></div><h3>이 달의 기록</h3><div class="list" id="lkList"></div>';
  if(KID)sec.chk='<div class="kht"><h2>매일 체크</h2><button type="button" class="kpl" id="ckRule" hidden>ⓘ 규칙</button><button type="button" class="kpl" id="ckPar">👪 부모님 확인</button></div><div id="ck"></div>';
  sec.goal=(KID?'<div class="kht"><h2>저금통</h2><button type="button" class="kpl" id="rwKid">🎁 보상</button><button type="button" class="kpl" id="gmOpen">🎮 게임</button></div>':'<h2>모으기 목표</h2>')+'<div class="card" id="saveHead"></div><div id="goals" style="margin-top:12px"></div>'+
    '<button class="ghost" id="newGoal" type="button">+ '+(KID?'새 저금통 만들기':'새 목표 만들기')+'</button>'+
    (KID?'<details class="kdet"><summary>ⓘ 저금통은 이렇게 써요</summary>':'')+'<p class="note">'+(KID?'저금통에 넣은 돈은 🐷 모을 돈 안에 이름표를 붙여 두는 거예요. 꺼내면 모을 돈이나 쓸 돈으로 돌아와요.<br>🎁 선물을 사고 싶으면 \'친구 생일 선물\' 같은 저금통을 만들어 모은 뒤, 꺼내기로 쓸 돈에 옮겨서 쓰면 돼요.':'목표에 \'매달 모을 돈\'을 정하면, 용돈 날 옮길 돈에 들어가고, 이번 달에 아직 못 모은 만큼은 더 쓸 수 있는 돈에서 미리 빼고 보여 드려요.')+'</p>'+(KID?'</details>':'');
  sec.set=KID?
    '<div class="kht"><h2>부모님과 함께</h2><button type="button" class="kpl" id="rwPar">🎁 보상 정하기</button></div><div class="card"><b>용돈 나누는 비율</b><p class="note" style="margin-top:4px">용돈을 받으면 이 비율대로 두 통에 나눠 넣어요. 더해서 100이 되게 정해 주세요.</p>'+
    /* 2.6: 한 화면에 들어가게 비율 칸과 저장 버튼, 파일 버튼 두 개를 한 줄로 */
    '<div class="f3 ksp">'+M.acs.map(function(a){return '<div><label for="sp_'+a.id+'">'+a.ic+' '+a.name+' %</label><input class="inp" id="sp_'+a.id+'" inputmode="numeric"></div>'}).join('')+'<button class="ghost" id="spS" type="button">비율 저장</button></div></div>'+
    '<div class="card"><b>기록 지키기</b><p class="note" id="bkN" style="margin-top:4px">기록은 이 휴대폰 안에만 있어요. 휴대폰을 바꾸거나 앱을 지우기 전에 파일로 저장해 두세요.</p><div class="rowb"><button class="ghost" id="bk" type="button">기록 파일로 저장하기</button><button class="ghost" id="rs" type="button">기록 파일 되살리기</button></div></div>'+
    '<div class="card kin"><div class="khr"><b>다른 휴대폰에 설치</b><button class="ghost" id="shA" type="button">앱 주소 보내기</button></div></div>'+
    '<div class="card kin"><div class="khr"><b>처음부터 다시</b><button class="ghost" id="wipe" type="button">모두 지우기</button></div><p class="note" style="margin-top:4px">기록, 저금통, 생물, 매일 체크, 보상, 게임을 모두 지워요. 되돌릴 수 없으니 먼저 파일로 저장해 두세요.</p></div>'
   :'<h2>설정</h2><div class="card"><b>매달 받는 용돈</b><div class="f2"><input class="inp" id="alA" inputmode="numeric" placeholder="금액 (예: 100,000)"><input class="inp" id="alD" inputmode="numeric" placeholder="받는 날 (1~31)"></div><button class="ghost" id="alS" type="button">저장</button>'+
    '<p class="note">용돈은 📥 받는 통장으로 들어와요. 받는 날을 정하면 그날 옮길 돈을 알려 드리고, \'다음 용돈까지 하루 얼마\'로 보여 드려요.</p></div>'+
    '<div class="card"><b>내 통장</b><p class="note" style="margin-top:4px">통장이 실제로 따로 없어도 돼요. 앱 안에서 돈을 나눠 두는 칸으로 써도 됩니다. 이름을 실제 통장 이름으로 바꿔도 좋아요.</p><div id="acSet" style="margin-top:6px"></div></div>'+
    '<div class="card"><b>용돈 날 옮길 돈</b><p class="note" style="margin-top:4px">'+esc(acName('fixed'))+'에는 매달 나가는 돈, 모으는 통장에는 목표마다 매달 모을 돈, 쓰는 통장에는 나머지를 옮겨요.</p><div id="planSet" style="margin-top:6px"></div></div>'+
    '<div class="card"><b>매달 나가는 돈</b><p class="note" style="margin-top:4px">휴대폰 요금, 구독처럼 내가 내는 돈. 정한 날이 되면 '+esc(acName('fixed'))+'에서 저절로 기록돼요.</p><div id="fxList" style="margin-top:8px"></div><button class="ghost" id="fxAdd" type="button">+ 추가</button></div>'+
    '<div class="card"><b>기록 지키기</b><p class="note" id="bkN" style="margin-top:4px">기록은 이 휴대폰 안에만 있어요. 휴대폰을 바꾸기 전에 파일로 저장해 두세요.</p><button class="ghost" id="bk" type="button">기록 파일로 저장 (되살리기용)</button><button class="ghost" id="rs" type="button">기록 파일 되살리기</button><button class="ghost" id="csv" type="button">엑셀로 볼 표(CSV) 저장</button></div>'+
    '<div class="card"><b>처음부터 다시</b><button class="ghost" id="wipe" type="button">모든 기록 지우기</button></div>';
  sec.set+='<input type="file" id="rsF" accept=".json,application/json" hidden><p class="note" id="verN">'+M.title+' '+M.ver+' · '+(KID?'12세 이하용':'18세 이하용')+'</p>';
  $('app').innerHTML='<main id="main">'+M.tabs.map(function(t){return '<section id="v-'+t[0]+'"'+(t[0]==='home'?'':' hidden')+'>'+sec[t[0]]+'</section>'}).join('')+'</main>'+
    '<div class="nos" id="nos" hidden>이 화면에서는 기록이 저장되지 않아요. 홈 화면에 앱으로 추가해서 써 주세요.</div>'+
    '<nav id="nav">'+M.tabs.map(function(t){return '<button type="button" data-v="'+t[0]+'"'+(t[0]==='home'?' aria-current="page"':'')+'><i>'+t[1]+'</i>'+t[2]+'</button>'}).join('')+'</nav>'+
    '<div class="toast" id="toast" role="status"></div><div class="party" id="party">🎉</div><div class="sheet" id="sheet" hidden><div class="sbox" id="sbox" role="dialog" aria-modal="true"></div></div>';
}

var toastT;
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},2200)}
function party(){var p=$('party');p.classList.add('on');setTimeout(function(){p.classList.remove('on')},1400)}

/* ── 기록 한 줄 ── */
function recLine(r){
  var ic,name,cls='',sign='',sm=mdy(r.d);
  if(r.t==='in'){var c=find(INA,r.c);ic=c[1];name=r.m||c[2];cls='plus';sign='+ ';
    sm+=r.sp?' · '+Object.keys(r.sp).filter(function(k){return r.sp[k]}).map(function(k){return acName(k)+' '+won(r.sp[k])}).join(', '):' · '+acName(r.ac)+'에'+(r.g!=null?' · '+(goalById(r.g)||{name:r.gn||'저금통'}).name:'')}
  else if(r.t==='out'){var c2=find(OUT,r.c);ic=c2[1];name=r.m||c2[2];cls='minus';sign='- ';sm+=' · '+acName(r.ac)+'에서'+(r.fx?' · 매달':'')}
  else if(r.t==='move'){var g=r.g!=null?(goalById(r.g)||{name:r.gn||'목표'}):null;ic='🔁';name=acName(r.from)+' → '+acName(r.to);if(g)sm+=' · '+g.name+(r.to==='save'?'에 넣음':'에서 꺼냄');if(r.pl)sm+=' · 옮길 돈'}
  else{var g2=goalById(r.g)||{name:r.gn||'목표'};ic='🏷️';name=g2.name+(r.a>0?'에 넣음':'에서 뺌');sm+=' · '+acName('save')+' 안에서'}
  return '<div class="li"><span class="ic">'+ic+'</span><span class="t">'+esc(name)+'<small>'+esc(sm)+'</small></span><span class="a num '+cls+'">'+sign+won(Math.abs(r.a))+'</span><button class="x" type="button" data-del="'+r.id+'" aria-label="이 기록 지우기">✕</button></div>';
}
function sorted(list){return list.slice().sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:b.id-a.id})}
function acCards(b,skip){
  return acList().filter(function(a){return a.id!==skip}).map(function(a){var v=b[a.id]||0;return '<button type="button" class="ac'+(v<0?' low':'')+(KID&&a.id==='spend'?' main':'')+'" data-ac="'+a.id+'"><i>'+a.ic+'</i><small>'+esc(acName(a.id))+'</small><b>'+won(v)+'</b>'+(KID?'':'<small>'+esc(a.role)+'</small>')+'</button>'}).join('');
}
function lowAlerts(b){
  return acList().filter(function(a){return (b[a.id]||0)<0}).map(function(a){
    return '<div class="alert"><b>'+a.ic+' '+esc(acName(a.id))+(KID?'에 돈이 모자라요':'이 모자라요')+'</b><div class="row"><span>'+won(-b[a.id])+' 모자라요. 다른 '+(KID?'통':'통장')+'에서 채울까요?</span><button class="chip" type="button" data-fill="'+a.id+'">채우기</button></div></div>';
  }).join('');
}

/* ── 홈 ── */
function renderHome(){
  var t=today(),b;
  if(KID){
    b=bals();
    $('kTop').className='ktop'+(b.spend<0?' low':'');
    $('kTop').innerHTML='<span class="kl">지금 쓸 수 있는 돈</span><span class="big num">'+won(b.spend)+'</span><small>🛍️ \'쓸 돈\' 통에 있는 돈이에요 · 누르면 옮길 수 있어요</small>';
    $('moLine').textContent='';$('kidChart').innerHTML=kidChartHtml();
  }else{
    var s=spendable();b=s.b;
    $('spend').textContent=won(s.sp);$('spend').className='big'+(s.sp<0?' neg':'');
    $('daily').textContent=s.sp>0?s.endLbl+' 하루 '+won(Math.floor(s.daily/10)*10)+' ('+s.days+'일)':(s.sp<0?'계획보다 '+won(-s.sp)+' 모자라요. 목표 모으기를 잠시 미루거나 지출을 줄여야 해요.':'남은 돈이 없어요.');
    var tg=$('stTag');if(s.st){tg.textContent=ST[s.st][0];tg.style.background='var('+ST[s.st][1]+')';tg.hidden=false}else tg.hidden=true;
    var c='<div class="row"><span>'+esc(acName('inbox'))+' + '+esc(acName('spend'))+'</span><span class="num">'+won(s.have)+'</span></div>';
    if(s.fxShort)c+='<div class="row"><span>곧 나갈 돈 ('+esc(s.fxN.slice(0,2).join(', '))+(s.fxN.length>2?' 외':'')+')'+(fixedAc()==='fixed'?' 중 '+esc(acName('fixed'))+'에 없는 만큼':'')+'</span><span class="num">−'+won(s.fxShort)+'</span></div>';
    if(s.gl)c+='<div class="row"><span>이번 달 목표에 모을 몫</span><span class="num">−'+won(s.gl)+'</span></div>';
    $('calc').innerHTML=c;
    var ab=$('allowBtn'),cs=cycleStartOf(D);ab.hidden=true;
    if(D.allow.a>0&&cs&&!allowGot(cs)){ab.hidden=false;ab.textContent='이번 용돈 '+won(D.allow.a)+' 받았어요 (받는 통장에 적기)'}
    /* 이번 주(월~일) */
    var d=now(),dow=(d.getDay()+6)%7,mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-dow),pm=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()-7);
    var a=ymd(mon),e=ymd(new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+6)),pa=ymd(pm),wo=0,po=0,dset={};
    D.recs.forEach(function(r){if(r.t!=='out')return;if(r.d>=a&&r.d<=e){wo+=r.a;if(!r.fx)dset[r.d]=1}else if(r.d>=pa&&r.d<a)po+=r.a});
    $('wkRange').textContent=mdy(a)+' ~ '+mdy(e);
    $('wk').innerHTML='<div class="row"><span>쓴 돈</span><b class="num minus">'+won(wo)+'</b></div><div class="row"><span>지난주</span><span class="num sub">'+won(po)+'</span></div><div class="row"><span>지출을 적은 날</span><span class="num sub">'+Object.keys(dset).length+'일 / '+(dow+1)+'일</span></div>';
  }
  $('acs').innerHTML=acCards(b,KID?'spend':null);
  var al='',pc=planNeeded();
  if(pc){var rows=planRows(),tot=rows.reduce(function(s,r){return s+r.a},0),short=rows.some(function(r){return r.a<r.want});
    al+='<div class="alert"><b>💸 용돈 날: 옮길 돈</b>'+rows.map(function(r){var g=r.g!=null?goalById(r.g):null;return '<div class="row"><span>'+esc(acName('inbox'))+' → '+esc(acName(r.to))+(g?' ('+esc(g.name)+')':'')+'</span><span class="num">'+won(r.a)+'</span></div>'}).join('')+
      (short?'<p class="warn" style="margin:4px 0 0">'+esc(acName('inbox'))+'에 돈이 모자라 '+esc(acName('fixed'))+jo(acName('fixed'),'과','와')+' 목표부터 채웠어요.</p>':'')+
      '<p class="note" style="margin:6px 0 0">은행 앱에서 옮긴 뒤 눌러 주세요. 통장이 따로 없으면 그냥 누르면 앱 안에서 나눠져요.</p><div class="rowb"><button class="ghost" type="button" id="plSkip">이번엔 안 옮겨요</button><button class="go" type="button" id="plDo"'+(tot>0?'':' disabled')+'>모두 옮겼어요</button></div></div>'}
  al+=lowAlerts(b);
  $('alerts').innerHTML=al;
  if($('plDo')){$('plDo').onclick=function(){doPlan(pc)};$('plSkip').onclick=function(){D.plans[pc]='skip';store();render();toast('이번 옮길 돈은 넘어갔어요')}}
  if(KID){fitRecent();return}
  var r=sorted(D.recs).slice(0,WD?30:KID?15:12);
  $('recent').innerHTML=r.length?r.map(recLine).join(''):'<div class="empty">'+(KID?'아직 기록이 없어요.<br>용돈을 받거나 쓰면 ✏️ 적기에서 적어요.':'아직 기록이 없어요. 설정에서 용돈을 정하고, 적기에서 첫 기록을 남겨 보세요.')+'</div>';
}
/* 2.6 어린이: 최근 기록은 화면에 들어가는 만큼만(최대 15개) 보이고, 나머지는 '기록 모두 보기'로 봄. 1개도 안 들어가는 작은 화면에서는 밀어서 봄 */
function overflows(){if(WD)return false;/* PC의 넓은 화면은 줄이지 않고 밀어서 봄 */var m=$('main');return m.clientHeight>0&&m.scrollHeight>m.clientHeight+1}
function fitRecent(){
  var all=sorted(D.recs),n=all.length,k=Math.min(n,WD?30:15),btn=$('recAll');
  if(!n){$('recent').innerHTML='<div class="empty">아직 기록이 없어요.<br>용돈을 받거나 쓰면 ✏️ 적기에서 적어요.</div>';btn.hidden=true;return}
  function draw(){$('recent').innerHTML=all.slice(0,k).map(recLine).join('');btn.hidden=k>=n;btn.textContent='모두 보기 ('+n+'개) ›'}
  draw();while(k>1&&overflows()){k--;draw()}
}
function allRecSheet(){
  var all=sorted(D.recs);
  sheet('<h3>모든 기록 ('+all.length+'개)</h3><div class="list ksl">'+all.map(recLine).join('')+'</div><button class="ghost" type="button" id="arC">닫기</button>');
  $('arC').onclick=closeSheet;
  $('sbox').onclick=function(e){var x=e.target.closest('button');if(!x||!x.dataset.del)return;var id=+x.dataset.del;$('sbox').onclick=null;confirmSheet('이 기록을 지울까요?','지우기',function(){D.recs=D.recs.filter(function(r){return r.id!==id});store();render();toast('지웠어요')})};
}
function doPlan(cs){
  var t=today();planRows().forEach(function(r){if(r.a>0){var x={id:nid(),t:'move',from:'inbox',to:r.to,a:r.a,d:t,pl:cs};if(r.g!=null)x.g=r.g;D.recs.push(x)}});
  D.plans[cs]=1;store();render();toast('옮길 돈을 기록했어요');
}

/* ── 적기 ── */
var kind='out',cat=OUT[0][0],acSel=null,acTouched=false,acTo=null,splitMode='rule';
function defAc(){if(kind==='in')return M.inAc;var a=M.catAc[cat];return a&&acOn(a)?a:M.outAc}
function chips(id,sel,attr,exclude){$(id).innerHTML=acList().filter(function(a){return a.id!==exclude}).map(function(a){return '<button type="button" class="chip" data-'+attr+'="'+a.id+'" aria-pressed="'+(a.id===sel)+'">'+a.ic+' '+esc(acName(a.id))+'</button>'}).join('')}
function renderAdd(){
  var arr=kind==='in'?IN:OUT;if(kind!=='move'&&!arr.some(function(c){return c[0]===cat}))cat=arr[0][0];
  [].forEach.call($('kind').children,function(x){x.setAttribute('aria-pressed',x.dataset.k===kind)});
  $('catBox').hidden=kind==='move';
  if(kind!=='move'){$('catLbl').textContent=KID?(kind==='in'?'어디서 받았나요?':'어디에 썼나요?'):'분류';
    $('cats').innerHTML=arr.map(function(c){return '<button type="button" data-c="'+c[0]+'" aria-pressed="'+(c[0]===cat)+'"><i>'+c[1]+'</i>'+c[2]+'</button>'}).join('')}
  if(!acTouched||!acSel||!acOn(acSel))acSel=defAc();
  $('acBox2').hidden=kind!=='move';$('split').hidden=true;$('acBox').hidden=KID&&kind==='out';
  if(kind==='in'&&KID){
    $('acLbl').textContent='어느 통에 넣을까요?';
    $('acChips').innerHTML='<button type="button" class="chip" data-sm="rule" aria-pressed="'+(splitMode==='rule')+'">⚖️ 나눠 넣기</button>'+acList().map(function(a){return '<button type="button" class="chip" data-sm="'+a.id+'" aria-pressed="'+(splitMode===a.id)+'">'+a.ic+' '+a.name+'에 다</button>'}).join('');
    var a=amtVal();if(splitMode==='rule'&&a>0){var sp=splitOf(a);$('split').hidden=false;$('split').innerHTML=M.acs.map(function(x){return '<div class="row"><span>'+x.ic+' '+x.name+' ('+(D.split[x.id]||0)+'%)</span><b class="num">'+won(sp[x.id]||0)+'</b></div>'}).join('')}
  }else if(kind==='move'){
    $('acLbl').textContent='어느 통장에서';chips('acChips',acSel,'ac',null);
    if(!acTo||acTo===acSel||!acOn(acTo))acTo=acList().filter(function(x){return x.id!==acSel})[0].id;
    $('acLbl2').textContent='어느 통장으로';chips('acChips2',acTo,'to',acSel);
  }else{
    $('acLbl').textContent=KID?(kind==='in'?'어느 통에 넣을까요?':'어느 통에서 냈나요?'):(kind==='in'?'들어온 통장':'나간 통장');chips('acChips',acSel,'ac',null);
  }
  checkAdd();
}
function splitOf(a){var sp={},acc=0,ids=M.acs.map(function(x){return x.id});ids.forEach(function(k,i){if(i===0)return;sp[k]=Math.floor(a*(D.split[k]||0)/100/10)*10;acc+=sp[k]});sp[ids[0]]=a-acc;return sp}
function amtVal(){return num($('amt').value)}
function setAmt(n){$('amt').value=n?n.toLocaleString('ko-KR'):'';if(kind==='in'&&KID)renderAdd();else checkAdd()}
function checkAdd(){
  var a=amtVal(),m=$('addWarn'),b=bals();$('save').disabled=!(a>0);m.hidden=true;
  if(!(a>0))return;
  var msg='';
  if(kind==='out'||kind==='move'){if(a>b[acSel])msg=acName(acSel)+(KID?' 통':'')+'에 있는 돈('+won(b[acSel])+')보다 많아요.'+(KID?' 금액이 맞는지 한 번 더 봐 주세요.':' 빠진 기록이 있는지 확인해 보세요.')}
  if(!msg&&kind==='out'&&!KID){var s=spendable();if(a>s.sp&&s.sp>=0&&acSel!=='fixed')msg='더 쓸 수 있는 돈('+won(s.sp)+')보다 많아요. 적으면 목표나 정기 지출 몫이 모자라게 돼요.'}
  if(!msg&&a>(KID?1000000:3000000))msg='금액이 아주 커요. 0이 하나 더 들어가지 않았는지 봐 주세요.';
  if(msg){m.hidden=false;m.textContent=msg}
}
/* 적기의 날짜(3.1): 앱을 켜 둔 채 날이 바뀌면 오늘로 바꿈. 직접 고른 날짜(dayPick)는 그대로 두고, 금액·메모·분류는 건드리지 않음 */
var dayPick=false;
function dayTick(){var e=$('day'),t=today();if(cur==='chk'&&ckNow&&ckNow!==t&&$('sheet').hidden)renderChk();if(e.max!==t)e.max=t;if(!dayPick&&e.value!==t)e.value=t}
function saveRec(){
  var a=amtVal();if(!(a>0))return;var d=$('day').value||today(),r={id:nid(),t:kind,a:a,m:$('memo').value.trim(),d:d};
  if(kind==='move'){r.from=acSel;r.to=acTo;delete r.m;if($('memo').value.trim())r.m=$('memo').value.trim()}
  else{r.c=cat;if(kind==='in'&&KID&&splitMode==='rule')r.sp=splitOf(a);else r.ac=kind==='in'&&KID?splitMode:acSel}
  D.recs.push(r);store();
  $('amt').value='';$('memo').value='';dayPick=false;dayTick();acTouched=false;
  toast(kind==='in'?(KID?'받은 돈 '+won(a)+'을 적었어요 👍':'들어온 돈 '+won(a)+' 기록했어요'):kind==='out'?(KID?'쓴 돈 '+won(a)+'을 적었어요':'나간 돈 '+won(a)+' 기록했어요'):won(a)+' 옮긴 것을 기록했어요');
  go('home');
}

/* ── 살펴보기(청소년) ── */
var lkM=null;
function renderLook(){
  var cm=ym(today());if(!lkM||lkM>cm)lkM=cm;
  $('mTitle').textContent=(+lkM.slice(0,4))+'년 '+(+lkM.slice(5))+'월';$('mNext').disabled=lkM>=cm;
  var pm=addMonth(lkM,-1),inn=0,out=0,sv=0,cs={},ps={};
  D.recs.forEach(function(r){var m=ym(r.d);
    if(m===lkM){if(r.t==='in')inn+=r.a;else if(r.t==='out'){out+=r.a;cs[r.c]=(cs[r.c]||0)+r.a}sv+=gPart(r)}
    else if(m===pm&&r.t==='out')ps[r.c]=(ps[r.c]||0)+r.a});
  $('lkIn').textContent=won(inn);$('lkOut').textContent=won(out);$('lkSave').textContent=won(sv);
  var mx=Math.max.apply(null,[1].concat(Object.keys(cs).map(function(k){return cs[k]})));
  var rows=OUT.filter(function(c){return cs[c[0]]||ps[c[0]]}).sort(function(a,b){return (cs[b[0]]||0)-(cs[a[0]]||0)}).map(function(c){
    var v=cs[c[0]]||0,p=ps[c[0]]||0,df=v-p;
    return '<div class="cb"><i>'+c[1]+'</i><span>'+c[2]+'<small>('+(df>0?'+':df<0?'−':'±')+won(Math.abs(df))+')</small></span><b class="num">'+won(v)+'</b><div class="bar"><b style="width:'+Math.round(v/mx*100)+'%"></b></div></div>';
  });
  $('lkCats').innerHTML=rows.length?rows.join(''):'<div class="empty">이 달에 나간 돈 기록이 없어요.</div>';
  $('lkTrend').innerHTML=trendHtml(lkM);
  /* 분류별 들어온 돈: 나간 돈과 같은 모양, 막대는 들어온 돈 색 */
  var ci=monthStat(lkM).icats,pi=monthStat(pm).icats,mi=Math.max.apply(null,[1].concat(Object.keys(ci).map(function(k){return ci[k]})));
  var irows=IN.filter(function(c){return ci[c[0]]||pi[c[0]]}).sort(function(a,b){return (ci[b[0]]||0)-(ci[a[0]]||0)}).map(function(c){
    var v=ci[c[0]]||0,p=pi[c[0]]||0,df=v-p;
    return '<div class="cb"><i>'+c[1]+'</i><span>'+c[2]+'<small>('+(df>0?'+':df<0?'−':'±')+won(Math.abs(df))+')</small></span><b class="num">'+won(v)+'</b><div class="bar"><b class="bi" style="width:'+Math.round(v/mi*100)+'%"></b></div></div>';
  });
  $('lkInCats').innerHTML=irows.length?irows.join(''):'<div class="empty">이 달에 들어온 돈 기록이 없어요.</div>';
  var l=sorted(D.recs.filter(function(r){return ym(r.d)===lkM}));
  $('lkList').innerHTML=l.length?l.map(recLine).join(''):'<div class="empty">기록이 없어요.</div>';
}

/* ── 저금통·목표 ── */
function renderGoals(){
  var b=bals(),fs=freeSave(b),tg=tagged(),cm=ym(today());
  $('saveHead').innerHTML=(KID?petWin():'')+'<div class="row"><b>'+acDef('save').ic+' '+esc(acName('save'))+'</b><b class="num">'+won(b.save)+'</b></div><div class="row sub"><span>'+(KID?'저금통에 넣은 돈':'목표에 넣은 돈')+'</span><span class="num">'+won(tg)+'</span></div><div class="row sub"><span>아직 정하지 않은 돈</span><span class="num">'+won(fs)+'</span></div>'+(KID?'</div>':'');if(KID)petDraw();
  if(!D.goals.length){$('goals').innerHTML='<div class="card empty">'+(KID?'갖고 싶은 것이 있나요?<br>저금통을 만들고 조금씩 모아 보세요.':'사고 싶은 것, 모으고 싶은 돈이 있나요?<br>목표를 만들고 매달 조금씩 떼어 두세요.')+'</div>';return}
  if(KID){fitGoals(cm);return}
  $('goals').innerHTML=D.goals.map(function(g){
    var s=goalSaved(g.id),p=g.target?Math.max(0,Math.min(100,Math.round(s/g.target*100))):0,left=Math.max(0,g.target-s),sm=goalSaved(g.id,cm);
    var line=left?(KID?won(left)+' 더 모으면 돼요 ('+p+'%)':(g.monthly>0?'이번 달 '+won(Math.min(g.monthly,left+Math.max(0,sm)))+' 중 '+won(Math.max(0,sm))+' 모음 · 이대로면 약 '+Math.ceil(left/g.monthly)+'달 뒤 완성':won(left)+' 남았어요 ('+p+'%)')):'';
    return '<div class="card goal"><div class="hd"><i>'+g.emo+'</i><b>'+esc(g.name)+'</b><button class="x" type="button" data-gedit="'+g.id+'" aria-label="고치기">✎</button></div>'+
      '<div class="pbar"><i style="width:'+p+'%"></i></div><div class="row sub"><span>모은 돈 <b class="num" style="color:var(--ink)">'+won(s)+'</b></span><span>목표 <b class="num" style="color:var(--ink)">'+won(g.target)+'</b></span></div>'+
      (left?'<div class="note" style="margin-top:4px">'+line+'</div>':'<div class="done">🎉 다 모았어요!</div>')+
      '<div class="gbt"><button class="y" type="button" data-gin="'+g.id+'">'+(KID?'넣기':'모으기')+'</button><button type="button" data-gout="'+g.id+'">'+(KID?'꺼내기':'꺼내 쓰기')+'</button></div></div>';
  }).join('');
}

/* 2.6 어린이: 저금통 칸을 낮게(넣기·꺼내기 버튼을 오른쪽에). 화면에 들어가는 만큼만 보이고 나머지는 'n개 더 보기'로 펼침 */
function kidGoal(g){
  var s=goalSaved(g.id),p=g.target?Math.max(0,Math.min(100,Math.round(s/g.target*100))):0,left=Math.max(0,g.target-s);
  return '<div class="card goal kg"><div class="kgm"><div class="hd"><i>'+g.emo+'</i><b>'+esc(g.name)+'</b><button class="x" type="button" data-gedit="'+g.id+'" aria-label="고치기">✎</button></div>'+
    '<div class="pbar"><i style="width:'+p+'%"></i></div><div class="row sub"><span>모은 돈 <b class="num" style="color:var(--ink)">'+won(s)+'</b></span><span>목표 <b class="num" style="color:var(--ink)">'+won(g.target)+'</b></span></div>'+
    (left?'<div class="note" style="margin-top:2px">'+won(left)+' 더 모으면 돼요 ('+p+'%)</div>':'<div class="done">🎉 다 모았어요!</div>')+'</div>'+
    '<div class="gbt"><button class="y" type="button" data-gin="'+g.id+'">넣기</button><button type="button" data-gout="'+g.id+'">꺼내기</button></div></div>';
}
function fitGoals(){
  var n=D.goals.length,k=n;
  function draw(){$('goals').innerHTML=D.goals.slice(0,k).map(kidGoal).join('')+(k<n?'<button type="button" class="ghost kall" data-gall="1">저금통 '+(n-k)+'개 더 보기 ▾</button>':(goalsAll&&n>1?'<button type="button" class="ghost kall" data-gall="0">접기 ▴</button>':''))}
  draw();if(goalsAll)return;while(k>1&&overflows()){k--;draw()}
}

/* ── 설정 ── */
function renderSet(){
  if(KID){M.acs.forEach(function(a){$('sp_'+a.id).value=D.split[a.id]||0});return}
  $('alA').value=D.allow.a?D.allow.a.toLocaleString('ko-KR'):'';$('alD').value=D.allow.day||'';
  var b=bals();
  $('acSet').innerHTML=M.acs.map(function(a){var on=acOn(a.id);return '<div class="er"><span style="font-size:20px">'+a.ic+'</span><span class="t"><input class="inp" style="width:100%;text-align:left;margin:0" data-acname="'+a.id+'" maxlength="14" value="'+esc(acName(a.id))+'" aria-label="'+a.name+' 이름"><small class="sub">'+a.role+(on?' · '+won(b[a.id]):' · 꺼짐')+'</small></span>'+(a.opt?'<button class="chip" type="button" data-actog="'+a.id+'" aria-pressed="'+on+'">'+(on?'켜짐':'꺼짐')+'</button>':'')+'</div>'}).join('');
  var rows=D.allow.a>0?planRowsPreview():[];
  $('planSet').innerHTML=rows.length?rows.map(function(r){return '<div class="row" style="padding:3px 0"><span>→ '+esc(acName(r.to))+(r.g!=null?' ('+esc((goalById(r.g)||{}).name||'')+')':'')+'</span><b class="num">'+won(r.want)+'</b></div>'}).join(''):'<div class="sub">용돈 금액을 정하면 보여 드려요.</div>';
  $('fxList').innerHTML=D.fixed.length?D.fixed.map(function(f){return '<div class="er"><span class="t">'+esc(f.name)+'<small class="sub" style="display:block">매달 '+f.day+'일 · '+esc(acName(fixedAc()))+'에서</small></span><b class="num">'+won(f.a)+'</b><button class="x" type="button" data-fdel="'+f.id+'" aria-label="지우기">✕</button></div>'}).join(''):'<div class="sub">아직 없어요.</div>';
}
function planRowsPreview(){var fx=fixedAc()==='fixed'?D.fixed.reduce(function(s,f){return s+f.a},0):0,rows=[];if(fx)rows.push({to:'fixed',want:fx});var gs=0;D.goals.forEach(function(g){if(g.monthly>0&&g.target>goalSaved(g.id)){rows.push({to:'save',g:g.id,want:g.monthly});gs+=g.monthly}});rows.push({to:'spend',want:Math.max(0,D.allow.a-fx-gs)});return rows}

/* ── 어린이: 게임 (3.4 '숨 한 번', 3.5 '내려간다'·'식기 전에', 12-30 Brian이 고름) ── 게임은 student/games/, 여는 코드는 games/open.js. 용돈 기록(D)은 넘기지 않음 */
var GKEY=CFG.key?CFG.key+'-play':'ydn-kids-play-v1',game=null;
function openGame(){
  if(game)return;if(typeof window.YDNGAME!=='function'){toast('게임을 받지 못했어요. 인터넷에 연결하고 앱을 다시 열어 주세요');return}
  var box=document.createElement('div');box.id='game';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','게임');$('app').appendChild(box);$('main').inert=$('nav').inert=true;
  game=window.YDNGAME(box,{key:GKEY,exit:closeGame});
  /* 안드로이드의 뒤로 가기는 앱을 닫지 않고, 한 판 하던 중이면 고르는 화면으로, 고르는 화면이면 게임을 닫게 함. 아이폰은 화면 끝을 미는 동작이 게임 조작과 겹쳐 쓰지 않음 */
  if(/Android/i.test(navigator.userAgent))try{history.pushState({g:1},'')}catch(e){}
}
function closeGame(pop){if(!game)return;game.end();game=null;var b=$('game');if(b)b.remove();$('main').inert=$('nav').inert=false;if(pop!==true&&history.state&&history.state.g)try{history.back()}catch(e){}render()}

/* ── 어린이: 돈을 모으면 자라는 생물 (3.8, 12-30 Brian "돈을 모으면 생물이 커가는 장치", "잠깐 시들기, 넷다 넣습니다") ── 그림과 화면은 student/pet/, 셈과 저장은 여기
   D.pet(고르기 전에는 없음): k 지금 키우는 생물, s 무늬 씨앗(처음 고를 때 정함), t0 처음 고른 날,
     f['날짜'] 그날 저금으로 생긴 먹이. '' 아직 안 준 것, 생물 이름이면 그 생물이 먹은 것. 'start'는 처음 고를 때 하나 주는 것. ★ 생물이 자란 정도 = 그 생물이 먹은 수. 시들어도 바꿔도 줄지 않음
     wt 마지막으로 시든 때(wr 그때의 꺼낸 기록), rt 그 뒤 다시 저금한 때, ht 마지막으로 살아난 때 (밀리초)
   먹이(자라기): 저금통에 넣은 날, 저금통에 든 돈이 지난 일주일 가운데 가장 많았던 때보다 많으면 하나. 금액은 안 봄. 한 주(월~일)에 셋까지. 부모님 보태기만 들어온 날은 세지 않음
   시들기: 저금통에서 꺼내거나 돈이 든 저금통을 지우면. 목표를 다 모은 저금통이면 시들지 않음(12-30 Brian "네, 그렇게 합니다")
   살아나기: 시든 뒤 얼마라도 다시 넣으면 살리는 물이 생기고, 그것을 주면 바로. 자라는 것과 따로라서 뺐다 넣기를 되풀이해도 자라지 않음
   기록의 w: 목표를 다 모아 꺼낸 돈. 1이면 일주일 넘게 모은 것이라 '가장 많았던 때'에서도 빼 주어 다음 저금부터 바로 자람, 2는 일주일 안에 다 모은 것(작은 목표를 되풀이해 먹이를 얻지 못하게 빼 주지 않음) */
var PETNM={tree:'나무',jelly:'해파리',moth:'나방',deer:'사슴'},PETID=/^[a-z]{1,12}$/,pet=null,petNew=false,petPic={k:'',c:null},PETW=3;
function fixPet(p){
  if(!p||typeof p!=='object'||Array.isArray(p))return null;var o={},k,f=p.f&&typeof p.f==='object'?p.f:{},n=function(v){v=+v;return v>0&&v<1e14?Math.floor(v):0};
  for(k in p)o[k]=p[k];o.k=PETID.test(p.k)?p.k:'';o.s=n(p.s)%1e7||7;o.t0=/^\d{4}-\d\d-\d\d$/.test(p.t0)?p.t0:'';o.f={};
  for(k in f)if((k==='start'||/^\d{4}-\d\d-\d\d$/.test(k))&&(f[k]===''||PETID.test(f[k])))o.f[k]=f[k];
  o.wt=n(p.wt);o.rt=n(p.rt);o.ht=n(p.ht);o.wr=+p.wr||0;return o.k||Object.keys(o.f).length?o:null;
}
/* 두 기록(되살린 파일, 처음 합치는 기기)을 하나로: 먹은 것은 모두 남기고, 지금 키우는 생물과 무늬는 앞의 것 */
function mergePet(a,b){
  a=fixPet(a);b=fixPet(b);if(!a||!b)return a||b;var k;for(k in b.f)if(!a.f[k])a.f[k]=b.f[k];
  if(!a.k)a.k=b.k;if(b.t0&&(!a.t0||b.t0<a.t0))a.t0=b.t0;if(b.wt>a.wt){a.wt=b.wt;a.wr=b.wr}a.rt=Math.max(a.rt,b.rt);a.ht=Math.max(a.ht,b.ht);return a;
}
function petSick(){var p=D.pet;return !!(p&&p.k&&p.wt>p.ht&&D.recs.some(function(r){return r.id===p.wr}))}
function petCount(){var o={},f=D.pet?D.pet.f:{},n=0,k;for(k in f)if(f[k])o[f[k]]=(o[f[k]]||0)+1;else n++;return{all:o,food:n}}
/* 이 저금통이 목표를 다 모은 것인지: 0 아님, 1 일주일 넘게 모음, 2 일주일 안에 모음. 다 모은 뒤 나눠서 꺼내는 동안에도 다 모은 것으로 봄 */
function petWon(g){
  var run=0,ok=false,first='';D.recs.forEach(function(r){if(r.g!==g.id)return;var p=gPart(r);if(!p)return;if(p>0&&run<=0)first=r.d;run+=p;if(p>0)ok=run>=g.target});
  if(run>=g.target)ok=true;return !(run>0&&ok)?0:daysBetween(first,today())>=7?1:2;
}
/* 오늘 새로 모았는지 */
function petGrew(){
  var t=today(),w=dayAdd(t,-6),T=0,top=null,day='',dep=false,rs=D.recs.map(function(r,i){return[r.d>t?t:r.d,i,r]}).filter(function(x){return gPart(x[2])}).sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]});
  rs.forEach(function(x){var r=x[2],p=gPart(r);if(top===null&&x[0]>=w)top=T;if(r.w===1&&top!==null)top=Math.max(0,top+p);T+=p;if(top!==null&&x[0]<t)top=Math.max(top,T);if(x[0]===t&&p>0&&r.t!=='in')dep=true});
  if(top===null)top=T;return{dep:dep,ok:dep&&T>top};
}
function petWeek(t){var k=(new Date(t+'T00:00:00').getDay()+6)%7,a=dayAdd(t,-k),b=dayAdd(a,6),n=0,d;for(d in D.pet.f)if(d>=a&&d<=b&&d!==t)n++;return n}
function petTick(){
  petNew=false;if(!KID||!D||!D.pet||!D.pet.k)return;var t=today(),f=D.pet.f,ok=petGrew().ok;
  if(f[t]===undefined){if(ok&&petWeek(t)<PETW){f[t]='';petNew=true}}else if(f[t]===''&&!ok)delete f[t];
}
/* 저금통에 넣거나 꺼낸 바로 뒤(store 전)에 부름. 마지막 기록이 그 기록임 */
function petMoved(isIn,won){
  var p=D.pet,r=D.recs[D.recs.length-1],s=petSick(),t=now().getTime();if(!KID)return'';
  if(!isIn){if(won)r.w=won;if(!p||!p.k)return'';if(won)return s?'':'won';p.wt=Math.max(t,p.wt+1,p.ht+1);p.wr=r.id;return'sick'}
  if(s&&p.rt<=p.wt){p.rt=Math.max(t,p.wt+1);return'heal'}return'';
}
function petSay(m){if(!KID||!D.pet||!D.pet.k)return'';var n=PETNM[D.pet.k]||'생물';return m==='sick'?'. '+n+jo(n,'이','가')+' 시들었어요':m==='heal'?'. 살리는 물이 생겼어요!':petNew?'. '+petFood()+jo(petFood(),'이','가')+' 하나 생겼어요!':''}
function petFood(){return window.YDNPET&&YDNPET.has(D.pet.k)?YDNPET.foodOf(D.pet.k,petCount().all[D.pet.k]||0):'먹이'}
function petWarn(g){if(!KID||!D.pet||!D.pet.k||!(goalSaved(g.id)>0))return'';var n=PETNM[D.pet.k]||'생물';return petWon(g)?' 목표를 다 모아서 꺼내도 '+n+jo(n,'은','는')+' 시들지 않아요.':petSick()?'':' <b class="ptn">꺼내면 '+n+jo(n,'이','가')+' 잠깐 시들어요.</b> 다시 저금하면 살아나요.'}
function petGet(){
  var p=D.pet||{},c=petCount(),d=now(),t=today(),s=petSick(),w='',g;
  if(p.k){if(s)w='저금통에서 돈을 꺼내서 시들었어요. 얼마라도 다시 넣으면 살리는 물이 생겨요.';
    else if(p.f[t])w='오늘 먹이는 줬어요. 다음에 저금통에 새로 넣는 날 또 생겨요.';
    else if(petWeek(t)>=PETW)w='이번 주 먹이 '+PETW+'개를 다 받았어요. 월요일부터 다시 생겨요.';
    else{g=petGrew();w=g.dep&&!g.ok?'뺐다가 다시 넣은 돈은 먹이가 되지 않아요. 새로 더 모으면 생겨요.':'저금통에 돈을 넣으면 그날 먹이가 하나 생겨요.'}}
  return{k:p.k||'',s:p.s||7,n:c.all[p.k]||0,all:c.all,food:c.food,wilt:s,heal:s&&p.rt>p.wt,why:w,mo:d.getMonth()+(d.getDate()-1)/31};
}
var petB={get:petGet,exit:function(){closePet()},
  feed:function(){var f=D.pet&&D.pet.f,k=f&&!petSick()&&Object.keys(f).filter(function(x){return f[x]===''}).sort(function(a,b){return a==='start'?-1:b==='start'?1:a<b?-1:1})[0];if(!k)return false;f[k]=D.pet.k;store();return true},
  heal:function(){var p=D.pet;if(!petSick()||!(p.rt>p.wt))return false;p.ht=Math.max(now().getTime(),p.rt);store();return true},
  pick:function(id){if(!D.pet)D.pet={k:id,s:1+Math.floor(Math.random()*999999),t0:today(),f:{start:''},wt:0,rt:0,ht:0,wr:0};else D.pet.k=id;store()}};
function openPet(){
  if(pet||game)return;if(!window.YDNPET){toast('생물을 받지 못했어요. 인터넷에 연결하고 앱을 다시 열어 주세요');return}
  var box=document.createElement('div');box.id='pet';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','키우는 생물');$('app').appendChild(box);$('main').inert=$('nav').inert=true;
  pet=window.YDNPET.open(box,petB);if(/Android/i.test(navigator.userAgent))try{history.pushState({p:1},'')}catch(e){}
}
function closePet(pop){if(!pet)return;pet.end();pet=null;var b=$('pet');if(b)b.remove();$('main').inert=$('nav').inert=false;if(pop!==true&&history.state&&history.state.p)try{history.back()}catch(e){}render();b=$('ptOpen');if(b&&b.focus)b.focus({preventScroll:true})}
/* 저금통 탭의 작은 창 */
function petWin(){
  var g=petGet(),n=PETNM[g.k]||'생물',b=g.heal?'💧':g.wilt?'':g.food||'';
  return '<button type="button" class="ptw'+(g.wilt?' w':'')+'" id="ptOpen" aria-label="'+(g.k?n+' 보러 가기'+(g.heal?', 살리는 물이 있어요':g.wilt?', 시들었어요':g.food?', 먹이 '+g.food+'개':''):'생물 키우기')+'">'+(g.k?'<canvas id="ptC" width="198" height="198" aria-hidden="true"></canvas>':'<i>🌱</i><small>키우기</small>')+(b?'<b>'+b+'</b>':'')+'</button><div class="ptx">';
}
/* 창 그림은 탭이 열린 뒤에 그리고, 달라진 것이 없으면 그려 둔 것을 씀 */
function petDraw(){
  var c=$('ptC'),g=petGet();if(!c||!window.YDNPET||!YDNPET.has(g.k))return;var k=[g.k,g.n,g.wilt,g.s,g.mo.toFixed(1)].join();
  function put(){var x=$('ptC');if(x&&petPic.k===k)x.getContext('2d').drawImage(petPic.c,0,0)}
  if(petPic.k===k){put();return}
  setTimeout(function(){try{var m=document.createElement('canvas');m.width=m.height=198;YDNPET.thumb(m,g.k,g.n,g);petPic={k:k,c:m};put()}catch(e){}},30);
}

/* ── 어린이: 부모님 보상(보태기·쿠폰) (3.0, 12-30 Brian. 3.2에서 모으기 쿠폰을 더함) ──
   D.par 안에만 둠: pin 부모님 번호(그대로 적지 않고 바꿔서 둠), on·rate·cap 보태기 켬·비율(%)·한 달 한도(원),
   lvl 이미 셈한 저금통 금액, log 준 것·넘어간 것, cps 쿠폰(open 약속 중 → asked 확인 기다림 → ready 받음 → used 씀. k:'s'는 모으기 쿠폰, a는 그때 정한 금액),
   sv 모으기 쿠폰: a원 모을 때마다 r 쿠폰 1장, 한 달에 m장까지. sv.lvl 쿠폰으로 이미 셈한 저금통 금액
   보탤 돈과 모으기 쿠폰은 '지금 저금통에 넣어 둔 돈 전체 − lvl'로만 셈하므로, 뺐다가 다시 넣어도 lvl을 넘기 전에는 늘지 않음. 부모님이 '줬어요'를 누르기 전에는 잔액·통계에 넣지 않음 */
function blankPar(){return{pin:null,on:false,rate:0,cap:0,lvl:0,log:[],cps:[],sv:{on:false,a:0,m:0,r:'',lvl:0},bad:{n:0,t:0}}}
function fixPar(p){
  var b=blankPar(),n=function(v,mx){v=Math.floor(+v);return v>0?Math.min(v,mx):0},dt=function(d){return /^\d{4}-\d\d-\d\d$/.test(d)?d:''};if(!p||typeof p!=='object')return b;
  if(p.pin&&typeof p.pin.h==='string'&&typeof p.pin.s==='string')b.pin={h:p.pin.h,s:p.pin.s};
  if(typeof p.kp==='string'&&/^[\w-]{22}$/.test(p.kp)){b.kp=p.kp;b.pin=null} // 부모님 휴대폰과 나눈 열쇠. 있으면 번호가 없고, 기록 파일로 되살려도 남음
  b.rate=n(p.rate,100);b.cap=n(p.cap,1e6);b.on=!!p.on&&b.rate>0&&b.cap>0;b.lvl=n(p.lvl,1e12);
  if(Array.isArray(p.log))b.log=p.log.filter(function(x){return x&&dt(x.d)&&/^[msp]$/.test(x.k)}).map(function(x){return{u:String(x.u),k:x.k,a:n(x.a,1e6),b:n(x.b,1e12),d:x.d}});
  if(Array.isArray(p.cps))b.cps=p.cps.filter(function(x){return x&&CPS[x.s]!=null&&x.r}).map(function(x){var o={u:String(x.u),p:String(x.p||'').slice(0,60),r:String(x.r).slice(0,60),s:x.s,d:dt(x.d),e:dt(x.e)};if(x.k==='s'){o.k='s';o.a=n(x.a,1e9);if(o.s==='open')o.s='asked'}return o});
  if(p.sv){b.sv={on:false,a:n(p.sv.a,1e9),m:n(p.sv.m,99),r:String(p.sv.r||'').slice(0,60),lvl:n(p.sv.lvl,1e12)};b.sv.on=!!p.sv.on&&b.sv.a>0&&b.sv.m>0&&!!b.sv.r}
  if(p.bad)b.bad={n:n(p.bad.n,99),t:n(p.bad.t,1e15)};
  return b;
}
var CPS={open:0,asked:1,ready:2,used:3};
/* 기록 파일을 되살릴 때: 이미 셈한 것·쓴 쿠폰이 되돌아오지 않게 둘을 합침. 이 휴대폰에 부모님 번호가 있으면 번호와 보태기 설정은 이 휴대폰 것 */
function mergePar(c,f){
  c=fixPar(c);f=fixPar(f);if(c.kp)f.kp=c.kp;if(f.kp)f.pin=null;if(c.pin||c.kp){if(!f.kp)f.pin=c.pin;f.on=c.on;f.rate=c.rate;f.cap=c.cap;f.bad=c.bad;var l=f.sv.lvl;f.sv=c.sv;c.sv={lvl:l}}
  f.sv.lvl=Math.max(c.sv.lvl,f.sv.lvl);
  f.lvl=Math.max(c.lvl,f.lvl);
  c.log.forEach(function(x){if(!f.log.some(function(y){return y.u===x.u}))f.log.push(x)});
  c.cps.forEach(function(x){var y=f.cps.filter(function(z){return z.u===x.u})[0];if(!y)f.cps.push(x);else if(CPS[x.s]>CPS[y.s]){y.s=x.s;y.e=x.e}});
  return f;
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function plog(k,a,b){D.par.log.push({u:uid(),k:k,a:a||0,b:b||0,d:today()})}
function pinHash(s,salt){var h=2166136261,i,k;s=salt+'|'+s;for(k=0;k<300;k++)for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
/* 보태기 셈. base 새로 넣은 돈, full 비율대로, room 이번 달 남은 한도, a 줄 돈. 10원 아래는 버림 */
function matchPaid(mo){return D.par.log.reduce(function(s,x){return s+(x.k==='m'&&ym(x.d)===mo?x.a:0)},0)}
function matchNow(){
  var p=D.par,base=Math.max(0,tagged()-p.lvl),full=Math.floor(base*p.rate/1000)*10,room=Math.max(0,p.cap-matchPaid(ym(today())));
  return{base:base,full:full,room:room,a:p.on?Math.min(full,room):0,debt:Math.max(0,p.lvl-tagged())};
}
/* 한 달 한도를 다 채운 뒤에 넣은 돈은 셈하지 않음(다음 달로 넘기지 않음) */
function matchTick(){if(KID&&D&&D.par&&D.par.on&&matchNow().room<=0)D.par.lvl=Math.max(D.par.lvl,tagged())}
/* 모으기 쿠폰 셈. got 새로 모은 돈, left 이번 달에 더 받을 수 있는 장수. 정한 금액이 될 때마다 확인을 기다리는 쿠폰을 만들고, 한 달 장수를 채운 뒤에 모은 돈은 세지 않음 */
var svNew=0;
function saveNow(){var v=D.par.sv,mo=ym(today()),n=D.par.cps.filter(function(c){return c.k==='s'&&ym(c.d)===mo}).length,t=tagged();return{got:Math.max(0,t-v.lvl),n:n,left:Math.max(0,v.m-n),debt:Math.max(0,v.lvl-t)}}
function saveTick(){
  svNew=0;if(!KID||!D||!D.par||!D.par.sv.on)return;var v=D.par.sv,x=saveNow(),i,k=Math.min(x.left,Math.floor(x.got/v.a));
  for(i=0;i<k;i++){D.par.cps.push({u:uid(),p:'저금통에 '+won(v.a)+' 모으기',r:v.r,s:'asked',d:today(),e:'',k:'s',a:v.a});v.lvl+=v.a}
  svNew=k;if(x.left-k<=0)v.lvl=Math.max(v.lvl,tagged());
}
function matchGoal(){
  var i,r,g;for(i=D.recs.length-1;i>=0;i--){r=D.recs[i];if(gPart(r)>0&&(g=goalById(r.g))&&goalSaved(g.id)>0)return g}
  return D.goals.filter(function(x){return goalSaved(x.id)>0}).sort(function(a,b){return goalSaved(b.id)-goalSaved(a.id)})[0]||null;
}
function matchPay(){
  var x=matchNow();if(!(x.a>0))return 0;var g=matchGoal(),r={id:nid(),t:'in',a:x.a,c:'match',m:'',d:today(),ac:'save'};if(g)r.g=g.id;
  D.recs.push(r);plog('m',x.a,x.base);D.par.lvl=Math.max(D.par.lvl,tagged())+(g?0:x.a);if(D.par.sv.lvl||D.par.sv.on)D.par.sv.lvl+=x.a;/* 부모님이 보태 준 돈은 쿠폰에 세지 않음 */store();return x.a;
}
function matchSkip(){var x=matchNow();plog('s',x.a,x.base);D.par.lvl=Math.max(D.par.lvl,tagged());store()}
function waits(){return (matchNow().a>0?1:0)+(ckWait().length?1:0)+D.par.cps.filter(function(c){return c.s==='asked'}).length}
function rewardBadges(){
  if(!KID)return;var n=waits(),r=D.par.cps.filter(function(c){return c.s==='ready'}).length;
  $('rwKid').innerHTML='🎁 보상'+(r?'<b>'+r+'</b>':'');$('rwPar').innerHTML='🎁 보상 정하기'+(n?'<b>'+n+'</b>':'');
}

/* 아이가 보는 보상 창: 확인은 부모님만. 여기서는 '지켰어요'라고 알리기만 함 */
function kidReward(){
  var p=D.par,x=matchNow(),h='<div class="khr"><h3>🎁 부모님 보상</h3><button class="x" type="button" id="kwC" aria-label="닫기">✕</button></div>';
  h+='<div class="rwb"><b>🤝 저금통에 넣으면 보태 주세요</b>'+(p.on?'<p class="note">저금통에 새로 넣은 돈의 '+p.rate+'%를 부모님이 보태 주세요. 한 달에 '+won(p.cap)+'까지예요.</p>'+
      (x.a>0?'<div class="row"><span>기다리는 돈</span><b class="num plus">'+won(x.a)+'</b></div><p class="note">부모님이 진짜로 주시고 확인하면 저금통에 들어와요.</p>':x.debt>0?'<p class="note">저금통에서 꺼낸 '+won(x.debt)+'을 다시 채운 다음부터 셈해요. 목표한 것을 사려고 꺼냈다면 부모님께 말씀드려요.</p>':'')+
      '<div class="row sub"><span>이번 달에 받은 돈</span><span class="num">'+won(matchPaid(ym(today())))+' / '+won(p.cap)+'</span></div>'
     :'<p class="note">아직 꺼져 있어요. 부모님이 부모님 탭의 보상 정하기에서 켤 수 있어요.</p>')+'</div>';
  var l=p.cps.filter(function(c){return c.s!=='used'}).sort(function(a,b){return CPS[b.s]-CPS[a.s]}),u=p.cps.length-l.length;
  h+='<div class="rwb"><b>🎟️ 함께하기 쿠폰</b>'+(p.sv.on?saveKidHtml():'')+(l.length?l.map(function(c){
      return '<div class="cp '+c.s+'"><span class="t"><b>'+esc(c.r)+'</b><small>'+(c.k==='s'?esc(c.p):c.p?'약속: '+esc(c.p):'')+'</small></span>'+
        (c.s==='open'?'<button class="chip" type="button" data-ask="'+esc(c.u)+'">지켰어요</button>':'<em>'+(c.s==='asked'?'확인 기다려요':'쓸 수 있어요!')+'</em>')+'</div>'}).join('')
     :p.sv.on?'':'<p class="note">아직 쿠폰이 없어요. 부모님이 정해 주시면 여기에 보여요.</p>')+
     (u?'<p class="note">지금까지 '+u+'장을 함께 썼어요.</p>':'')+'</div>';
  sheet(h);$('kwC').onclick=closeSheet;
  $('sbox').onclick=function(e){var b=e.target.closest('[data-ask]');if(!b)return;var c=cpBy(b.dataset.ask);if(c&&c.s==='open'){c.s='asked';store();rewardBadges();kidReward();toast('부모님께 알렸어요. 확인해 달라고 말씀드려요')}};
}
function saveKidHtml(){
  var v=D.par.sv,x=saveNow();
  return '<div class="svk"><div class="row"><span>'+won(v.a)+' 모을 때마다 <b>'+esc(v.r)+'</b></span></div>'+(x.left>0?'<div class="pbar"><i style="width:'+Math.min(100,Math.floor(x.got/v.a*100))+'%"></i></div><div class="row sub"><span>'+(x.debt>0?'꺼낸 '+won(x.debt)+'을 다시 채운 다음부터 세요':won(x.got)+' / '+won(v.a))+'</span><span>이번 달 '+x.n+' / '+v.m+'장</span></div>':'<div class="row sub"><span>이번 달 쿠폰 '+v.m+'장을 다 받았어요. 다음 달부터 다시 세요.</span></div>')+'</div>';
}
function cpBy(u){return D.par.cps.filter(function(c){return c.u===u})[0]}

/* 부모님 창: 네 자리 번호를 넣어야 열리고, 닫거나 앱을 벗어나면 다시 잠김 */
var pOpen=false,WIPE=null;
function parentReward(){pOpen=false;if(askOn())return;if(!D.par.pin)pinNew();else pinAsk('부모님 번호를 눌러 주세요',parentHome)}
function pinField(id,ph){return '<input class="inp pin" id="'+id+'" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="'+ph+'" aria-label="'+ph+'">'}
function pinNew(ok){
  sheet('<h3>부모님 번호 정하기</h3><p class="note">부모님만 아는 숫자 네 자리를 정해 주세요. 보태 준 돈과 쿠폰, 매일 체크를 확인할 때 써요.<br>은행이나 휴대폰 잠금에 쓰는 번호는 쓰지 마세요.</p>'+pinField('pA','숫자 네 자리')+pinField('pB','한 번 더')+
    '<p class="warn" id="pW" hidden></p><div class="rowb"><button class="ghost" type="button" id="pC">그만두기</button><button class="go" type="button" id="pS">정하기</button></div>');
  $('pC').onclick=closeSheet;
  $('pS').onclick=function(){var a=$('pA').value,b=$('pB').value,m='';
    if(!/^\d{4}$/.test(a))m='숫자 네 자리로 정해 주세요.';else if(/^(\d)\1{3}$/.test(a)||a==='1234')m='맞히기 쉬운 번호예요. 다른 번호로 정해 주세요.';else if(a!==b)m='두 번호가 달라요. 다시 넣어 주세요.';
    if(m){$('pW').textContent=m;$('pW').hidden=false;return}
    var s=uid();D.par.pin={h:pinHash(a,s),s:s};D.par.bad={n:0,t:0};store();pOpen=true;(ok||parentHome)()};
}
function pinAsk(msg,ok){
  sheet('<h3>'+msg+'</h3>'+pinField('pA','숫자 네 자리')+'<p class="warn" id="pW" hidden></p><div class="rowb"><button class="ghost" type="button" id="pC">그만두기</button><button class="go" type="button" id="pS">열기</button></div><button class="kmore pf" type="button" id="pF">번호를 잊었어요</button>');
  function warn(m){$('pW').textContent=m;$('pW').hidden=false}
  function wait(){var b=D.par.bad,s=Math.ceil((b.t-now().getTime())/1000);return b.n>=5&&s>0&&s<=60?s:0}
  if(wait())warn('여러 번 틀려서 '+wait()+'초 뒤에 다시 할 수 있어요.');
  $('pC').onclick=closeSheet;
  $('pS').onclick=function(){var p=D.par,v=$('pA').value;if(!p.pin){closeSheet();return}if(wait()){warn('여러 번 틀려서 '+wait()+'초 뒤에 다시 할 수 있어요.');return}
    if(!/^\d{4}$/.test(v)){warn('숫자 네 자리를 넣어 주세요.');return}
    if(p.bad.n>=5)p.bad.n=0;
    if(pinHash(v,p.pin.s)!==p.pin.h){p.bad.n++;p.bad.t=now().getTime()+60000;store();$('pA').value='';warn(p.bad.n>=5?'다섯 번 틀렸어요. 60초 뒤에 다시 해 주세요.':'번호가 달라요.');return}
    p.bad={n:0,t:0};store();pOpen=true;ok()};
  $('pA').onkeydown=function(e){if(e.key==='Enter')$('pS').click()};
  $('pF').onclick=function(){pinReset(ok===ckParent?ok:null)};
}
function pinReset(ok){confirmSheet('번호를 새로 정할까요?<br><small class="sub">보태기와 모으기 쿠폰이 꺼지고, 아직 안 쓴 쿠폰이 지워져요. 용돈 기록과 저금통은 그대로예요. 번호를 새로 정한 날은 지난 일에 남아요.</small>','새로 정하기',function(){
    var p=D.par;p.pin=null;p.on=false;p.rate=0;p.cap=0;p.sv.on=false;p.sv.lvl=Math.max(p.sv.lvl,tagged());p.cps=p.cps.filter(function(c){return c.s==='used'});p.lvl=Math.max(p.lvl,tagged());p.bad={n:0,t:0};plog('p');store();render();pinNew(ok)})}
function pAsk(msg,btn,fn,to){to=to||parentHome;sheet('<h3>'+msg+'</h3><div class="rowb"><button class="ghost" type="button" id="cN">아니요</button><button class="go" type="button" id="cY">'+btn+'</button></div>');$('cN').onclick=to;$('cY').onclick=function(){fn();to()}}
function parentHome(){
  if(!pOpen){closeSheet();return}
  var p=D.par,x=matchNow(),g,h='<div class="khr"><h3>부모님 보상 정하기</h3><button class="x" type="button" id="kwC" aria-label="닫기">✕</button></div>',w='';
  if(x.a>0){g=matchGoal();w+='<div class="cp asked"><span class="t"><b>보태 줄 돈 '+won(x.a)+'</b><small>저금통에 '+won(x.base)+'을 새로 넣었어요 ('+p.rate+'%'+(x.full>x.a?', 한도까지만':'')+'). 저금통에 적힌 돈은 모두 '+won(tagged())+'이에요. 실제 돈과 맞는지 보고 직접 주세요.'+(g?' '+esc(g.name)+' 저금통에 적혀요.':'')+'</small></span><span class="cb2"><button class="chip y" type="button" data-p="pay">줬어요</button><button class="chip" type="button" data-p="skip">안 줘요</button></span></div>'}
  var cw=ckWait();if(cw.length)w+='<div class="cp asked"><span class="t"><b>매일 체크 '+cw.length+'칸</b><small>'+dayS(cw[0].slice(0,10))+(cw[0].slice(0,10)!==cw[cw.length-1].slice(0,10)?'부터 '+dayS(cw[cw.length-1].slice(0,10))+'까지':'')+' 체크한 것이 허락을 기다려요.</small></span><button class="chip y" type="button" data-p="ck">보기</button></div>';
  p.cps.filter(function(c){return c.s==='asked'}).forEach(function(c){var sv=c.k==='s';w+='<div class="cp asked"><span class="t"><b>'+(sv?won(c.a)+'을 모았어요':'약속을 지켰대요')+'</b><small>'+(sv?'쿠폰: '+esc(c.r)+'. 저금통에 적힌 돈은 모두 '+won(tagged())+'이에요. 실제 돈과 맞는지 봐 주세요.':esc(c.p||'약속 없음')+' → '+esc(c.r))+'</small></span><span class="cb2"><button class="chip y" type="button" data-p="yes" data-u="'+esc(c.u)+'">확인했어요</button><button class="chip" type="button" data-p="no" data-u="'+esc(c.u)+'">'+(sv?'취소':'아직이에요')+'</button></span></div>'});
  g=Math.max(p.on?x.debt:0,p.sv.on?saveNow().debt:0);
  if(g>0)w+='<div class="cp"><span class="t"><b>꺼낸 돈 '+won(g)+'</b><small>이만큼 다시 채울 때까지는 '+(p.on&&p.sv.on?'보태기와 쿠폰을':p.on?'보태기를':'쿠폰을')+' 세지 않아요. 목표한 것을 사려고 꺼냈다면 새로 시작해 주세요.</small></span><button class="chip" type="button" data-p="fresh">새로 시작</button></div>';
  h+='<div class="rwb"><b>확인할 것</b>'+(w||'<p class="note">지금은 없어요.</p>')+'</div>';
  h+='<div class="rwb"><div class="khr"><b>✅ 매일 체크</b><button class="chip" type="button" data-p="ck">'+(ckLive().length?'열기':'약속 정하기')+'</button></div><p class="note">'+(ckLive().length?'약속 '+ckLive().length+'가지. 이번 달 상금 − 벌금은 '+won(ckSum(ym(today())).p-ckSum(ym(today())).f)+', 줄 돈은 '+won(Math.max(0,ckDue()))+'이에요.':'매일 할 일과 상금·벌금을 정하면 아이가 매일 체크해요.')+'</p></div>';
  h+='<div class="rwb"><div class="khr"><b>🤝 저금통에 보태기</b><button class="chip" type="button" data-p="set">'+(p.on?'고치기':'정하고 켜기')+'</button></div><p class="note">'+(p.on?'새로 넣은 돈의 '+p.rate+'%, 한 달에 '+won(p.cap)+'까지. 이번 달에 '+won(matchPaid(ym(today())))+'을 줬어요.':'꺼져 있어요. 비율과 한 달 한도를 정하면 켜져요.')+'</p></div>';
  var l=p.cps.filter(function(c){return c.s==='open'||c.s==='ready'});
  h+='<div class="rwb"><div class="khr"><b>🎟️ 돈을 모으면 쿠폰</b><button class="chip" type="button" data-p="sv">'+(p.sv.on?'고치기':'정하고 켜기')+'</button></div><p class="note">'+(p.sv.on?'저금통에 '+won(p.sv.a)+' 모을 때마다 "'+esc(p.sv.r)+'" 1장, 한 달에 '+p.sv.m+'장까지. 지금 '+won(saveNow().got)+' 모았고 이번 달에 '+saveNow().n+'장 나갔어요.':'꺼져 있어요. 금액과 쿠폰을 정하면 켜져요.')+'</p></div>';
  h+='<div class="rwb"><div class="khr"><b>🎟️ 약속을 지키면 쿠폰</b><button class="chip" type="button" data-p="new">+ 만들기</button></div>'+l.map(function(c){return '<div class="cp '+c.s+'"><span class="t"><b>'+esc(c.r)+'</b><small>'+(c.s==='ready'?'아이가 받았어요. 함께한 뒤 눌러 주세요.':'약속: '+esc(c.p||'없음'))+'</small></span>'+(c.s==='ready'?'<button class="chip y" type="button" data-p="used" data-u="'+esc(c.u)+'">함께했어요</button>':'')+'<button class="x" type="button" data-p="del" data-u="'+esc(c.u)+'" aria-label="쿠폰 지우기">✕</button></div>'}).join('')+(l.length?'':'<p class="note">약속과 함께할 일을 정해 주세요. 돈은 움직이지 않아요.</p>')+'</div>';
  if(SRC)h+='<div class="rwb"><div class="khr"><b>📷 QR로 허락하기</b><button class="chip" type="button" data-p="kk">'+(p.kp?'보기':'시작하기')+'</button></div><p class="note">'+(p.kp?'부모님 휴대폰으로 허락해요. 다른 부모님 휴대폰도 더할 수 있어요.':'번호 대신 부모님 휴대폰으로 허락해요.')+'</p></div>';
  h+='<div class="rowb"><button class="ghost" type="button" data-p="log">지난 일 보기</button>'+(p.kp?'':'<button class="ghost" type="button" data-p="pin">번호 바꾸기</button>')+'</div>';
  sheet(h);$('sbox').scrollTop=0;$('kwC').onclick=closeSheet;
  $('sbox').onclick=function(e){var b=e.target.closest('[data-p]');if(!b||!pOpen)return;var k=b.dataset.p,c=b.dataset.u?cpBy(b.dataset.u):null,a;
    if(k==='pay'){a=matchNow().a;pAsk(won(a)+'을 실제로 주셨나요?<br><small class="sub">네를 누르면 받은 돈으로 적고 저금통에 넣어요.</small>','네, 줬어요',function(){a=matchPay();render();toast(won(a)+'을 저금통에 넣었어요')})}
    else if(k==='skip')pAsk('이번에는 보태지 않을까요?<br><small class="sub">새로 넣은 '+won(matchNow().base)+'은 셈한 것으로 하고, 다음에 넣는 돈부터 다시 셈해요.</small>','네, 넘어가요',function(){matchSkip();render()});
    else if(k==='fresh')pAsk('다음에 넣는 돈부터 다시 셈할까요?','네',function(){D.par.lvl=D.par.sv.lvl=tagged();store();render()});
    else if(k==='yes'&&c&&c.s==='asked'){c.s='ready';c.e=today();store();render();parentHome()}
    else if(k==='no'&&c&&c.s==='asked'){if(c.k==='s')pAsk('이 쿠폰을 취소할까요?<br><small class="sub">'+won(c.a)+'은 센 것으로 하고, 다음에 모으는 돈부터 다시 세요.</small>','취소하기',function(){D.par.cps=D.par.cps.filter(function(z){return z!==c});store();render()});else{c.s='open';store();render();parentHome()}}
    else if(k==='used'&&c&&c.s==='ready')pAsk('"'+esc(c.r)+'" 쿠폰을 함께 썼나요?','네, 함께했어요',function(){c.s='used';c.e=today();store();render()});
    else if(k==='del'&&c)pAsk('"'+esc(c.r)+'" 쿠폰을 지울까요?','지우기',function(){D.par.cps=D.par.cps.filter(function(z){return z!==c});store();render()});
    else if(k==='ck')ckParent();
    else if(k==='kk')lkLoad(function(l){if(pOpen)l.view()});
    else if(k==='new')cpSheet();
    else if(k==='sv')saveSheet();
    else if(k==='set')matchSheet();
    else if(k==='pin'){pinNew();$('pC').onclick=parentHome}
    else if(k==='log')logSheet();
  };
}
function matchSheet(){
  var p=D.par;
  sheet('<h3>🤝 저금통에 보태기</h3><p class="note">아이가 저금통에 새로 넣은 돈에 부모님이 얼마를 보태 줄지 정해요. 앱이 돈을 보내지는 않아요. 직접 주신 뒤 확인을 눌러 주세요.</p><div class="f2"><div><span class="lbl">비율 (%)</span><input class="inp" id="mR" inputmode="numeric" maxlength="3" placeholder="예: 20" value="'+(p.rate||'')+'"></div><div><span class="lbl">한 달 한도 (원)</span><input class="inp" id="mL" inputmode="numeric" placeholder="예: 2,000" value="'+(p.cap?p.cap.toLocaleString('ko-KR'):'')+'"></div></div><p class="note" id="mX"></p>'+
    '<div class="rowb"><button class="ghost" type="button" id="mC">'+(p.on?'끄기':'그만두기')+'</button><button class="go" type="button" id="mS">'+(p.on?'저장':'켜기')+'</button></div>'+(p.on?'<button class="kmore pf" type="button" id="mB">그대로 두고 돌아가기</button>':''));
  function ex(){var r=num($('mR').value),l=num($('mL').value),ok=r>=1&&r<=100&&l>=10&&l<=1000000;$('mS').disabled=!ok;$('mX').textContent=ok?'아이가 1,000원을 넣으면 '+won(Math.min(l,Math.floor(1000*r/1000)*10))+'을 보태요. 한 달에 '+won(l)+'까지이고, 한도를 넘은 몫은 다음 달로 넘어가지 않아요.':'비율은 1~100, 한도는 10원부터 정할 수 있어요.'}
  $('mR').oninput=function(){this.value=num(this.value)||'';ex()};moneyInput($('mL'),ex);ex();
  if($('mB'))$('mB').onclick=parentHome;
  $('mC').onclick=function(){if(!D.par.on){parentHome();return}var a=matchNow().a;pAsk('보태기를 끌까요?'+(a?'<br><small class="sub">기다리는 '+won(a)+'은 없어져요.</small>':''),'끄기',function(){D.par.on=false;D.par.lvl=Math.max(D.par.lvl,tagged());store();render()})};
  $('mS').onclick=function(){if(this.disabled||!pOpen)return;var p=D.par,was=p.on;if(!was)p.lvl=Math.max(p.lvl,tagged());p.rate=num($('mR').value);p.cap=num($('mL').value);p.on=true;store();render();parentHome();toast(was?'고쳤어요':'지금부터 새로 넣는 돈을 셈해요')};
}
var CPEX=[['사고 싶은 것 하루 기다리기','사기 전에 집에 있는지 찾아보기','저금통에 한 번 넣기'],['저녁 메뉴 고르기','같이 축구하기','주말 영화 고르기','자기 전 이야기 하나 더']];
function saveSheet(){
  var v=D.par.sv;
  sheet('<h3>🎟️ 돈을 모으면 쿠폰</h3><p class="note">아이가 저금통에 새로 모은 돈이 정한 금액이 될 때마다 쿠폰이 1장 생겨요. 확인해 주시면 아이가 쓸 수 있어요.</p><div class="f2"><div><span class="lbl">얼마 모을 때마다? (원)</span><input class="inp" id="vA" inputmode="numeric" placeholder="예: 5,000" value="'+(v.a?v.a.toLocaleString('ko-KR'):'')+'"></div><div><span class="lbl">한 달에 몇 장까지?</span><input class="inp" id="vM" inputmode="numeric" maxlength="2" placeholder="예: 2" value="'+(v.m||'')+'"></div></div><span class="lbl">무엇을 함께할까요?</span><input class="inp" id="vR" maxlength="40" placeholder="예: 저녁 메뉴 고르기" value="'+esc(v.r)+'">'+cpEx(1)+'<p class="note" id="vX"></p>'+
    '<div class="rowb"><button class="ghost" type="button" id="vC">'+(v.on?'끄기':'그만두기')+'</button><button class="go" type="button" id="vS">'+(v.on?'저장':'켜기')+'</button></div>'+(v.on?'<button class="kmore pf" type="button" id="vB">그대로 두고 돌아가기</button>':''));
  function ex(){var a=num($('vA').value),m=num($('vM').value),t=$('vR').value.trim(),ok=a>=100&&m>=1&&!!t,k=ok&&v.on?Math.min(Math.max(0,m-saveNow().n),Math.floor(saveNow().got/a)):0;
    $('vS').disabled=!ok;$('vX').textContent=!ok?'금액은 100원부터, 장수는 1장부터 정할 수 있어요.':k?'이미 '+won(saveNow().got)+'을 모아서, 저장하면 바로 '+k+'장이 생겨요.':'켠 다음에 새로 넣는 돈부터 세고, 한 달 장수를 넘긴 돈은 다음 달로 넘어가지 않아요.'}
  moneyInput($('vA'),ex);$('vM').oninput=function(){this.value=num(this.value)||'';ex()};$('vR').oninput=ex;ex();
  $('sbox').onclick=function(e){var b=e.target.closest('[data-x]');if(b){$('vR').value=b.textContent;ex()}};
  if($('vB'))$('vB').onclick=parentHome;
  $('vC').onclick=function(){if(!D.par.sv.on){parentHome();return}pAsk('돈을 모으면 생기는 쿠폰을 끌까요?<br><small class="sub">이미 생긴 쿠폰은 그대로 있어요.</small>','끄기',function(){D.par.sv.on=false;D.par.sv.lvl=Math.max(D.par.sv.lvl,tagged());store();render()})};
  $('vS').onclick=function(){if(this.disabled||!pOpen)return;var v=D.par.sv,was=v.on;if(!was)v.lvl=tagged();v.a=num($('vA').value);v.m=num($('vM').value);v.r=$('vR').value.trim();v.on=true;store();render();parentHome();toast(was?'고쳤어요':'지금부터 모으는 돈을 세요')};
}
function cpEx(i){return '<div class="chips cpx">'+CPEX[i].map(function(t){return '<button type="button" class="chip" data-x="'+i+'">'+t+'</button>'}).join('')+'</div>'}
function cpSheet(){
  sheet('<h3>🎟️ 새 쿠폰</h3><span class="lbl">어떤 약속을 지키면?</span><input class="inp" id="cP" maxlength="40" placeholder="예: 사고 싶은 것 하루 기다리기">'+cpEx(0)+'<span class="lbl">무엇을 함께할까요?</span><input class="inp" id="cR" maxlength="40" placeholder="예: 저녁 메뉴 고르기">'+cpEx(1)+
    '<div class="rowb"><button class="ghost" type="button" id="cC">그만두기</button><button class="go" type="button" id="cS">만들기</button></div>');
  $('sbox').onclick=function(e){var b=e.target.closest('[data-x]');if(b)$(b.dataset.x==='0'?'cP':'cR').value=b.textContent};
  $('cC').onclick=parentHome;
  $('cS').onclick=function(){if(!pOpen)return;var a=$('cP').value.trim(),r=$('cR').value.trim();if(!a||!r){toast('약속과 함께할 일을 모두 적어 주세요');return}
    D.par.cps.push({u:uid(),p:a,r:r,s:'open',d:today(),e:''});store();render();parentHome();toast('쿠폰을 만들었어요')};
}
function logSheet(){
  var l=D.par.log.map(function(x){return{d:x.d,t:x.k==='m'?'보태 준 돈 '+won(x.a):x.k==='s'?'보태지 않고 넘어감':'부모님 확인을 새로 정함',s:x.k==='m'?won(x.b)+'을 넣었을 때':''}}).concat(D.par.cps.filter(function(c){return c.s==='used'}).map(function(c){return{d:c.e||c.d,t:'쿠폰: '+c.r,s:c.p}})).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
  sheet('<h3>지난 일</h3>'+(l.length?'<div class="list ksl">'+l.map(function(x){return '<div class="li"><span class="t">'+esc(x.t)+'<small>'+mdy(x.d)+(x.s?' · '+esc(x.s):'')+'</small></span></div>'}).join('')+'</div>':'<p class="note">아직 없어요.</p>')+'<button class="ghost" type="button" id="lC">돌아가기</button>');$('lC').onclick=parentHome;
}

/* ── 어린이: 매일 체크 (3.6, 12-30 Brian "매일 체크할 수 있는 탭 … 부모님의 허락을 받아야하는 시스템") ── 집에서 쓰던 종이 상금·벌금 표를 옮긴 것
   D.ck 안에만 둠. 약속을 정하기 전에는 칸이 없어서 쓰지 않는 집의 기록은 그대로임
   s 시작하는 날, nt 우리 집 규칙(글), o {날짜:1} 3.9까지 외출했다고 적은 날(4.0에서 단추를 뺌. 화면과 셈에 쓰지 않고, 옛 버전 기기와 맞추려고 지우지만 않음)
   it 약속: i 번호, n 이름, a 금액, k 'p' 상금·'f' 벌금, h 반만 해도 인정(0 아님, 2 부모님이 켬. 1은 3.6에서 켜진 것: 양치질은 3.7에서 뺐으므로 0으로 읽고, 나머지는 켠 것으로 봄), t 조건 글(예: 저녁 먹기 전), w 빼는 요일(0 일요일~6), m 빼는 요일에 'o' 안 해도 됨·'f' 조건만 안 봄, s 나중에 더한 날, x 지운 날
   c {'날짜|약속 번호':{k 아이가 적은 것(1 했어요·지켰어요, 2 반만, 3 못 지켰어요, 0 부모님이 적음), a 그때의 금액, v 허락한 금액, q 양치한 횟수(4.4, 1~3. k는 1. 4.3까지 적은 '했어요'에는 없고 정한 금액 그대로)}}. v가 없으면 아직 허락 전이라 어디에도 세지 않음. 벌금은 v가 0보다 작음
   py 준 돈: a 금액, d 준 날, t 어느 날까지 체크한 것을 다 주었는지(일부만 주었으면 ''), r 받은 돈 기록의 번호
   줄 돈 = 허락한 금액을 모두 더한 것 − 준 돈. 그래서 지난 날을 고치면 차이만큼 다음에 줄 돈이 달라지고, 같은 돈이 두 번 세지지 않음. '줬어요'를 눌러야 받은 돈(c:'check')이 됨. 벌금이 더 많으면 다음 상금에서만 빼고, 이미 받은 용돈에서는 빼지 않음
   ★ 빈칸은 벌금으로 세지 않음. 벌금은 부모님이 정할 때만 생김 */
var WK='일월화수목금토',ckDay='',ckNow='',ckSel={},ckTo='';
function ckId(){var i;do{i=Math.random().toString(36).slice(2,8)}while(!i||D.ck&&D.ck.it.some(function(x){return x.i===i}));return i}
function fixCk(p){
  if(!p||typeof p!=='object'||!Array.isArray(p.it))return null;
  var n=function(v,mx){v=Math.floor(+v);return v>0?Math.min(v,mx):0},dt=function(d){return /^\d{4}-\d\d-\d\d$/.test(d)?d:''},ob=function(o){return o&&typeof o==='object'?o:{}},has={},b={s:dt(p.s)||today(),it:[],nt:String(p.nt||'').slice(0,400),c:{},o:{},py:[]};
  p.it.forEach(function(x){if(!x||!/^[a-z0-9]{1,20}$/i.test(x.i)||has['_'+x.i]||!x.n||!n(x.a,1e6))return;has['_'+x.i]=1;
    b.it.push({i:String(x.i),n:String(x.n).slice(0,20),a:n(x.a,1e6),k:x.k==='f'?'f':'p',h:!x.h||x.k==='f'?0:x.h===2?2:/양치/.test(x.n)?0:1/* 3.7(12-30 Brian "양치질이 반만은 이상합니다. 뺍니다") */,t:String(x.t||'').slice(0,20),w:[0,1,2,3,4,5,6].filter(function(d){return Array.isArray(x.w)&&x.w.indexOf(d)>=0}),m:x.m==='f'?'f':'o',s:dt(x.s),x:dt(x.x)})});
  Object.keys(ob(p.c)).forEach(function(k){var c=p.c[k],y;if(!c||!dt(k.slice(0,10))||k.charAt(10)!=='|'||!has['_'+k.slice(11)])return;y={k:n(c.k,3),a:n(c.a,1e6)};
    if(y.k===1&&n(c.q,3))y.q=n(c.q,3);if(c.v!=null){y.v=Math.round(+c.v)||0;y.v=Math.max(-1e6,Math.min(1e6,y.v))}else if(!y.k)return;b.c[k]=y});
  Object.keys(ob(p.o)).forEach(function(d){if(dt(d)&&p.o[d])b.o[d]=1});
  if(Array.isArray(p.py))b.py=p.py.filter(function(x){return x&&dt(x.d)&&n(x.a,1e9)}).map(function(x){return{u:String(x.u),a:n(x.a,1e9),d:x.d,t:dt(x.t),r:+x.r||0}});
  return b;
}
/* 두 기록을 합침(파일 되살리기, 등록한 기기의 처음 합치기). 설정은 p의 것. 허락한 칸과 준 돈은 어느 쪽에 있든 남겨서, 이미 준 돈이 다시 줄 돈으로 돌아오지 않게 함 */
function mergeCk(p,q){
  p=fixCk(p);q=fixCk(q);if(!p||!q)return p||q;var id={};
  q.it.forEach(function(x){var y=p.it.filter(function(z){return z.i===x.i})[0]||p.it.filter(function(z){return z.n===x.n&&z.k===x.k&&!z.x===!x.x})[0];if(!y){p.it.push(x);y=x}id['_'+x.i]=y.i});
  Object.keys(q.c).forEach(function(k){var t=k.slice(0,11)+id['_'+k.slice(11)],a=p.c[t],b=q.c[k];if(!a||(a.v==null&&b.v!=null))p.c[t]=b});
  for(var d in q.o)p.o[d]=1;
  q.py.forEach(function(x){if(!p.py.some(function(y){return y.u===x.u}))p.py.push(x)});
  return p;
}
function dow(d){return new Date(d+'T00:00:00').getDay()}
function dayAdd(d,k){var x=new Date(d+'T00:00:00');x.setDate(x.getDate()+k);return ymd(x)}
function ckHalf(a){return Math.floor(a/20)*10}
/* 양치질은 횟수로 적음(4.4, 12-31 Brian "양치를 했어요에서 1번 2번 3번으로 수정합니다"). 횟수마다의 금액은 ckPart 한 곳에서 정함 */
function ckCnt(x){return x.k==='p'&&/양치/.test(x.n)}
function ckPart(a,q){return q>=3?a:Math.max(10,q===2?ckHalf(a):Math.round(a/40)*10)} // 12-31 Brian "1번 100원 2번 200원 3번 400원": 넷 중 하나, 절반, 전부
function ckDid(x,c){return x.k==='f'?(c.k===3?'못 지켰어요':'지켰어요'):c.q?c.q+'번':c.k===2?'반만':'했어요'} // 아이가 적은 말
function ckIt(i){return D.ck.it.filter(function(x){return x.i===i})[0]}
function ckLive(){return D.ck?D.ck.it.filter(function(x){return !x.x}):[]}
function ckHas(x){return Object.keys(D.ck.c).some(function(k){return k.slice(11)===x.i})}
function ckSkip(x,d){return x.w.indexOf(dow(d))>=0} // 빼는 요일
function ckRest(x,d){return x.m!=='f'&&ckSkip(x,d)} // 그날은 안 해도 됨
/* 그날의 약속: 시작한 뒤이고 지우지 않았거나, 그날 적은 칸이 있는 것 */
function ckOf(d){var K=D.ck;return K.it.filter(function(x){return K.c[d+'|'+x.i]||(d>=K.s&&d>=x.s&&(!x.x||d<x.x))})}
function ckWait(){var o={};if(!D.ck)return[];D.ck.it.forEach(function(x,i){o[x.i]=i});return Object.keys(D.ck.c).filter(function(k){return D.ck.c[k].v==null}).sort(function(a,b){var p=a.slice(0,10),q=b.slice(0,10);return p<q?-1:p>q?1:o[a.slice(11)]-o[b.slice(11)]})}
function ckSum(mo){var s={p:0,f:0};if(D.ck)for(var k in D.ck.c){var v=D.ck.c[k].v;if(v!=null&&(!mo||ym(k)===mo))v<0?s.f-=v:s.p+=v}return s}
function ckDue(to){if(!D.ck)return 0;var s=0,k;for(k in D.ck.c)if(D.ck.c[k].v!=null&&(!to||k.slice(0,10)<=to))s+=D.ck.c[k].v;return D.ck.py.reduce(function(n,x){return n-x.a},s)}
function dayName(d){return (+d.slice(5,7))+'월 '+(+d.slice(8))+'일 '+WK.charAt(dow(d))+'요일'}
function dayS(d){return mdy(d)+' ('+WK.charAt(dow(d))+')'}

/* 아이가 보는 탭 */
function ckRow(x,d){
  var c=D.ck.c[d+'|'+x.i],fine=x.k==='f',a=c?c.a:x.a,skip=ckSkip(x,d),sub=[],r;
  if(x.t)sub.push(skip&&x.m==='f'?"'"+esc(x.t)+"' 아니어도 돼요":esc(x.t));
  sub.push(fine?'못 지키면 −'+won(a):ckCnt(x)?(c&&!c.q?won(a):'세 번 하면 '+won(a)):won(a)+(x.h?', 반만 하면 '+won(ckHalf(a)):''));if(c&&c.q&&c.v===ckPart(c.a,c.q))sub=[c.q+'번 했어요'];
  if(c&&c.v!=null)r='<em class="'+(c.v>0?'g':c.v<0?'m':'')+'">'+(c.v>0?'⭐ '+won(c.v):c.v<0?'−'+won(-c.v):fine?'👍 지켰어요':'0원')+'</em>';
  else if(!c&&skip&&x.m!=='f')r='<em>쉬는 날</em>';
  else{if(c)sub=[(ckCnt(x)&&!c.q&&c.k?ckDid(x,c)+' · ':'')+'<u>허락을 기다려요</u>'];
    r='<span class="ckb">'+(fine?[[3,'못 지켰어요'],[1,'지켰어요']]:ckCnt(x)?[[1,'1번'],[2,'2번'],[3,'3번']]:x.h||(c&&c.k===2)?[[2,'반만'],[1,'했어요']]:[[1,'했어요']]).map(function(o){return '<button type="button" data-ckv="'+o[0]+'" data-cki="'+x.i+'" aria-pressed="'+!!(c&&(ckCnt(x)?c.q:c.k)===o[0])+'" aria-label="'+esc(x.n)+' '+o[1]+'">'+o[1]+'</button>'}).join('')+'</span>'}
  return '<div class="ckr"><span class="t"><b>'+esc(x.n)+'</b><small>'+sub.join(' · ')+'</small></span>'+r+'</div>';
}
function ckGroup(l,d){return [['p','🌟 하면 상금'],['f','🤝 지키기로 한 약속']].map(function(g){var q=l.filter(function(x){return x.k===g[0]});return q.length?'<div class="ckg">'+g[1]+'</div>'+q.map(function(x){return ckRow(x,d)}).join(''):''}).join('')}
/* 날짜 단추 아래의 표시: 다 허락받음, 기다리는 중, 빈칸 있음 */
function ckMark(d){var l=ckOf(d),w=0,e=0,y=0;l.forEach(function(x){var c=D.ck.c[d+'|'+x.i];if(c)c.v!=null?y++:w++;else if(!ckRest(x,d))e++});return w?['w','허락을 기다려요']:e?['e','빈칸이 있어요']:y?['y','다 확인했어요']:['','']}
function renderChk(){
  var K=D.ck,t=today(),h='',l,s,due,mo,i,d,m,w=ckWait().length;
  $('ckPar').innerHTML='👪 부모님 확인'+(w?'<b>'+w+'</b>':'');$('ckRule').hidden=!(K&&K.nt);
  if(!ckLive().length&&!(K&&Object.keys(K.c).length)){$('ck').className='';$('ck').innerHTML='<div class="card empty">아직 정한 약속이 없어요.<br>부모님과 함께 약속과 상금을 정하면<br>여기에서 매일 체크할 수 있어요.<button class="go" type="button" id="ckNew">부모님과 약속 정하기</button></div>';return}
  if(K.s>t){$('ck').innerHTML='<div class="card"><b>'+dayName(K.s)+'부터 시작해요</b><p class="note" style="margin-top:4px">그날부터 여기에서 체크할 수 있어요.</p>'+ckLive().map(function(x){return '<div class="ckr"><span class="t"><b>'+esc(x.n)+'</b><small>'+(x.t?esc(x.t)+' · ':'')+(x.k==='f'?'못 지키면 −':'')+won(x.a)+'</small></span></div>'}).join('')+'</div>';return}
  if(!ckDay||ckNow!==t)ckDay=t;ckNow=t;
  for(i=6;i>=0;i--){d=dayAdd(t,-i);m=ckMark(d);h+='<button type="button" data-ckd="'+d+'" aria-pressed="'+(d===ckDay)+'"'+(ckOf(d).length?'':' disabled')+' aria-label="'+dayName(d)+(m[1]?', '+m[1]:'')+'"><small>'+(i?WK.charAt(dow(d)):'오늘')+'</small><b>'+(+d.slice(8))+'</b><i class="'+m[0]+'"></i></button>'}
  l=ckOf(ckDay);mo=ym(ckDay);s=ckSum(mo);due=ckDue();
  $('ck').innerHTML='<div class="ckw">'+h+'</div><div class="card"><div class="khr"><b>'+(ckDay===t?'오늘 ':'')+dayName(ckDay)+'</b></div>'+ckGroup(l,ckDay)+'</div>'+
    '<div class="card cks"><div class="row"><b>'+(+mo.slice(5))+'월 상금 − 벌금</b><b class="num">'+won(s.p-s.f)+'</b></div><div class="row sub"><span>상금 '+won(s.p)+(s.f?' · 벌금 '+won(s.f):'')+'</span><button type="button" class="kmore" id="ckTbl">한 달 표 ›</button></div>'+
    '<div class="row sub"><span>'+(due<0?'벌금이 더 많아서, 다음 상금에서 '+won(-due)+'을 빼요':'부모님께 받을 돈')+'</span>'+(due<0?'':'<b class="num">'+won(due)+'</b>')+'</div></div>';
  $('ck').className='';if(overflows())$('ck').className='ckt';
}
function ckTap(i,v){
  var k=ckDay+'|'+i,x=ckIt(i),c=D.ck.c[k];if(!x||(c&&c.v!=null))return;var q=ckCnt(x);
  if(c&&(q?c.q:c.k)===v)delete D.ck.c[k];else{D.ck.c[k]=q?{k:1,a:x.a,q:v}:{k:v,a:x.a};toast(v===3?'솔직하게 적어 줘서 고마워요. 내일 다시 해 봐요':'적었어요. 부모님이 허락하면 정해져요')}
  store();render();
}
function ckRuleSheet(){sheet('<h3>우리 집 규칙</h3><p class="cknt">'+esc(D.ck.nt)+'</p><button class="ghost" type="button" id="kwC">닫기</button>');$('kwC').onclick=closeSheet}

/* 한 달 표(종이 표와 같은 모양). ed면 부모님이 칸을 눌러 고침 */
function ckTable(mo,ed){
  if(ed&&!pOpen){closeSheet();return}
  var K=D.ck,cm=ym(today()),first=Object.keys(K.c).map(ym).concat(ym(K.s)<cm?ym(K.s):cm).sort()[0],end=mo===cm?+today().slice(8):lastDay(+mo.slice(0,4),+mo.slice(5)),s=ckSum(mo),d,i,b='';
  var it=K.it.filter(function(x){return Object.keys(K.c).some(function(k){return ym(k)===mo&&k.slice(11)===x.i})||!x.x});it=it.filter(function(x){return x.k==='p'}).concat(it.filter(function(x){return x.k==='f'}));
  var sum=it.map(function(x){var n=0;for(var k in K.c)if(ym(k)===mo&&k.slice(11)===x.i&&K.c[k].v!=null)n+=K.c[k].v;return n}),nm=function(v){return (v<0?'−':'')+Math.abs(v).toLocaleString('ko-KR')};
  for(i=1;i<=end;i++){d=mo+'-'+pad(i);b+='<tr'+(dow(d)===0?' class="su"':'')+'><th>'+i+'<small>'+WK.charAt(dow(d))+'</small></th>'+it.map(function(x){
      var c=K.c[d+'|'+x.i],on=ckOf(d).indexOf(x)>=0,v=c?(c.v==null?'<i>기다림</i>':c.v===0?(x.k==='f'?'👍':'0'):'<b class="'+(c.v<0?'m':'')+'">'+nm(c.v)+'</b>'):on&&ckRest(x,d)?'<i>쉼</i>':ed?'<i>+</i>':'';
      return '<td>'+(ed?'<button type="button" data-ckc="'+d+'|'+x.i+'" aria-label="'+mdy(d)+' '+esc(x.n)+'">'+v+'</button>':v)+'</td>'}).join('')+'</tr>'}
  sheet('<div class="khr"><h3>'+(ed?'한 달 표 고치기':'한 달 표')+'</h3><button class="x" type="button" id="kwC" aria-label="닫기">✕</button></div><div class="mnav"><button type="button" data-ckm="-1" aria-label="이전 달"'+(mo<=first&&!ed?' disabled':'')+'>‹</button><b>'+(+mo.slice(0,4))+'년 '+(+mo.slice(5))+'월</b><button type="button" data-ckm="1" aria-label="다음 달"'+(mo>=cm?' disabled':'')+'>›</button></div>'+
    '<div class="rwb ckq"><div class="row"><span>상금</span><b class="num">'+won(s.p)+'</b></div><div class="row"><span>벌금</span><b class="num">'+(s.f?'−':'')+won(s.f)+'</b></div><div class="row"><b>상금 − 벌금</b><b class="num">'+won(s.p-s.f)+'</b></div></div>'+
    (ed?'<p class="note">칸을 누르면 고칠 수 있어요. 이미 준 날을 고치면 차이만큼 다음에 줄 돈에서 맞춰요.</p>':'')+
    '<div class="ckx"><table class="ckm'+(ed?' ed':'')+'" style="min-width:'+(40+it.length*56)+'px"><thead><tr><th></th>'+it.map(function(x){return '<th class="'+x.k+'">'+esc(x.n)+'<small>'+(x.k==='f'?'벌금 ':'')+x.a.toLocaleString('ko-KR')+'</small></th>'}).join('')+'</tr></thead><tbody>'+b+'</tbody><tfoot><tr><th>합계</th>'+sum.map(function(v){return '<td><b class="'+(v<0?'m':'')+'">'+nm(v)+'</b></td>'}).join('')+'</tr></tfoot></table></div>'+(ed?'<button class="ghost" type="button" id="ckB">돌아가기</button>':''));
  $('kwC').onclick=closeSheet;if(ed)$('ckB').onclick=ckParent;
  $('sbox').onclick=function(e){var x=e.target.closest('button');if(!x)return;if(x.dataset.ckm)ckTable(addMonth(mo,+x.dataset.ckm),ed);else if(ed&&x.dataset.ckc)ckCell(x.dataset.ckc,function(){ckTable(mo,true)})};
}

/* 부모님: 번호를 넣은 뒤에만 열림(pOpen) */
function ckGate(){pOpen=false;if(askOn())return;if(!D.par.pin)pinNew(ckParent);else pinAsk('부모님 번호를 눌러 주세요',ckParent)}
function ckOpts(x,c){
  if(x.k==='p'&&(ckCnt(x)||c.q))return [1,2,3].map(function(q){return[ckPart(c.a,q),q+'번 '+won(ckPart(c.a,q))]}).concat([[0,'안 됨']]).filter(function(o,i,l){return !l.slice(i+1).some(function(z){return z[0]===o[0]})}); // 금액이 같아지면 하나만
  return x.k==='f'?[[0,'지킴'],[-c.a,'벌금 '+won(c.a)]]:[[c.a,won(c.a)]].concat((x.h||c.k===2)&&ckHalf(c.a)?[[ckHalf(c.a),won(ckHalf(c.a))]]:[],[[0,'안 됨']])}
function ckWant(x,c){return x.k==='f'?(c.k===3?-c.a:0):c.q?ckPart(c.a,c.q):c.k===2?ckHalf(c.a):c.k===1?c.a:0} // 아이가 적은 대로
function ckParent(){
  if(!pOpen){closeSheet();return}if(!ckLive().length&&!(D.ck&&Object.keys(D.ck.c).length)){ckSetup();return}
  var K=D.ck,w=ckWait(),h='<div class="khr"><h3>매일 체크 · 부모님</h3><button class="x" type="button" id="kwC" aria-label="닫기">✕</button></div>',day='',sel={},n,due,ms={},a,rst=D.par.log.filter(function(x){return x.k==='p'}).map(function(x){return x.d}).sort().pop();
  if(rst&&daysBetween(rst,today())<=31)h+='<p class="warn">'+dayS(rst)+'에 부모님 확인을 새로 정했어요. 직접 하신 것이 아니면 아이와 이야기해 주세요.</p>';
  h+='<div class="rwb"><b>확인할 것</b>'+(w.length?'<p class="note">아이가 적은 대로 골라 두었어요. 다른 것만 바꾸고 맨 아래를 눌러 주세요.</p>':'<p class="note">지금은 없어요. 빈칸은 한 달 표에서 직접 적을 수 있어요.</p>');
  w.forEach(function(k){var d=k.slice(0,10),x=ckIt(k.slice(11)),c=K.c[k],e;sel[k]=ckSel[k]!=null?ckSel[k]:ckWant(x,c);
    if(d!==day){day=d;e=ckOf(d).filter(function(y){return !K.c[d+'|'+y.i]&&!ckRest(y,d)});h+='<div class="ckd"><b>'+dayS(d)+'</b>'+(e.length?'<small>빈칸 (눌러서 직접 적기): '+e.map(function(y){return '<button type="button" data-ckc="'+d+'|'+y.i+'">'+esc(y.n)+'</button>'}).join(' ')+'</small>':'')+'</div>'}
    h+='<div class="cka'+(ckCnt(x)||c.q?' cn':'')+'"><span class="t"><b>'+esc(x.n)+'</b><small>'+ckDid(x,c)+(x.t&&!(x.m==='f'&&ckSkip(x,d))?' · '+esc(x.t):'')+'</small></span><span class="ckb">'+ckOpts(x,c).map(function(o){return '<button type="button" data-ckk="'+k+'" data-n="'+o[0]+'" aria-pressed="'+(o[0]===sel[k])+'">'+o[1]+'</button>'}).join('')+'</span></div>'});
  h+=(w.length?(K.nt?'<details class="kdet"><summary>ⓘ 우리 집 규칙 보기</summary><p class="cknt sm">'+esc(K.nt)+'</p></details>':'')+'<button class="go" type="button" id="ckY">고른 대로 '+w.length+'칸 허락하기</button>':'')+'</div>';
  /* 줄 돈: 아직 안 준 것이 두 달에 걸쳐 있으면 지난달까지만 줄 수도 있음 */
  n=ym(today());for(var k in K.c)if(K.c[k].v!=null)ms[ym(k)]=1;due=ckDue();
  var pm=addMonth(n,-1),pe=pm+'-'+pad(lastDay(+pm.slice(0,4),+pm.slice(5))),two=ms[n]&&ckDue(pe)>0&&ckDue(pe)!==due;if(!two)ckTo='';a=ckTo?ckDue(pe):due;
  h+='<div class="rwb"><b>💰 줄 돈</b><div class="cp'+(a>0?' asked':'')+'"><span class="t"><b>'+(a<0?'지금은 없어요':won(a))+'</b><small>'+(a<0?'벌금이 '+won(-a)+' 더 많아요. 다음 상금에서 빼고, 이미 받은 용돈에서는 빼지 않아요.':'허락한 상금에서 벌금과 이미 준 돈을 뺀 금액이에요. 직접 주신 뒤에 눌러 주세요.')+'</small></span></div>'+
    (two?'<div class="chips">'+[['1',(+pm.slice(5))+'월까지 '+won(ckDue(pe))],['','오늘까지 '+won(due)]].map(function(o){return '<button type="button" class="chip" data-ckto="'+o[0]+'" aria-pressed="'+(ckTo===o[0])+'">'+o[1]+'</button>'}).join('')+'</div>':'')+
    (a>0?'<label class="lbl" for="ckA">준 금액 (일부만 주셨으면 고쳐 주세요)</label><div class="ckgv"><input class="inp" id="ckA" inputmode="numeric" value="'+a.toLocaleString('ko-KR')+'"><button class="chip y" type="button" id="ckG">줬어요</button></div><p class="note" id="ckW" role="status" hidden></p>':'')+(K.py.length?'<button class="kmore ckp" type="button" id="ckL">준 돈 보기 ('+K.py.length+'번) ›</button>':'')+'</div>';
  h+='<div class="rowb"><button class="ghost" type="button" id="ckE">한 달 표 고치기</button><button class="ghost" type="button" id="ckS">약속과 금액 정하기</button></div>';
  sheet(h);$('kwC').onclick=closeSheet;$('ckE').onclick=function(){ckTable(ym(today()),true)};$('ckS').onclick=ckSetup;if($('ckL'))$('ckL').onclick=ckPays;
  $('sbox').onclick=function(e){var b=e.target.closest('button');if(!b||!pOpen)return;
    if(b.dataset.ckk){ckSel[b.dataset.ckk]=sel[b.dataset.ckk]=+b.dataset.n;[].forEach.call(b.parentNode.children,function(y){y.setAttribute('aria-pressed',y===b)})}
    else if(b.dataset.ckc)ckCell(b.dataset.ckc,ckParent);
    else if(b.dataset.ckto!=null){ckTo=b.dataset.ckto;var y=$('sbox').scrollTop;ckParent();$('sbox').scrollTop=y}};
  if($('ckY'))$('ckY').onclick=function(){if(!pOpen)return;w.forEach(function(k){var c=D.ck.c[k];if(c&&c.v==null)c.v=sel[k]});ckSel={};store();render();ckParent();$('sbox').scrollTop=0;toast('허락했어요')};
  if($('ckG')){var gv=function(){var g=num($('ckA').value),bad=!(g>0)||g>a;$('ckG').disabled=bad;$('ckW').className=bad?'warn':'note';$('ckW').hidden=g===a;$('ckW').textContent=!(g>0)?'준 금액을 적어 주세요.':g>a?'줄 돈은 '+won(a)+'이에요. 그보다 많이는 적을 수 없어요.':'나머지 '+won(a-g)+'은 줄 돈에 남아요.';return bad?0:g};
    moneyInput($('ckA'),gv);
    $('ckG').onclick=function(){var g=gv();if(!g||!pOpen)return;var to=ckTo?pe:'';
      pAsk(won(g)+jo(won(g),'을','를')+' 실제로 주셨나요?<br><small class="sub">네를 누르면 받은 돈으로 적고, 정해 둔 비율대로 쓸 돈과 모을 돈에 나눠 넣어요. 적기에서 또 적지 않아도 돼요.'+(g<a?' 나머지 '+won(a-g)+'은 줄 돈에 남아요.':'')+'</small>','네, 줬어요',function(){var n=ckPay(to,g);render();toast(n?'받은 돈 '+won(n)+jo(won(n),'을','를')+' 적었어요':'줄 돈이 그사이 바뀌었어요. 다시 봐 주세요')},ckParent)}}
}
/* 준 돈 적기. g 준 금액(없으면 줄 돈 전부). 줄 돈보다 많이는 적지 않음. 일부만 주었으면 나머지는 줄 돈에 남음 */
function ckPay(to,g){
  var a=ckDue(to),t=to||today(),r;if(g==null)g=a;if(!(g>0)||g>a)return 0;if(g<a)t='';r={id:nid(),t:'in',a:g,c:'check',m:'매일 체크 ('+(t?mdy(t)+'까지':'일부')+')',d:today(),sp:splitOf(g)};
  D.recs.push(r);D.ck.py.push({u:uid(),a:g,d:today(),t:t,r:r.id});ckTo='';store();return g;
}
/* 잘못 누른 '줬어요'는 여기서 되돌림: 받은 돈 기록도 함께 뺌 */
function ckPays(){
  if(!pOpen){closeSheet();return}
  sheet('<h3>준 돈</h3><p class="note">잘못 누른 것은 취소하면 받은 돈 기록도 함께 지워지고, 다시 줄 돈으로 돌아와요.</p>'+(D.ck.py.length?'<div class="list ksl">'+D.ck.py.slice().reverse().map(function(x){return '<div class="li"><span class="t">'+won(x.a)+'<small>'+mdy(x.d)+(x.t?'에 줌 · '+mdy(x.t)+'까지 체크한 것':'에 일부만 줌')+'</small></span><button class="chip" type="button" data-ckx="'+esc(x.u)+'">취소</button></div>'}).join('')+'</div>':'<p class="note">아직 없어요.</p>')+'<button class="ghost" type="button" id="ckB">돌아가기</button>');
  $('ckB').onclick=ckParent;
  $('sbox').onclick=function(e){var b=e.target.closest('[data-ckx]');if(!b||!pOpen)return;var x=D.ck.py.filter(function(z){return z.u===b.dataset.ckx})[0];if(!x)return;
    pAsk(mdy(x.d)+'에 준 '+won(x.a)+jo(won(x.a),'을','를')+' 취소할까요?','취소하기',function(){
      var q=D.recs.filter(function(r){return r.c==='check'&&r.t==='in'&&r.a===x.a}),r=q.filter(function(r){return r.id===x.r})[0]||q.filter(function(r){return r.d===x.d})[0];
      D.ck.py=D.ck.py.filter(function(z){return z!==x});if(r)D.recs=D.recs.filter(function(z){return z!==r});store();render();toast('취소했어요')},ckPays)};
}
/* 부모님이 한 칸을 고침 */
function ckCell(k,back){
  if(!pOpen){closeSheet();return}
  var d=k.slice(0,10),x=ckIt(k.slice(11)),c=D.ck.c[k],top=$('sbox').scrollTop,a=c?c.a:x.a,q={k:0,a:a},v=c?(c.v!=null?c.v:ckWant(x,c)):null,fine=x.k==='f';
  sheet('<h3>'+dayS(d)+' '+esc(x.n)+'</h3><p class="note">'+(c&&c.v==null?'아이가 적은 것: '+ckDid(x,c)+'. 아직 허락하지 않았어요.':c?'허락한 칸이에요.':'빈칸이에요.')+'</p><div class="chips" id="ccQ">'+ckOpts(x,{k:c&&(c.k===2||(v>0&&v===ckHalf(a)))?2:0,a:a,q:c&&c.q}).map(function(o){return '<button type="button" class="chip" data-n="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div><span class="lbl">다른 금액 ('+(fine?'벌금':'상금')+', 원)</span><input class="inp" id="ccA" inputmode="numeric" placeholder="직접 적기" value="'+(v?Math.abs(v).toLocaleString('ko-KR'):'')+'">'+
    '<div class="rowb"><button class="ghost" type="button" id="ccC">그만두기</button><button class="go" type="button" id="ccS">저장</button></div>'+(c?'<button class="kmore pf" type="button" id="ccD">이 칸 비우기</button>':''));
  function done(){back();$('sbox').scrollTop=top}
  function draw(){[].forEach.call($('ccQ').children,function(b){b.setAttribute('aria-pressed',v!=null&&+b.dataset.n===v)});$('ccS').disabled=v==null}
  $('ccQ').onclick=function(e){var b=e.target.closest('button');if(!b)return;v=+b.dataset.n;$('ccA').value=v?Math.abs(v).toLocaleString('ko-KR'):'';draw()};
  moneyInput($('ccA'),function(){var n=Math.min(1e6,num($('ccA').value));v=$('ccA').value?(fine?-n:n):null;draw()});draw();
  $('ccC').onclick=done;
  $('ccS').onclick=function(){if(!pOpen||v==null)return;D.ck.c[k]={k:c?c.k:0,a:a,v:v||0};if(c&&c.q)D.ck.c[k].q=c.q;delete ckSel[k];store();render();done()};
  if($('ccD'))$('ccD').onclick=function(){if(!pOpen)return;delete D.ck.c[k];delete ckSel[k];store();render();done()};
}
/* 약속과 금액 정하기. '예시'는 종이 표의 다섯 가지이고, 아이마다 다른 것은 고쳐서 씀 */
var CKEX=[['유산균·비타민',300,'p',0,''],['양치질',400,'p',0,''],['샤워·로션·드라이',500,'p',0,'저녁 먹기 전'],['핸드폰 인증',200,'f',0,''],['9시 30분 취침',500,'f',0,'']],
  CKNT='저녁 먹을 때 집에 없었으면, 들어와서 바로 샤워·로션·머리 말리기를 하면 인정.\n밖에서 9시 30분이 넘었으면, 집에 와서 바로 자면 인정 (샤워와 양치도 인정).';
function ckSub(x){return [(x.k==='f'?'벌금 ':'상금 ')+won(x.a)+(ckCnt(x)?' (1번 '+won(ckPart(x.a,1))+', 2번 '+won(ckPart(x.a,2))+')':x.h?' (반만 하면 '+won(ckHalf(x.a))+')':''),x.t,x.w.length?x.w.slice().sort(function(a,b){return (a+6)%7-(b+6)%7}).map(function(d){return WK.charAt(d)}).join('·')+(x.m==='f'?'은 조건 안 봄':' 제외'):''].filter(Boolean).map(esc).join(' · ')}
function ckNew(n,a,k,h,t){return{i:ckId(),n:n,a:a,k:k,h:h,t:t,w:[],m:'o',s:D.ck&&D.ck.s<today()?today():'',x:''}}
function ckMake(){if(!D.ck)D.ck={s:today(),it:[],nt:'',c:{},o:{},py:[]}}
function ckSetup(){
  if(!pOpen){closeSheet();return}var l=ckLive(),K=D.ck,used=!!(K&&K.it.length);
  sheet('<div class="khr"><h3>약속과 금액 정하기</h3><button class="x" type="button" id="kwC" aria-label="닫기">✕</button></div>'+
    (l.length?['p','f'].map(function(k){return l.filter(function(x){return x.k===k}).map(function(x){return '<div class="cp"><span class="t"><b>'+esc(x.n)+'</b><small>'+ckSub(x)+'</small></span><button class="chip" type="button" data-cke="'+x.i+'">고치기</button></div>'}).join('')}).join('')
      :'<p class="note">아이가 매일 체크할 약속과 금액을 정해요. 아이가 체크해도 부모님이 번호를 넣고 허락하기 전에는 세지 않아요.</p><button class="go" type="button" id="ckT">종이 표에 있던 다섯 가지로 시작하기</button>')+
    '<div class="rowb"><button class="ghost" type="button" data-cka="p">+ 상금 약속</button><button class="ghost" type="button" data-cka="f">+ 벌금 약속</button></div>'+
    (used?'<span class="lbl">시작하는 날</span><input class="inp" id="ckD" type="date" value="'+K.s+'" aria-label="시작하는 날"><span class="lbl">우리 집 규칙 (아이에게 보여요)</span><textarea class="inp" id="ckN" rows="4" maxlength="400" placeholder="예: 저녁에 외출했으면 들어와서 바로 하면 인정">'+esc(K.nt)+'</textarea><button class="go" type="button" id="ckZ">저장하고 돌아가기</button>':''));
  function keep(){if(!used||!pOpen)return;K=D.ck;var s=$('ckD').value;K.nt=$('ckN').value.trim().slice(0,400);if(/^\d{4}-\d\d-\d\d$/.test(s))K.s=s;store();render()}
  if(used){$('ckN').oninput=function(){D.ck.nt=this.value.slice(0,400);store()};$('ckD').onchange=function(){if(/^\d{4}-\d\d-\d\d$/.test(this.value)){D.ck.s=this.value;store()}}}/* 적다가 다른 앱에 다녀와도 남게 바로 저장 */
  $('kwC').onclick=function(){keep();closeSheet()};if($('ckZ'))$('ckZ').onclick=function(){keep();ckParent();toast('저장했어요')};
  if($('ckT'))$('ckT').onclick=function(){if(!pOpen)return;ckMake();CKEX.forEach(function(e){D.ck.it.push(ckNew.apply(null,e))});if(!D.ck.nt)D.ck.nt=CKNT;store();render();ckSetup();toast('넣었어요. 아이에게 맞게 고쳐 주세요')};
  $('sbox').onclick=function(e){var b=e.target.closest('button');if(!b||!pOpen)return;if(b.dataset.cke){keep();ckEdit(ckIt(b.dataset.cke))}else if(b.dataset.cka){keep();ckEdit(null,b.dataset.cka)}};
}
function ckEdit(x,k){
  k=x?x.k:k;var w=x?x.w.slice():[],m=x?x.m:'',h=x?x.h:0,p=k==='p';
  sheet('<h3>'+(x?(p?'상금 약속 고치기':'벌금 약속 고치기'):(p?'새 상금 약속':'새 벌금 약속'))+'</h3><div class="f2"><div><span class="lbl">이름</span><input class="inp" id="cN1" maxlength="20" placeholder="'+(p?'예: 양치질':'예: 9시 30분 취침')+'" value="'+(x?esc(x.n):'')+'"></div><div><span class="lbl">'+(p?'상금':'못 지켰을 때 벌금')+' (원)</span><input class="inp" id="cA1" inputmode="numeric" placeholder="예: 400" value="'+(x?x.a.toLocaleString('ko-KR'):'')+'"></div></div>'+
    '<span class="lbl">조건 (없으면 비워 두세요)</span><input class="inp" id="cT1" maxlength="20" placeholder="예: 저녁 먹기 전" value="'+(x?esc(x.t):'')+'">'+
    (p?'<div class="chips" id="cHb"><button type="button" class="chip" id="cH1">반만 해도 절반 인정</button></div><p class="note" id="cQ1" hidden>양치는 1번, 2번, 3번 가운데 골라 적어요. 세 번 하면 정한 상금을 모두 받아요.</p>':'')+
    '<span class="lbl">평소대로 하는 요일</span><div class="ckdw" id="cW1">'+[1,2,3,4,5,6,0].map(function(d){return '<button type="button" class="chip" data-d="'+d+'">'+WK.charAt(d)+'</button>'}).join('')+'</div>'+
    '<div id="cM1"><span class="lbl">뺀 요일에는?</span><div class="chips"><button type="button" class="chip" data-m="o">안 해도 돼요</button><button type="button" class="chip" data-m="f">하되 조건은 안 봐요</button></div></div><p class="warn" id="cE1" hidden></p>'+
    '<div class="rowb"><button class="ghost" type="button" id="cC1">그만두기</button><button class="go" type="button" id="cS1">저장</button></div>'+(x?'<p class="note">금액을 고치면 앞으로 체크하는 것부터 바뀌어요.</p><button class="kmore pf" type="button" id="cD1">이 약속 지우기</button>':''));
  function draw(){if(p){var q=ckCnt({k:k,n:$('cN1').value});$('cH1').setAttribute('aria-pressed',!!h);$('cHb').hidden=q;$('cQ1').hidden=!q}[].forEach.call($('cW1').children,function(b){b.setAttribute('aria-pressed',w.indexOf(+b.dataset.d)<0)});$('cM1').hidden=!w.length;[].forEach.call($('cM1').querySelectorAll('button'),function(b){b.setAttribute('aria-pressed',b.dataset.m===m)})}
  function warn(t){$('cE1').textContent=t;$('cE1').hidden=false}
  moneyInput($('cA1'));if(!w.length)m='';draw();if($('cH1'))$('cH1').onclick=function(){h=h?0:2;draw()};if(p)$('cN1').oninput=draw;
  $('cW1').onclick=function(e){var b=e.target.closest('button');if(!b)return;var d=+b.dataset.d,i=w.indexOf(d);if(i<0)w.push(d);else w.splice(i,1);draw()};
  $('cM1').onclick=function(e){var b=e.target.closest('button');if(b){m=b.dataset.m;draw()}};
  $('cC1').onclick=ckSetup;
  $('cS1').onclick=function(){if(!pOpen)return;var n=$('cN1').value.trim(),a=num($('cA1').value),t=$('cT1').value.trim();
    if(!n||!(a>=10&&a<=1e6)){warn('이름을 적고, 금액은 10원부터 1,000,000원까지로 적어 주세요.');return}if(w.length>6){warn('하는 요일을 하루는 남겨 주세요.');return}if(w.length&&!m){warn('뺀 요일에 안 해도 되는지, 조건만 안 보는지 골라 주세요.');return}if(m==='f'&&w.length&&!t){warn('조건이 비어 있어요. 조건을 적거나 안 해도 돼요를 골라 주세요.');return}
    ckMake();if(!x){x=ckNew(n,a,k,0,'');D.ck.it.push(x)}x.n=n;x.a=a;x.t=t;x.h=p&&h&&a>=20&&!ckCnt(x)?h:0;x.w=w.sort();x.m=w.length?m:'o';store();render();ckSetup();toast('저장했어요')};
  if($('cD1'))$('cD1').onclick=function(){pAsk('"'+esc(x.n)+'" 약속을 지울까요?<br><small class="sub">지금까지 체크한 것과 허락한 금액은 그대로 남아요.</small>','지우기',function(){if(ckHas(x))x.x=today();else D.ck.it=D.ck.it.filter(function(z){return z!==x});store();render()},ckSetup)};
}

/* ── 창(sheet) ── */
function sheet(html){$('sbox').onclick=null;$('sbox').innerHTML=html;$('sheet').hidden=false}
function closeSheet(){pOpen=false;ckSel={};ckTo='';$('sheet').hidden=true;$('sbox').innerHTML='';$('sbox').onclick=null}
function confirmSheet(msg,btn,fn){sheet('<h3>'+msg+'</h3><div class="rowb"><button class="ghost" type="button" id="cN">아니요</button><button class="go" type="button" id="cY">'+btn+'</button></div>');$('cN').onclick=closeSheet;$('cY').onclick=function(){closeSheet();fn()}}
function moneyInput(el,cb){el.oninput=function(){var n=num(this.value);this.value=n?n.toLocaleString('ko-KR'):'';if(cb)cb()}}

/* 통 사이 옮기기(채움). 원본처럼 내 통장끼리 옮긴 돈은 쓴 돈으로 세지 않음 */
function moveSheet(from,to,amt){
  var list=acList();if(list.length<2)return;from=from||list[0].id;if(!to||to===from)to=list.filter(function(a){return a.id!==from})[0].id;
  var b=bals();
  function draw(){
    var have=from==='save'?freeSave(b):b[from];
    sheet('<h3>'+(KID?'통 사이 옮기기':'통장 사이 옮기기')+'</h3><span class="lbl">어디에서</span><div class="chips" id="mvF">'+list.map(function(a){return '<button type="button" class="chip" data-f="'+a.id+'" aria-pressed="'+(a.id===from)+'">'+a.ic+' '+esc(acName(a.id))+'</button>'}).join('')+'</div>'+
      '<span class="lbl">어디로</span><div class="chips" id="mvT">'+list.filter(function(a){return a.id!==from}).map(function(a){return '<button type="button" class="chip" data-t="'+a.id+'" aria-pressed="'+(a.id===to)+'">'+a.ic+' '+esc(acName(a.id))+'</button>'}).join('')+'</div>'+
      '<p class="note">'+esc(acName(from))+'에 '+won(have)+(from==='save'?' (목표에 넣지 않은 돈)':'')+' 있어요.</p><input class="amt" id="mA" inputmode="numeric" placeholder="0원" value="'+(amt?amt.toLocaleString('ko-KR'):'')+'"><p class="warn" id="mW" hidden></p>'+
      '<div class="rowb"><button class="ghost" type="button" id="mC">그만두기</button><button class="go" type="button" id="mS">옮기기</button></div>');
    $('mvF').onclick=function(e){var x=e.target.closest('button');if(!x)return;amt=num($('mA').value);from=x.dataset.f;if(to===from)to=list.filter(function(a){return a.id!==from})[0].id;draw()};
    $('mvT').onclick=function(e){var x=e.target.closest('button');if(!x)return;amt=num($('mA').value);to=x.dataset.t;draw()};
    function chk(){var a=num($('mA').value);$('mW').hidden=!(a>have);$('mW').textContent='옮길 수 있는 돈보다 많아요.';$('mS').disabled=!(a>0&&a<=have)}
    moneyInput($('mA'),chk);chk();$('mC').onclick=closeSheet;
    $('mS').onclick=function(){var a=num($('mA').value);if(!(a>0&&a<=have))return;D.recs.push({id:nid(),t:'move',from:from,to:to,a:a,d:today()});store();closeSheet();render();toast(won(a)+jo(won(a),'을','를')+' '+ro(acName(to)+(KID?' 통':''))+' 옮겼어요')};
  }
  draw();
}
function goalSheet(g){
  var emo=g?g.emo:M.GEMO[0];
  sheet('<h3>'+(g?(KID?'저금통 고치기':'목표 고치기'):(KID?'새 저금통':'새 목표'))+'</h3><span class="lbl">'+(KID?'무엇을 위해 모을까요?':'이름')+'</span><input class="inp" id="gN" maxlength="24" placeholder="예: '+(KID?'새 운동화':'새 이어폰')+'" value="'+(g?esc(g.name):'')+'">'+
    '<div class="emo" id="gE">'+M.GEMO.map(function(e){return '<button type="button" data-e="'+e+'" aria-pressed="'+(e===emo)+'">'+e+'</button>'}).join('')+'</div>'+
    (KID?'<span class="lbl">얼마가 필요해요?</span><input class="inp" id="gT" inputmode="numeric" placeholder="예: 50,000" value="'+(g?g.target.toLocaleString('ko-KR'):'')+'">'
       :'<div class="f2"><input class="inp" id="gT" inputmode="numeric" placeholder="목표 금액" value="'+(g?g.target.toLocaleString('ko-KR'):'')+'"><input class="inp" id="gM" inputmode="numeric" placeholder="매달 모을 돈(선택)" value="'+(g&&g.monthly?g.monthly.toLocaleString('ko-KR'):'')+'"></div>')+
    '<div class="rowb"><button class="ghost" type="button" id="gC">'+(g?'지우기':'그만두기')+'</button><button class="go" type="button" id="gS">'+(g?'저장':'만들기')+'</button></div>');
  $('gE').onclick=function(e){var x=e.target.closest('button');if(!x)return;emo=x.dataset.e;[].forEach.call($('gE').children,function(y){y.setAttribute('aria-pressed',y===x)})};
  moneyInput($('gT'));if($('gM'))moneyInput($('gM'));
  $('gC').onclick=g?function(){var s=goalSaved(g.id);confirmSheet(esc(g.name)+(KID?' 저금통':' 목표')+jo(KID?' 저금통':' 목표','을','를')+' 지울까요?'+(s>0?'<br><small class="sub">넣어 둔 '+won(s)+'은 '+esc(acName('save'))+' 안에 그대로 남아요.'+(petWarn(g)&&'<br>')+petWarn(g)+'</small>':''),'지우기',function(){
      if(s!==0){var w=petWon(g);D.recs.push({id:nid(),t:'tag',g:g.id,a:-s,d:today(),gn:g.name});if(s>0)petMoved(false,w)}
      D.recs.forEach(function(r){if(r.g===g.id)r.gn=g.name});D.goals=D.goals.filter(function(x){return x.id!==g.id});store();render();toast('지웠어요')})}:closeSheet;
  $('gS').onclick=function(){
    var n=$('gN').value.trim(),t=num($('gT').value),m=$('gM')?num($('gM').value):0;
    if(!n){toast('이름을 적어 주세요');return}if(!(t>0)){toast(KID?'필요한 금액을 적어 주세요':'목표 금액을 적어 주세요');return}
    if(g){g.name=n;g.emo=emo;g.target=t;g.monthly=m}else D.goals.push({id:nid(),name:n,emo:emo,target:t,monthly:m});
    store();closeSheet();render();toast(g?'고쳤어요':(KID?'저금통을 만들었어요 🐷':'목표를 만들었어요'));
  };
}
/* 목표에 넣기: 모을 돈 안의 정하지 않은 돈에 이름표(tag)를 붙이거나, 다른 통에서 옮겨 오며 붙임(move+g). 꺼내기는 그 반대 */
function goalMoveSheet(gid,isIn){
  var g=goalById(gid);if(!g)return;var b=bals(),src=isIn?(freeSave(b)>0?'save':(KID?'spend':'spend')):'save',dst='save';
  var srcs=isIn?['save'].concat(acList().map(function(a){return a.id}).filter(function(x){return x!=='save'&&x!=='fixed'})):['save','spend'];
  if(!isIn)dst=KID?'save':'spend';
  function have(){return isIn?(src==='save'?freeSave(b):b[src]):goalSaved(gid)}
  function lab(id){return id==='save'?(isIn?acName('save')+' (정하지 않은 돈)':acName('save')+'에 그대로'):(isIn?acName(id):ro(acName(id)))}
  function draw(v){
    var pick=isIn?src:dst;
    sheet('<h3>'+g.emo+' '+esc(g.name)+(isIn?(KID?'에 넣기':' 모으기'):(KID?'에서 꺼내기':' 꺼내 쓰기'))+'</h3><span class="lbl">'+(isIn?'어디에 있는 돈으로?':'꺼낸 돈은 어디로?')+'</span><div class="chips" id="gsC">'+srcs.map(function(id){return '<button type="button" class="chip" data-s="'+id+'" aria-pressed="'+(id===pick)+'">'+acDef(id).ic+' '+esc(lab(id))+'</button>'}).join('')+'</div>'+
      '<p class="note">'+(isIn?esc(lab(src))+'에 '+won(have())+' 있어요.':'이 목표에 '+won(have())+' 모여 있어요.')+(isIn?'':petWarn(g))+'</p><input class="amt" id="mA" inputmode="numeric" placeholder="0원" value="'+(v||'')+'">'+
      '<div class="qk" id="mQ"><button type="button" data-v="500">+500</button><button type="button" data-v="1000">+1,000</button><button type="button" data-v="all">전부</button></div>'+
      '<p class="warn" id="mW" hidden></p><div class="rowb"><button class="ghost" type="button" id="mC">그만두기</button><button class="go" type="button" id="mS">'+(isIn?'넣기':'꺼내기')+'</button></div>');
    function sv(n){$('mA').value=n>0?n.toLocaleString('ko-KR'):'';chk()}
    function chk(){var a=num($('mA').value),h=have();$('mW').hidden=!(a>h);$('mW').textContent='있는 돈보다 많아요.';$('mS').disabled=!(a>0&&a<=h)}
    moneyInput($('mA'),chk);chk();
    $('gsC').onclick=function(e){var x=e.target.closest('button');if(!x)return;if(isIn)src=x.dataset.s;else dst=x.dataset.s;draw($('mA').value)};
    $('mQ').onclick=function(e){var x=e.target.closest('button');if(!x)return;sv(x.dataset.v==='all'?Math.max(0,have()):num($('mA').value)+(+x.dataset.v))};
    $('mC').onclick=closeSheet;
    $('mS').onclick=function(){var a=num($('mA').value);if(!(a>0&&a<=have()))return;var before=goalSaved(gid),t=today(),w=petWon(g);
      if(isIn){if(src==='save')D.recs.push({id:nid(),t:'tag',g:gid,a:a,d:t});else D.recs.push({id:nid(),t:'move',from:src,to:'save',g:gid,a:a,d:t})}
      else{if(dst==='save')D.recs.push({id:nid(),t:'tag',g:gid,a:-a,d:t});else D.recs.push({id:nid(),t:'move',from:'save',to:dst,g:gid,a:a,d:t})}
      var pm=petMoved(isIn,w);store();pm=petSay(pm);closeSheet();render();
      if(isIn&&svNew){party();toast(before<g.target&&before+a>=g.target?'목표도 다 모으고 쿠폰도 생겼어요!':'쿠폰이 생겼어요! 부모님이 확인하면 쓸 수 있어요')}else if(isIn&&before<g.target&&before+a>=g.target){party();toast('목표를 다 모았어요! 정말 잘했어요'+pm)}else toast((isIn?won(a)+(KID?'을 넣었어요':' 모았어요'):won(a)+' 꺼냈어요')+pm);
    };
  }
  if(!isIn&&KID)dst='spend';
  draw(isIn&&!KID&&g.monthly?Math.min(g.monthly,Math.max(0,have())).toLocaleString('ko-KR'):'');
}
function fixSheet(){
  sheet('<h3>매달 나가는 돈 추가</h3><input class="inp" id="fN" maxlength="20" placeholder="이름 (예: 휴대폰 요금)"><div class="f2"><input class="inp" id="fA" inputmode="numeric" placeholder="금액"><input class="inp" id="fD" inputmode="numeric" placeholder="나가는 날 (1~31)"></div>'+
    '<p class="note">이번 달 날짜가 이미 지났다면 다음 달부터 기록돼요. 이번 달 것은 적기에서 직접 적어 주세요.</p><div class="rowb"><button class="ghost" type="button" id="fC">그만두기</button><button class="go" type="button" id="fS">추가</button></div>');
  moneyInput($('fA'));$('fC').onclick=closeSheet;
  $('fS').onclick=function(){var n=$('fN').value.trim(),a=num($('fA').value),d=num($('fD').value);
    if(!n||!(a>0)||!(d>=1&&d<=31)){toast('이름, 금액, 날짜(1~31)를 모두 적어 주세요');return}
    var t=today(),cm=ym(t);D.fixed.push({id:nid(),name:n,a:a,day:d,start:dueDate(cm,d)<t?addMonth(cm,1):cm});store();closeSheet();postFixed();renderSet();toast('추가했어요')};
}

/* ── 파일 저장 ── */
var dlNS=null;try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(function(n){dlNS=n}).catch(function(){})}catch(e){}
function saveFile(name,text,type,okMsg){
  if(dlNS){dlNS.save({filename:name,data:text}).then(function(){toast(okMsg)}).catch(function(e){toast(e&&e.code==='declined'?'저장을 그만뒀어요':'이 화면에서는 파일을 저장할 수 없어요')});return}
  var blob=new Blob([text],{type:type}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000);toast(okMsg);
}
function csvText(){
  var q=function(s){s=String(s==null?'':s);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},lines=['날짜,구분,분류,통장,받는 통장,금액,메모'];
  sorted(D.recs).reverse().forEach(function(r){
    var g=r.g!=null?((goalById(r.g)||{}).name||r.gn||''):'';
    if(r.t==='in'){if(r.sp)Object.keys(r.sp).forEach(function(k){if(r.sp[k])lines.push([r.d,'들어온 돈',find(IN,r.c)[2],'',acName(k),r.sp[k],r.m].map(q).join(','))});else lines.push([r.d,'들어온 돈',find(IN,r.c)[2],'',acName(r.ac),r.a,r.m].map(q).join(','))}
    else if(r.t==='out')lines.push([r.d,'나간 돈',find(OUT,r.c)[2],acName(r.ac),'',r.a,r.m].map(q).join(','));
    else if(r.t==='move')lines.push([r.d,'옮긴 돈',g,acName(r.from),acName(r.to),r.a,r.m].map(q).join(','));
    else lines.push([r.d,r.a>0?'목표에 넣음':'목표에서 뺌',g,acName('save'),'',Math.abs(r.a),''].map(q).join(','));
  });
  return '\ufeff'+lines.join('\r\n');
}

/* ── 이벤트 ── */
function bind(){
  $('sheet').addEventListener('click',function(e){if(e.target===$('sheet'))closeSheet()});
  $('main').addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;var ds=x.dataset;
    if(ds.del){var id=+ds.del;confirmSheet('이 기록을 지울까요?','지우기',function(){D.recs=D.recs.filter(function(r){return r.id!==id});store();render();toast('지웠어요')})}
    else if(ds.ac&&(x.classList.contains('ac')||x.classList.contains('ktop')))moveSheet(ds.ac);
    else if(ds.fill){var b=bals(),need=-b[ds.fill],av=function(id){return id==='save'?freeSave(b):b[id]},from=acList().filter(function(a){return a.id!==ds.fill}).sort(function(p,q){return av(q.id)-av(p.id)})[0];if(!from||av(from.id)<=0){toast('채울 돈이 있는 '+(KID?'통':'통장')+'이 없어요. 빠진 기록이 있는지 확인해 보세요.');return}moveSheet(from.id,ds.fill,Math.min(need,av(from.id)))}
    else if(x.id==='recAll')allRecSheet();
    else if(ds.ckv)ckTap(ds.cki,+ds.ckv);
    else if(ds.ckd){ckDay=ds.ckd;renderChk()}
    else if(x.id==='ckPar'||x.id==='ckNew')ckGate();
    else if(x.id==='ckRule')ckRuleSheet();
    else if(x.id==='ckTbl')ckTable(ym(ckDay),false);
    else if(x.id==='ptOpen')openPet();
    else if(x.id==='rwKid')kidReward();
    else if(x.id==='rwPar')parentReward();
    else if(ds.gall){goalsAll=ds.gall==='1';renderGoals()}
    else if(ds.gin)goalMoveSheet(+ds.gin,true);
    else if(ds.gout)goalMoveSheet(+ds.gout,false);
    else if(ds.gedit)goalSheet(goalById(+ds.gedit));
    else if(ds.fdel){var fid=+ds.fdel;confirmSheet('이 정기 지출을 지울까요?<br><small class="sub">이미 기록된 지난 달 것은 남아요.</small>','지우기',function(){D.fixed=D.fixed.filter(function(f){return f.id!==fid});store();renderSet()})}
    else if(ds.actog){var id2=ds.actog,b2=bals();if(acOn(id2)){confirmSheet(esc(acName(id2))+jo(acName(id2),'을','를')+' 끌까요?'+(b2[id2]?'<br><small class="sub">남은 '+won(b2[id2])+'은 '+esc(ro(acName('spend')))+' 옮겨요. 매달 나가는 돈도 거기서 빠져요.</small>':''),'끄기',function(){if(b2[id2])D.recs.push({id:nid(),t:'move',from:id2,to:'spend',a:b2[id2],d:today()});D.acs[id2]=D.acs[id2]||{};D.acs[id2].off=true;store();render()})}else{D.acs[id2]=D.acs[id2]||{};D.acs[id2].off=false;store();render();toast('켰어요')}}
  });
  $('main').addEventListener('change',function(e){var t=e.target;if(t.dataset&&t.dataset.acname){var v=t.value.trim();D.acs[t.dataset.acname]=D.acs[t.dataset.acname]||{};if(v&&v!==acDef(t.dataset.acname).name)D.acs[t.dataset.acname].name=v;else delete D.acs[t.dataset.acname].name;store();toast('이름을 바꿨어요')}});
  $('kind').onclick=function(e){var x=e.target.closest('button');if(!x)return;kind=x.dataset.k;acTouched=false;renderAdd()};
  $('cats').onclick=function(e){var x=e.target.closest('button');if(!x)return;cat=x.dataset.c;renderAdd()};
  $('acChips').onclick=function(e){var x=e.target.closest('button');if(!x)return;if(x.dataset.sm){splitMode=x.dataset.sm}else{acSel=x.dataset.ac;acTouched=true}renderAdd()};
  $('acChips2').onclick=function(e){var x=e.target.closest('button');if(!x)return;acTo=x.dataset.to;renderAdd()};
  $('quick').onclick=function(e){var x=e.target.closest('button');if(!x)return;var v=+x.dataset.v;setAmt(v?amtVal()+v:0)};
  $('amt').oninput=function(){setAmt(amtVal())};
  $('save').onclick=saveRec;
  $('day').addEventListener('change',function(){dayPick=!!this.value});$('day').addEventListener('blur',dayTick);
  setInterval(function(){if(document.activeElement!==$('day'))dayTick()},30000); /* 화면을 켜 둔 채 자정이 지날 때. 날짜를 고르는 중에는 기다림 */
  $('newGoal').onclick=function(){goalSheet(null)};
  $('bk').onclick=function(){saveFile(M.file+'-기록-'+today()+'.json',JSON.stringify(D,null,1),'application/json','기록 파일을 저장했어요')};
  $('rs').onclick=function(){$('rsF').value='';$('rsF').click()};
  $('rsF').onchange=function(){var f=this.files[0];if(!f)return;var rd=new FileReader();
    rd.onload=function(){try{var d=JSON.parse(rd.result);if(!d||!Array.isArray(d.recs)||(d.mode&&d.mode!==MODE))throw 0;
      confirmSheet('파일의 기록 '+d.recs.length+'개로 바꿀까요?<br><small class="sub">지금 휴대폰의 기록은 없어져요.</small>','바꾸기',function(){if(SY)SY.hold('기록 파일 되살리기');var pr=D.par,pk=D.ck,pp=D.pet;delete d.game;/* 3.0·3.1 파일에 든 장날 게임 기록은 쓰지 않음 */if(KID){var fp=d.par;d.par=null;D=migrate(d);if(fp)D.par=mergePar(pr,fp);else{D.par=fixPar(pr);D.par.lvl=Math.max(D.par.lvl,tagged())}if(D.par.sv.on&&!(fp&&fp.sv&&fp.sv.on))D.par.sv.lvl=Math.max(D.par.sv.lvl,tagged());/* 되살리기만으로 쿠폰이 생기지 않게 */pk=pr.pin||pr.kp?mergeCk(pk,D.ck):mergeCk(D.ck,pk);if(pk)D.ck=pk;pp=mergePet(pp,D.pet);if(pp)D.pet=pp}else D=migrate(d);store();render();toast('기록을 되살렸어요')})
    }catch(e){toast(M.title+' 기록 파일이 아니에요')}};rd.readAsText(f)};
  WIPE=wipe;function wipe(){confirmSheet('모든 기록을 지울까요?','모두 지우기',function(){confirmSheet('정말 지울까요? 되돌릴 수 없어요.','네, 지워요',function(){if(SY)SY.hold('모두 지우기');if(LK)LK.leave();D=blank();if(KID)try{localStorage.removeItem('ydn-kids-game-v1');/* 3.1까지 있던 장날 게임 기록 */localStorage.removeItem(GKEY)}catch(e){}store();render();toast('처음 상태로 돌렸어요')})})}
  /* 부모님 번호가 있으면 번호를 넣어야 모두 지울 수 있음(지우고 번호를 새로 정하는 것을 막음) */
  $('wipe').onclick=function(){if(KID&&D.par.kp)lkLoad(function(l){l.gate('모두 지우려면 부모님 허락이 필요해요','w')});else if(KID&&D.par.pin)pinAsk('모두 지우려면 부모님 번호가 필요해요',wipe);else wipe()};
  if(KID){
    $('gmOpen').onclick=openGame;window.addEventListener('popstate',function(){if(pet){if(pet.back())try{history.pushState({p:1},'')}catch(e){}else closePet(true);return}if(game&&game.back()){try{history.pushState({g:1},'')}catch(e){}return}closeGame(true)});
    $('spS').onclick=function(){var s={},t=0;M.acs.forEach(function(a){s[a.id]=num($('sp_'+a.id).value);t+=s[a.id]});if(t!==100){toast('더해서 100이 되게 해 주세요 (지금 '+t+')');return}D.split=s;store();toast('비율을 저장했어요')};
  }else{
    $('allowBtn').onclick=function(){var cs=cycleStartOf(D);D.recs.push({id:nid(),t:'in',a:D.allow.a,c:'allow',m:'',d:cs,ac:'inbox'});store();render();toast('용돈 '+won(D.allow.a)+' 기록했어요')};
    $('mPrev').onclick=function(){lkM=addMonth(lkM,-1);renderLook()};
    $('mNext').onclick=function(){lkM=addMonth(lkM,1);renderLook()};
    moneyInput($('alA'));
    $('alS').onclick=function(){var a=num($('alA').value),d=num($('alD').value);if(d&&(d<1||d>31)){toast('받는 날은 1~31 사이로 적어 주세요');return}
      var first=!(D.allow.day>=1);D.allow={a:a,day:d};var cs=cycleStartOf(D);if(first&&cs&&allowGot(cs))D.plans[cs]=D.plans[cs]||'set';store();renderSet();toast('저장했어요')};
    $('fxAdd').onclick=fixSheet;
    $('csv').onclick=function(){saveFile(M.file+'-표-'+today()+'.csv',csvText(),'text/csv','표 파일을 저장했어요')};
  }
  if(KID)$('kidChart').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;if(x.dataset.kv)kidView=x.dataset.kv;else if(x.dataset.kmore)kidMore=!kidMore;else return;$('kidChart').innerHTML=kidChartHtml();fitRecent()});
  /* 2.6: 화면 크기가 바뀌면(돌리기 등) 다시 맞춤. 글자를 적는 중(키보드가 올라온 때)에는 그대로 둠 */
  if(KID){var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;if(cur==='home'||cur==='goal'||cur==='chk')render()},150)});
    $('memo').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();this.blur()}})}
  $('nav').onclick=function(e){var x=e.target.closest('button');if(x)go(x.dataset.v)};
  document.addEventListener('visibilitychange',function(){if(document.hidden){if(pOpen)closeSheet()}else render()});
}
var cur='home';
/* PC의 넓은 화면(등록한 PC, 너비 1000px 이상): 메뉴가 왼쪽에 서고, 첫 화면과 적기가 나란히 나옴. 모양은 app.css 맨 아래 .pcw */
function duo(v){return v==='home'||v==='add'}
function wdSet(){var w=REG&&!!PCQ&&PCQ.matches;if(w===WD)return;WD=w;document.documentElement.classList.toggle('pcw',w);$('nav').dataset.t=M.title;go(cur)}
function go(v){cur=v;M.tabs.forEach(function(t){$('v-'+t[0]).hidden=!(t[0]===v||WD&&duo(v)&&duo(t[0]))});$('main').className=WD&&duo(v)?'two':'';
  [].forEach.call($('nav').children,function(x){if(x.dataset.v===v)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  $('main').scrollTop=0;render()}
function render(){postFixed();rewardBadges();dayTick();if(WD&&duo(cur)){renderHome();renderAdd()}else if(cur==='home')renderHome();else if(cur==='add')renderAdd();else if(cur==='look')renderLook();else if(cur==='goal')renderGoals();else if(cur==='chk')renderChk();else renderSet();if(pet)pet.sync()}

/* ── 시작 ── */
D=load();build();bind();
dayTick();
var framed=false;try{framed=window.self!==window.top}catch(e){framed=true}
if(framed&&canSave){$('nos').textContent='미리 보기 화면이에요. 기록이 오래 남지 않을 수 있고, 파일 저장은 막힐 수 있어요.';$('nos').hidden=false}
if(!canSave)$('nos').hidden=false;
render();
/* ── 동기화(student/sync.js) ── 등록한 기기에서만 부름. 등록은 맨 아래 버전 줄을 이어서 일곱 번 누르면 나오는 창에서. 창은 누구나 열 수 있지만 서버가 받는 열쇠가 없으면 아무 일도 일어나지 않음 */
var UA=navigator.userAgent,PCU=!/Android|iPhone|iPad|iPod/i.test(UA)&&!(navigator.maxTouchPoints>1&&/Macintosh/.test(UA));
function syB(){return{$:$,esc:esc,won:won,toast:toast,sheet:sheet,closeSheet:closeSheet,confirm:confirmSheet,render:render,key:KEY,app:MODE,sb:SB,pc:PCU,pu:CFG.pu||'https://yudonomi-push.yudonomi.workers.dev',norm:migrate,
  get D(){return D},set:function(d){D=d},ok:function(){return canSave},get reg(){return REG},setReg:function(){REG=regOn();wdSet()},
  tick:function(){if(!KID)return;var n=D.par.cps.length,p=JSON.stringify(D.pet);saveTick();petTick();if(D.par.cps.length>n||JSON.stringify(D.pet)!==p){store();render()}},
  ckj:mergeCk,ptj:mergePet,own:function(){var p=D.par;return !!(D.ck||D.pet||D.recs.length||D.goals.length||D.fixed.length||D.allow.a>0||p&&(p.pin||p.kp||p.on||p.cps.length))},
  /* 등록을 끊은 뒤에는 다시 1씩 올라가는 번호를 씀. 지금 있는 번호보다 뒤에서 시작 */
  setSeq:function(){D.recs.concat(D.goals,D.fixed).forEach(function(x){if(x.id>=D.seq)D.seq=x.id+1});try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}},
  line:function(r){return mdy(r.d)+' '+(r.m||(r.t==='in'?find(INA,r.c)[2]:r.t==='out'?find(OUT,r.c)[2]:'옮긴 돈'))+' '+won(Math.abs(r.a))}}}
function syLoad(ok){if(SY){if(ok)ok(SY);return}var s=document.createElement('script');s.src=SRC.replace('app.js','sync.js');s.onload=function(){SY=SY||window.ydnSync(syB());if(ok)ok(SY)};s.onerror=function(){s.remove();if(ok)toast('인터넷에 연결한 뒤 다시 눌러 주세요')};document.head.appendChild(s)}
if(SRC){(function(){var n=0,t=0;$('verN').addEventListener('click',function(){var w=Date.now();n=w-t<900?n+1:1;t=w;if(n===7){n=0;syLoad(function(y){y.register()})}})})()}
if(PCQ&&PCQ.addEventListener)PCQ.addEventListener('change',wdSet);
if(REG){wdSet();if(SRC)syLoad()}
/* ── 부모님 휴대폰에서 허락하기(4.2, student/okc.js · ask.js) ── 등록했거나 부모님 창에서 '시작하기'를 누른 휴대폰에서만 부름
   famItems = 허락을 기다리는 것. key는 이 휴대폰에서만 쓰는 이름이고 아이가 적은 것과 금액이 들어 있어, 바꾸면 다른 것이 됨 */
function famItems(){
  if(!KID)return[];
  return D.par.cps.filter(function(c){return c.s==='asked'}).map(function(c){return c.k==='s'?{key:'cp|'+c.u,y:'sv',d:c.d,p:c.p,r:c.r}:{key:'cp|'+c.u,y:'cp',d:c.d,p:c.p,r:c.r}}).concat(
    ckWait().map(function(k){var d=k.slice(0,10),x=ckIt(k.slice(11)),c=D.ck.c[k];return{key:'ck|'+k+'|'+c.k+'|'+c.a+'|'+(c.q||'')+'|'+x.n,y:'ck',d:d,n:x.n+(c.q?' '+c.q+'번':''),t:x.t&&!(x.m==='f'&&ckSkip(x,d))?x.t:'',k:x.k,q:c.k,a:c.a,o:ckOpts(x,c).map(function(o){return o[0]}),w:ckWant(x,c)}})).slice(0,200).concat(famGive());
}
/* 부모님이 돈을 준 뒤에 누르는 것(4.2). 준 돈의 이름에는 지금까지 준 횟수가 들어 있어, 한 번 적으면 전의 답은 쓰이지 않음 */
function famGive(){
  var L=[],a=ckDue(),x=matchNow(),g;if(a>0)L.push({key:'pay|'+D.ck.py.length,y:'pay',a:a});
  if(x.a>0){g=matchGoal();L.push({key:'mt|'+D.par.lvl+'|'+x.a,y:'mt',a:x.a,b:x.base,g:g?g.name:''})}
  return L;
}
/* 부모님의 답을 적음. 그사이 번호로 허락했거나 달라진 것은 건너뜀 */
function famApply(L,quiet){
  var n=0,miss=0,I={};famItems().forEach(function(x){I[x.key]=x});
  /* 허락을 먼저 적고 준 돈을 적음(허락하면 줄 돈이 달라지므로) */
  L.sort(function(a,b){return (a.key.slice(0,2)==='pa')-(b.key.slice(0,2)==='pa')}).forEach(function(a){var x=I[a.key],c,v=a.v;if(!x)return;
    if(x.y==='pay'){if(typeof v==='number'&&Math.floor(v)===v&&ckPay('',v))n++;else miss=1;return}
    if(x.y==='mt'){if(matchNow().a!==x.a){miss=1;return}if(v===1)matchPay();else if(v===0)matchSkip();else return;n++;return}
    if(x.y==='ck'){if(typeof v!=='number'||!isFinite(v))return;v=Math.round(v);c=D.ck.c[a.key.split('|').slice(1,3).join('|')];c.v=x.k==='f'?Math.max(-1e6,Math.min(0,v)):Math.max(0,Math.min(1e6,v));n++}
    else{c=cpBy(a.key.slice(3));if(v===1){c.s='ready';c.e=today()}else if(v===0){if(c.k==='s')D.par.cps=D.par.cps.filter(function(z){return z!==c});else c.s='open'}else return;n++}});
  if(n||miss){store();if(!canSave)return false;render();if(!quiet)toast(n?'부모님이 '+n+'개를 확인했어요':'금액이 그사이 바뀌어서 부모님께 다시 여쭤봐요')}return true;
}
function lkB(){return{$:$,toast:toast,sheet:sheet,closeSheet:closeSheet,ask:pAsk,back:parentHome,esc:esc,won:won,src:SRC,key:KEY,items:famItems,apply:famApply,open:function(){return pOpen},kp:function(){return D.par.kp||null},
  payKey:function(){return D.ck?'pay|'+D.ck.py.length:''},enter:function(w){pOpen=true;if(w==='wipe')WIPE();else if(w==='ck')ckParent();else parentHome()},
  adopt:function(k){D.par.kp=k;D.par.pin=null;D.par.bad={n:0,t:0};pOpen=false;store();render()},log:function(){plog('p');store()},
  unlink:function(done){if(!pOpen){closeSheet();return}pinNew(function(){delete D.par.kp;store();done();parentHome()});$('pC').onclick=parentHome},
  due:ckDue}}
function lkLoad(ok){
  if(LK){if(ok)ok(LK);return}
  (function next(l){if(!l.length){LK=LK||window.ydnAsk(lkB());if(ok)ok(LK);return}var s=document.createElement('script');s.src=SRC.replace('app.js',l[0]);s.onload=function(){next(l.slice(1))};s.onerror=function(){s.remove();if(ok)toast('인터넷에 연결한 뒤 다시 눌러 주세요')};document.head.appendChild(s)})(['okc.js','ask.js']);
}
/* 부모님을 등록한 휴대폰이면 번호 대신 QR로 허락받는 창 */
function askOn(){
  if(D.par.kp){lkLoad(function(l){l.home()});return true}return false;
}
var came=/^#ok=/.test(location.hash);/* 부모님의 허락 QR로 열림 */
if(KID&&SRC){try{localStorage.removeItem(KEY+'-fam');/* 4.1의 연결 정보 */if(D.par.kp)lkLoad();
  /* 휴대폰 기본 카메라로 부모님 QR을 찍음 */
  if(came){var okT=decodeURIComponent(location.hash.slice(4));history.replaceState(null,'',location.pathname);lkLoad(function(l){l.come(okT)})}}catch(e){}}
/* ── 어린이: 설치 (4.3) ── 원본의 '앱 주소 보내기'와 설치 안내(introTxt)를 어린이판에 맞춘 것. 원본의 휴대폰 메뉴 이름을 고치면 여기도 고침
   보내는 것은 앱 주소가 든 글뿐이고 기록이나 열쇠는 넣지 않음. 안내는 설치하지 않은 휴대폰의 브라우저에서, 적은 것이 없을 때만 나옴 */
if(KID){(function(){
  var url=location.origin+location.pathname.replace(/index\.html$/,''),ios=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,and=/Android/.test(UA),
    app=navigator.standalone===true||!!window.matchMedia&&matchMedia('(display-mode: standalone)').matches,kko=/KAKAOTALK/i.test(UA),inapp=kko||/NAVER\(|Instagram|FBAN|FBAV|\bLine\//i.test(UA),
    saf=!inapp&&!/CriOS|FxiOS|EdgiOS|OPT\/|Whale|GSA\//.test(UA),iv=+(/Version\/(\d+)/.exec(UA)||[])[1]||0,ev=null;
  function copy(t,ok){function no(){sheet('<h3>아래 글을 길게 눌러 복사해 주세요</h3><p class="inu">'+esc(t).replace(/\n/g,'<br>')+'</p><button class="ghost" type="button" id="inC">닫기</button>');$('inC').onclick=closeSheet}
    try{navigator.clipboard.writeText(t).then(function(){toast(ok)},no)}catch(e){no()}}
  $('shA').onclick=function(){var t='유돈노미 어린이\n용돈을 적고 저금통에 모으는 어린이 앱이에요. 아래 주소를 누르면 설치 방법이 나와요.\n'+url;
    /* 글 하나로만 보냄: 주소를 따로 넘기면 받는 앱에 따라 글이나 주소 한쪽이 빠질 수 있음(원본과 같음) */
    if(navigator.share)navigator.share({text:t}).catch(function(e){if(!e||e.name!=='AbortError')copy(t,'보내는 글을 복사했어요. 붙여넣어 보내 주세요')});else copy(t,'보내는 글을 복사했어요. 붙여넣어 보내 주세요')};
  if(app||framed||!(ios||and)||came||syB().own())return;
  function steps(l){return '<ol class="ins">'+l.map(function(x){return '<li><span>'+x[0]+(x[1]?'<small>'+x[1]+'</small>':'')+'</span></li>'}).join('')+'</ol>'}
  function guide(){var h,br=ios?'Safari':'크롬';
    if(kko)h='<h3>한 번만 더 누르면 돼요</h3><button class="go" type="button" data-in="out">설치하러 가기</button><p class="note">안 열리면 '+(ios?'오른쪽 아래 공유 버튼 → Safari를 눌러 주세요.':'오른쪽 아래 점 세 개(⋮) → \'다른 브라우저로 열기\'를 눌러 주세요.')+'</p>';
    else if(inapp)h='<h3>먼저 '+br+'로 열어 주세요</h3><p class="note">주소를 복사해서 '+br+' 주소창에 붙여넣어 주세요.</p><button class="go" type="button" data-in="cp">앱 주소 복사</button>';
    else if(ios)h='<h3>홈 화면에 앱을 설치해요</h3>'+steps((saf&&iv>=26&&/iPhone|iPod/.test(UA)?[['오른쪽 아래 <b>점 세 개</b>','없으면 다음부터 하세요']]:[]).concat([[saf?'<b>공유</b> 버튼 (네모에서 위로 나온 화살표)':'주소창 옆 <b>공유</b> 버튼'],['<b>홈 화면에 추가</b>','아래로 내리면 있어요'],['<b>추가</b>',iv>=26?'\'웹 앱으로 열기\'는 켜 둔 채로 눌러요':'']]));
    else if(ev)h='<h3>홈 화면에 앱을 설치해요</h3><button class="go" type="button" data-in="inst">설치하기</button>';
    else h='<h3>홈 화면에 앱을 설치해요</h3>'+steps(/SamsungBrowser/.test(UA)?[['오른쪽 아래 <b>메뉴</b> (줄 세 개)'],['<b>현재 페이지 추가</b> → <b>홈 화면</b>'],['<b>추가</b>']]:[['주소창 오른쪽 <b>점 세 개</b>'],['<b>설치 및 바로가기 만들기</b>','없으면 \'홈 화면에 추가\''],['<b>설치</b>']]);
    sheet('<div id="insG">'+h+(inapp?'':'<p class="note"><b>기록은 홈 화면의 유돈노미 어린이에서 적어요.</b>'+(ios?' 여기에 적은 기록은 옮겨지지 않아요.':'')+'</p>')+'<button class="ghost" type="button" data-in="x">닫기</button></div>');
    $('insG').onclick=function(e){var b=e.target.closest('[data-in]'),k=b&&b.dataset.in;if(k==='x')closeSheet();if(k==='cp')copy(url,'앱 주소를 복사했어요');if(k==='out')out();if(k==='inst'&&ev){var v=ev;ev=null;v.prompt();if($('insG'))guide()}}}
  /* 카카오톡 → 휴대폰의 기본 브라우저. 안 넘어가면 안내 창의 버튼과 방법으로 */
  function out(){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(url)}
  window.addEventListener('beforeinstallprompt',function(e){ev=e;if($('insG'))guide()});
  window.addEventListener('appinstalled',function(){ev=null;if($('insG'))closeSheet();toast('설치했어요. 홈 화면 아이콘으로 열어 주세요')});
  guide();
  if(kko){var g=0;try{if(!sessionStorage.getItem(KEY+'-out')){sessionStorage.setItem(KEY+'-out','1');g=1}}catch(e){}if(g)window.addEventListener('load',function(){setTimeout(out,100)})}
})()}
window.__ydn={LK:function(){return LK},famItems:famItems,SY:function(){return SY},D:function(){return D},bals:bals,monthStat:monthStat,tagged:tagged,matchNow:matchNow,saveNow:saveNow,ckDue:ckDue,ckSum:ckSum,mergeCk:mergeCk,fixCk:fixCk,mergePet:mergePet,fixPet:fixPet,petGet:petGet,pet:function(){return pet},spendable:spendable,render:render,freeSave:function(){return freeSave()},goalSaved:goalSaved,mode:MODE};
})();
