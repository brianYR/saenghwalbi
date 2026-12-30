/* 어린이 앱에서 게임 열기: 고르는 화면 → 한 판 → 결과. 용돈 기록은 읽지도 쓰지도 않음. 최고 기록과 소리 설정만 o.key 이름으로 따로 둠
   YDNGAME(칸, {key, exit}) → {end, back}. back()은 한 판 하던 중이면 고르는 화면으로 돌아가고 true
   게임을 더할 때는 games/에 파일을 넣고 build.py의 GAME에 적은 뒤 LIST와 PIC에 한 줄씩 */
window.YDNGAME=function(box,o){
  'use strict';
  var P=window.PLAY,U=P.U,LIST=['dive','bid','ride','duo'],id='',mode='',cur=null,dead=false,ready=null;P.KEY=o.key;P.muted(!!P.load('mute'));
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
  /* 끝난 뒤: 글 대신 그림 한 장 */
  var PIC={
    dive:function(x){var m=Math.max.apply(null,x.log.concat([1]));return '<svg viewBox="0 0 300 92" role="img" aria-label="물질마다 번 돈">'+x.log.map(function(v,i){return '<rect x="'+(20+i*94)+'" y="'+(70-v/m*52)+'" width="72" height="'+Math.max(3,v/m*52)+'" rx="8" fill="'+(v===m?'#ff7a1a':'#0f7f9c')+'"/><text x="'+(56+i*94)+'" y="'+(62-v/m*52)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1420">'+(v?U.won(v):'놓침')+'</text><text x="'+(56+i*94)+'" y="87" text-anchor="middle" font-size="13" font-weight="600" fill="#5b5165">'+(i+1)+'번째</text>'}).join('')+'</svg><p>가장 깊이 간 곳 '+Math.round(x.dep/100)+'m</p>'},
    bid:function(x){var G=x.got,H=G.length>6?21:27,k=170/14000,N=P.games.bid.NM;if(!G.length)return '<p>하나도 못 샀다</p>';
      return '<svg viewBox="0 0 300 '+(G.length*H+4)+'" role="img" aria-label="산 꽃마다 낸 값과 판 값">'+G.map(function(q,i){var y=i*H;return '<text x="0" y="'+(y+17)+'" font-size="14" font-weight="700" fill="#1a1420">'+esc(N[q.k])+'</text><rect x="62" y="'+(y+3)+'" width="'+q.v*k+'" height="'+(H-7)+'" rx="5" fill="#ffd23f"/><rect x="62" y="'+(y+3)+'" width="'+Math.min(q.p,q.v)*k+'" height="'+(H-7)+'" rx="5" fill="#3a2b86"/><text x="'+(68+q.v*k)+'" y="'+(y+17)+'" font-size="13" font-weight="700" fill="#1a1420">'+(q.w?'시듦 ':'')+(q.v>=q.p?'+':'-')+U.won(Math.abs(q.v-q.p))+'</text>'}).join('')+'</svg><p>'+(x.bon?'꽃다발 +'+U.won(x.bon)+', ':'')+(x.a>0?'노란 만큼 남김':'팔 값보다 비싸게 삼')+'</p>'},
    ride:function(x){var w=300,h=96,m=Math.max.apply(null,x.hist.map(function(p){return p[1]}).concat([1])),n=x.n;function X(t){return 6+t/60*(w-12)}function Y(v){return h-8-v/m*(h-26)}
      return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="시간에 따라 내 돈이 바뀐 모양"><rect x="'+X(34)+'" y="2" width="'+(X(46)-X(34))+'" height="'+(h-10)+'" fill="#dfeaff"/><text x="'+X(40)+'" y="15" text-anchor="middle" font-size="12" font-weight="700" fill="#3f69d8">비</text><polyline points="'+x.hist.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)}).join(' ')+'" fill="none" stroke="#5a3fa0" stroke-width="4" stroke-linejoin="round"/>'+x.buys.map(function(b){return '<circle cx="'+X(b[0]).toFixed(1)+'" cy="'+Y(b[1]).toFixed(1)+'" r="6" fill="#ffd23f" stroke="#1a1420" stroke-width="2.5"/>'}).join('')+'</svg><p>배달 '+n.d+'번, 한 번에 '+n.max+'개까지'+(n.cold?', 식음 '+n.cold:'')+(n.hit?', 쿵 '+n.hit:'')+'</p>'+(x.buys.length?'<p class="gb">노란 점은 장비를 산 때</p>':'')}
  };
  box.innerHTML='<div class="gst"><button type="button" class="gex" aria-label="그만하기" hidden>✕</button><div class="grs" hidden></div></div><div class="gmn"><div class="ght"><b>게임</b><button type="button" class="gsn" data-g="snd"></button><button type="button" class="gcl" data-g="exit" aria-label="게임 닫기">✕</button></div><div class="ggr">'+
    LIST.map(function(k){var g=P.games[k],n=k==='duo'?'둘이 겨루기':g.name,s=k==='duo'?'한 화면에 마주 앉아서':g.sub;return '<button type="button" class="gcd" data-p="'+k+'" style="--c:'+(g?g.col:'#1a1420')+'"><canvas aria-hidden="true"></canvas><i></i><span><b>'+esc(n)+'</b><small>'+esc(s)+'</small></span></button>'}).join('')+'</div><p class="gnt">게임 돈은 내 용돈과 따로예요</p></div>';
  var st=box.querySelector('.gst'),rs=box.querySelector('.grs'),mn=box.querySelector('.gmn'),ex=box.querySelector('.gex');
  function snd(){return P.muted()?'🔇 소리 꺼짐':'🔊 소리 켜짐'}
  /* 둘이 겨루기 그림: 마주 보는 두 단추 */
  function vs(c){var r=c.getBoundingClientRect(),w=r.width||170,h=r.height||220,d=Math.min(2,window.devicePixelRatio||1),g=c.getContext('2d'),R=w*.18;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);g.fillStyle='#e8442e';g.fillRect(0,0,w,h*.33);g.fillStyle='#3a2b86';g.fillRect(0,h*.33,w,h*.67);
    [[h*.33-R*1.35,1],[h*.33+R*1.35,0]].forEach(function(q){g.save();g.translate(w/2,q[0]);if(q[1])g.rotate(Math.PI);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(0,R*.2,R,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(0,0,R,0,7);g.fill();P.txt(g,'사기',0,1,R*.72,'#1a1420','center');g.restore()});
    g.fillStyle='#fff';P.rr(g,w*.27,h*.33-w*.09,w*.46,w*.18,w*.05);g.fill();P.txt(g,'5,600',w/2,h*.33+1,w*.13,'#e8442e','center')}
  function paint(){if(dead||cur)return;[].forEach.call(box.querySelectorAll('.gcd'),function(c){var k=c.dataset.p,b=k==='duo'?0:P.load(k);c.querySelector('i').textContent=b>0?'최고 '+U.won(b):'';if(k==='duo')vs(c.querySelector('canvas'));else P.poster(k,c.querySelector('canvas'))});mn.querySelector('.gsn').textContent=snd()}
  function fit(){var w=box.clientWidth>560?Math.round(box.clientHeight*.62)+'px':'';st.style.maxWidth=mn.style.maxWidth=w;paint()}
  function over(r){setTimeout(function(){if(dead||!cur)return;var x=r.out;
    rs.innerHTML='<div class="gpn">'+(r.noRec?'<b class="gbg gwn">'+(x.a===x.b?'비겼다!':x.a>x.b?'아래쪽 승리!':'위쪽 승리!')+'</b><p>아래쪽 '+U.won(x.a)+' · 위쪽 '+U.won(x.b)+'</p>':(r.rec||r.first&&r.score>0?'<span class="gtg">'+(r.rec?'새 기록!':'첫 기록')+'</span>':'')+'<b class="gbg">'+U.won(r.score)+'</b>'+(r.rec||r.first?'':'<p class="gb">최고 '+U.won(r.best)+'</p>')+PIC[id](x))+
      '<div class="gbt"><button type="button" data-g="menu">그만</button><button type="button" data-g="again">한 판 더</button></div><button type="button" class="gsn" data-g="snd">'+snd()+'</button></div>';rs.hidden=false},650)}
  function start(k){if(dead||cur)return;id=k==='duo'?'bid':k;mode=k==='duo'?'2':'';P.unlock();mn.hidden=true;ex.hidden=false;rs.hidden=true;box.style.background=P.games[id].edge;ex.style.top=mode?'calc(50% - 22px)':'';cur=P.play(id,st,{mode:mode,onEnd:over})}
  /* 고르는 화면으로 */
  function menu(){if(!cur)return false;cur.end();cur=null;rs.hidden=true;rs.innerHTML='';mn.hidden=false;ex.hidden=true;box.style.background='';paint();var c=box.querySelector('[data-p="'+(mode?'duo':id)+'"]');if(c&&c.focus)c.focus({preventScroll:true});return true}
  function out(){if(!dead&&!menu())o.exit()}
  box.onclick=function(e){var b=e.target.closest('button');if(!b||dead)return;var g=b.dataset.g;if(b.dataset.p)start(b.dataset.p);else if(b===ex||g==='menu')menu();else if(g==='exit')o.exit();else if(g==='again'){if(cur){rs.hidden=true;cur.again()}}else if(g==='snd'){P.muted(!P.muted());P.unlock();b.textContent=snd();P.snd('coin',3)}};
  function key(e){if(e.key==='Escape')out()}
  window.addEventListener('keydown',key);window.addEventListener('resize',fit);fit();
  /* 글꼴(앱 안에 들어 있음)을 읽고 나서 그림을 다시 그림. 못 읽으면 기본 글꼴로 */
  if(document.fonts&&document.fonts.load)document.fonts.load('30px "Black Han Sans"','숨 한 번').then(paint).catch(function(){});
  return{end:function(){dead=true;window.removeEventListener('keydown',key);window.removeEventListener('resize',fit);if(cur)cur.end();cur=null;box.onclick=null},back:menu,game:function(){return cur}};
};
