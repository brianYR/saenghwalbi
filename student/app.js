/* 유돈노미 학생판 공통 코드 (student-2.6)
   어린이(kids/, 12세 이하)와 청소년(teen/, 18세 이하)이 이 파일 하나를 함께 씁니다. 두 판의 차이는 아래 MODES에만 둡니다.
   유돈노미 원본(맨 위 index.html)과 코드는 나누지 않고, 색과 '통장은 나누고 쓸 돈은 한 숫자로' 생각만 따릅니다.
   - 어린이: 통 2개(쓸 돈 · 모을 돈). 용돈을 받으면 정해 둔 비율로 나눠 넣음. 선물은 저금통 목표로 모아서 꺼내 씀
     (2.1, 12-30 Brian 결정: '나눌 돈' 통을 뺌. 예전 나눌 돈 기록과 돈은 모을 돈으로 옮김)
   - 청소년: 통장 4개(받는 · 쓰는 · 고정 · 모으는). 용돈 날에 '옮길 돈'을 알려 주고, 쓸 돈 한 숫자를 보여 줌
   기록은 휴대폰 안 localStorage에만 둡니다(어린이 'ydn-kids-v1', 청소년 'ydn-teen-v1'. 안의 v가 판 번호). */
(function(){
'use strict';
var MODES={
  kids:{key:'ydn-kids-v1',ver:'kids-2.6',title:'유돈노미 어린이',kid:true,file:'유돈노미어린이',
    acs:[{id:'spend',ic:'🛍️',name:'쓸 돈',role:'바로 쓰는 돈'},{id:'save',ic:'🐷',name:'모을 돈',role:'저금통에 모으는 돈'}],split:{spend:70,save:30},
    OUT:[['snack','🍪','간식'],['school','✏️','학용품'],['play','🎮','놀이'],['gift','🎁','선물'],['etc','📦','기타']],
    IN:[['allow','💰','용돈'],['present','🧧','세뱃돈·선물'],['help','👍','심부름'],['etc','📦','기타']],
    catAc:{},inAc:'spend',outAc:'spend',
    GEMO:['🎮','🧸','📚','⚽','🎨','🚲','🎧','👟','🎁','🐶'],
    tabs:[['home','🏠','내 돈'],['add','✏️','적기'],['goal','🐷','저금통'],['set','👪','부모님']],
    kinds:[['in','💰 받았어요'],['out','🛒 썼어요']],quick:[100,500,1000,5000,10000]},
  teen:{key:'ydn-teen-v1',ver:'teen-2.3',title:'유돈노미 청소년',kid:false,file:'유돈노미청소년',
    acs:[{id:'inbox',ic:'📥',name:'받는 통장',role:'용돈·알바가 들어오는 곳'},{id:'spend',ic:'💳',name:'쓰는 통장',role:'체크카드로 매일 쓰는 돈'},{id:'fixed',ic:'📱',name:'고정 소비 통장',role:'휴대폰·구독이 빠지는 곳',opt:true},{id:'save',ic:'🎯',name:'모으는 통장',role:'목표를 위해 모으는 돈'}],
    OUT:[['food','🍔','식비·간식'],['move','🚌','교통'],['study','📚','학용품·책'],['look','👕','옷·꾸미기'],['fun','🎬','놀이·문화'],['game','🎮','게임·앱'],['gift','🎁','선물·경조'],['sub','📱','통신·구독'],['etc','📦','기타']],
    IN:[['allow','💰','용돈'],['job','💼','아르바이트'],['got','🧧','받은 돈'],['etc','📦','기타']],
    catAc:{sub:'fixed'},inAc:'inbox',outAc:'spend',
    GEMO:['🎯','📱','🎧','👟','💻','✈️','🎮','📚','🎁','🏦'],
    tabs:[['home','🏠','쓸 돈'],['add','✏️','적기'],['look','📊','살펴보기'],['goal','🎯','목표'],['set','⚙️','설정']],
    kinds:[['in','들어온 돈'],['out','나간 돈'],['move','옮긴 돈']],quick:[1000,5000,10000,50000]}
};
var CFG=window.YDN_CFG||{mode:'teen'},MODE=MODES[CFG.mode]?CFG.mode:'teen',M=MODES[MODE],KEY=M.key,KID=M.kid;
var OUT=M.OUT,IN=M.IN;
var canSave=true,D;

/* ── 저장 ── */
function blank(){return{v:2,mode:MODE,recs:[],goals:[],acs:{},split:M.split||{},fixed:[],posted:{},allow:{a:0,day:0},plans:{},seq:1}}
function fill(d){var b=blank();for(var k in b)if(d[k]==null)d[k]=b[k];return d}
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
function store(){if(!canSave)return;try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){canSave=false;$('nos').hidden=false}}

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
function nid(){return D.seq++}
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
function gPart(r){if(r.g==null)return 0;if(r.t==='tag')return r.a;if(r.t==='move')return r.to==='save'?r.a:r.from==='save'?-r.a:0;return 0}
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
  var arr=isOut?OUT:IN,cats=isOut?st.cats:st.icats,tot=isOut?st.out:st.inn;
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
    '<div class="card hero kcard"><button type="button" class="ktop" id="kTop" data-ac="spend"></button><div class="acs" id="acs"></div>'+
    '<div class="ksep"></div><div id="kidChart"></div></div><div id="alerts"></div>'+
    '<div class="kh3"><h3>최근 기록</h3><button class="kmore" id="recAll" type="button" hidden></button></div><div class="list" id="recent"></div><p class="note" id="moLine"></p>'
   :'<div class="card hero"><div class="row"><span style="font-weight:700">더 쓸 수 있는 돈</span><span class="st" id="stTag"></span></div><div class="big" id="spend">0원</div><div class="sub" id="daily"></div><div class="calc" id="calc"></div></div>'+
    '<button class="go" id="allowBtn" type="button" hidden></button><div id="alerts"></div>'+
    '<h3>내 통장</h3><div class="acs" id="acs"></div>'+
    '<div class="card wk" style="margin-top:12px"><div class="row"><b>이번 주</b><span class="sub" id="wkRange"></span></div><div id="wk"></div></div>'+
    '<h3>최근 기록</h3><div class="list" id="recent"></div>';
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
  sec.goal='<h2>'+(KID?'저금통':'모으기 목표')+'</h2><div class="card" id="saveHead"></div><div id="goals" style="margin-top:12px"></div>'+
    '<button class="ghost" id="newGoal" type="button">+ '+(KID?'새 저금통 만들기':'새 목표 만들기')+'</button>'+
    (KID?'<details class="kdet"><summary>ⓘ 저금통은 이렇게 써요</summary>':'')+'<p class="note">'+(KID?'저금통에 넣은 돈은 🐷 모을 돈 안에 이름표를 붙여 두는 거예요. 꺼내면 모을 돈이나 쓸 돈으로 돌아와요.<br>🎁 선물을 사고 싶으면 \'친구 생일 선물\' 같은 저금통을 만들어 모은 뒤, 꺼내기로 쓸 돈에 옮겨서 쓰면 돼요.':'목표에 \'매달 모을 돈\'을 정하면, 용돈 날 옮길 돈에 들어가고, 이번 달에 아직 못 모은 만큼은 더 쓸 수 있는 돈에서 미리 빼고 보여 드려요.')+'</p>'+(KID?'</details>':'');
  sec.set=KID?
    '<h2>부모님과 함께</h2><div class="card"><b>용돈 나누는 비율</b><p class="note" style="margin-top:4px">용돈을 받으면 이 비율대로 두 통에 나눠 넣어요. 더해서 100이 되게 정해 주세요.</p>'+
    /* 2.6: 한 화면에 들어가게 비율 칸과 저장 버튼, 파일 버튼 두 개를 한 줄로 */
    '<div class="f3 ksp">'+M.acs.map(function(a){return '<div><label for="sp_'+a.id+'">'+a.ic+' '+a.name+' %</label><input class="inp" id="sp_'+a.id+'" inputmode="numeric"></div>'}).join('')+'<button class="ghost" id="spS" type="button">비율 저장</button></div></div>'+
    '<div class="card"><b>기록 지키기</b><p class="note" style="margin-top:4px">기록은 이 휴대폰 안에만 있어요. 휴대폰을 바꾸거나 앱을 지우기 전에 파일로 저장해 두세요.</p><div class="rowb"><button class="ghost" id="bk" type="button">기록 파일로 저장하기</button><button class="ghost" id="rs" type="button">기록 파일 되살리기</button></div></div>'+
    '<div class="card"><div class="khr"><b>처음부터 다시</b><button class="ghost" id="wipe" type="button">모두 지우기</button></div><p class="note" style="margin-top:4px">기록과 저금통을 모두 지워요. 되돌릴 수 없으니 먼저 파일로 저장해 두세요.</p></div>'
   :'<h2>설정</h2><div class="card"><b>매달 받는 용돈</b><div class="f2"><input class="inp" id="alA" inputmode="numeric" placeholder="금액 (예: 100,000)"><input class="inp" id="alD" inputmode="numeric" placeholder="받는 날 (1~31)"></div><button class="ghost" id="alS" type="button">저장</button>'+
    '<p class="note">용돈은 📥 받는 통장으로 들어와요. 받는 날을 정하면 그날 옮길 돈을 알려 드리고, \'다음 용돈까지 하루 얼마\'로 보여 드려요.</p></div>'+
    '<div class="card"><b>내 통장</b><p class="note" style="margin-top:4px">통장이 실제로 따로 없어도 돼요. 앱 안에서 돈을 나눠 두는 칸으로 써도 됩니다. 이름을 실제 통장 이름으로 바꿔도 좋아요.</p><div id="acSet" style="margin-top:6px"></div></div>'+
    '<div class="card"><b>용돈 날 옮길 돈</b><p class="note" style="margin-top:4px">'+esc(acName('fixed'))+'에는 매달 나가는 돈, 모으는 통장에는 목표마다 매달 모을 돈, 쓰는 통장에는 나머지를 옮겨요.</p><div id="planSet" style="margin-top:6px"></div></div>'+
    '<div class="card"><b>매달 나가는 돈</b><p class="note" style="margin-top:4px">휴대폰 요금, 구독처럼 내가 내는 돈. 정한 날이 되면 '+esc(acName('fixed'))+'에서 저절로 기록돼요.</p><div id="fxList" style="margin-top:8px"></div><button class="ghost" id="fxAdd" type="button">+ 추가</button></div>'+
    '<div class="card"><b>기록 지키기</b><p class="note" style="margin-top:4px">기록은 이 휴대폰 안에만 있어요. 휴대폰을 바꾸기 전에 파일로 저장해 두세요.</p><button class="ghost" id="bk" type="button">기록 파일로 저장 (되살리기용)</button><button class="ghost" id="rs" type="button">기록 파일 되살리기</button><button class="ghost" id="csv" type="button">엑셀로 볼 표(CSV) 저장</button></div>'+
    '<div class="card"><b>처음부터 다시</b><button class="ghost" id="wipe" type="button">모든 기록 지우기</button></div>';
  sec.set+='<input type="file" id="rsF" accept=".json,application/json" hidden><p class="note">'+M.title+' '+M.ver+' · '+(KID?'12세 이하용':'18세 이하용')+'</p>';
  $('app').innerHTML='<main id="main">'+M.tabs.map(function(t){return '<section id="v-'+t[0]+'"'+(t[0]==='home'?'':' hidden')+'>'+sec[t[0]]+'</section>'}).join('')+'</main>'+
    '<div class="nos" id="nos" hidden>이 화면에서는 기록이 저장되지 않아요. 홈 화면에 앱으로 추가해서 써 주세요.</div>'+
    '<nav id="nav">'+M.tabs.map(function(t,i){return '<button type="button" data-v="'+t[0]+'"'+(i?'':' aria-current="page"')+'><i>'+t[1]+'</i>'+t[2]+'</button>'}).join('')+'</nav>'+
    '<div class="toast" id="toast" role="status"></div><div class="party" id="party">🎉</div><div class="sheet" id="sheet" hidden><div class="sbox" id="sbox" role="dialog" aria-modal="true"></div></div>';
}

