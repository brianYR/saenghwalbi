/* 부모님 휴대폰에서 허락하기: 열쇠, 암호, 보증서, 서버와 주고받기 (12-31 Brian "비밀번호를 입력하는 것 말고 부모님께 알림을 보내서 승인하는 것으로")
   아이 앱(student/link.js)과 부모님 쪽(맨 위 family.js)이 함께 씀. 연결한 휴대폰에서만 불러옴.

   휴대폰마다 열쇠 두 벌: 서명(ECDSA, 부모님의 '도장')과 잠금(ECDH). 아이와 부모님 휴대폰 둘만 아는 열쇠로 요청과 답을 잠그므로 서버는 읽지 못함.
   보증서: 가족을 만든 부모님 휴대폰이 뿌리(root). 새 휴대폰은 이미 있는 부모님 휴대폰이 서명해 주어야 가족이 됨. 아이 휴대폰은 보증할 수 없음.
     {s 서명한 휴대폰의 서명 열쇠, g 서명, u 뿌리가 아니면 그 휴대폰의 {id, x, c 보증서}}
   연결 글자: 여덟 글자(40비트). 서버에는 여기에서 만든 값만 가고(PBKDF2 30만 번), 10분 뒤에는 쓸 수 없음. 새 휴대폰의 열쇠와 뿌리를 서로 바뀌지 않게 건네는 데에만 씀 */
(root=>{'use strict';
const te=new TextEncoder(),td=new TextDecoder(),S=()=>root.crypto.subtle,AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rnd=n=>root.crypto.getRandomValues(new Uint8Array(n)),rid=n=>b64(rnd(n||16));
const sha=async s=>b64(await S().digest('SHA-256',te.encode(s)));
const hkdf=async(raw,salt,info)=>b64(await S().deriveBits({name:'HKDF',hash:'SHA-256',salt:te.encode(salt),info:te.encode(info)},await S().importKey('raw',raw,'HKDF',false,['deriveBits']),256));
/* 주인의 열쇠 20글자 → 서버에 보이는 등록 값. sync.js의 keyFix·derive와 같아야 함(test/family.js가 견줌) */
const clean=t=>String(t||'').toUpperCase().replace(/[OＯ]/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,''),
 keyFix=t=>{const s=clean(t),c=AB[[...s.slice(0,19)].reduce((n,x,i)=>n+AB.indexOf(x)*(i+1),0)%31];return s.length===20&&[...s].every(x=>AB.includes(x))&&c===s[19]?s:''},
 regOf=key=>hkdf(te.encode(key.slice(0,19)),'yudonomi-sync-1','reg');
/* 연결 글자 */
const codeNew=()=>[...rnd(8)].map(x=>AB[x&31]).join(''),codeFix=t=>{const s=clean(t);return s.length===8&&[...s].every(c=>AB.includes(c))?s:''},codeShow=c=>c.slice(0,4)+' '+c.slice(4);
async function codeKeys(c){const b=new Uint8Array(await S().deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('yudonomi-fam-1'),iterations:300000},await S().importKey('raw',te.encode(c),'PBKDF2',false,['deriveBits']),512));return{q:b64(b.slice(0,32)),e:b64(b.slice(32))}}
/* 잠그고 풀기. ad가 다르면 풀리지 않음(다른 자리에 끼워 넣지 못하게) */
const aes=e=>S().importKey('raw',unb(e),'AES-GCM',false,['encrypt','decrypt']);
async function seal(e,o,ad){const iv=rnd(12),c=new Uint8Array(await S().encrypt({name:'AES-GCM',iv,additionalData:te.encode(ad)},await aes(e),te.encode(JSON.stringify(o)))),r=new Uint8Array(12+c.length);r.set(iv);r.set(c,12);return b64(r)}
async function open(e,s,ad){const r=unb(s);return JSON.parse(td.decode(await S().decrypt({name:'AES-GCM',iv:r.slice(0,12),additionalData:te.encode(ad)},await aes(e),r.slice(12))))}
/* 열쇠 만들기. ext면 꺼낼 수 있게(아이 앱은 기록과 같은 곳에 글로 둠), 아니면 휴대폰 밖으로 꺼낼 수 없는 열쇠 */
const EC=n=>({name:n,namedCurve:'P-256'});
async function keys(ext){const s=await S().generateKey(EC('ECDSA'),!!ext,['sign','verify']),x=await S().generateKey(EC('ECDH'),!!ext,['deriveBits']);
 return{s:s.privateKey,x:x.privateKey,sp:b64(await S().exportKey('raw',s.publicKey)),xp:b64(await S().exportKey('raw',x.publicKey))}}
