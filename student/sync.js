/* 유돈노미 학생판 동기화 (12-30 Brian "초등, 고등학생용 앱도 데스크탑으로 연동", "동기화는 저만 하겠습니다")
   앱 주인이 등록한 기기에서만 app.js가 불러옴. 등록하지 않은 기기(아이들 휴대폰)는 이 파일을 부르지 않고, 화면 어디에도 동기화라는 말이 나오지 않음.
   막는 일은 서버(push/worker.js의 /s/)가 함: 주인의 열쇠로 등록한 기기만 받음.

   등록은 두 가지:
     ① 유돈노미(가계부)에 등록된 기기에서 같은 브라우저로 열면 그 등록(sb-sync)을 읽어서 씀. PC 크롬은 세 앱이 저장 공간을 함께 쓰므로 열쇠를 또 넣지 않음
     ② 아이폰은 설치한 앱마다 저장 공간이 따로라 이 앱에서 한 번 등록함(맨 아래 버전 줄을 일곱 번). 이 등록(KEY-reg)으로는 이 판의 보관함만 열 수 있고 가계부는 못 봄
   ★ 이 파일은 가계부의 것(sb-로 시작하는 이름)을 읽기만 하고 쓰거나 지우지 않음.
   ★ 열쇠 20글자는 가계부와 같은 것. 이 저장소·대화·화면 글에 적지 않고, 기기에도 남기지 않음. 새 열쇠를 만드는 단추도 여기에는 없음.

   보관함은 앱마다 따로(가계부 / 어린이 / 청소년). 길(/s/kids/…)과 암호 열쇠(appKey)와 덩어리의 이름표(ad)가 모두 달라, 서로 덮거나 뒤바뀌지 않음.

   KEY-reg = {d 기기 번호, k 기기 표, e 이 판의 암호 열쇠, n 이 기기 이름}  ②로 등록한 기기만
   KEY-sy  = {m 고른 것('' 아직, 'off' 이 기기에서만, 'on' 동기화), lt 이 기기에서 마지막으로 고친 때, rt 받은 기록이 마지막으로 고쳐진 때, at 마지막으로 맞춘 때, pz 멈춘 까닭, bk 통째로 바꾸는 중, na·nn 서버가 이어서 거절한 처음 때와 횟수}
   KEY-syb = {v 서버의 판, j {d 기록}, h 올라간 덩어리들의 번호(최근 30개), w 통째로 바꾼 마지막 판, li 보관함의 이름표} 마지막으로 서버와 맞춘 기록(바탕). ★ 늘 '서버에 있는 그 판의 내용'
   KEY-syp = {v, o, j, li} 지금 올리는 중인 것(답을 못 받고 끊겼을 때 다음에 견줌)
   KEY-syl = 두 기기에서 다르게 고친 것의 알림. KEY-before = 통째로 바뀌기 전의 기록(30일, 다섯 개까지)

   맞추는 법은 가계부의 sync.js와 같음: 바탕(B)과 견주어 이 기기(L)와 서버(R)에서 바뀐 것을 항목마다 합침. 지운 것은 바탕에만 있는 것이라 되살아나지 않음. 올릴 때는 '내가 본 판' 위에만.
   ★ 지킬 것: ① 기록을 먼저 저장하고 바탕을 나중에 ② 창(sheet)이 열려 있거나 적는 중이면 받은 기록을 넣지 않고 기다림 ③ 한꺼번에 많이 없어지는 일, 모두 지우기, 파일 되살리기는 묻기 전에 퍼뜨리지 않음 */
(root=>{'use strict';
/* 자료의 모양이 바뀌면 하나 올림: 더 큰 수를 받은 기기는 멈추고 새 버전을 받게 함 */
const DV=3;
/* 올리는 기록의 모양 번호. 2는 부모님이 '반만'을 켠 것(3.7의 h:2)이 있을 때만: 3.6은 그것을 1로 바꿔 적어 켠 것이 사라지게 하므로 멈추고 새 버전을 받게 함. 3은 양치 횟수(4.4의 칸 q)가 있을 때: 4.3은 그것을 지워 한 번도 세 번 금액으로 셈하게 되므로 같은 까닭으로 멈춤. 그 밖에는 1이라 옛 버전도 그대로 맞춤 */
const dvOf=T=>{const c=T.d.ck||{};return Object.values(c.c||{}).some(x=>x.q)?3:(c.it||[]).some(x=>x.h===2)?2:1};
/* ══ 1. 합치기(화면과 상관없는 셈) ══ T = {d 기록(app.js의 D)} */
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),A=Array.isArray,cp=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
const cj=v=>v===undefined?'u':v===null||typeof v!=='object'?JSON.stringify(v):A(v)?'['+v.map(cj).join()+']':'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+cj(v[k])).join()+'}';
/* 이 기기만의 값(번호표 seq, 부모님 번호 틀린 횟수 bad, 등록한 부모님 kp)은 달라도 올리지 않고, 받은 기록을 넣을 때 이 기기 것을 지킴 */
const plain=T=>{const d={...T.d};delete d.seq;if(isO(d.par)){d.par={...d.par};delete d.par.bad;delete d.par.kp}return{d}},same=(a,b)=>cj(plain(a))===cj(plain(b));
const mine=(M,L)=>{const o=cp({d:M.d});o.d.seq=Math.max(+M.d.seq||1,+L.d.seq||1);if(isO(o.d.par)&&isO(L.d.par)){o.d.par.bad=cp(L.d.par.bad)||{n:0,t:0};if(L.d.par.kp)o.d.par.kp=cp(L.d.par.kp);else delete o.d.par.kp}return o};
/* 새 번호: 시각으로 만듦(app.js의 nid와 같은 방법) */
let last=0;const fresh=()=>last=Math.max(Date.now()*1000+Math.floor(Math.random()*1000),last+1);
/* 저금통에 넣은 돈의 몫(app.js의 gPart와 같음) */
const gp=r=>r.g==null?0:r.t==='tag'||r.t==='in'?r.a:r.t==='move'?r.to==='save'?r.a:r.from==='save'?-r.a:0:0;
const auto=r=>r.fx!=null?r.fx+'|'+String(r.d).slice(0,7):'',ST={open:0,asked:1,ready:2,used:3};
const byId=x=>new Map((x||[]).map(e=>[e.id,e])),txt=r=>{const{id,gn,...o}=r;return cj(o)};

