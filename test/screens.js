// 화면 수 세기. node test/screens.js
// 기준(12.20-331): 탭 다섯, 화면 모두 열둘(지출 3, 통계 3, 고정지출 2, 설정 2, 연간 2).
// 단순화(12.20-316~328)로 여덟까지 줄였다가, 사용자의 요청으로 통계·고정지출·설정·연간을 나누면서 열둘이 됨.
// 화면을 더하고 싶으면 먼저 뺄 화면을 정하고, 그래도 늘려야 하면 사용자께 여쭌 뒤 MAX를 고칠 것.
const MAX = 12, TABS = 5;
const t = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const body = t.slice(t.indexOf('<main'), t.indexOf('</main>'));
const S = body.split(/(?=<section id="v-)/).slice(1).map(s => {
  // 탭 맨 위의 화면 버튼 묶음(.hvs)에 든 버튼 수가 그 탭의 화면 수. 묶음이 없으면 하나
  const m = s.match(/<div class="[^"]*\bhvs\b[^"]*"[^>]*>([\s\S]*?)<\/div>/);
  return [s.match(/id="v-(\w+)"/)[1], m ? (m[1].match(/<button/g) || []).length : 1];
});
const nav = (t.slice(t.indexOf('<nav aria-label="화면">')).split('</nav>')[0].match(/<a /g) || []).length;
const n = S.reduce((a, x) => a + x[1], 0);
console.log(S.map(x => x.join(' ')).join(', '), '/ 화면', n, '/ 탭', nav);
// 화면에 놓아 둔 칸의 id가 겹치면 뒤의 칸이 눌리지 않음(12.20-329에서 한 번 겪음)
const id = {}, dup = [];
t.slice(t.indexOf('<body'), t.lastIndexOf('</body>')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/ id="([^"]+)"/g, (_, i) => { if (id[i]) dup.push(i); id[i] = 1; return ''; });
if (dup.length) { console.error('겹친 id: ' + dup.join(', ')); process.exit(1); }
if (n > MAX || nav > TABS || S.length !== nav) { console.error(`화면은 ${MAX}개, 탭은 ${TABS}개까지입니다. README의 '화면' 항목을 읽어 보세요.`); process.exit(1); }
