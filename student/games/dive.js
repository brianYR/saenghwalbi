/* 숨 한 번: 누르고 있으면 손가락 쪽으로 헤엄침. 깊을수록 비싼 것, 담을수록 느려짐, 숨은 정해져 있음. 물질 세 번, 사이에 장비를 살지 정함 */
PLAY.add('dive',(function(){
'use strict';
var P=PLAY,U=P.U,FL=2700;
var KIND={
  sora:{n:'소라',v:200,w:1,r:15},ge:{n:'성게',v:300,w:1,r:15},bok:{n:'전복',v:500,w:1.4,r:17},mun:{n:'문어',v:900,w:2,r:22},jin:{n:'진주',v:1500,w:2,r:22},hang:{n:'옛 항아리',v:2400,w:5,r:26}};
var GEAR=[{id:'lung',n:'숨 늘리기',d:'+9초',p:1200},{id:'fin',n:'긴 오리발',d:'훨씬 빠르게',p:1200},{id:'bag',n:'가벼운 망사리',d:'무게 절반',p:1200}];
function make(e){
var W=e.W,H=e.H,fx=e.fx,R=e.rnd,SURF=0;
var st='ready',t=0,dive=1,money=0,shown=0,own={},items=[],jelly=[],rocks=[],weeds=[],fish=[],pops=[],bag=[],lost=[];
var d={x:W/2,y:4,vx:0,vy:0,a:1.57,k:0},br=0,mx=0,cam=-H*.42,ptr=null,keys={},hb=0,got=0,maxd=0,hint=e.first,cards=0,up=0,log=[],blink=0,sun=0,msg=null,deepest=0,stun=0,bubT=0;
function cap(){return 24+(own.lung?9:0)}
function wt(){var s=0;bag.forEach(function(b){s+=KIND[b.k].w});return s*(own.bag?.5:1)}
function spd(){return 205*(own.fin?1.32:1)/(1+wt()*.075)}
(function build(){var y=230,side=R()<.5?0:1,i;
  while(y<FL-60){var w=70+R()*70,top=y;rocks.push({s:side,y:y,w:w,h:70+R()*60,c:R()});
    var n=1+(R()<.55?1:0);for(i=0;i<n;i++){var q=R(),k=y<600?(q<.68?'sora':'ge'):y<1150?(q<.3?'sora':q<.62?'ge':'bok'):y<1750?(q<.5?'bok':q<.85?'mun':'jin'):(q<.18?'bok':q<.42?'mun':q<.8?'jin':'hang');
      var x=side?W-w*(.25+i*.42)-6:w*(.25+i*.42)+6;items.push({k:k,x:U.cl(x,20,W-20),y:top-KIND[k].r*.72,on:true,p:R()*6,s:side})}
    if(R()<.5)weeds.push({s:side,x:side?W-w*.8:w*.8,y:y+4,h:50+R()*50,p:R()*6});
    y+=95+R()*75;side=R()<.72?1-side:side}
  items.push({k:'hang',x:W*.5,y:FL-24,on:true,p:0,s:0},{k:'jin',x:W*.22,y:FL-20,on:true,p:1,s:0},{k:'jin',x:W*.8,y:FL-20,on:true,p:3,s:1});
  for(i=0;i<9;i++)jelly.push({x:R()*W,y:640+i*225+R()*90,v:(R()<.5?-1:1)*(26+R()*22+i*3),p:R()*6,r:20+R()*7});
  for(i=0;i<16;i++)fish.push({x:R()*W,y:120+R()*1900,v:(R()<.5?-1:1)*(30+R()*40),s:.6+R()*.8,c:i%3});
})();
function start(){st='dive';br=mx=cap();d.y=6;d.vy=120;d.vx=0;e.snd('splash');fx.burst(d.x,0,26,['#fff','#c9f3f2'],{a:-1.57,w:1.9,v:260,s:5});maxd=0}
function pick(it){it.on=false;bag.push({k:it.k,x:it.x-d.x,y:it.y-d.y,l:0});var K=KIND[it.k];e.snd('pick',bag.length);e.buzz(12);fx.text(it.x,it.y-20,'+'+U.won(K.v),'#ffe27a',20);fx.burst(it.x,it.y,9,'#e9ffff',{v:90,g:-60,s:4,k:1})}
function value(){var s=0;bag.forEach(function(b){s+=KIND[b.k].v});return s}
function surface(){got=value();log.push(got);st='sell';t=0;pops=bag.slice().sort(function(a,b){return KIND[a.k].v-KIND[b.k].v});bag=[];e.snd('splash');fx.burst(d.x,0,22,['#fff','#c9f3f2'],{a:-1.57,w:1.8,v:240});up=0}
function drown(){log.push(0);lost=bag.map(function(b){return{k:b.k,x:d.x+(R()-.5)*30,y:d.y+(R()-.5)*30,vy:30+R()*30,a:R()*6}});bag=[];st='float';t=0;got=0;e.snd('bad');e.buzz(120);fx.shake(12);msg={s:'숨이 다해 놓쳤다!',t:2};fx.burst(d.x,d.y,30,'#e9ffff',{v:150,g:-160,s:6,k:1,m:1.2})}
function next(){if(dive>=3){st='end';t=0;return}dive++;st='shop';t=0;cards=0}
function drop(){if(st!=='dive'||!bag.length)return;var i,b=0;for(i=1;i<bag.length;i++)if(KIND[bag[i].k].w>KIND[bag[b].k].w||(KIND[bag[i].k].w===KIND[bag[b].k].w&&KIND[bag[i].k].v<KIND[bag[b].k].v))b=i;var z=bag.splice(b,1)[0];lost.push({k:z.k,x:d.x,y:d.y+20,vy:40,a:0});e.snd('tap');fx.text(d.x,d.y-30,'가벼워졌다','#fff',17)}
function buy(i){var G=GEAR[i];if(own[G.id]||money<G.p){e.snd('bad');return}money-=G.p;own[G.id]=1;e.snd('buy');fx.burst(W/2,H*.4,20,['#ffd23f','#fff'],{v:200});start()}
function btn(){return{x:W-50,y:H-52,r:32}}
function canBuy(){return GEAR.some(function(G){return !own[G.id]&&money>=G.p})}
function cardAt(x,y){if(!canBuy())return y>H-150?3:-1;var h=92,y0=H-3*h-88,i;for(i=0;i<3;i++)if(x>18&&x<W-18&&y>y0+i*h&&y<y0+i*h+h-10)return i;return y>H-84&&y<H-18?3:-1}
var A={over:false,score:0,
 down:function(x,y,id){if(st==='ready'){start();ptr={id:id,x:x,y:y};return}
  if(st==='shop'){if(t<.35)return;var c=cardAt(x,y);if(c===3){e.snd('tap');start()}else if(c>=0)buy(c);return}
  if(st==='dive'){var b=btn();if(bag.length&&Math.hypot(x-b.x,y-b.y)<b.r+6){drop();return}ptr={id:id,x:x,y:y}}else if(st==='float'||st==='sell')up=1},
 move:function(x,y,id){if(ptr&&ptr.id===id){ptr.x=x;ptr.y=y}},up:function(x,y,id){if(id===-1||(ptr&&ptr.id===id))ptr=null},
 key:function(k,on){if(on&&(k===' '||k==='Enter')){if(st==='ready'){start();return}if(st==='shop'&&t>.35){start();return}if(st==='dive')drop();return}if(on&&st==='shop'&&k>='1'&&k<='3'){buy(+k-1);return}if(/^Arrow/.test(k)){if(on&&st==='ready')start();keys[k.slice(5)]=on}},
 step:function(dt){t+=dt;sun+=dt;var i,o;
  jelly.forEach(function(j){j.x+=j.v*dt;j.p+=dt*2;if(j.x<-30)j.x=W+30;if(j.x>W+30)j.x=-30});
  fish.forEach(function(f){f.x+=f.v*dt;if(f.x<-40)f.x=W+40;if(f.x>W+40)f.x=-40});
  items.forEach(function(q){q.p+=dt});
  for(i=lost.length;i--;){o=lost[i];o.y+=o.vy*dt;o.a+=dt;if(o.y>FL+40)lost.splice(i,1)}
  bag.forEach(function(b){b.l=Math.min(1,b.l+dt*4)});if(msg&&(msg.t-=dt)<0)msg=null;
  if(st==='dive'){
    br-=dt;var ax=0,ay=0,s=spd(),kx=(keys.Right?1:0)-(keys.Left?1:0),ky=(keys.Down?1:0)-(keys.Up?1:0);
    if(kx||ky){var m=Math.hypot(kx,ky);ax=kx/m;ay=ky/m}else if(ptr){var tx=ptr.x-d.x,ty=ptr.y+cam-d.y,q=Math.hypot(tx,ty);if(q>8){ax=tx/q;ay=ty/q;var z=Math.min(1,q/46);ax*=z;ay*=z}}
    if(stun>0){stun-=dt;ax*=.15;ay*=.15}
    var idle=!ax&&!ay,gvx=ax*s,gvy=idle?-26:ay*s;d.vx+=(gvx-d.vx)*Math.min(1,dt*6);d.vy+=(gvy-d.vy)*Math.min(1,dt*(idle?2.5:6));
    d.x=U.cl(d.x+d.vx*dt,16,W-16);d.y=Math.min(FL-16,d.y+d.vy*dt);if(Math.hypot(d.vx,d.vy)>14){var na=Math.atan2(d.vy,d.vx),df=Math.atan2(Math.sin(na-d.a),Math.cos(na-d.a));d.a+=df*Math.min(1,dt*9)}
    d.k+=dt*(idle?3:9);maxd=Math.max(maxd,d.y);deepest=Math.max(deepest,d.y);
    bubT-=dt;if(bubT<0){bubT=.35+Math.random()*.5;fx.burst(d.x+Math.cos(d.a)*16,d.y+Math.sin(d.a)*16,2,'#d8fbff',{v:20,g:-150,s:4,k:1,m:1.1})}
    items.forEach(function(q){if(!q.on)return;if(q.k==='jin'&&Math.sin(q.p*1.5)<-.1)return;var K=KIND[q.k];if(Math.hypot(q.x-d.x,q.y-d.y)<K.r+19)pick(q)});
    jelly.forEach(function(j){if(stun<=0&&Math.hypot(j.x-d.x,j.y-d.y)<j.r+13){br-=2.5;stun=.45;d.vx=(d.x-j.x)*7;d.vy=(d.y-j.y)*7;e.snd('bad');e.buzz(60);fx.shake(9);fx.text(d.x,d.y-26,'숨 -2.5초','#ff9bd2',21)}});
    if(br<mx*.34){hb-=dt;if(hb<0){hb=U.lerp(.42,.95,Math.max(0,br)/(mx*.34));e.snd('heart');blink=1}}
    if(d.y<=4&&(maxd>60||t>1)&&d.vy<=0){d.y=4;if(maxd>60){surface()}else{d.vy=0;br=mx}}
    else if(br<=0){br=0;drown()}
  }else if(st==='float'){d.vx*=.95;d.x+=(W/2-d.x)*dt;d.vy=-Math.max(420,d.y*.9);d.a=-1.57;d.y=Math.max(4,d.y+d.vy*dt);d.k+=dt*4;if(d.y<=4&&t>1.1){t=0;st='sell';pops=[];e.snd('splash')}}
  else if(st==='sell'){d.y=4+Math.sin(sun*2)*2;d.vx=d.vy=0;d.a=0;if(pops.length){up+=dt*(up>=1?0:0);if(t>.13){t=0;var p=pops.shift(),K=KIND[p.k];money+=K.v;e.snd('coin',log._n=(log._n||0)+1);fx.text(W/2+(R()-.5)*120,cy()-58-R()*30,'+'+U.won(K.v),'#ffe27a',24);fx.burst(W/2,cy(),8,['#ffd23f','#fff3b0'],{a:-1.57,w:1.6,v:300})}}else if(t>(got?.75:.6)){log._n=0;next()}}
  else if(st==='shop'){d.y=4+Math.sin(sun*2)*2;cards=Math.min(1,cards+dt*3)}
  else if(st==='end'){if(t>.5)A.over=true}
  blink=Math.max(0,blink-dt*2.4);shown+=(money-shown)*Math.min(1,dt*12);if(Math.abs(shown-money)<1)shown=money;A.score=money;A.out={log:log.slice(),dep:deepest};
  var goal=(st==='dive'||st==='float')?d.y-H*(d.vy<0?.6:.42):-H*.42;if(st==='ready')goal=-H*.42;cam+=(Math.max(-H*.42,Math.min(FL+70-H,goal))-cam)*Math.min(1,dt*(st==='float'?7:3.6));
 },
 pose:function(){st='dive';mx=24;br=13;d.x=W*.5;d.y=900;d.a=2.2;cam=d.y-H*.36;t=9;money=shown=1200;A._pose=1;items.forEach(function(q){if(q.y<560&&R()<.4)q.on=false});bag=[{k:'bok',l:1},{k:'sora',l:1},{k:'ge',l:1}];for(var i=0;i<9;i++)fx.p.push({x:d.x+20+R()*30,y:d.y-30-i*22,vx:0,vy:0,l:.1,m:1,s:3+R()*4,c:'#d8fbff',g:0,k:1,r:0});jelly[0].x=W*.8;jelly[0].y=d.y-90;items.push({k:'jin',x:66,y:d.y+70,on:true,p:1,s:0},{k:'mun',x:W-70,y:d.y+76,on:true,p:1,s:1})},
 draw:draw,top:null};
function cy(){return -cam}
function draw(g){
  var y0=cam,i,q,dep=U.cl((cam+H*.5)/FL,0,1),gr=g.createLinearGradient(0,0,0,H),c=function(y){var z=U.cl(y/FL,0,1);return z<.28?U.mix('#36c5c0','#0f7f9c',z/.28):z<.62?U.mix('#0f7f9c','#0b3f6e',(z-.28)/.34):U.mix('#0b3f6e','#0a1636',(z-.62)/.38)};
  gr.addColorStop(0,c(cam));gr.addColorStop(.5,c(cam+H*.5));gr.addColorStop(1,c(cam+H));g.fillStyle=gr;g.fillRect(-9,-9,W+18,H+18);
  /* 햇살 */
  if(cam<900){g.save();g.globalAlpha=U.cl(1-cam/900,0,1)*.2;var sg=g.createLinearGradient(0,-cam,0,-cam+880);sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;for(i=0;i<4;i++){var bx=40+i*105+Math.sin(sun*.35+i)*18;g.beginPath();g.moveTo(bx,-cam);g.lineTo(bx+34,-cam);g.lineTo(bx-60+i*6,-cam+900);g.lineTo(bx-170+i*6,-cam+900);g.fill()}g.restore()}
  g.save();g.translate(0,-cam);
  /* 멀리 있는 바위 */
  g.globalAlpha=.3;for(i=0;i<rocks.length;i++){q=rocks[i];if(q.y<y0-200||q.y>y0+H+200)continue;g.fillStyle=c(q.y+700);var fw=q.w*1.3+30;g.beginPath();if(!q.s){g.ellipse(W+10,q.y+90,fw,100,0,0,6.283)}else g.ellipse(-10,q.y+90,fw,100,0,0,6.283);g.fill()}g.globalAlpha=1;
  for(i=0;i<fish.length;i++){q=fish[i];if(q.y<y0-30||q.y>y0+H+30)continue;fishy(g,q)}
  for(i=0;i<rocks.length;i++){q=rocks[i];if(q.y<y0-190||q.y>y0+H+40)continue;rock(g,q,c)}
  for(i=0;i<weeds.length;i++){q=weeds[i];if(q.y<y0-20||q.y>y0+H+130)continue;weed(g,q)}
  /* 바닥 */
  if(y0+H>FL-60){g.fillStyle='#1c2a52';g.beginPath();g.moveTo(-10,FL+4);g.quadraticCurveTo(W*.3,FL-14,W*.6,FL+2);g.quadraticCurveTo(W*.85,FL+12,W+10,FL-4);g.lineTo(W+10,FL+300);g.lineTo(-10,FL+300);g.fill();g.fillStyle='#2b3c6b';g.fillRect(-10,FL+6,W+20,4)}
  for(i=0;i<items.length;i++){q=items[i];if(q.on&&q.y>y0-60&&q.y<y0+H+60)item(g,q.k,q.x,q.y,1,q.p,q)}
  for(i=0;i<lost.length;i++){q=lost[i];g.save();g.translate(q.x,q.y);g.rotate(q.a);item(g,q.k,0,0,.85,0);g.restore()}
  for(i=0;i<jelly.length;i++){q=jelly[i];if(q.y>y0-60&&q.y<y0+H+60)jel(g,q)}
  if(cam<60)sky(g);
  if(st!=='ready'||1)diver(g);
  g.restore();
  hud(g);
}
/* 하늘과 물낯 */
function sky(g){var top=cam-20,sk=g.createLinearGradient(0,-H*.42,0,0);sk.addColorStop(0,'#ffb27a');sk.addColorStop(1,'#ffe3ae');g.fillStyle=sk;g.fillRect(-9,top-40,W+18,-top+40);
  g.fillStyle='#fff6d8';g.beginPath();g.arc(W*.76,-H*.27,30,0,6.283);g.fill();
  g.fillStyle='#d98c78';g.beginPath();g.moveTo(-10,0);g.lineTo(-10,-58);g.quadraticCurveTo(60,-118,120,-60);g.quadraticCurveTo(160,-30,210,-24);g.lineTo(250,0);g.fill();g.fillStyle='#c06f6b';g.beginPath();g.moveTo(180,0);g.quadraticCurveTo(290,-66,W+10,-34);g.lineTo(W+10,0);g.fill();
  g.fillStyle='#8a4a55';g.fillRect(302,-68,9,34);g.fillStyle='#fff';g.fillRect(302,-68,9,8);g.fillStyle='#e8442e';g.fillRect(300,-73,13,6);
  g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(-10,3);for(var x=-10;x<=W+10;x+=13)g.lineTo(x,Math.sin(x*.045+sun*2.1)*3);g.lineTo(W+10,7);g.lineTo(-10,7);g.fill()}
function buoy(g,x,y){g.fillStyle='rgba(6,30,50,.25)';g.beginPath();g.ellipse(x,y+13,25,5,0,0,6.283);g.fill();g.fillStyle='#ff7a1a';g.beginPath();g.arc(x,y,20,0,6.283);g.fill();g.fillStyle='#e35a06';g.beginPath();g.arc(x,y,20,.5,2.6);g.fill();g.fillStyle='#ffb36b';g.beginPath();g.ellipse(x-7,y-9,6,4,-.6,0,6.283);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(x-19,y);g.lineTo(x+19,y);g.stroke()}
function rock(g,q,c){var s=q.s?-1:1,x=q.s?W+6:-6,w=q.w+14,h=q.h;g.save();g.translate(x,q.y);g.scale(s,1);
  g.fillStyle=U.mix('#33506e','#1a2347',U.cl(q.y/FL,0,1));g.beginPath();g.moveTo(0,2);g.quadraticCurveTo(w*.5,-7,w*.9,1);g.quadraticCurveTo(w*1.08,16,w*.82,30);g.quadraticCurveTo(w*.6,h*.7,0,h);g.fill();
  g.fillStyle=U.mix('#5a7f93','#33417a',U.cl(q.y/FL,0,1));g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(w*.5,-7,w*.9,1);g.quadraticCurveTo(w*.98,6,w*.95,11);g.quadraticCurveTo(w*.5,6,0,13);g.fill();
  g.fillStyle='rgba(255,255,255,.09)';g.beginPath();g.ellipse(w*.4,28,w*.16,5,.1,0,6.283);g.fill();g.restore()}
function weed(g,q){g.save();g.translate(q.x,q.y);g.strokeStyle=q.y>1500?'#3b4d8f':'#1f8a6a';g.lineCap='round';for(var i=0;i<3;i++){g.lineWidth=7-i*1.5;var sw=Math.sin(sun*1.2+q.p+i)*12;g.beginPath();g.moveTo(i*8-8,0);g.bezierCurveTo(i*8-8+sw*.3,-q.h*.35,i*8-8-sw*.6,-q.h*.7,i*8-8+sw,-q.h*(1-i*.17));g.stroke()}g.restore()}
function fishy(g,q){g.save();g.translate(q.x,q.y);g.scale(q.v<0?-q.s:q.s,q.s);g.globalAlpha=.75;g.fillStyle=['#ffd76a','#f58b7c','#bfe8f2'][q.c];g.beginPath();g.ellipse(0,0,13,6.5,0,0,6.283);g.fill();g.beginPath();g.moveTo(-10,0);g.lineTo(-20,-6);g.lineTo(-20,6);g.fill();g.fillStyle='#13243c';g.beginPath();g.arc(7,-1.5,1.6,0,6.283);g.fill();g.restore();g.globalAlpha=1}
function jel(g,q){g.save();g.translate(q.x,q.y+Math.sin(q.p)*7);var r=q.r,s=1+Math.sin(q.p*1.7)*.09;g.strokeStyle='rgba(255,166,222,.75)';g.lineWidth=2.4;g.lineCap='round';for(var i=-2;i<=2;i++){g.beginPath();g.moveTo(i*r*.36,r*.2);g.quadraticCurveTo(i*r*.36+Math.sin(q.p*2+i)*8,r*.9,i*r*.3+Math.sin(q.p*2+i+1)*10,r*1.75);g.stroke()}
  g.fillStyle='rgba(255,122,200,.9)';g.beginPath();g.moveTo(-r*s,r*.3);g.bezierCurveTo(-r*s,-r*1.05,r*s,-r*1.05,r*s,r*.3);g.quadraticCurveTo(r*.66,r*.05,r*.33,r*.32);g.quadraticCurveTo(0,r*.05,-r*.33,r*.32);g.quadraticCurveTo(-r*.66,r*.05,-r*s,r*.3);g.fill();g.fillStyle='rgba(255,226,245,.85)';g.beginPath();g.ellipse(-r*.35,-r*.3,r*.24,r*.14,-.6,0,6.283);g.fill();g.restore()}
/* 잡는 것들 */
function item(g,k,x,y,s,p,q){g.save();g.translate(x,y);g.scale(s,s);
  if(q){g.globalAlpha=.16+.1*Math.sin(p*3);g.fillStyle='#fff6c0';g.beginPath();g.arc(0,0,KIND[k].r*1.75,0,6.283);g.fill();g.globalAlpha=1}
  if(k==='sora'){g.fillStyle='#e8b98a';g.beginPath();g.moveTo(-13,9);g.quadraticCurveTo(-15,-3,-3,-15);g.quadraticCurveTo(3,-8,12,-4);g.quadraticCurveTo(17,8,6,12);g.quadraticCurveTo(-5,14,-13,9);g.fill();g.strokeStyle='#a8683d';g.lineWidth=2;g.beginPath();g.moveTo(-9,3);g.quadraticCurveTo(0,-6,9,-2);g.moveTo(-6,-4);g.quadraticCurveTo(-1,-9,4,-7);g.stroke();g.fillStyle='#7d4326';g.beginPath();g.ellipse(6,5,6,4.5,-.4,0,6.283);g.fill()}
  else if(k==='ge'){g.strokeStyle='#3a1f58';g.lineWidth=2.4;g.lineCap='round';for(var i=0;i<14;i++){var a=i*.449;g.beginPath();g.moveTo(Math.cos(a)*7,Math.sin(a)*7);g.lineTo(Math.cos(a)*16,Math.sin(a)*16);g.stroke()}g.fillStyle='#5b3285';g.beginPath();g.arc(0,0,10,0,6.283);g.fill();g.fillStyle='#9a6fd0';g.beginPath();g.arc(-3,-3,3.4,0,6.283);g.fill()}
  else if(k==='bok'){g.fillStyle='#4c3a33';g.beginPath();g.ellipse(0,0,18,12,-.2,0,6.283);g.fill();g.fillStyle='#8fe0c9';g.beginPath();g.ellipse(0,-1,14.5,8.6,-.2,0,6.283);g.fill();g.fillStyle='#f6c7d6';g.beginPath();g.ellipse(-2,-1,9,5,-.2,0,6.283);g.fill();g.fillStyle='#fff8dd';g.beginPath();g.ellipse(1,0,5.5,3.6,-.2,0,6.283);g.fill();g.fillStyle='#4c3a33';for(i=0;i<4;i++){g.beginPath();g.arc(-9+i*5,7-i*1.2,1.3,0,6.283);g.fill()}}
  else if(k==='mun'){var w=Math.sin(p*2)*2;g.strokeStyle='#d6452f';g.lineCap='round';g.lineWidth=5.5;for(i=-2;i<=2;i++){g.beginPath();g.moveTo(i*5,5);g.quadraticCurveTo(i*9+w,15,i*10+(i<0?-5:5),14+w);g.stroke()}g.fillStyle='#f0573d';g.beginPath();g.ellipse(0,-5,14,15,0,0,6.283);g.fill();g.fillStyle='#ff9a80';g.beginPath();g.ellipse(-5,-12,4,3,-.5,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-5,0,3.6,0,6.283);g.arc(5,0,3.6,0,6.283);g.fill();g.fillStyle='#2a0f12';g.fillRect(-6.6,-1,3.4,2);g.fillRect(3.4,-1,3.4,2)}
  else if(k==='jin'){var op=q?U.cl(Math.sin(p*1.5)*1.6+.5,0,1):1;g.fillStyle='#6f7fa8';g.beginPath();g.moveTo(-21,3);g.quadraticCurveTo(0,22,21,3);g.closePath();g.fill();if(op>.05){g.fillStyle='#f3d3e2';g.beginPath();g.ellipse(0,3,18,6,0,0,6.283);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,6.5*op,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(0,0,12*op,0,6.283);g.fill()}g.save();g.translate(0,3);g.rotate(-op*.12);g.scale(1,1-op*.05);g.translate(0,-op*8);g.fillStyle='#93a3cc';g.beginPath();g.moveTo(-21,0);g.quadraticCurveTo(0,-26,21,0);g.quadraticCurveTo(0,-7,-21,0);g.fill();g.restore()}
  else if(k==='hang'){g.fillStyle='#4d8d86';g.beginPath();g.moveTo(-11,-24);g.lineTo(11,-24);g.lineTo(9,-17);g.quadraticCurveTo(27,-8,20,10);g.quadraticCurveTo(15,24,9,26);g.lineTo(-9,26);g.quadraticCurveTo(-15,24,-20,10);g.quadraticCurveTo(-27,-8,-9,-17);g.fill();g.fillStyle='#82c4b5';g.beginPath();g.moveTo(-8,-17);g.quadraticCurveTo(-23,-6,-16,10);g.quadraticCurveTo(-13,-6,-4,-15);g.fill();g.strokeStyle='#d9f2e6';g.lineWidth=2;g.beginPath();g.moveTo(-17,2);g.quadraticCurveTo(-8,-6,0,2);g.quadraticCurveTo(8,10,18,2);g.stroke();g.fillStyle='#2f625e';g.fillRect(-12,-26,24,4)}
  g.restore()}
/* 물질하는 사람 */
function diver(g){var w=bag.length,i;g.save();
  if(cam<200&&st!=='ready'||cam<200)buoy(g,W/2+(st==='dive'||st==='float'?0:46),-2+Math.sin(sun*2)*2);
  var onTop=st==='sell'||st==='shop'||st==='ready'||st==='end';
  if(onTop){g.translate(W/2-10,2+Math.sin(sun*2)*2);g.fillStyle='#16202e';g.beginPath();g.moveTo(-20,6);g.quadraticCurveTo(-14,-16,0,-16);g.quadraticCurveTo(14,-16,20,6);g.fill();g.fillStyle='#f0b58c';g.beginPath();g.arc(0,-24,13,0,6.283);g.fill();g.fillStyle='#16202e';g.beginPath();g.arc(0,-26,14.5,2.75,6.67);g.quadraticCurveTo(0,-30,-13,-21);g.fill();g.fillStyle='#8fe3ef';P.rr(g,-10,-33,20,9,4);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=2;g.stroke();g.strokeStyle='#7a3b2c';g.lineWidth=2;g.beginPath();if(st==='sell'&&!got){g.arc(0,-13,4,3.6,5.8)}else g.arc(0,-19,4,.4,2.7);g.stroke();g.restore();return}
  g.translate(d.x,d.y);g.rotate(d.a);if(Math.cos(d.a)<0)g.scale(1,-1);var k=Math.sin(d.k)*.5;
  /* 망사리 */
  if(w){g.save();g.translate(-30-w*1.2,14);var rr=9+Math.min(20,Math.sqrt(w)*7);g.strokeStyle='rgba(255,240,190,.85)';g.lineWidth=1.6;g.beginPath();g.moveTo(rr*.6+10,-12);g.lineTo(0,-rr*.6);g.stroke();var a=bag.slice(-7);for(i=0;i<a.length;i++){var an=i*2.4,r=Math.min(rr*.55,Math.sqrt(i)*7);item(g,a[i].k,Math.cos(an)*r,Math.sin(an)*r,.55*a[i].l,1)}g.beginPath();g.arc(0,0,rr,0,6.283);g.stroke();g.lineWidth=1;g.beginPath();for(i=-2;i<=2;i++){g.moveTo(i*rr*.4,-rr*.9);g.lineTo(i*rr*.4+rr*.3,rr*.9);g.moveTo(i*rr*.4,-rr*.9);g.lineTo(i*rr*.4-rr*.3,rr*.9)}g.save();g.beginPath();g.arc(0,0,rr,0,6.283);g.clip();for(i=-3;i<=3;i++){g.moveTo(i*rr*.45-rr,-rr);g.lineTo(i*rr*.45+rr,rr);g.moveTo(i*rr*.45+rr,-rr);g.lineTo(i*rr*.45-rr,rr)}g.stroke();g.restore();g.restore()}
  g.lineCap='round';g.strokeStyle='#0e1622';g.lineWidth=8;g.beginPath();g.moveTo(-12,-3);g.lineTo(-25,-6+k*9);g.moveTo(-12,3);g.lineTo(-25,6-k*9);g.stroke();
  g.fillStyle='#ffd23f';var fl=own.fin?1.45:1;g.save();g.translate(-25,-6+k*9);g.rotate(k*.6);g.beginPath();g.moveTo(3,-4);g.lineTo(-15*fl,-7);g.lineTo(-13*fl,5);g.lineTo(3,4);g.fill();g.restore();g.save();g.translate(-25,6-k*9);g.rotate(-k*.6);g.beginPath();g.moveTo(3,-4);g.lineTo(-15*fl,-5);g.lineTo(-13*fl,7);g.lineTo(3,4);g.fill();g.restore();
  g.fillStyle='#16202e';g.beginPath();g.ellipse(-1,0,17,9,0,0,6.283);g.fill();g.fillStyle='#ff7a1a';g.beginPath();g.ellipse(1,0,8,9.2,0,0,6.283);g.fill();g.fillStyle='#ffb36b';g.beginPath();g.ellipse(1,-4,5,2.4,0,0,6.283);g.fill();
  g.strokeStyle='#16202e';g.lineWidth=6;g.beginPath();g.moveTo(8,4);g.lineTo(21,9+k*3);g.stroke();g.fillStyle='#f0b58c';g.beginPath();g.arc(23,9.5+k*3,3.5,0,6.283);g.fill();
  g.fillStyle='#16202e';g.beginPath();g.arc(18,-2,9.5,0,6.283);g.fill();g.fillStyle='#f0b58c';g.beginPath();g.arc(21,-1,7,-1.3,1.6);g.fill();g.fillStyle='#8fe3ef';g.beginPath();g.ellipse(24,-4,4,5,.2,0,6.283);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=1.8;g.stroke();
  g.restore();
  if(st==='dive'&&br<mx*.4){g.strokeStyle=br<mx*.2?'#ff5a4d':'#ffd23f';g.lineWidth=5;g.lineCap='round';g.beginPath();g.arc(d.x,d.y,40,-1.57,-1.57+6.283*Math.max(0,br/mx));g.stroke()}
}
function hud(g){
  if(A._pose)return;var i;
  if(st==='dive'&&br<mx*.34){var z=1-br/(mx*.34),v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.72);v.addColorStop(0,'rgba(20,0,20,0)');v.addColorStop(1,'rgba(150,10,30,'+(.25+z*.4+blink*.2)+')');g.fillStyle=v;g.fillRect(-9,-9,W+18,H+18)}
  /* 숨 */
  if(st==='dive'||st==='float'){var bw=W-250,x=72,y=22;g.fillStyle='rgba(5,20,40,.45)';P.rr(g,x-4,y-4,bw+8,24,12);g.fill();var f=Math.max(0,br/mx);g.fillStyle=f<.2?'#ff5a4d':f<.4?'#ffd23f':'#9ff3ef';P.rr(g,x,y,Math.max(16,bw*f),16,8);g.fill();if(f>.26)P.txt(g,'숨',x+10,y+8.5,14,'#0b2c44');P.txt(g,(d.y/100).toFixed(0)+'m',x,y+36,16,'#fff','left','rgba(5,20,40,.55)')}
  P.txt(g,U.won(shown),W-70,32,27,'#fff','right','rgba(5,20,40,.55)');
  for(i=0;i<3;i++){g.fillStyle=i<dive-(st==='dive'||st==='float'?0:st==='sell'?0:0)?'#ffd23f':'rgba(255,255,255,.4)';g.beginPath();g.arc(20+i*15,30,i===dive-1?6.5:4.5,0,6.283);g.fill()}
  if(st==='dive'&&bag.length){var b=btn();g.fillStyle='rgba(5,20,40,.5)';g.beginPath();g.arc(b.x,b.y,b.r,0,6.283);g.fill();P.txt(g,U.won(value()),b.x,b.y-7,16,'#ffe27a','center');P.txt(g,'하나 버리기',b.x,b.y+11,10.5,'#fff','center',null,1)}
  if(st==='ready'){var yy=H*.42+70+Math.abs(Math.sin(sun*2.4))*12;P.txt(g,'누르고 있으면',W/2,H*.42+170,27,'#fff','center','#0b5a72');P.txt(g,'그쪽으로 헤엄쳐요',W/2,H*.42+204,27,'#fff','center','#0b5a72');P.hand(g,W/2+4,yy,1,Math.sin(sun*2.4)>0)}
  if(st==='dive'&&hint&&dive===1){if(d.y>150&&br<d.y/spd()*1.3+2.6){P.txt(g,'숨이 다하기 전에 위로!',W/2,H-104,24,'#fff','center','#7a1030');var ar=Math.sin(sun*8)*6;g.fillStyle='#ffd23f';g.beginPath();g.moveTo(W/2,H-160+ar);g.lineTo(W/2+18,H-136+ar);g.lineTo(W/2-18,H-136+ar);g.fill()}else if(bag.length===0&&d.y<500&&br>mx*.7)P.txt(g,'깊을수록 비싸요',W/2,H-104,22,'#fff','center','rgba(5,30,50,.7)')}
  if(msg)P.txt(g,msg.s,W/2,H*.36,30,'#fff','center','#7a1030');
  if(st==='sell'&&!pops.length&&got)P.txt(g,'이번에 '+U.won(got),W/2,H*.2,30,'#fff','center','#8a3b1c');
  if(st==='shop'){var h=92,y1=H-3*h-88+(1-U.out(cards))*200;if(canBuy()){g.fillStyle='rgba(6,24,46,.55)';g.fillRect(-9,y1-54,W+18,H)}var any=canBuy();if(!any)y1=H-84;P.txt(g,(dive===3?'마지막 물질':'두 번 남았다')+(any?'. 살까?':''),W/2,y1-26,24,'#fff','center');
    if(any)GEAR.forEach(function(G,i){var yy=y1+i*h,can=money>=G.p&&!own[G.id];g.globalAlpha=own[G.id]?.35:can?1:.55;g.fillStyle=can?'#fff':'#c9d6dd';P.rr(g,18,yy,W-36,h-12,18);g.fill();icon(g,G.id,62,yy+40);P.txt(g,G.n,104,yy+29,22,'#16202e');P.txt(g,own[G.id]?'있어요':G.d,104,yy+54,15,'#4a5a68','left',null,1);g.fillStyle=can?'#ff7a1a':'#8695a0';P.rr(g,W-118,yy+21,84,38,19);g.fill();P.txt(g,U.won(G.p),W-76,yy+41,19,'#fff','center');g.globalAlpha=1});
    g.fillStyle='#0f7f9c';P.rr(g,18,H-84+(1-U.out(cards))*200,W-36,58,20);g.fill();P.txt(g,any?'안 사고 바로 들어가기':'다시 들어가기',W/2,H-54+(1-U.out(cards))*200,22,'#fff','center')}
}
function icon(g,k,x,y){g.save();g.translate(x,y);if(k==='lung'){g.strokeStyle='#19a7b8';g.lineWidth=4;[[0,2,16],[15,-13,6],[-14,-15,4]].forEach(function(b){g.beginPath();g.arc(b[0],b[1],b[2],0,6.283);g.stroke()});g.fillStyle='#bff0f2';g.beginPath();g.arc(-5,-3,4,0,6.283);g.fill()}else if(k==='fin'){g.fillStyle='#ffb400';g.beginPath();g.moveTo(-8,-20);g.lineTo(8,-20);g.lineTo(20,20);g.lineTo(-18,20);g.fill();g.strokeStyle='#c97f00';g.lineWidth=2.5;g.beginPath();g.moveTo(-3,-12);g.lineTo(-10,18);g.moveTo(3,-12);g.lineTo(10,18);g.stroke();g.fillStyle='#16202e';P.rr(g,-10,-24,20,9,4);g.fill()}else{g.strokeStyle='#d8772a';g.lineWidth=3;g.beginPath();g.arc(0,4,18,0,6.283);g.stroke();g.lineWidth=1.6;g.save();g.beginPath();g.arc(0,4,18,0,6.283);g.clip();g.beginPath();for(var i=-3;i<4;i++){g.moveTo(i*10-18,-14);g.lineTo(i*10+18,22);g.moveTo(i*10+18,-14);g.lineTo(i*10-18,22)}g.stroke();g.restore();g.fillStyle='#ff7a1a';g.beginPath();g.arc(0,-18,8,0,6.283);g.fill()}g.restore()}
A.size=function(h){H=h};A.dbg=function(){return{st:st,d:d,br:br,mx:mx,items:items,bag:bag,money:money,jelly:jelly,own:own,dive:dive,cam:cam,spd:spd(),t:t,value:value(),log:log}};
return A}
return{name:'숨 한 번',sub:'깊이 갈까, 올라갈까',col:'#0f7f9c',edge:'#07233a',unit:'원',make:make};
})());
