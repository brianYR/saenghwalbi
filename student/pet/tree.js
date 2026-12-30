/* 언덕 위 나무 (물): 물을 한 번 주면 가지가 하나 더 뻗음. 실제 달에 맞춰 철이 바뀌고, 자랄수록 손님이 찾아옴 */
(function(){
'use strict';
var P=window.PET,U=P.U,BX=184,BY=372;
var SE=[ /* 겨울, 봄, 여름, 가을 */
  {sky:['#5b86b8','#b7cfe4','#fbe6d3'],h:['#a9c1d8','#8aa6c2','#6f8fae'],m:['#f4f8fc','#c4d6e8'],lf:['#2f5a4d','#4f7d63','#8fb39a']},
  {sky:['#4fa3c9','#bfe3e0','#fff0d6'],h:['#a8d0c4','#7fb8a2','#5a9c7e'],m:['#9fce6b','#4e9150'],lf:['#c4527e','#f08fb1','#ffd3e0']},
  {sky:['#1d86c2','#7fcbe6','#e4f6ec'],h:['#8cc7c4','#4fa392','#2f8066'],m:['#7cc04f','#2f7d3f'],lf:['#1c6b3f','#3fa04b','#a5d85a']},
  {sky:['#3f6f9e','#e0b48c','#ffe0a8'],h:['#c9a78f','#a87b62','#85604f'],m:['#d9a647','#94672c'],lf:['#a8321f','#e8702a','#ffc04a']}
];
/* 달 → 앞뒤 두 철과 섞는 정도 */
function season(mo){var x=((mo+1)%12)/3,a=Math.floor(x),f=U.st(.62,1,x-a);return{a:SE[a],b:SE[(a+1)%4],f:f,i:a,win:a===0?1-f:a===3?f:0,spr:a===1?1-f:a===0?f:0,aut:a===3?1-f:a===2?f:0}}
function c3(s,k,i){return U.mix(s.a[k][i],s.b[k][i],s.f)}

/* 가지: 빈 곳을 향해 뻗어 가며 갈라지게 함(공간 채우기). 태어난 차례를 기억해 두고 물 준 횟수만큼만 보임 */
var made={};
function grow(seed){
  if(made[seed])return made[seed];
  var r=U.rng(seed),N=[{x:0,y:0,p:-1}],A=[],i,j,k,x,y;
  for(i=0;i<13;i++){var q=N[N.length-1];N.push({x:q.x+Math.sin(i*.42+.4)*2.6-.5,y:q.y-7.4,p:N.length-1})}
  while(A.length<1050){x=(r()*2-1);y=(r()*2-1);if(x*x+y*y>1)continue;var ax=x*158-6+y*-10,ay=-196+y*140;if(ay>-66||(ay>-104&&Math.abs(ax)<24))continue;A.push([ax,ay,-1,1e9])}
  var from=8;
  for(k=0;k<190&&N.length<1700&&A.length;k++){
    var V={},hit=0,to=N.length,b,v,d;
    for(i=A.length-1;i>=0;i--){var q2=A[i];for(j=from;j<to;j++){var dx=q2[0]-N[j].x,dy=q2[1]-N[j].y;d=dx*dx+dy*dy;if(d<q2[3]){q2[3]=d;q2[2]=j}}
      if(q2[3]<72){A.splice(i,1);continue}if(q2[3]<5200){d=Math.sqrt(q2[3]);b=q2[2];v=V[b]||(V[b]=[0,0]);v[0]+=(q2[0]-N[b].x)/d;v[1]+=(q2[1]-N[b].y)/d;hit++}}
    if(!hit)break;from=to;
    for(b in V){v=V[b];d=Math.hypot(v[0],v[1])||1;var a=Math.atan2(v[1]/d-.05,v[0]/d)+(r()-.5)*.55;N.push({x:N[b].x+Math.cos(a)*7,y:N[b].y+Math.sin(a)*7,p:+b})}
  }
  N.forEach(function(n){n.r=r();n.s=r();n.w=r()});
  return made[seed]=N;
}
function howMany(n,all){return Math.min(all,Math.round(10+Math.pow(U.cl(n-2,0,58)/58,1.35)*(all-10)+n*3.4))}
function size(n){return .34+.56*U.st(0,30,n)+.1*U.st(24,60,n)}
/* 어릴 때는 가까이에서 봄 */
function zoom(n){return 1+1.05*(1-U.st(0,27,n))}
/* 보이는 가지의 굵기 */
function visible(N,m,frac){var K=[],i;for(i=0;i<m;i++)K.push({n:N[i],q:0,d:0,g:i>=m-frac.c?frac.f:1});
  for(i=m-1;i>=0;i--){var k=K[i];if(!k.q)k.q=.42;var p=N[i].p;if(p>=0){K[p].q+=k.q;K[p].d=Math.max(K[p].d,k.d+1)}}return K}
function sprout(g,n,s,t){
  var h=6+n*7.5,sw=Math.sin(t*1.3)*2;g.save();g.translate(BX,BY-2);
  if(n>.05){g.strokeStyle='#4f9a3d';g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(-3,-h*.5,sw,-h);g.stroke();
  [[-1,1],[1,.86]].forEach(function(a){g.save();g.translate(sw,-h+1);g.rotate(a[0]*(.95-.1*n)+sw*.02);var L=(6+n*3.6)*a[1];g.fillStyle=a[0]<0?'#7ecb4f':'#56ad43';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-L*.5,-L*.35,-L*.35,-L*1.05,0,-L*1.25);g.bezierCurveTo(L*.42,-L*1,L*.45,-L*.3,0,0);g.fill();g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1;g.beginPath();g.moveTo(0,-2);g.lineTo(0,-L*1.02);g.stroke();g.restore()});}
  else{P.ell(g,0,1,5,3.6,-.3,'#6d4a30');P.ell(g,-1.4,0,1.8,1.1,-.5,'#b98a5c')}
  g.restore();
}
function trunk(g,K,S,s){
  var i,k,p;g.lineCap='round';g.save();g.translate(BX,BY);g.scale(S,S);
  var W=function(q){return Math.min(17,Math.sqrt(q)*1.3)};
  var w=W(K[0].q)*1.45;g.fillStyle=P.grad(g,-w,0,w,0,['#6b4a3a','#3d2a26']);g.beginPath();g.moveTo(-w*2.2,5);g.quadraticCurveTo(-w*.95,1,-w*.7,-24);g.lineTo(w*.7,-24);g.quadraticCurveTo(w*.95,1,w*2.4,5);g.quadraticCurveTo(w*.9,2.5,w*.3,6);g.quadraticCurveTo(-w*.6,2.5,-w*2.2,5);g.fill();
  [['#3d2a26',0,1],['#6b4a3a',-.18,.72],['#a57a57',-.34,.26]].forEach(function(c,z){g.strokeStyle=c[0];
    for(i=1;i<K.length;i++){k=K[i];p=K[k.n.p];if(z===2&&k.q<3)continue;var w=W(k.q),x=U.lerp(p.n.x,k.n.x,k.g),y=U.lerp(p.n.y,k.n.y,k.g);if(i<13)w*=1+(13-i)*.045;g.lineWidth=Math.max(.5,w*2*c[2]);g.beginPath();g.moveTo(p.n.x+w*c[1],p.n.y);g.lineTo(x+w*c[1],y);g.stroke()}});
  if(s.win>.05){g.strokeStyle='rgba(255,255,255,'+s.win*.95+')';for(i=14;i<K.length;i++){k=K[i];p=K[k.n.p];if(Math.abs(k.n.x-p.n.x)<Math.abs(k.n.y-p.n.y)*.7)continue;w=W(k.q);g.lineWidth=Math.max(1.1,w*.9);g.beginPath();g.moveTo(p.n.x,p.n.y-w*.75);g.lineTo(k.n.x,k.n.y-w*.75);g.stroke()}}
  g.restore();
}
/* 잎: 그늘, 가운데, 햇빛 받은 쪽 세 겹 */
function leaves(g,K,S,s,n,front){
  var k,a,LA=s.a.lf,LB=s.b.lf,keep=1-s.win*.9*U.st(8,18,n),big=U.lerp(1.75,1.02,U.st(3,34,n)),i,z;
  g.save();g.translate(BX,BY);g.scale(S,S);
  [[2.6,4.2,1.18],[0,0,1],[-2.4,-3.4,.62]].forEach(function(o,z){
    for(i=10;i<K.length;i++){k=K[i];a=k.n;if(k.d>5||a.w>keep||(a.r>.55)!==front)continue;
      var sz=(4.6+a.s*3.6)*big*k.g*(1-k.d*.08),q=Math.floor(a.s*3);
      var L=(a.r*13+a.s)%1<s.f?LB:LA; /* 철이 바뀔 때는 잎마다 차례로 물듦 */
      g.fillStyle=z===1&&a.r*7%1>.62?U.mix(L[1],L[2],.45):L[z];
      for(var j=0;j<3;j++){var an=a.r*6.28+j*2.1,ox=Math.cos(an)*sz*.62,oy=Math.sin(an)*sz*.5;if(z===2&&j!==q)continue;g.beginPath();g.ellipse(a.x+ox+o[0],a.y+oy+o[1],sz*.72*o[2],sz*.46*o[2],an+.5,0,6.2832);g.fill()}}});
  if(s.win>.3)for(i=14;i<K.length;i++){k=K[i];if(k.d===0&&k.n.s>.72&&(k.n.r>.55)===front)P.disc(g,k.n.x+2,k.n.y+4,2.3*k.g,U.al('#d8342f',s.win))}
  if(s.win>.05)for(i=10;i<K.length;i++){k=K[i];a=k.n;if(k.d>1||a.w>keep*.8||(a.r>.55)!==front)continue;P.ell(g,a.x-1,a.y-5*big,6*big*k.g,2.3*big,0,U.al('#ffffff',s.win*.92))}
  g.restore();
}
/* 손님들. at: 물을 준 횟수가 이만큼 되면 찾아옴 */
function bird(g,x,y,s,c,t,fl){g.save();g.translate(x,y+Math.sin(t*2.3+x)*.5);g.scale(fl*s,s);g.fillStyle=U.mix(c,'#000000',.3);g.beginPath();g.moveTo(-7,0);g.lineTo(-19,5);g.lineTo(-8,5);g.fill();P.ell(g,0,0,9.5,7,-.3,c);P.disc(g,6.5,-6.5,5.2,c);P.ell(g,1.5,2.6,6.4,4.4,-.3,'#fff3dd');P.ell(g,-2.5,-.6,6.5,3.8,.35,U.mix(c,'#000000',.25));g.fillStyle='#f0a028';g.beginPath();g.moveTo(11,-7.6);g.lineTo(16.5,-5.8);g.lineTo(11,-4.6);g.fill();P.disc(g,8,-7.5,1.15,'#1a1a22');g.strokeStyle='#8a5a2a';g.lineWidth=1.1;g.beginPath();g.moveTo(-1,6.4);g.lineTo(-1,10);g.moveTo(2.4,6);g.lineTo(2.4,10);g.stroke();g.restore()}
function owl(g,x,y,t){g.save();g.translate(x,y);P.ell(g,0,0,10,13,0,'#6d5340');P.ell(g,0,3.5,6.8,8.6,0,'#d9bf98');for(var i=0;i<6;i++)P.ell(g,(i%3-1)*3.6,1+Math.floor(i/3)*4.4,1.1,1.6,0,'#8a6a4e');P.disc(g,-4,-6.4,4.8,'#f3e4c8');P.disc(g,4,-6.4,4.8,'#f3e4c8');var b=t%4.6<.14?.15:1;P.ell(g,-4,-6.4,2.7,2.7*b,0,'#1b1622');P.ell(g,4,-6.4,2.7,2.7*b,0,'#1b1622');P.disc(g,-3.2,-7.3,.8*b,'#fff');P.disc(g,4.8,-7.3,.8*b,'#fff');g.fillStyle='#e49a34';g.beginPath();g.moveTo(-1.7,-4.6);g.lineTo(1.7,-4.6);g.lineTo(0,-1.4);g.fill();g.fillStyle='#6d5340';g.beginPath();g.moveTo(-8.6,-9);g.lineTo(-8,-16);g.lineTo(-2.4,-11.4);g.moveTo(8.6,-9);g.lineTo(8,-16);g.lineTo(2.4,-11.4);g.fill();g.restore()}
function hut(g,lit,flag,t){ /* 오두막: 판 → 집 → 불빛 → 깃발 */
  g.save();g.translate(236,258);
  g.strokeStyle='#5b3a26';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(-34,30);g.lineTo(-14,4);g.moveTo(-40,22);g.lineTo(14,3);g.stroke();
  g.fillStyle='#7a4f32';g.fillRect(-40,0,76,6.5);g.fillStyle='#a8744a';g.fillRect(-40,0,76,2.6);
  g.strokeStyle='#6a432a';g.lineWidth=2;g.beginPath();g.moveTo(26,4);g.lineTo(32,112);g.moveTo(38,4);g.lineTo(44,112);for(var i=1;i<10;i++){g.moveTo(26+i*.6,4+i*11);g.lineTo(38+i*.6,4+i*11)}g.stroke();
  if(lit>=1){g.fillStyle='#b9804f';g.fillRect(-28,-32,48,32);g.fillStyle='#8f5e38';g.fillRect(6,-32,14,32);g.strokeStyle='rgba(70,38,20,.35)';g.lineWidth=1;g.beginPath();for(i=1;i<4;i++){g.moveTo(-28,-32+i*8);g.lineTo(20,-32+i*8)}g.stroke();
    g.fillStyle='#c4453a';g.beginPath();g.moveTo(-36,-30);g.lineTo(-6,-55);g.lineTo(28,-30);g.closePath();g.fill();g.fillStyle='#96302c';g.beginPath();g.moveTo(-6,-55);g.lineTo(28,-30);g.lineTo(16,-30);g.closePath();g.fill();
    g.fillStyle=lit>1?'#ffe08a':'#4a5a6a';g.beginPath();g.arc(-13,-16,7,0,6.2832);g.fill();g.strokeStyle='#5b3a26';g.lineWidth=1.8;g.stroke();g.beginPath();g.moveTo(-20,-16);g.lineTo(-6,-16);g.moveTo(-13,-23);g.lineTo(-13,-9);g.stroke();
    if(lit>1){g.save();g.globalCompositeOperation='lighter';P.disc(g,-13,-16,34,P.rad(g,-13,-16,34,['rgba(255,190,80,.42)','rgba(255,190,80,0)']));g.restore()}
    g.strokeStyle='#6a432a';g.lineWidth=1.8;g.beginPath();g.moveTo(-38,0);g.lineTo(-38,-13);g.lineTo(-28,-13);g.stroke()}
  if(flag){g.strokeStyle='#5b3a26';g.lineWidth=1.8;g.beginPath();g.moveTo(-6,-54);g.lineTo(-6,-78);g.stroke();g.fillStyle='#ffd23f';g.beginPath();g.moveTo(-6,-78);g.quadraticCurveTo(4,-80+Math.sin(t*3)*2,16,-73+Math.sin(t*3+1)*2);g.quadraticCurveTo(4,-70,-6,-66);g.fill()}
  g.restore();
}
/* 손님이 앉을 가지: 그때 이미 나 있던 가지 가운데 바라는 쪽에 가장 가까운 곳 */
function seat(N,u){if(!u.an)return null;if(!u.sit||u.of!==N){var m=howMany(u.at,N.length),b=-1,bs=1e9,X=0,Y=0,i;for(i=0;i<m;i++){X=Math.max(X,Math.abs(N[i].x));Y=Math.min(Y,N[i].y)}
  for(i=16;i<m*.8;i++){var p=N[N[i].p],fl=Math.abs(N[i].y-p.y)/7,s=Math.pow(N[i].x/X-u.an[0],2)+Math.pow(N[i].y/Y-u.an[1],2)+fl*.16;if(s<bs){bs=s;b=i}}u.sit=N[b];u.of=N}return u.sit}
var GU=[
  {at:6,z:1,name:'박새 한 마리',an:[-1,.5],f:function(g,n,t,a){if(n<15)bird(g,BX+34,BY-6,.62,'#4f86b8',t,-1);else bird(g,a[0],a[1]-8*a[2],a[2],'#4f86b8',t,1)}},
  {at:10,z:1,name:'둥지와 알',an:[-.2,.78],f:function(g,n,t,a){g.save();g.translate(a[0],a[1]-3);g.scale(a[2],a[2]);P.ell(g,-5,-4,4,5.4,-.2,'#dff0f4');P.ell(g,3,-4.6,4,5.4,.2,'#cfe6ee');g.strokeStyle='#7a5636';g.lineCap='round';var r=U.rng(5);for(var i=0;i<26;i++){var a=r()*3.14;g.lineWidth=1+r();g.strokeStyle=i%2?'#7a5636':'#a87e52';g.beginPath();g.moveTo(Math.cos(a)*14,Math.sin(a)*7-1+r()*2);g.quadraticCurveTo(0,8+r()*4,-Math.cos(a+r())*14,Math.sin(a)*6-1);g.stroke()}g.restore()}},
  {at:15,z:0,name:'그네',an:[-1,.2],f:function(g,n,t,w){var a=Math.sin(t*1.25)*.16;g.save();g.translate(w[0],w[1]);g.scale(w[2],w[2]);g.rotate(a);g.strokeStyle='#d8c39a';g.lineWidth=1.7;g.beginPath();g.moveTo(-9,0);g.lineTo(-9,w[3]);g.moveTo(9,0);g.lineTo(9,w[3]);g.stroke();g.fillStyle='#8a5a38';g.fillRect(-15,w[3]-1,30,5);g.fillStyle='#b98252';g.fillRect(-15,w[3]-1,30,2);g.restore()}},
  {at:21,z:0,name:'사다리와 마루',f:function(g,n,t){if(n<28)hut(g,0,0,t)}},
  {at:28,z:0,name:'오두막',f:function(g,n,t){if(n<36)hut(g,1,0,t)}},
  {at:36,z:0,name:'오두막에 켜진 불',f:function(g,n,t){hut(g,2,n>=55,t)}},
  {at:45,z:1,name:'부엉이',an:[.55,.95],f:function(g,n,t,a){owl(g,a[0],a[1]-13,t)}},
  {at:55,z:0,name:'깃발',f:function(){}}
];
P.add({id:'tree',name:'언덕 위 나무',nm:'나무',food:'물',bg:'#17473a',on:'#ffd27a',line:'철마다 모습이 바뀌고 손님이 찾아와요',
  meter:function(n){return n?'물을 '+n+'번 줬어요':'아직 잠든 씨앗'},
  mouth:function(n){return[BX,BY-14]},guests:GU,
  stage:function(n){return n<1?'씨앗':n<3?'새싹':n<10?'어린나무':n<28?'나무':n<45?'큰 나무':'아름드리나무'},
  next:function(n){for(var i=0;i<GU.length;i++)if(GU[i].at>n)return{at:GU[i].at,name:GU[i].name};return null},
  draw:function(g,q){
    var me=this,n=q.n,t=q.t,s=season(q.mo),si=q.mo.toFixed(1),Z=zoom(n),i,x,y,
      cam=function(g,k){k=1+(Z-1)*k;g.translate(BX,BY);g.scale(k,k);g.translate(-BX,-BY)};
    P.put(g,P.layer(this,'bg',si+'|'+Z.toFixed(3),q.px,function(g){
      g.fillStyle=P.grad(g,0,0,0,330,[c3(s,'sky',0),c3(s,'sky',1),c3(s,'sky',2)]);g.fillRect(0,0,360,440);
      P.disc(g,72,96,120,P.rad(g,72,96,120,['rgba(255,250,225,.75)','rgba(255,240,200,.18)','rgba(255,240,200,0)']));P.disc(g,72,96,21,'#fffbe9');
      g.save();cam(g,.3);
      P.ridge(g,262,20,11,c3(s,'h',0),60);P.ridge(g,292,20,23,c3(s,'h',1),52);
      g.fillStyle=P.grad(g,0,308,0,350,[U.mix(c3(s,'sky',1),'#ffffff',.35),c3(s,'h',1)]);g.fillRect(0,312,360,60);
      g.fillStyle='rgba(255,255,255,.4)';[[60,322,60],[240,330,84],[20,338,44],[300,318,40]].forEach(function(a){g.fillRect(a[0],a[1],a[2],1.4)});
      P.ridge(g,322,9,37,U.al(c3(s,'h',2),.55),70);g.restore();
      g.save();cam(g,1);
      var A=c3(s,'m',0),B=c3(s,'m',1);g.fillStyle=P.grad(g,0,350,0,440,[A,B]);g.beginPath();g.moveTo(-10,440);g.lineTo(-10,398);g.bezierCurveTo(60,392,110,366,184,366);g.bezierCurveTo(262,366,310,392,370,388);g.lineTo(370,440);g.fill();
      g.fillStyle=U.al(B,.5);g.beginPath();g.moveTo(190,370);g.bezierCurveTo(262,368,310,394,370,390);g.lineTo(370,440);g.lineTo(230,440);g.quadraticCurveTo(262,404,190,370);g.fill();
      var r=U.rng(91);for(i=0;i<90;i++){x=r()*360;y=374+Math.abs(x-184)*.13+r()*54;var h=4+r()*7;if(Z>1.3)h*=.7;g.strokeStyle=r()>.5?U.mix(A,'#ffffff',.25):U.mix(B,'#000000',.12);g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+1,y-h*.6,x+(r()-.4)*7,y-h);g.stroke()}
      if(s.spr>.4||s.i===2)for(i=0;i<16;i++){x=r()*360;P.disc(g,x,390+r()*44,1.9,['#fff','#ffd86b','#ff9ec0'][i%3])}
      g.restore();
    }));
    var S=size(n),sw=Math.sin(t*.8)*.006+Math.sin(t*2.1)*.002+Math.sin(t*11)*.022*(q.pet||0),sh=function(k){g.save();g.translate(BX,BY);g.transform(1,0,sw*k,1,0,0);g.translate(-BX,-BY)};
    g.save();cam(g,1);P.ell(g,BX+24*S*U.st(1,9,n),BY+3,92*S*U.st(1,12,n)+7,6*S+1.5,.03,'rgba(20,40,40,.22)');g.restore();
    if(n<3){g.save();cam(g,1);sprout(g,n,s,t);g.restore()}
    else{
      var N=grow(q.seed),lo=Math.floor(n),m=howMany(Math.ceil(n),N.length),m0=howMany(lo,N.length),fr={c:m-m0,f:n===lo?1:n-lo},key=n.toFixed(2)+'|'+si+'|'+q.seed;if(n===lo)fr.c=0;
      var K=null,vis=function(){return K||(K=visible(N,m,fr))},in_=function(f){return function(g){cam(g,1);f(g)}},
        guest=function(z){g.save();cam(g,1);GU.forEach(function(u){if(u.z!==z||n<u.at)return;var a=seat(N,u),b=null;if(a){b=[BX+a.x*S,BY+a.y*S,Math.min(1,.55+S*.45),0];b[3]=(BY-18-b[1])/b[2]}u.f(g,n,t,b)});g.restore()};
      var a=P.layer(me,'lb',key,q.px,in_(function(g){leaves(g,vis(),S,s,n,false)})),b=P.layer(me,'tr',key,q.px,in_(function(g){trunk(g,vis(),S,s)})),c=P.layer(me,'lf',key,q.px,in_(function(g){leaves(g,vis(),S,s,n,true)}));
      sh(1.4);P.put(g,a);g.restore();P.put(g,b);guest(0);
      sh(2);P.put(g,c);g.restore();guest(1);
    }
    if(q.wilt>.02){g.save();cam(g,1);g.globalAlpha=q.wilt;for(i=0;i<9;i++){x=BX-70*S+i*17*S;P.ell(g,x,BY+6+i%3*6,5,2.4,i,'#9a7b4a')}g.restore()}
    /* 눈, 꽃잎, 낙엽 */
    var fall=s.win>.3?['#ffffff',26,1]:s.spr>.35&&n>8?['#ffc4d8',12,0]:s.aut>.35&&n>8?['#f08a30',10,0]:null;
    if(fall)for(i=0;i<fall[1];i++){var v=11+i%5*4,yy=(i*53+t*v)%470-15,xx=(i*97+Math.sin(t*.7+i)*16+yy*.18)%380-10;g.save();g.translate(xx,yy);g.rotate(t*.9+i);if(fall[2])P.disc(g,0,0,1.2+i%3*.6,'rgba(255,255,255,.9)');else P.ell(g,0,0,3.6,1.9,0,fall[0]);g.restore()}
    if(s.i===2&&n>12&&s.f<.5)for(i=0;i<3;i++){var bx=110+i*70+Math.sin(t*.6+i*2)*40,byy=328+Math.sin(t*1.1+i)*18,fl=Math.abs(Math.sin(t*9+i));P.ell(g,bx-2.4*fl,byy,3.4*fl,3,.3,'#fff6d8');P.ell(g,bx+2.4*fl,byy,3.4*fl,3,-.3,'#fff')}
  }});
})();
