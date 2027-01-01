#!/usr/bin/env python3
"""새 호를 공개 앱에 싣는다.

  python3 news/tools/add_issue.py 2027-01-03 공개판.html [--pages 8]

공개판.html 은 제작 틀이 만든 여덟 면짜리 한 쪽(부모용 화면을 뺀 것)이다. 이 도구는
맨 윗줄을 「날짜 제○호(전체 ○면) / 물음표 신문 / 지난 날짜 다시보기」로 바꾸고, 머리기사의 그림과
앞글을 본문 기사에 붙이고, 「오늘은 어디까지」를 짧은 설명으로 바꾼 뒤 issue/, issues.json,
version.json, index.html 을 고친다. 틀이 달라 자리를 찾지 못하면 아무것도 쓰지 않고 멈춘다.
"""
import argparse, datetime, hashlib, json, pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent.parent
NUM = dict(한=1, 두=2, 세=3, 네=4, 다섯=5, 여섯=6, 일곱=7, 여덟=8, 아홉=9, 열=10)
HEAD = '''<link rel="stylesheet" href="../app.css">
<link rel="manifest" href="../manifest.webmanifest">
<link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<link rel="icon" href="../icons/icon-192.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="물음표 신문">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15171C" media="(prefers-color-scheme: dark)">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
'''
BAR = '''<header class="bar day"><button type="button" id="day" aria-expanded="false" aria-controls="cal"><span class="dl"><b id="dt">{date}</b> <span id="no">제{n}호(전체 {pages}면)</span></span><span class="ti">물음표 신문</span><span class="re">지난 날짜 다시보기<svg viewBox="0 0 20 12" aria-hidden="true"><path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button><div hidden></div><i id="prog" hidden></i></header>'''
WAY = '''<section class="way" id="way" data-tab="1면"><div class="w"><div><h2>큰 기사는 세 계단입니다</h2>{key}</div><div><h2>모르는 낱말은 누르세요</h2><p class="eg"><button type="button" class="qw" id="eg">{word}</button><svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 10h32M26 3l8 7-8 7" fill="none" stroke="#1B1E25" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="bk">내 공책</span></p><p>위의 ‘{word}’ 낱말을 눌러 연습해 보세요. 기사 글에서도 모르는 낱말을 손가락이나 마우스로 한 번 누르면 물음표가 붙고, 신문 맨 끝 ‘내 공책’에 모입니다. 다시 누르면 지워집니다. 종이 신문에서는 낱말 옆에 연필로 ?를 적으세요.</p></div></div></section>'''


def stop(msg):
    sys.exit('멈춤: ' + msg + ' (아무것도 쓰지 않았습니다)')


def one(t, pattern, what):
    m = re.findall(pattern, t, re.S)
    if len(m) != 1:
        stop(f'{what} 자리를 하나로 정하지 못했습니다({len(m)}곳)')
    return m[0]