/* B 바탕, L 이 기기, R 서버. w 'L'이면 같은 칸이 어긋날 때 이 기기 것. log에 알릴 것 {k 종류, …} */
function merge3(B,L,R,w,log=[]){
 if(same(L,B))return mine(R,L);if(same(R,B))return mine(L,R);
 const b=B.d||{},l=L.d,r=R.d;
 const three=(x,y,z,on)=>{const p=cj(y),q=cj(z);if(p===q)return y;const o=cj(x);if(o===p)return z;if(o===q)return y;if(on)on(w==='L'?y:z,w==='L'?z:y);return w==='L'?y:z};
 const map=(x,y,z,f)=>{const o={};x=x||{};y=y||{};z=z||{};for(const k of new Set([...Object.keys(z),...Object.keys(y)])){const v=f(x[k],y[k],z[k],k);if(v!==undefined)o[k]=v}return o};
 const fld=(k,n)=>(a,c)=>log.push({k:'edit',f:k,n,a,c});
 const d={};
 /* 저금통·목표: 한쪽에서 지웠는데 다른 쪽에서 고쳤거나 돈을 넣었으면, 지운 것을 없던 일로 하고 남김 */
 const mB=byId(b.goals),mL=byId(l.goals),mR=byId(r.goals),rB=byId(b.recs),undel=new Set(),dead=new Set(),goals=[];
 const used=(T,id)=>(T.recs||[]).some(x=>x.g===id&&!rB.has(x.id));
 for(const id of new Set([...mR.keys(),...mL.keys()])){const x=mB.get(id),y=mL.get(id),z=mR.get(id);
  if(y&&z)goals.push(map(x,y,z,(p,q,s,k)=>three(p,q,s,fld(k,z.name))));
  else if(!x)goals.push(y||z);
  else if(cj(y||z)!==cj(x)||used(y?l:r,id)){goals.push(y||z);undel.add(id);log.push({k:'keep',n:(y||z).name})}
  else dead.add(id)}
 for(const id of mB.keys())if(!mL.has(id)&&!mR.has(id))dead.add(id);
 d.goals=goals;
 /* 기록: 새로 적은 것은 모두 남기고, 한쪽에서 지운 것은 지움. 기록은 고치는 일이 없음(gn 이름표만) */
 const iL=byId(l.recs),iR=byId(r.recs);let recs=[];const nl=[],nr=[];
 for(const z of r.recs||[]){const x=rB.get(z.id),y=iL.get(z.id);
  if(y){if(x||txt(y)===txt(z))recs.push(three(x,y,z));else{recs.push(z,{...y,id:fresh()})}}else if(!x){recs.push(z);nr.push(z)}}
 for(const y of l.recs||[])if(!iR.has(y.id)&&!rB.has(y.id)){recs.push(y);nl.push(y)}
 /* 매달 나가는 돈: 앱이 저절로 적으므로 두 기기가 같은 달 것을 저마다 만들 수 있음. 하나만 남기고(서버의 것), 한쪽에서 만든 뒤 지웠으면 지움 */
 const pB=b.posted||{},pL=l.posted||{},pR=r.posted||{};
 for(const k of Object.keys(pL))if(pR[k]&&!pB[k]){const hL=(l.recs||[]).some(x=>auto(x)===k),hR=(r.recs||[]).some(x=>auto(x)===k);let one=hL&&hR?1:0;recs=recs.filter(x=>auto(x)!==k||(one&&iR.has(x.id)?(one=0,true):false))}
 d.posted=map(pB,pL,pR,three);
 /* 용돈 날 옮길 돈: 두 기기에서 같은 날 것을 저마다 '모두 옮겼어요' 했으면 서버의 것만 */
 const qB=b.plans||{},qL=l.plans||{},qR=r.plans||{};
 for(const k of Object.keys(qL))if(qL[k]===1&&qR[k]===1&&!qB[k])recs=recs.filter(x=>x.pl!==k||iR.has(x.id));
 d.plans=map(qB,qL,qR,(x,y,z)=>y===1&&!x||z===1&&!x?1:three(x,y,z));
 /* 지운 저금통의 마무리 이름표(tag, gn 있음): 되살린 저금통이면 빼고, 지운 저금통이면 남은 몫이 0이 되게 맞춤 */
 const shut=x=>x.t==='tag'&&x.gn!=null&&x.a<0&&!rB.has(x.id);
 if(undel.size)recs=recs.filter(x=>!(undel.has(x.g)&&shut(x)));
 for(const id of dead){/* 두 기기에서 저마다 지웠으면 마무리도 둘이므로 하나만 */const Q=recs.filter(x=>x.g===id&&shut(x)),c=Q.find(x=>iR.has(x.id))||Q[0];if(Q.length>1)recs=recs.filter(x=>x===c||!Q.includes(x));const s=recs.reduce((n,x)=>n+(x.g===id&&x!==c?gp(x):0),0);
  if(c)recs=s?recs.map(x=>x===c?{...c,a:-s}:x):recs.filter(x=>x!==c);else if(s)recs.push({id:fresh(),t:'tag',g:id,a:-s,d:recs.reduce((m,x)=>x.d>m?x.d:m,''),gn:(mB.get(id)||{}).name||''})}
 d.recs=recs;
 /* 같은 것을 두 기기에서 저마다 적었을 수 있음: 지우지 않고 알리기만 */
 const seen=new Map();nr.filter(x=>recs.includes(x)&&!auto(x)&&!x.pl).forEach(x=>{const k=txt(x);seen.set(k,(seen.get(k)||0)+1)});
 nl.filter(x=>recs.includes(x)&&!auto(x)&&!x.pl).forEach(x=>{const k=txt(x);if(seen.get(k)>0){seen.set(k,seen.get(k)-1);log.push({k:'twin',r:x})}});
 /* 나머지 설정 */
 const fB=byId(b.fixed),fL=byId(l.fixed),fR=byId(r.fixed);d.fixed=[...(r.fixed||[]).filter(x=>fL.has(x.id)||!fB.has(x.id)).map(x=>fL.has(x.id)?three(fB.get(x.id),fL.get(x.id),x):x),...(l.fixed||[]).filter(x=>!fR.has(x.id)&&!fB.has(x.id))];
 d.acs=map(b.acs,l.acs,r.acs,(x,y,z,k)=>isO(y)&&isO(z)?map(x,y,z,(p,q,s,f)=>three(p,q,s,fld('ac_'+f,k))):three(x,y,z));
 d.split=three(b.split,l.split,r.split,fld('split'));d.allow=three(b.allow,l.allow,r.allow,fld('allow'));
 if(l.par||r.par)d.par=par(b.par||{},l.par||{},r.par||{},three,fld,[b,l,r].map(x=>(x.recs||[]).reduce((n,y)=>n+gp(y),0)));
 if(l.ck||r.ck){const c=ck(b.ck,l.ck,r.ck,three,map,w,log);if(c)d.ck=c}
 if(l.pet||r.pet){const p=pet(b.pet,l.pet,r.pet,three,map);if(p)d.pet=p}
 /* 모르는 칸(뒤에 생긴 것)은 통째로 한쪽 */
 for(const k of new Set([...Object.keys(r),...Object.keys(l)]))if(!(k in d)&&k!=='seq'&&k!=='ck'&&k!=='pet'){const v=three(b[k],l[k],r[k]);if(v!==undefined)d[k]=v}
 d.seq=Math.max(+l.seq||1,+r.seq||1);
 return mine({d},L)}
/* 이미 셈한 저금통 금액(lvl)을 두 기기에서 저마다 올렸을 때: 올린 만큼을 더하되, 바탕에서 이미 기다리던 돈을 둘 다 셈한 만큼(over)은 한 번만. tg는 저금통에 넣어 둔 돈 [바탕, 이 기기, 서버] */
function lvls(b,l,r,tg){b=b||0;l=l||0;r=r||0;if(l===b||r===b||l<b&&r<b)return{lvl:l===b?r:r===b?l:Math.min(l,r),over:0};
 const w=Math.max(0,tg[0]-b),eat=(v,t)=>v>b?Math.min(w,Math.max(0,v-b-Math.max(0,t-tg[0]))):0;return{lvl:Math.max(0,l+r-b),over:Math.min(eat(l,tg[1]),eat(r,tg[2]))}}
/* 어린이: 부모님 보상(번호, 보태기, 쿠폰, 모으기 쿠폰) */
function par(b,l,r,three,fld,tg){const o={};
 const set=(m,B,L,R,q,k)=>{const t=x=>m.map(i=>x[i]),v=three(t(B),t(L),t(R),fld(k));m.forEach((i,n)=>{if(v[n]!==undefined)q[i]=v[n]})};
 set(['on','rate','cap'],b,l,r,o,'match');o.pin=three(b.pin,l.pin,r.pin,()=>fld('pin')());
 const g=lvls(b.lvl,l.lvl,r.lvl,tg);o.lvl=g.lvl-g.over;
 const u=x=>new Map((x||[]).map(e=>[e.u,e])),un=(x,y,z,f)=>{const X=u(x),Y=u(y),Z=u(z),q=[];for(const k of new Set([...Z.keys(),...Y.keys()])){const e=f(X.get(k),Y.get(k),Z.get(k));if(e)q.push(e)}return q};
 o.log=un(b.log,l.log,r.log,(x,y,z)=>z||y);
 o.cps=un(b.cps,l.cps,r.cps,(x,y,z)=>{if(y&&z){let c=0;const e=three(x,y,z,()=>c=1);return c?ST[y.s]>=ST[z.s]?y:z:e}const e=y||z;return x&&cj(x)===cj(e)?null:e});
 /* 모으기 쿠폰(3.2): 앱이 저절로 만드므로, 합쳐서 정한 금액이 된 돈으로 두 기기가 저마다 한 장씩 만들 수 있음. 겹친 만큼은 빼고, 셈한 금액도 그만큼 되돌림 */
 if(l.sv||r.sv){const B=b.sv||{},L=l.sv||{},R=r.sv||{};o.sv={};set(['on','a','m','r'],B,L,R,o.sv,'sv');const h=lvls(B.lvl,L.lvl,R.lvl,tg),X=u(b.cps),nw=q=>o.cps.filter(c=>c.k==='s'&&!X.has(c.u)&&u(q).has(c.u)),p=nw(l.cps),q=nw(r.cps);let cut=0;
  for(;cut<h.over&&p.length&&q.length;){const c=ST[p[p.length-1].s]>ST[q[q.length-1].s]?q:p,e=c[c.length-1];p.pop();q.pop();o.cps=o.cps.filter(z=>z!==e);cut+=e.a||h.over}
  o.sv.lvl=Math.max(0,h.lvl-Math.max(cut,h.over))}
 for(const k of new Set([...Object.keys(r),...Object.keys(l)]))if(!(k in o)&&k!=='bad')o[k]=three(b[k],l[k],r[k]);
 return o}

