/* 유돈노미 기기 간 동기화 (12.20-335, 사용자 요청 12-30 "기기간 동기화도 진행하겠습니다", "동기화는 저에만 보이게 만들어주세요")
   앱 주인의 등록한 기기에서만 씀. 등록하지 않은 기기에서는 이 파일을 불러오지 않고, 화면 어디에도 동기화라는 말이 나오지 않음(index.html의 SYL·syLoad).
   화면을 숨기는 것은 막는 것이 아님. 막는 일은 서버(push/worker.js의 /s/)가 함: 변수 OWNER와 맞는 열쇠로 등록한 기기의 요청만 받음.

   열쇠(20글자)는 주인의 기기에서 무작위로 만들고, 거기서 셋을 만들어 냄(derive):
     reg 등록 값(등록할 때 한 번만 서버로 보냄. 서버의 OWNER = 이 값의 지문) · enc 암호 열쇠(기기 밖으로 나가지 않음) · 지문 fp(서버에 넣을 값)
   기기에는 열쇠와 reg를 남기지 않음. 그래서 잃어버린 기기로 새 기기를 등록할 수 없고, 등록을 끊으면(cut) 그 기기는 다시 들어오지 못함.

   이 등록(sb-sync의 d)이 있으면 PC의 넓은 화면도 나옴(index.html의 RG·WD). 동기화를 끄거나 인터넷이 안 되어도 그대로이고, 등록을 끊으면 휴대폰 모양으로 돌아감.
   sb-sync  = {d 기기 번호, k 기기 표(서버에는 지문만 있음), e 암호 열쇠, x 기록 번호에 붙이는 두 글자, n 이 기기 이름, m 고른 것('' 아직, 'off' 이 기기에서만, 'on' 동기화), lt 이 기기에서 마지막으로 고친 때, rt 받은 기록이 마지막으로 고쳐진 때, at 마지막으로 맞춘 때, pz 멈춘 까닭, na·nn 서버가 이어서 거절한 처음 때와 횟수(isCut)}
   sb-syncb = {v 서버의 판, j [S, spends, cats], h 그 판까지 올라간 덩어리들의 번호(최근 30개), w 어느 기기가 '이 기기의 기록을 모두에 쓰기'로 통째로 바꾼 마지막 판} 마지막으로 서버와 맞춘 기록(바탕). ★ 늘 '서버에 있는 그 판의 내용'이어야 함
   sb-synp  = {v, o 번호, j} 지금 올리는 중인 것. 답을 받으면 지움. 답을 못 받고 끊겼는데 사실은 올라갔을 때, 다음에 받은 판의 h에 이 번호가 있으면 이것을 바탕으로 삼음(내가 올린 것을 다른 기기가 고친 것으로 잘못 보지 않게)
   sb-synl  = 두 기기에서 다르게 고친 것의 목록. 모두 이 기기만의 것이라 기록 파일에 넣지 않음

   맞추는 법: 서버의 새 판(R)을 받아, 바탕(B)과 견주어 이 기기에서 바뀐 것(L)과 다른 기기에서 바뀐 것을 항목마다 합침(merge3). 지운 것은 바탕에는 있는데 없어진 것이라 되살아나지 않음.
   같은 칸을 양쪽에서 다르게 고쳤으면 나중에 고친 쪽을 남기고, 남기지 않은 값도 목록에 두어 바꿀 수 있게 함. 한쪽이 지우고 한쪽이 고쳤으면 남김.
   올릴 때는 '내가 본 판' 위에만 올라감(서버가 견줌). 그 사이 다른 기기가 올렸으면 받아서 다시 합침.
   ★ 지킬 것: ① 기록(S·spends·cats)을 먼저 저장하고 바탕을 나중에 저장(거꾸로면 도중에 꺼졌을 때 지운 것으로 잘못 봄) ② 저장이 안 되는 상태(badK)이거나 연습 중(TUT)이거나 다른 창이 쓰는 중이면 아무것도 하지 않음 ③ 한꺼번에 많이 없어지는 일은 묻지 않고 퍼뜨리지 않음(isBulk) */
(root=>{'use strict';
/* 자료의 모양이 바뀌면 하나 올림: 옛 앱이 새 모양을 망가뜨리지 않게, 더 큰 수를 받은 기기는 맞추기를 멈추고 새 버전을 받게 함 */
const DV=1;
/* ══ 1. 합치기(화면과 상관없는 셈) ══ */
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),A=Array.isArray;
/* 열쇠 순서와 상관없이 같은지 견주는 글 */
const cj=v=>v===undefined?'u':v===null||typeof v!=='object'?JSON.stringify(v):A(v)?'['+v.map(cj).join()+']':'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+cj(v[k])).join()+'}';
const pth=p=>p.map(x=>typeof x==='object'?'#':x).join('/');
/* ATOM 쪼개지 않고 통째로 한쪽을 남기는 것(안의 값이 서로 맞물림). HUSH 앱이 스스로 만드는 것이라 목록에 적지 않는 것 */
const ATOM=/^S\/(bal|per|annFix|lastFill)$|^S\/(balH|annH|hist|close|payCr|crPre)\/[^/]+$|\/ms$|^S\/(fixed|income)\/#\/(w|wh|wx|dh|eh)$/,
 HUSH=/^S\/(balH|annH|hist|close|annBase|annIn|annInD|annPre|lastPm|lastFill|clTo|lkz|mvd|mvOff|cbk|crOff|paySide|planV|gen|demo|crPre)(\/|$)|\/(o|ms|cl)$/;
/* 순서 합치기: 한쪽만 순서를 바꿨으면 그 순서를 따르고, 다른 쪽에만 있는 것은 거기서 바로 앞에 있던 것 뒤에 끼움 */
function order(b,l,r,keep){const L=l.filter(k=>keep.has(k)),R=r.filter(k=>keep.has(k)),iL=new Set(L),iR=new Set(R),c=k=>iL.has(k)&&iR.has(k),B=b.filter(c),q=x=>x.filter(c).filter(k=>B.includes(k)).join('\n'),same=L.length>400||R.length>400?(()=>{const z=new Set(B),j=x=>x.filter(k=>z.has(k)).join('\n');return j(L)===B.join('\n')})():q(L)===B.join('\n'),P=same?R:L,Z=same?L:R,iP=new Set(P),after=new Map(),head=[];let at=null;
 for(const k of Z){if(iP.has(k))at=k;else if(at===null)head.push(k);else{if(!after.has(at))after.set(at,[]);after.get(at).push(k)}}
 const out=[...head];for(const k of P){out.push(k);if(after.has(k))out.push(...after.get(k))}return out}
/* B 바탕, L 이 기기, R 다른 기기. w 'L'이면 같은 칸이 어긋날 때 이 기기 것을 남김. log에 어긋난 것 {p 자리, k 남긴 값, z 남기지 않은 값, del} */
function merge3(B,L,R,w,log=[]){
 const pick=(l,r)=>w==='L'?l:r;
 const val=(b,l,r,p)=>{const a=cj(l),c=cj(r);if(a===c)return l;const d=cj(b);if(d===a)return r;if(d===c)return l;const P=pth(p),at=ATOM.test(P);
  if(!at&&A(l)&&A(r)&&(b===undefined||A(b))){const all=[...(b||[]),...l,...r];
   if(all.every(x=>isO(x)&&typeof x.id==='string'))return list(b||[],l,r,p);
   if(all.every(x=>typeof x==='string'))return set(b||[],l,r)}
  if(!at&&isO(l)&&isO(r))return p.length>1&&typeof p[p.length-1]==='object'?rec(isO(b)?b:{},l,r,p):obj(isO(b)?b:{},l,r,p);
  if(l===undefined||r===undefined)return l===undefined?r:l;
  const k=pick(l,r);if(!HUSH.test(P))log.push({p,k,z:pick(r,l)});return k};
 const obj=(b,l,r,p,no)=>{const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){if(no&&no.includes(k))continue;const v=val(b[k],l[k],r[k],[...p,k]);if(v!==undefined)o[k]=v}return o};
 /* 기록 하나. 날짜(해·달·날·시각)는 섞이지 않게 묶어서 한쪽 것 */
 const DT=['y','m','d','h'],rec=(b,l,r,p)=>{if(l.y===undefined||r.y===undefined)return obj(b,l,r,p);const g=x=>{const o={};DT.forEach(k=>{if(x[k]!==undefined)o[k]=x[k]});return o},o=obj(b,l,r,p,DT),a=cj(g(l)),c=cj(g(r)),d=cj(g(b));let t=g(l);
  if(a!==c){if(d===a)t=g(r);else if(d!==c){t=pick(g(l),g(r));if(['y','m','d'].some(k=>l[k]!==r[k]))log.push({p:[...p,'날짜'],k:t,z:pick(g(r),g(l))})}}return{...o,...t}};
 const set=(b,l,r)=>{const iB=new Set(b),iL=new Set(l),iR=new Set(r),keep=new Set([...l,...r].filter(k=>iL.has(k)&&iR.has(k)||!iB.has(k)));return order([...iB],[...iL],[...iR],keep)};
 const list=(b,l,r,p)=>{const M=x=>new Map(x.map(e=>[e.id,e])),mB=M(b),mL=M(l),mR=M(r),out=new Map();
  for(const id of new Set([...mL.keys(),...mR.keys()])){const x=mB.get(id),y=mL.get(id),z=mR.get(id),q=[...p,{i:id}];
   if(y&&z)out.set(id,val(x,y,z,q));else{const o=y||z;if(!x)out.set(id,o);else if(cj(x)!==cj(o)){out.set(id,o);log.push({p:q,k:o,z:null,del:1})}}}
  return order([...mB.keys()],[...mL.keys()],[...mR.keys()],new Set(out.keys())).map(id=>out.get(id))};
 const T=[val(B[0],L[0],R[0],['S']),val(B[1],L[1],R[1],['sp']),val(B[2],L[2],R[2],['ct'])];
 return cj(L)===cj(B)||cj(R)===cj(B)?T:mend(B,L,R,/* 받은 기록(R)은 바탕이 되므로 고치지 않게 베껴서 */JSON.parse(JSON.stringify(T)),w)}
