# 게임 글꼴 줄이기: python3 student/games/font.py BlackHanSans-Regular.ttf (fonttools, brotli 필요)
# games/*.js에 나오는 글자만 남겨 games/font.css에 넣음. 게임의 글을 고치거나 게임을 더하면 다시 실행한 뒤 build.py를 실행
# 글꼴: Black Han Sans, Copyright 2015 The Black Han Sans Project Authors (https://github.com/zesstype/Black-Han-Sans), SIL Open Font License 1.1
import sys, os, re, io, base64
from fontTools import subset
from fontTools.ttLib import TTFont
D = os.path.dirname(os.path.abspath(__file__))
t = ''.join(open(os.path.join(D, f), encoding='utf-8').read() for f in sorted(os.listdir(D)) if f.endswith('.js'))
t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
ch = sorted(set(c for c in t if '가' <= c <= '힣') | set(map(chr, range(32, 127))) | set('✓×·…'))
f = TTFont(sys.argv[1]); s = subset.Subsetter(subset.Options(layout_features=['*'], notdef_outline=True, name_IDs=[0, 1, 2, 13, 14])); s.populate(text=''.join(ch)); s.subset(f)
f.flavor = 'woff2'; b = io.BytesIO(); f.save(b)
open(os.path.join(D, 'font.css'), 'w', encoding='utf-8').write('/* Black Han Sans(게임에 나오는 글자만). Copyright 2015 The Black Han Sans Project Authors (https://github.com/zesstype/Black-Han-Sans). SIL Open Font License 1.1. games/font.py가 만듦 */\n@font-face{font-family:"Black Han Sans";font-weight:400;font-display:block;src:url(data:font/woff2;base64,' + base64.b64encode(b.getvalue()).decode() + ') format("woff2")}\n')
print(len(ch), '글자', len(b.getvalue()), '바이트')
