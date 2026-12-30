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
