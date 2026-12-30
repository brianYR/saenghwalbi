/* student/build.py가 student/games/에서 묶음 */
/* 1분 장사: 게임들이 함께 쓰는 틀 (화면, 손가락, 소리, 알갱이, 기록). 게임은 PLAY.add로 더함 */
(function(){
'use strict';
var P=window.PLAY={games:{},order:[],speed:1};
P.add=function(id,g){g.id=id;P.games[id]=g;P.order.push(id)};
/* ── 셈 ── */
var U=P.U={
  cl:function(v,a,b){return v<a?a:v>b?b:v},lerp:function(a,b,t){return a+(b-a)*t},
  won:function(n){return Math.round(n).toLocaleString('ko-KR')},
  out:function(t){return 1-Math.pow(1-t,3)},back:function(t){var c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  rng:function(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
  mix:function(a,b,t){var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),r=function(s){return Math.round(U.lerp(x>>s&255,y>>s&255,t))};return'rgb('+r(16)+','+r(8)+','+r(0)+')'}
};
/* ── 소리: 모두 그때그때 만들어 냄 ── */
var ac=null,mute=false,FONT='"Black Han Sans","Apple SD Gothic Neo","Malgun Gothic",sans-serif',BODY='"IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
P.FONT=FONT;P.BODY=BODY;
function tone(f,d,type,v,to,when){if(!ac||mute)return;var t=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||.12,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v,f,q){if(!ac||mute)return;var n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0),i;for(i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);var s=ac.createBufferSource(),g=ac.createGain(),l=ac.createBiquadFilter();s.buffer=b;l.type='bandpass';l.frequency.value=f||1200;l.Q.value=q||.7;g.gain.value=v||.1;s.connect(l);l.connect(g);g.connect(ac.destination);s.start()}
function horn2(){tone(392,.2,'square',.05,0,.12);tone(494,.2,'square',.05,0,.12)}
var S={
  tap:function(){tone(420,.05,'triangle',.08)},tick:function(){tone(900,.025,'square',.025)},
  coin:function(k){var f=700*Math.pow(1.0595,Math.min(k||0,16));tone(f,.07,'square',.05);tone(f*1.5,.16,'square',.05,0,.06)},
  good:function(k){var f=523*Math.pow(1.0595,Math.min(k||0,14));tone(f,.1,'triangle',.13);tone(f*1.26,.12,'triangle',.11,0,.05)},
  perfect:function(k){var f=523*Math.pow(1.0595,Math.min(k||0,14));tone(f,.1,'triangle',.14);tone(f*1.26,.1,'triangle',.12,0,.05);tone(f*1.5,.12,'triangle',.12,0,.1);tone(f*2,.22,'triangle',.12,0,.15)},
  bad:function(){tone(190,.22,'sawtooth',.09,80)},splash:function(){noise(.45,.22,700,.5)},pick:function(k){tone(330*Math.pow(1.0595,(k||0)*2),.09,'sine',.16,660)},
  bubble:function(){tone(300+Math.random()*200,.08,'sine',.05,900)},heart:function(){tone(70,.12,'sine',.3,45);tone(60,.14,'sine',.24,40,.16)},
  sizz:function(){noise(.25,.06,4200,.8)},buy:function(){tone(262,.08,'square',.06);tone(392,.08,'square',.06,0,.07);tone(523,.18,'square',.07,0,.14)},
  chime:function(){[659,523,587,392].forEach(function(f,i){tone(f,.5,'sine',.12,0,i*.17);tone(f*2,.3,'sine',.03,0,i*.17)})},roll:function(){noise(.4,.035,260,.6)},
  tock:function(k){if(k<0)tone(760,.025,'square',.022);else tone(620*Math.pow(1.0595,k),.04,'square',.035)},
  ring:function(){tone(2093,.12,'sine',.1);tone(2093,.16,'sine',.09,0,.11)},horn:function(){tone(392,.24,'square',.07);tone(494,.24,'square',.06)},crash:function(){noise(.3,.3,300,.6);tone(120,.28,'sawtooth',.14,50);horn2()},
  bell:function(){tone(1318,.5,'sine',.14);tone(1976,.6,'sine',.07,0,.02)},gavel:function(){noise(.07,.35,500,1);tone(140,.1,'triangle',.25,70)},
  win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,.22,'triangle',.13,0,i*.09)})},end:function(){tone(523,.16,'triangle',.12);tone(392,.3,'triangle',.12,0,.14)}
};
P.snd=function(n,k){try{if(S[n])S[n](k)}catch(e){}};
P.unlock=function(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}};
P.muted=function(v){if(v!==undefined){mute=!!v;P.save('mute',mute?1:0)}return mute};
function buzz(ms){try{if(!mute&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
/* ── 이 게임들만의 기록(가장 많이 번 돈). 용돈 기록과 이어지지 않음 ── */
P.KEY='ydn-play-v1';
function all(){try{return JSON.parse(localStorage.getItem(P.KEY)||'{}')||{}}catch(e){return{}}}
P.load=function(k){return all()[k]};P.save=function(k,v){try{var a=all();a[k]=v;localStorage.setItem(P.KEY,JSON.stringify(a))}catch(e){}};
mute=!!P.load('mute');
var calm=false;try{calm=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
/* ── 알갱이와 떠오르는 글자 ── */
function Fx(){this.p=[];this.t=[];this.sh=0;this.fl=0}
Fx.prototype={
  burst:function(x,y,n,c,o){o=o||{};if(calm)n=Math.ceil(n/3);for(var i=0;i<n;i++){var a=(o.a==null?Math.random()*6.283:o.a+(Math.random()-.5)*(o.w||1)),v=(o.v||160)*(.4+Math.random()*.8);this.p.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:(o.m||.6)*(.6+Math.random()*.7),s:(o.s||5)*(.6+Math.random()*.8),c:Array.isArray(c)?c[i%c.length]:c,g:o.g==null?420:o.g,k:o.k||0,r:Math.random()*6})}if(this.p.length>420)this.p.splice(0,this.p.length-420)},
  text:function(x,y,s,c,z,m){this.t.push({x:x,y:y,s:s,c:c||'#fff',z:z||22,l:0,m:m||.9});if(this.t.length>24)this.t.shift()},
  shake:function(v){if(!calm)this.sh=Math.max(this.sh,v)},flash:function(v){this.fl=calm?0:v},
  step:function(dt){var i,p;for(i=this.p.length;i--;){p=this.p[i];p.l+=dt;if(p.l>=p.m){this.p.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}for(i=this.t.length;i--;){p=this.t[i];p.l+=dt;if(p.l>=p.m)this.t.splice(i,1)}this.sh=Math.max(0,this.sh-dt*26);this.fl=Math.max(0,this.fl-dt*3)},
  draw:function(g){var i,p,a;for(i=0;i<this.p.length;i++){p=this.p[i];a=1-p.l/p.m;g.globalAlpha=Math.min(1,a*1.6);g.fillStyle=p.c;if(p.k===1){g.lineWidth=1.6;g.strokeStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s,0,6.283);g.stroke()}else if(p.k===2){g.save();g.translate(p.x,p.y);g.rotate(p.r+p.l*9);g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}else{g.beginPath();g.arc(p.x,p.y,p.s*(.4+a*.6),0,6.283);g.fill()}}
    g.globalAlpha=1;for(i=0;i<this.t.length;i++){p=this.t[i];a=p.l/p.m;var k=a<.18?U.back(a/.18):1;g.globalAlpha=a>.7?(1-a)/.3:1;P.txt(g,p.s,p.x,p.y-26*U.out(a),p.z*k,p.c,'center','#1a1420')}g.globalAlpha=1}
};
P.txt=function(g,s,x,y,z,c,al,ol,f){g.font=(f?'600 ':'')+z+'px '+(f?BODY:FONT);g.textAlign=al||'left';g.textBaseline='middle';if(ol){g.lineJoin='round';g.lineWidth=Math.max(3,z*.2);g.strokeStyle=ol;g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)};
P.rr=function(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
P.hand=function(g,x,y,s,down){g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.25);if(down){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;g.beginPath();g.arc(0,-2,17,0,6.283);g.stroke()}g.fillStyle='#fff';g.strokeStyle='#1a1420';g.lineWidth=2.6;g.lineJoin='round';g.beginPath();g.moveTo(-6,0);g.quadraticCurveTo(0,-9,6,0);g.lineTo(6,20);g.quadraticCurveTo(24,20,24,32);g.quadraticCurveTo(24,50,10,54);g.lineTo(-6,54);g.quadraticCurveTo(-18,44,-20,32);g.quadraticCurveTo(-16,26,-6,32);g.closePath();g.fill();g.stroke();g.restore()};
P.Fx=Fx;
/* ── 한 판 ── */
P.play=function(id,host,o){
  o=o||{};var G=P.games[id],cv=document.createElement('canvas'),g=cv.getContext('2d'),W=390,H=700,sc=1,ox=0,raf=0,last=0,dead=false,done=false,fx,A,env;
  cv.className='pl-cv';cv.setAttribute('role','img');cv.setAttribute('aria-label',G.name+' 게임 화면');cv.tabIndex=0;host.appendChild(cv);
  function size(){var r=host.getBoundingClientRect(),d=Math.min(3,window.devicePixelRatio||1),w=Math.max(200,r.width),h=Math.max(300,r.height);sc=Math.min(w/390,h/540);W=390;H=Math.min(900,h/sc);cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';ox=(w-W*sc)/2;cv._d=d;if(env){env.H=H;if(A&&A.size)A.size(H)}}
  function begin(){fx=new Fx();done=false;env={W:W,H:H,fx:fx,rnd:o.seed!=null?U.rng(o.seed):Math.random,snd:P.snd,buzz:buzz,first:!P.load(id+'.n'),mode:o.mode||'',best:P.load(id+(o.mode||''))||0};A=G.make(env);last=0}
  function finish(){done=true;var k=id+(o.mode||''),best=P.load(k)||0,sc0=Math.round(A.score),nw=!A.noRec&&sc0>best;if(nw)P.save(k,sc0);P.save(id+'.n',(P.load(id+'.n')||0)+1);P.snd(nw?'win':'end');if(o.onEnd)o.onEnd({score:sc0,best:Math.max(best,sc0),rec:nw&&best>0,first:best===0,out:A.out||null,noRec:!!A.noRec})}
  function frame(t){if(dead)return;raf=requestAnimationFrame(frame);var dt=last?Math.min(.05,(t-last)/1000):0;last=t;tick(dt*P.speed)}
  function tick(dt){if(!done){A.step(dt);if(A.over){finish()}}else if(A.after)A.after(dt);fx.step(dt);paint()}
  function paint(){var d=cv._d;g.setTransform(1,0,0,1,0,0);g.fillStyle=G.edge||'#111';g.fillRect(0,0,cv.width,cv.height);var sx=fx.sh?(Math.random()-.5)*fx.sh:0,sy=fx.sh?(Math.random()-.5)*fx.sh:0;g.setTransform(sc*d,0,0,sc*d,(ox+sx)*d,sy*d);g.save();g.beginPath();g.rect(-3,-3,W+6,H+6);g.clip();A.draw(g);fx.draw(g);if(A.top)A.top(g);if(fx.fl){g.globalAlpha=Math.min(.5,fx.fl);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}g.restore()}
  function xy(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left-ox)/sc,(e.clientY-r.top)/sc]}
  function dn(e){e.preventDefault();P.unlock();if(done)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}var p=xy(e);if(A.down)A.down(p[0],p[1],e.pointerId)}
  function mv(e){if(done||!A.move)return;var p=xy(e);A.move(p[0],p[1],e.pointerId)}
  function upp(e){if(done||!A.up)return;var p=xy(e);A.up(p[0],p[1],e.pointerId)}
  function kd(e){if(dead||e.metaKey||e.ctrlKey||e.altKey)return;var k=e.key;if(!done&&A.key&&/^(Arrow|[1-9 ]$|Enter)/.test(k)&&!(e.target&&/^(BUTTON|A|INPUT)$/.test(e.target.tagName))){e.preventDefault();P.unlock();if(!e.repeat)A.key(k,true)}}
  function ku(e){if(!done&&A.key)A.key(e.key,false)}
  function vis(){last=0;if(document.hidden&&!done&&A.up)A.up(0,0,-1)}
  cv.addEventListener('pointerdown',dn);cv.addEventListener('pointermove',mv);cv.addEventListener('pointerup',upp);cv.addEventListener('pointercancel',upp);cv.addEventListener('contextmenu',function(e){e.preventDefault()});
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('resize',size);document.addEventListener('visibilitychange',vis);
  size();begin();raf=requestAnimationFrame(frame);cv.focus({preventScroll:true});
  return{again:function(){begin();cv.focus({preventScroll:true})},end:function(){dead=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('resize',size);document.removeEventListener('visibilitychange',vis);cv.remove()},game:function(){return A},env:function(){return env},tick:tick,cv:cv};
};
/* 포스터: 게임 그림을 그대로 한 장면 그림 */
P.poster=function(id,cv){var G=P.games[id],d=Math.min(2,window.devicePixelRatio||1),r=cv.getBoundingClientRect(),w=r.width||170,h=r.height||220,g=cv.getContext('2d');cv.width=w*d;cv.height=h*d;var s=w/390,H=h/s,fx=new Fx(),e={W:390,H:H,fx:fx,rnd:U.rng(7),snd:function(){},buzz:function(){},first:false,mode:'',best:0,poster:true};var A=G.make(e);if(A.pose)A.pose();g.setTransform(s*d,0,0,s*d,0,0);A.draw(g);fx.draw(g)};
})();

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

