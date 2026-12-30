/* 식기 전에: 저녁 배달 60초. 밀어서 방향을 바꾸고, 가게를 지나면 음식을 받고, 같은 색 집을 지나면 배달료를 받음. 음식이 식을수록 배달료가 줄어듦.
   하나 더 받을지 바로 갈지, 어떤 주문을 집을지, 번 돈으로 전기 자전거나 보온 가방을 살지가 점수를 가름.
   실제에서 가져온 것: 멀수록 배달료가 많음, 비가 오면 배달료가 오름, 여러 개를 묶어 나르기. 빨리 달린다고 이득이 되지 않게 속도는 일정하고 차에 부딪히면 손해 */
PLAY.add('ride',(function(){
'use strict';
var P=PLAY,U=P.U,C=5,T=60,RN=[34,46],CAP=3,PR={bike:9000,box:5000};
var FD=[{n:'치킨',c:'#ff4b3e',d:'#b5251b'},{n:'피자',c:'#ffb400',d:'#b87400'},{n:'국수',c:'#1f9bff',d:'#0f5fa8'},{n:'김밥',c:'#22b573',d:'#0f7547'}];
var ROOF=['#8f7fb8','#b9869e','#7d93bd','#a98a7a','#7fa3a0'];
function make(e){
var W=e.W,H=e.H,fx=e.fx,R=e.rnd;
var ROW=U.cl(Math.round((H-216)/84)+1,5,8),L={};
var st='ready',t=0,time=0,money=0,shown=0,own={},shops=[],blocks=[],bag=[],cars=[],rv=null,hist=[[0,0]],buys=[],tk=0,lastS=-1,msg=null,n={d:0,cold:0,hit:0,max:0},cs=1.2,drops=[],full=0,uid=1,guide=0,coin=0,pops=[];
/* 자리: c 0~4(세로 길), r 0~ROW-1(가로 길). 집과 가게의 문은 아래쪽 가로 길 가운데 */
var me={c:1,r:ROW-2,dx:0,dy:0,wx:0,wy:0,a:-1.57,sv:0,stun:0,inv:0,k:0};
function lay(){var top=78,bot=H-104;L={x0:27,sx:(W-54)/(C-1),y0:top+34,sy:(bot-top-52)/(ROW-1),bot:bot,top:top}}
lay();
function X(c){return L.x0+c*L.sx}function Y(r){return L.y0+r*L.sy}
(function(){for(var j=1;j<ROW;j++)for(var i=0;i<C-1;i++)blocks.push({i:i,j:j,c:i+.5,r:j,k:-1,rf:Math.floor(R()*5),v:Math.floor(R()*3),o:null});
  /* 가게 넷은 한곳에 모인 먹자골목. 집은 흩어져 있어, 갔다가 다시 와야 하니 묶어 갈지가 고민이 됨 */
  var ci=e.first?1:Math.floor(R()*3),cj=e.first?ROW-3:Math.max(1,ROW-3-Math.floor(R()*3)),ch=[[ci,cj+1],[ci+1,cj],[ci,cj],[ci+1,cj+1]].map(function(q){return blocks.filter(function(b){return b.i===q[0]&&b.j===q[1]})[0]});
  var ks=[0,1,2,3];for(var i=3;i>0;i--){var j=Math.floor(R()*(i+1)),s=ks[i];ks[i]=ks[j];ks[j]=s}
  ch.forEach(function(b,i){b.k=ks[i];shops.push({b:b,k:ks[i],o:null,w:i===0?0:i===1?.6:2+i*1.6})});me.c=ci+2;me.r=cj+1})();
function dist(a,b){/* 길로 간 거리(칸) */if(a.r===b.r&&Math.floor(a.c)===Math.floor(b.c))return Math.abs(a.c-b.c);var m=9e9;[Math.floor(a.c),Math.ceil(a.c)].forEach(function(p){[Math.floor(b.c),Math.ceil(b.c)].forEach(function(q){m=Math.min(m,Math.abs(a.c-p)+Math.abs(p-q)+Math.abs(b.c-q)+Math.abs(a.r-b.r))})});return m}
function rain(){return t>=RN[0]&&t<RN[1]}
function busy(b){return shops.some(function(s){return s.o&&s.o.h===b})||bag.some(function(o){return o.h===b})||(rv&&rv.o&&rv.o.h===b)}
function order(s,near){var l=blocks.filter(function(b){if(b.k>=0||busy(b))return false;var d=dist(s.b,b);return near?d>1.4&&d<3.4:d>1.4});if(!l.length)return;var h=l[Math.floor(R()*l.length)],d=dist(s.b,h),f=1100+d*430+R()*900;if(rain())f*=1.5;f=Math.round(f/100)*100;
  s.o={id:uid++,k:s.k,h:h,f:f,s:s,w:0,mx:near?99:12,hot:1,rn:rain()};s.p=1;e.snd('tap')}
function pay(o){return Math.max(100,Math.round(o.f*U.cl(o.hot/.62,0,1)/100)*100)}
function cool(){return 1/((own.box?13:8)*(rain()&&!own.box?.85:1))}
function spd(){return 1.85*(own.bike?1.3:1)}
function want(dx,dy){if(st==='ready'){st='go';e.snd('ring')}me.wx=dx;me.wy=dy;if(me.stun>0)return;if(me.dx||me.dy){if(dx===-me.dx&&dy===-me.dy){me.dx=dx;me.dy=dy;me.wx=me.wy=0;me.thru=false;return}
  /* 곧장 지나친 모퉁이가 바로 뒤(칸의 1/5 안)면 되돌려서 꺾어 줌: 조금 늦게 밀어도 돌게. 방금 꺾은 모퉁이면 다음 모퉁이에서 꺾을 뜻으로 봄 */
  if(me.dx?dy:dx){var p=me.dx?me.c:me.r,s=me.dx||me.dy,q=s>0?Math.floor(p+1e-6):Math.ceil(p-1e-6);if(me.thru&&Math.abs(p-q)<.22&&open(me.dx?q:me.c,me.dx?me.r:q,dx,dy)){if(me.dx)me.c=q;else me.r=q;me.dx=dx;me.dy=dy;me.wx=me.wy=0;me.thru=false}}}else tryTurn()}
function open(c,r,dx,dy){var a=c+dx,b=r+dy;return a>=0&&a<=C-1&&b>=0&&b<=ROW-1}
function tryTurn(){if((me.wx||me.wy)&&open(me.c,me.r,me.wx,me.wy)){me.dx=me.wx;me.dy=me.wy;me.wx=me.wy=0;return true}return false}
function moveMe(dt){if(me.stun>0){me.stun-=dt;return}if(!me.dx&&!me.dy)return;var left=spd()*dt,g=0;while(left>1e-6&&g++<4){var p=me.dx?me.c:me.r;if(Math.abs(p-Math.round(p))<1e-6&&!open(Math.round(me.c),Math.round(me.r),me.dx,me.dy)){me.dx=me.dy=0;return}var s=me.dx||me.dy,nx=s>0?Math.floor(p+1e-6)+1:Math.ceil(p-1e-6)-1,d=Math.abs(nx-p),m=Math.min(d,left);if(me.dx)me.c+=s*m;else me.r+=s*m;left-=m;
    if(d-m<1e-5){me.c=Math.round(me.c);me.r=Math.round(me.r);me.thru=!tryTurn();if(me.thru&&!open(me.c,me.r,me.dx,me.dy)){me.dx=me.dy=0;return}}}}
function at(b,c,r){return Math.abs(r-b.r)<.01&&Math.abs(c-b.c)*L.sx<13}
function take(s){var o=s.o;s.o=null;s.w=1.6+R()*2.6;o.hot=1;bag.push(o);n.max=Math.max(n.max,bag.length);e.snd('pick',bag.length*2);e.buzz(12);fx.burst(X(s.b.c),Y(s.b.r)-14,10,[FD[o.k].c,'#fff'],{v:150});fx.text(X(s.b.c),Y(s.b.r)-30,'받았다!','#fff',17,.7);if(guide===1)guide=2}
function give(o){var v=pay(o),x=X(o.h.c),y=Y(o.h.r),hot=o.hot>.62;bag.splice(bag.indexOf(o),1);money+=v;n.d++;coin++;e.snd(hot?'perfect':'good',Math.min(n.d,10));e.snd('coin',Math.min(n.d,12));e.buzz(20);fx.burst(x,y-16,18,['#ffd23f','#fff',FD[o.k].c],{v:230});fx.text(U.cl(x,hot?108:62,W-(hot?108:62)),y-34-(fx.lt&&time-fx.lt<.5?30:0),(hot?'따끈! ':'')+'+'+U.won(v),hot?'#ffd23f':'#fff',hot?28:22,1.1);fx.lt=time;if(guide===2)guide=3}
function cold(o){bag.splice(bag.indexOf(o),1);n.cold++;var v=Math.min(money,1000);money-=v;e.snd('bad');fx.shake(6);fx.text(U.cl(X(o.h.c),84,W-84),Y(o.h.r)-34,'식었다'+(v?' -'+U.won(v):''),'#9fd4ff',22,1.2)}
function crash(){me.stun=1.05;me.inv=2.4;n.hit++;e.snd('crash');e.buzz(120);fx.shake(14);var x=X(me.c),y=Y(me.r);fx.burst(x,y,22,['#fff','#ffd23f','#b9b4c9'],{v:260});var o=bag.pop();if(o){fx.text(U.cl(x,92,W-92),y-30,FD[o.k].n+' 쏟았다!','#ff9c8c',23,1.3);drops.push({x:x,y:y,k:o.k,t:0})}else fx.text(U.cl(x,60,W-60),y-30,'쿵!','#fff',26)}
function buy(k){if(own[k])return;if(money<PR[k]){e.snd('bad');fx.text(k==='bike'?W-140:W-50,L.bot+6,'돈이 모자라요','#ffb3a6',16);return}money-=PR[k];own[k]=1;buys.push([t,money]);e.snd('buy');e.buzz(30);fx.burst(X(me.c),Y(me.r),22,['#ffd23f','#7dffcf','#fff'],{v:220});msg={s:k==='bike'?'더 빨라졌다!':'천천히 식는다!',t:1.1}}
/* 차 */
function addCar(){var h=R()<.5,line=h?1+Math.floor(R()*(ROW-1)):Math.floor(R()*C),s=R()<.5?1:-1,L0=h?C-1:ROW-1,p=s>0?-.7:L0+.7;if(cars.some(function(c){return c.h===h&&c.l===line&&(c.s!==s||Math.abs(c.p-p)<1.2)}))return;cars.push({h:h,l:line,s:s,p:p,v:.95+R()*.5+Math.min(.4,t/150),c:['#f4f1ff','#ffcf33','#ff7f6e','#7fc4ff','#c9b4ff'][Math.floor(R()*5)],bus:R()<.16,w:0,hk:0})}
function carXY(c){return c.h?[X(c.p),Y(c.l)+c.s*7]:[X(c.l)-c.s*7,Y(c.p)]}
function moveCars(dt){cs-=dt;if(cs<0&&st==='go'){cs=U.lerp(2.5,1.25,t/T);addCar()}
  for(var i=cars.length;i--;){var c=cars[i],v=c.v;cars.forEach(function(o){if(o!==c&&o.h===c.h&&o.l===c.l&&o.s===c.s){var g=(o.p-c.p)*c.s;if(g>0&&g<.75)v=Math.min(v,o.v*.9)}});
    /* 앞에 자전거가 같은 쪽으로 가면 차가 기다림 */
    if(c.h?Math.abs(me.r-c.l)<.06:Math.abs(me.c-c.l)<.06){var q=((c.h?me.c:me.r)-c.p)*c.s;if(q>0&&q<.72&&(c.h?me.dx===c.s:me.dy===c.s))v=Math.min(v,spd()*.8);}
    c.p+=c.s*v*dt;var mx=c.h?C-1:ROW-1;if(c.p<-.9||c.p>mx+.9)cars.splice(i,1)}
  if(me.inv>0){me.inv-=dt;return}if(st!=='go'||(!me.dx&&!me.dy))return;var x=X(me.c)+(me.dy?-me.dy*6:0),y=Y(me.r)+(me.dx?me.dx*6:0);
  cars.forEach(function(c){if(me.inv>0)return;var z=carXY(c),l=c.bus?25:17,cross=c.h?!!me.dy:!!me.dx,head=c.h?me.dx===-c.s:me.dy===-c.s;if(!cross)return;var ax=Math.abs(z[0]-x),ay=Math.abs(z[1]-y);if(c.h?ax<l+5&&ay<15:ay<l+5&&ax<15)crash()})}
/* 다른 배달원: 돈 되는 주문을 집어 감 */
function moveRv(dt){if(!rv){if(t>13&&!e.poster){rv={c:C-1,r:0,o:null,g:null,a:0,k:0};msg=msg||{s:'다른 배달원이 왔다!',t:1.4}}return}
  rv.k+=dt;if(rv.wait>0){rv.wait-=dt;return}if(rv.g&&!rv.o&&(!rv.g.o))rv.g=null;if(!rv.g&&!rv.o){var b=null,bv=0;shops.forEach(function(s){if(s.o&&s.o.w>1.6&&!(guide<3&&e.first)){var v=s.o.f/(dist(rv,s.b)+dist(s.b,s.o.h)+1.5);if(v>bv){bv=v;b=s}}});rv.g=b;if(!b)return}
  var to=rv.o?rv.o.h:rv.g.b,left=1.12*dt,x0=rv.c,y0=rv.r;if(Math.abs(rv.r-to.r)>1e-4){var ic=Math.round(rv.c);if(Math.abs(rv.c-ic)>1e-4){var tc=to.c>rv.c?Math.ceil(rv.c):Math.floor(rv.c);step('c',tc)}else step('r',to.r)}else step('c',to.c);
  function step(k,v){var d=v-rv[k],m=Math.min(Math.abs(d),left);rv[k]+=Math.sign(d)*m;if(m===Math.abs(d))rv[k]=v}
  if(rv.c!==x0||rv.r!==y0)rv.a=turn(rv.a,Math.atan2(rv.r-y0,rv.c-x0),dt*12);
  if(Math.abs(rv.c-to.c)<1e-3&&Math.abs(rv.r-to.r)<1e-3){if(rv.o){rv.o=null;rv.g=null;rv.wait=1.1}else{rv.o=rv.g.o;rv.g.o=null;rv.g.w=2+R()*2.5;e.snd('tap');fx.text(U.cl(X(rv.c),64,W-64),Y(rv.r)-34,'먼저 가져갔다','#d9c2ff',16,1)}}}
function turn(a,b,k){var d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*Math.min(1,k)}
var A={over:false,score:0,ptr:null,
 down:function(x,y,id){if(y>L.bot+14&&x>206&&st==='go'){buy(x<298?'bike':'box');return}A.ptr={id:id,x:x,y:y}},
 move:function(x,y,id){var p=A.ptr;if(!p||p.id!==id)return;var dx=x-p.x,dy=y-p.y;if(Math.max(Math.abs(dx),Math.abs(dy))<17)return;if(Math.abs(dx)>Math.abs(dy))want(dx>0?1:-1,0);else want(0,dy>0?1:-1);p.x=x;p.y=y},
 up:function(x,y,id){if(id===-1||A.ptr&&A.ptr.id===id)A.ptr=null},
 key:function(k,on){if(!on)return;if(k==='ArrowLeft')want(-1,0);else if(k==='ArrowRight')want(1,0);else if(k==='ArrowUp')want(0,-1);else if(k==='ArrowDown')want(0,1);else if(k==='1'&&st==='go')buy('bike');else if(k==='2'&&st==='go')buy('box')},
 step:function(dt){time+=dt;var i;
  if(st==='go'){t+=dt;tk+=dt;if(tk>.5){tk-=.5;hist.push([t,money])}
    shops.forEach(function(s){s.p=Math.max(0,(s.p||0)-dt*2.5);if(s.o){s.o.w+=dt;if(s.o.w>s.o.mx){s.o=null;s.w=1+R()*1.5}}else if((s.w-=dt)<0&&t<T-6)order(s,t<1.5&&s===shops[0])});
    moveMe(dt);moveCars(dt);moveRv(dt);
    if(me.stun<=0)shops.forEach(function(s){if(s.o&&at(s.b,me.c,me.r)){if(bag.length<CAP)take(s);else if(full<=0){full=1.2;fx.text(U.cl(X(me.c),60,W-60),Y(me.r)-30,'가방이 꽉 찼다','#ffb3a6',17)}}});full-=dt;
    for(i=bag.length;i--;){var o=bag[i],h0=o.hot;o.hot-=dt*cool();if(me.stun<=0&&at(o.h,me.c,me.r)){give(o);continue}if(o.hot<=0){cold(o);continue}if(Math.floor(h0/.07)!==Math.floor(o.hot/.07)&&o.hot<.3)e.snd('tick')}
    if(guide===0&&e.first)guide=1;
    if(t-dt<RN[0]&&t>=RN[0]){msg={s:'비 온다! 배달료 1.5배',t:1.7};e.snd('bell');shops.forEach(function(s){if(s.o){s.o.f=Math.round(s.o.f*1.5/100)*100;s.o.rn=1;s.p=1}})}if(t-dt<RN[0]-5&&t>=RN[0]-5)msg={s:'곧 비가 와요',t:1.3};
    var s=Math.ceil(T-t);if(s<=5&&s!==lastS&&s>0){lastS=s;e.snd('tick')}
    if(t>=T){t=T;st='end';shown=money;hist.push([T,money]);e.snd('bell');fx.shake(6);A.over=true}
  }else if(st==='ready'&&!shops[0].o)order(shops[0],true);
  if(me.dx||me.dy){me.a=turn(me.a,Math.atan2(me.dy,me.dx),dt*16);me.k+=dt*spd()*7}
  for(i=drops.length;i--;)if((drops[i].t+=dt)>2.4)drops.splice(i,1);
  if(msg&&(msg.t-=dt)<0)msg=null;shown+=(money-shown)*Math.min(1,dt*14);if(Math.abs(shown-money)<1)shown=money;A.score=money;A.out={hist:hist,buys:buys,n:n}},
 pose:function(){A._pose=1;st='go';t=22;lay();me.c=1.62;me.r=3;me.dx=1;me.dy=0;me.a=0;blocks.forEach(function(b){b.k=-1});shops.forEach(function(s){s.o=null});var q=blocks.filter(function(b){return b.i===1&&b.j===2})[0],p=blocks.filter(function(b){return b.i===2&&b.j===3})[0],z=blocks.filter(function(b){return b.i===0&&b.j===2})[0];if(q&&p){q.k=1;shops=[{b:q,k:1,o:{f:3600,h:z,w:2,mx:12},p:0}];bag=[{id:99,k:0,h:p,f:3400,hot:.8,s:shops[0]}]}cars.push({h:false,l:1,s:1,p:3.42,v:1,c:'#ffcf33'},{h:false,l:3,s:-1,p:2.3,v:1,c:'#7fc4ff'})},
 draw:draw,top:null};
/* ── 그림 ── */
function draw(g){if(A._pose){lay();g.save();g.translate(W*.5,H*.36);g.scale(1.75,1.75);g.translate(-X(me.c),-Y(me.r)+6);scene(g);g.restore()}else{scene(g);hud(g)}}
function scene(g){var i,j,rn=rain();lay();g.fillStyle='#4b4560';g.fillRect(-9,-9,W+18,H+18);
  /* 길의 흰 줄 */
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=2;g.setLineDash([7,8]);g.beginPath();for(j=0;j<ROW;j++){g.moveTo(-5,Y(j));g.lineTo(W+5,Y(j))}for(i=0;i<C;i++){g.moveTo(X(i),L.top-10);g.lineTo(X(i),L.bot+8)}g.stroke();g.setLineDash([]);
  /* 건널목 */
  g.fillStyle='rgba(255,255,255,.2)';for(j=0;j<ROW;j++)for(i=0;i<C;i++){for(var q=-1;q<=1;q++){g.fillRect(X(i)-20,Y(j)+q*9-2.5,5,5);g.fillRect(X(i)+15,Y(j)+q*9-2.5,5,5)}}
  for(i=0;i<blocks.length;i++)block(g,blocks[i]);
  /* 맨 위 줄의 담 */
  g.fillStyle='#8fd18a';for(i=0;i<C-1;i++){P.rr(g,X(i)+15,L.top-14,L.sx-30,Math.max(4,Y(0)-15-L.top+14),8);g.fill()}
  drops.forEach(function(d){g.globalAlpha=Math.min(1,2.4-d.t);food(g,d.k,d.x+8,d.y+8,.6);g.globalAlpha=1});
  /* 배달할 집까지의 길잡이 */
  bag.forEach(function(o){door(g,o.h,o.k,o.hot)});shops.forEach(function(s){if(s.o)door(g,s.o.h,s.k,-1)});
  if(rv)biker(g,X(rv.c),Y(rv.r),rv.a,'#8a63d2','#5f3fa3',rv.o?FD[rv.o.k].c:'#5f3fa3',0,0,rv.k*10);
  cars.forEach(function(c){car(g,c)});
  var ox=me.dy||(!me.dx&&!me.dy&&Math.abs(Math.sin(me.a))>.7)?-Math.sign(Math.sin(me.a))*6:0,oy=ox?0:Math.sign(Math.cos(me.a))*6,mx=X(me.c)+ox,my=Y(me.r)+oy;
  if(me.inv<=0||me.stun>0||Math.floor(time*12)%2)biker(g,mx,my,me.a+(me.stun>0?Math.sin(time*22)*.6:0),'#fff','#ff5a3d',bag.length?FD[bag[bag.length-1].k].c:'#ff5a3d',bag.length,1,me.k);
  /* 가게와 집의 표시는 맨 위에 */
  shops.forEach(function(s){sign(g,s)});bag.forEach(function(o){pin(g,o)});
  if(rn){g.fillStyle='rgba(20,40,110,.22)';g.fillRect(-9,L.top-20,W+18,L.bot-L.top+40);g.strokeStyle='rgba(200,225,255,.5)';g.lineWidth=1.6;g.beginPath();for(i=0;i<46;i++){var x=(i*97+time*90)%(W+30)-10,y=L.top+((i*151+time*620)%(L.bot-L.top));g.moveTo(x,y);g.lineTo(x-4,y+15)}g.stroke()}}
function block(g,b){var x=X(b.i)+15,y=Y(b.j-1)+15,w=L.sx-30,h=L.sy-30,s=b.k>=0;g.fillStyle='rgba(0,0,0,.18)';P.rr(g,x,y+3,w,h,11);g.fill();g.fillStyle=s?'#ffe9c9':['#a9dca2','#b9e2ae','#9fd4a4'][b.v];P.rr(g,x,y,w,h,11);g.fill();
  var cx=x+w/2,by=y+h-4,bw=Math.min(40,w-10),bh=Math.min(24,h*.42),rh=Math.min(17,h*.32);
  if(s){var F=FD[b.k];g.fillStyle='#fff';P.rr(g,cx-bw/2-2,by-bh-6,bw+4,bh+6,4);g.fill();g.fillStyle='#6b4a3a';g.fillRect(cx-6,by-14,12,14);g.fillStyle='#bfe8ff';g.fillRect(cx-bw/2+3,by-13,9,8);g.fillRect(cx+bw/2-12,by-13,9,8);for(var i=0;i<5;i++){g.fillStyle=i%2?'#fff':F.c;var aw=(bw+8)/5,ax=cx-bw/2-4+i*aw;g.beginPath();g.moveTo(ax,by-bh-2);g.lineTo(ax+aw,by-bh-2);g.lineTo(ax+aw,by-bh+7);g.arc(ax+aw/2,by-bh+7,aw/2,0,3.1416);g.fill()}return}
  var on=null;bag.forEach(function(o){if(o.h===b)on=FD[o.k].c});var wall=on||'#fff4e2',rf=on?'#fff':ROOF[b.rf];
  if(b.v===2&&h>44){g.fillStyle=wall;P.rr(g,cx-15,y+6,30,h-10,4);g.fill();g.fillStyle=rf;g.fillRect(cx-17,y+4,34,6);g.fillStyle=on?'rgba(255,255,255,.75)':'#ffd98a';for(var q=0;q<3;q++)for(var r=0;r<2;r++)if(y+16+q*10<by-14)g.fillRect(cx-9+r*12,y+15+q*10,6,6);g.fillStyle='#6b4a3a';g.fillRect(cx-4,by-10,8,10)}
  else{g.fillStyle=wall;g.fillRect(cx-bw/2+3,by-bh,bw-6,bh);g.fillStyle=rf;g.beginPath();g.moveTo(cx-bw/2-3,by-bh+1);g.lineTo(cx-bw/2+9,by-bh-rh);g.lineTo(cx+bw/2-9,by-bh-rh);g.lineTo(cx+bw/2+3,by-bh+1);g.fill();g.fillStyle='#6b4a3a';g.fillRect(cx-4,by-12,8,12);g.fillStyle=on?'rgba(255,255,255,.75)':'#ffd98a';g.fillRect(cx-bw/2+7,by-bh+5,6,6);g.fillRect(cx+bw/2-13,by-bh+5,6,6)}
  g.fillStyle='#5aa862';g.beginPath();g.arc(x+8,y+9,5,0,6.283);g.fill();if(b.v)g.beginPath(),g.arc(x+w-8,y+h-9,4.5,0,6.283),g.fill()}
/* 집 앞 바닥 표시: 받은 음식이면 진하게, 아직 가게에 있으면 옅게 */
function door(g,b,k,hot){var x=X(b.c),y=Y(b.r),on=hot>=0,p=.5+.5*Math.sin(time*(hot<.35?11:5));g.globalAlpha=on?1:.55;g.fillStyle=FD[k].c;P.rr(g,x-13,y-13,26,26,8);g.fill();g.globalAlpha=on?.35+.4*p:.25;g.strokeStyle='#fff';g.lineWidth=3;P.rr(g,x-13-p*4*on,y-13-p*4*on,26+p*8*on,26+p*8*on,9);g.stroke();g.globalAlpha=on?1:.8;food(g,k,x,y,.5);g.globalAlpha=1}
function pin(g,o){var x=X(o.h.c),y=Y(o.h.r)-22,v=pay(o),c=o.hot>.62?'#17131f':o.hot>.3?'#a85a00':'#d12020',b=o.hot<.3?Math.sin(time*22)*1.8:0;var w=54;x=U.cl(x,w/2+4,W-w/2-4)+b;g.fillStyle='#fff';P.rr(g,x-w/2,y-34,w,28,10);g.fill();g.strokeStyle=FD[o.k].c;g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(X(o.h.c)-6,y-8);g.lineTo(X(o.h.c)+6,y-8);g.lineTo(X(o.h.c),y+1);g.fill();P.txt(g,U.won(v),x,y-22,17,c,'center');g.fillStyle='#e6e1ee';g.fillRect(x-w/2+7,y-12,w-14,3);g.fillStyle=o.hot>.62?'#ff7a1a':o.hot>.3?'#ffb400':'#3aa0ff';g.fillRect(x-w/2+7,y-12,(w-14)*o.hot,3)}
function sign(g,s){var x=X(s.b.c),y=Y(s.b.r)-L.sy+30,F=FD[s.k],o=s.o,z=1+(s.p||0)*.35;if(!o){g.globalAlpha=.55;g.fillStyle='#fff';g.beginPath();g.arc(x,y+3,12,0,6.283);g.fill();food(g,s.k,x,y+3,.5);g.globalAlpha=1;return}
  var hop=Math.abs(Math.sin(time*4+s.k))*3,w=82;g.save();g.translate(U.cl(x,w/2+4,W-w/2-4),y-hop);g.scale(z,z);g.fillStyle=F.c;P.rr(g,-w/2,-15,w,30,12);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-w/2+15,0,12.5,0,6.283);g.fill();food(g,s.k,-w/2+15,0,.56);P.txt(g,U.won(o.f),11,1,16,'#fff','center',F.d);
  if(o.mx-o.w<4){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(-w/2+15,0,14,-1.57,-1.57+6.283*U.cl((o.mx-o.w)/4,0,1));g.stroke()}g.restore()}
function food(g,k,x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';var i;
  if(k===0){g.strokeStyle='#fff3dc';g.lineWidth=6;g.beginPath();g.moveTo(6,7);g.lineTo(14,15);g.stroke();g.fillStyle='#fff3dc';g.beginPath();g.arc(13,17,4,0,6.283);g.arc(17,13,4,0,6.283);g.fill();g.fillStyle='#b8621b';g.beginPath();g.ellipse(-4,-4,13,16,-.8,0,6.283);g.fill();g.fillStyle='#e58f35';g.beginPath();g.ellipse(-6,-7,8,10,-.8,0,6.283);g.fill()}
  else if(k===1){g.fillStyle='#c9752a';g.beginPath();g.moveTo(-17,-12);g.quadraticCurveTo(0,-21,17,-12);g.lineTo(15,-6);g.quadraticCurveTo(0,-14,-15,-6);g.fill();g.fillStyle='#ffd75e';g.beginPath();g.moveTo(-15,-8);g.quadraticCurveTo(0,-15,15,-8);g.lineTo(0,19);g.fill();g.fillStyle='#d93a2b';g.beginPath();g.arc(-5,-4,3.6,0,6.283);g.arc(6,-3,3.6,0,6.283);g.arc(0,6,3.2,0,6.283);g.fill()}
  else if(k===2){g.strokeStyle='#8a5a33';g.lineWidth=2.6;g.beginPath();g.moveTo(3,-18);g.lineTo(9,-2);g.moveTo(9,-19);g.lineTo(12,-2);g.stroke();g.strokeStyle='#ffe08a';g.lineWidth=3;for(i=-2;i<=2;i++){g.beginPath();g.arc(i*5,-2,4,3.14,6.283);g.stroke()}g.fillStyle='#e9503f';g.beginPath();g.moveTo(-17,-2);g.lineTo(17,-2);g.quadraticCurveTo(15,15,7,16);g.lineTo(-7,16);g.quadraticCurveTo(-15,15,-17,-2);g.fill();g.fillStyle='#fff';g.fillRect(-15,3,30,3)}
  else{g.fillStyle='#17332a';g.beginPath();g.arc(0,0,16,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,12.5,0,6.283);g.fill();g.fillStyle='#ffd23f';g.fillRect(-7,-6,7,6);g.fillStyle='#ff7a1a';g.beginPath();g.arc(4,-3,4,0,6.283);g.fill();g.fillStyle='#2fa35b';g.beginPath();g.arc(-3,5,4,0,6.283);g.fill();g.fillStyle='#ff8fa3';g.fillRect(2,3,6,5)}
  g.restore()}
function car(g,c){var z=carXY(c),l=c.bus?25:17,w=9.5;g.save();g.translate(z[0],z[1]);g.rotate(c.h?(c.s>0?0:3.1416):(c.s>0?1.5708:-1.5708));var gl=g.createLinearGradient(l,0,l+46,0);gl.addColorStop(0,'rgba(255,240,170,.5)');gl.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=gl;g.beginPath();g.moveTo(l-2,-6);g.lineTo(l+46,-17);g.lineTo(l+46,17);g.lineTo(l-2,6);g.fill();
  g.fillStyle='rgba(0,0,0,.25)';P.rr(g,-l+1,-w+3,l*2,w*2,6);g.fill();g.fillStyle=c.bus?'#3ab795':c.c;P.rr(g,-l,-w,l*2,w*2,6);g.fill();g.fillStyle='#2a2540';if(c.bus){P.rr(g,l-9,-w+2.5,6,w*2-5,2);g.fill();for(var i=0;i<3;i++)g.fillRect(-l+6+i*11,-w+1.5,7,3),g.fillRect(-l+6+i*11,w-4.5,7,3)}else{P.rr(g,2,-w+2.5,6,w*2-5,2);g.fill();P.rr(g,-l+4,-w+3,5,w*2-6,2);g.fill()}g.fillStyle='#fff6c9';g.fillRect(l-3,-w+1.5,3,4);g.fillRect(l-3,w-5.5,3,4);g.fillStyle='#ff3b30';g.fillRect(-l,-w+2,2.4,4);g.fillRect(-l,w-6,2.4,4);g.restore()}
function biker(g,x,y,a,hm,body,box,nb,mine,k){g.save();g.translate(x,y);if(mine){g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(0,0,20,0,6.283);g.fill()}g.rotate(a);g.scale(1.12,1.12);g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(0,3,17,8,0,0,6.283);g.fill();
  g.fillStyle='#1c1830';P.rr(g,8,-2.2,11,4.4,2);g.fill();P.rr(g,-19,-2.2,11,4.4,2);g.fill();g.strokeStyle='#d9d4ea';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-10,0);g.lineTo(11,0);g.moveTo(9,-7);g.lineTo(9,7);g.stroke();
  var f=Math.sin(k)*3;g.strokeStyle='#2b2540';g.lineWidth=4;g.beginPath();g.moveTo(-2,-4);g.lineTo(2+f,-6);g.moveTo(-2,4);g.lineTo(2-f,6);g.stroke();g.fillStyle=body;g.beginPath();g.ellipse(-1,0,7,8.5,0,0,6.283);g.fill();g.strokeStyle=body;g.lineWidth=4;g.beginPath();g.moveTo(1,-6);g.lineTo(8,-6);g.moveTo(1,6);g.lineTo(8,6);g.stroke();
  g.fillStyle=box;P.rr(g,-19,-8.5,13,17,3);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-19,-1.5,13,3);g.fillStyle=hm;g.beginPath();g.arc(3,0,6.6,0,6.283);g.fill();g.fillStyle=mine?'#ff5a3d':'#fff';g.fillRect(-2.5,-1.6,10,3.2);g.fillStyle='#2b2540';g.beginPath();g.arc(3,0,6.6,-.7,.7);g.lineTo(6,0);g.fill();
  if(own.bike&&mine){g.strokeStyle='#7dffcf';g.lineWidth=2.4;g.beginPath();g.moveTo(-25,-6);g.lineTo(-33-f,-6);g.moveTo(-25,6);g.lineTo(-33+f,6);g.stroke()}g.restore()}
function hud(g){var i,rn=rain(),bw=W-86;g.fillStyle='#2a2440';g.fillRect(-9,-9,W+18,L.top-3);g.fillStyle='#191430';P.rr(g,16,13,bw,20,10);g.fill();g.fillStyle='rgba(110,170,255,.75)';g.fillRect(16+bw*RN[0]/T,14,bw*(RN[1]-RN[0])/T,18);g.fillStyle='#ff7a1a';P.rr(g,16,13,Math.max(20,bw*t/T),20,10);g.fill();if(t<RN[0]+4)P.txt(g,'비 1.5배',16+bw*(RN[0]+RN[1])/2/T,24,12.5,'#fff','center');g.fillStyle='#fff';g.beginPath();g.arc(16+Math.max(10,bw*t/T),23,11,0,6.283);g.fill();P.txt(g,String(Math.ceil(T-t)),16,50,24,T-t<=10?'#ff8f7d':'#fff');P.txt(g,U.won(shown),W-14-54,50,27,'#ffd23f','right');
  /* 가방 */
  g.fillStyle='#2a2440';g.fillRect(-9,L.bot+8,W+18,H);for(i=0;i<CAP;i++){var o=bag[i],x=36+i*62,y=L.bot+57;g.fillStyle=o?'#fff':'#3d3560';g.beginPath();g.arc(x,y,26,0,6.283);g.fill();if(o){food(g,o.k,x,y-5,.85);P.txt(g,U.won(pay(o)),x,y+15,12,'#17131f','center');g.lineWidth=5;g.strokeStyle='#5a5080';g.beginPath();g.arc(x,y,28,0,6.283);g.stroke();g.strokeStyle=o.hot>.62?'#ff7a1a':o.hot>.3?'#ffd23f':'#4db1ff';g.beginPath();g.arc(x,y,28,-1.57,-1.57+6.283*o.hot);g.stroke()}else food(g,i%2?1:0,x,y,0)}
  [['bike','전기 자전거','빠르게',206],['box','보온 가방','덜 식게',298]].forEach(function(q){var k=q[0],can=money>=PR[k]&&!own[k],y=L.bot+18;g.fillStyle=own[k]?'#2f6b57':can?'#ffd23f':'#3d3560';P.rr(g,q[3],y,84,78,16);g.fill();var c=own[k]?'#bff5dd':can?'#17131f':'#a79fc9';P.txt(g,q[1],q[3]+42,y+18,14.5,c,'center');P.txt(g,q[2],q[3]+42,y+37,12.5,c,'center',null,1);P.txt(g,own[k]?'샀다!':U.won(PR[k]),q[3]+42,y+59,own[k]?18:20,c,'center')});
  if(st==='ready'){var hx=Math.sin(time*2.2)*34;g.fillStyle='rgba(20,14,40,.62)';P.rr(g,34,H*.44-46,W-68,116,22);g.fill();P.txt(g,'밀어서 방향 바꾸기',W/2,H*.44-14,28,'#fff','center');P.hand(g,W/2+hx,H*.44+16,.86,true)}
  else if(e.first&&guide===1&&!A._pose)P.txt(g,'가게를 지나면 받아요',W/2,L.top+10,22,'#fff','center','#2a2440');else if(e.first&&guide===2)P.txt(g,'식기 전에 같은 색 집으로!',W/2,L.top+10,22,'#ffd23f','center','#2a2440');
  if(e.first&&guide<3&&st!=='end'){var tg=guide===2&&bag[0]?bag[0].h:shops[0].o?shops[0].b:null;if(tg&&st==='go'){var ay=Y(tg.r)+30+Math.sin(time*8)*5;g.fillStyle='#ffd23f';g.strokeStyle='#2a2440';g.lineWidth=3;g.beginPath();g.moveTo(X(tg.c),ay-10);g.lineTo(X(tg.c)+13,ay+8);g.lineTo(X(tg.c)-13,ay+8);g.closePath();g.stroke();g.fill()}}
  if(msg)P.txt(g,msg.s,W/2,H*.4,32,'#fff','center','#2a2440')}
A.size=function(h){H=h;lay()};A.dbg=function(){return{st:st,t:t,T:T,me:me,bag:bag,shops:shops,cars:cars,rv:rv,money:money,own:own,spd:spd(),dist:dist,pay:pay,ROW:ROW,C:C,cool:cool(),PR:PR,rain:rain()}};
return A}
return{name:'식기 전에',sub:'하나 더 받을까, 바로 갈까',col:'#5a3fa0',edge:'#2a2440',make:make};
})());
