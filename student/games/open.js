/* 어린이 앱에서 게임 열기. 용돈 기록은 읽지도 쓰지도 않음. 최고 기록과 소리 설정만 o.key 이름으로 따로 둠
   YDNGAME(칸, {key, exit}) → {end}. 게임을 더할 때는 games/에 파일을 넣고 build.py의 GAME에 적은 뒤 NAMES와 PIC에 한 줄씩 */
window.YDNGAME=function(box,o){
  'use strict';
  var P=window.PLAY,U=P.U,id='dive',cur=null,dead=false;P.KEY=o.key;P.muted(!!P.load('mute'));
  var PIC={dive:function(r){var x=r.out,m=Math.max.apply(null,x.log.concat([1]));return '<svg viewBox="0 0 300 92" role="img" aria-label="물질마다 번 돈">'+x.log.map(function(v,i){return '<rect x="'+(20+i*94)+'" y="'+(70-v/m*52)+'" width="72" height="'+Math.max(3,v/m*52)+'" rx="8" fill="'+(v===m?'#ff7a1a':'#0f7f9c')+'"/><text x="'+(56+i*94)+'" y="'+(62-v/m*52)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1420">'+(v?U.won(v):'놓침')+'</text><text x="'+(56+i*94)+'" y="87" text-anchor="middle" font-size="13" font-weight="600" fill="#5b5165">'+(i+1)+'번째</text>'}).join('')+'</svg><p>가장 깊이 간 곳 '+Math.round(x.dep/100)+'m</p>'}};
  box.innerHTML='<div class="gst"><button type="button" class="gex" aria-label="그만하기">✕</button><div class="grs" hidden></div></div>';
  var st=box.querySelector('.gst'),rs=box.querySelector('.grs');
  function fit(){st.style.maxWidth=box.clientWidth>560?Math.round(box.clientHeight*.62)+'px':''}
  function snd(){return P.muted()?'🔇 소리 꺼짐':'🔊 소리 켜짐'}
  function over(r){setTimeout(function(){if(dead)return;
    rs.innerHTML='<div class="gpn">'+(r.rec||r.first&&r.score>0?'<span class="gtg">'+(r.rec?'새 기록!':'첫 기록')+'</span>':'')+'<b class="gbg">'+U.won(r.score)+'</b>'+(r.rec||r.first?'':'<p class="gb">최고 '+U.won(r.best)+'</p>')+PIC[id](r)+
      '<div class="gbt"><button type="button" data-g="out">그만</button><button type="button" data-g="again">한 판 더</button></div><button type="button" class="gsn" data-g="snd">'+snd()+'</button></div>';rs.hidden=false},650)}
  function start(){if(dead)return;box.style.background=P.games[id].edge;cur=P.play(id,st,{onEnd:over})}
  function out(){if(!dead)o.exit()}
  box.onclick=function(e){var b=e.target.closest('button');if(!b)return;if(b.className==='gex')out();else if(b.dataset.g==='out')out();else if(b.dataset.g==='again'){rs.hidden=true;cur.again()}else if(b.dataset.g==='snd'){P.muted(!P.muted());P.unlock();b.textContent=snd();P.snd('coin',3)}};
  function esc(e){if(e.key==='Escape')out()}
  window.addEventListener('keydown',esc);window.addEventListener('resize',fit);fit();P.unlock();
  /* 글꼴(앱 안에 들어 있음)을 먼저 읽고 시작. 늦으면 기본 글꼴로 시작 */
  var ready=document.fonts&&document.fonts.load?Promise.race([document.fonts.load('30px "Black Han Sans"','숨 한 번'),new Promise(function(r){setTimeout(r,1200)})]).catch(function(){}):null;
  if(ready)ready.then(start);else start();
  return{end:function(){dead=true;window.removeEventListener('keydown',esc);window.removeEventListener('resize',fit);if(cur)cur.end();cur=null;box.onclick=null},game:function(){return cur}};
};
