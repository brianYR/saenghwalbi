const {chromium,devices}=require('playwright'),fs=require('fs'),path=require('path');
/* 어린이 4.3: 앱 주소 보내기와 설치 안내.  node test/install.js  (SHOT=폴더 를 주면 화면을 저장) */
const R=path.join(__dirname,'..'),O='https://brianyr.github.io',K=O+'/saenghwalbi/kids/',ok=(c,m)=>{if(!c)throw Error('✗ '+m);console.log('✓ '+m)};
(async()=>{const b=await chromium.launch(),errs=[];
 const open=async(dev,{ua='',url=K,init,ver}={})=>{let a=devices[dev].userAgent+ua;if(ver)a=a.replace(/Version\/[\d.]+/,'Version/'+ver);const c=await b.newContext({...devices[dev],userAgent:a,serviceWorkers:'block',locale:'ko-KR',timezoneId:'Asia/Seoul'});
  await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==O)return r.abort();let f=R+u.pathname.replace('/saenghwalbi','');if(f.endsWith('/'))f+='index.html';if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({body:fs.readFileSync(f),contentType:{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'}[path.extname(f)]||'application/json'})});
  const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));if(init)await p.addInitScript(init);await p.goto(url);return p};
 const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:path.join(process.env.SHOT,n+'.png')})},txt=p=>p.textContent('#sbox'),app=()=>Object.defineProperty(navigator,'standalone',{value:true}),share=()=>{navigator.share=async d=>{window.__sh=d}};
 let p=await open('iPhone 13',{ver:'18.0'});ok(/공유.*홈 화면에 추가.*옮겨지지 않아요/.test(await txt(p))&&!/점 세 개/.test(await txt(p)),'아이폰 Safari: 설치 안내');await shot(p,'g-ios');
 await p.click('[data-in=x]');ok(await p.isHidden('#sheet'),'닫기');await p.evaluate(()=>{const D=window.__ydn.D();D.recs.push({id:1,t:'in',a:1000,c:'allow',m:'',d:'2026-12-31',ac:'spend'});localStorage.setItem('ydn-kids-v1',JSON.stringify(D))});await p.reload();ok(await p.isHidden('#sheet'),'적은 것이 있으면 안내가 나오지 않음');
 p=await open('iPhone 13',{ver:'26.0'});ok(/점 세 개/.test(await txt(p)),'iOS 26: 점 세 개부터');
 p=await open('Galaxy S9+');ok(/설치 및 바로가기/.test(await txt(p)),'갤럭시 크롬: 메뉴 안내');
 await p.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=async()=>{window.__pr=1};dispatchEvent(e)});await shot(p,'g-and');await p.click('[data-in=inst]');ok(await p.evaluate(()=>window.__pr===1),'설치하기 버튼이 설치 창을 부름');await p.evaluate(()=>dispatchEvent(new Event('appinstalled')));ok(await p.isHidden('#sheet'),'설치하면 안내가 닫힘');
 p=await open('Galaxy S9+',{ua:' SamsungBrowser/25.0'});ok(/현재 페이지 추가/.test(await txt(p)),'삼성 인터넷');
 p=await open('iPhone 13',{ua:' KAKAOTALK 10.0'});ok(/설치하러 가기/.test(await txt(p)),'카카오톡 안에서는 기본 브라우저로');await shot(p,'g-kko');
 p=await open('iPhone 13',{url:K+'#ok=x'});await p.waitForSelector('#sbox h3');ok(!await p.$('#insG'),'부모님 허락 QR로 열면 설치 안내가 끼어들지 않음');
 p=await open('Desktop Chrome');ok(await p.isHidden('#sheet'),'PC에는 나오지 않음');
 for(const d of['iPhone 13','iPhone SE (3rd gen)','Galaxy S9+']){p=await open(d,{init:app});ok(await p.isHidden('#sheet'),d+' 설치한 앱에는 안내가 나오지 않음');await p.evaluate(share);await p.click('nav [data-v=set]');
  const m=await p.$eval('#main',e=>[e.scrollHeight,e.clientHeight]);console.log('  부모님 탭 높이',m.join(' / '));await shot(p,'set-'+d.replace(/\W/g,''));await p.click('#shA');const s=await p.evaluate(()=>window.__sh);ok(s.text.endsWith('\n'+K)&&Object.keys(s).join()==='text','주소가 든 글만 보냄')}
 await p.evaluate(()=>{navigator.share=undefined;Object.defineProperty(navigator,'clipboard',{value:undefined})});await p.click('#shA');ok((await txt(p)).includes(K),'공유도 복사도 안 되면 글을 보여 줌');
 p=await open('iPhone 13',{url:O+'/saenghwalbi/teen/'});ok(await p.isHidden('#sheet')&&!await p.$('#shA'),'청소년판은 그대로');
 console.log('오류',errs);await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)});
