
function seed(kind){
 var t=new Date(),z=function(n){return String(n).padStart(2,'0')},ds=function(k){var d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
 var d={v:2,mode:'kids',recs:[],goals:[],acs:{},split:{spend:70,save:30},fixed:[],posted:{},allow:{a:0,day:0},plans:{},seq:500};
 if(kind==='empty')return d;
 if(kind.indexOf('ck')===0){var W=t.getDay(),nm=[['양치질',400,'p',1,''],['유산균·비타민',300,'p',0,''],['샤워·로션·드라이',500,'p',0,'저녁 먹기 전'],['핸드폰 인증',200,'f',0,''],['9시 30분 취침',500,'f',0,'']];if(kind==='ck8')nm=nm.concat([['책 20분 읽기',300,'p',1,''],['방 정리',200,'p',0,'자기 전'],['숙제 먼저 하기',500,'f',0,'게임 하기 전']]);
  d.recs.push({id:1,t:'in',a:10000,c:'allow',m:'',d:ds(0),sp:{spend:7000,save:3000}});
  var ck={s:ds(kind==='cknew'?0:28),nt:'저녁 먹을 때 집에 없었으면, 들어와서 바로 샤워·로션·머리 말리기를 하면 인정.\n밖에서 9시 30분이 넘었으면, 집에 와서 바로 자면 인정 (샤워와 양치도 인정).',it:nm.map(function(x,i){return{i:'i'+i,n:x[0],a:x[1],k:x[2],h:x[3],t:x[4],w:i===2?[(W+6)%7,W]:[],m:i===2?(kind==='ckf'?'f':'o'):'o',s:'',x:''}}),c:{},o:{},py:[]};
  if(kind!=='cknew')for(var q=28;q>=0;q--)ck.it.forEach(function(x,i){if(i===2&&q<2&&kind!=='ckf')return;var r=(q*7+i*5)%11,c={k:x.k==='f'?(r===3?3:1):r===4&&x.h?2:1,a:x.a};if(r===7||(q===0&&i===4))return;if(q>2||(q===0&&i===1))c.v=x.k==='f'?(c.k===3?-x.a:0):c.k===2?x.a/2:(r===9?0:x.a);ck.c[ds(q)+'|'+x.i]=c});ck.o[ds(1)]=1;ck.py.push({u:'p1',a:9000,d:ds(12),t:ds(13),r:0});d.ck=ck;return d}

 var i,id=1,oc=['snack','play','study','gift','etc'],ic=['allow','gift','help','etc'];
 if(kind==='first'){d.recs.push({id:1,t:'in',a:10000,c:'allow',m:'',d:ds(0),sp:{spend:7000,save:3000}});d.goals.push({id:2,name:'자전거',emo:'🚲',target:150000,monthly:0});d.recs.push({id:3,t:'tag',g:2,a:1000,d:ds(0)});return d}
 for(i=0;i<12;i++)d.recs.push({id:id++,t:'in',a:20000,c:ic[i%4],m:'',d:ds(i%20),sp:{spend:14000,save:6000}});
 for(i=0;i<60;i++)d.recs.push({id:id++,t:'out',a:500+i*20,c:oc[i%5],m:i%3?'':'편의점',d:ds(i%25),ac:'spend'});
 var gs=[['자전거','🚲',150000],['레고','🧱',45000],['생일 선물','🎁',20000],['축구공','⚽',30000],['인형','🧸',15000],['책','📚',12000]];
 gs.forEach(function(g){var gid=id++;d.goals.push({id:gid,name:g[0],emo:g[1],target:g[2],monthly:0});d.recs.push({id:id++,t:'tag',g:gid,a:3000,d:ds(2)},{id:id++,t:'tag',g:gid,a:2000,d:ds(1)})});
 d.recs.push({id:id++,t:'move',from:'spend',to:'save',a:3000,d:ds(0)},{id:id++,t:'move',from:'spend',to:'save',a:2000,d:ds(0)});
 if(kind==='low')d.recs.push({id:id++,t:'out',a:300000,c:'etc',m:'',d:ds(0),ac:'spend'});
 d.par={pin:{h:'x',s:'y'},on:true,rate:20,cap:3000,lvl:26000,log:[{u:'a1',k:'m',a:500,b:2500,d:ds(1)}],cps:[{u:'c1',p:'사기 전에 집에 있는지 찾아보기',r:'저녁 메뉴 고르기',s:'open',d:ds(3),e:''},{u:'c2',p:'사고 싶은 것 하루 기다리기',r:'같이 축구하기',s:'asked',d:ds(3),e:''},{u:'c3',p:'저금통에 한 번 넣기',r:'주말 영화 고르기',s:'ready',d:ds(3),e:ds(1)},{u:'c4',p:'저금통에 5,000원 모으기',r:'저녁 메뉴 고르기',s:'asked',k:'s',a:5000,d:ds(1),e:''}],sv:{on:true,a:5000,m:3,r:'저녁 메뉴 고르기',lvl:26800},bad:{n:0,t:0}};
 return d}
