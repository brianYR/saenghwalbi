
function seed(kind){
 var t=new Date(),z=function(n){return String(n).padStart(2,'0')},ds=function(k){var d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-k);return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
 var d={v:2,mode:'kids',recs:[],goals:[],acs:{},split:{spend:70,save:30},fixed:[],posted:{},allow:{a:0,day:0},plans:{},seq:500};
 if(kind==='empty')return d;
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
