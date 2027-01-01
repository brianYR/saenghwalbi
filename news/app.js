// 물음표 신문: 날짜마다 한 쪽(issue/날짜.html)이 함께 쓰는 기능. 달력, 물음표 치기, 신문 끝(공책·낱말·찾기·안내), 새 신문 알림
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const ID=document.documentElement.dataset.issue,W='일월화수목금토',two=n=>String(n).padStart(2,'0');
const D=s=>new Date(s+'T12:00'),iso=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate()),ko=s=>{const d=D(s);return `${d.getMonth()+1}월 ${d.getDate()}일 ${W[d.getDay()]}요일`};
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

// 찾기에서 쓰는 글 토막. 화면을 바꾸기 전에 세어야 어느 쪽에서 세어도 번호가 같다
const B='p,h2,h3,h4,li,dt,dd,figcaption',blocks=d=>$$(B,$('#paper',d)).filter(e=>!$(B,e)&&!e.closest('[hidden],.mast,.rv,.act1')),norm=s=>s.replace(/\s+/g,' ').trim();
const text=e=>{const c=e.cloneNode(true);$$('svg,.pts',c).forEach(x=>x.remove());return norm(c.textContent)};
const MINE=blocks(document),DIC=Object.fromEntries($$('.words dt').map(e=>[text(e),text(e.nextElementSibling)]));

$('header.bar').after(el('div',{id:'veil',hidden:true}),el('section',{id:'cal',hidden:true,innerHTML:'<div class="ch"><button type="button" id="pm" aria-label="지난달">‹</button><h2 id="mt"></h2><button type="button" id="nm" aria-label="다음 달">›</button></div><div class="cg" id="cg"></div><p id="cn">색이 칠해진 날에 신문이 있습니다. 빨간 테두리는 오늘, 노란 칸은 지금 보는 신문입니다.</p><button type="button" id="go0"></button>'}),el('p',{id:'say',hidden:true}));
$('#cal').setAttribute('role','dialog');$('#cal').setAttribute('aria-label','날짜 고르기');$('#say').setAttribute('role','status');
const words=Object.entries(DIC).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
$('#paper').append(el('section',{className:'w',id:'end',innerHTML:`<h2>신문 끝</h2><p class="deck">누르면 이 자리에서 펼쳐집니다.</p>
<details id="note"><summary>내 공책</summary><div><p class="us">신문을 읽다가 적은 글과 물음표를 친 낱말이 날짜마다 모입니다. 이 기기에만 남고, 다른 사람에게는 보이지 않습니다.</p><p class="warn" id="warn" hidden></p><p id="nbtn" hidden><button type="button" class="act" id="ncopy">모두 복사하기</button> <span id="cnote" role="status"></span></p><dl id="nb"></dl></div></details>
<details id="words"><summary>낱말풀이</summary><div><dl>${words||'<dd>오늘 신문에는 낱말풀이가 없습니다.</dd>'}</dl></div></details>
<details id="find"><summary>신문에서 찾기</summary><div><input id="fq" type="search" placeholder="예: 반도체" aria-label="신문에서 찾기" autocomplete="off"><div id="fr" aria-live="polite"></div></div></details>
<details id="about"><summary>안내</summary><div><div id="how"><h3>홈 화면에 추가하기</h3><p>앱 스토어에는 없습니다. 읽을 휴대폰에서 이 주소를 열고 차례대로 누르세요.</p><p><button type="button" class="act" id="ins" hidden>지금 설치하기</button></p>
<h4>아이폰</h4><ol><li><b>Safari</b>로 이 주소를 엽니다.</li><li>주소창 옆 <b>점 세 개</b>를 누르고 <b>공유</b>를 누릅니다. 공유 버튼이 바로 보이면 그것을 누릅니다.</li><li>목록을 내려 <b>홈 화면에 추가</b>를 누릅니다.</li><li><b>웹 앱으로 열기</b>가 켜져 있는지 보고 <b>추가</b>를 누릅니다.</li></ol>
<h4>안드로이드</h4><ol><li><b>Chrome</b>으로 이 주소를 엽니다.</li><li>주소창 옆 <b>점 세 개</b>를 누르고 <b>설치 및 바로가기 만들기</b>나 <b>홈 화면에 추가</b>를 누릅니다.</li><li><b>설치</b>를 누릅니다.</li></ol></div>
<h3>적은 글</h3><p>신문에 적은 글은 이 기기에만 남습니다. 어디로도 보내지 않고, 신문을 만드는 쪽에서도 볼 수 없습니다. 앱을 지우거나 휴대폰을 바꾸면 함께 사라질 수 있으니, 간직할 글은 내 공책에서 모두 복사해 다른 곳에 붙여 두세요.</p>
<h3>인터넷이 없을 때</h3><p>한 번 열어 본 신문은 인터넷이 없어도 읽을 수 있습니다. 새 신문은 인터넷이 될 때 앱을 열면 들어옵니다.</p>
<h3>누가 쓴 신문인가</h3><p>AI가 공개된 기사와 자료를 확인해 썼습니다. 출처와 확인하지 못한 것은 바로 위에 있습니다.</p><p class="us">글꼴은 도현체와 Noto Sans KR입니다. <a href="../fonts/OFL.txt" target="_blank" rel="noopener">글꼴 사용 조건</a></p></div></details>`}));
document.body.append(el('div',{id:'tip',hidden:true,innerHTML:'<p><b></b><span></span></p><button type="button">닫기</button>'}),el('div',{id:'fresh',hidden:true,innerHTML:'<p>새 신문이 왔습니다. 적은 글은 그대로 남습니다.</p><button type="button">새 신문 보기</button>'}));
$('#tip').setAttribute('role','status');$('#fresh').setAttribute('role','status');$('#tip button').onclick=()=>$('#tip').hidden=true;

