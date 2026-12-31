/* 카카오톡으로 부탁하고 허락하기(4.2): 아이 앱(student/ask.js)과 허락 화면(ok/ok.js)이 함께 쓰는 글자와 도장. 서버와 주고받는 코드는 없음
   (12-31 Brian "아이가 카카오톡이나 문자로 승인을 보내면 부모님이 승인하면 끝나는 걸로", "조건은 서버를 거치지 않아야 합니다")
   부탁: 링크의 # 뒤에 내용을 넣음. # 뒤는 브라우저가 서버로 보내지 않음. 답: [유돈노미 A.부탁 번호.칸마다의 값.도장]
   도장은 부탁 내용 전체(지문 h)와 값에 찍으므로, 내용이나 값을 고치면 맞지 않음. 아이 앱에는 도장을 확인하는 공개 열쇠만 있어 도장을 만들 수 없음 */
(root=>{'use strict';
const te=new TextEncoder(),td=new TextDecoder(),S=()=>root.crypto.subtle,EC={name:'ECDSA',namedCurve:'P-256'},SG={name:'ECDSA',hash:'SHA-256'};
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rid=()=>b64(root.crypto.getRandomValues(new Uint8Array(12))),sha=async s=>b64(await S().digest('SHA-256',te.encode(s)));
const flow=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
/* 링크에 넣을 글자. 앞 글자는 줄였는지(z) 그대로인지(j). 끝의 .z는 메신저가 링크 끝의 기호를 떼지 않게 */
const pack=async o=>{const u=te.encode(JSON.stringify(o));if(root.CompressionStream)try{return'z'+b64(await flow(u,new CompressionStream('deflate-raw')))+'.z'}catch(_){}return'j'+b64(u)+'.z'},
 unpack=async s=>{const m=/^([zj])([\w-]+)\.z$/.exec(s);if(!m)throw Error('bad');const u=unb(m[2]);return JSON.parse(td.decode(m[1]==='z'?await flow(u,new DecompressionStream('deflate-raw')):u))};
const keys=async()=>{const k=await S().generateKey(EC,true,['sign','verify']);return{s:b64(await S().exportKey('raw',k.publicKey)),d:(await S().exportKey('jwk',k.privateKey)).d}},
 /* 공개 열쇠(65바이트: 4, x, y)와 d로 도장 열쇠를 되살림. 되찾기 링크를 짧게 하려고 d만 둠 */
 priv=k=>{const u=unb(k.s);return S().importKey('jwk',{kty:'EC',crv:'P-256',x:b64(u.slice(1,33)),y:b64(u.slice(33)),d:k.d},EC,false,['sign'])},
 sign=async(k,t)=>b64(await S().sign(SG,await priv(k),te.encode(t))),check=async(s,g,t)=>{try{return await S().verify(SG,await S().importKey('raw',unb(s),EC,false,['verify']),unb(g),te.encode(t))}catch(_){return false}};
const TA=(r,h,v)=>['ydn-ok-a',r,h,v].join('|'),TR=(r,h,s,t)=>['ydn-ok-r',r,h,s,t].join('|');
/* 허락하는 답: v는 칸마다의 값(정하지 않은 칸은 null) */
const answer=async(k,r,h,v)=>{const x=v.map(n=>n==null?'':String(n)).join(',');return'[유돈노미 A.'+r+'.'+x+'.'+await sign(k,TA(r,h,x))+']'};
const enroll=async(k,r,h,t)=>'[유돈노미 R.'+r+'.'+k.s+'.'+t+'.'+await sign(k,TR(r,h,k.s,t))+']';
/* 옆에서 보여 주는 QR: 내용은 부모님이 아이 화면에서 직접 봄. c 어느 아이, w 'a' 허락 · 'p' 허락하고 돈도 줌 · 'o' 부모님 창 열기, t 만든 때. 카메라로만 받고 1분 남짓만 쓸 수 있음 */
const TQ=(c,w,t,n)=>['ydn-ok-q',c,w,t,n].join('|'),show=async(k,c,w,t)=>{const n=rid();return'[유돈노미 Q.'+c+'.'+w+'.'+t+'.'+n+'.'+await sign(k,TQ(c,w,t,n))+']'};
const seen=s=>{const m=/^\[유돈노미 Q\.([\w-]+)\.([apo])\.(\d+)\.([\w-]+)\.([\w-]+)\]$/.exec(String(s||'').trim());return m&&{c:m[1],w:m[2],t:+m[3],n:m[4],g:m[5]}},okQ=(s,a)=>check(s,a.g,TQ(a.c,a.w,a.t,a.n));
/* QR 그리기(ok/qr.js가 있어야 함) */
const qr=t=>{const Q=root.qrcode;Q.stringToBytes=Q.stringToBytesFuncs['UTF-8'];const q=Q(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+='M'+x+' '+y+'h1v1h-1z';return'<div class="qr"><svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" role="img" aria-label="QR"><path fill="#000" d="'+p+'"/></svg></div>'};
/* 붙여 넣은 글에서 답을 모두 찾음(여러 개를 한꺼번에 붙여도 됨) */
const find=s=>[...String(s||'').matchAll(/\[유돈노미 ([AR])\.([\w-]+)\.([^\]]*)\]/g)].map(m=>{const p=m[3].split('.');return m[1]==='A'?{y:'A',r:m[2],x:p[0],g:p[1]||''}:{y:'R',r:m[2],s:p[0],t:+p[1],g:p[2]||''}});
const okA=(s,a,h)=>check(s,a.g,TA(a.r,h,a.x)),okR=(a,h)=>check(a.s,a.g,TR(a.r,h,a.s,a.t)),vals=x=>x.split(',').map(n=>/^-?\d{1,9}$/.test(n)?+n:null);
/* 두 화면이 같은 등록인지 눈으로 견주는 두 자리 */
const two=async(h,s)=>String(unb(await sha('two|'+h+'|'+s)).slice(0,2).reduce((n,x)=>n*256+x,0)%100).padStart(2,'0');
const F={rid,sha,pack,unpack,keys,answer,enroll,find,okA,okR,vals,two,show,seen,okQ,qr,tag:s=>s.slice(-10),TEN:600000,SKEW:120000,NEAR:60000};
if(typeof module!=='undefined'&&module.exports)module.exports=F;else root.ydnOkc=F;
})(typeof window!=='undefined'?window:globalThis);
