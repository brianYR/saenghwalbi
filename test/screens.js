// 화면 수 세기. node test/screens.js
// 앱 단순화(12.20-316~328)에서 정한 기준: 탭 다섯, 화면 모두 여덟(지출 3, 고정지출 2, 연간·통계·설정 하나씩).
// 화면을 더하고 싶으면 먼저 뺄 화면을 정하고, 그래도 늘려야 하면 사용자께 여쭌 뒤 MAX를 고칠 것.
const MAX = 8, TABS = 5;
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
if (n > MAX || nav > TABS || S.length !== nav) { console.error(`화면은 ${MAX}개, 탭은 ${TABS}개까지입니다. README의 '화면' 항목을 읽어 보세요.`); process.exit(1); }