/* 어린이: 매일 체크(3.6, app.js의 D.ck). 약속은 칸마다, 체크한 것은 날짜와 약속마다 합침. 한쪽에서 허락했으면 허락한 것. 줄 돈은 '허락한 것 − 준 돈'으로 셈하므로 준 돈(py)은 양쪽 것을 모두 남기되, 같은 날 같은 금액을 두 기기에서 저마다 눌렀으면 한 번만 */
function ck(b,l,r,three,map,w,log){
 if(!l||!r){const e=l||r;return b&&cj(b)===cj(e)?undefined:e}b=b||{};const o={s:three(b.s,l.s,r.s),nt:three(b.nt,l.nt,r.nt),it:[]};
 const I=x=>new Map((x||[]).map(e=>[e.i,e])),X=I(b.it),Y=I(l.it),Z=I(r.it),used=(q,i)=>Object.keys(q.c||{}).some(k=>k.slice(11)===i);
 for(const i of new Set([...Z.keys(),...Y.keys()])){const x=X.get(i),y=Y.get(i),z=Z.get(i);if(y&&z)o.it.push(map(x,y,z,(p,q,s,f)=>/* 3.6의 '반만'(1)이 저절로 꺼진 것보다 부모님이 켠 것(2)을 남김 */f==='h'&&p===1&&(q===2||s===2)?2:three(p,q,s)));else if(!x||cj(x)!==cj(y||z)||used(y?l:r,i))o.it.push(y||z)}
 const H=I(o.it),D=v=>v&&v.v!=null;
 o.c=map(b.c,l.c,r.c,(x,y,z,k)=>{if(!H.has(k.slice(11)))return;const c=x&&cj(x);if(!y||!z){const e=y||z;return c===cj(e)?undefined:e}
  if(cj(y)===cj(z)||c===cj(y))return z;if(c===cj(z))return y;if(!D(y)!==!D(z))return D(y)?y:z;const e=w==='L'?y:z,f=e===y?z:y;if(D(y)&&y.v!==z.v)log.push({k:'edit',f:'ck',n:`${+k.slice(5,7)}/${+k.slice(8,10)} ${H.get(k.slice(11)).n}`,a:e.v,c:f.v});return e});
 o.o=map(b.o,l.o,r.o,(x,y,z)=>three(x,y,z));
 const P=x=>new Map((x||[]).map(e=>[e.u,e])),bp=P(b.py),lp=P(l.py),rp=P(r.py),nw=[...rp.values()].filter(e=>!bp.has(e.u));o.py=[];
 for(const u of new Set([...rp.keys(),...lp.keys()])){const y=lp.get(u),z=rp.get(u);if(y&&z){o.py.push(z);continue}if(bp.has(u))continue;if(z){o.py.push(z);continue}
  const i=nw.findIndex(e=>!lp.has(e.u)&&e.a===y.a&&e.d===y.d&&e.t===y.t);if(i>=0)nw.splice(i,1);else o.py.push(y)}
 for(const k of new Set([...Object.keys(r),...Object.keys(l)]))if(!(k in o)){const v=three(b[k],l[k],r[k]);if(v!==undefined)o[k]=v}
 return o}

/* 어린이: 돈을 모으면 자라는 생물(3.8, app.js의 D.pet). 먹이는 날짜마다 합치고, 한쪽에서 준 것은 준 것. 그래서 자란 정도가 줄지 않음. 시든 때와 살아난 때는 늦은 것. 3.7은 이 칸을 모르지만 통째로 지키므로 DV는 그대로 */
function pet(b,l,r,three,map){
 if(!l||!r){const e=l||r;return b&&cj(b)===cj(e)?undefined:e}b=b||{};
 const o=map(b,l,r,(x,y,z,k)=>k==='f'?undefined:three(x,y,z)),t=(l.wt||0)>(r.wt||0)?l:r;
 o.f=map(b.f,l.f,r.f,(x,y,z)=>y&&z?three(x,y,z):y||z||(y===undefined||z===undefined?(x===undefined?'':undefined):''));
 o.wt=t.wt||0;o.wr=t.wr||0;o.rt=Math.max(l.rt||0,r.rt||0);o.ht=Math.max(l.ht||0,r.ht||0);
 if(l.t0&&r.t0)o.t0=l.t0<r.t0?l.t0:r.t0;return o}

/* 바탕 없이 처음 합칠 때(양쪽에 따로 적던 기록이 있을 때): 설정은 R의 것을 쓰고 L의 기록·저금통·매달 나가는 돈을 더함.
   등록하기 전의 번호는 1, 2, 3…이라 서로 다른 기록이 같은 번호를 가짐. 그래서 번호를 보지 않고 내용이 모두 같은 것만 하나로 세고, 더하는 것에는 새 번호를 줌 */
function join(L,R,ckj,ptj){const T=cp({d:R.d}),d=T.d,l=cp(L.d),o={add:0,dup:0},G=new Map(),F=new Map();
 const link=(a,z,M,k)=>{const left=[...z];a.forEach(x=>{const i=left.findIndex(y=>k(y)===k(x));if(i>=0)M.set(x.id,left.splice(i,1)[0].id);else{const id=fresh();M.set(x.id,id);z.push({...x,id})}})};
 d.goals=d.goals||[];d.fixed=d.fixed||[];link(l.goals||[],d.goals,G,x=>cj([x.name,x.target]));link(l.fixed||[],d.fixed,F,x=>cj([x.name,x.a,x.day]));
 const t0=(d.recs||[]).reduce((n,x)=>n+gp(x),0),C=new Map(),big=new Set((d.recs||[]).filter(x=>x.id>1e14).map(x=>x.id));(d.recs||[]).forEach(x=>{const k=txt(x);C.set(k,(C.get(k)||0)+1)});
 const dead=new Map();(l.recs||[]).forEach(x=>{if(x.g!=null){if(!G.has(x.g)){if(!dead.has(x.g))dead.set(x.g,fresh());x.g=dead.get(x.g)}else x.g=G.get(x.g)}if(x.fx!=null)x.fx=F.has(x.fx)?F.get(x.fx):fresh();
  const k=txt(x);if(C.get(k)>0){C.set(k,C.get(k)-1);o.dup++;return}if(big.has(x.id)){o.dup++;return}
  if(auto(x)&&(d.recs||[]).some(y=>auto(y)===auto(x))){o.dup++;return}
  x.id=fresh();d.recs.push(x);o.add++});
 d.posted=d.posted||{};Object.keys(l.posted||{}).forEach(k=>{const[f,m]=k.split('|'),n=F.get(+f);if(n!=null)d.posted[n+'|'+m]=1});
 d.plans={...l.plans,...d.plans};d.seq=Math.max(+d.seq||1,+l.seq||1);
 if(d.par&&l.par){const p=d.par,q=l.par,us=new Set((p.log||[]).map(x=>x.u));(q.log||[]).forEach(x=>{if(!us.has(x.u))p.log.push(x)});
  (q.cps||[]).forEach(x=>{const y=(p.cps||[]).find(z=>z.u===x.u);if(!y)p.cps.push(x);else if(ST[x.s]>ST[y.s]){y.s=x.s;y.e=x.e}});
  /* 더해진 저금통 돈은 이미 셈한 것으로 봄(합치기만으로 보탤 돈이 생기지 않게) */const more=Math.max(0,d.recs.reduce((n,x)=>n+gp(x),0)-t0);p.lvl=(p.lvl||0)+more;if(p.sv)p.sv.lvl=(p.sv.lvl||0)+more}
 if(l.ck)d.ck=d.ck&&ckj?ckj(d.ck,l.ck):d.ck||l.ck;
 if(l.pet)d.pet=d.pet&&ptj?ptj(d.pet,l.pet):d.pet||l.pet;
 return{T,...o}}

