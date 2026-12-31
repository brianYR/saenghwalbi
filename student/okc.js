/* 부모님이 허락하기(4.2): 아이 앱(student/ask.js)과 허락 화면(ok/ok.js)이 함께 쓰는 글자와 도장. 서버와 주고받는 코드는 없음
   (12-31 Brian "조건은 서버를 거치지 않아야 합니다", "부모님이 확인을 누르면 qr이 나오게 … 아이가 … 찍으면 처리되는 것")
   옆에 있을 때: 부모님 화면의 QR = 아이 앱 주소 뒤에 #ok=Q.번호.무엇과 때.도장. 멀리 있을 때: 부탁은 링크의 # 뒤에, 답은 [유돈노미 A.부탁 번호.칸마다의 답.도장]. # 뒤는 브라우저가 서버로 보내지 않음
   도장 = 부모님 휴대폰의 패스키(얼굴·지문·잠금 번호로 여는 휴대폰의 열쇠). 부탁 내용 전체의 지문(h)과 답에 찍으므로 고치면 맞지 않음. 아이 앱에는 도장을 확인하는 공개 열쇠만 있음
   패스키를 쓰는 까닭: 아이폰 Safari는 며칠 안 쓴 사이트의 저장 내용을 지우고, 홈 화면 아이콘과 Safari와 카카오톡은 저장 공간이 따로임. 패스키는 휴대폰에 있어서 어느 쪽으로 열어도 됨 */