/* 합친 뒤 서로 가리키는 것이 끊어지지 않게 손봄. 한쪽에서 지운 유형·결제 방법·계좌를 다른 쪽에서 새로 쓰고 있으면 되살리고, 하나만 있어야 하는 역할은 하나로 */
function mend(B,L,R,T,w){const[S,sp,ct]=T;
 if(A(S.close)===false&&!isO(S.close))delete S.close;
 sp.forEach(x=>{if(x.c&&!ct.includes(x.c)){ct.push(x.c);const s=[L,R].find(t=>t[2].includes(x.c));if(s&&A(s[0].ess)&&s[0].ess.includes(x.c)&&A(S.ess)&&!S.ess.includes(x.c))S.ess.push(x.c)}});
 const G=[t=>t[1],t=>t[0].fills||[],t=>t[0].fixed||[],t=>t[0].income||[],t=>t[0].incX||[]];
 /* 바탕에 없었거나 바뀐 항목(= 어느 한쪽이 새로 쓴 것) */const fresh=G.flatMap(g=>{const m=new Map(g(B).map(x=>[x.id,x]));return g(T).filter(x=>{const o=m.get(x.id);return!o||cj(o)!==cj(x)})});
 const env=id=>{if(!id||typeof id!=='string'||S.envs.some(e=>e.id===id))return;for(const t of[L,R]){const e=(t[0].envs||[]).find(e=>e.id===id);if(e){S.envs.push({...e,...(e.k==='sal'||e.k==='allow'||e.k==='annual'?{k:'set'}:{})});return}}};
 const pay=p=>{if(!p||!A(S.pays)||S.pays.includes(p))return;for(const t of[L,R])if((t[0].pays||[]).includes(p)){S.pays.push(p);const e=(t[0].payEnv||{})[p];if(e){(S.payEnv=S.payEnv||{})[p]=e;env(e)}return}};
 if(A(S.envs)){fresh.forEach(x=>{pay(x.pm);['ac','env','fr','from','to'].forEach(k=>env(x[k]))});Object.entries(S.payEnv||{}).forEach(([p,e])=>{if((B[0].payEnv||{})[p]!==e)env(e)});
  const one=k=>{const H=S.envs.filter(e=>e.k===k),n=t=>(t[0].envs||[]).filter(e=>e.k===k);if(H.length>1&&n(L).length<2&&n(R).length<2){const me=(n(w==='L'?L:R)[0]||{}).id,z=H.find(e=>e.id===me)||H[0];H.forEach(e=>{if(e!==z)e.k='set'})}
   if(!H.length&&(k==='sal'||n(L).length&&n(R).length)){const c=[...n(w==='L'?L:R),...n(L),...n(R)].map(x=>S.envs.find(e=>e.id===x.id)).filter(Boolean),e=c.find(e=>e.k==='set')||k==='sal'&&c[0];if(e)e.k=k}};['sal','allow','annual'].forEach(one)}
 (S.fixed||[]).forEach(x=>{if(x.t&&A(S.ftypes)&&!S.ftypes.includes(x.t))S.ftypes.push(x.t)});
 return[S,sp,ct]}
/* 바탕 없이 처음 합칠 때(양쪽에 따로 적던 기록이 있을 때): 수입·계좌·고정지출·연간 같은 설정은 R의 것을 쓰고, L의 지출·채움·그 달만의 수입과 지출을 더함.
   번호가 같으면 같은 기록이고, 내용이 다르면 R의 것을 남기고 L의 것은 dif에 적어 알림. 번호가 달라도 날짜·금액·유형·메모·결제 방법이 모두 같으면 같은 것을 양쪽에 적은 것으로 보아, 한쪽에 적힌 개수(많은 쪽)만큼만 남김. dup = 그렇게 하나로 본 건수 */
function join(L,R){const S=JSON.parse(JSON.stringify(R[0])),ct=[...R[2]],o={add:0,dup:0,dif:[]},E=new Map();(L[0].envs||[]).forEach(e=>{const m=(S.envs||[]).find(x=>x.id===e.id)||(S.envs||[]).find(x=>x.n===e.n);if(m)E.set(e.id,m.id)});
 L[2].forEach(c=>{if(!ct.includes(c)){ct.push(c);if((L[0].ess||[]).includes(c)&&A(S.ess))S.ess.push(c)}});
 const ann=new Set([...(S.annual||[]),...(S.annX||[])].map(x=>x.id)),fam=new Set((S.fam||[]).map(x=>x.id));
 const un=(l,r,key,fix,g)=>{const id=new Map(r.map(x=>[x.id,x])),C=new Map(),pl=x=>{const{o:_,...y}=x;return cj(y)};r.forEach(x=>{const k=key(x);C.set(k,(C.get(k)||0)+1)});l.forEach(x=>{if(id.has(x.id)){const k=key(x);if(C.get(k)>0)C.set(k,C.get(k)-1)}});
  const N=[];l.forEach(x=>{const y=id.get(x.id);if(y){if(pl(y)!==pl(x))o.dif.push({p:[...g,{i:x.id}],k:y,z:JSON.parse(JSON.stringify(x))});return}const k=key(x);if(C.get(k)>0){C.set(k,C.get(k)-1);o.dup++;return}N.push(fix(JSON.parse(JSON.stringify(x))))});o.add+=N.length;return[...r,...N]};
 const mp=(x,k)=>{if(!x[k])return;const e=E.get(x[k]);if(e)x[k]=e;else delete x[k]},day=x=>[x.y,x.m,x.d,x.a].join('|');
 const sp=un(L[1],R[1],x=>[day(x),x.c,x.t||'',x.pm||'',x.p?1:0].join('|'),x=>{if(x.pm&&A(S.pays)&&!S.pays.includes(x.pm)){S.pays.push(x.pm);const e=E.get((L[0].payEnv||{})[x.pm]);if(e)(S.payEnv=S.payEnv||{})[x.pm]=e}mp(x,'ac');if(x.ap&&!ann.has(x.ap))delete x.ap;if(x.who&&x.who!=='-'&&!fam.has(x.who))delete x.who;return x},['sp']);
 const f=(L[0].fills||[]).filter(x=>E.has(x.from)&&E.has(x.to));o.lost=(L[0].fills||[]).length-f.length;
 if(f.length||(S.fills||[]).length)S.fills=un(f,S.fills||[],x=>[day(x),E.get(x.from)||x.from,E.get(x.to)||x.to].join('|'),x=>{mp(x,'from');mp(x,'to');return x},['S','fills']);
 ['incX','annX'].forEach(k=>{if((L[0][k]||[]).length)S[k]=un(L[0][k],S[k]||[],x=>[day(x),x.n,x.in||0].join('|'),x=>{mp(x,'env');delete x.ap;return x},['S',k])});
 /* 메모장은 어느 쪽 글도 잃지 않게 이어 붙임 */const q=L[0].memo;if(q&&!(S.memo||'').includes(q))S.memo=S.memo?S.memo+'\n\n'+q:q;
 /* 살 것 목록은 두 쪽을 합침(같은 이름과 금액은 하나로) */if((L[0].wish||[]).length)S.wish=un(L[0].wish,S.wish||[],x=>[x.n,x.a].join('|'),x=>x,['S','wish']);
 return{T:[S,sp,ct],...o}}