/* a에서 b로 바뀔 때 없어지는 항목 수. isBulk = 하나씩 지우는 일로는 나오지 않을 만큼 한꺼번에 많이 없어짐(가계부와 같은 기준) */
const ids=T=>[...(T.d.recs||[]).map(x=>'r'+x.id),...(T.d.goals||[]).map(x=>'g'+x.id),...(T.d.fixed||[]).map(x=>'f'+x.id),...((T.d.par||{}).cps||[]).map(x=>'c'+x.u),...Object.entries((T.d.pet||{}).f||{}).filter(x=>x[1]).map(x=>'p'+x[0])];
const gone=(a,b)=>{const z=new Set(ids(b)),q=ids(a);const v=T=>Object.entries((T.d.ck||{}).c||{}).filter(x=>x[1].v!=null).map(x=>x[0]),y=new Set(v(b));return{n:q.filter(k=>!z.has(k)).length,t:q.length,c:v(a).filter(k=>!y.has(k)).length}},isBulk=g=>g.c>=20||g.n>=20||g.n>=5&&g.n>=g.t*.3;
/* 서버의 거절(401)을 등록이 끊긴 것으로 볼지. 서버를 새로 올린 뒤 몇 분은 옛 판이 섞여 답할 수 있어, 10분 넘게 세 번 넘게 이어질 때만(가계부 12.20-336과 같음) */
const isCut=(a,n,now)=>n>=3&&now-a>=600000;

