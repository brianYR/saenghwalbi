/* 달밤 나방 (잎): 알 → 애벌레 → 고치 → 나방. 여덟 번에 한 마리. 날개 무늬는 seed와 몇 번째인지로 정해져 마리마다 다르고, 다시 열어도 같음. 다 자란 나방은 달 둘레를 날고 도감에 남음 */
(function(){
'use strict';
var P=window.PET,U=P.U,TA=6.2832,LIFE=8;
/* 날개 색: 바탕, 띠, 안쪽, 테두리, 눈알 무늬, 몸 */
var PAL=[
  ['#bfe8c4','#eaf7d8','#7fc79a','#8b5a9e','#f6c84e','#f7f2e4'],['#e8743b','#ffd9a0','#a83a2a','#4a1f2e','#5fc3d9','#f1c9a0'],
  ['#3f6fd0','#a9d4ff','#23378c','#141a44','#ffd75e','#c9d6f2'],['#f2b8c6','#fff0ee','#d1667f','#7a2f55','#4a8fb8','#fff3ec'],
  ['#6b4a9e','#d9b8ff','#3a2468','#1f1238','#ff9e5e','#d8c6ee'],['#efd9a4','#fff8e0','#b98a4a','#5c3a26','#c4453a','#f3e6c8'],
  ['#1f8f8a','#b9f2dc','#0f4f5c','#0a2a36','#ff7a86','#cdeee2'],['#c93a4c','#ffc0a8','#6e1a34','#2c0e20','#ffe28a','#f6cfc0'],
  ['#9aa6b8','#f2f5fa','#5b6880','#2b3244','#ffb03a','#eef1f6'],['#d9b52e','#fff3b0','#8a6a14','#33240c','#3f5fc0','#f8edc0']];
function gene(seed,k){var r=U.rng(seed*7919+k*104729+13),q=function(a,b){return a+(b-a)*r()};
  /* 색은 앞서 나온 것과 겹치지 않게 차례를 섞어 돌림 */
  var o=PAL.map(function(_,i){return i}),s=U.rng(seed*31+Math.floor(k/PAL.length)*77+5),i,j,t;for(i=o.length-1;i>0;i--){j=Math.floor(s()*(i+1));t=o[i];o[i]=o[j];o[j]=t}
  return{c:PAL[o[k%PAL.length]],kind:Math.floor(r()*5),ap:q(-74,-52),ax:q(88,106),hook:q(-6,10),tail:r()<.45?q(26,48):0,sc:r()<.6?q(2,6):0,m:3+Math.floor(r()*4),f:q(.76,.88),e:q(8,14.5),eh:r()<.7?q(9,16):0,ex:q(.5,.68),bands:1+Math.floor(r()*3),hw:q(.88,1.12),id:seed+'-'+k,k:k,r:r()}}
function fore(g,G,k){var a=G.ax*k,b=G.ap*k,i;g.beginPath();g.moveTo(0,-7*k);g.bezierCurveTo(a*.3,-34*k,a*.68,b*1.12,a,b);var tx=80*k,ty=14*k,m=G.m;
  for(i=0;i<m;i++){var u=(i+.5)/m,v=(i+1)/m,X=function(z){return U.lerp(a,tx,z)+Math.sin(z*3.14)*G.hook*k},Y=function(z){return U.lerp(b,ty,z)};g.quadraticCurveTo(X(u)+(G.sc?G.sc*k*1.5:0),Y(u),X(v),Y(v))}
  g.bezierCurveTo(56*k,22*k,24*k,16*k,0,10*k);g.closePath()}
function hind(g,G,k){var h=G.hw,i,m=G.m+1;g.beginPath();g.moveTo(0,4*k);g.bezierCurveTo(24*k,2*k,58*k*h,-2*k,72*k*h,14*k);
  var pt=function(v){var a=-.18+v*1.95;return[(18+Math.cos(a)*56*h)*k,(26+Math.sin(a)*50)*k]};
  for(i=0;i<m;i++){var a=pt((i+.5)/m),b=pt((i+1)/m);g.quadraticCurveTo(a[0]+G.sc*k*1.2,a[1]+G.sc*k*1.2,b[0],b[1])}
  g.bezierCurveTo(4*k,66*k,1*k,44*k,0,24*k);g.closePath()}
/* 뒷날개 꼬리: 있는 나방도 있고 없는 나방도 있음 */
function tail(g,G,w){var L=G.tail,x=34*G.hw,y=66;g.beginPath();g.moveTo(x-9+w,y-6);g.bezierCurveTo(x-3+w,y+L*.4,x-1+w,y+L*.62,x+1+w*.6,y+L*.74);g.bezierCurveTo(x-6+w,y+L+4-w,x+12-w,y+L+12-w,x+15-w,y+L*.8);g.bezierCurveTo(x+16-w,y+L*.55,x+7-w,y+L*.4,x+14-w,y-10);g.closePath()}
function spot(g,x,y,r,G){P.disc(g,x,y,r*1.28,G.c[3]);P.disc(g,x,y,r*1.08,G.c[1]);P.disc(g,x,y,r*.84,G.c[4]);P.disc(g,x,y,r*.52,G.c[3]);P.ell(g,x-r*.18,y-r*.2,r*.17,r*.13,0,'#fff')}
function wing(g,G){ /* 오른쪽 날개 한 벌. 어깨가 (0,0), 앞날개 끝이 약 (100,-65) */
  var c=G.c,r=U.rng(Math.floor(G.r*1e6)),i,j;
  if(G.tail){tail(g,G,0);g.fillStyle=c[3];g.fill();tail(g,G,2.6);g.fillStyle=P.grad(g,0,66,0,66+G.tail,[c[0],c[1]]);g.fill();P.disc(g,34*G.hw+7,66+G.tail*.86,3.2,c[4])}
  [hind,fore].forEach(function(S,w){
    var W=w===1;S(g,G,1);g.fillStyle=c[3];g.fill();g.save();S(g,G,1);g.clip();
    S(g,G,.945);g.fillStyle=c[0];g.fill();
    if(!W){S(g,G,.93);g.fillStyle=P.grad(g,0,10,70,70,[c[2],c[0],U.mix(c[0],c[1],.4)]);g.fill()}
    else{S(g,G,.93);g.fillStyle=P.grad(g,0,0,100,-40,[c[2],c[0],U.mix(c[0],c[1],.3)]);g.fill()}
    /* 가장자리와 나란한 띠 */
    for(i=0;i<G.bands;i++){var k=G.f-i*.17;S(g,G,k);g.fillStyle=c[1];g.fill();S(g,G,k-.045);g.fillStyle=i%2?c[0]:U.mix(c[0],c[2],.35);g.fill()}
    g.strokeStyle=U.al(c[3],.3);g.lineWidth=.9;for(i=0;i<8;i++){var a=W?-.82+i*.13:-.02+i*.2;g.beginPath();g.moveTo(0,W?0:14);g.quadraticCurveTo(Math.cos(a)*50,Math.sin(a)*46+(W?0:14),Math.cos(a+.05)*125,Math.sin(a+.05)*125+(W?0:14));g.stroke()}
    if(G.kind===1)for(i=0;i<7;i++){a=W?-.78+i*.15:.02+i*.22;g.strokeStyle=U.al(c[3],.75);g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(Math.cos(a)*(38+i%2*9),Math.sin(a)*(38+i%2*9)+(W?0:12));g.lineTo(Math.cos(a)*(W?74:58),Math.sin(a)*(W?74:58)+(W?0:12));g.stroke()}
    if(G.kind===2)for(i=0;i<9;i++){a=W?-.74+(i%5)*.19:.08+(i%5)*.3;j=i<5?.62:.36;P.disc(g,Math.cos(a)*112*j,Math.sin(a)*100*j+(W?0:18),i<5?4.4:3,c[i%2?4:1])}
    if(G.kind===3){g.strokeStyle=U.al(c[3],.6);g.lineWidth=1.7;for(j=0;j<3;j++){g.beginPath();for(i=0;i<=24;i++){a=W?-.95+i*.06:-.25+i*.09;k=(W?84:62)-j*16+Math.sin(i*1.35)*3.4;g[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k+(W?0:12))}g.stroke()}}
    if(G.kind===4){g.fillStyle=U.al(c[4],.85);g.beginPath();if(W)g.ellipse(34,-14,20,7.5,-.52,0,TA);else g.ellipse(24,28,15,9,.8,0,TA);g.fill();g.strokeStyle=c[3];g.lineWidth=1.4;g.stroke()}
    /* 가장자리 점 */
    for(i=0;i<G.m+3;i++){var u=(i+.5)/(G.m+3);if(W)P.disc(g,U.lerp(G.ax,80,u)*.9+Math.sin(u*3.14)*G.hook*.9,U.lerp(G.ap,14,u)*.9,2.1,c[1]);else{a=-.1+u*1.8;P.disc(g,(18+Math.cos(a)*56*G.hw)*.9,(26+Math.sin(a)*50)*.9,1.9,c[1])}}
    /* 비늘 가루 */
    for(i=0;i<230;i++){g.fillStyle=U.al(i%3?c[3]:c[1],.16);g.fillRect(r()*112,W?-82+r()*104:r()*84,1.3,1.3)}
    if(W)spot(g,G.ax*G.ex,G.ap*G.ex*.8+2,G.e*.8,G);else if(G.eh)spot(g,40*G.hw,36,G.eh*.86,G);
    if(W){g.fillStyle=P.grad(g,0,0,34,0,[U.al('#ffffff',.3),'rgba(255,255,255,0)']);g.fillRect(0,-60,34,90)}
    g.restore();
  });
}
var WC={};
function wingImg(G,sz){var k=G.id+'|'+sz;if(!WC[k]){var s=sz/100,c=P.cv(130*s,240*s),g=c.getContext('2d');g.scale(s,s);g.translate(4,88);wing(g,G);WC[k]=c}return WC[k]}
function moth(g,G,x,y,size,open,sz,t,big){ /* size: 앞날개 길이(점) */
  var s=size/100,im=wingImg(G,sz||Math.max(40,Math.ceil(size*2/20)*20)),i,d;g.save();g.translate(x,y);g.scale(s,s);
  for(d=-1;d<2;d+=2){g.save();g.scale(d*Math.max(.03,open),1);g.drawImage(im,-4,-88,130,240);g.restore()}
  var c=G.c[5],D=U.mix(c,G.c[3],.55);
  P.ell(g,0,34,7.5,26,0,D);P.ell(g,-1.4,33,6,25,0,c);for(i=0;i<5;i++){g.strokeStyle=U.al(D,.85);g.lineWidth=2;g.beginPath();g.moveTo(-6.4+i*.5,18+i*8);g.quadraticCurveTo(0,22+i*8,6.4-i*.5,18+i*8);g.stroke()}
  P.ell(g,0,2,10.5,14.5,0,D);P.ell(g,-1.5,1,8.8,13,0,c);
  if(big){g.strokeStyle=U.al('#ffffff',.5);g.lineWidth=1.2;for(i=0;i<14;i++){var a=i/14*TA;g.beginPath();g.moveTo(Math.cos(a)*6,2+Math.sin(a)*10);g.lineTo(Math.cos(a)*11,2+Math.sin(a)*15);g.stroke()}}
  P.disc(g,0,-14,6.4,c);P.disc(g,-4.6,-15.4,2.5,'#1a1020');P.disc(g,4.6,-15.4,2.5,'#1a1020');if(big){P.disc(g,-5,-16.3,.8,'#fff');P.disc(g,4.2,-16.3,.8,'#fff')}
  g.strokeStyle=big?U.mix(c,'#ffffff',.25):D;for(d=-1;d<2;d+=2){g.lineWidth=2;g.beginPath();g.moveTo(d*2.5,-19);g.quadraticCurveTo(d*10,-38,d*27,-45+Math.sin((t||0)*1.6)*1.5);g.stroke();if(size>26){g.lineWidth=1;g.beginPath();for(i=1;i<9;i++){var u=i/9,px=d*(2.5+24.5*u*(.45+.55*u)),py=-19-26*Math.sin(u*1.4),l=5.5*Math.sin(u*3)+1.6;g.moveTo(px,py);g.lineTo(px+d*l*.9,py+l);g.moveTo(px,py);g.lineTo(px-d*l*.1,py-l*1.1)}g.stroke()}}
  g.restore();
}
/* 큰 잎과 먹은 자리 */
var LX=196,LY=238;
function leaf(g,bite,dark){g.save();g.translate(LX,LY);g.rotate(.2);
  var p=function(){g.beginPath();g.moveTo(-150,-14);g.bezierCurveTo(-104,-78,20,-82,142,-6);g.bezierCurveTo(24,56,-98,52,-150,-14);g.closePath()};
  p();g.fillStyle=P.grad(g,-60,-60,40,60,['#7fc065','#3f8f55','#1f5a48']);g.fill();g.save();p();g.clip();g.fillStyle='rgba(10,50,50,.3)';g.beginPath();g.moveTo(-150,-14);g.quadraticCurveTo(0,-16,142,-6);g.lineTo(142,80);g.lineTo(-150,80);g.fill();
  g.strokeStyle='rgba(214,240,170,.6)';g.lineWidth=2.4;g.beginPath();g.moveTo(-150,-14);g.quadraticCurveTo(0,-16,140,-6);g.stroke();g.lineWidth=1.1;for(var i=0;i<9;i++){var x=-116+i*27;g.beginPath();g.moveTo(x,-15);g.quadraticCurveTo(x+22,-34,x+40,-66);g.moveTo(x,-15);g.quadraticCurveTo(x+22,8,x+38,48);g.stroke()}g.restore();
  g.globalCompositeOperation='destination-out';var r=U.rng(4),N=Math.floor(bite);for(i=0;i<=N&&i<34;i++){var f=i===N?bite-N:1,a=138-i*7.4,y=(i%2?-1:1)*(4+Math.min(46,i*2.7));P.disc(g,a-6+r()*5,y-6,(13+r()*6)*f,'#000')}
  g.restore()}
function twig(g){g.strokeStyle='#2a1a24';g.lineCap='round';g.lineWidth=11;g.beginPath();g.moveTo(-20,150);g.bezierCurveTo(60,176,120,150,210,168);g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(200,167);g.bezierCurveTo(260,180,300,160,380,150);g.stroke();g.strokeStyle='#5c3d46';g.lineWidth=3.4;g.beginPath();g.moveTo(-20,146);g.bezierCurveTo(60,172,120,146,210,164);g.bezierCurveTo(260,176,300,156,380,146);g.stroke();
  g.strokeStyle='#2a1a24';g.lineWidth=4;g.beginPath();g.moveTo(40,164);g.quadraticCurveTo(38,190,52,212);g.stroke();
  [[300,162,.5,.8],[332,156,-2.2,.7],[84,163,-1.9,.62],[250,170,1.9,.55]].forEach(function(a){g.save();g.translate(a[0],a[1]);g.rotate(a[2]);g.scale(a[3],a[3]);g.fillStyle='#2f7556';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(18,-22,48,-20,66,0);g.bezierCurveTo(46,16,18,16,0,0);g.fill();g.fillStyle='#235a4a';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(34,-2,66,0);g.bezierCurveTo(46,16,18,16,0,0);g.fill();g.restore()})}
/* 애벌레: 등에 뿔 하나, 옆구리에 빗금. 빗금 색이 나올 날개 색 */
function larva(g,G,k,t,eat,wilt){
  var L=[0,52,92,140,186][Math.floor(k)]||0,L2=[52,92,140,186,186][Math.floor(k)]||186;L=U.lerp(L,L2,k%1);if(k<1)L=52*k;var m=11,i,w=L*.088+2.4,pt=[],sp=Math.sin(t*2.1);
  g.save();g.translate(LX+52-eat*6,LY-46+k*1.5);g.rotate(.17);
  for(i=0;i<m;i++){var u=i/(m-1),x=-u*L*.94+ (i>0?Math.sin(t*2.1-i*.8)*L*.008:0),y=-w*(.55+.28*Math.sin(u*3.1))-Math.max(0,Math.sin(t*1.05))*Math.sin(u*3.14)*L*.035-(i===0?w*.35-Math.abs(Math.sin(t*7))*eat*3:0);pt.push([x,y,w*(.74+.42*Math.sin(.5+u*2.35))])}
  g.fillStyle='#d9a878';for(i=1;i<m;i++)if(i<4||i>6||i===5){var f=pt[i];P.ell(g,f[0],f[1]+f[2]*.92,w*.2,w*.34,0,'#c98a64')}
  var a=pt[m-1];g.strokeStyle=G.c[3];g.lineCap='round';g.lineWidth=Math.max(1.4,w*.22);g.beginPath();g.moveTo(a[0],a[1]-a[2]*.7);g.quadraticCurveTo(a[0]-w*.9,a[1]-w*1.5,a[0]-w*1.5,a[1]-w*1.3+sp);g.stroke();
  for(i=m-1;i>0;i--){f=pt[i];P.disc(g,f[0],f[1],f[2],'#4f8f5a')}
  for(i=m-1;i>0;i--){f=pt[i];P.disc(g,f[0],f[1]-f[2]*.1,f[2]*.9,i%2?'#8fd07a':'#83c571');P.ell(g,f[0]-f[2]*.1,f[1]-f[2]*.46,f[2]*.56,f[2]*.26,-.1,'rgba(240,255,200,.55)');
    if(L>40){g.strokeStyle=G.c[0];g.lineWidth=f[2]*.26;g.beginPath();g.moveTo(f[0]+f[2]*.42,f[1]+f[2]*.42);g.lineTo(f[0]-f[2]*.38,f[1]-f[2]*.22);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=f[2]*.09;g.beginPath();g.moveTo(f[0]+f[2]*.42,f[1]+f[2]*.6);g.lineTo(f[0]-f[2]*.44,f[1]-f[2]*.06);g.stroke();P.ell(g,f[0]-f[2]*.12,f[1]+f[2]*.46,f[2]*.1,f[2]*.15,0,G.c[4])}}
  a=pt[0];P.disc(g,a[0]+w*.3,a[1],w*.8,'#6b4a34');P.disc(g,a[0]+w*.24,a[1]-w*.1,w*.68,'#a9784e');var b=wilt>.5||t%5<.13?.15:1;P.ell(g,a[0]+w*.52,a[1]-w*.08,w*.17,w*.2*b,0,'#1c1016');P.disc(g,a[0]+w*.57,a[1]-w*.16,w*.06*b,'#fff');
  g.strokeStyle='#6b4a34';g.lineWidth=1.3;g.beginPath();g.moveTo(a[0]+w*.86,a[1]+w*.2);g.lineTo(a[0]+w*1.3,a[1]+w*.1+sp);g.stroke();
  g.restore();
}
function cocoon(g,G,k,t,n){ /* k 0~1: 실을 감는 동안, 1~2: 안에서 색이 비침 */
  var s=U.cl(k,0,1),in_=U.cl(k-1,0,1),i;g.save();g.translate(182,170);g.rotate(Math.sin(t*1.1)*.05+(in_>.5?Math.sin(t*13)*.022*Math.max(0,Math.sin(t*.9)):0));
  g.strokeStyle='rgba(255,250,235,.8)';g.lineWidth=1.4;for(i=-2;i<3;i++){g.beginPath();g.moveTo(i*7,-4);g.lineTo(i*2.4,30);g.stroke()}
  g.globalAlpha=s;g.save();g.globalCompositeOperation='lighter';P.disc(g,0,92,120,P.rad(g,0,92,120,[U.al(G.c[0],.2+.45*in_),U.al(G.c[0],0)]));g.restore();
  var body=function(){g.beginPath();g.moveTo(0,20);g.bezierCurveTo(34,30,44,72,40,104);g.bezierCurveTo(37,140,16,162,0,166);g.bezierCurveTo(-16,162,-37,140,-40,104);g.bezierCurveTo(-44,72,-34,30,0,20)};
  body();g.fillStyle=P.grad(g,-40,40,40,140,['#fff6e2','#e6cfae','#a98a78']);g.fill();g.save();body();g.clip();
  if(in_>0){g.globalAlpha=in_*.75;P.ell(g,0,96,30,58,0,U.al(G.c[2],.75));for(var d=-1;d<2;d+=2){P.ell(g,d*13,96,13,44,d*.12,G.c[0]);P.disc(g,d*14,84,7,G.c[3]);P.disc(g,d*14,84,4.6,G.c[4]);P.ell(g,d*12,122,7,14,0,G.c[1])}g.globalAlpha=1}
  for(i=0;i<46;i++){g.strokeStyle=i%3?'rgba(255,252,240,.36)':'rgba(120,90,80,.2)';g.lineWidth=1+i%2*.5;var y=20+i*3.4;g.beginPath();g.moveTo(-46,y+Math.sin(i*2.1)*9);g.quadraticCurveTo(0,y+14*Math.cos(i),46,y+Math.cos(i*1.7)*9);g.stroke()}
  P.ell(g,-19,78,8,38,.1,'rgba(255,255,255,.42)');g.restore();g.restore();
}
function done(n){return Math.floor((n+1.0001)/LIFE)}
P.add({id:'moth',name:'달밤 나방',nm:'나방',food:'잎',bg:'#2a1840',on:'#ffd98a',line:'날개 무늬가 마리마다 달라요. 도감에 모아요',gene:gene,moth:moth,done:done,LIFE:LIFE,
  mouth:function(n){var k=n%LIFE;return k<5?[LX+58,LY-52]:[182,250]},
  stage:function(n){var k=Math.floor(n+.0001)%LIFE;return k===0?'알':k<5?'애벌레 '+k+'살':k===5?'고치':k===6?'색이 비치는 고치':'날개를 편 나방'},
  meter:function(n){var d=done(n);return d?'도감에 '+d+'마리':'도감은 아직 비었어요'},
  next:function(n){var k=Math.floor(n+.0001)%LIFE,b=n-k;return k<5?{at:b+5,name:'고치'}:k<7?{at:b+7,name:'날개를 편 나방'}:{at:b+8,name:'새 알'}},
  draw:function(g,q){
    var me=this,n=q.n,t=q.t,k=n%LIFE,gen=Math.floor(n/LIFE),G=gene(q.seed,gen),i,D=Math.min(7,gen);
    P.put(g,P.layer(this,'bg',0,q.px,function(g){
      g.fillStyle=P.grad(g,0,0,0,440,['#1c1440','#43265e','#7a3d6a','#b8606a']);g.fillRect(0,0,360,440);
      P.disc(g,262,92,190,P.rad(g,262,92,190,['rgba(255,236,190,.6)','rgba(255,210,170,.16)','rgba(255,210,170,0)']));P.disc(g,262,92,48,'#fff1cf');P.disc(g,248,82,9,'rgba(226,196,150,.5)');P.disc(g,276,104,12,'rgba(226,196,150,.45)');P.disc(g,266,72,5,'rgba(226,196,150,.45)');
      var r=U.rng(8);for(i=0;i<60;i++)P.disc(g,r()*360,r()*230,.5+r()*.9,'rgba(255,245,230,'+(.25+r()*.6)+')');
      P.ridge(g,352,16,5,'#5b2c58',58);P.ridge(g,384,14,9,'#3e1f48',44);
      g.fillStyle='#24123a';for(i=0;i<26;i++){var x=i*15-6+r()*8,h=26+r()*54;g.beginPath();g.moveTo(x-5,440);g.quadraticCurveTo(x-2,440-h*.6,x+(r()-.5)*22,440-h);g.quadraticCurveTo(x+5,440-h*.5,x+7,440);g.fill()}
      for(i=0;i<7;i++){x=20+i*54+r()*14;h=386+r()*16;g.strokeStyle='#24123a';g.lineWidth=2.4;g.beginPath();g.moveTo(x,440);g.lineTo(x+2,h);g.stroke();for(var j=0;j<6;j++){var a=j/6*TA;P.ell(g,x+2+Math.cos(a)*5,h+Math.sin(a)*4,4.4,2.6,a,j%2?'#e9b7d6':'#c98bb8')}P.disc(g,x+2,h,2.4,'#ffe08a')}
    }));
    /* 앞서 키운 나방들은 달 둘레를 남 */
    for(i=0;i<D;i++){var a=t*(.3+.05*(i%3))*(i%2?-1:1)+i*2.4,rx=72+i%4*20,ry=34+i%3*13;if(q.mini&&i>2)break;moth(g,gene(q.seed,gen-1-i),236+Math.cos(a)*rx-i%2*16,92+Math.sin(a)*ry,17+i%3*3,.35+.65*Math.abs(Math.sin(t*5.5+i*1.3)),q.mini?60:120,t)}
    var big=k>=6.001,op=big?U.st(6.25,7,k):0;
    if(!(big&&op>.02)){
      var ea=Math.min(k,5),bite=ea<=0?0:[0,3,8,16,27,33][Math.floor(ea)]+(ea%1)*([3,5,8,11,6,0][Math.floor(ea)]);
      P.put(g,P.layer(me,'tw',0,q.px,twig));
      g.save();if(k>4.6)g.globalAlpha=1-U.st(4.6,5,k)*.999;P.put(g,P.layer(me,'le',bite.toFixed(2),q.px,function(g){leaf(g,bite)}));
      if(k<1){g.save();g.translate(LX+40,LY-34);g.globalAlpha*=1-k*.999;P.ell(g,2,9,11,4,.1,'rgba(10,40,40,.35)');P.ell(g,0,0,9.5,8.6,0,'#fdf3da');P.ell(g,-2.6,-2.6,3.6,2.6,-.6,'#ffffff');g.strokeStyle=U.al(G.c[0],.75);g.lineWidth=1.1;for(i=-2;i<3;i++){g.beginPath();g.ellipse(0,0,Math.abs(i)*3.3+.6,8,0,0,TA);g.stroke()}g.restore()}
      if(k>0&&k<5)larva(g,G,Math.min(4,k),t,q.give||0,q.wilt);
      g.restore();
      if(k>4.4)cocoon(g,G,(k-4.4)/.6+(k>5?(k-5):0)-(k>5?(k-5)/.6:0),t,n);
    }else{
      P.put(g,P.layer(me,'tw',0,q.px,twig));
      if(op<.6){g.save();g.globalAlpha=1-op/.6;cocoon(g,G,2,t,n);g.restore()}
      var y=226+Math.sin(t*1.2)*3,s=U.lerp(40,142,op),fl=q.wilt>.02?1-.72*q.wilt:U.lerp(.93+.07*Math.sin(t*1.9),.35+.65*Math.abs(Math.sin(t*7)),q.pet||0);
      g.save();g.globalCompositeOperation='lighter';P.disc(g,180,y,210,P.rad(g,180,y,210,[U.al(G.c[0],.34*op),U.al(G.c[0],0)]));g.restore();
      moth(g,G,180,y,s,U.lerp(.12,1,op)*fl,Math.ceil(142*q.px/20)*20,t,true);
      for(i=0;i<18;i++){a=i*2.4+t*.2;var R=(40+i*9)*op;P.disc(g,180+Math.cos(a)*R,y+Math.sin(a*1.3)*R*.6+((t*14+i*20)%60),.8+i%3*.5,U.al('#fff3d0',.65*(1-((t*14+i*20)%60)/60)))}
    }
    for(i=0;i<9;i++){var fx=(i*47+Math.sin(t*.5+i*2)*22)%360,fy=300+(i*29)%110+Math.sin(t*.8+i)*10,b=Math.pow(.5+.5*Math.sin(t*1.7+i*1.9),3);P.disc(g,fx,fy,7,P.rad(g,fx,fy,7,['rgba(240,255,150,'+.7*b+')','rgba(240,255,150,0)']));P.disc(g,fx,fy,1.3,'rgba(250,255,200,'+b+')')}
  }});
})();