(root=>{'use strict';
const te=new TextEncoder(),td=new TextDecoder(),S=()=>root.crypto.subtle;
const b64=b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
 unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),rid=()=>b64(root.crypto.getRandomValues(new Uint8Array(12))),dig=async b=>new Uint8Array(await S().digest('SHA-256',b)),sha=async s=>b64(await dig(te.encode(s))),cat=(...L)=>{const o=new Uint8Array(L.reduce((n,x)=>n+x.length,0));let i=0;L.forEach(x=>{o.set(x,i);i+=x.length});return o};
const flow=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
/* 링크에 넣을 글자. 앞 글자는 줄였는지(z) 그대로인지(j). 끝의 .z는 메신저가 링크 끝의 기호를 떼지 않게 */
const pack=async o=>{const u=te.encode(JSON.stringify(o));if(root.CompressionStream)try{return'z'+b64(await flow(u,new CompressionStream('deflate-raw')))+'.z'}catch(_){}return'j'+b64(u)+'.z'},
 unpack=async s=>{const m=/^([zj])([\w-]+)\.z$/.exec(s);if(!m)throw Error('bad');const u=unb(m[2]);return JSON.parse(td.decode(m[1]==='z'?await flow(u,new DecompressionStream('deflate-raw')):u))};
/* QR이 촘촘해지지 않게 매일 체크를 줄여 적음: P 약속마다 한 번만 [이름, 언제, 종류, 고를 금액들], c 칸마다 [약속, 첫날부터 며칠째, 아이가 적은 것, 고른 것] */
const DAY=864e5,dn=d=>Math.round(Date.parse(d+'T00:00:00Z')/DAY),shut=L=>{const P=[],K=[],ck=L.filter(i=>i.y==='ck'),d0=Math.min(...ck.map(i=>dn(i.d)));const c=ck.map(i=>{const p=[i.n,i.t||'',i.k,i.o],k=JSON.stringify(p);let x=K.indexOf(k);if(x<0){x=K.push(k)-1;P.push(p)}return[x,dn(i.d)-d0,i.q,i.o.indexOf(i.w)]});return{...(ck.length?{d:d0,P,c}:{}),e:L.filter(i=>i.y!=='ck').map(i=>i.y==='mt'?['mt',i.a,i.b]:[i.y,i.r,i.p||''])}},
 open=o=>(o.c||[]).map(([x,d,q,w])=>({y:'ck',d:new Date((o.d+d)*DAY).toISOString().slice(0,10),n:o.P[x][0],t:o.P[x][1],k:o.P[x][2],o:o.P[x][3],q,w:o.P[x][3][w]})).concat((o.e||[]).map(e=>e[0]==='mt'?{y:'mt',a:e[1],b:e[2]}:{y:e[0],r:e[1],p:e[2]}));
/* ── 도장 ── 답 글자를 짧게 하려고 아이 앱이 아는 것(사이트 이름의 지문, 도장 찍은 내용)은 빼고 보냄 */
const RP=()=>root.location.hostname,TA=(r,h,x)=>['ydn-ok-a',r,h,x].join('|'),HOLE='"challenge":"';
/* id = 아이 앱의 번호. 같은 아이를 다시 등록하면 전의 패스키를 바꿈. name = 아이 이름. 아이가 둘이면 휴대폰이 이 이름으로 누구인지 물음 */
const create=async(id,name)=>{const c=await navigator.credentials.create({publicKey:{rp:{id:RP(),name:'유돈노미 어린이'},user:{id:unb(id),name,displayName:name},challenge:root.crypto.getRandomValues(new Uint8Array(32)),pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',requireResidentKey:true,userVerification:'required'},attestation:'none'}}),k=new Uint8Array(c.response.getPublicKey());return{i:b64(c.rawId),s:b64(k.slice(-65))}};
const enroll=(k,r)=>'R.'+r+'.'+k.i+'.'+k.s;
/* ids가 비면 휴대폰에 있는 이 앱의 패스키 가운데서 고름 */
const answer=async(q,ids,r,h,x)=>{const ch=await dig(te.encode(TA(r,h,x))),c=await navigator.credentials.get({publicKey:{rpId:RP(),challenge:ch,allowCredentials:ids.map(i=>({type:'public-key',id:unb(i)})),userVerification:'required'}}),R=c.response;return q+'.'+r+'.'+x+'.'+b64(new Uint8Array(R.authenticatorData).slice(32))+'.'+b64(te.encode(td.decode(R.clientDataJSON).replace(HOLE+b64(ch),HOLE)))+'.'+b64(R.signature)};
const raw=g=>{const o=new Uint8Array(64);let p=g[1]&128?3:2;for(let i=0;i<2;i++){const n=g[p+1],v=g.slice(p+2,p+2+n);p+=2+n;const t=v.slice(Math.max(0,v.length-32));o.set(t,32*(i+1)-t.length)}return o};
/* 등록한 부모님(L) 가운데 한 분의 도장인지. 얼굴·지문·잠금 번호를 확인한 것(깃발 4)만 받음 */
const okA=async(L,a,h)=>{try{const ch=b64(await dig(te.encode(TA(a.r,h,a.x)))),j=td.decode(unb(a.c)).replace(HOLE,HOLE+ch),o=JSON.parse(j),ad=cat(await dig(te.encode(RP())),unb(a.a));if(o.type!=='webauthn.get'||o.challenge!==ch||o.origin!==root.location.origin||(ad[32]&5)!==5)return false;const m=cat(ad,await dig(te.encode(j))),g=raw(unb(a.g));for(const k of L)if(await S().verify({name:'ECDSA',hash:'SHA-256'},await S().importKey('raw',unb(k.s),{name:'ECDSA',namedCurve:'P-256'},false,['verify']),g,m))return true}catch(_){}return false};
/* 옆에서 보여 주는 QR: w 'a' 허락 · 'p' 허락하고 돈도 줌 · 'o' 부모님 창 열기 · 'w' 모두 지우기, 뒤는 만든 때. 내용은 부모님이 아이 화면에서 직접 봄 */
const show=w=>answer('Q',[],rid(),'near',w+Date.now()),text=a=>'[유돈노미 '+a+']',link=a=>new URL('../kids/',root.location.href).href+'#ok='+a;
/* 붙여 넣은 글이나 QR에서 답을 모두 찾음(여러 개를 한꺼번에 붙여도 됨). Q는 QR로만 받으므로 글에서는 찾지 않음 */
const one=(y,r,t)=>{const p=t.split('.');return y==='R'?{y,r,i:p[0],s:p[1]||''}:{y,r,x:p[0],a:p[1]||'',c:p[2]||'',g:p[3]||'',w:p[0][0],t:+p[0].slice(1)}};
const find=s=>{const m=/#ok=([ARQ])\.([\w-]+)\.([\w.-]+)$/.exec(String(s||'').trim());return m?[one(m[1],m[2],m[3])]:[...String(s||'').matchAll(/\[유돈노미 ([AR])\.([\w-]+)\.([^\]]*)\]/g)].map(m=>one(m[1],m[2],m[3]))};
/* QR 그리기(ok/qr.js가 있어야 함) */
const qr=t=>{const Q=root.qrcode;Q.stringToBytes=Q.stringToBytesFuncs['UTF-8'];const q=Q(0,t.length>420?'L':'M');q.addData(t);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+='M'+x+' '+y+'h1v1h-1z';return'<div class="qr"><svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" role="img" aria-label="QR"><path fill="#000" d="'+p+'"/></svg></div>'};
root.ydnOkc={rid,sha,pack,unpack,shut,open,create,enroll,answer,show,text,link,okA,find,qr,TEN:600000,SKEW:120000,NEAR:60000};
})(window);
