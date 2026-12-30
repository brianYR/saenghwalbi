/* student/build.py가 student/pet/에서 묶음 */
/* 돈을 모으면 자라는 생물(3.8 어린이): 생물들이 함께 쓰는 셈과 붓. 생물은 PET.add로 더함. 그림은 모두 코드로 그림(그림 파일 없음).
   그림 칸은 가로 360, 세로 440으로 보고 그림. st = {n 먹이를 준 횟수(자라는 동안은 소수), t 초, mo 달(0~11, 소수), wilt 시듦 0~1, give 먹는 중 0~1, seed, px 화면 배율} */
(function(){
'use strict';
var P=window.PET={list:[],by:{},W:360,H:440};
P.add=function(o){o.cache={};P.list.push(o);P.by[o.id]=o};
var U=P.U={
  cl:function(v,a,b){return v<a?a:v>b?b:v},
  lerp:function(a,b,t){return a+(b-a)*t},
  /* a에서 b까지 가는 동안 0에서 1로 부드럽게 */
  st:function(a,b,v){v=U.cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},
  rng:function(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
  rgb:function(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]},
  mix:function(a,b,t){a=U.rgb(a);b=U.rgb(b);return'#'+[0,1,2].map(function(i){var v=Math.round(U.lerp(a[i],b[i],t));return(v<16?'0':'')+v.toString(16)}).join('')},
  al:function(h,a){h=U.rgb(h);return'rgba('+h[0]+','+h[1]+','+h[2]+','+a+')'}
};
P.cv=function(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
/* 자주 바뀌지 않는 그림은 따로 그려 두고 붙임 */
P.layer=function(o,name,stamp,px,fn){
  var k=name,c=o.cache[k];stamp=stamp+'|'+px;
  if(!c||c.stamp!==stamp){if(!c||c.px!==px)c=o.cache[k]={cv:P.cv(P.W*px,P.H*px),px:px};c.stamp=stamp;var g=c.cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.cv.width,c.cv.height);g.setTransform(px,0,0,px,0,0);fn(g)}
  return c.cv;
};
P.put=function(g,cv){g.drawImage(cv,0,0,P.W,P.H)};
P.grad=function(g,x0,y0,x1,y1,cs){var l=g.createLinearGradient(x0,y0,x1,y1);cs.forEach(function(c,i){if(c.length===2&&typeof c!=='string')l.addColorStop(c[0],c[1]);else l.addColorStop(i/(cs.length-1),c)});return l};
P.rad=function(g,x,y,r,cs){var l=g.createRadialGradient(x,y,0,x,y,Math.max(.01,r));cs.forEach(function(c,i){if(typeof c!=='string')l.addColorStop(c[0],c[1]);else l.addColorStop(i/(cs.length-1),c)});return l};
P.disc=function(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,6.2832);g.fill()};
P.ell=function(g,x,y,a,b,r,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),r||0,0,6.2832);g.fill()};
/* 부드러운 언덕 줄 */
P.ridge=function(g,y,amp,seed,c,step){var r=U.rng(seed),x,a=[],i;step=step||45;for(x=-step;x<=P.W+step*2;x+=step)a.push([x,y+(r()-.5)*amp*2]);g.fillStyle=c;g.beginPath();g.moveTo(-60,P.H+4);g.lineTo(a[0][0],a[0][1]);for(i=0;i<a.length-1;i++)g.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2);g.lineTo(P.W+60,P.H+4);g.closePath();g.fill()};
/* 시들었을 때: 색을 뺌 */
P.gray=function(g,k){if(!(k>.01))return;g.save();g.globalCompositeOperation='saturation';g.fillStyle='rgba(128,128,128,'+k*.62+')';g.fillRect(0,0,P.W,P.H);g.restore();g.fillStyle='rgba(20,22,34,'+k*.14+')';g.fillRect(0,0,P.W,P.H)};
})();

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