/* ══ 2. 열쇠와 암호 ══ 가계부 sync.js와 같은 열쇠에서 같은 값이 나와야 함(test/student-sync.js가 두 파일을 견줌) */
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',te=new TextEncoder(),td=new TextDecoder(),C=()=>root.crypto,sub=()=>root.crypto.subtle,SALT='yudonomi-sync-1';
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rnd=n=>C().getRandomValues(new Uint8Array(n));
const chk=s=>AB[[...s].reduce((n,c,i)=>n+AB.indexOf(c)*(i+1),0)%31],
 keyFix=t=>{const s=String(t||'').toUpperCase().replace(/[OＯ]/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');return s.length===20&&[...s].every(c=>AB.includes(c))&&chk(s.slice(0,19))===s[19]?s:''};
const sha=async s=>b64(new Uint8Array(await sub().digest('SHA-256',te.encode(s))));
const hkdf=async(raw,info)=>b64(new Uint8Array(await sub().deriveBits({name:'HKDF',hash:'SHA-256',salt:te.encode(SALT),info:te.encode(info)},await sub().importKey('raw',raw,'HKDF',false,['deriveBits']),256)));
const derive=async key=>{const k=te.encode(key.slice(0,19));return{reg:await hkdf(k,'reg'),enc:await hkdf(k,'enc')}};
/* 이 판만의 암호 열쇠: 가계부의 암호 열쇠에서 한 방향으로 만듦. 이것으로는 가계부의 열쇠를 거꾸로 알 수 없음 */
const appKey=(enc,app)=>hkdf(unb(enc),'app|'+app);
const aes=e=>sub().importKey('raw',unb(e),'AES-GCM',false,['encrypt','decrypt']),pipe=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
async function seal(e,o,ad){let u=te.encode(JSON.stringify(o)),z=0;if(root.CompressionStream)try{u=await pipe(u,new CompressionStream('gzip'));z=1}catch(_){}
 const iv=rnd(12),p=new Uint8Array(u.length+1);p[0]=z;p.set(u,1);const c=new Uint8Array(await sub().encrypt({name:'AES-GCM',iv,additionalData:te.encode(ad)},await aes(e),p)),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return b64(r)}
async function unseal(e,s,ad){const r=unb(s),p=new Uint8Array(await sub().decrypt({name:'AES-GCM',iv:r.slice(0,12),additionalData:te.encode(ad)},await aes(e),r.slice(12)));let u=p.slice(1);if(p[0]===1)u=await pipe(u,new DecompressionStream('gzip'));return JSON.parse(td.decode(u))}

const core={cj,cp,same,merge3,join,gone,isBulk,isCut,gp,keyFix,derive,appKey,seal,unseal,sha,b64,rnd,DV,dvOf};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return}

/* ══ 3. 맞추기 ══ B = app.js가 넘겨주는 다리 */
root.ydnSync=B=>{
const $=B.$,esc=B.esc,KEY=B.key,APP=B.app,LS=localStorage,rd=k=>{try{return JSON.parse(LS.getItem(k))}catch(_){return null}},wr=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const kR=KEY+'-reg',kS=KEY+'-sy',kB=KEY+'-syb',kP=KEY+'-syp',kL=KEY+'-syl',kO=KEY+'-before';
const st=()=>rd(kS)||{},up=o=>{const s=st();for(const k in o)if(o[k]===undefined)delete s[k];else s[k]=o[k];return wr(kS,s)};
/* 이 기기의 등록: 이 앱에서 한 것이 있으면 그것, 없으면 가계부의 것(읽기만) */
const cred=()=>{const o=rd(kR);if(o&&o.d)return o;const s=B.sb&&rd(B.sb);return s&&s.d&&s.k&&s.e?{d:s.d,k:s.k,p:s.e,n:s.n,sh:1}:null},reg=()=>!!cred();
let ec=['',''];const key=async()=>{const c=cred();if(!c)throw Error('idle');if(c.e)return c.e;if(ec[0]!==c.p)ec=[c.p,await appKey(c.p,APP)];return ec[1]};
const base=()=>{const b=rd(kB);return b&&b.j&&isO(b.j.d)?b:null},setB=(v,j,h,w,li)=>wr(kB,{v,j,h:h||[],w:w||0,li:li||''}),offP=()=>LS.removeItem(kP),offB=()=>{LS.removeItem(kB);offP()},
 cur=()=>cp({d:B.D}),lg=()=>rd(kL)||[];
let raw=LS.getItem(KEY),on1=0,again=0,tm=0,err='',wt=0,mv=-1e6,mute=0,bz=0,hj=null,dead=0;
/* ── 창 여러 개 ── PC에서는 같은 앱을 창 두 개로 열기 쉬움. 창마다 기록을 따로 들고 있으므로, 저장하기 전에 그 사이 다른 창이 저장한 것이 있으면 합침(raw = 이 창이 마지막으로 읽거나 쓴 글) */
const parse=s=>{try{const o=JSON.parse(s);return o&&A(o.recs)?o:null}catch(_){return null}};
function save(){const s=LS.getItem(KEY);if(s!==raw&&s&&raw){const o=parse(s),b=parse(raw);if(o&&b)B.set(merge3({d:b},{d:B.D},{d:o},'L').d)}const t=JSON.stringify(B.D);LS.setItem(KEY,t);raw=t;hook()}
function pull(){const s=LS.getItem(KEY);if(s===raw)return true;if(busy())return false;const o=s&&parse(s);if(!o){if(s===null&&raw)B.dirty();raw=s;return true}raw=s;B.set(B.norm(o));B.render();return true}
if(raw&&raw!==JSON.stringify(B.D)){const o=parse(raw);if(o)B.set(B.norm(o))}

/* 지금 기록을 바꾸면 안 되는 때 */
const mySheet=()=>!$('sheet').hidden&&!!$('sySh');
const busy=()=>{const a=document.activeElement,t=performance.now()-mv;return!$('sheet').hidden&&!$('sySh')||!!a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&t<(a.closest('#v-set')?60000:8000)};
const post=async(p,b,ka)=>{const c=cred()||{},x=JSON.stringify({d:c.d,k:c.k,...b}),q=new AbortController,h=setTimeout(()=>q.abort(),20000);
 try{const r=await fetch(B.pu+'/s/'+APP+'/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:x,signal:q.signal,...(ka&&x.length<60000?{keepalive:true}:{})}),j=await r.json().catch(e=>{if(r.ok)throw e;return{}});
  if((r.status===200||r.status===409)&&p!=='reg'&&st().nn)up({na:undefined,nn:undefined});return{s:r.status,j,d:c.d}}catch(_){throw Error('net')}finally{clearTimeout(h)}};
/* 거절당했을 때. 가계부의 등록을 빌려 쓰는 기기는 여기서 끊지 않음(가계부가 스스로 판단함). 그 사이 등록이 바뀌었으면 아무것도 하지 않음 */
const deny=d=>{const c=cred(),s=st(),t=Date.now();if(!c||c.d!==d)throw Error('idle');const a=s.na&&s.na<=t?s.na:t,n=(s.nn||0)+1;if(!c.sh&&isCut(a,n,t)){cutOff();return}up({na:a,nn:n});throw Error('auth')};
const ad=v=>'yds1|'+APP+'|'+v,open=async q=>{const e=await key();try{return await unseal(e,q.b,ad(q.v))}catch(_){throw Error('lock')}};
const idle=()=>dead||!reg()||st().m!=='on',held=()=>{const z=st().pz;return!!z&&z!=='old'},vis=()=>document.visibilityState==='visible';
/* 언제 다시 볼지: 바뀐 것이 있으면 곧(0.9초), 앱을 쓰는 중이면 25초, 두고만 있으면 2분, 가려져 있으면 다시 보일 때 */
function plan(ms){clearTimeout(tm);if(!vis()||idle())return;tm=setTimeout(run,ms!==undefined?ms:err?30000:performance.now()-mv<180000?25000:120000)}
/* 창이 여러 개여도 한 번에 한 창만 맞춤 */
const lock=f=>navigator.locks&&navigator.locks.request?navigator.locks.request(KEY+'-sync',{ifAvailable:true},l=>l?f():3000):f();
async function run(q){if(idle())return;if(on1){again=1;return}if(bz&&busy()){plan(1500);return}bz=0;on1=1;again=0;clearTimeout(tm);let nx;const e0=err;
 try{nx=await lock(async()=>{if(!B.ok())throw Error('quota');if(!pull()){bz=1;return 1500}const b=base();/* 화면을 닫는 때(q)에는 받을 틈이 없으니 올리기만 함 */return q===1&&b&&!st().pz&&!rd(kP)?push(b.v,0,1):step()});err=''}
 catch(e){if(e.message!=='idle')err=['net','lock','closed','big','quota','srv','auth'].includes(e.message)?e.message:'srv';if(err==='srv'&&e.message!=='srv')console.warn('sync',e)}
 on1=0;if(e0!==err)view(1);else draw();plan(again?300:nx)}
/* 한 번 맞추기. 돌려주는 수 = 그만큼 뒤에 다시 */
async function step(){if(held())return;let b0=base();const r=await post('get',{v:b0?b0.v:0});if(idle()||held())return;
 if(r.s===401){deny(r.d);return}if(r.s===404)throw Error('closed');if(r.s!==200)throw Error('srv');const q=r.j;
 if(q.g){if(b0){offB();up({m:'off',pz:undefined});say('다른 기기에서 서버의 기록을 지우고 동기화를 껐습니다. 이 기기의 기록은 그대로 있습니다.');return}return first(q.v)}
 if(!q.v)return b0?halt('back'):first(0);
 if(b0&&q.v===b0.v)return push(b0.v);
 const R=await open(q);if(R.dv>DV||R.j&&R.j.d&&R.j.d.v>B.D.v)return halt('old');if(!R.j||!isO(R.j.d)||!A(R.j.d.recs))throw Error('lock');
 if(idle()||held())return;if(busy()||!pull()){bz=1;return 1500}
 const P=rd(kP);if(P&&P.j&&A(R.h)&&R.h.includes(P.o)&&(!b0||P.v>b0.v))b0={v:P.v,j:P.j,h:[],li:R.li};
 /* 서버를 새로 만들었거나 열쇠를 바꿔 다른 보관함이 되었으면 옛 바탕을 쓰지 않음(지운 것으로 잘못 보지 않게) */
 if(b0&&b0.li&&R.li&&b0.li!==R.li){offB();b0=null}
 if(b0&&q.v<b0.v)return halt('back');
 /* 여기부터 저장까지는 끊기지 않고 한 번에 */
 const L=cur();if(!b0){if(!B.own()){putIn(R.j,q.v,R);up({pz:undefined});B.toast('동기화한 기록을 받았습니다');return push(q.v)}
  if(same(L,R.j)){setOk(q.v,R);done();return}return halt('ask')}
 const log=[],w=(st().lt||0)>=(R.t||0)?'L':'R',M=merge3(b0.j,L,R.j,w,log);
 if(isBulk(gone(R.j,M))&&!st().bk)return halt('bulk');
 const g=gone(L,M),al=(R.w||0)>b0.v;if(isBulk(g)||al&&!same(M,L)){keep(L,'다른 기기의 변경 받기');say((al?`${R.n||'다른 기기'}에서 고르신 대로 이 기기의 기록도 그 기기의 기록으로 바뀌었습니다.`:`다른 기기에서 기록 ${g.n||g.c}건을 한꺼번에 지워 이 기기에서도 빠졌습니다.`)+" 잘못된 일이면 이 창의 '바뀌기 전 기록'에서 30일 안에 되돌릴 수 있습니다.")}
 if(!same(M,L))putIn(M,q.v,R);else setOk(q.v,R);/* 두 기기의 돈이 합쳐져 정한 금액이 되었으면 모으기 쿠폰을 바로 */if(!same(M,R.j))B.tick();if(log.length)note(log);if(st().pz==='old')up({pz:undefined});return push(q.v)}
/* 받은 판을 바탕으로 적음. ★ 기록이 저장된 뒤에만 */
const setOk=(v,R)=>{if(!B.ok()||!setB(v,R.j,R.h,R.w,R.li))throw Error('quota');offP();up({rt:R.t||0})},
 putIn=(M,v,R)=>{/* 바탕이 들어갈 자리가 있는지 먼저 봄 */if(!wr(KEY+'-syn',{v,j:R.j}))throw Error('quota');try{take(M)}finally{LS.removeItem(KEY+'-syn')}setOk(v,R)},
 take=M=>{mute=1;try{const m=mine(M,{d:B.D});B.set(B.norm(m.d));const t=JSON.stringify(B.D);LS.setItem(KEY,t);raw=t}catch(e){throw Error('quota')}finally{mute=0}B.render()};
function first(v){if(!B.own()){wt=1;return}wt=0;return push(v,1)}
async function push(v,f,ka){if(held())return;const L=cur(),b=base();if(!f&&b&&same(L,b.j)){done();return}if(b&&!f&&!st().bk&&isBulk(gone(b.j,L)))return halt('bulk');
 const s=st(),o=b64(rnd(6)),h=[...(b&&b.h||[]),o].slice(-30),w=s.bk?v+1:b&&b.w||0,li=b&&b.li||b64(rnd(9)),tt=Math.max(s.lt||0,s.rt||0)||Date.now(),t=await seal(await key(),{a:'ydn-student',dv:dvOf(L),t:tt,n:(cred()||{}).n||'',h,w,li,j:L},ad(v+1));if(t.length>1400000)throw Error('big');if(idle())return;
 if(!wr(kP,{v:v+1,o,j:L}))throw Error('quota');const r=await post('put',{v,b:t},ka);/* 500대는 올라갔는지 알 수 없으므로 kP를 남겨 둠 */if(r.s!==200&&r.s<500)offP();if(idle())return;if(r.s===401){deny(r.d);return}if(r.s===409)return 200+Math.random()*600;if(r.s===413||r.s===400)throw Error('big');if(r.s!==200)throw Error(r.s===404?'closed':'srv');
 if(!setB(r.j.v,L,h,w,li))throw Error('quota');offP();up({rt:tt});done();if(!same(cur(),L))return 500}
const done=()=>{wt=0;up({at:Date.now(),bk:undefined})},halt=k=>{up({pz:k});view(1)};
/* 기록이 저장될 때마다(app.js의 store). 0.9초 모아서 한 번에. 열 번 넘게 이어지면(두 기기가 서로 고쳐 쓰는 일이 생기면) 천천히 */
let F=[];const hook=()=>{if(mute||!reg())return;if(performance.now()-mv<20000&&Date.now()-(st().lt||0)>500)up({lt:Date.now()});
 if(hj&&st().pz==='bulk'&&cj(plain(cur()))===hj){hj=null;up({pz:undefined});view(1)}if(idle())return;if(on1){again=1;return}const n=performance.now();F=F.filter(t=>n-t<600000);F.push(n);plan(F.length>60&&n-mv>60000?60000:900)};
/* 모두 지우기·파일 되살리기 바로 앞에서: 전의 기록을 남기고, 다른 기기로 그대로 퍼지지 않게 멈춤 */
const hold=why=>{if(!reg())return;const L=cur();keep(L,why);if(st().m==='on'&&base()){hj=cj(plain(L));up({pz:'bulk'});setTimeout(()=>view(1),0)}};
const keep=(T,why)=>{if(!B.own())return;const n=Date.now(),o=[{t:n,w:why,j:T},...(rd(kO)||[]).filter(x=>n-x.t<30*864e5)].slice(0,5);while(o.length&&!wr(kO,o))o.pop()};

/* ── 알림 줄 ── */
const say=t=>{const o=lg();o.unshift({t:Date.now(),x:t});wr(kL,o.slice(0,40));B.toast(t.split('. ')[0]);view(1)};
const FN={name:'이름',target:'목표 금액',monthly:'매달 모을 돈',emo:'그림',split:'용돈 나누는 비율',allow:'매달 받는 용돈',match:'저금통에 보태기 설정',sv:'모으기 쿠폰 설정',pin:'부모님 번호',ck:'매일 체크',ac_name:'통장 이름',ac_off:'통장 켜고 끄기'};
const vl=(f,v)=>v==null||v===''?'없음':f==='target'||f==='monthly'||f==='ck'?B.won(v):f==='split'?Object.values(v).join(' · '):f==='allow'?`${B.won(v.a)}${v.day?`, ${v.day}일`:''}`:f==='match'?v[0]?`${v[1]}%, ${B.won(v[2])}까지`:'끔':f==='sv'?v[0]?`${B.won(v[1])}마다 ${v[3]}, 한 달 ${v[2]}장`:'끔':f==='ac_off'?v?'끔':'켬':String(v);
const note=log=>{const o=lg();log.forEach(e=>{const x=e.k==='edit'?e.f==='pin'?'부모님 번호를 두 기기에서 다르게 정해, 나중에 정한 번호를 남겼습니다.':`${e.n&&!e.f.startsWith('ac_')?`'${e.n}'의 `:''}${FN[e.f]||'설정'}: 두 기기에서 다르게 고쳐 나중에 고친 '${vl(e.f,e.a)}' 쪽을 남겼습니다. 다른 쪽은 '${vl(e.f,e.c)}'였습니다.`:
  e.k==='keep'?`'${e.n}': 한쪽에서 지웠지만 다른 쪽에서 고치거나 돈을 넣어서 남겨 두었습니다. 지우시려면 한 번 더 지워 주세요.`:`${B.line(e.r)}: 두 기기에 똑같이 적혀 있습니다. 한 번만 있었던 일이면 하나를 지워 주세요.`;o.unshift({t:Date.now(),x})});wr(kL,o.slice(0,40));view(1)};

/* 이 앱에서 한 등록을 없앰. 기록은 그대로 둠 */
function cutOff(me){dead=1;clearTimeout(tm);[kR,kS,kB,kP,kL].forEach(k=>LS.removeItem(k));B.setSeq();const go=()=>location.reload();
 if(me){go();return}B.sheet('<h3>이 기기의 등록이 끊겼습니다</h3><p class="note">다른 기기에서 이 기기의 등록을 끊었거나 서버의 열쇠가 바뀌었습니다. 지금까지의 기록은 이 기기에 그대로 있습니다.</p><button class="go" type="button" id="syBye">확인</button>');$('syBye').onclick=go;$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))go()})}