def convert(t, day, n, pages):
    d = datetime.date.fromisoformat(day)
    date = f'{d.month}월 {d.day}일 {"월화수목금토일"[d.weekday()]}요일'
    if 'data-issue=' in t:
        stop('이미 바꾼 신문입니다')
    if not re.search(r'<div id="parents" hidden></div>', t):
        stop('부모용 화면이 비어 있지 않습니다. 공개판으로 만드세요')
    if f'"issue": "{day}"' not in t:
        stop(f'신문 안의 날짜가 {day} 이 아닙니다')
    if 'id="g-hall"' in t and 'class="hs"' not in t:
        stop('「우리 집 작은 국회」에 차례(<ol class="hs">)가 없습니다. 지난 호처럼 쉽게 풀어 쓰세요')

    def swap(a, b):
        nonlocal t
        if t.count(a) != 1:
            stop(f'「{a[:40]}」 자리를 하나로 정하지 못했습니다({t.count(a)}곳)')
        t = t.replace(a, b)

    if pages is None:
        m = re.search(r'모두 (\S+) 면</span>', t)
        pages = NUM.get(m.group(1)) if m else None
        if not pages:
            stop('몇 면인지 찾지 못했습니다. --pages 로 알려 주세요')
    swap('<html lang="ko">', f'<html lang="ko" data-issue="{day}">')
    swap(one(t, r'<title>.*?</title>', '제목'), f'<title>물음표 신문 {date}</title>')
    i = t.index('</style></head>') + len('</style>')
    t = t[:i] + HEAD + t[i:]
    swap(one(t, r'<nav class="bar".*?</nav>', '면 메뉴'), BAR.format(date=date, n=n, pages=pages))
    # 맨 윗줄 아래의 안내
    swap('<h1>물음표 신문</h1>', '<h1 class="sr">물음표 신문</h1>')
    swap(one(t, r'<p class="meta"><b>.*?</b>', '안내'), '<p class="meta">')
    swap(one(t, r'<span>[^<]*에 읽는 신문, 모두 [^<]*</span>', '안내의 날짜'), '')
    # 머리기사를 본문에
    pic = one(t, r'<a class="cpic" href="#p2".*?</a>', '머리기사 그림')
    swap(pic, '')
    lead = one(t, r'<div class="w lead">.*?</div>', '머리기사 앞글')
    swap(lead, '')
    say = one(lead, r'<p>(.*?)\s*<a href="#p2">이어 읽기</a></p>', '머리기사 글')
    story = one(t, r'<section class="story" id="p2".*?</header>', '큰 이야기 하나')
    new = re.sub(r'<p class="deck">.*?</p>', lambda m: f'<p class="deck">{say}</p>', story, count=1, flags=re.S)
    new = new.replace('><div class="w">', '><div class="bpic">' + re.search(r'<svg.*</svg>', pic, re.S).group(0) + '</div><div class="w">', 1)
    if new.count('class="bpic"') != 1 or say not in new:
        stop('머리기사를 본문에 붙이지 못했습니다')
    swap(story, new)
    t = re.sub(r'(<b>우리가 [^<]*?) 맨 위에 놓은 까닭</b>', r'\1 첫 기사로 놓은 까닭</b>', t)
    t = t.replace('소식을 맨 위에 놓을 편집장', '소식을 첫 기사로 놓을 편집장')
    # 오늘은 어디까지
    way = one(t, r'<section class="way" id="way".*?</section>', '오늘은 어디까지')
    word = re.search(r'<section class="words">.*?<dt>([^<]+)</dt>', t, re.S)
    swap(way, WAY.format(key=one(way, r'<ul class="key">.*?</ul>', '계단 그림'), word=word.group(1) if word else '낱말'))
    i, j = t.find('const S=CFG.tabs.map'), t.find("$$('.opts').forEach")
    if not 0 < i < j:
        stop('할 일 목록 스크립트를 찾지 못했습니다')
    t = t[:i] + t[j:]
    swap('const fillAll=()=>{path();', 'const fillAll=()=>{')
    # 날마다 나오는 신문의 말
    for a, b in (('이번 주 식탁 질문', '오늘의 식탁 질문'), ('다음 주에 다시 묻습니다', '다음 신문에서 다시 묻습니다')):
        t = t.replace(a, b)
    swap('</body></html>', '<script src="../app.js"></script></body></html>')
    title = re.sub(r'<[^>]+>', '', one(new, r'<h2>(.*?)</h2>', '머리기사 제목'))
    return t, title


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('day')
    a.add_argument('file')
    a.add_argument('--pages', type=int)
    a = a.parse_args()
    book = json.loads((HERE / 'issues.json').read_text()) if (HERE / 'issues.json').exists() else {'issues': []}
    old = [x for x in book['issues'] if x['id'] == a.day]
    last = max((x['id'] for x in book['issues']), default='')
    if not old and a.day < last:
        stop(f'{last} 호가 이미 있어 그보다 앞선 날짜는 끼워 넣지 않습니다(호수가 어긋남)')
    n = old[0]['n'] if old else len(book['issues']) + 1
    html, title = convert(pathlib.Path(a.file).read_text(), a.day, n, a.pages)
    row = {'id': a.day, 'n': n, 't': title}
    book['issues'] = sorted([x for x in book['issues'] if x['id'] != a.day] + [row], key=lambda x: x['id'])
    latest = book['issues'][-1]['id']
    index = (HERE / 'index.html').read_text()
    index = re.sub(r"LATEST='[^']*'", f"LATEST='{latest}'", index)
    index = re.sub(r'href="issue/[^"]*"', f'href="issue/{latest}.html"', index)
    (HERE / 'issue').mkdir(exist_ok=True)
    (HERE / 'issue' / f'{a.day}.html').write_text(html)
    (HERE / 'issues.json').write_text(json.dumps(book, ensure_ascii=False, indent=1) + '\n')
    (HERE / 'index.html').write_text(index)
    (HERE / 'version.json').write_text(json.dumps({'build': hashlib.sha256((html + index).encode()).hexdigest()[:10], 'latest': latest}))
    print(f'{a.day} 제{n}호 「{title}」를 실었습니다. 가장 새 호: {latest}')


if __name__ == '__main__':
    main()