// 달력
let ALL=[ID],m;const last=()=>ALL[ALL.length-1],today=()=>iso(new Date),visit=s=>{s===ID?(shut(),scrollTo({top:0,behavior:'instant'})):location.href=s+'.html'};
const draw=()=>{const y=m.getFullYear(),k=m.getMonth(),ym=y+'-'+two(k+1),t=today(),end=last()>t?last():t;$('#mt').textContent=`${y}년 ${k+1}월`;
 $('#cg').replaceChildren(...[...W].map(x=>el('span',{textContent:x})),...Array.from({length:m.getDay()},()=>el('i')),...Array.from({length:new Date(y,k+1,0).getDate()},(_,i)=>{const s=ym+'-'+two(i+1),b=el('button',{type:'button',textContent:i+1,disabled:!ALL.includes(s),onclick:()=>visit(s)});b.setAttribute('aria-label',ko(s)+(b.disabled?', 신문 없음':'')+(s===t?', 오늘':''));if(s===t)b.className='td';if(s===ID)b.setAttribute('aria-current','date');return b}));
 $('#pm').disabled=ym<=ALL[0].slice(0,7);$('#nm').disabled=ym>=end.slice(0,7);$('#go0').textContent=last()===t?'오늘 신문 보기':'가장 새 신문 보기'};