/* ══ 4. 화면 ══ 들어가는 곳: PC는 왼쪽 메뉴 아래, 어린이는 부모님 탭 제목 줄의 🔄, 청소년은 설정 탭의 칸. 고르실 것이 있을 때만 첫 화면에 알림 */
const PC=B.pc,DV1=PC?'이 PC':'이 기기';
{const e=document.createElement('style');e.textContent=`.sy2{display:grid;gap:8px;margin-top:4px}.sy2 .go,.sy2 .ghost{margin-top:4px}.syl{border-top:1px solid var(--line);padding:9px 0;font-size:13.5px;line-height:1.5;word-break:keep-all}.syl small{display:block;color:var(--mut);font-size:12px}.syl .chip{margin-top:4px}.syk{font-variant-numeric:tabular-nums;letter-spacing:.06em}.syp{min-width:44px;padding:4px 10px}.syp.w{border-color:var(--gold)}.syh{font-weight:700;margin:16px 0 2px}#syAl .alert{margin:0 0 12px}#syAl .rowb .go,#syAl .rowb .ghost{margin-top:8px;min-height:44px;font-size:15px}
.pcw #syNav{display:block}#syNav{display:none;grid-area:sync;margin:10px 12px 16px;border:1px solid var(--altl);border-radius:14px;background:var(--alt);color:var(--ink);padding:10px 12px;text-align:left;font-size:14px;font-weight:700}#syNav small{display:block;color:var(--mut);font-weight:500;font-size:12.5px;word-break:keep-all}#syNav.w{border-color:var(--gold)}`;document.head.append(e)}
const bt=(k,t,c='ghost')=>`<button type="button" class="${c}" data-sy="${k}">${t}</button>`,p=t=>`<p class="note" style="margin-top:4px">${t}</p>`,
 when=t=>{const m=Math.floor((Date.now()-t)/60000);if(m<1)return'방금';if(m<60)return m+'분 전';const d=new Date(t),n=new Date(),h=d.getHours(),x=`${h<12?'오전':'오후'} ${h%12||12}:${String(d.getMinutes()).padStart(2,'0')}`;return d.toDateString()===n.toDateString()?x:`${d.getMonth()+1}월 ${d.getDate()}일 ${x}`};
const PZ={ask:['기록 고르기',`${DV1}와 서버에 서로 다른 기록이 있습니다. 고르시기 전에는 어느 쪽도 바꾸지 않습니다.`],bulk:['지운 기록 확인',`${DV1}에서 많은 기록이 한꺼번에 없어졌거나 바뀌었습니다. 다른 기기에도 똑같이 할지 고르실 때까지 멈췄습니다.`],back:['서버 기록 확인',`서버에 있는 기록이 없어졌거나 ${DV1}가 알던 것보다 오래됐습니다. 고르시기 전에는 바꾸지 않습니다.`],old:['새 버전 받기','다른 기기가 더 새 버전을 씁니다. 앱을 완전히 닫았다가 다시 열어 주세요.']},
 ER={auth:'서버가 이 기기의 등록을 아직 확인하지 못했습니다. 서버를 방금 바꾸셨으면 몇 분 안에 저절로 이어집니다.',net:'인터넷에 연결되면 저절로 맞춥니다.',srv:'서버가 잠시 답하지 않습니다. 조금 뒤에 다시 맞춥니다.',closed:'서버가 아직 학생용 앱을 받지 않습니다. 새 서버 코드가 올라가면 저절로 이어집니다.',big:'기록이 너무 커서 올리지 못했습니다.',quota:'저장 공간이 가득 차 맞추기를 멈췄습니다.',lock:'서버의 기록을 이 기기의 열쇠로 풀지 못했습니다.'};