/* 깊은 바다의 빛 (밥: 플랑크톤): 바위에 붙은 폴립에서 시작해 해파리가 됨(실제 해파리의 한살이). 자랄수록 빛이 멀리 닿아 어둠 속에 있던 것이 드러남 */
(function(){
'use strict';
var P=window.PET,U=P.U,TA=6.2832,RX=86,RY=356;
/* 빛 색: 자라면서 하늘빛 → 보라 → 산호 → 금빛 → 옥빛으로 천천히 옮겨 감 */
var CO=[['#7fe9ff','#2c8fe0'],['#8fb6ff','#5a4be0'],['#d79bff','#9a35d8'],['#ff9fc4','#e0467e'],['#ffc08a','#f07a3a'],['#ffe39a','#e8a92c'],['#a6ffcf','#1fb58a']];
function hue(n,seed){var x=n/11+(seed%5)*.12,i=Math.min(CO.length-2,Math.floor(x)),f=U.cl(x-i,0,1);return[U.mix(CO[i][0],CO[i+1][0],f),U.mix(CO[i][1],CO[i+1][1],f)]}
function reach(n){return 44+30*U.st(0,8,n)+350*(1-Math.exp(-Math.max(0,n-5)/40))}

/* 어둠 속 풍경. 빛이 닿은 곳만 보임 */
function world(g){
  g.fillStyle=P.grad(g,0,0,0,440,['#1c6d95','#12476e','#0d3153']);g.fillRect(0,0,360,440);
  P.ridge(g,300,34,3,'#195a7a',64);var i,x,y;
  /* 물기둥이 솟는 굴뚝 */
  [[316,372,1],[338,384,.7],[18,392,.8]].forEach(function(a){g.fillStyle='#2b3f56';g.beginPath();g.moveTo(a[0]-15*a[2],440);g.quadraticCurveTo(a[0]-9*a[2],400,a[0]-6*a[2],a[1]);g.lineTo(a[0]+6*a[2],a[1]-3);g.quadraticCurveTo(a[0]+12*a[2],404,a[0]+17*a[2],440);g.fill();g.fillStyle='#e07a48';g.beginPath();g.ellipse(a[0],a[1]-1,6*a[2],2.4*a[2],-.2,0,TA);g.fill()});
  /* 바닥과 산호 */
  P.ridge(g,390,10,19,'#2a4a63',50);P.ridge(g,412,8,29,'#1c364e',46);
  var r=U.rng(17);
  [[150,408,'#ff7f8f'],[214,416,'#ffb25e'],[40,420,'#c78bff'],[270,414,'#ff7fc0'],[118,424,'#7fe0c0']].forEach(function(a){g.strokeStyle=a[2];g.lineCap='round';(function br(x,y,an,l,w){if(l<4)return;var X=x+Math.cos(an)*l,Y=y+Math.sin(an)*l;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();br(X,Y,an-.32-r()*.35,l*.74,w*.76);br(X,Y,an+.3+r()*.35,l*.72,w*.76)})(a[0],a[1],-1.57,11+r()*4,4)});
  for(i=0;i<8;i++){x=165+i*7+r()*3;y=424-r()*4;var h=15+r()*20;g.strokeStyle='#e9eef0';g.lineWidth=3.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*3-1.5,y-h);g.stroke();P.ell(g,x,y-h-3,2.8,5,0,'#ff4f5e')}
}
function ship(g){var i,x;
  /* 가라앉은 배 */
  g.save();g.translate(262,318);g.rotate(-.13);g.fillStyle='#4b5f74';g.beginPath();g.moveTo(-84,-20);g.quadraticCurveTo(-60,26,-20,34);g.lineTo(66,34);g.quadraticCurveTo(88,8,92,-34);g.quadraticCurveTo(10,-12,-84,-20);g.fill();
  g.fillStyle='#34465a';g.beginPath();g.moveTo(-20,34);g.lineTo(66,34);g.quadraticCurveTo(88,8,92,-34);g.quadraticCurveTo(70,10,-20,34);g.fill();
  g.strokeStyle='rgba(20,34,50,.6)';g.lineWidth=1.6;for(i=0;i<4;i++){g.beginPath();g.moveTo(-76+i*6,-10+i*10);g.quadraticCurveTo(10,2+i*9,90-i*5,-22+i*13);g.stroke()}
  g.fillStyle='#162638';g.beginPath();g.moveTo(-8,2);g.lineTo(10,-2);g.lineTo(18,12);g.lineTo(6,22);g.lineTo(-12,16);g.fill();
  [[-44,6],[34,4],[58,-4]].forEach(function(a){P.disc(g,a[0],a[1],4.4,'#8a9aa8');P.disc(g,a[0],a[1],2.8,'#122235')});
  g.strokeStyle='#5d7084';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(0,-14);g.lineTo(14,-122);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(-24,-88);g.lineTo(44,-80);g.moveTo(44,-26);g.lineTo(52,-84);g.stroke();
  g.fillStyle='rgba(150,176,190,.38)';g.beginPath();g.moveTo(-22,-86);g.quadraticCurveTo(-30,-52,-14,-34);g.quadraticCurveTo(-4,-46,6,-32);g.quadraticCurveTo(14,-52,28,-44);g.lineTo(42,-79);g.fill();
  g.strokeStyle='rgba(120,190,150,.7)';g.lineWidth=1.8;for(i=0;i<9;i++){g.beginPath();x=-20+i*8;g.moveTo(x,-86+i*.9);g.quadraticCurveTo(x+4,-74,x-1,-64+i%3*5);g.stroke()}
  g.restore();
}
function bones(g){var i,x,y;
  /* 고래 뼈 */
  g.save();g.translate(104,276);g.rotate(.05);g.strokeStyle='#d5dfe0';g.lineCap='round';g.lineWidth=5;g.beginPath();g.moveTo(-56,-8);g.quadraticCurveTo(0,-34,64,-14);g.stroke();for(i=0;i<8;i++){x=-40+i*13;y=-14-Math.sin((i+1)/9*3.14)*13;g.lineWidth=3.2-.18*i;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-12,y+22,x+2,y+44-i*2.4);g.stroke()}
  g.fillStyle='#d5dfe0';g.beginPath();g.moveTo(-50,-14);g.quadraticCurveTo(-76,-24,-104,8);g.quadraticCurveTo(-80,6,-58,4);g.fill();P.disc(g,-68,-7,4,'#12395a');g.restore();
}
/* 시작하는 바위 */
function rock(g){g.fillStyle='#24384f';g.beginPath();g.moveTo(0,440);g.lineTo(0,392);g.quadraticCurveTo(26,360,64,358);g.quadraticCurveTo(104,352,128,384);g.quadraticCurveTo(148,404,168,440);g.fill();g.fillStyle='#35506b';g.beginPath();g.moveTo(14,384);g.quadraticCurveTo(36,362,66,360);g.quadraticCurveTo(96,356,112,372);g.quadraticCurveTo(76,366,14,384);g.fill()}