/* 어린이 앱에서 게임 열기: 고르는 화면 → 한 판 → 결과. 용돈 기록은 읽지도 쓰지도 않음. 최고 기록과 소리 설정만 o.key 이름으로 따로 둠
   YDNGAME(칸, {key, exit}) → {end, back}. back()은 한 판 하던 중이면 고르는 화면으로 돌아가고 true
   게임을 더할 때는 games/에 파일을 넣고 build.py의 GAME에 적은 뒤 LIST와 PIC에 한 줄씩 */
window.YDNGAME=function(box,o){
  'use strict';
  var P=window.PLAY,U=P.U,LIST=['dive','bid','ride','duo'],id='',mode='',cur=null,dead=false,ready=null;P.KEY=o.key;P.muted(!!P.load('mute'));
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
  /* 끝난 뒤: 글 대신 그림 한 장 */
  var PIC={
    dive:function(x){var m=Math.max.apply(null,x.log.concat([1]));return '<svg viewBox="0 0 300 92" role="img" aria-label="물질마다 번 돈">'+x.log.map(function(v,i){return '<rect x="'+(20+i*94)+'" y="'+(70-v/m*52)+'" width="72" height="'+Math.max(3,v/m*52)+'" rx="8" fill="'+(v===m?'#ff7a1a':'#0f7f9c')+'"/><text x="'+(56+i*94)+'" y="'+(62-v/m*52)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1420">'+(v?U.won(v):'놓침')+'</text><text x="'+(56+i*94)+'" y="87" text-anchor="middle" font-size="13" font-weight="600" fill="#5b5165">'+(i+1)+'번째</text>'}).join('')+'</svg><p>가장 깊이 간 곳 '+Math.round(x.dep/100)+'m</p>'},
    bid:function(x){var G=x.got,H=G.length>6?21:27,k=170/14000,N=P.games.bid.NM;if(!G.length)return '<p>하나도 못 샀다</p>';
      return '<svg viewBox="0 0 300 '+(G.length*H+4)+'" role="img" aria-label="산 꽃마다 낸 값과 판 값">'+G.map(function(q,i){var y=i*H;return '<text x="0" y="'+(y+17)+'" font-size="14" font-weight="700" fill="#1a1420">'+esc(N[q.k])+'</text><rect x="62" y="'+(y+3)+'" width="'+q.v*k+'" height="'+(H-7)+'" rx="5" fill="#ffd23f"/><rect x="62" y="'+(y+3)+'" width="'+Math.min(q.p,q.v)*k+'" height="'+(H-7)+'" rx="5" fill="#3a2b86"/><text x="'+(68+q.v*k)+'" y="'+(y+17)+'" font-size="13" font-weight="700" fill="#1a1420">'+(q.w?'시듦 ':'')+(q.v>=q.p?'+':'-')+U.won(Math.abs(q.v-q.p))+'</text>'}).join('')+'</svg><p>'+(x.bon?'꽃다발 +'+U.won(x.bon)+', ':'')+(x.a>0?'노란 만큼 남김':'팔 값보다 비싸게 삼')+'</p>'},
    ride:function(x){var w=300,h=96,m=Math.max.apply(null,x.hist.map(function(p){return p[1]}).concat([1])),n=x.n;function X(t){return 6+t/60*(w-12)}function Y(v){return h-8-v/m*(h-26)}
      return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="시간에 따라 내 돈이 바뀐 모양"><rect x="'+X(34)+'" y="2" width="'+(X(46)-X(34))+'" height="'+(h-10)+'" fill="#dfeaff"/><text x="'+X(40)+'" y="15" text-anchor="middle" font-size="12" font-weight="700" fill="#3f69d8">비</text><polyline points="'+x.hist.map(function(p){return X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)}).join(' ')+'" fill="none" stroke="#5a3fa0" stroke-width="4" stroke-linejoin="round"/>'+x.buys.map(function(b){return '<circle cx="'+X(b[0]).toFixed(1)+'" cy="'+Y(b[1]).toFixed(1)+'" r="6" fill="#ffd23f" stroke="#1a1420" stroke-width="2.5"/>'}).join('')+'</svg><p>배달 '+n.d+'번, 한 번에 '+n.max+'개까지'+(n.cold?', 식음 '+n.cold:'')+(n.hit?', 쿵 '+n.hit:'')+'</p>'+(x.buys.length?'<p class="gb">노란 점은 장비를 산 때</p>':'')}
  };
  box.innerHTML='<div class="gst"><button type="button" class="gex" aria-label="그만하기" hidden>✕</button><div class="grs" hidden></div></div><div class="gmn"><div class="ght"><b>게임</b><button type="button" class="gsn" data-g="snd"></button><button type="button" class="gcl" data-g="exit" aria-label="게임 닫기">✕</button></div><div class="ggr">'+
    LIST.map(function(k){var g=P.games[k],n=k==='duo'?'둘이 겨루기':g.name,s=k==='duo'?'한 화면에 마주 앉아서':g.sub;return '<button type="button" class="gcd" data-p="'+k+'" style="--c:'+(g?g.col:'#1a1420')+'"><canvas aria-hidden="true"></canvas><i></i><span><b>'+esc(n)+'</b><small>'+esc(s)+'</small></span></button>'}).join('')+'</div><p class="gnt">게임 돈은 내 용돈과 따로예요</p></div>';
  var st=box.querySelector('.gst'),rs=box.querySelector('.grs'),mn=box.querySelector('.gmn'),ex=box.querySelector('.gex');
  function snd(){return P.muted()?'🔇 소리 꺼짐':'🔊 소리 켜짐'}
  /* 둘이 겨루기 그림: 마주 보는 두 단추 */
  function vs(c){var r=c.getBoundingClientRect(),w=r.width||170,h=r.height||220,d=Math.min(2,window.devicePixelRatio||1),g=c.getContext('2d'),R=w*.18;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);g.fillStyle='#e8442e';g.fillRect(0,0,w,h*.33);g.fillStyle='#3a2b86';g.fillRect(0,h*.33,w,h*.67);
    [[h*.33-R*1.35,1],[h*.33+R*1.35,0]].forEach(function(q){g.save();g.translate(w/2,q[0]);if(q[1])g.rotate(Math.PI);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(0,R*.2,R,0,7);g.fill();g.fillStyle='#ffd23f';g.beginPath();g.arc(0,0,R,0,7);g.fill();P.txt(g,'사기',0,1,R*.72,'#1a1420','center');g.restore()});
    g.fillStyle='#fff';P.rr(g,w*.27,h*.33-w*.09,w*.46,w*.18,w*.05);g.fill();P.txt(g,'5,600',w/2,h*.33+1,w*.13,'#e8442e','center')}
  function paint(){if(dead||cur)return;[].forEach.call(box.querySelectorAll('.gcd'),function(c){var k=c.dataset.p,b=k==='duo'?0:P.load(k);c.querySelector('i').textContent=b>0?'최고 '+U.won(b):'';if(k==='duo')vs(c.querySelector('canvas'));else P.poster(k,c.querySelector('canvas'))});mn.querySelector('.gsn').textContent=snd()}
  function fit(){var w=box.clientWidth>560?Math.round(box.clientHeight*.62)+'px':'';st.style.maxWidth=mn.style.maxWidth=w;paint()}
  function over(r){setTimeout(function(){if(dead||!cur)return;var x=r.out;
    rs.innerHTML='<div class="gpn">'+(r.noRec?'<b class="gbg gwn">'+(x.a===x.b?'비겼다!':x.a>x.b?'아래쪽 승리!':'위쪽 승리!')+'</b><p>아래쪽 '+U.won(x.a)+' · 위쪽 '+U.won(x.b)+'</p>':(r.rec||r.first&&r.score>0?'<span class="gtg">'+(r.rec?'새 기록!':'첫 기록')+'</span>':'')+'<b class="gbg">'+U.won(r.score)+'</b>'+(r.rec||r.first?'':'<p class="gb">최고 '+U.won(r.best)+'</p>')+PIC[id](x))+
      '<div class="gbt"><button type="button" data-g="menu">그만</button><button type="button" data-g="again">한 판 더</button></div><button type="button" class="gsn" data-g="snd">'+snd()+'</button></div>';rs.hidden=false},650)}
  function start(k){if(dead||cur)return;id=k==='duo'?'bid':k;mode=k==='duo'?'2':'';P.unlock();mn.hidden=true;ex.hidden=false;rs.hidden=true;box.style.background=P.games[id].edge;ex.style.top=mode?'calc(50% - 22px)':'';cur=P.play(id,st,{mode:mode,onEnd:over})}
  /* 고르는 화면으로 */
  function menu(){if(!cur)return false;cur.end();cur=null;rs.hidden=true;rs.innerHTML='';mn.hidden=false;ex.hidden=true;box.style.background='';paint();var c=box.querySelector('[data-p="'+(mode?'duo':id)+'"]');if(c&&c.focus)c.focus({preventScroll:true});return true}
  function out(){if(!dead&&!menu())o.exit()}
  box.onclick=function(e){var b=e.target.closest('button');if(!b||dead)return;var g=b.dataset.g;if(b.dataset.p)start(b.dataset.p);else if(b===ex||g==='menu')menu();else if(g==='exit')o.exit();else if(g==='again'){if(cur){rs.hidden=true;cur.again()}}else if(g==='snd'){P.muted(!P.muted());P.unlock();b.textContent=snd();P.snd('coin',3)}};
  function key(e){if(e.key==='Escape')out()}
  window.addEventListener('keydown',key);window.addEventListener('resize',fit);fit();
  /* 글꼴(앱 안에 들어 있음)을 읽고 나서 그림을 다시 그림. 못 읽으면 기본 글꼴로 */
  if(document.fonts&&document.fonts.load)document.fonts.load('30px "Black Han Sans"','숨 한 번').then(paint).catch(function(){});
  return{end:function(){dead=true;window.removeEventListener('keydown',key);window.removeEventListener('resize',fit);if(cur)cur.end();cur=null;box.onclick=null},back:menu,game:function(){return cur}};
};
