/* 뿔이 자라는 사슴 (도토리): 먹이를 줄 때마다 뿔 가지가 하나 뻗고, 큰 뿔에는 이끼와 꽃과 손님이 깃듦. 쓰다듬으면 눈을 감음 */
(function(){
'use strict';
var P=window.PET,U=P.U,TA=6.2832,CX=180;
var F={lit:'#d98a52',mid:'#c06f3e',dk:'#8f4a2c',deep:'#6a3322',cream:'#ffe9cf',inn:'#f3b59a',nose:'#33202a',bone:'#8c6a4e',tip:'#f6e6c6',boned:'#5f4433'};
/* 뿔: 양쪽 큰 줄기와 거기서 갈라진 가지. b 태어나는 때, u 줄기에서의 자리 */
var BM={}; 
function horns(seed){
  if(BM[seed])return BM[seed];var r=U.rng(seed+400),A=[],s,i,q=function(a,b){return a+(b-a)*r()};
  for(s=-1;s<2;s+=2){var o={s:s,b:2+(s>0?.0:.35),sp:q(74,86),up:q(176,190),cv:q(.9,1.1),t:[]};
    [[.16,1.0,52,3],[.36,.62,74,5],[.55,.78,80,8],[.71,.55,66,12],[.86,.8,50,17],[.45,-.78,48,21],[.63,-.62,54,25],[.79,-.55,44,30],[.93,.35,38,35]].forEach(function(z,i){o.t.push({u:z[0]+q(-.025,.025),a:z[1]*q(.85,1.15),L:z[2]*q(.88,1.14),b:z[3]+(s>0?1:0),k:[{u:q(.45,.6),a:q(.55,.8),L:z[2]*.42,b:24+i*3+(s>0?1.5:0)},{u:q(.7,.82),a:-q(.5,.75),L:z[2]*.34,b:34+i*2.4+(s>0?1:0)}]})});
    A.push(o)}
  return BM[seed]=A;
}
function beam(o,u,G){ /* 줄기의 자리: 밖으로 휘었다가 위로 */
  return[o.s*(13+o.sp*G*Math.sin(Math.min(1.5,u*1.75)*o.cv)*.98-o.s*0),-54-o.up*G*Math.pow(u,1.12)]}
function taper(g,pts,w0,w1,c,sh){ /* 밑동이 굵고 끝이 가는 붓 */
  var i,L=[],R=[],n=pts.length;for(i=0;i<n;i++){var a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,w=U.lerp(w0,w1,Math.pow(i/(n-1),.9));L.push([pts[i][0]+nx*w+sh,pts[i][1]+ny*w]);R.push([pts[i][0]-nx*w+sh,pts[i][1]-ny*w])}
  g.fillStyle=c;g.beginPath();g.moveTo(L[0][0],L[0][1]);for(i=1;i<n;i++)g.lineTo(L[i][0],L[i][1]);g.arc(pts[n-1][0]+sh,pts[n-1][1],w1,0,TA);R.reverse().forEach(function(p){g.lineTo(p[0],p[1])});g.closePath();g.fill()}
function branch(p,an,L,s,k){var a=[],i;for(i=0;i<=8;i++){var v=i/8,x=an+s*-.5*v*(k||1);a.push(i?[a[i-1][0]+Math.cos(x)*L/8,a[i-1][1]+Math.sin(x)*L/8]:[p[0],p[1]])}return a}
/* 지금 보이는 뿔의 모든 줄과 끝점 */
function antler(seed,n){
  var A=horns(seed),out=[],tips=[],G=Math.pow(U.cl((n-1)/32,0,1),.8)*.9+.1*U.st(30,60,n);
  A.forEach(function(o){var g0=U.cl((n-o.b)/1,0,1);if(g0<=0)return;var g2=Math.max(.05,G),i,pts=[];for(i=0;i<=20;i++)pts.push(beam(o,i/20*g0,g2));var w=3.2+5.6*U.st(2,45,n);out.push([pts,w,1.3+1.5*G]);tips.push({p:pts[20],b:o.b,s:o.s});
    o.t.forEach(function(z){var f=U.cl(n-z.b,0,1);if(f<=0)return;var gr=.52+.48*U.st(z.b,z.b+16,n),p=beam(o,z.u,g2),p2=beam(o,Math.min(1,z.u+.03),g2),an=Math.atan2(p2[1]-p[1],p2[0]-p[0])+o.s*z.a,q=branch(p,an,z.L*gr*f*(.55+.45*G),o.s*(z.a>0?1:-1));out.push([q,w*(1-z.u*.55)*.68,1.1]);tips.push({p:q[8],b:z.b,s:o.s,t:1});
      z.k.forEach(function(k){var e=U.cl(n-k.b,0,1);if(e<=0)return;var j=Math.round(k.u*8),c=q[j],d=q[Math.min(8,j+1)],h=j<8?Math.atan2(d[1]-c[1],d[0]-c[0]):an,m=branch(c,h+o.s*k.a,k.L*e*(.8+.2*U.st(k.b,k.b+12,n)),o.s*(k.a>0?1:-1));out.push([m,w*.3,.9]);tips.push({p:m[8],b:k.b,s:o.s,t:2})})})});
  return{o:out,t:tips};
}
function headPath(g,m){ /* m 0 아기 ~ 1 어른: 주둥이가 길어지고 얼굴이 갸름해짐 */
  var j=U.lerp(56,82,m),c=U.lerp(39,35,m),e=U.lerp(18,16,m);g.beginPath();g.moveTo(0,-58);
  g.bezierCurveTo(22,-59,33,-48,c+1,-28);g.bezierCurveTo(c+5,-8,c-3,8,c-11,24);g.bezierCurveTo(e+4,j-34,e+3,j-22,e,j-8);g.bezierCurveTo(e-3,j+3,6,j+6,0,j+6);
  g.bezierCurveTo(-6,j+6,-e+3,j+3,-e,j-8);g.bezierCurveTo(-e-3,j-22,-e-4,j-34,-c+11,24);g.bezierCurveTo(-c+3,8,-c-5,-8,-c-1,-28);g.bezierCurveTo(-33,-48,-22,-59,0,-58);g.closePath();return j}
function ear(g,s,m,t,pet){g.save();g.translate(s*30,-40);var tw=Math.pow(Math.max(0,Math.sin(t*.9+(s>0?1.3:0))),30)*.22;g.scale(s,1);g.rotate(-.16+tw+pet*.42);var L=U.lerp(62,70,m);
  g.fillStyle=s<0?F.mid:F.dk;g.beginPath();g.moveTo(-4,-8);g.bezierCurveTo(L*.3,-28,L*.82,-24,L,2);g.bezierCurveTo(L*.72,20,L*.26,22,-2,10);g.closePath();g.fill();
  g.fillStyle=s<0?F.inn:'#d98d78';g.beginPath();g.moveTo(6,-3);g.bezierCurveTo(L*.34,-17,L*.74,-16,L*.9,2);g.bezierCurveTo(L*.66,13,L*.3,14,6,6);g.closePath();g.fill();
  g.strokeStyle='rgba(255,240,220,.75)';g.lineWidth=1.8;g.lineCap='round';for(var i=0;i<4;i++){g.beginPath();g.moveTo(8+i*5,3-i);g.quadraticCurveTo(L*.3+i*6,-2-i*2,L*.42+i*7,-3-i*1.5);g.stroke()}g.restore()}
function eyeD(g,s,m,t,shut){var x=s*U.lerp(26,25.5,m),y=-6,r=U.lerp(9.6,8.2,m),b=t%5.2<.16?.1:1;b=Math.min(b,1-shut*.94);g.save();g.translate(x,y);g.rotate(s*.2);P.ell(g,0,0,r*1.42,r*1.26*(.45+.55*b),0,F.cream);
  if(b<.35){g.strokeStyle=F.nose;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(-r*1.05,-.5);g.quadraticCurveTo(0,r*.85,r*1.05,-.5);g.stroke()}
  else{P.ell(g,0,0,r*1.08,r*b,0,F.nose);P.ell(g,0,r*.34,r*.72,r*.42*b,0,'#6b3a2c');P.disc(g,-r*.34,-r*.36*b,r*.3,'#fff');P.disc(g,r*.34,r*.26*b,r*.14,'rgba(255,255,255,.85)');g.strokeStyle=F.nose;g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(-r*1.12,-r*.2);g.quadraticCurveTo(0,-r*1.35*b,r*1.12,-r*.2);g.stroke()}g.restore()}
function flower(g,x,y,r,c,a){g.save();g.translate(x,y);g.rotate(a);for(var i=0;i<5;i++){var b=i/5*TA;P.ell(g,Math.cos(b)*r*.72,Math.sin(b)*r*.72,r*.62,r*.44,b,i%2?c:U.mix(c,'#ffffff',.25))}P.disc(g,0,0,r*.36,'#ffd86b');g.restore()}
function lf(g,x,y,L,a,c){g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.5,-L*.36,L,0);g.quadraticCurveTo(L*.5,L*.36,0,0);g.fill();g.restore()}
function robin(g,x,y,s,t,f){g.save();g.translate(x,y);g.scale(f*s,s);g.fillStyle='#3d4a5e';g.beginPath();g.moveTo(-6,-1);g.lineTo(-20,4);g.lineTo(-18,8);g.lineTo(-5,4);g.fill();P.ell(g,0,0,10,8,-.35,'#54657e');P.ell(g,4,2,7,6.4,-.2,'#ff8a4c');P.disc(g,6,-7,5.8,'#54657e');P.ell(g,8,-5,4,4,0,'#ff8a4c');g.fillStyle='#33202a';g.beginPath();g.moveTo(11,-8);g.lineTo(16.5,-6.4+Math.max(0,Math.sin(t*6))*Math.max(0,Math.sin(t*.7))*2);g.lineTo(11,-5);g.fill();P.disc(g,7.6,-8.4,1.3,'#1a1016');P.disc(g,8,-8.9,.45,'#fff');g.strokeStyle='#33202a';g.lineWidth=1.2;g.beginPath();g.moveTo(-1,7);g.lineTo(-1,11);g.moveTo(3,7);g.lineTo(3,11);g.stroke();g.restore()}
var GU=[{at:3,name:'첫 뿔싹'},{at:6,name:'갈라진 뿔'},{at:10,name:'뿔에 내린 이끼'},{at:15,name:'뿔에 핀 꽃'},{at:21,name:'뿔에 앉은 새'},{at:28,name:'덩굴과 잎'},{at:36,name:'뿔에 걸린 초승달'},{at:45,name:'뿔 사이 별자리'},{at:55,name:'밤하늘의 오로라'}];
function head(n){var m=U.st(1,24,n);return{m:m,s:U.lerp(1.12,.9,m)*(.86+.14*U.st(0,4,n)),y:U.lerp(292,318,m)}}
P.add({id:'deer',name:'뿔이 자라는 사슴',nm:'사슴',food:'도토리',bg:'#5b2f2a',on:'#ffd9a0',line:'뿔이 자라고 꽃이 피어요. 쓰다듬어 보세요',guests:GU,
  mouth:function(n){var h=head(n);return[CX,h.y+U.lerp(50,74,h.m)*h.s]},
  stage:function(n){return n<3?'아기 사슴':n<10?'어린 사슴':n<28?'사슴':n<45?'큰뿔사슴':'숲을 인 사슴'},
  meter:function(n){var a=antler(7,n).t.length;return a?'뿔 끝 '+a+'개':'아직 뿔이 없어요'},
  next:function(n){for(var i=0;i<GU.length;i++)if(GU[i].at>n)return GU[i];return null},
  draw:function(g,q){
    var me=this,n=q.n,t=q.t,h=head(n),m=h.m,nt=U.st(29,43,n),i,x,y,r;
    P.put(g,P.layer(this,'bg',nt.toFixed(2),q.px,function(g){
      var M=function(a,b){return U.mix(a,b,nt)};
      g.fillStyle=P.grad(g,0,0,0,360,[M('#8fc3c4','#16244e'),M('#d9e3cf','#33467e'),M('#ffe3bd','#8a6f9e')]);g.fillRect(0,0,360,440);
      if(nt>.02){r=U.rng(3);for(i=0;i<70;i++)P.disc(g,r()*360,r()*260,.5+r(),'rgba(255,250,235,'+nt*(.3+r()*.6)+')')}
      P.disc(g,180,250,230,P.rad(g,180,250,230,[U.al('#fff3d6',.75-.5*nt),U.al('#fff3d6',0)]));
      r=U.rng(12);[[M('#b6cdb8','#40558a'),13,5,9],[M('#86ab9d','#2f4274'),10,9,14],[M('#4f7f78','#1f2f5a'),7,15,24]].forEach(function(L,z){for(i=0;i<L[1];i++){var x=(i+.5)/L[1]*400-20+(r()-.5)*24,w=L[2]+r()*(L[3]-L[2]);if(z===2&&Math.abs(x-180)<112)x+=x<180?-70:70;g.fillStyle=L[0];g.beginPath();g.moveTo(x-w*.5,-4);g.lineTo(x+w*.4,-4);g.quadraticCurveTo(x+w*.5,260,x+w*.9,440);g.lineTo(x-w*.9,440);g.quadraticCurveTo(x-w*.5,260,x-w*.5,-4);g.fill();g.strokeStyle=L[0];g.lineCap='round';for(var j=0;j<3;j++){var y=30+r()*190,s=r()>.5?1:-1,l=16+r()*34;g.lineWidth=w*.28;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*l*.5,y-4,x+s*l,y-18-r()*16);g.stroke()}}
        P.disc(g,180,300+z*40,240,P.rad(g,180,300+z*40,240,[U.al(M('#fff0d2','#8e86b8'),.34),U.al('#fff0d2',0)]))});
      P.ridge(g,378,12,41,M('#6d9a78','#24386a'),50);
    }));
    /* 오로라 */
    if(n>=55){g.save();g.globalCompositeOperation='lighter';for(i=0;i<3;i++){g.fillStyle=P.grad(g,0,20+i*22,0,150+i*22,['rgba(120,255,200,0)',['rgba(110,255,190,.26)','rgba(130,190,255,.22)','rgba(220,140,255,.2)'][i],'rgba(120,255,200,0)']);g.beginPath();g.moveTo(-10,60+i*20);for(x=0;x<=370;x+=18)g.lineTo(x,50+i*24+Math.sin(x*.018+t*.35+i*1.7)*24);for(x=370;x>=-10;x-=18)g.lineTo(x,128+i*24+Math.sin(x*.02+t*.3+i*1.3)*26);g.closePath();g.fill()}g.restore()}
    var pet=q.pet||0,shut=Math.max(pet,q.wilt),nod=Math.sin(t*.9)*1.4+(q.give||0)*4+q.wilt*20,tilt=Math.sin(t*.45)*.018+pet*.07+q.wilt*.06,S=h.s,br=Math.sin(t*1.3)*.008;
    /* 몸 */
    g.save();g.translate(CX,h.y);g.scale(S*(1+br),S*(1+br));
    g.fillStyle=P.grad(g,-90,0,90,60,[F.lit,F.mid,F.dk]);g.beginPath();g.moveTo(-28,10);g.bezierCurveTo(-34,60,-58,86,-104,122);g.lineTo(-124,200);g.lineTo(124,200);g.lineTo(104,122);g.bezierCurveTo(58,86,34,60,28,10);g.closePath();g.fill();
    g.fillStyle='rgba(80,30,24,.28)';g.beginPath();g.moveTo(28,10);g.bezierCurveTo(34,60,58,86,104,122);g.lineTo(124,200);g.lineTo(10,200);g.bezierCurveTo(24,130,20,70,14,20);g.closePath();g.fill();
    if(m<.98){g.globalAlpha=1-m;[[-66,118,5],[-82,140,5.5],[-58,146,4.4],[62,116,5],[80,138,5.5],[56,148,4.4],[-44,102,3.8],[42,100,3.8]].forEach(function(a){P.disc(g,a[0],a[1],a[2],F.cream)});g.globalAlpha=1}
    g.fillStyle=F.cream;g.beginPath();g.moveTo(-21,50);g.quadraticCurveTo(-34,92,-24,122);g.lineTo(-15,112);g.lineTo(-10,136);g.lineTo(-2,120);g.lineTo(5,142);g.lineTo(11,116);g.lineTo(21,126);g.quadraticCurveTo(34,92,21,50);g.closePath();g.fill();g.fillStyle='rgba(190,120,80,.3)';g.beginPath();g.moveTo(4,60);g.quadraticCurveTo(10,100,5,142);g.lineTo(11,116);g.lineTo(21,126);g.quadraticCurveTo(34,92,21,50);g.fill();
    g.restore();
    /* 머리와 뿔 */
    g.save();g.translate(CX,h.y+nod);g.rotate(tilt);g.scale(S,S);
    var A=antler(q.seed,n);
    if(n>=36){var mo=U.st(36,37,n+.3);g.save();g.translate(0,-150);g.rotate(Math.sin(t*.7)*.05);g.globalAlpha=mo;g.strokeStyle='rgba(255,240,200,.6)';g.lineWidth=1;g.beginPath();g.moveTo(0,-44);g.lineTo(0,-20);g.stroke();g.save();g.globalCompositeOperation='lighter';P.disc(g,0,0,64,P.rad(g,0,0,64,['rgba(255,230,160,.5)','rgba(255,230,160,0)']));g.restore();g.fillStyle='#fff0c0';g.beginPath();g.arc(0,0,21,.5,5.0);g.quadraticCurveTo(-14,-2,18.4,10);g.fill();g.restore()}
    [[F.boned,1,1.2,0],[F.bone,.86,0,1],[F.tip,.26,-1.3,2]].forEach(function(L){A.o.forEach(function(b){if(L[3]===2){taper(g,b[0],b[1]*L[1],Math.max(.4,b[2]*.5),U.al('#f3dcb4',.75),L[2]*b[1]*.3);return}taper(g,b[0],b[1]*L[1]+(L[3]===0?.8:0),b[2]*L[1]+(L[3]===0?.8:0),L[3]===1?P.grad(g,0,-54,0,-54-190,[F.bone,'#b8946c',F.tip]):L[0],L[2])})});
    if(n<3&&n>1){P.disc(g,-13,-56,3+2*(n-1),F.dk);P.disc(g,13,-56,3+2*(n-1),F.dk)}
    /* 뿔에 깃드는 것 */
    if(n>=10){r=U.rng(66);A.o.forEach(function(b,z){if(b[1]<2.4)return;var N=Math.min(z===0||b[1]>6?7:2,Math.floor((n-9)*.5));for(i=0;i<N;i++){var u=Math.floor(r()*b[0].length*.42),p=b[0][u],w=b[1]*(1-u/b[0].length);P.ell(g,p[0]+(r()-.5)*3,p[1]-w*.5,3.6+r()*2.4,2.2+r()*1.6,r()*3,['#5c8f4a','#7fb35a','#a8cf6d'][i%3])}})}
    var li=0;if(n>=28)A.o.forEach(function(b,z){if(b[0].length<20)return;for(i=5;i<b[0].length-1;i+=2){li++;if(li>(n-27)*2.2)return;var p=b[0][i],a=(i%2?1:-1)*1.1-1.5;lf(g,p[0],p[1],11,a+Math.sin(t*1.4+i+z)*.08,i%2?'#6fae5a':'#4f8f55');}});
    if(n>=15){var fl=0;A.t.forEach(function(p,z){if(!p.t)return;if(p.t===2&&z%3)return;fl++;if(fl>(n-14)*1.1)return;flower(g,p.p[0],p.p[1],p.t===1?7:5,['#ff8fa8','#ffffff','#ffb35c','#c79bff'][z%4],z+Math.sin(t+z)*.06)})}
    if(n>=45){var T=A.t.filter(function(p){return p.t!==2&&p.p[1]<-165}).sort(function(a,b){return a.p[0]-b.p[0]}).slice(0,11);g.strokeStyle='rgba(255,245,200,.55)';g.lineWidth=1;g.beginPath();T.forEach(function(p,z){g[z?'lineTo':'moveTo'](p.p[0]*.9,p.p[1]-16-z%3*7)});g.stroke();T.forEach(function(p,z){var a=.6+.4*Math.sin(t*2+z*1.7);g.fillStyle='rgba(255,248,210,'+a+')';var X=p.p[0]*.9,Y=p.p[1]-16-z%3*7;g.beginPath();for(i=0;i<8;i++){var R=i%2?1.7:5.2;g.lineTo(X+Math.cos(i*.785)*R,Y+Math.sin(i*.785)*R)}g.fill()})}
    if(n>=21){var b0=A.o[0][0][9];if(b0)robin(g,b0[0]-4,b0[1]-15,1,t,1)}
    ear(g,-1,m,t,pet);ear(g,1,m,t+.4,pet);
    var j=headPath(g,m);g.fillStyle=P.grad(g,-40,-30,42,20,[F.lit,F.lit,F.mid]);g.fill();g.save();headPath(g,m);g.clip();
    g.fillStyle=U.al(F.dk,.55);g.beginPath();g.moveTo(8,-60);g.bezierCurveTo(16,-20,12,20,9,j+8);g.lineTo(60,j+8);g.lineTo(60,-60);g.fill();
    g.fillStyle=U.al(F.deep,.75);g.beginPath();g.moveTo(-15,-62);g.quadraticCurveTo(-7,-28,0,-4);g.quadraticCurveTo(7,-28,15,-62);g.fill();
    g.fillStyle='rgba(255,226,190,.42)';g.beginPath();g.moveTo(-8,-22);g.quadraticCurveTo(-10,16,-9,j-22);g.lineTo(-2,j-22);g.quadraticCurveTo(-1,6,-3,-10);g.fill();
    g.fillStyle=F.cream;g.beginPath();g.moveTo(-26,j+10);g.quadraticCurveTo(-22,j-20,-9,j-27);g.quadraticCurveTo(0,j-31,9,j-27);g.quadraticCurveTo(22,j-20,26,j+10);g.fill();
    if(m<.98){g.globalAlpha=(1-m)*.9;[[-12,-40,2.8],[12,-40,2.8],[-22,-30,2.4],[22,-30,2.4],[0,-32,2.4]].forEach(function(a){P.disc(g,a[0],a[1],a[2],F.cream)});g.globalAlpha=1}
    g.restore();
    /* 코와 입 */
    g.fillStyle=F.nose;g.beginPath();g.moveTo(-11,j-21);g.bezierCurveTo(-8,j-28,8,j-28,11,j-21);g.bezierCurveTo(12,j-14,5,j-9,0,j-9);g.bezierCurveTo(-5,j-9,-12,j-14,-11,j-21);g.fill();P.ell(g,-4,j-21.5,3.4,1.7,-.15,'rgba(255,255,255,.5)');
    var ch=(q.give||0)>0?Math.abs(Math.sin((q.give||0)*18))*3:0;g.strokeStyle=F.nose;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(0,j-9);g.lineTo(0,j-4+ch*.4);g.moveTo(-8,j-3+ch*.3);g.quadraticCurveTo(-4,j+1+ch,0,j-4+ch*.4);g.quadraticCurveTo(4,j+1+ch,8,j-3+ch*.3);g.stroke();
    P.ell(g,-25,14,7,4.4,.3,'rgba(255,120,100,'+(.22+.4*pet)+')');P.ell(g,25,14,7,4.4,-.3,'rgba(255,120,100,'+(.18+.4*pet)+')');
    eyeD(g,-1,m,t,shut);eyeD(g,1,m,t,shut);
    g.restore();
    /* 앞쪽 고사리 */
    P.put(g,P.layer(this,'fg',nt.toFixed(2),q.px,function(g){var r=U.rng(21),i;[['#35695a','#1c2f58',14],['#1f4a45','#131f42',12]].forEach(function(L,z){for(i=0;i<L[2];i++){var x=i/(L[2]-1)*380-10+(r()-.5)*16,h=(Math.abs(x-180)<80?26:54)+r()*30-z*12,a=(x-180)/420+(r()-.5)*.5;g.save();g.translate(x,446);g.rotate(a);g.strokeStyle=g.fillStyle=U.mix(L[0],L[1],nt);g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-h);g.stroke();for(var j=1;j<9;j++){var y=-h*j/9,l=(1-j/10)*19+3;lf(g,0,y,l,-.45,g.fillStyle);lf(g,0,y,l,-2.69,g.fillStyle)}g.restore()}})}));
    for(i=0;i<16;i++){x=(i*71+t*(5+i%3*3))%380-10;y=(i*43)%330+40+Math.sin(t*.7+i*1.3)*12;var a=nt>.4?Math.pow(.5+.5*Math.sin(t*1.6+i*2),2):.5;P.disc(g,x,y,nt>.4?1.8:1.3+i%3*.5,nt>.4?'rgba(240,255,160,'+a+')':'rgba(255,250,230,.55)')}
  }});
})();