const open=()=>{m=D(ID.slice(0,7)+'-01');draw();$('#cal').hidden=$('#veil').hidden=false;$('#day').setAttribute('aria-expanded','true');$('#cg [aria-current]')?.focus({preventScroll:true})};
const shut=()=>{if($('#cal').hidden)return;$('#cal').hidden=$('#veil').hidden=true;$('#day').setAttribute('aria-expanded','false');$('#day').focus({preventScroll:true})};
$('#day').onclick=()=>$('#cal').hidden?open():shut();$('#veil').onclick=shut;addEventListener('keydown',e=>{if(e.key==='Escape'){shut();$('#tip').hidden=true}});
$('#pm').onclick=()=>{m.setMonth(m.getMonth()-1);draw()};$('#nm').onclick=()=>{m.setMonth(m.getMonth()+1);draw()};$('#go0').onclick=()=>visit(last());
const late=()=>{const t=today(),on=ID===last()&&ID<t;$('#say').hidden=!on;$('#say').textContent=on?`${ko(t)} 신문은 아직 안 나왔습니다. 가장 새 신문을 보여 드립니다.`:''};
const list=()=>fetch('../issues.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{ALL=[...new Set([...j.issues.map(x=>x.id),ID])].sort();late();if(!$('#cal').hidden)draw()}).catch(()=>{});list();

// 모르는 낱말에 물음표
const QK='mulumpyo-q-'+ID;let Q=get(QK)||[],n=0;const had=new Map(Q.map(x=>[x[0],x[3]])),bare=s=>s.match(/[가-힣A-Za-z0-9]+(?:[.%]+[가-힣A-Za-z0-9]+)*/)?.[0]||s;
for(const p of $$('.pp p,.t1 p,.easy p,.story .deck,#p6 article p')){if(p.closest('.act1,.rv,button'))continue;const w=document.createTreeWalker(p,4),L=[];while(w.nextNode())if(!w.currentNode.parentElement.closest('a,svg,.pts'))L.push(w.currentNode);
 for(const t of L)t.replaceWith(...t.data.split(/(\s+)/).map(x=>{if(!/[가-힣A-Za-z]/.test(x))return x;const s=el('span',{className:'qw'+(had.get(n)===bare(x)?' on':''),textContent:x});s.dataset.q=n++;return s}))}
document.addEventListener('click',e=>{const s=e.target.closest('[data-q]');if(!s||String(getSelection()))return;const i=+s.dataset.q,on=s.classList.toggle('on'),w=bare(s.textContent),k=Object.keys(DIC).find(k=>w.startsWith(k));Q=Q.filter(x=>x[0]!==i);if(on)Q.push([i,k||w,k?DIC[k]:'',w]);put(QK,Q);$('#tip').hidden=!(on&&k);if(on&&k){$('#tip b').textContent=k;$('#tip span').textContent=DIC[k]}});
const eg=$('#eg');if(eg)eg.onclick=()=>eg.setAttribute('aria-pressed',eg.classList.toggle('on'));

// 내 공책: 칸 이름은 그 신문을 열었을 때 함께 적어 두어, 다른 날짜의 신문에서도 보인다
const R=['낱말 셋','한 문장','세 문장','한 문단'],LAB={};
$$('[data-keep]').forEach(e=>LAB[e.id]=e.dataset.l||e.getAttribute('aria-label')||(e.labels?.[0]&&text(e.labels[0]))||'적은 글');$$('[name=tp]').forEach(e=>LAB['tp'+e.value]=text(e.nextElementSibling));put('mulumpyo-l-'+ID,LAB);
const wrote=id=>{const s=get('mulumpyo-'+id)||{},l=get('mulumpyo-l-'+id)||{},q=get('mulumpyo-q-'+id)||[],o=[];if(q.length)o.push(['물음표 친 낱말',q.map(x=>x[2]?`${x[1]}: ${x[2]}`:x[1]).join('\n')]);
 for(const [k,v] of Object.entries(s.f||{}))if(v?.trim())o.push([l[k]||'적은 글',v.trim()]);
 for(const [k,v] of Object.entries(s.txt||{}))if(v?.trim()){const [a,b]=k.split('-');o.push([`${l['tp'+a]||'내 글'}, ${R[b]||''}`,v.trim()])}return o};
const book=()=>{let K=[];try{K=Object.keys(localStorage)}catch{}const ids=[...new Set(K.map(k=>k.match(/^mulumpyo-(?:q-)?(\d{4}-\d\d-\d\d)$/)?.[1]).filter(Boolean))].sort().reverse();return ids.map(i=>[i,wrote(i)]).filter(x=>x[1].length)};
const note=()=>{const L=book();$('#nbtn').hidden=!L.length;$('#cnote').textContent='';$('#nb').replaceChildren(...L.length?L.flatMap(([i,w])=>[el('h3',{textContent:ko(i)}),...w.flatMap(([a,b])=>[el('dt',{textContent:a}),el('dd',{textContent:b})])]):[el('dd',{textContent:'아직 적은 글이 없습니다.'})])};
$('#note').addEventListener('toggle',()=>{if($('#note').open)note()});
$('#ncopy').onclick=()=>navigator.clipboard.writeText(book().map(([i,w])=>`[물음표 신문 ${ko(i)}]\n`+w.map(x=>x.join('\n')).join('\n\n')).join('\n\n\n')).then(()=>$('#cnote').textContent='복사했습니다. 붙여 넣어 보내세요.').catch(()=>{getSelection().selectAllChildren($('#nb'));$('#cnote').textContent='아래 글을 골라 두었습니다. 길게 눌러 복사해 주세요.'});
{const ok=put('mulumpyo-test',1);try{localStorage.removeItem('mulumpyo-test')}catch{}const t=!ok?'이 브라우저는 적은 글을 간직하지 못합니다. 창을 닫기 전에 종이에 옮겨 적으세요.':!app?'홈 화면에 추가할 생각이라면 먼저 추가하세요. 여기에서 적은 글은 설치한 앱으로 옮겨지지 않을 수 있습니다.':'';$('#warn').hidden=!t;$('#warn').textContent=t}

// 찾기: 새 신문부터 열네 부씩 훑는다
const TXT=new Map([[ID,MINE.map(text)]]),read=async i=>{if(!TXT.has(i))TXT.set(i,blocks(new DOMParser().parseFromString(await fetch(i+'.html').then(r=>r.ok?r.text():Promise.reject()),'text/html')).map(text));return TXT.get(i)};
let ft,turn=0,many=14;
const jump=i=>{const e=MINE[i];if(!e)return;e.scrollIntoView({block:'center',behavior:'instant'});e.classList.add('hit');setTimeout(()=>e.classList.remove('hit'),4500)};
const find=async()=>{const s=norm($('#fq').value).toLowerCase(),my=++turn,F=$('#fr');if(!s)return F.replaceChildren();const ids=[...ALL].reverse().slice(0,many),ws=s.split(' ');let miss=0;
 const G=await Promise.all(ids.map(i=>read(i).then(T=>[i,T.map((t,k)=>[k,t]).filter(([,t])=>ws.every(w=>t.toLowerCase().includes(w)))]).catch(()=>{miss++;return [i,[]]})));if(my!==turn)return;
 const o=G.filter(x=>x[1].length).flatMap(([i,L])=>[el('h3',{textContent:ko(i)}),...L.slice(0,8).map(([k,t])=>{const a=Math.max(0,t.toLowerCase().indexOf(ws[0])-25);return el('button',{type:'button',textContent:(a?'… ':'')+t.slice(a,a+90)+(a+90<t.length?' …':''),onclick:()=>i===ID?jump(k):location.href=i+'.html#t-'+k})})]);
 if(!o.length)o.push(el('p',{textContent:'찾은 신문에는 나오지 않은 말입니다.'}));if(miss)o.push(el('p',{textContent:`신문 ${miss}부는 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.`}));
 if(ALL.length>many)o.push(el('button',{type:'button',textContent:'더 지난 신문에서도 찾기',onclick:()=>{many+=14;find()}}));F.replaceChildren(...o)};
$('#fq').addEventListener('input',()=>{clearTimeout(ft);ft=setTimeout(find,250)});

// 주소 뒤에 붙은 자리로 가기, 읽던 자리 이어 보기
const POS='mulumpyo-spot',spot=()=>{const h=location.hash.slice(1),t=h.match(/^t-(\d+)$/);if(t)return jump(+t[1]);const d=['note','words','find','about'].includes(h)&&$('#'+h);if(d){d.open=true;d.scrollIntoView({behavior:'instant'})}};
if('scrollRestoration' in history)history.scrollRestoration='manual';addEventListener('hashchange',spot);
const S=document.scrollingElement;let moved=false,tm;addEventListener('scroll',()=>{moved=true;clearTimeout(tm);tm=setTimeout(()=>{const p=get(POS)||{};p.pos??={};p.pos[ID]=S.scrollTop/Math.max(1,S.scrollHeight);put(POS,p)},250)},{passive:true});
(document.fonts?.ready||Promise.resolve()).then(()=>{if(location.hash)spot();else{const p=get(POS)?.pos?.[ID];if(p>.02&&!moved)scrollTo({top:p*S.scrollHeight,behavior:'instant'})}});

// 홈 화면 앱과 새 신문
if(app){navigator.storage?.persist?.().catch(()=>{});$('#how').hidden=true}
let ask=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('#ins').hidden=false});$('#ins').onclick=()=>{ask?.prompt();ask=null;$('#ins').hidden=true};
navigator.serviceWorker?.register('../sw.js',{scope:'../',updateViaCache:'none'}).catch(()=>{});
fetch('../',{cache:'no-cache'}).catch(()=>{}); // 인터넷이 없을 때 열 첫 쪽도 가장 새 호를 가리키게 해 둔다
let seen=0,to='';const look=async()=>{if(document.hidden||Date.now()-seen<20000)return;seen=Date.now();late();try{const v=await fetch('../version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null);if(v?.latest>last()){to=v.latest;$('#fresh').hidden=false}}catch{}};
$('#fresh button').onclick=()=>location.href=to+'.html';document.addEventListener('visibilitychange',look);addEventListener('pageshow',look);addEventListener('online',look);setInterval(look,600000);
}