function glow(g,x,y,r,c,a){g.save();g.globalCompositeOperation='lighter';P.disc(g,x,y,r,P.rad(g,x,y,r,[U.al(c,a),U.al(c,a*.28),U.al(c,0)]));g.restore()}
/* 폴립: 바위에 붙은 작은 꽃 같은 모습 */
function polyp(g,n,t,c){
  var h=10+n*9,i,k=6+Math.floor(n*3),sw=Math.sin(t*.9)*3;g.save();g.translate(RX,RY+3);glow(g,sw*.6,-h,30+n*8,c[1],.5);
  g.strokeStyle=U.al(c[0],.85);g.lineWidth=5+n;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-2,-h*.5,sw*.6,-h);g.stroke();
  g.lineWidth=1.5;for(i=0;i<k;i++){var a=-1.57+(i/(k-1)-.5)*3.1,L=9+n*4+Math.sin(t*1.7+i*1.3)*2;g.beginPath();g.moveTo(sw*.6,-h);g.quadraticCurveTo(sw*.6+Math.cos(a)*L*.6,-h+Math.sin(a)*L*.6-3,sw*.6+Math.cos(a+Math.sin(t+i)*.18)*L,-h+Math.sin(a)*L);g.stroke()}
  P.ell(g,sw*.6,-h-1,4.4+n,2.6+n*.4,0,'#ffffff');g.restore();
}
/* 층층이 나뉘어 떨어져 나갈 채비를 하는 때 */
function strob(g,k,t,c){var i,m=4+Math.floor(k*3);g.save();g.translate(RX,RY+3);glow(g,0,-30,58,c[1],.55);g.strokeStyle=U.al(c[0],.8);g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(0,-12);g.stroke();
  for(i=0;i<m;i++){var y=-14-i*7.4,w=9+i*2.1,q=Math.sin(t*2.2+i*.7)*1.2,x=Math.sin(t*.8+i*.2)*i*.5;g.fillStyle=U.al(U.mix(c[1],c[0],i/m),.92);g.beginPath();g.moveTo(x-w-3,y-5-q);g.quadraticCurveTo(x-w*.5,y+1,x,y+1.6);g.quadraticCurveTo(x+w*.5,y+1,x+w+3,y-5+q);g.quadraticCurveTo(x+w*.5,y-3,x,y-3.2);g.quadraticCurveTo(x-w*.5,y-3,x-w-3,y-5-q);g.fill()}g.restore()}
