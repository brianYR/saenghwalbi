#!/usr/bin/env python3
"""가장 새 호를 본떠 새 호의 초안을 만든다. 저장소만 있으면 된다.

  python3 news/tools/next_issue.py 2027-01-03 /tmp/새호.html

날짜와 윗줄만 새 날짜로 바뀐 초안이 나온다. 글, 그림, 문제, 출처는 지난 호 그대로이니 모두 새로 쓴다.
다 쓴 뒤 add_issue.py 로 싣는다. 바꾸지 않은 글이 남아 있으면 add_issue.py 가 싣지 않고 알려 준다.
"""
import json, pathlib, re, sys
from add_issue import HERE, korean, stamp

if len(sys.argv) != 3:
    sys.exit(__doc__)
day, out = sys.argv[1:]
book = json.loads((HERE / 'issues.json').read_text())['issues']
if day <= book[-1]['id']:
    sys.exit(f'멈춤: {book[-1]["id"]} 호가 이미 있습니다')
t = (HERE / 'issue' / f'{book[-1]["id"]}.html').read_text()
t = re.sub(r'data-issue="[^"]*"', f'data-issue="{day}"', t, count=1)
t = re.sub(r'("issue": ")[^"]*"', rf'\g<1>{day}"', t, count=1)
t = stamp(t, day, len(book) + 1, None)
pathlib.Path(out).write_text(t)
print(f'{korean(day)} 제{len(book) + 1}호 초안: {out} (본뜬 호 {book[-1]["id"]})')