const stL=()=>{const s=st();return!s.m?'고르기':s.m==='off'?`${DV1}에서만`:s.pz?PZ[s.pz][0]:err?'기다리는 중':wt?'기록 기다리는 중':s.at?when(s.at)+' 맞춤':'맞추는 중'},warn=()=>{const s=st();return!s.m||s.m==='on'&&!!s.pz||lg().length>0};
const pzH=()=>{const k=st().pz,n=cur().d.recs.length;if(!PZ[k])return'';if(k==='old')return p(PZ.old[1]);
 return p(PZ[k][1])+(k==='ask'?bt('j-join','두 기록 합치기','go')+p('서버의 기록에 이 기기의 기록과 저금통(목표)을 더합니다. 똑같은 기록은 하나로 셉니다. 비율, 용돈, 보상 같은 설정은 서버의 것을 씁니다.')+bt('j-theirs','서버의 기록으로 바꾸기')+p(`이 기기의 지금 기록 ${n}개는 '바뀌기 전 기록'에 30일 남습니다.`)+bt('j-mine','이 기기의 기록으로 바꾸기')+p('다른 기기의 기록도 이 기기의 기록으로 바뀝니다. 다른 기기의 지금 기록은 그 기기에 30일 남습니다.')
  :bt('j-theirs',k==='bulk'?'없어지기 전 기록으로 되돌리기':'서버의 기록 받기',k==='bulk'?'go':'ghost')+p(k==='bulk'?'마지막으로 맞춘 기록을 다시 받습니다.':"서버에 있는 기록으로 바꿉니다. 지금 기록은 '바뀌기 전 기록'에 30일 남습니다.")+bt('j-mine','이 기기의 지금 기록을 모두에 쓰기')+p('다른 기기에서도 똑같이 없어지거나 바뀝니다. 다른 기기의 지금 기록은 그 기기에 30일 남습니다.'))};
const why=`적으신 기록을 ${DV1}에서 암호로 잠가 서버에 올리고, 등록하신 다른 기기와 맞춥니다. 서버에서는 읽을 수 없습니다. ${APP==='kids'?'어린이':'청소년'} 앱의 기록만 오가고, 가계부와 섞이지 않습니다.`;
let bh='';function sheetH(){const s=st(),L=lg(),O=(rd(kO)||[]).filter(x=>Date.now()-x.t<30*864e5),c=cred();
 return`<div id="sySh"><div class="khr"><h3>🔄 기기 간 동기화</h3><button class="x" type="button" data-sy="x" aria-label="닫기">✕</button></div>`+
  (!s.m?p(why)+`<div class="sy2">${bt('on','동기화하기','go')}${bt('m-off',`${DV1}에서만 쓰기`)}</div>`:s.m==='off'?p(`<b style="color:var(--ink)">${DV1}에서만 쓰고 있습니다.</b> 기록을 서버로 보내지 않습니다.`)+bt('on','동기화하기','go')+bt('del','서버에 남은 기록 지우기'):
   (s.pz?pzH():p(err?ER[err]+' 그동안 적으신 기록은 이 기기에 있습니다.':wt?'서버에 아직 기록이 없습니다. 기록이 있는 기기에서 동기화를 켜시면 여기로 받습니다.':s.at?`<b style="color:var(--ink)">${when(s.at)} 맞췄습니다.</b> 적으시면 저절로 올라가고, 다른 기기에서 적은 것도 저절로 받습니다.`:'맞추는 중입니다.')+bt('now','지금 맞추기','go'))+bt('off','동기화 끄기'))+
  (L.length?'<p class="syh">확인할 것</p>'+L.map(o=>`<div class="syl">${esc(o.x)}<small>${when(o.t)}</small></div>`).join('')+bt('lgx','모두 확인했습니다'):'')+
  (O.length?'<p class="syh">바뀌기 전 기록 (30일)</p>'+O.map((o,i)=>`<div class="syl">${when(o.t)}, 기록 ${o.j.d.recs.length}개<small>${esc(o.w)} 전</small>${bt('b-'+i,'이 기록으로 되돌리기','chip')}</div>`).join(''):'')+
  `<p class="syh">이 기기의 등록</p>`+(c&&c.sh?p('가계부 유돈노미의 등록을 함께 씁니다. 끊거나 다른 기기를 보시려면 유돈노미의 설정 → 앱 → 기기 간 동기화를 여세요.'):p('이 등록으로는 이 앱의 기록만 열 수 있습니다. 잃어버린 기기는 유돈노미의 기기 간 동기화에서 끊으실 수 있습니다.')+bt('cut','이 기기의 등록 끊기'))+'</div>'}
const openS=()=>{bh=sheetH();B.sheet(bh);$('sbox').scrollTop=0},draw=()=>{marks();if(!mySheet())return;const h=sheetH();if(h===bh)return;bh=h;const y=$('sbox').scrollTop;$('sbox').innerHTML=h;$('sbox').scrollTop=y};
/* 메뉴와 첫 화면 알림. 알림이 바뀌면 화면을 다시 그림(어린이 첫 화면은 높이에 맞춰 줄이므로) */
function marks(){const w=warn(),t=stL();const a=$('syNav');if(a){a.className=w?'w':'';const h=`🔄 동기화<small>${esc(t)}</small>`;if(a.innerHTML!==h)a.innerHTML=h}const b=$('syPill');if(b){b.className='kpl syp'+(w?' w':'');b.setAttribute('aria-label','기기 간 동기화, '+t)}const c=$('syCt');if(c&&c.textContent!==t)c.textContent=t}
const alH=()=>{const s=st();if(!s.m)return`<div class="alert"><b>🔄 다른 기기와 기록 맞추기</b><p class="note" style="margin:4px 0 0">${rd(kR)?'':`${PC?'이 PC':'이 기기'}는 유돈노미에 등록되어 있어 열쇠 없이 바로 켤 수 있습니다. `}${why}</p><div class="rowb">${bt('m-off',`${DV1}에서만 쓰기`)}${bt('on','동기화하기','go')}</div></div>`;
 if(s.m==='on'&&s.pz)return`<div class="alert"><b>🔄 ${PZ[s.pz][0]}</b><p class="note" style="margin:4px 0 0">${PZ[s.pz][1]}</p>${s.pz==='old'?'':`<div class="rowb">${bt('open','보고 고르기','go')}</div>`}</div>`;
 const n=lg().length;return n?`<div class="alert"><div class="row" style="align-items:center"><b>🔄 동기화에서 확인할 것 ${n}건</b>${bt('open','보기','chip')}</div></div>`:''};
function view(r){const a=$('syAl'),h=alH();if(a&&a.innerHTML!==h&&a.dataset.h!==h){a.dataset.h=h;a.innerHTML=h;if(r)B.render()}draw()}
function place(){if(!$('syNav')){const b=document.createElement('button');b.type='button';b.id='syNav';b.dataset.sy='open';$('app').append(b)}
 if(!$('syAl')){const d=document.createElement('div');d.id='syAl';$('v-home').prepend(d)}
 const s=$('v-set');if(APP==='kids'){if(!$('syPill')){const b=document.createElement('button');b.type='button';b.id='syPill';b.dataset.sy='open';b.textContent='🔄';s.querySelector('.kht').append(b)}}
 else if(!$('syCard')){const d=document.createElement('div');d.className='card';d.id='syCard';d.innerHTML=`<div class="khr"><b>기기 간 동기화</b>${bt('open','열기','ghost')}</div><p class="note" style="margin-top:4px" id="syCt"></p>`;$('bk').closest('.card').after(d)}
 /* '이 휴대폰 안에만' 이라는 글을 지금 상태에 맞게 */const n=$('bkN');if(n){if(!n.dataset.o)n.dataset.o=n.innerHTML;n.innerHTML=st().m==='on'?'기록은 등록하신 기기들에 있고, 서버에는 암호로 잠근 것만 있습니다. 가끔 파일로도 저장해 두세요.':PC?n.dataset.o.replace(/이 휴대폰/g,'이 PC').replace(/휴대폰을 바꾸/g,'PC를 바꾸'):n.dataset.o}}