/* a에서 b로 바뀔 때 없어지는 항목 수. isBulk = 평소에 하나씩 지우는 일로는 나오지 않을 만큼 한꺼번에 많이 없어짐(초기화, 옛 파일로 되살리기, 저장 공간이 지워짐) */
const KS=['fills','fixed','income','annual','annX','incX','envs','wish'],ids=T=>[...T[1].map(x=>'p'+x.id),...KS.flatMap(k=>(T[0][k]||[]).map(x=>k+x.id))];
/* 앱이 화면을 그리며 스스로 적어 두는 값만 다르면 올리지 않음(두 기기가 서로의 것을 고쳐 쓰며 끝없이 올리는 일이 없게). 다음에 진짜로 바뀐 것과 함께 올라감 */
const AUTO=['hist','annH','balH','gen','planV','annBase'],same=(a,b)=>{const z=T=>{const o={...T[0]};AUTO.forEach(k=>delete o[k]);return cj([o,T[1],T[2]])};return z(a)===z(b)};
const gone=(a,b)=>{const z=new Set(ids(b)),L=ids(a);return{n:L.filter(k=>!z.has(k)).length,t:L.length}},isBulk=g=>g.n>=20||g.n>=5&&g.n>=g.t*.3;

/* 서버의 거절(401)을 등록이 끊긴 것으로 볼지 (12.20-336). a 처음 거절당한 때, n 그 뒤로 이어진 거절 횟수. 서버의 값(OWNER)을 바꾸거나 새 코드를 올린 뒤 몇 분은 옛 판이 답하는 서버가 섞여 있어, 방금 등록한 기기도 한두 번 거절당할 수 있음.
   그래서 10분 넘게, 세 번 넘게 이어 거절당하고 그 사이 한 번도 받아 준 적이 없을 때만 끊긴 것으로 봄. 막는 일은 어차피 서버가 하므로 기기 쪽이 늦게 알아도 새는 것은 없음 */
const isCut=(a,n,now)=>n>=3&&now-a>=600000;

