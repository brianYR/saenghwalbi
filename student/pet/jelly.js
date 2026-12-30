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