/* 고르신 대로 함. 맞추는 중이면 끝나기를 기다렸다가 혼자서 함 */
async function settle(k){for(let i=0;on1&&i<250;i++)await new Promise(f=>setTimeout(f,100));if(on1)return;on1=1;let m='';try{m=await lock(()=>pick(k));if(m===3000)m='다른 창에서 맞추는 중입니다. 조금 뒤에 다시 눌러 주세요'}catch(e){m=e.message==='idle'?'':e.message==='quota'?ER.quota:'서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요'}on1=0;if(m)B.toast(m);view(1);run()}
async function pick(k){const r=await post('get',{v:-1}),q=r.j;if(idle())return'';if(r.s!==200)throw Error('srv');const has=q.v&&!q.g,R=has?await open(q).catch(()=>null):null;if(idle())return'';
 if(R&&R.dv>DV)return'다른 기기가 더 새 버전을 씁니다. 앱을 닫았다가 다시 열어 주세요';
 if(k==='mine'){if(R){if(!setB(q.v,R.j,R.h,R.w,R.li))throw Error('quota')}else offB();offP();hj=null;up({pz:undefined,bk:1,lt:Date.now()});B.closeSheet();if(!R)await push(q.v||0,1);return'이 기기의 기록을 올립니다'}
 if(!has)return'서버에 받을 기록이 없습니다';if(!R)return'서버의 기록을 열지 못했습니다';
 const L=cur();keep(L,k==='join'?'두 기록 합치기':'서버의 기록으로 바꾸기');const J=k==='join'?join(L,R.j,B.ckj,B.ptj):null;B.closeSheet();putIn(J?J.T:R.j,q.v,R);hj=null;up({pz:undefined,...(J?{lt:Date.now()}:{})});if(!J)return'서버의 기록으로 바꿨습니다';
 return`기록 ${J.add}개를 더했습니다${J.dup?`. 똑같은 ${J.dup}개는 하나로 셌습니다`:''}`}

/* ── 등록 ── 버전 줄을 일곱 번 누르면(app.js). 이미 등록된 기기면 동기화 창을 엶 */
const ua=navigator.userAgent,dn=()=>(PC?'PC':/iPad/.test(ua)||navigator.maxTouchPoints>1&&/Macintosh/.test(ua)?'아이패드':/iPhone/.test(ua)?'아이폰':/Android/.test(ua)?'안드로이드 휴대폰':'기기')+' '+(APP==='kids'?'어린이':'청소년')+' 앱';
let rk='';const regH=()=>`<h3>기기 등록</h3>${p('유돈노미를 등록할 때 쓰신 열쇠를 넣어 주세요.')}<input class="inp syk" id="syKey" type="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="30" placeholder="20글자" aria-label="등록 열쇠"><input class="inp" id="syNm" type="text" maxlength="20" autocomplete="off" value="${esc(dn())}" aria-label="이 기기의 이름">${p(why)}<div class="rowb"><button class="ghost" type="button" data-sy="x">그만두기</button>${bt('reg','등록하고 동기화','go')}</div><p class="warn" id="syMs" role="status"></p>`;
const register=()=>{if(reg()){openS();return}B.sheet(regH())};
async function doReg(nm){const ms=t=>{const e=$('syMs');if(e)e.textContent=t};ms('확인하는 중입니다…');let d;try{d=await derive(rk)}catch(_){ms('이 브라우저에서는 등록할 수 없습니다');return}
 const id=b64(rnd(16)),k=b64(rnd(32));let r;try{r=await post('reg',{d:undefined,k:undefined,r:d.reg,id,h:await sha(k),/* 이름은 가계부의 기기 목록에서 읽을 수 있게 가계부의 암호 열쇠로 잠금 */n:await seal(d.enc,nm,'nm|'+id)})}catch(_){ms('서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}
 if(r.s===403){ms('서버가 이 열쇠를 받지 않습니다. 유돈노미를 등록할 때 쓰신 열쇠인지 봐 주세요');return}if(r.s===404||r.s===401){ms('서버가 아직 학생용 앱을 받지 않습니다. 새 서버 코드가 올라간 뒤에 다시 눌러 주세요');return}if(r.s===507){ms('등록한 기기가 여덟 대입니다. 유돈노미의 기기 간 동기화에서 쓰지 않는 기기를 먼저 끊어 주세요');return}if(r.s!==200){ms('등록하지 못했습니다. 조금 뒤에 다시 해 주세요');return}
 rk='';offB();[kL,kS].forEach(x=>LS.removeItem(x));if(!wr(kR,{d:id,k,e:await appKey(d.enc,APP),n:nm})||!up({m:'on'})){LS.removeItem(kR);ms('저장 공간이 없어 등록하지 못했습니다');return}
 B.closeSheet();B.setReg();place();B.toast('등록했습니다');view(1);run()}

document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-sy]');if(!b)return;const k=b.dataset.sy;
 if(k==='x')B.closeSheet();else if(k==='open')openS();
 else if(k==='on'){if(mySheet())B.closeSheet();err='';wt=0;up({m:'on',...keepZ()});place();view(1);run()}
 else if(k==='m-off'){if(!$('sheet').hidden)B.closeSheet();up({m:'off',...keepZ()});clearTimeout(tm);place();view(1);B.toast(`${DV1}에서만 씁니다`)}
 else if(k==='now'){if(on1)return;await run();B.toast(err?'지금은 맞추지 못했습니다':st().pz?'먼저 고르실 것이 있습니다':'맞췄습니다')}
 else if(k==='off')B.sheet('<h3>동기화 끄기</h3>'+p('어느 쪽을 고르셔도 기기에 있는 기록은 지워지지 않습니다.')+bt('m-off','이 기기만 끄기','go')+p('다시 켜시면 그동안 달라진 것을 합칩니다.')+bt('del','서버 기록을 지우고 모두 끄기')+bt('open','돌아가기'));
 else if(k==='del')B.confirm(`서버에 있는 ${APP==='kids'?'어린이':'청소년'} 앱의 기록을 지울까요?<br><small class="sub">모든 기기의 동기화를 끕니다. 기기마다 있는 기록과 가계부의 기록은 그대로 남습니다.</small>`,'서버에서 지우기',async()=>{const r=await post('del',{}).catch(()=>null);if(!r||r.s!==200){B.toast('지우지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}offB();up({m:'off',pz:undefined,at:undefined});place();view(1);B.toast('서버의 기록을 지우고 동기화를 껐습니다')});
 else if(k==='lgx'){LS.removeItem(kL);view(1)}
 else if(k.startsWith('j-')){b.disabled=true;await settle(k.slice(2));b.disabled=false}
 else if(k.startsWith('b-')){const o=(rd(kO)||[])[+k.slice(2)];if(!o)return;B.confirm(`${when(o.t)}의 기록 ${o.j.d.recs.length}개로 되돌릴까요?<br><small class="sub">지금 기록도 '바뀌기 전 기록'에 남습니다.</small>`,'되돌리기',()=>{hold('되돌리기');hj=null;take(o.j);view(1);B.toast('되돌렸습니다')})}
 else if(k==='cut')B.confirm('이 기기의 등록을 끊을까요?<br><small class="sub">기록은 이 기기에 그대로 남습니다. 다시 쓰시려면 열쇠가 필요합니다.</small>','등록 끊기',async()=>{const c=cred(),r=await post('cut',{id:c&&c.d}).catch(()=>null);if(!r||r.s!==200&&r.s!==401){B.toast('끊지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}cutOff(1)});
 else if(k==='reg'){rk=keyFix($('syKey').value);if(!rk){$('syMs').textContent='열쇠가 맞지 않습니다. 20글자를 다시 봐 주세요';$('syKey').focus();return}b.disabled=true;await doReg(($('syNm').value||'').trim().slice(0,20)||dn());b.disabled=false}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='syKey'){e.preventDefault();document.querySelector('[data-sy=reg]').click()}});
/* 모두 지우기·되살리기를 한 뒤 아직 고르지 않으셨으면 그 멈춤은 남김(껐다 켜서 그냥 퍼지지 않게) */
const keepZ=()=>st().pz==='bulk'&&base()?{}:{pz:undefined};
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{const o=mv;mv=performance.now();if(mv-o>180000)plan(1000)},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(vis()){pull();run()}else if(!idle()&&!on1){const b=base();if(b&&!same(cur(),b.j))run(1)}});addEventListener('online',()=>run());addEventListener('focus',()=>pull());
/* 다른 창에서 기록을 적었거나 등록이 바뀜 */
addEventListener('storage',e=>{if(e.key===KEY)setTimeout(()=>{pull();draw()},100);else if(e.key===kR||B.sb&&e.key===B.sb){if(reg()!==!!B.reg)location.reload()}else if(e.key===kS||e.key===kL){place();view(1)}});
if(reg()){place();view();B.render();setTimeout(run,300)}
return{save,hold,register,run,view:draw,_:{st,base,cur,cred,step,busy,get err(){return err},get on1(){return on1}}}};
root.ydnSync.core=core;
})(typeof window!=='undefined'?window:globalThis);
