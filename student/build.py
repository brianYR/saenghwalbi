# 학생판 껍데기 만들기: python3 student/build.py
# kids/index.html 과 teen/index.html 은 이 파일이 만듭니다(직접 고치지 말 것). 기능과 모양은 student/app.js · app.css 한 곳에서 고칩니다.
# 한 판에서만 쓰는 파일은 EXTRA에 이름을 적으면 그 판만 부르고 저장합니다.
# 고친 뒤에는 VER을 올리면 두 판의 서비스 워커(sw.js)가 새 파일을 받습니다.
# 인자로 폴더를 주면 그 폴더에 css·js를 안에 넣은 한 파일짜리(미리 보기용)도 만듭니다: python3 student/build.py /tmp/out
import os, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VER = 'student-4.2'
APPS = {
    'kids': ('유돈노미 어린이', '12세 이하 어린이용 용돈 기록 앱입니다. 받은 용돈을 쓸 돈과 모을 돈 두 통에 나눠 넣고, 저금통 목표에 모읍니다. 매일 체크하고 부모님이 허락하는 상금·벌금 표, 부모님 보태기와 쿠폰, 짧은 게임, 돈을 모으면 자라는 생물이 있습니다.'),
    'teen': ('유돈노미 청소년', '18세 이하 청소년용 통장 쪼개기 가계부입니다. 받는·쓰는·고정 소비·모으는 통장으로 용돈을 나누고, 더 쓸 수 있는 돈과 하루 금액을 봅니다.'),
}
EXTRA = {'kids': ['game', 'pet'], 'teen': []}  # 판마다 더 부르는 파일(.css와 .js 한 쌍)
# student/game.js·game.css는 student/games/의, pet.js·pet.css는 student/pet/의 파일을 이 순서로 묶어 만듦(직접 고치지 말 것). 게임의 글을 고치면 games/font.py도 다시 실행
PACK = {'game.js': ('games', ['play.js', 'dive.js', 'bid.js', 'ride.js', 'open.js']), 'game.css': ('games', ['font.css', 'game.css']),
        'pet.js': ('pet', ['core.js', 'tree.js', 'jelly.js', 'moth.js', 'deer.js', 'open.js']), 'pet.css': ('pet', ['pet.css'])}
HEAD = '''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="claude:search" content="{desc}">
<meta name="theme-color" content="#1b1526">
{links}<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{title}">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<!-- {title} · {ver}. 이 파일은 student/build.py가 만듭니다. 기능은 student/app.js, 모양은 student/app.css에서 고칩니다. -->
{css}
</head>
<body>
<div class="app" id="app"></div>
<script>window.YDN_CFG={{mode:'{mode}'}};</script>
{js}
{sw}</body>
</html>
'''
LINKS = '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n<link rel="icon" href="icons/icon-192.png">\n'
# 어린이(갤럭시): 카카오톡에서 부모님의 답을 이 앱으로 공유하면 서버로 보내지 않고 여기서 받아 # 뒤에 넣어 엶
SHARE = '''
  if(e.request.method==='POST'&&u===self.registration.scope+'share'){e.respondWith(e.request.formData().then(d=>(['title','text','url'].map(k=>d.get(k)||'').join(' ').match(/\\[유돈노미 [AR]\\.[^\\]]*\\]/g)||['-']).join('')).catch(()=>'-').then(t=>Response.redirect('./#ok='+encodeURIComponent(t),303)));return}'''
SW_REG = "<script>if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(function(){})});</script>\n"
SW = '''// {title}: 이 폴더({mode}/)만 맡는 서비스 워커. 유돈노미 원본(맨 위 sw.js)과 따로 움직입니다. student/build.py가 만듭니다.
// 온라인이면 늘 새 버전을 받고, 인터넷이 없거나 3초 넘게 응답이 없으면 저장해 둔 것으로 엽니다.
const CACHE='ydn-{mode}-{ver}';
const SHARED=[{shared}];
// 앱 주인이 등록한 기기(sync)나 부모님을 등록한 휴대폰(okc·ask, QR을 쓸 때 jsqr·qr)에서만 부르는 파일. 미리 받지 않고, 부른 적이 있는 기기에만 저장해 둠
const OPT=['../student/sync.js','../student/okc.js','../student/ask.js','../student/jsqr.js','../ok/qr.js'];
const FILES=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'].concat(SHARED);
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{{cache:'reload'}})))).then(()=>self.skipWaiting()))}});
// 이 앱의 옛 캐시만 지웁니다(원본·다른 학생판 캐시는 건드리지 않음).
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ydn-{mode}-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
const WAIT=3000;
const shared=new Set(SHARED.concat(OPT).map(f=>new URL(f,self.registration.scope).href));
const saved=q=>caches.match(q,{{ignoreSearch:true}}).then(r=>r||(q.mode==='navigate'?caches.match('./index.html'):undefined));
self.addEventListener('fetch',e=>{{
  const u=e.request.url.split('?')[0];{share}
  if(e.request.method!=='GET'||!(u.startsWith(self.registration.scope)||shared.has(u)))return;
  let put;
  const net=fetch(e.request,{{cache:'no-cache'}}).then(r=>{{if(r.ok&&r.type==='basic'){{const c=r.clone();put=caches.open(CACHE).then(x=>x.put(e.request,c))}}return r}});
  e.waitUntil(net.then(()=>put).catch(()=>{{}}));
  const slow=new Promise(f=>setTimeout(f,WAIT)).then(()=>saved(e.request)).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved(e.request).then(r=>r||Response.error())));
}});
'''
def main():
    read = lambda f: open(os.path.join(ROOT, 'student', f), encoding='utf-8').read()
    for f, (d, parts) in PACK.items():
        open(os.path.join(ROOT, 'student', f), 'w', encoding='utf-8').write('/* student/build.py가 student/%s/에서 묶음 */\n' % d + '\n'.join(read(os.path.join(d, p)) for p in parts))
    out = sys.argv[1] if len(sys.argv) > 1 else None
    for mode, (title, desc) in APPS.items():
        q = '?v=' + VER
        css, js = ['app.css'] + [x + '.css' for x in EXTRA[mode]], [x + '.js' for x in EXTRA[mode]] + ['app.js']
        html = HEAD.format(title=title, desc=desc, ver=VER, mode=mode, links=LINKS,
                           css='\n'.join('<link rel="stylesheet" href="../student/%s%s">' % (f, q) for f in css),
                           js='\n'.join('<script src="../student/%s%s"></script>' % (f, q) for f in js), sw=SW_REG)
        open(os.path.join(ROOT, mode, 'index.html'), 'w', encoding='utf-8').write(html)
        open(os.path.join(ROOT, mode, 'sw.js'), 'w', encoding='utf-8').write(SW.format(title=title, mode=mode, ver=VER, share=SHARE if mode == 'kids' else '', shared=','.join("'../student/%s'" % f for f in js[::-1] + css)))
        if out:
            one = HEAD.format(title=title, desc=desc, ver=VER, mode=mode, links='',
                              css='<style>\n' + '\n'.join(map(read, css)) + '</style>', js='\n'.join('<script>\n' + read(f).replace('</script', '<\\/script') + '</script>' for f in js), sw='')
            open(os.path.join(out, '%s.html' % mode), 'w', encoding='utf-8').write(one)
    print('built', VER)
main()
