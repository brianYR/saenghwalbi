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
