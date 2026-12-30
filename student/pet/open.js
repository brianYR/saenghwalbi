/* 어린이 앱에서 생물 화면 열기. 셈과 저장은 app.js의 '돈을 모으면 자라는 생물' 묶음이 하고, 여기는 보여 주기와 먹이 주기만.
   YDNPET.thumb(칸, id, n, st) 작은 창 그림. YDNPET.open(칸, B) → {end, back, sync}
   B = {get() 지금 상태 {k 고른 생물, s 무늬 씨앗, n 자란 횟수, all {id:횟수}, food 가진 먹이 수, wilt 시들었나, heal 살리는 물이 있나, why 먹이가 없는 까닭, mo 달}, feed(), heal(), pick(id), exit()} */
(function(){
'use strict';
var P=window.PET,U=P.U;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function eul(w){var c=(w.charCodeAt(w.length-1)-44032)%28;return w+(c>0?'을':'를')}
function iga(w){var c=(w.charCodeAt(w.length-1)-44032)%28;return w+(c>0?'이':'가')}
/* 고치와 나방은 잎을 먹지 않으므로 달빛을 줌 */
function foodOf(o,n){if(o.id!=='moth')return{name:o.food,k:o.id};var k=n%o.LIFE;return k>=1&&k<5?{name:'잎',k:'moth'}:{name:'달빛',k:'moon'}}
/* 먹이 그림: 가운데 (0,0), 크기 약 20 */
function food(g,k,t){var i,a,r;
  if(k==='tree'||k==='heal'){if(k==='heal')P.disc(g,0,0,27,P.rad(g,0,0,27,['rgba(255,240,170,.95)','rgba(255,225,130,.4)','rgba(255,225,130,0)']));
    g.fillStyle=P.grad(g,-10,-16,10,16,['#c9f1ff','#57b9f0','#1f7fd0']);g.beginPath();g.moveTo(0,-20);g.bezierCurveTo(5,-9,14,-2,14,7);g.arc(0,7,14,0,3.1416);g.bezierCurveTo(-14,-2,-5,-9,0,-20);g.fill();P.ell(g,-5,7,3,5.5,.3,'rgba(255,255,255,.8)')}
  else if(k==='jelly'){for(i=0;i<9;i++){a=i*2.4+t*.5;r=3+i*1.7;P.disc(g,Math.cos(a)*r,Math.sin(a)*r,6,P.rad(g,Math.cos(a)*r,Math.sin(a)*r,6,['rgba(190,255,220,.75)','rgba(120,255,200,0)']));P.disc(g,Math.cos(a)*r,Math.sin(a)*r,1.8+i%3*.6,['#f4ffe0','#b9ffd9','#ffe9a8'][i%3])}}
  else if(k==='moth'){g.save();g.rotate(-.5);g.fillStyle='#3f8f55';g.beginPath();g.moveTo(-20,0);g.bezierCurveTo(-10,-16,10,-15,21,0);g.bezierCurveTo(10,14,-10,14,-20,0);g.fill();g.fillStyle='#7fc065';g.beginPath();g.moveTo(-20,0);g.bezierCurveTo(-10,-16,10,-15,21,0);g.quadraticCurveTo(0,-2,-20,0);g.fill();g.strokeStyle='#dcf3b4';g.lineWidth=1.3;g.beginPath();g.moveTo(-24,1);g.quadraticCurveTo(0,-2,20,0);for(i=0;i<4;i++){g.moveTo(-12+i*7,-.6);g.lineTo(-7+i*7,-7);g.moveTo(-12+i*7,-.6);g.lineTo(-7+i*7,6)}g.stroke();g.restore()}
  else if(k==='moon'){P.disc(g,0,0,24,P.rad(g,0,0,24,['rgba(255,240,190,.9)','rgba(255,230,160,.25)','rgba(255,230,160,0)']));P.disc(g,0,0,11,'#fff3d0');P.disc(g,-3,-2,2.4,'#ecd6a4');P.disc(g,4,3,3,'#ecd6a4')}
  else{P.ell(g,0,5,10.5,13,0,'#a8672e');P.ell(g,-3.4,3,3.2,8,.12,'#d99a55');g.fillStyle='#6b4422';g.beginPath();g.moveTo(-13,-3);g.quadraticCurveTo(-12,-14,0,-14);g.quadraticCurveTo(12,-14,13,-3);g.quadraticCurveTo(0,2,-13,-3);g.fill();g.strokeStyle='#8f6236';g.lineWidth=1.2;g.beginPath();for(i=-2;i<3;i++){g.moveTo(i*5,-13);g.lineTo(i*5+2,-2);g.moveTo(i*5+3,-13);g.lineTo(i*5-1,-2)}g.stroke();g.strokeStyle='#6b4422';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(1,-18,4,-19);g.stroke();P.disc(g,0,18,1.8,'#6b4422')}
}
/* 작은 그림: 생물이 있는 곳만 네모로 잘라 보임. 어릴 때는 가까이에서 [왼쪽, 위, 한 변] */
function cut(o,n){
  if(o.id==='tree'){var k=U.st(1,40,n),w=U.lerp(130,332,k);return[184-w/2,U.lerp(268,400,k)-w*U.lerp(0,1,k),w]}
  if(o.id==='jelly'){var j=U.st(6,10,n),v=U.lerp(120,236,j),p=o.mouth(n,1.7);return[U.cl(p[0]-v/2,0,360-v),U.cl(p[1]-v*.42,0,440-v),v]}
  if(o.id==='moth')return n%o.LIFE>=6.9?[36,72,288]:n%o.LIFE>=5?[72,140,220]:[62,110,260];
  var h=U.st(3,40,n),z=U.lerp(190,290,h);return[180-z/2,U.lerp(196,96,h),z]}
function thumb(c,id,n,s){var o=P.by[id],q=cut(o,n),k=c.width/q[2],w=P.cv(P.W*k,P.H*k),g=w.getContext('2d'),keep=o.cache;o.cache={};g.setTransform(k,0,0,k,0,0);
  o.draw(g,{n:n,t:1.7,mo:s.mo,wilt:s.wilt?1:0,give:0,pet:0,seed:s.s,px:k,mini:true});P.gray(g,s.wilt?1:0);o.cache=keep;var h=c.getContext('2d');h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,c.width,c.height);h.drawImage(w,-q[0]*k,-q[1]*k)}

function open(box,B){
  var calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  box.innerHTML='<div class="pbody"><div class="ptp"><b id="pnm"></b><button type="button" data-p="menu">바꾸기</button><button type="button" class="pcl" data-p="exit" aria-label="닫기">✕</button></div>'+
    '<div class="pst"><div class="psg"><canvas role="img"></canvas><div class="ptg"><span></span><small></small></div><div class="psy" aria-live="polite"></div><button type="button" class="pfd" hidden><canvas width="150" height="150"></canvas><b></b></button></div></div>'+
    '<div class="pbt"><p class="pnx"></p><p class="pwy"></p><button type="button" data-p="book"></button></div>'+
    '</div><div class="pmn" hidden></div><div class="pbk" hidden></div>';
  var q=function(s){return box.querySelector(s)},sg=q('.psg'),cv=q('.psg>canvas'),G=cv.getContext('2d'),fb=q('.pfd'),mn=q('.pmn'),bk=q('.pbk'),pst=q('.pst'),sy=q('.psy');
  var A=B.get(),o=P.by[A.k]||null,n=o?A.n:0,wilt=A.wilt?1:0,want=wilt,give=0,pt=0,ptT=0,fly=null,gro=null,drag=null,skip=-1e9,px=2,last=0,T0=performance.now(),sayT=0,dirty=true,dead=false,raf=0,busy=0;
  function clock(){return calm?1.7:(last-T0)/1000}
  function fit(){if(dead)return;var w=pst.clientWidth,h=pst.clientHeight,W=Math.floor(Math.min(w,h*360/440));if(!(W>0))return;sg.style.width=W+'px';sg.style.height=Math.round(W*440/360)+'px';
    px=Math.round(U.cl(W/360*Math.min(2.5,window.devicePixelRatio||1),1,2.4)*20)/20;var a=Math.round(360*px),b=Math.round(440*px);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}dirty=true}
  function paint(t){G.setTransform(px,0,0,px,0,0);G.globalAlpha=1;o.draw(G,{n:n,t:t,mo:A.mo,wilt:wilt,give:fly&&fly.k==='heal'?0:give,pet:pt,seed:A.s,px:px});P.gray(G,wilt);
    if(!fly)return;if(fly.x!=null){G.save();G.translate(fly.x,fly.y);G.scale(1.25,1.25);food(G,fly.k,t);G.restore()}
    if(fly.fx!=null){var m=fly.to,i,a,d,f=fly.fx,rain=fly.k==='tree'||fly.k==='heal';for(i=0;i<16;i++){a=i*2.4;d=f*(20+i%5*9);G.globalAlpha=1-f;if(rain)P.ell(G,m[0]-24+i*3.2,m[1]-46+f*70+i%4*8,1.5,4.4,0,'#6cc6f5');else P.disc(G,m[0]+Math.cos(a)*d,m[1]+Math.sin(a)*d*.8,2.4-1.6*f,{jelly:'#d6ffe6',moth:'#9ad87c',moon:'#fff0c0',deer:'#d99a55'}[fly.k])}G.globalAlpha=1}}
  function frame(now){if(dead)return;raf=requestAnimationFrame(frame);if(now-last<30)return;var dt=Math.min(.1,(now-last)/1000);last=now;if(!o||document.hidden||!mn.hidden)return;
    if(Math.abs(want-wilt)>.001){wilt=calm?want:U.cl(wilt+(want>wilt?1:-1)*dt/1.1,0,1);dirty=true}
    pt=U.cl(pt+(now<ptT?1:-1)*dt*3,0,1);
    if(fly&&!fly.hold){fly.p+=dt/(fly.eat?1:.45);if(calm)fly.p=1;
      if(!fly.eat){var e=U.st(0,1,Math.min(1,fly.p));fly.x=U.lerp(fly.from[0],fly.to[0],e);fly.y=U.lerp(fly.from[1],fly.to[1],e)-Math.sin(e*3.14)*fly.up;if(fly.p>=1){fly.eat=true;fly.p=0;fly.x=null}}
      else{give=Math.max(.001,Math.min(1,fly.p));fly.fx=give;if(fly.p>.35&&!fly.go){fly.go=1;if(fly.k==='heal')want=0;else gro={a:n,b:fly.b,p:0}}if(fly.p>=1){var hl=fly.k==='heal';fly=null;give=0;if(hl)done(true);else if(!gro)info()}}
      dirty=true}
    if(gro){gro.p+=dt/1.3;if(calm)gro.p=1;n=U.lerp(gro.a,gro.b,U.st(0,1,Math.min(1,gro.p)));if(gro.p>=1){n=gro.b;gro=null;done()}dirty=true}
    if(calm&&!dirty)return;dirty=false;paint(clock())}
  function say(s,ms){sy.textContent='';clearTimeout(sayT);if(!s)return;var x=document.createElement('span');x.textContent=s;sy.appendChild(x);if(ms)sayT=setTimeout(function(){sy.textContent=''},ms)}
  function item(){return A.heal?'heal':A.food&&!A.wilt?foodOf(o,Math.floor(n+.001)).k:''}
  /* 다음에 달라지는 때: 새로 만나는 것과 이름이 바뀌는 때(씨앗 → 새싹, 알 → 애벌레) 가운데 먼저 오는 것 */
  function near(m){var x=o.next(m),i,e=x?x.at:m+30;if(o.guests||o.stage(m)==='알')for(i=m+1;i<e;i++)if(o.stage(i)!==o.stage(m))return{at:i};return x}
  function info(){if(!o||dead)return;var m=Math.floor(n+.001),nx=near(m),k=item(),f=foodOf(o,m).name,g,c;
    var b0=box.style.background;if(!b0)box.style.transition='none';box.style.background=o.bg;if(!b0){void box.offsetWidth;box.style.transition=''}/* 처음 열 때는 바탕색이 바뀌는 모습 없이 */box.style.setProperty('--po',o.on);q('#pnm').textContent=o.name;q('.ptg span').textContent=o.stage(m);q('.ptg small').textContent=o.meter(m);
    fb.hidden=!k||!!fly||!!gro;fb.className='pfd'+(k==='heal'?' h':'');c=fb.querySelector('b');c.textContent=k==='heal'?'':A.food;c.hidden=k==='heal';fb.setAttribute('aria-label',k==='heal'?'살리는 물 주기':f+' 주기');
    if(k){g=fb.querySelector('canvas').getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,150,150);g.setTransform(2.6,0,0,2.6,75,75);food(g,k,1)}
    q('.pnx').textContent=A.wilt?(A.heal?'살리는 물을 주면 바로 살아나요':'다시 저금하면 살아나요'):nx?(nx.at-m===1?'한 번 더 주면 무언가 달라져요':nx.at-m+'번 더 주면 무언가 달라져요'):'다 자랐어요. 정말 대단해요!';
    q('.pwy').textContent=A.wilt&&!A.heal||!A.wilt&&!A.food?A.why:A.wilt?'자란 만큼은 그대로예요.':'';
    q('[data-p=book]').textContent=o.guests?'만난 것 보기':'나방 도감 보기';cv.setAttribute('aria-label',o.name+', '+o.stage(m)+(A.wilt?', 시들었어요':''));dirty=true}
  /* 먹이를 다 먹었거나 살아난 뒤 */
  function done(hl){var m=Math.round(n),u=o.guests&&o.guests.filter(function(x){return x.at===m})[0];info();
    if(hl)say(iga(o.nm)+' 살아났어요!',3000);else if(u)say(u.name+', 새로 나타났어요!',3200);else if(o.id==='moth'&&m%o.LIFE===7)say('나방이 날개를 폈어요!',3200);else if(o.guests&&m>0&&o.stage(m)!==o.stage(m-1))say(iga(o.stage(m))+' 되었어요!',3000);else say('',0)}
  /* 준 것은 바로 저장하고(중간에 닫아도 남게) 그림은 뒤따라감 */
  function feed(x,y){if(dead||!o||fly||gro)return;A=B.get();var k=item();if(!k){info();return}var m=Math.floor(n+.001),ok=k==='heal'?B.heal():B.feed();if(!ok){A=B.get();info();return}
    A=B.get();var far=x==null;fly={k:k,b:A.n,from:far?[310,392]:[x,y],to:o.mouth(m,clock()),p:0,up:far?70:0,x:far?310:x,y:far?392:y};say('');info()}
  /* 고르는 화면. 바꿔도 키우던 생물은 그대로 기다림 */
  function menu(){A=B.get();bk.hidden=true;mn.innerHTML='<div class="pmw"><div class="ptp"><b>'+(A.k?'누구를 키울까요?':'키울 생물을 골라요')+'</b><button type="button" class="pcl" data-p="'+(A.k?'back':'exit')+'" aria-label="닫기">✕</button></div><div class="pgr">'+
      P.list.map(function(x){var c=A.all[x.id]||0;return '<button type="button" class="pcd" data-k="'+x.id+'"'+(x.id===A.k?' aria-current="true"':'')+' style="--c:'+x.bg+'"><canvas width="340" height="340" aria-hidden="true"></canvas>'+(c?'<i>'+esc(x.stage(c))+'</i>':'')+'<span><b>'+esc(x.name)+'</b><small>'+esc(x.line)+'</small></span></button>'}).join('')+
      '</div><p class="pnt">'+(A.k?'바꿔도 키우던 생물은 그대로 기다려요':'나중에 바꿀 수 있어요')+'</p></div>';mn.hidden=false;
    [].forEach.call(mn.querySelectorAll('.pcd'),function(b){var id=b.dataset.k,c=A.all[id]||0;try{thumb(b.querySelector('canvas'),id,c||{tree:21,jelly:15,moth:7,deer:15}[id],{mo:c?A.mo:{tree:4.4}[id]||A.mo,wilt:0,s:A.s})}catch(e){}})}
  function pick(id){B.pick(id);A=B.get();if(o)o.cache={};o=P.by[A.k];n=A.n;fly=gro=null;give=0;wilt=want=A.wilt?1:0;mn.hidden=true;mn.innerHTML='';fit();info();if(item()&&n<1)say(eul(A.heal?'살리는 물':foodOf(o,0).name)+' 끌어다 주거나 눌러요')}
  function book(){var m=Math.floor(n+.001),h='<div class="pbx"><h3>'+(o.guests?'자라면서 만난 것':'나방 도감')+'</h3>';
    if(o.guests)h+='<ul>'+o.guests.map(function(u){return u.at<=m?'<li><b>'+u.at+'번</b>'+esc(u.name)+'</li>':'<li class="no"><b>'+u.at+'번</b>?</li>'}).join('')+'</ul>';
    else{var d=o.done(m),i;h+=d?'<div class="pal">':'<p>나방이 날개를 펴면 여기에 모여요.</p>';for(i=0;i<Math.min(d,60);i++)h+='<canvas width="150" height="150" role="img" aria-label="'+(d-i)+'번째 나방" data-i="'+(d-1-i)+'"></canvas>';if(d)h+='</div>'}
    bk.innerHTML=h+'<button type="button" data-p="shut">닫기</button></div>';bk.hidden=false;
    [].forEach.call(bk.querySelectorAll('canvas'),function(c){o.moth(c.getContext('2d'),o.gene(A.s,+c.dataset.i),75,66,64,1,140,1,true)})}
  function shut(){bk.hidden=true;bk.innerHTML=''}
  function back(){if(!bk.hidden){shut();return true}if(!mn.hidden&&A.k&&o){mn.hidden=true;mn.innerHTML='';fit();return true}return false}
  function at(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*360,(e.clientY-r.top)/r.height*440]}
  fb.onpointerdown=function(e){if(fly||gro||!item())return;drag={x:e.clientX,y:e.clientY,on:false};try{fb.setPointerCapture(e.pointerId)}catch(x){}};
  fb.onpointermove=function(e){if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;var p=at(e);fly={hold:true,k:item(),x:p[0],y:p[1]};fb.style.opacity=.25;dirty=true};
  function drop(e,ok){if(!drag)return;var d=drag;drag=null;fb.style.opacity='';if(!d.on)return;fly=null;skip=performance.now();var p=at(e);if(ok&&p[1]<352&&p[1]>-30&&p[0]>-30&&p[0]<390)feed(p[0],p[1]);dirty=true}
  fb.onpointerup=function(e){drop(e,true)};fb.onpointercancel=function(e){drop(e,false)};
  cv.onpointerdown=function(){ptT=performance.now()+1500;dirty=true};
  box.onclick=function(e){var b=e.target.closest('button');if(!b||dead)return;if(b===fb){if(performance.now()-skip>120)feed();return}var k=b.dataset.p;if(b.dataset.k)pick(b.dataset.k);else if(k==='exit')B.exit();else if(k==='menu')menu();else if(k==='back')back();else if(k==='book')book();else if(k==='shut')shut()};
  function key(e){if(e.key==='Escape'&&!back())B.exit()}
  window.addEventListener('keydown',key);window.addEventListener('resize',fit);
  if(o){fit();info();if(A.wilt)say(A.heal?'살리는 물을 끌어다 주거나 눌러요':'');else if(A.food)say(eul(foodOf(o,n).name)+' 끌어다 주거나 눌러요')}else menu();
  raf=requestAnimationFrame(frame);
  return{back:back,
    /* 앱의 기록이 밖에서 바뀌었을 때(동기화, 자정) */
    sync:function(){if(dead||fly||gro||!mn.hidden)return;var x=B.get();if(!x.k||!P.by[x.k]){A=x;o=null;menu();return}if(!o||x.k!==o.id){A=x;o=P.by[x.k];wilt=x.wilt?1:0}A=x;n=x.n;want=x.wilt?1:0;info()},
    end:function(){dead=true;cancelAnimationFrame(raf);clearTimeout(sayT);window.removeEventListener('keydown',key);window.removeEventListener('resize',fit);if(o)o.cache={};box.onclick=null}};
}
window.YDNPET={open:open,thumb:thumb,foodOf:function(id,n){return foodOf(P.by[id],n).name},has:function(id){return !!P.by[id]}};
})();