/* 한 번 쓰는 번호 여섯 자리: 아이와 그 부모님 휴대폰만 아는 열쇠(pairKey)와 지금의 분으로 만듦. 인터넷이 없어도 양쪽이 같은 번호를 냄. 한 번 쓴 분(minute)과 그 앞의 것은 아이 앱이 다시 받지 않음(link.js) */
const once=async(e,m)=>{const b=unb(await hkdf(unb(e),'yudonomi-fam-1','once|'+m));return String((b[0]*16777216+b[1]*65536+b[2]*256+b[3])%1000000).padStart(6,'0')},minute=t=>Math.floor((t||Date.now())/60000);
const jwk=k=>S().exportKey('jwk',k),unjwk=j=>S().importKey('jwk',j,EC('ECDH'),false,['deriveBits']);
/* 아이 c와 부모님 p 둘만 아는 열쇠 */
const pairKey=async(priv,pub,c,p)=>hkdf(await S().deriveBits({name:'ECDH',public:await S().importKey('raw',unb(pub),EC('ECDH'),false,[])},priv,256),'yudonomi-fam-1','pair|'+c+'|'+p);
const sign=async(k,t)=>b64(await S().sign({name:'ECDSA',hash:'SHA-256'},k,te.encode(t))),
 check=async(pub,g,t)=>S().verify({name:'ECDSA',hash:'SHA-256'},await S().importKey('raw',unb(pub),EC('ECDSA'),false,['verify']),unb(g),te.encode(t));
/* 보증서 */
const certT=(f,m)=>['ydf-cert',f,m.r,m.id,m.s,m.x].join('|');
async function certify(me,f,m){const c={s:me.sp,g:await sign(me.s,certT(f,m))};if(me.c&&me.sp!==me.root)c.u={id:me.id,x:me.xp,c:JSON.parse(me.c)};return JSON.stringify(c)}
async function trusted(rt,f,m,c,n=0){try{c=c||JSON.parse(m.c);if(n>6||!await check(c.s,c.g,certT(f,m)))return false;if(c.s===rt)return true;return!!c.u&&trusted(rt,f,{r:'p',id:c.u.id,s:c.s,x:c.u.x},c.u.c,n+1)}catch(_){return false}}
/* 부모님의 답: 어느 아이의 어느 요청에 무엇이라고 답했는지에 도장을 찍어 잠금 */
const ansT=(f,c,m)=>['ydf-ans',f,c,m].join('|');
async function answer(me,f,kid,i,v){const m=JSON.stringify({i,v,t:Date.now()});return seal(await pairKey(me.x,kid.x,kid.id,me.id),{m,g:await sign(me.s,ansT(f,kid.id,m))},'ans|'+kid.id+'|'+i)}
async function readAns(x,f,cid,P,a){const o=await open(await pairKey(x,P.x,cid,P.id),a.b,'ans|'+cid+'|'+a.i);if(!await check(P.s,o.g,ansT(f,cid,o.m)))throw Error('sign');const m=JSON.parse(o.m);if(m.i!==a.i)throw Error('id');return m.v}
/* 연결: 새 휴대폰이 글자를 보여 주고(ask), 이미 있는 부모님 휴대폰이 그 글자를 넣어 받아 줌(look → admit) */
async function ask(P,r,ext){const c=codeNew(),K=await codeKeys(c),k=await keys(ext),id=rid(),tk=rid(32),q=await P('new',{q:K.q,id,r,h:await sha(tk),b:await seal(K.e,{s:k.sp,x:k.xp},'new|'+r+'|'+id)});return{s:q.s,c,K,k,id,tk,r,t:Date.now()}}
async function asked(P,a){const q=await P('wait',{d:a.id,k:a.tk,q:a.K.q});if(q.s!==200||!q.j.a)return q.s===200?null:q.s;const o=await open(a.K.e,q.j.a,'add|'+a.id);return{f:o.f,root:o.root}}
async function look(P,me,code){const K=await codeKeys(code),q=await P('look',{d:me.id,k:me.tk,q:K.q});if(q.s!==200)return{e:q.s};let o;try{o=await open(K.e,q.j.b,'new|'+q.j.r+'|'+q.j.id)}catch(_){return{e:404}}return{K,m:{id:q.j.id,r:q.j.r,s:o.s,x:o.x}}}
async function admit(P,me,z){const m=z.m,q=await P('add',{d:me.id,k:me.tk,q:z.K.q,id:m.id,s:m.s,x:m.x,c:await certify(me,me.f,m),a:await seal(z.K.e,{f:me.f,root:me.root},'add|'+m.id)});return q.s}
/* 가족 만들기(주인의 열쇠). 이 휴대폰이 뿌리가 됨 */
async function make(P,key,again){const k=await keys(),id=rid(),tk=rid(32),f=rid(),me={...k,id,tk,f,root:k.sp},c=await certify(me,f,{r:'p',id,s:k.sp,x:k.xp}),q=await P('make',{r:await regOf(key),id,h:await sha(tk),s:k.sp,x:k.xp,c,f,...(again?{again:1}:{})});return{s:q.s,me:{...me,c}}}
const api=pu=>async(p,b)=>{const c=new AbortController,h=setTimeout(()=>c.abort(),20000);try{const r=await fetch(pu+'/f/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),signal:c.signal});return{s:r.status,j:await r.json().catch(()=>({}))}}catch(_){throw Error('net')}finally{clearTimeout(h)}};
const F={b64,unb,rid,sha,keyFix,regOf,codeNew,codeFix,codeShow,codeKeys,seal,open,keys,jwk,unjwk,once,minute,pairKey,sign,check,certify,trusted,answer,readAns,ask,asked,look,admit,make,api,FT:600000};
if(typeof module!=='undefined'&&module.exports)module.exports=F;else root.ydnFam=F;
})(typeof window!=='undefined'?window:globalThis);