/* ══ 2. 열쇠와 암호 ══ */
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ',te=new TextEncoder(),td=new TextDecoder(),C=()=>root.crypto,sub=()=>root.crypto.subtle;
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rnd=n=>C().getRandomValues(new Uint8Array(n));
/* 마지막 글자는 잘못 적었는지 보는 글자. 헷갈리는 글자(O·I·L)는 0·1로 읽음 */
const chk=s=>AB[[...s].reduce((n,c,i)=>n+AB.indexOf(c)*(i+1),0)%31],
 keyNew=()=>{const s=[...rnd(19)].map(b=>AB[b&31]).join('');return s+chk(s)},
 keyFix=t=>{const s=String(t||'').toUpperCase().replace(/[OＯ]/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');return s.length===20&&[...s].every(c=>AB.includes(c))&&chk(s.slice(0,19))===s[19]?s:''},
 keyShow=s=>s.match(/.{5}/g).join('-');
const sha=async s=>b64(new Uint8Array(await sub().digest('SHA-256',te.encode(s))));
async function derive(key){const k=await sub().importKey('raw',te.encode(key.slice(0,19)),'HKDF',false,['deriveBits']),d=async i=>b64(new Uint8Array(await sub().deriveBits({name:'HKDF',hash:'SHA-256',salt:te.encode('yudonomi-sync-1'),info:te.encode(i)},k,256))),reg=await d('reg');return{reg,enc:await d('enc'),fp:await sha(reg)}}
const aes=e=>sub().importKey('raw',unb(e),'AES-GCM',false,['encrypt','decrypt']),pipe=async(u,s)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
/* 잠그기와 풀기. ad = 그 덩어리가 무엇인지 묶어 두는 글(판 번호가 들어 있어, 서버가 옛 판을 새 판이라고 속이면 풀리지 않음) */
async function seal(e,o,ad){let u=te.encode(JSON.stringify(o)),z=0;if(root.CompressionStream)try{u=await pipe(u,new CompressionStream('gzip'));z=1}catch(_){}
 const iv=rnd(12),p=new Uint8Array(u.length+1);p[0]=z;p.set(u,1);const c=new Uint8Array(await sub().encrypt({name:'AES-GCM',iv,additionalData:te.encode(ad)},await aes(e),p)),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return b64(r)}
async function unseal(e,s,ad){const r=unb(s),p=new Uint8Array(await sub().decrypt({name:'AES-GCM',iv:r.slice(0,12),additionalData:te.encode(ad)},await aes(e),r.slice(12)));let u=p.slice(1);if(p[0]===1)u=await pipe(u,new DecompressionStream('gzip'));return JSON.parse(td.decode(u))}

const core={cj,same,merge3,join,gone,isBulk,isCut,order,keyNew,keyFix,keyShow,derive,seal,unseal,sha,b64,rnd,DV};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return}

/* ══ 3. 맞추기 ══ B = index.html이 넘겨주는 다리(syB) */
root.ydSync=B=>{
const $=B.$,esc=B.esc,LS=localStorage,rd=k=>{try{return JSON.parse(LS.getItem(k))}catch(_){return null}},wr=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const st=()=>rd('sb-sync')||{},up=o=>{const s=rd('sb-sync');if(!s)return;for(const k in o)if(o[k]===undefined)delete s[k];else s[k]=o[k];wr('sb-sync',s)},reg=()=>!!st().d,
 base=()=>{const b=rd('sb-syncb');return b&&A(b.j)?b:null},setB=(v,j,h,w)=>wr('sb-syncb',{v,j,h:h||[],w:w||0}),offP=()=>LS.removeItem('sb-synp'),offB=()=>{LS.removeItem('sb-syncb');offP()},
 cur=()=>JSON.parse(JSON.stringify([B.S,B.spends,B.cats])),lg=()=>rd('sb-synl')||[];
let on1=0,again=0,tm=0,err='',wt=0,LD=null,LDe='',mv=-1e6,mute=0,bz=0,hj=null;/* err 마지막 어긋남: net·srv·closed·big·quota·lock·auth. mv 마지막으로 손댄 때. mute 받은 기록을 넣는 중(내가 고친 것으로 세지 않음). bz 받을 것이 있는데 적는 중이라 기다림. hj 통째로 바꾸기 전 모습 */
const post=async(p,b,ka)=>{const s=st(),c=new AbortController,h=setTimeout(()=>c.abort(),20000),x=JSON.stringify({d:s.d,k:s.k,...b});try{const r=await fetch(B.PU+'/s/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:x,signal:c.signal,...(ka&&x.length<60000?{keepalive:true}:{})});/* 200인데 글이 온전하지 않으면 끊긴 것(빈 서버로 잘못 보지 않게) */const j=await r.json().catch(e=>{if(r.ok)throw e;return{}});if((r.status===200||r.status===409)&&p!=='reg'&&st().nn)up({na:undefined,nn:undefined});return{s:r.status,j,d:s.d}}catch(_){throw Error('net')}finally{clearTimeout(h)}};
/* 401을 받았을 때. 그 사이 새로 등록했으면(다른 표로 물은 옛 요청의 답) 아무것도 하지 않음. 끊긴 것이면 true, 아직 모르면 조금 뒤에 다시 물음(err 'auth') */
const deny=d=>{const s=st(),t=Date.now();if(!s.d||s.d!==d)throw Error('idle');const a=s.na&&s.na<=t?s.na:t,n=(s.nn||0)+1;if(isCut(a,n,t)){cutOff();return true}up({na:a,nn:n});throw Error('auth')};
const ad=v=>'yd1|'+v,open=q=>unseal(st().e,q.b,ad(q.v)).catch(()=>{throw Error('lock')});
const idle=()=>!reg()||st().m!=='on'||B.TUT||B.FRZ,/* 고르시기를 기다리며 멈춘 것인지. 기다리는(await) 사이에 멈출 수 있어 그때마다 다시 봄 */held=()=>{const z=st().pz;return!!z&&z!=='old'},vis=()=>document.visibilityState==='visible';
/* 언제 다시 볼지: 바뀐 것이 있으면 곧(0.9초), 앱을 쓰는 중이면 5초, 두고만 있으면 15초(12.20-367. 전에는 25초와 2분이라 다른 기기에서 고친 것이 늦게 보였음), 가려져 있으면 다시 보일 때 */
function plan(ms){clearTimeout(tm);if(!vis()||!reg()||st().m!=='on')return;if(idle()){/* 연습 중이거나 다른 창이 쓰는 중: 보내지 않고, 끝났는지만 봄 */tm=setTimeout(run,3000);return}tm=setTimeout(run,ms!==undefined?ms:err?30000:performance.now()-mv<180000?5000:15000)}
async function run(q){if(idle()){plan();return}if(on1){again=1;return}if(bz&&B.busy(performance.now()-mv)){plan(1500);return}bz=0;on1=1;again=0;clearTimeout(tm);let nx;const e0=err;draw();
 try{if(B.bad())throw Error('quota');const b=base();/* 화면을 닫는 때(q)에는 받을 틈이 없으니 올리기만 함 */nx=await(q===1&&b&&!st().pz&&!rd('sb-synp')?push(b.v,0,1):step());err=''}catch(e){if(e.message!=='idle')err=['net','lock','closed','big','quota','srv','auth'].includes(e.message)?e.message:'srv';if(err==='srv'&&e.message!=='srv')console.warn('sync',e)}
 on1=0;draw();if(e0!==err)B.ntView();plan(again?300:nx)}
/* 한 번 맞추기. 돌려주는 수 = 그만큼 뒤에 다시 */
async function step(){if(held())return;let b0=base();const r=await post('get',{v:b0?b0.v:0});if(idle()||held())return;
 if(r.s===401){deny(r.d);return}if(r.s===404)throw Error('closed');if(r.s!==200)throw Error('srv');const q=r.j;
 if(q.g){if(b0){/* 다른 기기에서 서버 기록을 지움 */offB();up({m:'off',pz:undefined});say('다른 기기에서 서버의 기록을 지우고 동기화를 껐습니다. 이 기기의 기록은 그대로 있습니다.');return}return first(q.v)}
 if(!q.v)return b0?halt('back'):first(0);
 if(b0&&q.v===b0.v)return push(b0.v);
 if(b0&&q.v<b0.v)return halt('back');
 const R=await open(q);if(R.dv>DV)return halt('old');if(!A(R.j)||!isO(R.j[0])||!A(R.j[1])||!A(R.j[2]))throw Error('lock');
 if(idle()||held())return;if(B.busy(performance.now()-mv)){bz=1;return 1500}
 const sp=rd('sb-synp');if(sp&&A(sp.j)&&A(R.h)&&R.h.includes(sp.o)&&(!b0||sp.v>b0.v))b0={v:sp.v,j:sp.j,h:[]};
 /* 여기부터 저장까지는 끊기지 않고 한 번에 */
 const L=cur();if(!b0){if(!B.own()){putIn(R.j,q.v,R);up({pz:undefined});B.toast(R.n?`${R.n}의 기록을 받았습니다`:'기록을 받았습니다');return push(q.v)}
  if(same(L,R.j)){setOk(q.v,R);done();return}return halt('ask')}
 const log=[],w=(st().lt||0)>=(R.t||0)?'L':'R',M=cj(L)===cj(b0.j)?R.j:merge3(b0.j,L,R.j,w,log);
 if(isBulk(gone(R.j,M))&&!st().bk)return halt('bulk');
 const g=gone(L,M),al=(R.w||0)>b0.v;if(isBulk(g)||al&&cj(M)!==cj(L)){B.keepB({j:JSON.stringify(L)},'다른 기기의 변경 받기');say((al?`${R.n||'다른 기기'}에서 고르신 대로 이 기기의 기록도 그 기기의 기록으로 바뀌었습니다.`:`다른 기기에서 기록 ${g.n}건을 한꺼번에 지워 이 기기에서도 빠졌습니다.`)+` 잘못된 일이면 설정 탭 → '앱' → '기록 저장과 되살리기'에서 30일 안에 되돌릴 수 있습니다.`)}
 if(cj(M)!==cj(L))putIn(M,q.v,R);else setOk(q.v,R);if(log.length)note(log,M);if(st().pz==='old')up({pz:undefined});return push(q.v)}
/* 받은 판을 바탕으로 적음. ★ 기록이 정말로 저장된 뒤에만(연습 중이거나 다른 창이 쓰는 중이면 저장이 안 됨). 바탕을 적지 못하면 멈춤 */
const setOk=(v,R)=>{if(B.TUT||B.FRZ)throw Error('idle');if(B.bad()||!setB(v,R.j,R.h,R.w))throw Error('quota');offP();up({rt:R.t||0})},
 /* 받은 기록 M을 넣고 바탕을 적음. 저장 공간이 거의 차서 기록만 들어가고 바탕은 못 적는 일이 없게, 바탕이 들어갈 자리(sb-synn)를 먼저 잡아 보고 시작함 */
 putIn=(M,v,R)=>{if(B.TUT||B.FRZ)throw Error('idle');if(!wr('sb-synn',{v,j:R.j,h:R.h}))throw Error('quota');try{take(M)}finally{LS.removeItem('sb-synn')}setOk(v,R)},take=M=>{mute=1;try{B.put(...JSON.parse(JSON.stringify(M)))}finally{mute=0}};
/* 서버가 비어 있을 때: 내 기록이 있는 기기만 처음 올림(예시 금액은 올리지 않음) */
function first(v){if(!B.own()){wt=1;return}wt=0;return push(v,1)}
async function push(v,f,ka){if(held())return;const L=cur(),b=base();if(!f&&b&&same(L,b.j)){done();return}if(b&&!f&&!st().bk&&isBulk(gone(b.j,L)))return halt('bulk');
 const s=st(),o=b64(rnd(6)),h=[...(b&&b.h||[]),o].slice(-30),w=s.bk?v+1:b&&b.w||0,tt=Math.max(s.lt||0,s.rt||0)||Date.now(),t=await seal(s.e,{a:'ydsync',dv:DV,t:tt,n:s.n||'',h,w,j:L},ad(v+1));if(t.length>1400000)throw Error('big');if(idle())return;
 if(!wr('sb-synp',{v:v+1,o,j:L}))throw Error('quota');const r=await post('put',{v,b:t},ka);/* 500대는 올라갔는지 알 수 없으므로 sb-synp를 남겨 둠. 그 사이 껐거나 연습을 시작했으면 다음에 이어짐 */if(r.s!==200&&r.s<500)offP();if(idle())return;if(r.s===401){deny(r.d);return}if(r.s===409)return 200+Math.random()*600;if(r.s===413||r.s===400)throw Error('big');if(r.s!==200)throw Error(r.s===404?'closed':'srv');
 if(!setB(r.j.v,L,h,w))throw Error('quota');offP();up({rt:tt});done();if(!same(cur(),L))return 500}
const done=()=>{wt=0;up({at:Date.now(),bk:undefined})},halt=k=>{up({pz:k});B.ntView();draw()};
/* 화면에 남겨 두는 한 줄(확인을 누를 때까지) */
const keepL=L=>{const n=L.length-300;if(n>0){L=L.slice(0,300);L[299]={t:Date.now(),x:`이 밖에도 다르게 고친 것이 ${n+1}건 더 있었습니다. 나중에 고친 쪽으로 남겼습니다.`}}wr('sb-synl',L)};
const say=t=>{const L=lg();L.unshift({t:Date.now(),x:t});keepL(L);B.toast(t);B.ntView();draw()};
/* 등록이 끊긴 기기: 표와 암호 열쇠를 지우고 메뉴도 없앰. 기록은 그대로 둠 */
function cutOff(me){['sb-sync','sb-syncb','sb-synl','sb-synp','sb-synn'].forEach(k=>LS.removeItem(k));clearTimeout(tm);const e=$('seSy'),w=B.WD;if(e)e.remove();delete B.HX.sy;B.sfx();txt();B.ntView();if(!me)B.ask('이 기기의 등록이 끊겼습니다',`<p class="sub">다른 기기에서 이 기기의 등록을 끊었거나 서버의 열쇠가 바뀌었습니다. 지금까지의 기록은 이 기기에 그대로 있습니다.${w?' 넓은 화면은 꺼지고 휴대폰 모양으로 나옵니다.':''}</p>`,'확인',()=>{})}

/* ── 다르게 고친 것 ── */
const FN={a:'금액',t:'메모',c:'지출 유형',pm:'결제 방법',ac:'계좌',n:'이름',d:'날',날짜:'날짜',p:'지출 예정',env:'계좌',k:'역할',m:'달',in:'수입·지출',who:'누구 것인지',bn:'할인·덤',ue:'끝나는 달',ev:'주기',ef:'주기',from:'보내는 계좌',to:'받는 계좌',mv:'돈의 종류',fr:'보내는 계좌',wg:'묶음',wo:'체크'},
 GN={wish:'살 것 목록',fills:'채움',fixed:'고정지출',income:'월 수입',incM:'달별 수입',incX:'별도 수입',annual:'연간 항목',annX:'연간 별도 항목',envs:'계좌',bal:'기준일 통장에 있던 돈',per:'기간',payCr:'카드 결제일',payEnv:'결제 방법의 계좌',spX:'쓸 돈에 넣을 계좌',fxAm:'이 달 금액',fxOk:'나갔는지 표시',annDn:'다 냈음 표시',annFix:'실제 잔액과 맞춘 금액',memo:'메모장',fam:'가족',catWho:'유형마다 정한 사람',plan:'모으는 돈'};
const nmOf=(p,M)=>{const g=p[0]==='sp'?'지출':GN[p[1]]||'설정',i=p.find(x=>typeof x==='object');if(!i)return g+(p[1]==='incM'?` ${p[2]}`:'');const x=(p[0]==='sp'?M[1]:M[0][p[1]]||[]).find(x=>x.id===i.i);return x?`${g} ${x.y?`${x.m}/${x.d} `:''}${x.n||x.t||x.c||''}${x.a&&p[p.length-1]!=='a'?' '+B.won(x.a):''}`:g},
 vl=(v,f)=>v===undefined||v===null||v===''?'없음':f==='날짜'?`${v.m}월 ${v.d}일`:typeof v==='number'&&/^(a|bn)$/.test(f)?B.won(v):typeof v==='object'?'':f==='memo'?(t=>t.length>20?t.slice(0,20)+'…':t)(v.trim().replace(/\s+/g,' '))||'없음':/^(ac|env|from|to|fr)$/.test(f)?B.envName(v)||'':f==='wg'?{b:'살 것',w:'사고 싶은 것',e:'그 밖에 쓸 돈'}[v]||'':f==='wo'?v?'체크함':'체크 안 함':String(v);
function note(log,M){const L=lg();log.forEach(o=>{const f=o.p[o.p.length-1],n=nmOf(o.p,M);if(o.del)L.unshift({t:Date.now(),x:`${n}: 한쪽에서 지웠지만 다른 쪽에서 고쳐서 남겨 두었습니다.`,p:o.p,del:1,b:'지우기'});
  else{const F=typeof f==='string'&&o.p.some(x=>typeof x==='object')?FN[f]||'':'',num=o.p[1]==='incM'||o.p[1]==='fxAm'||o.p[1]==='plan'?'a':f,ok=v=>o.p[1]==='fxOk'&&v?v==='n'?'안 나갔음':v==='x'?'이번에는 안 나감':'나갔음':vl(v,num),z=ok(o.z),k=ok(o.k);L.unshift({t:Date.now(),x:`${n}: 두 기기에서 ${F?`${F}${B.josa(F,B.eul)} `:''}다르게 고쳐, 나중에 고친 ${k?`'${k}'${B.josa(k,B.ro)} `:'쪽으로 '}남겼습니다.${o.p[1]==='bal'||o.p[1]==='annFix'?" 통계 탭 '잔액·계좌'에서 실제 잔액과 맞는지 한 번 봐 주세요.":''}`,p:o.p,z:o.z,b:z?`'${z}'${B.josa(z,B.ro)} 바꾸기`:'다른 쪽 값으로 바꾸기'})}});
 keepL(L);B.ntView();draw()}
/* 처음 합칠 때 번호는 같은데 내용이 다른 기록: 서버의 것을 남기고 이 기기의 값을 적어 둠 */
function noteJ(D,M){const L=lg();D.forEach(o=>{const K=[...new Set([...Object.keys(o.k),...Object.keys(o.z)])].filter(k=>!['id','o','h','y','m','d'].includes(k)&&cj(o.k[k])!==cj(o.z[k])),d=['y','m','d'].some(k=>o.k[k]!==o.z[k]),t=[...(d?[`날짜 '${vl(o.z,'날짜')}'`]:[]),...K.map(k=>`${FN[k]||'그 밖의 칸'} '${vl(o.z[k],k)||'다름'}'`)].join(', ');
 L.unshift({t:Date.now(),x:`${nmOf(o.p,M)}: 두 기록의 내용이 달라 서버의 것을 남겼습니다. 이 기기에는 ${t}${B.josa(t.replace(/'$/,''),B.ro)} 적혀 있었습니다.`,p:o.p,z:o.z,b:'이 기기의 것으로 바꾸기'})});keepL(L)}
/* 남기지 않은 값으로 바꾸기 */
function swap(i){const L=lg(),o=L[i];if(!o||!o.p)return;const M=cur();let r=o.p[0]==='sp'?M[1]:o.p[0]==='ct'?M[2]:M[0];const P=o.p.slice(1);let ok=1;
 for(let j=0;j<P.length;j++){const k=P[j],last=j===P.length-1;if(typeof k==='object'){const q=r.findIndex(x=>x.id===k.i);if(q<0){ok=0;break}if(last){if(o.del)r.splice(q,1);else r[q]=o.z}else r=r[q]}else if(last){if(k==='날짜')Object.assign(r,o.z);else if(o.z===undefined||o.z===null)delete r[k];else r[k]=o.z}else{if(!r[k]){ok=0;break}r=r[k]}}
 L.splice(i,1);wr('sb-synl',L);if(ok){B.put(...M);B.toast(o.del?'지웠습니다':'바꿨습니다')}else B.toast('그 기록이 이미 없습니다');B.ntView();draw()}

/* ══ 4. 화면 ══ */
{const e=document.createElement('style');e.textContent=`.syc{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:12px 0}.syc section{background:var(--s2,var(--s1));border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column}.syc h4{margin:0 0 6px;font-size:16px}.syc ul{margin:0 0 8px;padding-left:18px;font-size:14px;line-height:1.5}.syc li{margin:3px 0;word-break:keep-all}.syc .syp{margin:4px 0 0;font-size:13px;font-weight:700;color:var(--ink)}.syc .go{margin-top:auto}
.syk{font-variant-numeric:tabular-nums;letter-spacing:.04em}.syk.big{font-size:19px;font-weight:700;text-align:center;padding:14px 6px;border:1px solid var(--line);border-radius:14px;margin:10px 0;user-select:all;-webkit-user-select:all}.syf{font-size:13px;line-height:1.6;overflow-wrap:anywhere;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin:8px 0;user-select:text;-webkit-user-select:text}
.syl .duer>span,#syDv .duer>span{white-space:normal;overflow:visible;font-weight:500}.syl .duer small,#syDv .duer small{display:block;color:var(--mut);font-size:12px}#syDv .duer>span b{display:inline}.syl .duer .essb,#syDv .essb{flex:none}`;document.head.append(e)}
const p=(t,c='sub')=>`<p class="${c}" style="margin:4px 0 8px">${t}</p>`,bt=(k,t,c='ghost')=>`<button type="button" class="${c}" data-sy="${k}">${t}</button>`,
 when=t=>{const m=Math.floor((Date.now()-t)/60000);if(m<1)return'방금';if(m<60)return m+'분 전';const d=new Date(t),n=new Date(),h=d.getHours(),x=`${h<12?'오전':'오후'} ${h%12||12}:${String(d.getMinutes()).padStart(2,'0')}`;return d.toDateString()===n.toDateString()?x:`${d.getMonth()+1}월 ${d.getDate()}일 ${x}`};
const PZ={ask:['기록 고르기','이 기기와 서버에 서로 다른 기록이 있습니다. 어떻게 할지 고르시기 전에는 어느 쪽도 바꾸지 않습니다.'],bulk:['지운 기록 확인','이 기기에서 많은 기록이 한꺼번에 없어졌거나 바뀌었습니다. 다른 기기에도 똑같이 할지 고르실 때까지 맞추기를 멈췄습니다.'],back:['서버 기록 확인','서버에 있는 기록이 없어졌거나 이 기기가 알던 것보다 오래됐습니다. 고르시기 전에는 바꾸지 않습니다.'],old:['새 버전 받기',"다른 기기가 더 새 버전의 유돈노미를 씁니다. 설정 탭 → '앱' → '앱 버전'에서 '최신 버전 받기'를 눌러 주세요. 그때까지 이 기기의 기록은 이 기기에만 있습니다."]},
 ER={auth:'서버가 이 기기의 등록을 아직 확인하지 못했습니다. 서버의 값을 방금 바꾸셨으면 몇 분 안에 저절로 이어집니다. 열쇠를 새로 만드셨으면 새 열쇠를 넣어 주세요. 기록은 이 기기에 그대로 있습니다.',net:'인터넷에 연결되면 저절로 맞춥니다. 그동안 적으신 기록은 이 기기에 있습니다.',srv:'서버가 잠시 답하지 않습니다. 조금 뒤에 다시 맞춥니다.',closed:'서버에서 동기화가 꺼져 있습니다. 서버의 변수 OWNER를 확인해 주세요.',big:'기록이 너무 커서 올리지 못했습니다. 이 기기의 기록은 그대로 있습니다.',quota:'이 기기의 저장 공간이 가득 차 맞추기를 멈췄습니다.',lock:'서버의 기록을 이 기기의 열쇠로 풀지 못했습니다. 이 기기의 기록은 그대로 있습니다.'};
/* 장단점(고르는 창). 두 쪽을 같은 크기로 놓고, 어느 쪽도 미리 골라 두지 않음 */
const PROS=[['off','이 기기에서만 쓰기',['기록이 기기 밖으로 나가지 않습니다.','인터넷과 열쇠가 필요 없습니다.'],['다른 기기에서는 보이지 않습니다. 옮기려면 파일로 저장해 되살려야 합니다.','기기를 잃거나 고장 나면 마지막으로 저장한 파일까지만 되살릴 수 있습니다.']],
 ['on','동기화하기',['한쪽에서 적으면 다른 기기에도 나타납니다. 앱을 열어 두면 30초쯤 안에, 닫아 두었으면 다음에 열 때 맞춥니다.','기기 하나를 잃어도 기록이 다른 기기에 남습니다.','서로 다른 때 따로 적은 기록도 합쳐집니다.'],['기록이 보관되는 곳이 서버 한 곳 더 늘어납니다. 이 기기에서 암호로 잠가 올리므로 서버에서는 내용을 읽을 수 없습니다.','열쇠나 잠금이 풀린 기기가 남의 손에 들어가면 기록을 볼 수 있습니다.','열쇠를 잃으면 새 기기를 더할 수 없습니다. 열쇠와 모든 기기를 함께 잃으면 서버의 기록은 누구도 풀 수 없습니다.']]];
const chooseH=()=>p('고르시기 전에는 기록을 보내지 않습니다. 언제든 여기에서 다시 바꿀 수 있습니다.')+`<div class="syc">${PROS.map(([k,n,g,b])=>`<section><h4>${n}</h4><p class="syp">좋은 점</p><ul>${g.map(x=>`<li>${x}</li>`).join('')}</ul><p class="syp n">아쉬운 점</p><ul>${b.map(x=>`<li>${x}</li>`).join('')}</ul>${bt('m-'+k,n+(st().m===k?' (지금 쓰는 방법)':''),'go')}</section>`).join('')}</div>`+p("동기화를 끌 때는 서버에 남은 기록을 지울지 다른 기기를 위해 둘지 고릅니다. 어느 쪽이든 기기에 있는 기록은 지워지지 않습니다. 한 달에 한 번 '기록을 파일로 저장'은 어느 쪽에서나 권합니다."+(B.WD?' 지금 보시는 넓은 화면도 어느 쪽에서나 그대로입니다.':''),'note');
const choose=()=>B.openPop('기록을 어디에 둘까요?',chooseH(),'sySum','sy','');
/* 멈췄을 때 고르는 단추. 무엇을 고르든 바뀌기 전 기록을 이 기기에 30일 남겨 둠 */
function pzH(){const k=st().pz,o=PZ[k];if(!o)return'';if(k==='old')return p(o[1]);const L=cur(),n=L[1].length+'건';
 return p(o[1])+(k==='ask'?bt('j-join','두 기록 합치기','go')+p(`이 기기의 지출·채움을 서버의 기록에 더합니다. 똑같은 기록은 하나로 세고, 같은 기록의 내용이 서로 다르면 서버의 것을 남기고 알려 드립니다. 월 수입, 계좌, 고정지출, 연간 항목은 서버의 것을 씁니다.`,'note')+bt('j-theirs','서버의 기록으로 바꾸기')+p(`이 기기의 지금 기록(지출 ${n})은 30일 동안 '기록 저장과 되살리기'에 남습니다.`,'note')+bt('j-mine','이 기기의 기록으로 바꾸기')+p('다른 기기의 기록도 이 기기의 기록으로 바뀝니다. 다른 기기의 지금 기록은 그 기기에 30일 동안 남습니다.','note')
  :bt('j-theirs',k==='bulk'?'없어지기 전 기록으로 되돌리기':'서버의 기록 받기',k==='bulk'?'go':'ghost')+p(k==='bulk'?'마지막으로 맞춘 기록을 다시 받습니다. 이 기기의 지금 모습은 30일 동안 남습니다.':'서버에 있는 기록으로 바꿉니다. 이 기기의 지금 기록은 30일 동안 남습니다.','note')+bt('j-mine','이 기기의 지금 기록을 모두에 쓰기')+p('다른 기기에서도 똑같이 없어지거나 바뀝니다. 다른 기기의 지금 기록은 그 기기에 30일 동안 남습니다.','note'))+bt('m-off','이 기기는 동기화 끄기')}
/* 고르신 대로 함. 맞추는 중이면 끝나기를 기다렸다가 혼자서 함(on1). 기다리는 사이에 연습을 시작했거나 다른 창으로 옮겼으면 아무것도 바꾸지 않음 */
async function settle(k){for(let i=0;on1&&i<250;i++)await new Promise(f=>setTimeout(f,100));if(on1)return;on1=1;let m='';try{m=await pick(k)}catch(e){m=e.message==='idle'?'':e.message==='quota'?ER.quota:'서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요'}on1=0;if(m)B.toast(m);B.ntView();draw();run()}
async function pick(k){const r=await post('get',{v:-1}),q=r.j;if(idle())return'';if(r.s!==200)throw Error('srv');const has=q.v&&!q.g,R=has?await open(q).catch(()=>null):null;if(idle())return'';
 if(R&&R.dv>DV)return'다른 기기가 더 새 버전을 씁니다. 먼저 새 버전을 받아 주세요';
 /* 서버의 지금 판 위에 올림. 바탕을 서버의 내용으로 두고 bk를 켜서, 다른 기기가 통째로 바뀐 것을 알고 전의 기록을 남기게 함 */
 if(k==='mine'){if(R){if(!setB(q.v,R.j,R.h,R.w))throw Error('quota')}else offB();offP();hj=null;up({pz:undefined,bk:1,lt:Date.now()});B.closePop();if(!R)await push(q.v||0,1);return'이 기기의 기록을 올립니다'}
 if(!has)return'서버에 받을 기록이 없습니다';if(!R)return'서버의 기록을 열지 못했습니다';
 const L=cur();B.keepB({j:JSON.stringify(L)},k==='join'?'두 기록 합치기':'서버의 기록으로 바꾸기');const J=k==='join'?join(L,R.j):null;putIn(J?J.T:R.j,q.v,R);hj=null;up({pz:undefined,...(J?{lt:Date.now()}:{})});B.closePop();if(!J)return'서버의 기록으로 바꿨습니다';
 if(J.dif.length)noteJ(J.dif,J.T);return`${J.add}건을 더했습니다${J.dup?`. 똑같은 ${J.dup}건은 하나로 셌습니다`:''}${J.dif.length?`. 내용이 다른 ${J.dif.length}건은 알림에 적어 두었습니다`:''}${J.lost?`. 계좌가 달라 채움 ${J.lost}건은 더하지 못했습니다`:''}`}
/* 알림(지출 탭)에 낼 것: 멈춘 까닭과 아직 확인하지 않은 것 */
const nt=()=>{if(!reg()||B.TUT)return null;const s=st(),L=lg();if(!s.m)return['기록 둘 곳 고르기','',1,()=>p('이 기기에서만 쓰실지, 다른 기기와 맞추실지 골라 주세요. 고르시기 전에는 기록을 보내지 않습니다.')+bt('ch','장단점 보고 고르기','essb y')];
 if(s.m==='on'&&s.pz)return['동기화: '+PZ[s.pz][0],'',1,()=>pzH()];return L.length?['동기화에서 확인할 것',L.length+'건',L.length,()=>logH()]:null};
const logH=()=>{const L=lg();return L.length?`<div class="syl">${L.map((o,i)=>`<div class="duer" data-r="sy${o.t}${i}"><span>${esc(o.x)}<small>${when(o.t)}</small></span>${o.b?`<button type="button" class="essb" data-sy="w-${i}">${esc(o.b)}</button>`:''}</div>`).join('')}</div>`+bt('lgx','모두 확인했습니다'):''};
const stL=()=>{const s=st();return!s.m?'아직 고르지 않음':s.m==='off'?'이 기기에서만':s.pz?'멈춤':err?'기다리는 중':wt?'기록 기다리는 중':on1&&!s.at?'맞추는 중':s.at?when(s.at):'맞추는 중'};
/* bh 마지막에 그린 글. 달라진 것이 없으면 다시 그리지 않음(누르는 도중에 단추가 새것으로 바뀌면 그 누름이 사라짐. 창을 두 개 열어 두고 이 창으로 돌아와 처음 누를 때 그랬음, 12.20-336) */let bh='';function draw(){txt();const e=$('seSy');if(!e)return;$('seSyN').textContent=B.TUT?'':stL();const b=$('syBox');if(B.TUT){bh='';b.innerHTML=p('<b class="ink">방금 맞췄습니다.</b>')+bt('','지금 맞추기','go');return}if(!e.open)return;const s=st();
 const h=!s.m?p('이 기기에서만 쓰실지, 다른 기기와 맞추실지 아직 고르지 않으셨습니다. 고르시기 전에는 기록을 보내지 않습니다.')+bt('ch','장단점 보고 고르기','go'):
  s.m==='off'?p('<b class="ink">이 기기에서만 쓰고 있습니다.</b> 기록을 서버로 보내지 않습니다.')+bt('ch','장단점 보고 바꾸기','go')+bt('del','서버에 남은 기록 지우기'):
  (s.pz?pzH():p(err?ER[err]:wt?'서버에 아직 기록이 없습니다. 기록이 있는 기기에서 동기화를 켜시면 여기로 받습니다. 지금 보이는 예시는 올리지 않습니다.':s.at?`<b class="ink">${when(s.at)} 맞췄습니다.</b> 적으시면 저절로 올라가고, 다른 기기에서 적은 것도 저절로 받습니다.`:'맞추는 중입니다.')+bt('now','지금 맞추기','go'))+bt('off','동기화 끄기')+bt('ch','장단점 다시 보기');
 const H=h+(s.nn?bt('rk','열쇠 다시 넣기'):'')+(lg().length?'<p class="sgl">확인할 것</p>'+logH():'')+`<p class="sgl">등록한 기기</p><div id="syDv">${LD?LD.map(x=>`<div class="duer"><span>${esc(x.nm)}${x.id===s.d?' <b>(이 기기)</b>':''}<small>마지막으로 연결한 때: ${when(x.l)}</small></span><button type="button" class="essb" data-sy="c-${esc(x.id)}">등록 끊기</button></div>`).join(''):p(LDe||'불러오는 중입니다.','note')}</div>`+p("잃어버린 기기는 다른 기기에서 등록을 끊으면 더 맞춰지지 않습니다. 그 기기 안에 이미 있던 기록은 지우지 못하니, 휴대폰의 '나의 찾기'로도 잠가 주세요.",'note');if(H!==bh||!b.firstChild){bh=H;b.innerHTML=H}}
/* 기록 저장 칸의 한 줄은 고른 방법에 맞게 */
let tx0=null;function txt(){const e=document.querySelector('#seBk .sgi>.sub');if(!e)return;if(tx0===null)tx0=e.innerHTML.replace(/이 (?:컴퓨터|태블릿)/g,'이 휴대폰');const on=reg()&&st().m==='on',h=on?'기록은 등록한 기기들에 저장되고, 서버에는 암호로 잠근 것 하나만 있습니다. 한 달에 한 번 파일로도 저장해 두시면 잘못 지웠을 때 되살릴 수 있습니다.':B.dvT(tx0);if(e.innerHTML!==h)e.innerHTML=h}
let dt=0;async function devs(){LDe='';clearTimeout(dt);try{const r=await post('dev',{});if(r.s===401){deny(r.d);return}if(r.s!==200)throw 0;LD=await Promise.all(r.j.L.map(async x=>({...x,nm:await unseal(st().e,x.n,'nm|'+x.id).catch(()=>'이름을 읽지 못한 기기')})))}catch(e){LD=null;LDe='인터넷에 연결되면 목록이 나옵니다.';if(e.message==='auth'){LDe=ER.auth;dt=setTimeout(()=>{const e=$('seSy');if(e&&e.open&&vis())devs()},30000)}}draw()}
/* 설정 탭 '앱' 화면의 한 줄. 등록한 기기에서만 만들어 넣음 */
function row(){if($('seSy'))return;const d=document.createElement('details');d.className='sg';d.id='seSy';d.innerHTML='<summary id="sySum"><span class="m" style="width:auto">기기 간 동기화<br><small>휴대폰과 PC의 기록 맞추기</small></span><i class="hm" data-hb="sy" aria-hidden="true"></i><span class="io"></span><span class="num sub" id="seSyN"></span></summary><div class="sgi" id="syBox"></div>';$('seBk').after(d);
 d.addEventListener('toggle',()=>{if(d.open){draw();if(!B.TUT)devs()}});
 B.HX.sy={h:'기기 간 동기화',g:'edit',v:'p',n:'기기 간 동기화 보기',m:1,f:[['기기 간 동기화','#sySum'],['지금 상태와 단추','#syBox']],fc:[0,1],d:()=>`<p>등록한 기기끼리 기록을 맞추는 곳입니다. 등록한 기기에서만 보입니다.</p><ul>${PROS.map(([,n,g,b])=>`<li><b>${n}</b>: ${g[0]} ${b[0]}</li>`).join('')}<li><b>두 기기에서 같은 기록을 다르게 고쳤으면</b> 나중에 고친 쪽을 남기고 알려 드립니다. 다른 쪽 값으로 바꿀 수 있습니다.</li><li><b>동기화 끄기</b>: 이 기기만 끄거나, 서버의 기록을 지우고 모든 기기에서 끕니다. 기기에 있는 기록은 그대로입니다.</li><li><b>등록 끊기</b>: 잃어버린 기기가 더는 서버에 들어오지 못하게 합니다.</li></ul>`,
  t:()=>[B.seO('seSy','기기 간 동기화','오른쪽에 마지막으로 맞춘 때가 나옵니다.'),B.look('edit','#syBox','지금 상태를 보고 끄거나 켭니다','잃어버린 기기의 등록도 여기에서 끊습니다. 연습이라 지금은 눌리지 않습니다.')]};draw()}
/* '궁금하면'의 답 가운데 등록한 기기에서만 달라지는 것(질문 이름표 → 답) */
const faq=id=>{if(!reg())return'';const on=st().m==='on';return{'i-sync':`네. 이 기기는 등록되어 있어 다른 기기와 기록을 맞출 수 있습니다. 설정 탭 → '앱' → **'기기 간 동기화'** 에서 켜고 끕니다.\n두 기기에서 따로 적어도 합쳐지고, 같은 기록을 다르게 고쳤으면 나중에 고친 쪽을 남긴 뒤 알려 드립니다.`,
 'i-tablet':`네. 같은 주소를 인터넷 창에 넣으면 열립니다. 화면이 넓으면 한 탭의 화면들이 **나란히** 나옵니다.\n**태블릿**은 세로로 들면 두 칸에 메뉴가 아래, 가로로 들면 메뉴가 왼쪽에 놓이고, 큰 태블릿의 지출·통계 탭은 세 칸이 됩니다. 돌리시면 저절로 바뀝니다.\n등록한 기기끼리는 설정 탭 → '앱' → **'기기 간 동기화'** 로 기록을 맞출 수 있습니다.`,
 'x-top':B.NVL?`보고 있는 탭의 이름을 왼쪽 메뉴에서 **한 번 더** 누르시면 맨 위로 올라갑니다. 지출 탭의 달력처럼 그 탭의 다른 화면을 보고 계셨으면 첫 화면으로 돌아갑니다.\n휴대폰에서는 메뉴가 화면 맨 아래에 있습니다.`:'',
 'k-where':on?`등록한 **기기들 안에** 저장되고, 서버에는 암호로 잠근 것 하나만 있습니다. 여는 열쇠는 기기에만 있어 서버에서는 읽을 수 없습니다.\n기기와 열쇠를 모두 잃으면 되살릴 수 없으니 한 달에 한 번은 파일로도 저장해 두세요.`:'',
 'k-auto':on?`적는 즉시 이 기기에 저장되고, 등록한 다른 기기와 저절로 맞춰집니다. 잘못 지운 것도 함께 맞춰지므로, 한 달에 한 번은 **파일로도** 저장해 두세요.`:'',
 'v-where':on?`등록한 기기끼리 맞추려고 **암호로 잠근 기록**이 서버로 갑니다. 여는 열쇠는 기기 밖으로 나가지 않아 서버에서는 읽을 수 없습니다.\n그 밖에는 파일로 저장하거나 보내실 때만 밖으로 나갑니다. 설정 탭 → '앱' → '기기 간 동기화'에서 끄면 보내지 않습니다.`:''}[id]||''};

/* ── 등록 ── 앱 버전 줄을 일곱 번 누르면 나오는 창(index.html). 열쇠가 서버와 맞지 않으면 아무 일도 일어나지 않음 */
let nk='';const dn=()=>B.PCU?(B.TB?'태블릿':'PC'):B.IOS?(/iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)?'아이패드':'아이폰'):B.AND?(B.TB?'안드로이드 태블릿':'안드로이드 휴대폰'):'기기';
const regH=()=>p('등록 열쇠를 넣어 주세요.')+`<input class="memo syk" id="syKey" type="text" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="30" placeholder="20글자" aria-label="등록 열쇠"><input class="memo" id="syNm" type="text" maxlength="20" autocomplete="off" value="${esc(dn())}" aria-label="이 기기의 이름">`+bt('reg','등록하기','go')+`<p class="note" id="syMs" role="status"></p>`+bt('new','열쇠를 처음 만들기');
/* 이미 등록한 기기면 동기화 칸으로 감. 서버가 이어서 거절하는 중이면(열쇠를 새로 만들어 OWNER를 바꾼 때) 바로 새 열쇠를 넣을 수 있게 등록 창을 엶 */const register=()=>{if(reg()&&!st().nn){B.goSy();return}nk='';mk=0;B.openPop('기기 등록',regH(),'verSum','sy','')};
const newH=()=>p('<b class="ink">이 열쇠를 지금 적어 두세요.</b> 다른 기기를 등록할 때 씁니다. 앱은 열쇠를 저장하지 않아 다시 보여 드리지 못합니다.')+`<p class="syk big" id="syNew">${keyShow(nk)}</p>`+bt('cpk','열쇠 복사')+p("종이에 적거나 휴대폰의 '암호' 앱처럼 잠기는 곳에 두세요. 다른 사람에게 보내거나 대화에 붙여넣지 마세요.",'note')+bt('wrote','적어 두었습니다','go');
const fpH=(f,no)=>(no?p('서버가 이 열쇠를 받지 않습니다. 이미 등록한 기기가 있으면 그때 적어 둔 열쇠가 맞는지 먼저 봐 주세요.')+bt('again','열쇠 다시 넣기','go'):'')+p((no?'열쇠를 새로 만드셨으면 ':'서버가 아직 준비되지 않았습니다. ')+'서버(Cloudflare)의 설정에 아래 두 값을 넣고 배포한 뒤 다시 눌러 주세요. 이 값은 열쇠가 아니라서 알려져도 등록할 수 없습니다.')+`<p class="syf">이름 <b>OWNER</b><br>값 <b id="syFp">${f}</b></p>`+bt('cpf','값 복사')+bt('reg2','넣었습니다. 등록하기','go')+`<p class="note" id="syMs" role="status"></p>`;
let rk='',rn='',mk=0;/* mk 방금 만든 열쇠인지 */async function doReg(){const ms=t=>{const e=$('syMs');if(e)e.textContent=t};ms('확인하는 중입니다…');let d;try{d=await derive(rk)}catch(_){ms('이 브라우저에서는 등록할 수 없습니다');return}
 const id=b64(rnd(16)),k=b64(rnd(32));let r;try{r=await post('reg',{d:undefined,k:undefined,r:d.reg,id,h:await sha(k),n:await seal(d.enc,rn,'nm|'+id)})}catch(_){ms('서버에 닿지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}
 if(r.s===403||r.s===404){$('popB').innerHTML=fpH(d.fp,r.s===403&&!mk);return}if(r.s===507){ms('등록한 기기가 여덟 대입니다. 쓰지 않는 기기의 등록을 먼저 끊어 주세요');return}if(r.s!==200){ms('등록하지 못했습니다. 조금 뒤에 다시 해 주세요');return}
 rk=nk='';mk=0;if(!wr('sb-sync',{d:id,k,e:d.enc,x:id.replace(/[^a-z0-9]/gi,'').slice(0,2).toLowerCase()||'zz',n:rn,m:''})){ms('저장 공간이 없어 등록하지 못했습니다');return}offB();LS.removeItem('sb-synl');err='';LD=null;B.sfx();row();B.ntView();draw();choose()}
const name=n=>{rn=(n||'').trim().slice(0,20)||dn()};
/* 연결: 단추 한 곳에서 받음 */
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-sy]');if(!b||B.TUT)return;const k=b.dataset.sy;if(!k)return;
 if(k==='reg'){rk=keyFix($('syKey').value);if(!rk){$('syMs').textContent='열쇠가 맞지 않습니다. 20글자를 다시 봐 주세요';$('syKey').focus();return}name($('syNm').value);doReg()}
 else if(k==='reg2')doReg();else if(k==='again'){$('popB').innerHTML=regH()}else if(k==='new'){name($('syNm').value);nk=keyNew();mk=1;$('popB').innerHTML=newH()}
 else if(k==='wrote'){rk=nk;$('popB').innerHTML=p('등록하는 중입니다.')+'<p class="note" id="syMs" role="status"></p>';doReg()}
 else if(k==='cpk'||k==='cpf'){const t=k==='cpk'?keyShow(nk):$('syFp').textContent;try{await navigator.clipboard.writeText(t);B.toast('복사했습니다')}catch(_){B.toast('복사하지 못했습니다. 직접 적어 주세요')}}
 else if(k==='ch')choose();else if(k==='rk')register();
 else if(k==='m-on'){B.closePop();if(st().m!=='on'){up({m:'on',...keepZ()});err='';wt=0;run()}draw();B.ntView();B.goSy()}
 else if(k==='m-off'){B.closePop();up({m:'off',...keepZ()});clearTimeout(tm);draw();B.ntView();B.toast('이 기기에서만 씁니다')}
 else if(k==='now'){if(on1)return;await run();B.toast(err?'지금은 맞추지 못했습니다':st().pz?'먼저 고르실 것이 있습니다':'맞췄습니다')}
 else if(k==='off')B.openPop('동기화 끄기',p('어느 쪽을 고르셔도 기기에 있는 기록은 지워지지 않습니다.')+bt('m-off','이 기기만 끄기','go')+p('다른 기기는 계속 맞춰지고, 서버에는 잠근 기록이 남습니다. 다시 켜시면 그동안 달라진 것을 합칩니다.','note')+bt('del','서버 기록을 지우고 모두 끄기')+p('서버의 기록을 바로 지웁니다. 다른 기기도 다음에 열 때 꺼집니다. 서버 회사(Cloudflare)의 복구용 사본에는 잠긴 채로 7일(유료 요금제는 30일)까지 남을 수 있습니다.','note'),'sySum','sy','');
 else if(k==='del')B.ask('서버의 기록을 지울까요?','<p class="sub">서버에서 지우고 모든 기기의 동기화를 끕니다. 기기마다 있는 기록은 그대로 남습니다. 다른 기기가 아직 받지 못한 기록이 있으면 그 기기에는 나타나지 않습니다.</p>','서버에서 지우기',async()=>{const r=await post('del',{}).catch(()=>null);if(r&&r.s===401)try{deny(r.d);return}catch(_){}if(!r||r.s!==200){B.toast('지우지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}offB();up({m:'off',pz:undefined,at:undefined});B.closePop();draw();B.ntView();B.toast('서버의 기록을 지우고 동기화를 껐습니다')});
 else if(k==='lgx'){LS.removeItem('sb-synl');B.ntView();draw()}
 else if(k.startsWith('w-'))swap(+k.slice(2));else if(k.startsWith('j-')){b.disabled=true;await settle(k.slice(2));b.disabled=false}
 else if(k.startsWith('c-')){const id=k.slice(2),me=id===st().d,x=(LD||[]).find(x=>x.id===id)||{};B.ask(me?'이 기기의 등록을 끊을까요?':`'${esc(x.nm||'')}'의 등록을 끊을까요?`,`<p class="sub">${me?`이 기기에서 동기화 메뉴${B.WD?'와 넓은 화면이':'가'} 사라집니다. 기록은 이 기기에 그대로 남고, 다시 쓰시려면 열쇠가 필요합니다.`:'그 기기는 바로 서버에 들어오지 못합니다. 다시 쓰시려면 그 기기에서 열쇠로 새로 등록해야 합니다.'}</p>`,'등록 끊기',async()=>{const r=await post('cut',{id}).catch(()=>null);if(!r||r.s!==200){B.toast('끊지 못했습니다. 인터넷을 확인하고 다시 눌러 주세요');return}if(me)cutOff(1);else devs();B.toast('등록을 끊었습니다')})}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='syKey'){e.preventDefault();document.querySelector('[data-sy=reg]').click()}});
/* 끄거나 켤 때: 초기화나 되살리기를 한 뒤 아직 고르지 않으셨으면 그 멈춤은 남김(껐다 켜서 그냥 퍼지지 않게). 나머지는 다시 맞출 때 저절로 알게 됨 */
const keepZ=()=>st().pz==='bulk'&&base()?{}:{pz:undefined};
/* 기록이 저장될 때마다(index.html의 save). 앱이 스스로 다시 적은 것까지 오므로 0.9초 모아서 한 번에. 열 번 넘게 이어지면(두 기기가 서로 고쳐 쓰는 일이 생기면) 천천히 */
let P=[];const hook=()=>{if(mute||B.TUT||!reg())return;const s=st();if(performance.now()-mv<20000&&Date.now()-(s.lt||0)>500)up({lt:Date.now()});
 /* '되돌리기'로 통째로 바꾸기 전 모습이 되었으면 묻지 않음 */if(hj&&s.pz==='bulk'&&cj(cur())===hj){hj=null;up({pz:undefined});B.ntView();draw()}if(idle())return;if(on1){again=1;return}const n=performance.now();P=P.filter(t=>n-t<600000);P.push(n);plan(P.length>60&&n-mv>60000?60000:900)};
/* 통째로 바꾸는 일(초기화, 파일에서 되살리기) 뒤에는 그대로 퍼지지 않게 멈추고 물음 */
const hold=j=>{if(reg()&&base()){hj=cj(JSON.parse(j));halt('bulk')}};
['pointerdown','keydown'].forEach(n=>addEventListener(n,()=>{const o=mv;mv=performance.now();if(mv-o>180000)plan(1000)},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(vis())run();else if(!idle()&&!on1){const b=base();if(b&&!same(cur(),b.j))run(1)}});addEventListener('online',()=>run());
if(reg()){row();setTimeout(run,300)}
return{nt,hook,hold,register,faq,run,get on(){return reg()&&st().m==='on'},_:{st,base,cur,get err(){return err},get busy(){return on1}}}};
root.ydSync.core=core;
})(typeof window!=='undefined'?window:globalThis);
