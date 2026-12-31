/* 부모님이 허락하기(4.2): 아이 앱(student/ask.js)과 부모님의 '아이 허락' 화면(ok/ok.js)이 함께 쓰는 도장, QR, 카메라. 서버와 주고받는 코드는 없음
   (12-31 Brian "조건은 서버를 거치지 않아야 합니다", "카카오톡은 없애고 같이 있을때만 되게", "부모자식 관계인데 그렇게까지 보안을 철저히 할 필요가 있나요 … 아이허락, 확인 후 qr이 나오면 되지 않을까요")
   열쇠 = 아이 앱이 만든 글자 22자. 등록 QR(ok/#k=열쇠)로 부모님 휴대폰에 건넴. 허락 = 무엇(w)과 때, 그 열쇠로 만든 도장(HMAC). 약속이나 금액은 들어 있지 않음
   w: a 확인 · p 확인하고 돈도 줌 · o 부모님 창 · w 모두 지우기 */
(root=>{'use strict';
const te=new TextEncoder(),b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const key=()=>b64(root.crypto.getRandomValues(new Uint8Array(16))),mac=async(k,s)=>{const S=root.crypto.subtle,h=await S.importKey('raw',te.encode(k),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64(new Uint8Array(await S.sign('HMAC',h,te.encode('ydn-ok|'+s))).slice(0,12))};
/* 아이가 둘이면 열쇠마다 도장을 하나씩 찍어, 한 QR을 두 아이가 차례로 찍을 수 있음 */
const sign=async(K,w)=>{const b=w+Date.now().toString(36);return[b,...await Promise.all(K.map(k=>mac(k,b)))].join('.')},good=async(k,a)=>a.m.includes(await mac(k,a.b));
const link=a=>new URL('../kids/',root.location.href).href+'#ok='+a;
const find=s=>{const m=/#ok=([apow][0-9a-z]{8,9})((?:\.[\w-]{16})+)$/.exec(String(s||'').trim());return m?{b:m[1],w:m[1][0],t:parseInt(m[1].slice(1),36),m:m[2].slice(1).split('.')}:null};
const KEY=/^[\w-]{22}$/,keys=s=>{const m=/#k=([\w.-]+)$/.exec(String(s||'').trim());return m?m[1].split('.').filter(k=>KEY.test(k)):[]};
/* QR 그리기(ok/qr.js가 있어야 함) */
const qr=t=>{const q=root.qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+='M'+x+' '+y+'h1v1h-1z';return'<div class="qr"><svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" role="img" aria-label="QR"><path fill="#000" d="'+p+'"/></svg></div>'};
const js=(g,u)=>root[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(Error('net'))};document.head.appendChild(s)});
/* 카메라: 읽은 글자마다 got을 부르고, 참을 돌려주거나 그 화면(v)이 없어지면 꺼짐. 다른 앱에 다녀오면 다시 켬 */
async function cam(v,src,got,bad){let s=null;const stop=()=>{if(s)s.getTracks().forEach(t=>t.stop());s=null};
 try{await js('jsQR',src);s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:1280}}})}catch(e){if(v.isConnected){v.hidden=true;bad(e.message==='net'?'인터넷에 연결한 뒤 다시 열어 주세요.':'카메라를 쓸 수 없어요. 휴대폰 설정에서 카메라를 허용해 주세요.')}return}
 if(!v.isConnected){stop();return}v.srcObject=s;v.play().catch(()=>{});const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});let last='';
 (async function look(){if(!v.isConnected||document.hidden){stop();if(v.isConnected)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&v.isConnected)cam(v,src,got,bad)},{once:true});return}
  if(v.videoWidth){const k=Math.min(1,900/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=root.jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});if(r&&r.data!==last){last=r.data;if(await got(last)){stop();return}}}
  setTimeout(look,120)})()}
root.ydnOkc={key,KEY,keys,sign,good,link,find,qr,js,cam,NEAR:60000};
})(window);
