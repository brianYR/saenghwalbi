/* 유돈노미 어린이 · 장날 게임 "냥냥 장날" (3.0). 어린이판만 부릅니다. 규칙(NN) → 그림(ART) → 화면(NYANG) 차례.
   app.js의 openGame()이 NYANG(칸, 옵션)으로 엽니다. 용돈 기록(ydn-kids-v1)은 읽지도 쓰지도 않고, 앱이 건네준 값만 보여 줍니다. */
(function(){
/* 냥냥 장날 — 규칙과 계산만 담은 부분(화면 없음).
   돈 단위는 게임 속 돈 '냥'입니다. 용돈 기록(원)은 읽지도 쓰지도 않습니다. 운에 맡기는 요소가 없어 같은 선택이면 늘 같은 결과가 나옵니다. */
var NN=(function(){
'use strict';
/* 선택지: n 이름, ic 그림, c 드는 냥(음수면 버는 냥), j 그날의 즐거움, d 한 줄 설명, set 다음 날에 이어지는 일, say 고른 뒤 한마디 */
var DECKS=[
{id:'rain',no:'첫째 장날',name:'비 오는 장날',age:'초등 1~2학년',think:'필요한 것 먼저',start:0,daily:4,
 goals:[{id:'yoyo',ic:'🪀',n:'요요',p:7,jg:8},{id:'kite',ic:'🪁',n:'연',p:11,jg:7},{id:'drum',ic:'🥁',n:'북',p:15,jg:5}],ownP:11,ownJ:7,
 days:[
  function(){return{bg:'cloud',t:'먹구름이 몰려와요. 내일은 비가 온대요. 보리의 우산은 찢어져 있어요.',o:[
    {n:'우산 고치기',ic:'☂️',c:2,j:0,d:'내일 쓸 수 있어요',set:{umb:1},say:'우산이 말짱해졌어요.'},
    {n:'엿 사 먹기',ic:'🍬',c:2,j:2,d:'지금 달콤해요',say:'엿이 입에 착 붙어요.'},
    {n:'강아지풀로 놀기',ic:'🌾',c:0,j:1,d:'돈이 안 들어요',say:'살랑살랑 한참 놀았어요.'}]}},
  function(f){return f.umb?{bg:'rain',umb:1,t:'비가 와요! 고친 우산이 있어서 밖에 나갈 수 있어요.',o:[
    {n:'웅덩이에서 첨벙첨벙',ic:'💦',c:0,j:3,d:'우산이 있어서 할 수 있어요',say:'첨벙! 물방울이 튀어요.'},
    {n:'첨벙 놀고 찐빵도 먹기',ic:'🥟',c:2,j:4,d:'따끈한 찐빵 하나',say:'놀고 먹으니 더 따뜻해요.'},
    {n:'노란 장화 사서 놀기',ic:'🥾',c:5,j:5,d:'새 장화라 신나요',say:'장화가 반짝거려요.'}]}
   :{bg:'rain',t:'비가 와요. 우산이 없어서 처마 밑에 서 있어요.',o:[
    {n:'비가 그치길 기다리기',ic:'⏳',c:0,j:0,d:'조금 심심해요',say:'빗소리만 들었어요.'},
    {n:'찐빵 먹으며 기다리기',ic:'🥟',c:2,j:1,d:'따끈하지만 못 놀아요',say:'찐빵은 따끈했어요.'},
    {n:'새 우산 급하게 사기',ic:'🌂',c:5,j:2,d:'고치는 값보다 비싸요',set:{rush:1},say:'비싼 우산을 쓰고 조금 놀았어요.'}]}},
  function(){return{bg:'sun',t:'날이 갰어요. 친구들이 딱지치기를 하재요. 보리는 딱지가 없어요.',o:[
    {n:'반짝 딱지 사기',ic:'✨',c:4,j:3,d:'번쩍번쩍 새 딱지',say:'반짝 딱지로 놀았어요.'},
    {n:'종이로 딱지 접기',ic:'📄',c:0,j:2,d:'헌 종이로 만들어요',set:{made:1},say:'내가 접은 딱지가 제일 세요.'},
    {n:'할머니 짐 들어 드리기',ic:'🧺',c:-2,j:1,d:'심부름값 2냥을 받아요',say:'할머니가 고맙대요.'}]}},
  function(){return{bg:'dusk',t:'내일이 장날! 호떡 굽는 냄새가 솔솔 나요.',o:[
    {n:'호떡 한 개',ic:'🥞',c:1,j:2,d:'첫 개가 제일 맛있어요',say:'꿀이 주르륵, 맛있어요.'},
    {n:'호떡 세 개',ic:'🥞',c:3,j:3,d:'배가 빵빵해져요',set:{three:1},say:'세 개째는 배가 불렀어요.'},
    {n:'살 것 적어 보기',ic:'📝',c:0,j:1,d:'내일을 상상해요',say:'내일이 더 기다려져요.'}]}}
 ]},
{id:'bday',no:'둘째 장날',name:'친구 생일 장날',age:'초등 3~4학년',think:'값 비교하기',start:0,daily:6,
 goals:[{id:'puzzle',ic:'🧩',n:'퍼즐',p:12,jg:7},{id:'scope',ic:'🔭',n:'망원경',p:17,jg:5},{id:'sled',ic:'🛷',n:'썰매',p:21,jg:4}],ownP:17,ownJ:5,
 days:[
  function(){return{bg:'shop',t:'스티커 가게에 "오늘만! 5냥"이라고 크게 써 있어요.',sign:'오늘만!',o:[
    {n:'오늘 바로 사기',ic:'✨',c:5,j:3,d:'지금 가질 수 있어요',set:{stk:1},say:'스티커를 바로 붙였어요.'},
    {n:'적어 두고 기다리기',ic:'📝',c:0,j:0,d:'며칠 뒤에 또 와 봐요',set:{wait:1},say:'값을 적어 두었어요.'},
    {n:'스티커 그림 따라 그리기',ic:'🖍️',c:0,j:1,d:'돈이 안 들어요',set:{drew:1},say:'내 그림도 꽤 멋져요.'}]}},
  function(){return{bg:'class',t:'내일 연필 세 자루가 필요해요. 서랍에는 쓰던 연필 두 자루가 있어요.',o:[
    {n:'한 자루만 사기',ic:'✏️',c:2,j:0,d:'서랍 연필과 같이 써요',set:{drawer:1},say:'세 자루가 딱 맞아요.'},
    {n:'세 자루 묶음 사기',ic:'🖊️',c:5,j:1,d:'모두 새 연필이에요',say:'새 연필이 뾰족해요.'},
    {n:'열 자루 묶음 사기',ic:'📦',c:8,j:1,d:'한 자루 값은 제일 싸요',set:{ten:1},say:'일곱 자루가 남았어요.'}]}},
  function(f){return{bg:'shop',t:'스티커 가게를 또 지나가요. 어? "오늘만! 2냥"이래요.',sign:'오늘만!',o:[
    f.wait?{n:'기다린 스티커 사기',ic:'✨',c:2,j:4,d:'월요일보다 3냥 싸요',set:{got:1},say:'기다려서 더 반갑고, 3냥을 아꼈어요.'}
    :f.stk?{n:'스티커 하나 더 사기',ic:'✨',c:2,j:2,d:'벌써 하나 있어요',set:{dup:1},say:'두 번째는 조금 덜 신나요.'}
    :{n:'스티커 사기',ic:'✨',c:2,j:1,d:'그린 그림도 있어요',set:{got:1},say:'그림 옆에 붙였어요.'},
    {n:'친구와 술래잡기',ic:'🏃',c:0,j:1,d:'돈이 안 들어요',say:'숨이 차게 뛰었어요.'},
    {n:'꽃집 화분 옮겨 드리기',ic:'🪴',c:-3,j:0,d:'심부름값 3냥을 받아요',set:{job:1},say:'땀은 났지만 3냥을 벌었어요.'}]}},
  function(f){return{bg:'bday',t:'친구 콩이의 생일이에요. 어떻게 축하할까요?',o:[
    {n:'장난감 사 주기',ic:'🎁',c:8,j:4,d:'콩이가 깜짝 놀라요',set:{big:1},say:'콩이가 폴짝 뛰었어요.'},
    {n:'카드 쓰고 간식 나누기',ic:'💌',c:3,j:3,d:'내가 쓴 카드와 간식',set:{card:1},say:'콩이가 카드를 두 번 읽었어요.'},
    f.ten?{n:'남은 연필 묶어 선물하기',ic:'🎀',c:0,j:3,d:'남은 일곱 자루로 만들어요',set:{used:1},say:'남은 연필이 선물이 됐어요.'}
    :{n:'축하 노래 불러 주기',ic:'🎵',c:0,j:1,d:'돈이 안 들어요',say:'둘이 같이 불렀어요.'}]}}
 ]},
{id:'stall',no:'셋째 장날',name:'꼬마 가게 장날',age:'초등 5~6학년',think:'벌고 남기기',start:4,daily:3,
 goals:[{id:'paint',ic:'🎨',n:'물감 세트',p:13,jg:6},{id:'guitar',ic:'🎸',n:'작은 기타',p:18,jg:5},{id:'robot',ic:'🤖',n:'만들기 로봇',p:23,jg:4}],ownP:18,ownJ:5,
 days:[
  function(){return{bg:'shop',t:'이번 장날에는 보리도 가게를 열어요. 무엇을 팔까요? 재료값이 먼저 들어요.',o:[
    {n:'유자차 열 잔',ic:'🍵',c:6,j:0,d:'재료값 6냥, 찾는 손님이 많아요',set:{item:'tea'},say:'유자 향이 솔솔 나요.'},
    {n:'종이꽃 여섯 송이',ic:'💐',c:2,j:0,d:'재료값 2냥, 직접 접어요',set:{item:'flower'},say:'꽃잎을 하나씩 접었어요.'},
    {n:'안 쓰는 장난감 네 개',ic:'🧸',c:0,j:1,d:'재료값 0냥, 깨끗이 닦아요',set:{item:'toy'},say:'닦으니 새것 같아요.'}]}},
  function(){return{bg:'sun',t:'가게를 어떻게 알릴까요? 많이 알릴수록 손님이 더 와요.',o:[
    {n:'간판 그려서 걸기',ic:'📋',c:3,j:1,d:'손님이 3명 더 와요',set:{more:3},say:'간판이 멀리서도 보여요.'},
    {n:'친구들에게 말하기',ic:'📣',c:0,j:1,d:'손님이 1명 더 와요',set:{more:1},say:'친구 한 명이 온대요.'},
    {n:'오늘은 실컷 놀기',ic:'🏃',c:0,j:2,d:'손님은 그대로예요',set:{more:0},say:'해 질 때까지 놀았어요.'}]}},
  function(f){var k=ITEMS[f.item];return{bg:'shop',price:1,t:'얼마를 받을까요? 이웃에게 살 건지 물어봤어요. 팔 물건은 '+k.stock+k.u+'예요.',o:[1,2,3].map(function(p){
    return{n:k.one+' '+p+'냥',ic:k.ic,c:0,j:0,d:'살 사람 '+(k.dem[p]+f.more)+'명',set:{price:p},say:'값을 '+p+'냥으로 적었어요.'}})}},
  function(f){var k=ITEMS[f.item];return{bg:'dusk',t:'내일이 장날! 오늘은 무엇을 할까요? 지금 팔 물건은 '+k.stock+k.u+', 살 사람은 '+(k.dem[f.price]+f.more)+'명이에요.',o:[
    {n:'팔 물건 3개 더 준비하기',ic:'🧺',c:2,j:0,d:'손님이 물건보다 많을 때 좋아요',set:{extra:3},say:'물건을 더 채웠어요.'},
    {n:'친구와 연날리기',ic:'🪁',c:0,j:2,d:'돈이 안 들어요',say:'연이 구름까지 올라갔어요.'},
    {n:'썰매장 가기',ic:'🛷',c:6,j:4,d:'표가 6냥이에요',say:'씽씽 신나게 탔어요.'}]}}
 ]}
];
/* 셋째 장날에 파는 물건: stock 처음 개수, dem 값(냥)별 살 사람 수 */
var ITEMS={
 tea:{ic:'🍵',n:'유자차',one:'한 잔에',u:'잔',stock:10,dem:{1:10,2:8,3:4}},
 flower:{ic:'💐',n:'종이꽃',one:'한 송이에',u:'송이',stock:6,dem:{1:9,2:6,3:2}},
 toy:{ic:'🧸',n:'장난감',one:'한 개에',u:'개',stock:4,dem:{1:6,2:4,3:2}}
};
var DAYS=['월','화','수','목'];
function deck(id){for(var i=0;i<DECKS.length;i++)if(DECKS[i].id===id)return DECKS[i];return DECKS[0]}
function goalsOf(dk,own){var g=dk.goals.slice();if(own)g.splice(1,0,{id:'own',ic:own.ic,n:own.n,p:dk.ownP,jg:dk.ownJ,own:1});return g}
function goalOf(dk,id,own){var g=goalsOf(dk,own);for(var i=0;i<g.length;i++)if(g[i].id===id)return g[i];return g[0]}

function start(deckId){var dk=deck(deckId);return{dk:dk.id,day:0,coin:dk.start+dk.daily,joy:0,f:{},picks:[],log:[],spent:0,earned:0}}
function scene(s){return s.day<4?deck(s.dk).days[s.day](s.f):null}
function can(s,o){return o.c<=s.coin}
function choose(s,i){
  var sc=scene(s),o=sc&&sc.o[i];if(!o||!can(s,o))return null;
  var dk=deck(s.dk),n={dk:s.dk,day:s.day+1,coin:s.coin-o.c,joy:s.joy+o.j,f:{},picks:s.picks.concat(i),log:s.log.concat({i:i,o:o,sc:sc}),spent:s.spent+Math.max(0,o.c),earned:s.earned+Math.max(0,-o.c)},k;
  for(k in s.f)n.f[k]=s.f[k];for(k in o.set||{})n.f[k]=o.set[k];
  if(n.day<4)n.coin+=dk.daily;else{var v=sales(n);if(v){n.sale=v;n.coin+=v.inn}}
  return n;
}
/* 장날 장사: 판 개수 = 물건 수와 살 사람 수 가운데 작은 쪽 */
function sales(s){
  if(!s.f.item)return null;var k=ITEMS[s.f.item],st=k.stock+(s.f.extra||0);
  function at(p){var want=k.dem[p]+(s.f.more||0),sold=Math.min(st,want);return{p:p,want:want,sold:sold,inn:sold*p}}
  var v=at(s.f.price),b=[1,2,3].map(at).sort(function(a,b){return b.inn-a.inn||a.p-b.p})[0];
  var cost=0;s.log.forEach(function(x){var t=x.o.set||{};if(t.item||t.extra||t.more===3)cost+=x.o.c});
  v.stock=st;v.left=st-v.sold;v.miss=v.want-v.sold;v.cost=cost;v.net=v.inn-cost;v.best=b;return v;
}
/* 앞으로 한 냥도 안 쓰면 장날에 모일 냥(장사로 벌 냥은 아직 모르니 넣지 않음) */
function ahead(s,o){var dk=deck(s.dk),c=s.coin-(o?o.c:0);return c+dk.daily*Math.max(0,3-s.day)}
/* 정한 선택대로 처음부터 다시 걸어 봄. 돈이 모자란 선택은 가장 돈이 적게 드는 것으로 바꾸고 표시함 */
function walk(deckId,picks){
  var s=start(deckId),forced=[];
  for(var d=0;d<picks.length;d++){var n=choose(s,picks[d]);
    if(!n){var sc=scene(s),m=0;sc.o.forEach(function(o,i){if(o.c<sc.o[m].c)m=i});forced.push(d);n=choose(s,m)}
    s=n}
  s.forced=forced;return s;
}
/* 발견: 선택에서 생긴 일을 한 가지 생각으로 적어 줌. 사지 않은 길, 아쉬운 길에서도 발견이 나옴 */
var FINDS={
 rain:[['prep','미리 챙기기','필요한 것을 먼저 챙기면 나중이 편해요.'],['rush','급하면 비싸요','미리 고치면 2냥, 급하게 사면 5냥이에요.'],['free','0냥 놀이','돈을 안 써도 즐거울 수 있어요.'],['three','세 번째 호떡','세 배로 사도 세 배로 즐겁지는 않아요.'],['goal','기다려서 산 것','조금씩 남겨서 갖고 싶던 것을 샀어요.'],['both','둘 다 챙기기','목표도 사고 그날그날 즐거움도 챙겼어요.']],
 bday:[['ad','"오늘만!"의 비밀','"오늘만"이라던 가게가 며칠 뒤에도 있었어요.'],['drawer','있는 것부터 보기','집에 있는지 먼저 보면 덜 사도 돼요.'],['bulk','묶음은 다 쓸 때 이득','하나 값이 싸도 안 쓰면 아까워요.'],['gift','마음이 담긴 선물','비싸지 않아도 좋은 선물이 있어요.'],['goal','기다려서 산 것','조금씩 남겨서 갖고 싶던 것을 샀어요.'],['both','둘 다 챙기기','목표도 사고 그날그날 즐거움도 챙겼어요.']],
 stall:[['net','번 돈 빼기 쓴 돈','판 돈에서 들인 돈을 빼야 진짜 남은 돈이에요.'],['price','값과 손님 수','값이 달라지면 사는 사람 수도 달라져요.'],['out','물건이 모자라요','손님이 와도 물건이 없으면 못 팔아요.'],['left','남은 물건','안 팔린 물건에도 돈이 들어갔어요.'],['goal','기다려서 산 것','조금씩 남겨서 갖고 싶던 것을 샀어요.'],['both','둘 다 챙기기','목표도 사고 그날그날 즐거움도 챙겼어요.']]
};
function finds(s,bought,goal){
  var f=s.f,r=[],v=s.sale;
  if(s.dk==='rain'){
    if(f.umb)r.push(['prep','2냥 들여 고친 우산 덕분에 비 오는 날이 신났어요.']);
    if(f.rush)r.push(['rush','미리 고치면 2냥이었는데, 급하게 사니 5냥이었어요.']);
    if(s.picks[0]===2||f.made)r.push(['free','0냥으로도 즐거움을 얻었어요.']);
    if(f.three)r.push(['three','호떡 한 개는 즐거움 2개, 세 개는 3개였어요.']);
  }else if(s.dk==='bday'){
    if(f.stk||f.wait)r.push(['ad','월요일에 "오늘만! 5냥"이던 스티커가 수요일에는 2냥이었어요.']);
    if(f.drawer)r.push(['drawer','서랍 연필 덕분에 한 자루만 사고 3냥을 아꼈어요.']);
    if(f.ten)r.push(['bulk',f.used?'남은 일곱 자루를 선물로 써서 아깝지 않았어요.':'8냥을 썼는데 일곱 자루는 아직 서랍에 있어요.']);
    if(f.card||f.used)r.push(['gift',f.used?'0냥 선물에도 콩이가 활짝 웃었어요.':'3냥 카드와 간식에도 콩이가 활짝 웃었어요.']);
  }else if(v){
    r.push(['net','판 돈 '+v.inn+'냥에서 들인 돈 '+v.cost+'냥을 빼면 '+(v.net<0?(-v.net)+'냥이 모자라요.':v.net+'냥이 남아요.')]);
    if(v.best.inn>v.inn)r.push(['price',v.p+'냥에 '+v.sold+'개 팔아 '+v.inn+'냥. '+v.best.p+'냥이었다면 '+v.best.sold+'개 팔아 '+v.best.inn+'냥이에요.']);
    if(v.miss>0)r.push(['out',v.miss+'명은 물건이 없어서 그냥 돌아갔어요.']);
    if(v.left>0)r.push(['left',v.left+'개가 안 팔리고 남았어요.']);
  }
  if(goal&&bought===goal.id){r.push(['goal',goal.p+'냥을 모아 '+goal.n+josa(goal.n,'을','를')+' 샀어요.']);if(s.joy>=goal.jg)r.push(['both','목표도 사고 즐거움도 '+s.joy+'개!'])}
  return r;
}
function josa(w,a,b){var c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172&&c%28?a:b}
return{DECKS:DECKS,ITEMS:ITEMS,DAYS:DAYS,FINDS:FINDS,deck:deck,goalsOf:goalsOf,goalOf:goalOf,start:start,scene:scene,can:can,choose:choose,sales:sales,ahead:ahead,walk:walk,finds:finds,josa:josa};
})();

/* 냥냥 장날 — 배경 그림. 새로 그린 그림이며 바깥 그림을 쓰지 않습니다. */
var ART=(function(){
var L={sun:['#ffd34d','#fff4c2','#ffc233','#f8a92a','#e8862c'],cloud:['#cbb9ea','#efe6fb','#ae98da','#917ac6','#6f58aa'],rain:['#5d72c8','#93a5e6','#4c60b4','#3d4e9c','#2f3c82'],dusk:['#ff936e','#ffe0ab','#ee735c','#d25862','#8f3d60']};
var N={sun:['#2c2358','#ffe9a8','#382c6c','#443680','#211a40'],cloud:['#282042','#6c5c96','#33294f','#3e325f','#1f1935'],rain:['#1c2552','#56679f','#26316a','#2f3b7c','#171e44'],dusk:['#4c2349','#ffcf8a','#5e2c55','#713560','#2f1733']};
function cat(x,y,k,o){o=o||{};
  return '<g transform="translate('+x+' '+y+') scale('+k+')">'+
  '<ellipse cx="0" cy="1" rx="34" ry="6" fill="#2a1b3d" opacity=".22"/>'+
  '<path d="M22 -14C44 -14 46 -40 36 -50" fill="none" stroke="#c9782f" stroke-width="9" stroke-linecap="round"/><path d="M39 -43C40 -47 38 -50 36 -50" fill="none" stroke="#7a4218" stroke-width="9" stroke-linecap="round"/>'+
  (o.pack===0?'':'<path d="M8 -52C34 -58 40 -30 26 -20C16 -14 6 -20 6 -30Z" fill="#8a3fd1"/><path d="M8 -52C22 -55 32 -48 33 -38C24 -44 14 -44 7 -40Z" fill="#a968e6"/>')+
  '<path d="M-22 0C-26 -30 -16 -50 0 -50C16 -50 26 -30 22 0Z" fill="#fff4de"/><path d="M8 -48C20 -42 26 -24 22 0L10 0C16 -16 14 -34 8 -48Z" fill="#f0d3a4"/>'+
  '<path d="M-14 -46C-4 -40 6 -40 15 -46L11 -34C3 -30 -5 -30 -11 -34Z" fill="#ef4e4a"/>'+
  '<ellipse cx="-11" cy="-1" rx="9" ry="5" fill="#fff4de"/><ellipse cx="11" cy="-1" rx="9" ry="5" fill="#f0d3a4"/>'+
  '<path d="M-32 -92L-28 -66L-8 -84Z" fill="#e7a455"/><path d="M32 -92L28 -66L8 -84Z" fill="#fff4de"/><path d="M-28 -84L-25 -70L-15 -80Z" fill="#ffb3a8"/><path d="M28 -84L25 -70L15 -80Z" fill="#ffb3a8"/>'+
  '<ellipse cx="0" cy="-64" rx="33" ry="26" fill="#fff4de"/><path d="M-33 -64C-33 -80 -18 -90 -2 -90C-4 -78 -12 -68 -33 -64Z" fill="#e7a455"/><path d="M14 -87C26 -83 33 -74 33 -64C33 -50 20 -40 6 -38C22 -46 26 -68 14 -87Z" fill="#f0d3a4"/>'+
  (o.sad?'<path d="M-18 -62Q-13 -66 -8 -62M8 -62Q13 -66 18 -62" fill="none" stroke="#2a1b3d" stroke-width="3" stroke-linecap="round"/><path d="M-5 -48Q0 -52 5 -48" fill="none" stroke="#2a1b3d" stroke-width="2.5" stroke-linecap="round"/>'
   :o.joy?'<path d="M-19 -61Q-13 -69 -7 -61M7 -61Q13 -69 19 -61" fill="none" stroke="#2a1b3d" stroke-width="3.4" stroke-linecap="round"/><path d="M-6 -53Q0 -44 6 -53Z" fill="#c4364a"/>'
   :'<ellipse cx="-13" cy="-63" rx="4.6" ry="6" fill="#2a1b3d"/><ellipse cx="13" cy="-63" rx="4.6" ry="6" fill="#2a1b3d"/><circle cx="-11.4" cy="-65.4" r="1.7" fill="#fff"/><circle cx="14.6" cy="-65.4" r="1.7" fill="#fff"/><path d="M-5 -51Q-2.5 -48 0 -51Q2.5 -48 5 -51" fill="none" stroke="#2a1b3d" stroke-width="2.2" stroke-linecap="round"/>')+
  '<path d="M-3 -56L3 -56L0 -52.5Z" fill="#e0607a"/><ellipse cx="-22" cy="-54" rx="5" ry="3" fill="#ff9d8f" opacity=".7"/><ellipse cx="22" cy="-54" rx="5" ry="3" fill="#ff9d8f" opacity=".7"/>'+
  (o.umb?'<path d="M-30 -20L-44 -112" stroke="#5a3a20" stroke-width="4" stroke-linecap="round"/><path d="M-96 -96C-88 -140 -4 -152 14 -110C4 -114 -8 -112 -16 -104C-26 -112 -40 -110 -48 -100C-58 -108 -72 -106 -80 -96C-86 -100 -92 -100 -96 -96Z" fill="#ef4e4a"/><path d="M-48 -100C-52 -122 -48 -136 -40 -140C-28 -134 -18 -120 -16 -104C-26 -112 -40 -110 -48 -100Z" fill="#ffd34d"/>':'')+'</g>'}
function stall(x,y,w,goods,night,sign){
  var n=6,s=w/n,a='',i;for(i=0;i<n;i++)a+='<path d="M'+(x+i*s)+' '+(y-78)+'L'+(x+(i+1)*s)+' '+(y-78)+'L'+(x+(i+1)*s)+' '+(y-56)+'Q'+(x+(i+.5)*s)+' '+(y-44)+' '+(x+i*s)+' '+(y-56)+'Z" fill="'+(i%2?'#fff4de':'#ef4e4a')+'"/>';
  return '<rect x="'+(x+6)+'" y="'+(y-62)+'" width="5" height="62" fill="#7a4218"/><rect x="'+(x+w-11)+'" y="'+(y-62)+'" width="5" height="62" fill="#5c3012"/>'+
   '<rect x="'+(x+8)+'" y="'+(y-60)+'" width="'+(w-16)+'" height="36" fill="'+(night?'#ffcf6b':'#8a4a1c')+'" opacity="'+(night?.55:.28)+'"/>'+
   (goods||[]).map(function(g,j){return '<text x="'+(x+22+j*((w-44)/Math.max(1,goods.length-1||1)))+'" y="'+(y-28)+'" font-size="24" text-anchor="middle">'+g+'</text>'}).join('')+
   '<rect x="'+x+'" y="'+(y-26)+'" width="'+w+'" height="26" rx="3" fill="#b0652a"/><rect x="'+x+'" y="'+(y-26)+'" width="'+w+'" height="6" rx="3" fill="#d68a45"/><path d="M'+x+' '+(y-84)+'H'+(x+w)+'V'+(y-76)+'H'+x+'Z" fill="#c43a3a"/>'+a+
   (sign?'<g transform="rotate(-5 '+(x+w/2)+' '+(y-94)+')"><rect x="'+(x+w/2-40)+'" y="'+(y-112)+'" width="80" height="26" rx="5" fill="#fff"/><text x="'+(x+w/2)+'" y="'+(y-93.5)+'" font-size="17" font-weight="800" text-anchor="middle" fill="#d22f3f">'+sign+'</text></g>':'')}
function lamps(){var c=['#ef4e4a','#a968e6','#7fd1c7','#ff7f9d','#a968e6','#ef4e4a'],h='<path d="M-10 14Q90 44 180 26T370 20" fill="none" stroke="#2a1b3d" stroke-width="2"/>',p=[[34,26],[92,34],[150,30],[210,24],[268,22],[326,22]];
  p.forEach(function(q,i){h+='<ellipse cx="'+q[0]+'" cy="'+(q[1]+12)+'" rx="10" ry="12" fill="'+c[i]+'"/><rect x="'+(q[0]-5)+'" y="'+(q[1]-2)+'" width="10" height="3" fill="#2a1b3d"/><ellipse cx="'+(q[0]-3)+'" cy="'+(q[1]+9)+'" rx="3" ry="6" fill="#fff" opacity=".35"/>'});return h}
/* k: 배경 종류, o:{umb,joy,sad,goods,sign,night} */
function draw(k,o){
  o=o||{};var w=({shop:'sun','class':'sun',bday:'sun',market:'sun',home:'sun'})[k]||k,p=(o.night?N:L)[w],h='',i;
  h+='<rect x="-200" y="-300" width="760" height="520" fill="'+p[0]+'"/>';
  if(w==='sun')h+=o.night?'<circle cx="296" cy="46" r="22" fill="'+p[1]+'"/><circle cx="287" cy="41" r="19" fill="'+p[0]+'"/>':'<circle cx="296" cy="50" r="28" fill="'+p[1]+'"/>';
  if(w==='dusk')h+='<circle cx="270" cy="104" r="34" fill="'+p[1]+'"/>';
  if(w==='cloud'||w==='rain')h+='<path d="M22 62C10 62 8 44 24 42C26 24 54 22 62 36C76 28 92 38 88 50C100 54 96 64 86 64H26Z" fill="'+p[1]+'"/><path d="M210 48C198 48 196 32 212 30C214 12 244 10 254 24C270 16 290 26 286 40C300 44 296 54 284 54H214Z" fill="'+p[1]+'" opacity=".8"/>';
  h+='<path d="M-200 132Q-60 84 60 124T300 112T560 128V240H-200Z" fill="'+p[2]+'"/><path d="M-200 156Q0 118 130 148T400 140T560 152V240H-200Z" fill="'+p[3]+'"/><path d="M-200 176Q80 164 200 174T560 172V260H-200Z" fill="'+p[4]+'"/>';
  if(k==='rain'){for(i=0;i<26;i++){var x=(i*53)%372-6,y=(i*37)%150;h+='<path d="M'+x+' '+y+'l-5 16" stroke="#dbe6ff" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>'}
    h+='<ellipse cx="250" cy="186" rx="62" ry="9" fill="'+p[1]+'"/><ellipse cx="236" cy="184" rx="22" ry="3" fill="#fff" opacity=".5"/>';
    if(!o.umb)h+='<path d="M92 88H214L204 70H102Z" fill="#7a4218"/><rect x="196" y="88" width="7" height="94" fill="#5c3012"/><rect x="102" y="88" width="7" height="94" fill="#7a4218"/>'}
  if(k==='shop')h+=stall(190,182,132,o.goods||['✨','🖍️','✨'],o.night,o.sign);
  if(k==='class')h+='<rect x="188" y="70" width="136" height="78" rx="6" fill="#7a4218"/><rect x="194" y="76" width="124" height="66" rx="3" fill="#2f7a5f"/><text x="256" y="116" font-size="24" text-anchor="middle" fill="#fff" font-weight="800">연필 셋!</text><rect x="196" y="148" width="7" height="34" fill="#7a4218"/><rect x="309" y="148" width="7" height="34" fill="#5c3012"/>';
  if(k==='bday')h+=lamps()+'<g transform="translate(262 184)"><rect x="-42" y="-30" width="84" height="30" rx="6" fill="#fff4de"/><path d="M-42 -24Q-32 -12 -21 -24T0 -24T21 -24T42 -24V-30H-42Z" fill="#ff9d8f"/><rect x="-28" y="-52" width="56" height="24" rx="5" fill="#ffd9e0"/><path d="M-28 -46Q-19 -36 -9 -46T9 -46T28 -46V-52H-28Z" fill="#ef4e4a"/><rect x="-3" y="-68" width="6" height="17" fill="#7fd1c7"/><path d="M0 -80C6 -74 5 -68 0 -68C-5 -68 -6 -74 0 -80Z" fill="#ffd34d"/></g>';
  if(k==='market')h+=stall(12,180,112,(o.goods||[]).slice(0,2),o.night)+stall(236,180,112,(o.goods||[]).slice(2,4),o.night)+lamps();
  if(k==='home'){h+='<path d="M206 128L262 92L318 128V182H206Z" fill="#fff4de"/><path d="M262 92L318 128V182H290V128Z" fill="#f0d3a4"/><path d="M196 132L262 86L328 132L320 140L262 102L204 140Z" fill="#c43a3a"/><path d="M246 182V152A16 16 0 0 1 278 152V182Z" fill="#7a4218"/>';
    (o.goods||[]).slice(0,7).forEach(function(g,j){h+='<text x="'+(20+j*27)+'" y="'+(j%2?192:184)+'" font-size="22" text-anchor="middle">'+g+'</text>'})}
  var cx=k==='market'?180:k==='home'?(o.goods&&o.goods.length>3?224:112):k==='rain'&&!o.umb?152:k==='rain'?150:96;
  h+=cat(cx,k==='home'&&o.goods&&o.goods.length>3?176:182,k==='market'?1:1.050,o);
  if(o.night&&k!=='rain')for(i=0;i<9;i++)h+='<circle cx="'+((i*71)%350)+'" cy="'+((i*29)%62+4)+'" r="1.5" fill="#fff" opacity=".8"/>';
  return '<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true">'+h+'</svg>'}
return{draw:draw}})();

/* 냥냥 장날 — 화면. NN(규칙)과 ART(그림)를 받아 el 안에 그립니다.
   opt.own: 앱 저금통의 목표 {ic,n,target,saved} (읽기만 함), opt.week: 최근 7일 가장 많이 쓴 분류 {n,a,skip}, opt.key: 게임 전용 저장 이름,
   opt.today: 오늘 날짜, opt.limit: 하루 판 수(0이면 제한 없음), opt.exit: 앱으로 돌아가기, opt.onVow(글 또는 null): 아이가 고른 약속 알리기 */
function NYANG(el,opt){
'use strict';
opt=opt||{};var own=opt.own||null,KEY=opt.key||'nyang-demo-v1',LIM=opt.limit||0;
var mem=NYANG.clean(null);
try{mem=NYANG.clean(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}
function day(){return opt.today||''}
function left(){return LIM?Math.max(0,LIM-(mem.day===day()?mem.dn:0)):99}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}
var G={v:'home'};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function night(){var t=document.documentElement.getAttribute('data-theme');return t?t==='dark':!!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)}
function art(k,o){o=o||{};o.night=night();return '<div class="ny-art">'+ART.draw(k,o)+(o.chips||'')+'</div>'}
function b(a,h,c,x){return '<button type="button" data-a="'+a+'" class="'+(c||'')+'"'+(x||'')+'>'+h+'</button>'}
function coin(n){return '<i class="ny-coin" aria-hidden="true"></i>'+n+'냥'}
function joy(n){return '<i class="ny-joy" aria-hidden="true"></i>즐거움 '+n}
function price(o){return '<span class="ny-p'+(o.c<0?' earn':'')+'">'+(o.c<0?'+'+(-o.c):o.c)+'냥</span>'}
function won(n){return n.toLocaleString('ko-KR')+'원'}
function top(back,t,right){return '<div class="ny-top">'+(back?b(back,'‹','ny-ic',' aria-label="뒤로"'):'<span class="ny-ic"></span>')+'<h2>'+t+'</h2>'+(right||'<span class="ny-ic"></span>')+'</div>'}
function bookBtn(){var n=Object.keys(mem.found).length;return b('book','📒<small>'+n+'</small>','ny-ic',' aria-label="발견 수첩, '+n+'개 찾음"')}
function track(d){return '<ol class="ny-days">'+NN.DAYS.concat('장날').map(function(x,i){return '<li class="'+(i<d?'done':i===d?'now':'')+'"'+(i===d?' aria-current="step"':'')+'>'+x+'</li>'}).join('')+'</ol>'}
function goal(){return NN.goalOf(NN.deck(G.dk),G.goal,own)}
function eun(w){return NN.josa(w,'은','는')}
function eul(w){return NN.josa(w,'을','를')}
/* 장날에 모일 냥 막대: 앞으로 한 냥도 안 쓸 때. 깃발은 목표 값 */
function meter(s,o){
  var dk=NN.deck(G.dk),g=goal(),mx=dk.start+dk.daily*4+3,a=NN.ahead(s),n=o?NN.ahead(s,o):a,pc=function(x){return Math.max(0,Math.min(100,x/mx*100))},st=G.dk==='stall';
  return '<div class="ny-meter"><div class="ny-bar"><b style="width:'+pc(Math.max(a,n))+'%" class="'+(n<a?'cut':n>a?'add':'')+'"></b><b style="width:'+pc(Math.min(a,n))+'%"></b><u style="left:'+pc(g.p)+'%"><span>'+g.ic+'</span></u></div>'+
   '<p>'+(o?'장날에 '+n+'냥이 돼요. ':'지금부터 안 쓰면 장날에 '+a+'냥. ')+esc(g.n)+eun(g.n)+' '+g.p+'냥이에요.'+(st?' (장사로 벌 냥은 빼고요)':'')+'</p></div>'}

function step1(){var r=own?own.target-own.saved:0;return r>0&&r<1000?r:1000}
function vows(){var w=opt.week;return[['🐷',(w&&w.skip?w.n+' 한 번 참고 ':'')+won(step1())+' 저금통에 넣기'],['⏳','사고 싶은 것이 생기면 하루 기다려 보기'],['🔎',G.dk==='bday'?'사기 전에 두 가게 값 비교하기':'사기 전에 집에 있는지 찾아보기']]}
var V={
home:function(){
  var lf=left();
  return top(opt.exit?'exit':'',opt.title||'냥냥 장날',bookBtn())+art('home',{goods:mem.yard,joy:mem.yard.length>0})+
  '<div class="ny-pan"><p class="ny-say">'+(lf?'닷새마다 장이 서요. 고양이 보리와 나흘 동안 냥을 나눠 쓰고, 장날에 갖고 싶은 것을 사 봐요.':'오늘 장은 끝났어요. 보리도 쉬러 갔어요. 내일 또 와요!')+'</p><div class="ny-opts">'+
  NN.DECKS.map(function(d,i){var f=NN.FINDS[d.id].filter(function(x){return mem.found[d.id+'.'+x[0]]}).length;
    return b('deck:'+d.id,'<span class="em">'+['☔','🎂','🍵'][i]+'</span><span class="tx"><b>'+d.name+'</b><small>'+d.age+' · '+d.think+'</small></span><span class="ny-p">발견 '+f+'/6</span>','',lf?'':' disabled')}).join('')+'</div>'+
  '<p class="ny-note">'+(LIM&&lf?'오늘 '+lf+'판 더 할 수 있어요. ':'')+'냥은 게임 속 돈이에요. 진짜 용돈과 섞이지 않아요.</p></div>'},
goal:function(){
  var dk=NN.deck(G.dk),gs=NN.goalsOf(dk,own);
  return top('home',dk.name)+art('market',{goods:gs.map(function(g){return g.ic})})+
  '<div class="ny-pan"><p class="ny-say">장날에 무엇을 사고 싶어요? 날마다 '+dk.daily+'냥을 받아요.'+(dk.start?' 저금해 둔 '+dk.start+'냥도 있어요.':'')+'</p><div class="ny-grid">'+
  gs.map(function(g){return b('go:'+g.id,'<span class="em">'+g.ic+'</span><b>'+esc(g.n)+'</b><span class="ny-p">'+g.p+'냥</span><small>'+(g.own?'내 저금통':g.p<=dk.goals[0].p?'가뿐하게':g.p>=dk.goals[2].p?'꾹 참기':'조금 참기')+'</small>',g.own?'own':'')}).join('')+'</div></div>'},
day:function(){
  var s=G.s,sc=NN.scene(s),o=G.sel==null?null:sc.o[G.sel],last=s.log[s.log.length-1];
  var chips='<div class="ny-chips"><span class="in">아침 +'+NN.deck(G.dk).daily+'</span><span>'+coin(s.coin)+'</span><span>'+joy(s.joy)+'</span></div>';
  var h=top('quit',NN.deck(G.dk).name)+track(s.day)+art(sc.bg,{umb:sc.umb,joy:sc.umb||sc.bg==='bday',sad:sc.bg==='rain'&&!sc.umb,sign:sc.sign,goods:sc.price?[NN.ITEMS[s.f.item].ic,NN.ITEMS[s.f.item].ic,NN.ITEMS[s.f.item].ic]:G.dk==='stall'?['🍵','💐','🧸']:null,chips:chips})+'<div class="ny-pan">'+meter(s,o);
  if(!o)return h+'<p class="ny-say" tabindex="-1" id="nySay">'+(last?'<em>'+last.o.say+'</em> ':'')+sc.t+'</p><div class="ny-opts">'+sc.o.map(function(x,i){var ok=NN.can(s,x);
    return b('pick:'+i,'<span class="em">'+x.ic+'</span><span class="tx"><b>'+x.n+'</b><small>'+(ok?x.d:(x.c-s.coin)+'냥이 모자라요')+'</small></span><span class="rt">'+(sc.price?'':price(x))+(x.j?'<small>'+joy(x.j)+'</small>':'')+'</span>','',ok?'':' disabled')}).join('')+'</div></div>';
  if(sc.price){var k=NN.ITEMS[s.f.item];return h+'<div class="ny-peek"><p class="ny-say" tabindex="-1" id="nySay">'+o.ic+' <b>'+o.n+'</b>'+eul(o.n)+' 받으면</p><div class="ny-two"><span>살 사람<b>'+(k.dem[o.set.price]+s.f.more)+'명</b></span><span>팔 물건<b>'+k.stock+k.u+'</b></span></div><p class="ny-give">몇 '+k.u+NN.josa(k.u,'을','를')+' 팔아서 몇 냥을 벌까요? 먼저 어림해 봐요.</p><div class="ny-btns">'+b('unpick','다시 볼래요','sub')+b('ok','이 값으로 할래요','main')+'</div></div></div>'}
  return h+'<div class="ny-peek"><p class="ny-say" tabindex="-1" id="nySay">'+o.ic+' <b>'+o.n+'</b>'+eul(o.n)+' 고르면</p><div class="ny-two"><span>주머니<b>'+s.coin+' → '+(s.coin-o.c)+'냥</b></span><span>즐거움<b>'+s.joy+' → '+(s.joy+o.j)+'</b></span></div>'+
    '<p class="ny-give">대신 오늘은 이것을 못 해요</p><ul class="ny-lose">'+sc.o.map(function(x,i){return i===G.sel?'':'<li><span class="em">'+x.ic+'</span>'+x.n+' <small>'+(x.c<0?'+'+(-x.c):x.c)+'냥'+(x.j?' · 즐거움 '+x.j:'')+'</small></li>'}).join('')+'</ul>'+
    '<div class="ny-btns">'+b('unpick','다시 볼래요','sub')+b('ok','이걸로 할래요','main')+'</div></div></div>'},
market:function(){
  var s=G.s,dk=NN.deck(G.dk),gs=NN.goalsOf(dk,own),v=s.sale,k=v&&NN.ITEMS[s.f.item],last=s.log[3];
  return top('quit','오늘은 장날')+track(4)+art('market',{goods:gs.map(function(g){return g.ic}),joy:1,chips:'<div class="ny-chips"><span>'+coin(s.coin)+'</span><span>'+joy(s.joy)+'</span></div>'})+
  '<div class="ny-pan"><p class="ny-say" tabindex="-1" id="nySay">'+(v?k.n+' '+v.sold+k.u+NN.josa(k.u,'을','를')+' '+v.p+'냥씩 팔아 <b>'+v.inn+'냥</b>을 벌었어요. ':'<em>'+last.o.say+'</em> 드디어 장날이에요! ')+'주머니에 '+s.coin+'냥이 있어요. 무엇을 할까요?</p><div class="ny-grid">'+
  gs.map(function(g){var ok=s.coin>=g.p;return b('buy:'+g.id,'<span class="em">'+g.ic+'</span><b>'+esc(g.n)+'</b><span class="ny-p">'+g.p+'냥</span><small>'+(ok?(g.id===G.goal?'내 목표!':'살 수 있어요'):(g.p-s.coin)+'냥 모자라요')+'</small>',g.id===G.goal?'own':'',ok?'':' disabled')}).join('')+'</div>'+
  '<div class="ny-btns">'+b('buy:none','안 사고 남길래요','sub')+'</div></div>'},
result:function(){
  var s=G.s,g=goal(),bt=G.bought?NN.goalOf(NN.deck(G.dk),G.bought,own):null,left=s.coin-(bt?bt.p:0),fs=G.finds,def=NN.FINDS[G.dk];
  var head=bt?(bt.id===g.id?bt.n+eul(bt.n)+' 샀어요!':g.n+' 대신 '+bt.n+eul(bt.n)+' 샀어요'):s.coin>=g.p?'사지 않고 '+left+'냥을 남겼어요':g.n+'까지 '+(g.p-s.coin)+'냥이 모자랐어요';
  return top('home','장날이 끝났어요',bookBtn())+art('home',{goods:mem.yard,joy:!!bt})+'<div class="ny-pan"><p class="ny-head" tabindex="-1" id="nySay">'+esc(head)+'</p>'+
  '<div class="ny-two three"><span>장날에 산 것<b>'+(bt?bt.ic+' '+esc(bt.n):'없음')+'</b></span><span>모은 즐거움<b>'+s.joy+'</b></span><span>남은 냥<b>'+left+'냥</b></span></div>'+
  (fs.length?'<ul class="ny-finds">'+fs.slice(0,3).map(function(f){var d=def.filter(function(x){return x[0]===f[0]})[0];return '<li><b>'+d[1]+(f[2]?' <mark>새 발견</mark>':'')+'</b>'+f[1]+'</li>'}).join('')+'</ul>'+(fs.length>3?'<p class="ny-note">발견 수첩에 '+(fs.length-3)+'개가 더 있어요.</p>':''):'<p class="ny-note">이번에는 새 발견이 없어요. 다른 길로 가면 보일지도 몰라요.</p>')+
  '<div class="ny-btns">'+b('cross','다르게 골랐다면?','sub')+b('real','진짜 내 저금통','main')+'</div></div>'},
cross:function(){
  var g=goal(),A=G.s,B=NN.walk(G.dk,G.cp),d=G.cd,s=NN.start(G.dk),i;for(i=0;i<d;i++)s=NN.choose(s,B.picks[i]);var sc=NN.scene(s);
  function row(t,x,y,same){return '<tr><th>'+t+'</th><td>'+x+'</td><td class="'+(same?'':'chg')+'">'+y+'</td></tr>'}
  function reach(x){return x.coin>=g.p?'살 수 있어요':(g.p-x.coin)+'냥 모자라요'}
  return top('result','다르게 골랐다면?')+'<div class="ny-pan full"><p class="ny-say">요일을 누르고 다른 것을 골라 봐요. 장날이 어떻게 달라질까요?</p><div class="ny-road">'+
  B.log.map(function(l,j){return b('cd:'+j,'<small>'+NN.DAYS[j]+'</small><span class="em">'+l.o.ic+'</span>',B.picks[j]!==A.picks[j]||l.o.n!==A.log[j].o.n?'chg':'',' aria-pressed="'+(j===d)+'"')}).join('')+'</div><div class="ny-opts slim">'+
  sc.o.map(function(o,j){var ok=NN.can(s,o);return b('cp:'+j,'<span class="em">'+o.ic+'</span><span class="tx"><b>'+o.n+'</b></span><span class="rt">'+price(o)+(o.j?'<small>'+joy(o.j)+'</small>':'')+'</span>','',(ok?'':' disabled')+' aria-pressed="'+(B.picks[d]===j)+'"')}).join('')+'</div>'+
  '<table class="ny-cmp"><tr><th></th><th>내가 간 길</th><th>다른 길</th></tr>'+row('장날 주머니',A.coin+'냥',B.coin+'냥',A.coin===B.coin)+row('즐거움',A.joy,B.joy,A.joy===B.joy)+row(esc(g.ic+' '+g.n),reach(A),reach(B),reach(A)===reach(B))+'</table>'+
  '<p class="ny-note">'+(B.forced.length?NN.DAYS[B.forced[0]]+'요일에는 냥이 모자라서 돈이 적게 드는 것으로 바꿨어요.':'정답은 없어요. 어느 길이 더 마음에 드나요?')+'</p><div class="ny-btns">'+b('real','진짜 내 저금통','main')+'</div></div>'},
real:function(){
  var w=opt.week,rest=own?own.target-own.saved:0,step=step1();
  var P=vows();
  return top(G.s?'result':'home','진짜 내 저금통')+'<div class="ny-pan full">'+(own?'<div class="ny-real"><span class="em">'+own.ic+'</span><span class="tx"><b>'+esc(own.n)+'</b><small>'+won(own.saved)+' / '+won(own.target)+'</small></span><div class="ny-bar"><b style="width:'+Math.min(100,Math.round(own.saved/own.target*100))+'%"></b></div></div>'+
    '<p class="ny-say">'+(rest>0?won(step)+(rest>step?'씩 '+Math.ceil(rest/step)+'번 더 넣으면 돼요.':'만 더 넣으면 돼요.'):'다 모았어요!')+(w?' 지난 7일 동안 '+w.n+'에 '+won(w.a)+'을 썼어요.':'')+'</p>':'<p class="ny-say">앱의 저금통에 갖고 싶은 것을 적으면 여기에 보여요.</p>')+
  (G.vow==null?'<p class="ny-give">이번 주에 해 볼 것 하나를 골라요</p><div class="ny-opts">'+P.map(function(p,i){return b('vow:'+i,'<span class="em">'+p[0]+'</span><span class="tx"><b>'+p[1]+'</b></span>')}).join('')+'</div><p class="ny-note">여기서는 진짜 돈이 움직이지 않아요.'+(opt.sample?'<br>'+opt.sample:'')+'</p><div class="ny-btns">'+b('home','오늘은 그냥 끝내기','sub')+'</div>'
   :'<div class="ny-slip"><small>이번 주 약속</small><p>'+P[G.vow][0]+' '+P[G.vow][1]+'</p><small>'+(opt.onVow?'부모님 탭의 "보상 정하기"에 전해 두었어요. 부모님이 쿠폰을 정해 주실 수 있어요.':'지키면 부모님께 보여 드려요')+'</small></div><p class="ny-note">진짜로 저금통에 넣을 때는 앱의 저금통에서 "넣기"를 눌러요.</p><div class="ny-btns">'+b('unvow','다시 고르기','sub')+b('home','끝내기','main')+'</div>')+'</div>'},
book:function(){
  var id=G.bk||NN.DECKS[0].id;
  return top('unbook','발견 수첩')+'<div class="ny-pan full"><div class="ny-seg">'+NN.DECKS.map(function(d){return b('bk:'+d.id,d.no,'',' aria-pressed="'+(d.id===id)+'"')}).join('')+'</div><ul class="ny-finds book">'+
  NN.FINDS[id].map(function(f){var on=mem.found[id+'.'+f[0]];return '<li class="'+(on?'':'off')+'"><b>'+(on?f[1]:'아직 못 찾은 발견')+'</b>'+(on?f[2]:'다른 길로 가 보면 나와요.')+'</li>'}).join('')+'</ul></div>'}
};
var A={
home:function(){G={v:'home'}},
quit:function(){G={v:'home'}},
exit:function(){G={v:'home'};if(opt.exit)opt.exit()},
deck:function(x){if(!left())return;G={v:'goal',dk:x}},
go:function(x){G={v:'day',dk:G.dk,goal:x,s:NN.start(G.dk),sel:null}},
pick:function(i){G.sel=+i},
unpick:function(){G.sel=null},
ok:function(){var n=NN.choose(G.s,G.sel);if(!n)return;G.s=n;G.sel=null;if(n.day===4)G.v='market'},
buy:function(x){var g=goal();G.bought=x==='none'?null:x;if(G.bought&&G.s.coin<NN.goalOf(NN.deck(G.dk),x,own).p)return;
  G.finds=NN.finds(G.s,G.bought,g).map(function(f){var k=G.dk+'.'+f[0],nw=!mem.found[k];mem.found[k]=1;return[f[0],f[1],nw]}).sort(function(a,b){return b[2]-a[2]});
  if(G.bought){var ic=NN.goalOf(NN.deck(G.dk),x,own).ic;if(mem.yard.indexOf(ic)<0)mem.yard.push(ic)}mem.runs++;if(mem.day!==day()){mem.day=day();mem.dn=0}mem.dn++;keep();G.v='result'},
result:function(){G.v='result'},
cross:function(){G.v='cross';G.cp=G.s.picks.slice();G.cd=0},
cd:function(i){G.cd=+i},
cp:function(i){G.cp[G.cd]=+i;G.cp=NN.walk(G.dk,G.cp).picks},
real:function(){G.v='real';G.vow=null},
vow:function(i){G.vow=+i;if(opt.onVow)opt.onVow(vows()[G.vow][1])},
unvow:function(){G.vow=null;if(opt.onVow)opt.onVow(null)},
book:function(){G.from=G.v;G.bk=G.dk;G.v='book'},
unbook:function(){G.v=G.from||'home'},
bk:function(x){G.bk=x}
};
function render(foc){el.innerHTML='<div class="ny-in v-'+G.v+'">'+V[G.v]()+'</div>';if(foc){var t=el.querySelector('#nySay');if(t&&t.focus)t.focus({preventScroll:true})}}
el.classList.add('ny');
el.addEventListener('click',function(e){var t=e.target.closest('[data-a]');if(!t||t.disabled)return;var p=t.getAttribute('data-a').split(':'),v=G.v;if(A[p[0]]){A[p[0]](p[1]);render(v!==G.v||p[0]==='ok'||p[0]==='pick');if(opt.onChange)opt.onChange()}});
var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null,re=function(){render()},mo=new MutationObserver(re);if(mq&&mq.addEventListener)mq.addEventListener('change',re);
mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
render();
return{state:function(){return{G:G}},restore:function(d){if(d&&d.G&&V[d.G.v]){G=d.G;render()}},end:function(){mo.disconnect();if(mq&&mq.removeEventListener)mq.removeEventListener('change',re)},reset:function(){mem=NYANG.clean(null);keep();G={v:'home'};render()},act:function(a,x){A[a](x);render()},mem:function(){return mem}};
}
/* 저장한 게임 기록을 바른 모양으로. 기록 파일에서 온 것도 여기를 지나므로 아는 것만 남김 */
NYANG.clean=function(m){
  var o={found:{},yard:[],runs:0,day:'',dn:0},ic=/^[^<>&"'\s\w]{1,8}$/;if(!m||typeof m!=='object')return o;
  NN.DECKS.forEach(function(d){NN.FINDS[d.id].forEach(function(f){var k=d.id+'.'+f[0];if(m.found&&m.found[k])o.found[k]=1})});
  if(Array.isArray(m.yard))m.yard.forEach(function(x){if(typeof x==='string'&&ic.test(x)&&o.yard.indexOf(x)<0&&o.yard.length<20)o.yard.push(x)});
  o.runs=Math.max(0,Math.floor(+m.runs)||0);if(/^\d{4}-\d\d-\d\d$/.test(m.day)){o.day=m.day;o.dn=Math.max(0,Math.floor(+m.dn)||0)}
  return o};
/* 두 기록 합치기(기록 파일 되살릴 때): 찾은 발견과 마당은 둘 다 남김 */
NYANG.merge=function(a,b){a=NYANG.clean(a);b=NYANG.clean(b);var k;for(k in b.found)a.found[k]=1;b.yard.forEach(function(x){if(a.yard.indexOf(x)<0)a.yard.push(x)});a.runs=Math.max(a.runs,b.runs);if(b.day>a.day){a.day=b.day;a.dn=b.dn}else if(b.day===a.day)a.dn=Math.max(a.dn,b.dn);return a};

NYANG.NN=NN;window.NYANG=NYANG;
})();