var toastT;
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on')},2200)}
function party(){var p=$('party');p.classList.add('on');setTimeout(function(){p.classList.remove('on')},1400)}

/* ── 기록 한 줄 ── */
function recLine(r){
  var ic,name,cls='',sign='',sm=mdy(r.d);
  if(r.t==='in'){var c=find(IN,r.c);ic=c[1];name=r.m||c[2];cls='plus';sign='+ ';
    sm+=r.sp?' · '+Object.keys(r.sp).filter(function(k){return r.sp[k]}).map(function(k){return acName(k)+' '+won(r.sp[k])}).join(', '):' · '+acName(r.ac)+'에'}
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
  var r=sorted(D.recs).slice(0,KID?15:12);
  $('recent').innerHTML=r.length?r.map(recLine).join(''):'<div class="empty">'+(KID?'아직 기록이 없어요.<br>용돈을 받거나 쓰면 ✏️ 적기에서 적어요.':'아직 기록이 없어요. 설정에서 용돈을 정하고, 적기에서 첫 기록을 남겨 보세요.')+'</div>';
}
/* 2.6 어린이: 최근 기록은 화면에 들어가는 만큼만(최대 15개) 보이고, 나머지는 '기록 모두 보기'로 봄. 1개도 안 들어가는 작은 화면에서는 밀어서 봄 */
function overflows(){var m=$('main');return m.clientHeight>0&&m.scrollHeight>m.clientHeight+1}
function fitRecent(){
  var all=sorted(D.recs),n=all.length,k=Math.min(n,15),btn=$('recAll');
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
function saveRec(){
  var a=amtVal();if(!(a>0))return;var d=$('day').value||today(),r={id:nid(),t:kind,a:a,m:$('memo').value.trim(),d:d};
  if(kind==='move'){r.from=acSel;r.to=acTo;delete r.m;if($('memo').value.trim())r.m=$('memo').value.trim()}
  else{r.c=cat;if(kind==='in'&&KID&&splitMode==='rule')r.sp=splitOf(a);else r.ac=kind==='in'&&KID?splitMode:acSel}
  D.recs.push(r);store();
  $('amt').value='';$('memo').value='';$('day').value=today();acTouched=false;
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
  $('saveHead').innerHTML='<div class="row"><b>'+acDef('save').ic+' '+esc(acName('save'))+'</b><b class="num">'+won(b.save)+'</b></div><div class="row sub"><span>'+(KID?'저금통에 넣은 돈':'목표에 넣은 돈')+'</span><span class="num">'+won(tg)+'</span></div><div class="row sub"><span>아직 정하지 않은 돈</span><span class="num">'+won(fs)+'</span></div>';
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

/* ── 창(sheet) ── */
function sheet(html){$('sbox').onclick=null;$('sbox').innerHTML=html;$('sheet').hidden=false}
function closeSheet(){$('sheet').hidden=true;$('sbox').innerHTML='';$('sbox').onclick=null}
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
  $('gC').onclick=g?function(){var s=goalSaved(g.id);confirmSheet(esc(g.name)+(KID?' 저금통':' 목표')+jo(KID?' 저금통':' 목표','을','를')+' 지울까요?'+(s>0?'<br><small class="sub">넣어 둔 '+won(s)+'은 '+esc(acName('save'))+' 안에 그대로 남아요.</small>':''),'지우기',function(){
      if(s!==0)D.recs.push({id:nid(),t:'tag',g:g.id,a:-s,d:today(),gn:g.name});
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
      '<p class="note">'+(isIn?esc(lab(src))+'에 '+won(have())+' 있어요.':'이 목표에 '+won(have())+' 모여 있어요.')+'</p><input class="amt" id="mA" inputmode="numeric" placeholder="0원" value="'+(v||'')+'">'+
      '<div class="qk" id="mQ"><button type="button" data-v="500">+500</button><button type="button" data-v="1000">+1,000</button><button type="button" data-v="all">전부</button></div>'+
      '<p class="warn" id="mW" hidden></p><div class="rowb"><button class="ghost" type="button" id="mC">그만두기</button><button class="go" type="button" id="mS">'+(isIn?'넣기':'꺼내기')+'</button></div>');
    function sv(n){$('mA').value=n>0?n.toLocaleString('ko-KR'):'';chk()}
    function chk(){var a=num($('mA').value),h=have();$('mW').hidden=!(a>h);$('mW').textContent='있는 돈보다 많아요.';$('mS').disabled=!(a>0&&a<=h)}
    moneyInput($('mA'),chk);chk();
    $('gsC').onclick=function(e){var x=e.target.closest('button');if(!x)return;if(isIn)src=x.dataset.s;else dst=x.dataset.s;draw($('mA').value)};
    $('mQ').onclick=function(e){var x=e.target.closest('button');if(!x)return;sv(x.dataset.v==='all'?Math.max(0,have()):num($('mA').value)+(+x.dataset.v))};
    $('mC').onclick=closeSheet;
    $('mS').onclick=function(){var a=num($('mA').value);if(!(a>0&&a<=have()))return;var before=goalSaved(gid),t=today();
      if(isIn){if(src==='save')D.recs.push({id:nid(),t:'tag',g:gid,a:a,d:t});else D.recs.push({id:nid(),t:'move',from:src,to:'save',g:gid,a:a,d:t})}
      else{if(dst==='save')D.recs.push({id:nid(),t:'tag',g:gid,a:-a,d:t});else D.recs.push({id:nid(),t:'move',from:'save',to:dst,g:gid,a:a,d:t})}
      store();closeSheet();render();
      if(isIn&&before<g.target&&before+a>=g.target){party();toast('목표를 다 모았어요! 정말 잘했어요')}else toast(isIn?won(a)+(KID?'을 넣었어요':' 모았어요'):won(a)+' 꺼냈어요');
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
  $('newGoal').onclick=function(){goalSheet(null)};
  $('bk').onclick=function(){saveFile(M.file+'-기록-'+today()+'.json',JSON.stringify(D,null,1),'application/json','기록 파일을 저장했어요')};
  $('rs').onclick=function(){$('rsF').value='';$('rsF').click()};
  $('rsF').onchange=function(){var f=this.files[0];if(!f)return;var rd=new FileReader();
    rd.onload=function(){try{var d=JSON.parse(rd.result);if(!d||!Array.isArray(d.recs)||(d.mode&&d.mode!==MODE))throw 0;
      confirmSheet('파일의 기록 '+d.recs.length+'개로 바꿀까요?<br><small class="sub">지금 휴대폰의 기록은 없어져요.</small>','바꾸기',function(){D=migrate(d);store();render();toast('기록을 되살렸어요')})
    }catch(e){toast(M.title+' 기록 파일이 아니에요')}};rd.readAsText(f)};
  $('wipe').onclick=function(){confirmSheet('모든 기록을 지울까요?','모두 지우기',function(){confirmSheet('정말 지울까요? 되돌릴 수 없어요.','네, 지워요',function(){D=blank();store();render();toast('처음 상태로 돌렸어요')})})};
  if(KID){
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
  if(KID){var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){var a=document.activeElement;if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;if(cur==='home'||cur==='goal')render()},150)});
    $('memo').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();this.blur()}})}
  $('nav').onclick=function(e){var x=e.target.closest('button');if(x)go(x.dataset.v)};
  document.addEventListener('visibilitychange',function(){if(!document.hidden)render()});
}
var cur='home';
function go(v){cur=v;M.tabs.forEach(function(t){$('v-'+t[0]).hidden=t[0]!==v});
  [].forEach.call($('nav').children,function(x){if(x.dataset.v===v)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  $('main').scrollTop=0;render()}
function render(){postFixed();if(cur==='home')renderHome();else if(cur==='add')renderAdd();else if(cur==='look')renderLook();else if(cur==='goal')renderGoals();else renderSet()}

/* ── 시작 ── */
D=load();build();bind();
$('day').value=today();$('day').max=today();
var framed=false;try{framed=window.self!==window.top}catch(e){framed=true}
if(framed&&canSave){$('nos').textContent='미리 보기 화면이에요. 기록이 오래 남지 않을 수 있고, 파일 저장은 막힐 수 있어요.';$('nos').hidden=false}
if(!canSave)$('nos').hidden=false;
render();
window.__ydn={D:function(){return D},bals:bals,spendable:spendable,render:render,freeSave:function(){return freeSave()},goalSaved:goalSaved,mode:MODE};
})();