/* 에피라: 여덟 갈래 별 모양의 아기 해파리 */
function ephyra(g,x,y,R,t,c,a){g.save();g.translate(x,y);g.rotate(Math.sin(t*.5)*.3);var q=.82+.18*Math.sin(t*3.2),i;glow(g,0,0,R*3,c[1],.55*a);g.globalAlpha=a;
  g.fillStyle=P.rad(g,0,0,R*1.1,['#ffffff',U.al(c[0],.9),U.al(c[1],.55)]);g.beginPath();for(i=0;i<8;i++){var b=i/8*TA,m=b+TA/16;g.lineTo(Math.cos(b-.16)*R*.55,Math.sin(b-.16)*R*.55*.8);g.lineTo(Math.cos(b-.1)*R*q,Math.sin(b-.1)*R*q*.8);g.lineTo(Math.cos(b)*R*.84*q,Math.sin(b)*R*.84*q*.8);g.lineTo(Math.cos(b+.1)*R*q,Math.sin(b+.1)*R*q*.8);g.lineTo(Math.cos(b+.16)*R*.55,Math.sin(b+.16)*R*.55*.8);g.lineTo(Math.cos(m)*R*.42,Math.sin(m)*R*.42*.8)}g.closePath();g.fill();
  for(i=0;i<4;i++){b=i/4*TA+.4;P.ell(g,Math.cos(b)*R*.2,Math.sin(b)*R*.17,R*.1,R*.06,b,U.al(c[1],.9))}g.restore()}

