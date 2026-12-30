/* 내려간다: 자정에 여는 꽃 경매장. 전광판 값이 뚝뚝 내려가고, 먼저 누른 사람이 그 값에 가져감.
   실제 꽃 경매에서 가져온 것: 값이 내려가는 방식, 하나에 4~5초, 전광판 두 개, 누르는 단추, 트레일러에 실려 들어오는 꽃, 먼저 꽃 상태 살피기.
   상대의 돈과 버릇을 읽고, 가진 돈으로 무엇을 살지 고름. 꽃다발 주문 세 가지를 모으면 덤. 둘이서도 됨 */
PLAY.add('bid',(function(){
'use strict';
var P=PLAY,U=P.U,CASH=24000,SET=5000;
var IT={gu:{n:'국화',v:[3000,4000],c:['#ffffff','#d9d2ea','#ffd23f']},su:{n:'해바라기',v:[4500,5500],c:['#ffc71f','#e39a00','#5f3216']},tu:{n:'튤립',v:[5000,6500],c:['#ff7a1a','#d95700','#ffb163']},ro:{n:'장미',v:[7000,9000],c:['#ee2f4c','#a9152f','#ff7d8e']},li:{n:'백합',v:[8500,10000],c:['#ff9fd2','#e0559c','#fff0a0']},hy:{n:'수국',v:[11000,14000],c:['#6c9bff','#3f69d8','#bcd1ff']}};
var KS=['gu','su','tu','ro','li','hy'];
function make(e){
var W=e.W,H=e.H,fx=e.fx,R=e.rnd,two=e.mode==='2';
var st='ready',time=0,ph=-1,B=[],lots=[],L={},push=[0,0,0],scr=0,msg=null,wait=0,N=two?10:12,PH=[];
function who(){return{cash:CASH,shown:CASH,got:[],ord:[],have:{},bon:0,pop:0}}
var me=[who(),who()];
/* 큰손: 비싼 꽃만 빨리 삼 · 단골: 튤립과 해바라기만 아주 빨리 · 짠손: 많이 싸져야 삼 */
var RV=[{n:'큰손',no:7,cash:30000,c:'#8a63d2',f:function(l){return l.v>=7000?.88+(R()-.5)*.06:.5}},{n:'단골',no:23,cash:18000,c:'#17a58f',fav:['tu','su'],f:function(l){return !l.w&&(l.k==='tu'||l.k==='su')?.96+(R()-.5)*.04:.42}},{n:'짠손',no:41,cash:24000,c:'#e08a1e',f:function(){return .6+(R()-.5)*.08}}];
RV.forEach(function(r){r.up=0;r.sd=0;r.got=0});
function sh(x){for(var i=x.length;i--;){var j=Math.floor(R()*(i+1)),q=x[i];x[i]=x[j];x[j]=q}return x}
(function(){
  var a=sh(KS.slice()),b=sh(KS.slice()),i;if(a[0]==='hy'||a[0]==='li'){i=a[0];a[0]=a[3];a[3]=i}
  var all=a.concat(b);if(all[8]===all[9]){i=all[9];all[9]=all[10];all[10]=i}
  if(two)all=all.slice(0,10);
  all.forEach(function(k){var r=IT[k].v;lots.push({k:k,v:r[0]+Math.floor(R()*((r[1]-r[0])/500+1))*500,w:0,by:null})});
  /* 시든 꽃 둘: 값은 뚝 떨어지는데 시작 값은 그대로라, 꽃을 안 보고 누르면 손해 */
  var x=2+Math.floor(R()*4),y=two?6+Math.floor(R()*4):8+Math.floor(R()*4),n=0;while(all[x]===all[y]&&n++<20)y=two?6+Math.floor(R()*4):8+Math.floor(R()*4);
  [x,y].forEach(function(q){lots[q].w=1;lots[q].v0=lots[q].v;lots[q].v=Math.max(1000,Math.round(lots[q].v*.4/500)*500)});
  for(i=0;i<(two?10:8);i++)PH.push([i]);if(!two)PH.push([8,9],[10,11]);
  var ok=KS.filter(function(k){return lots.some(function(l){return l.k===k&&!l.w})}),o=sh(ok.slice()),big=o.filter(function(k){return k==='ro'||k==='li'||k==='hy'}),sm=o.filter(function(k){return k==='gu'||k==='tu'||k==='su'});
  me[0].ord=[sm[0],sm[1]||big[1],big[0]].filter(Boolean);me[1].ord=[sm[1]||sm[0],sm[2]||big[2]||big[1],big[1]||big[0]].filter(Boolean);
})();
function lay(){L=two?{top:128,by:H-128,item:H/2+58,bd:H/2-66}:(function(){var s=U.cl((H-400)/250,.7,1),y=74+100*s,it=H-198,lb=y+60*s;return{top:0,by:H-116,item:it,rs:s,ry:y,bd:Math.min(it-136,Math.max(lb+56,(lb+it-62)/2-16))}})()}
lay();
function mul(){return two?1.1:ph<3?1:ph<8?1.25:.98}
function next(){ph++;if(ph>=PH.length){st='end';wait=0;return}st='go';var q=PH[ph],pair=q.length>1;
  if(pair&&ph===8){msg={s:'전광판 두 개!',t:1.5};e.snd('chime')}
  B=q.map(function(i,j){var l=lots[i],r0=ph===0?1.3:1.12+R()*.6,p0=Math.round((l.w?l.v0*(1+R()*.15):l.v*r0)/100)*100;
    return{l:l,i:i,st:'in',t:0,wt:pair?(ph===8?1.7:1.15)+j*.45:ph<3?1.05:.85,p0:p0,pr:p0,last:0,win:null,cx:pair?(j?W*.745:W*.255):W/2,j:j,pair:pair,
      th:two?[0,0,0]:RV.map(function(r){return l.v*r.f(l)}),fk:!two&&ph>=3&&R()<.35?{i:R()<.6?2:0,a:.98+R()*.1}:null}});
  e.snd('roll')}
function take(b,w){var l=b.l;b.pr=Math.round(b.pr/10)*10;b.st='sold';b.t=0;b.win=w;l.by=w;l.p=b.pr;e.snd('gavel');
  if(w<2){var m=me[w],g=l.v-b.pr;m.cash-=b.pr;m.got.push({k:l.k,w:l.w,v:l.v,p:b.pr});fx.shake(5);fx.burst(b.cx,L.item,20,['#ffd23f','#fff',IT[l.k].c[0]],{v:230,k:2,s:8});
    fx.text(b.cx,L.item-(two?20:46),(g>=0?'+':'-')+U.won(Math.abs(g)),g>=l.v*.3?'#ffd23f':g>=0?'#fff':'#ff9c8c',(g>=l.v*.3?44:34)*(b.pair?.8:1),1.2);if(g>=l.v*.3)e.snd('perfect',4);else if(g<0)e.snd('bad');else e.snd('good',2);e.buzz(25);
    if(!l.w&&m.ord.indexOf(l.k)>=0&&!m.have[l.k]){m.have[l.k]=1;m.pop=1;if(m.ord.every(function(k){return m.have[k]})){m.bon=SET;e.snd('win');var y=w?L.top+60:L.by-30;fx.text(W/2,y,'꽃다발 완성! +'+U.won(SET),'#ffd23f',30,2);fx.burst(W/2,y,44,['#ff7d8e','#ffd23f','#6c9bff','#fff'],{v:330,k:2,s:9,m:1.1})}else e.snd('coin',6)}}
  else{RV[w-2].cash-=b.pr;RV[w-2].got++}}
function done(){return B.every(function(b){return b.st==='sold'})}
function hit(w,j){if(st==='ready'){e.snd('chime');next();return}if(st!=='go')return;if(done()&&wait>.35){wait=9;return}push[two?w:j]=.16;var b=B[two?0:Math.min(j,B.length-1)];if(!b||b.st!=='drop')return;
  if(me[w].cash<b.pr){e.snd('bad');fx.text(two?W/2:b.cx,two&&w?L.top+40:L.by-22,'돈이 모자라요','#ffb3a6',21);return}take(b,w)}
function tot(w){return me[w].got.reduce(function(s,g){return s+g.v-g.p},0)+me[w].bon}
function pair(){return B.length>1}
var A={over:false,score:0,noRec:two,
 down:function(x,y){if(two)hit(y<H/2?1:0,0);else hit(0,pair()&&(y>=L.by?x>=248:x>=W/2)?1:0)},
 key:function(q,on){if(!on)return;if(two){if(q===' '||q==='Enter')hit(0,0);else if(q==='1')hit(1,0);return}if(q==='ArrowRight'||q==='2')hit(0,1);else if(q===' '||q==='Enter'||q==='ArrowLeft'||q==='1')hit(0,0)},
 step:function(dt){time+=dt;push=push.map(function(p){return Math.max(0,p-dt)});if(msg&&(msg.t-=dt)<0)msg=null;
  var up=[0,0,0],sd=[0,0,0];
  if(st==='go'){B.forEach(function(b){b.t+=dt;var l=b.l;
    if(b.st==='in'&&b.t>b.wt){b.st='drop';b.t=0}
    if(b.st==='drop'){var x=b.p0*.16*mul();b.pr=b.p0-x*b.t-b.p0*.007*b.t*b.t;var s=Math.floor(b.t/.18);if(s!==b.last){b.last=s;e.snd('tock',b.pr<l.v?U.cl(1-b.pr/l.v,0,.7)*16:-1)}
      if(!two){var c=null;RV.forEach(function(r,i){var can=r.cash>=b.th[i];if(can&&b.pr<=b.th[i]+l.v*.135*Math.max(1,mul()*.95)){up[i]=1;sd[i]=b.j}else if(b.fk&&b.fk.i===i&&can&&b.pr/l.v<b.fk.a&&b.pr/l.v>b.fk.a-.1&&!up[i]){up[i]=1;sd[i]=b.j}
          if(can&&b.pr<=b.th[i]&&(c===null||b.th[i]>b.th[c]))c=i});if(c!==null)take(b,c+2)}
      if(b.st==='drop'&&b.pr<=l.v*.18){b.st='sold';b.t=0;b.win=-1;b.pr=Math.round(b.pr/10)*10;e.snd('bad')}}
   });
   if(done()){wait+=dt;if(wait>(B.some(function(b){return b.win<2&&b.win>=0})?1.15:.9)){wait=0;next()}}else wait=0}
  if(!two)RV.forEach(function(r,i){r.up=U.cl(r.up+(up[i]?dt*7:-dt*5),0,1);if(up[i])r.sd=sd[i]});
  if(st==='end'&&(wait+=dt)>.5)A.over=true;
  scr+=((U.cl(PH[Math.max(0,Math.min(ph,PH.length-1))][0],0,Math.max(0,N-7)))-scr)*Math.min(1,dt*7);
  me.forEach(function(m){m.pop=Math.max(0,m.pop-dt*2);m.shown+=(m.cash-m.shown)*Math.min(1,dt*10);if(Math.abs(m.shown-m.cash)<1)m.shown=m.cash});
  A.score=tot(0);A.out={two:two,a:tot(0),b:tot(1),got:me[0].got,bon:me[0].bon}},
 pose:function(){A._pose=1;ph=0;st='go';lots[0]={k:'ro',v:8000,w:0,by:null};B=[{l:lots[0],i:0,st:'drop',t:2,wt:1,p0:10400,pr:5480,win:null,cx:W/2,j:0,th:[0,0,0]}];RV[1].up=1;L.ry=H*.225;L.rs=.92;L.bd=H*.45;L.item=H*.665},
 draw:function(g){if(!A._pose)lay();var i;
  g.fillStyle='#231a4d';g.fillRect(-9,-9,W+18,H+18);
  if(!two){/* 밤하늘 창과 매달린 등 */
    g.fillStyle='#32266b';for(i=0;i<5;i++)P.rr(g,8+i*77,L.ry-62*(L.rs||1)-24,66,92*(L.rs||1),8),g.fill();
    for(i=0;i<3;i++){var lx=W*(i+.5)/3,gl=g.createLinearGradient(0,L.ry-90,0,L.bd);gl.addColorStop(0,'rgba(255,225,140,.22)');gl.addColorStop(1,'rgba(255,225,140,0)');g.fillStyle=gl;g.beginPath();g.moveTo(lx-14,L.ry-120);g.lineTo(lx+14,L.ry-120);g.lineTo(lx+66,L.bd);g.lineTo(lx-66,L.bd);g.fill()}}
  g.fillStyle='#17113a';g.fillRect(-9,L.item+44,W+18,H);g.fillStyle='#3b2d7c';g.fillRect(-9,L.item+44,W+18,3);
  if(!two)RV.forEach(function(r,i){rival(g,r,W*(i+.5)/3,L.ry,i)});
  if(st==='go')B.forEach(function(b){stage(g,b);board(g,b)});
  if(two){pad(g,1);pad(g,0)}else pad(g,0);
  if(!A._pose&&!two)row(g);if(two)row2(g);
  if(st==='ready'){var y=two?H*.5-66:L.bd;P.txt(g,'값이 내려가요',W/2,y-8,30,'#fff','center','#120c30');P.txt(g,'먼저 누르면 내 것',W/2,y+30,30,'#ffd23f','center','#120c30');if(!two)P.hand(g,W-44,L.by+34+Math.abs(Math.sin(time*3))*8,1,Math.sin(time*3)>0)}
  if(msg)P.txt(g,msg.s,W/2,L.item-30,44,'#ffd23f','center','#120c30')
 },top:null};
function tip(b){if(!e.first||two||A._pose)return null;if(b.l.w)return'시들었다! 싸도 조심';if(ph>2)return null;return b.pr>b.l.v?'아직 비싸다':'지금부터 남는다!'}
/* 트레일러와 꽃 */
function stage(g,b){var y=L.item,z=b.pair?.8:1,a=b.st==='in'?U.out(Math.min(1,b.t/.5)):1,x=b.cx+(1-a)*(W*.9),l=b.l;
  g.save();g.translate(x,y+46);g.scale(z,z);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,24,74,7,0,0,6.283);g.fill();g.fillStyle='#8e96b4';g.fillRect(-66,-6,132,5);g.fillStyle='#dfe4f2';P.rr(g,-68,-2,136,11,5);g.fill();g.fillStyle='#e8442e';g.fillRect(-58,1,30,4);g.strokeStyle='#dfe4f2';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(63,2);g.lineTo(76,-34);g.stroke();
  [-46,46].forEach(function(q){g.fillStyle='#0f0a26';g.beginPath();g.arc(q,16,8.5,0,6.283);g.fill();g.fillStyle='#8e96b4';g.beginPath();g.arc(q,16,3.4,0,6.283);g.fill()});g.restore();
  var f=0,tx=x,ty=y,s=1;if(b.st==='sold'&&b.t>.2&&b.win!==-1){f=Math.min(1,(b.t-.2)/.5);tx=b.win>1?W*(b.win-2+.5)/3:W/2;ty=b.win===0?H+40:b.win===1?-40:L.ry;x=U.lerp(x,tx,f*f);ty=U.lerp(y,ty,f*f);s=1-f*.6}
  if(f<1){g.save();g.translate(x,ty+(b.st==='drop'?Math.sin(time*5)*1.2:0));g.scale(z*s*1.3,z*s*1.3);bunch(g,l.k,l.w);g.restore()}
  var tp=b.st==='drop'?tip(b):null;if(tp)P.txt(g,tp,b.cx,y-70*z,(b.pair?17:22),l.w||b.pr>l.v?'#ffb3a6':'#ffd23f','center','#120c30');
  if(b.st==='sold'&&b.win>=2)P.txt(g,RV[b.win-2].n+(b.pair?'':'이 가져갔다'),b.cx,y-56*z,b.pair?22:24,'#fff','center','#120c30')}
function hues(k,w){var c=IT[k].c;return w?c.map(function(q){return U.mix(q,'#8a6a48',.55)}):c}
function el(g,x,y,a,b,r){g.beginPath();g.ellipse(x,y,a,b,r||0,0,6.283);g.fill()}
/* 꽃 한 송이 */
function head(g,k,r,w){var c=hues(k,w),i,a;
  if(k==='ro'){g.fillStyle=c[1];for(i=0;i<5;i++){a=i*1.2566-.3;el(g,Math.cos(a)*r*.42,Math.sin(a)*r*.42,r*.6,r*.6)}g.fillStyle=c[0];for(i=0;i<5;i++){a=i*1.2566+.33;el(g,Math.cos(a)*r*.3,Math.sin(a)*r*.3,r*.54,r*.54)}g.strokeStyle=c[1];g.lineWidth=r*.15;g.lineCap='round';g.beginPath();g.arc(0,0,r*.46,.4,3.6);g.stroke();g.beginPath();g.arc(r*.04,-r*.02,r*.2,2.6,6.6);g.stroke()}
  else if(k==='tu'){g.fillStyle=c[1];el(g,-r*.42,-r*.05,r*.42,r*.86,-.24);el(g,r*.42,-r*.05,r*.42,r*.86,.24);g.fillStyle=c[0];el(g,0,r*.08,r*.5,r*.9);g.fillStyle=c[2];el(g,-r*.16,-r*.15,r*.1,r*.42)}
  else if(k==='su'){g.fillStyle=c[1];for(i=0;i<12;i++){a=i*.5236+.26;el(g,Math.cos(a)*r*.7,Math.sin(a)*r*.7,r*.36,r*.17,a)}g.fillStyle=c[0];for(i=0;i<12;i++){a=i*.5236;el(g,Math.cos(a)*r*.68,Math.sin(a)*r*.68,r*.36,r*.18,a)}g.fillStyle=c[2];el(g,0,0,r*.5,r*.5);g.fillStyle='rgba(255,210,120,.5)';for(i=0;i<6;i++){a=i*1.047;el(g,Math.cos(a)*r*.27,Math.sin(a)*r*.27,r*.06,r*.06)}}
  else if(k==='gu'){g.fillStyle=c[1];for(i=0;i<16;i++){a=i*.3927;el(g,Math.cos(a)*r*.62,Math.sin(a)*r*.62,r*.42,r*.13,a)}g.fillStyle=c[0];for(i=0;i<14;i++){a=i*.4488+.2;el(g,Math.cos(a)*r*.42,Math.sin(a)*r*.42,r*.42,r*.14,a)}g.fillStyle=c[2];el(g,0,0,r*.24,r*.24)}
  else if(k==='li'){for(i=0;i<6;i++){a=i*1.0472-.52;g.fillStyle=i%2?c[1]:c[0];g.save();g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.5,-r*.5,r*1.08,0);g.quadraticCurveTo(r*.5,r*.5,0,0);g.fill();g.restore()}g.strokeStyle=c[2];g.lineWidth=r*.09;g.lineCap='round';for(i=0;i<5;i++){a=i*1.2566;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*r*.42,Math.sin(a)*r*.42);g.stroke()}}
  else{for(i=0;i<17;i++){a=i*2.4;var d=r*.23*Math.sqrt(i);g.fillStyle=c[i%3===0?1:i%3===1?0:2];el(g,Math.cos(a)*d,Math.sin(a)*d,r*.27,r*.27)}g.fillStyle='#fff';for(i=0;i<9;i++){a=i*2.4;d=r*.27*Math.sqrt(i);el(g,Math.cos(a)*d,Math.sin(a)*d,r*.05,r*.05)}}}
/* 꽃 한 단 */
function bunch(g,k,w){var i,hd=w?[[-31,6,-1.2],[29,8,1.2],[-14,-14,-.5],[13,-12,.6],[0,0,.1]]:[[-23,-13,0],[23,-13,.2],[0,-25,0],[-12,-1,.3],[12,-1,0]];g.fillStyle=w?'#7f7a4c':'#2fa35b';for(i=0;i<5;i++){var a=-2.5+i*.47;el(g,Math.cos(a)*28,Math.sin(a)*24+2,14,6,a)}g.strokeStyle=w?'#7f7a4c':'#1f7f44';g.lineWidth=3;g.lineCap='round';hd.forEach(function(h){g.beginPath();g.moveTo(0,30);g.quadraticCurveTo(h[0]*.5,6,h[0],h[1]);g.stroke()});
  hd.forEach(function(h){g.save();g.translate(h[0],h[1]);g.rotate(h[2]);head(g,k,w?12.5:15,w);g.restore()});
  g.fillStyle=w?'#c9b08a':'#f2cf95';g.beginPath();g.moveTo(-25,8);g.quadraticCurveTo(0,18,25,8);g.lineTo(13,38);g.lineTo(-13,38);g.closePath();g.fill();g.fillStyle='rgba(120,70,20,.18)';g.beginPath();g.moveTo(6,13);g.lineTo(25,8);g.lineTo(13,38);g.lineTo(4,38);g.fill();g.fillStyle=w?'#8a6a48':'#e8442e';g.fillRect(-17,24,34,5);
  if(w){g.fillStyle=hues(k,1)[0];el(g,-37,36,5,2.6,.3);el(g,34,38,5,2.6,-.4);el(g,-22,39,4,2.2,0)}}
function icon(g,k,w,x,y,r){g.save();g.translate(x,y+(w?1:0));if(w)g.rotate(1);head(g,k,r,w);g.restore()}
function eyes(g,y){g.fillStyle='#2b1d28';g.beginPath();g.arc(-7,y,2.4,0,6.283);g.arc(7,y,2.4,0,6.283);g.fill()}
function rival(g,r,x,y,i){var a=r.up,dead=r.cash<1800,s=r.sd?1:-1;if(!pair())s=1;g.save();g.translate(x,y);g.scale(L.rs,L.rs);if(dead)g.globalAlpha=.45;
  g.save();if(a>0){g.scale(s,1);g.translate(25,-16);g.rotate(-a*2.5+Math.sin(time*40)*.09*a);g.fillStyle=r.c;P.rr(g,-7,-4,14,34,7);g.fill();g.fillStyle='#ffd0a8';g.beginPath();g.arc(0,34,8.5,0,6.283);g.fill()}g.restore();
  g.fillStyle=r.c;P.rr(g,-31,-26,62,64,20);g.fill();g.fillStyle='rgba(0,0,0,.15)';P.rr(g,8,-26,23,64,16);g.fill();g.fillStyle='#ffd0a8';g.beginPath();g.arc(0,-42,21,0,6.283);g.fill();
  if(i===0){g.fillStyle='#2b1d3f';g.beginPath();g.ellipse(0,-56,30,7,0,0,6.283);g.fill();P.rr(g,-17,-78,34,24,7);g.fill();g.fillStyle='#ffd23f';g.fillRect(-17,-62,34,5);g.fillStyle='#2b1d28';P.rr(g,-15,-46,13,8,3);g.fill();P.rr(g,2,-46,13,8,3);g.fill();g.fillRect(-3,-44,6,2)}
  else if(i===1){g.fillStyle='#f4f0e4';g.beginPath();g.arc(0,-46,22,3.05,6.38);g.fill();g.fillStyle='#17a58f';g.fillRect(-22,-50,44,6);g.beginPath();g.arc(23,-46,5,0,6.283);g.fill();eyes(g,-41)}
  else{g.fillStyle='#4a3020';g.beginPath();g.arc(0,-48,21.5,3.1,6.33);g.fill();g.fillStyle='#e08a1e';g.beginPath();g.arc(0,-52,20,3.14,6.283);g.fill();g.fillRect(-4,-55,32,6);eyes(g,-40);g.strokeStyle='#4a3020';g.lineWidth=2.4;g.beginPath();g.moveTo(-8,-29);g.quadraticCurveTo(0,-34,8,-29);g.stroke()}
  g.strokeStyle='#7a3322';g.lineWidth=2;g.lineCap='round';g.beginPath();if(i!==2){if(a>.3)g.arc(0,-33,4,0,6.283);else g.arc(0,-35,5,.4,2.7)}g.stroke();
  /* 응찰석: 번호판과 남은 돈 */
  g.fillStyle='#0f0a26';P.rr(g,-46,18,92,38,9);g.fill();g.fillStyle='#4a3a94';P.rr(g,-46,14,92,9,4);g.fill();g.fillStyle=a>.3?'#ff4a2e':'#5b2b38';g.beginPath();g.arc(30*s,13,6,3.14,6.283);g.fill();
  if(!A._pose)P.txt(g,dead?'빈손':U.won(r.cash),0,40,17.5,dead?'#ffb3a6':'#ffd23f','center');else P.txt(g,String(r.no),0,40,20,'#ffd23f','center');
  g.fillStyle='#fff';P.rr(g,-13,-16,26,20,5);g.fill();P.txt(g,String(r.no),0,-5,14.5,'#231a4d','center');
  if(r.fav&&!A._pose){g.fillStyle='#fff';P.rr(g,-29,-106,58,30,13);g.fill();g.beginPath();g.moveTo(-5,-77);g.lineTo(5,-77);g.lineTo(0,-70);g.fill();icon(g,r.fav[0],0,-13,-91,10);icon(g,r.fav[1],0,13,-91,11)}
  g.restore()}
/* 전광판 */
function board(g,b){var l=b.l,p=b.pair,y=L.bd,w=p?172:236,h=two?92:p?96:104,x=b.cx-w/2,v=l.v,pr=b.pr;g.fillStyle='#4a3a94';P.rr(g,x-7,y-h/2-7,w+14,h+14,20);g.fill();g.fillStyle='#0d0922';P.rr(g,x,y-h/2,w,h,14);g.fill();
  var c=b.st==='drop'?(pr>v?'#ff8a73':U.mix('#fff3c4','#ffc71f',U.cl((1-pr/v)/.5,0,1))):b.st==='sold'?(b.win===0||b.win===1?(pr>v?'#ff8a73':'#ffd23f'):'#8d86b8'):'#6b6298';
  if(b.st==='drop'){g.fillStyle='rgba(255,255,255,.045)';for(var q=0;q<h;q+=5)g.fillRect(x,y-h/2+q,w,1.5)}
  P.txt(g,b.st==='sold'&&b.win===-1?'유찰':U.won(Math.round(pr/10)*10),b.cx,y-h*.1,(b.st==='sold'&&b.win===-1?30:p?39:50),c,'center');
  var f=U.cl(pr/b.p0,0,1),bw=w-28;g.fillStyle='#2a2158';P.rr(g,x+14,y+h*.27,bw,9,4);g.fill();g.fillStyle=pr>v?'#ff7a5a':'#ffd23f';P.rr(g,x+14,y+h*.27,Math.max(9,bw*f),9,4);g.fill();g.fillStyle='#fff';g.fillRect(x+14+bw*v/b.p0-1.5,y+h*.27-5,3,19);
  var s=(l.w?'시든 ':'')+IT[l.k].n+(p?' ':' 팔면 ')+U.won(v),pw=p?160:l.w?206:184;g.fillStyle=l.w?'#d8c3a0':'#fff';P.rr(g,b.cx-pw/2,y+h/2+(two?-2:2),pw,34,17);g.fill();P.txt(g,s,b.cx,y+h/2+(two?16:20),p?16:18,'#231a4d','center')}
/* 내 자리: 돈, 번 돈, 꽃다발 주문 */
function pad(g,w){if(A._pose)return;var m=me[w],y=L.by,h=H-y+9,i;g.save();if(w){g.translate(W/2,L.top/2);g.rotate(3.1416);g.translate(-W/2,-(y+L.top/2))}
  g.fillStyle='#120c30';g.fillRect(-9,y,W+18,h);
  var bt=!two&&pair()?[[122,120,B[0]],[254,120,B[1]]]:[[122,W-138,B[0]]];
  bt.forEach(function(q,j){var b=q[2],can=st==='ready'||b&&b.st==='drop'&&m.cash>=b.pr,dn=push[two?w:j]?4:0;g.fillStyle='#a92a18';P.rr(g,q[0],y+20,q[1],76,24);g.fill();g.fillStyle=can?'#ff5a3d':'#7d3f4a';P.rr(g,q[0],y+14+dn,q[1],74,24);g.fill();P.txt(g,st==='ready'?'시작':'산다!',q[0]+q[1]/2,y+51+dn,bt.length>1?30:38,'#fff','center')});
  P.txt(g,'내 돈',16,y+16,13,'#b9aef0','left',null,1);P.txt(g,U.won(m.shown),16,y+36,24,'#fff');var z=tot(w);P.txt(g,(z>=0?'번 돈 ':'손해 ')+U.won(Math.abs(z)),16,y+59,15.5,z<0?'#ffb3a6':'#ffd23f');
  g.fillStyle=m.bon?'#ffd23f':'#2a2158';P.rr(g,11,y+70,102,36,12);g.fill();m.ord.forEach(function(k,i){var ok=m.have[k],x=30+i*32,yy=y+88;g.globalAlpha=ok?1:.55;icon(g,k,0,x,yy,12.5*(ok&&m.pop?1+m.pop*.4:1));g.globalAlpha=1;if(ok)P.txt(g,'✓',x+7,yy+8,15,'#fff','center','#1f7f44')});
  if(e.first&&st==='go'&&ph<3&&!two&&!m.bon)P.txt(g,'셋 다 모으면 +'+U.won(SET),12,y-13,15,'#fff','left','#120c30');
  g.restore()}
/* 다음에 들어올 꽃 */
function row(g){var i,x,y=33,w=46,cur=ph>=0&&ph<PH.length?PH[ph]:[],m=me[0];g.fillStyle='rgba(13,9,34,.9)';P.rr(g,8,10,W-66,56,16);g.fill();g.save();P.rr(g,10,10,W-70,56,14);g.clip();
  if(cur.length&&st==='go'){g.fillStyle='#ffd23f';P.rr(g,13+w*(cur[0]-scr),14,w*cur.length-4,48,11);g.fill()}
  for(i=0;i<N;i++){x=11+w*(i-scr+.5);if(x<-30||x>W)continue;var l=lots[i],on=cur.indexOf(i)>=0,past=cur.length?i<cur[0]:ph>=PH.length;g.globalAlpha=past?.25:1;icon(g,l.k,l.w,x,y-3,13);P.txt(g,(l.v/1000)+'천',x,54,12.5,on?'#4a2a00':'#fff','center');if(!past&&!l.w&&m.ord.indexOf(l.k)>=0&&!m.have[l.k]){g.fillStyle='#ff4f7b';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x+14,20,4.5,0,6.283);g.fill();g.stroke()}g.globalAlpha=1;if(l.by===0)P.txt(g,'✓',x+9,24,17,'#ffd23f','center','#120c30')}
  g.restore()}
function row2(g){var i,k=ph;for(i=Math.max(0,k+1);i<Math.min(N,k+4);i++){var y=H/2-50+(i-k-1)*50;icon(g,lots[i].k,lots[i].w,34,y,13);P.txt(g,(lots[i].v/1000)+'천',34,y+21,13,'#fff','center')}if(k<N-1&&k>=0)P.txt(g,'다음',34,H/2-82,14,'#b9aef0','center',null,1);if(k>=0)P.txt(g,(Math.min(k,N-1)+1)+'/'+N,W-32,H/2+42,19,'#b9aef0','center')}
A.size=function(h){H=h;lay()};A.dbg=function(){return{st:st,ph:ph,B:B,lots:lots,me:me,RV:RV}};
return A}
return{name:'내려간다',sub:'기다릴까, 지금 누를까',col:'#3a2b86',edge:'#120c30',make:make,NM:{gu:'국화',su:'해바라기',tu:'튤립',ro:'장미',li:'백합',hy:'수국'}};
})());