/* 해파리 */
function medusa(g,x,y,n,t,c,wilt,front){
  var gr=U.st(8,50,n),R=30+44*gr,om=1.5-.35*gr,ph=t*om,p=Math.pow(.5+.5*Math.sin(ph),1.6)*(1-wilt*.8),w=R*(1.06-.17*p),h=R*(.86+.2*p),i,j;
  g.save();g.translate(x,y);g.rotate(Math.sin(t*.32)*.13+wilt*.35);
  glow(g,0,-h*.2,R*2.9,c[1],.42*(1-wilt*.7));
  /* 촉수: 자랄수록 많고 길어짐 */
  var T=Math.min(34,Math.round(6+n*.55)),len=R*(1.5+1.9*gr);g.lineCap='round';
  for(i=0;i<T;i++){var u=T>1?i/(T-1)*2-1:0,x0=u*w*.95,y0=Math.sqrt(1-u*u*.9)*h*.12+2,L=len*(.72+.28*Math.sin(i*2.4+1)),pts=[];
    for(j=0;j<=9;j++){var v=j/9;pts.push([x0+u*L*.12*v+Math.sin(v*4.2-ph*1.15+i*.7)*v*(7+R*.13)*(1-wilt*.6),y0+L*v*(1-.1*p)])}
    g.strokeStyle=P.grad(g,0,y0,0,y0+L,[U.al(c[0],.85),U.al(c[0],.4),U.al(c[1],0)]);g.lineWidth=i%3?1.1:1.9;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(j=1;j<9;j++)g.quadraticCurveTo(pts[j][0],pts[j][1],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);g.stroke();
    if(n>=14&&i%2===0)for(j=2;j<9;j+=2){var tw=.5+.5*Math.sin(t*2.6-j*.9+i);P.disc(g,pts[j][0],pts[j][1],1.1+tw*.9,U.al('#ffffff',(.25+.65*tw)*(1-j/11)*(1-wilt)))}}
  /* 입 다리: 레이스처럼 너울거림 */
  var A=n<12?2:n<24?3:4;for(i=0;i<A;i++){u=(i-(A-1)/2)/A*1.05;L=R*(1.0+1.45*gr)*(i%2?.86:1);var l=[],r=[];for(j=0;j<=14;j++){v=j/14;var cx=u*w*.8*(1-v*.3)+Math.sin(v*3.4-ph*.95+i*1.7)*v*(8+R*.12),cy=h*.05+L*v,wd=(R*.15*(1-v)+2)*(1+.5*Math.sin(j*2.1+t*1.6+i));l.push([cx-wd,cy]);r.push([cx+wd,cy+Math.cos(j*2.1)*2])}
    g.fillStyle=P.grad(g,0,0,0,L,[U.al('#ffffff',.62),U.al(c[0],.5),U.al(c[1],.05)]);g.beginPath();g.moveTo(l[0][0],l[0][1]);l.concat(r.reverse()).forEach(function(a){g.lineTo(a[0],a[1])});g.closePath();g.fill()}
  /* 갓 */
  var dome=function(k){g.beginPath();g.moveTo(-w*k,0);g.bezierCurveTo(-w*1.04*k,-h*.72*k,-w*.62*k,-h*1.12*k,0,-h*1.12*k);g.bezierCurveTo(w*.62*k,-h*1.12*k,w*1.04*k,-h*.72*k,w*k,0);var m=8;for(var i=0;i<m;i++){var a=w*k*(1-(i+.5)*2/m),b=w*k*(1-(i+1)*2/m),e=Math.sqrt(Math.max(0,1-Math.pow(1-(i+1)*2/m,2)))*h*.13,q=Math.sqrt(Math.max(0,1-Math.pow(1-(i+.5)*2/m,2)))*h*.13;g.quadraticCurveTo(a,q+h*.12,b,e)}g.closePath()};
  dome(1);g.fillStyle=P.grad(g,-w*.3,-h*1.1,w*.2,h*.2,[U.al('#ffffff',.72),U.al(c[0],.55),U.al(c[1],.62),U.al(c[1],.34)]);g.fill();
  g.save();dome(1);g.clip();
  P.ell(g,-w*.34,-h*.72,w*.34,h*.24,-.55,'rgba(255,255,255,.42)');
  g.strokeStyle=U.al('#ffffff',.3);g.lineWidth=1.1;for(i=-4;i<=4;i++){g.beginPath();g.moveTo(0,-h*1.1);g.quadraticCurveTo(i*w*.27,-h*.7,i*w*.24,h*.16);g.stroke()}
  /* 나이 무늬: 여섯 번 먹을 때마다 띠 하나 */
  var B=Math.min(6,Math.floor(n/6));for(i=0;i<B;i++){v=(i+1)/(B+1);g.strokeStyle=U.al(i%2?'#ffffff':c[0],.5);g.lineWidth=i%2?1.2:2.4;g.beginPath();g.moveTo(-w*1.05,-h*v*.98+h*.1);g.quadraticCurveTo(0,-h*v*1.06+h*.3,w*1.05,-h*v*.98+h*.1);g.stroke()}
  for(i=0;i<4;i++){u=(i-1.5)*.36;P.ell(g,u*w,-h*.42+Math.abs(u)*h*.1,w*.13,h*.13,u*.6,U.al('#ffffff',.34));P.ell(g,u*w,-h*.4+Math.abs(u)*h*.1,w*.075,h*.08,u*.6,U.al(c[1],.85))}
  g.restore();
  g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.3;g.beginPath();g.moveTo(-w*.99,-h*.08);g.bezierCurveTo(-w*1.02,-h*.72,-w*.62,-h*1.11,0,-h*1.11);g.stroke();
  /* 가장자리를 도는 빛점 */
  var D=Math.min(16,4+Math.floor(n/3));for(i=0;i<D;i++){u=i/(D-1)*2-1;tw=Math.pow(.5+.5*Math.sin(t*2.4-i*.75),2)*(1-wilt);P.disc(g,u*w*.95,Math.sqrt(Math.max(0,1-u*u))*h*.12+1,1.3+tw*1.7,U.al(U.mix(c[0],'#ffffff',.6),.45+.55*tw))}
  g.restore();
}
/* 어둠에서 나타나는 것들 */
function shrimp(g,x,y,t,f){g.save();g.translate(x,y);g.scale(f,1);g.strokeStyle='#ff8f7a';g.lineCap='round';g.lineWidth=4.4;g.beginPath();g.moveTo(-9,3);g.quadraticCurveTo(-2,-6,7,-2);g.stroke();g.lineWidth=.9;g.beginPath();for(var i=0;i<5;i++){g.moveTo(-6+i*2.6,0);g.lineTo(-7+i*2.6+Math.sin(t*9+i)*1.5,6)}g.moveTo(9,-3);g.quadraticCurveTo(18,-8,25,-2+Math.sin(t*2)*2);g.moveTo(9,-3);g.quadraticCurveTo(17,-2,22,4);g.stroke();P.disc(g,8,-4,1.3,'#1a1220');g.fillStyle='#ff8f7a';g.beginPath();g.moveTo(-9,3);g.lineTo(-16,1);g.lineTo(-15,7);g.fill();g.restore()}
function lantern(g,x,y,s,t,k){g.save();g.translate(x,y);g.scale(s,Math.abs(s));g.fillStyle='#8fb9cf';g.beginPath();g.moveTo(10,0);g.quadraticCurveTo(3,-5.5,-7,-1);g.lineTo(-13,-5+Math.sin(t*8+k)*1.2);g.lineTo(-12,5+Math.sin(t*8+k)*1.2);g.lineTo(-7,1);g.quadraticCurveTo(2,6,10,0);g.fill();P.disc(g,6,-1,1.5,'#0b1a2b');for(var i=0;i<4;i++)P.disc(g,4-i*3,2.7,.9,'#c9fff2');g.restore()}
function oar(g,t){ /* 산갈치 */
  var o=(t*13)%760-120,i,y=function(x){return 96+Math.sin(x*.032+t*1.1)*17+x*.05},H=function(v){return v<.06?6+v*90:12.5*(1-v*.72)};
  g.fillStyle=P.grad(g,0,70,0,140,['#f4fbff','#9fb9cc','#dfeef6']);g.beginPath();for(i=0;i<=36;i++){var v=i/36,x=o-v*270;g.lineTo(x,y(x)-H(v))}for(i=36;i>=0;i--){v=i/36;x=o-v*270;g.lineTo(x,y(x)+H(v)*.8)}g.closePath();g.fill();
  g.strokeStyle='#ff5468';g.lineWidth=2.6;g.beginPath();for(i=0;i<=36;i++){v=i/36;x=o-v*270;g[i?'lineTo':'moveTo'](x,y(x)-H(v)-1.5-Math.sin(i*2+t*6)*1.1)}g.stroke();g.lineWidth=1.3;for(i=0;i<5;i++){x=o-6-i*3;g.beginPath();g.moveTo(x,y(x)-11);g.quadraticCurveTo(x-6,y(x)-28,x-16-i*3,y(x)-27+i*3);g.stroke()}
  P.disc(g,o-7,y(o-7)-1,3.4,'#e9f4fa');P.disc(g,o-7,y(o-7)-1,2.2,'#13202e');
}
function eye(g,t,o){ /* 어둠 끝의 큰 눈 */
  var i;
  var b=(t%7<.32)?Math.abs((t%7)/.16-1):1;g.save();g.translate(318,74);g.globalAlpha=o;g.fillStyle=P.rad(g,20,10,150,['rgba(196,84,92,.85)','rgba(120,40,70,.6)','rgba(60,20,50,0)']);g.beginPath();g.ellipse(26,-4,150,96,-.35,0,TA);g.fill();
  for(i=0;i<16;i++)P.disc(g,-84+(i*47)%150,-56+(i*31)%112,1.6+i%3,'rgba(255,200,180,.28)');P.ell(g,0,1,39,36,0,'rgba(90,24,52,.75)');
  g.save();g.beginPath();g.ellipse(0,0,31,31*b,0,0,TA);g.clip();P.disc(g,0,0,32,P.rad(g,0,0,32,['#7a3b12','#e89a34','#ffe2a0','#c8742c']));g.strokeStyle='rgba(90,40,10,.45)';g.lineWidth=1;g.beginPath();for(i=0;i<40;i++){var a=i/40*TA;g.moveTo(Math.cos(a)*15,Math.sin(a)*15);g.lineTo(Math.cos(a)*29,Math.sin(a)*29)}g.stroke();P.disc(g,Math.sin(t*.4)*4-3,2,16.5,'#16060f');g.restore();P.ell(g,-9,-9*b,5,5*b,0,'#fff');g.strokeStyle='rgba(255,180,170,.7)';g.lineWidth=2.4;g.beginPath();g.ellipse(0,0,31,31*b,0,0,TA);g.stroke();g.restore();
}
var GU=[{at:3,name:'층층이 나뉘기'},{at:6,name:'별 모양 아기 해파리'},{at:10,name:'갓이 자란 해파리'},{at:15,name:'새우'},{at:21,name:'고래 뼈'},{at:28,name:'산갈치'},{at:36,name:'가라앉은 배'},{at:45,name:'어둠 끝의 큰 눈'},{at:55,name:'새끼 해파리들'}];
function where(n,t,wilt){var f=U.st(5,9.5,n),x=U.lerp(RX,178+Math.sin(t*.27)*20,f),y=U.lerp(RY-40,206+Math.sin(t*.43)*11-U.st(20,50,n)*14,f)+wilt*110*f;return[x,y]}
P.add({id:'jelly',name:'깊은 바다의 빛',nm:'해파리',food:'먹이',bg:'#071a33',on:'#8fe9ff',line:'빛이 커지면 어둠 속에 숨은 것이 보여요',guests:GU,
  mouth:function(n,t){var p=where(n,t||0,0);return[p[0],p[1]-6]},
  stage:function(n){return n<3?'폴립':n<6?'떨어질 채비':n<10?'아기 해파리':n<28?'해파리':n<45?'큰 해파리':'바다의 등불'},
  meter:function(n){return'빛이 닿는 거리 '+Math.round(1+n*1.4)+'m'},
  next:function(n){for(var i=0;i<GU.length;i++)if(GU[i].at>n)return GU[i];return null},
  draw:function(g,q){
    var n=q.n,t=q.t,c=hue(n,q.seed),p=where(n,t,q.wilt),R=reach(n)*(1-q.wilt*.45)*(1+.025*Math.sin(t*1.5)+.22*(q.pet||0)),i,k,lit=P.layer(this,'w',0,q.px,world);if(q.mini)R*=1.5;
    g.fillStyle=P.grad(g,0,0,0,440,['#0b2d52','#061a36','#030b1c']);g.fillRect(0,0,360,440);
    /* 빛이 닿은 곳만 오려 냄 */
    var pr=Math.min(q.px,1.5),m=this.cache.mask;if(!m||m.pr!==pr)m=this.cache.mask={cv:P.cv(360*pr,440*pr),pr:pr};var h=m.cv.getContext('2d');h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.clearRect(0,0,m.cv.width,m.cv.height);h.setTransform(pr,0,0,pr,0,0);P.put(h,lit);
    if(n>=36){h.globalAlpha=U.st(36,37,n+.35);P.put(h,P.layer(this,'s',0,q.px,ship))}
    if(n>=21){h.globalAlpha=U.st(21,22,n+.35);P.put(h,P.layer(this,'b',0,q.px,bones))}h.globalAlpha=1;
    if(n>=15){shrimp(h,150+Math.sin(t*.4)*22,392,t,1);shrimp(h,60+Math.sin(t*.3+2)*14,344,t+1,-1)}
    for(i=0;i<7;i++){var lx=(i*61+t*(9+i%3*3))%430-30,ly=130+(i*47)%170+Math.sin(t*.8+i)*8;lantern(h,lx,ly,.8+i%3*.15,t,i)}
    if(n>=28)oar(h,t);
    if(n>=45)eye(h,t,U.st(45,47,n));
    h.globalCompositeOperation='destination-in';h.fillStyle=P.rad(h,p[0],p[1],R*1.28,[[0,'rgba(0,0,0,1)'],[.5,'rgba(0,0,0,.92)'],[.78,'rgba(0,0,0,.42)'],[1,'rgba(0,0,0,0)']]);h.fillRect(0,0,360,440);
    P.put(g,m.cv);
    glow(g,p[0],p[1],R*1.1,c[1],(.2+.35*(q.pet||0))*(1-q.wilt*.5));
    /* 떠다니는 알갱이 */
    for(i=0;i<34;i++){var sx=(i*83+Math.sin(t*.2+i)*12)%366,sy=(i*59+t*(3+i%4))%450-5;P.disc(g,sx,sy,.6+i%3*.35,'rgba(200,235,255,'+(.12+.1*(i%3))+')')}
    if(n<11)rock(g);
    if(n<3)polyp(g,n,t,c);
    else if(n<6)strob(g,(n-3)/3,t,c);
    else{
      if(n<11)polyp(g,1,t+2,['#4f86a0','#1a3f5c']);
      if(n>=6&&n<10)for(i=0;i<2;i++)ephyra(g,RX+46+i*58+Math.sin(t*.5+i*2)*12,RY-120-i*88+Math.sin(t*.7+i)*14,10+i*2,t+i*1.7,c,.6*(1-U.st(8.6,9.8,n)));
      if(n<9.4)ephyra(g,p[0],p[1],15+(n-6)*4.4,t,c,1-U.st(8.7,9.4,n)*.999);
      if(n>8.7){g.save();g.globalAlpha=U.st(8.7,9.6,n);medusa(g,p[0],p[1],n,t,c,q.wilt);g.restore()}
      if(n>=55)for(i=0;i<5;i++)ephyra(g,60+i*62+Math.sin(t*.5+i*2)*14,330+Math.sin(t*.6+i*1.4)*24,8+i%3*2,t+i,CO[(i+2)%7],.9);
    }
  }});
})();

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
