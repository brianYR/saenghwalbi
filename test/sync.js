/* 기기 간 동기화의 셈(sync.js의 합치기, 열쇠, 암호)을 시험함. 쓰는 법: node test/sync.js
   지어낸 기록만 씀. 화면과 서버까지 이은 시험은 여기에 없음(README의 '기기 간 동기화'에 확인할 것을 적어 둠) */
const C = require('../sync.js'), assert = require('assert');
const cp = x => JSON.parse(JSON.stringify(x));
let n = 0; const T = (name, f) => { const r = f(); if (r && r.then) return r.then(() => { n++ }, e => { console.error('✗ ' + name); throw e }); n++; };
const base = () => [{ envs: [{ id: 'sal', n: '급여', k: 'sal' }, { id: 'allow', n: '생활비', k: 'allow' }, { id: 'chg', n: '충전', k: 'set' }], pays: ['카드', '현금'], payEnv: { 카드: 'allow', 현금: 'allow' }, ess: ['식비'], ftypes: ['주거'], income: [{ id: 'i1', n: '월급', a: 100, d: 25 }], fixed: [{ id: 'f1', n: '관리비', t: '주거', a: 10, d: 25, env: 'sal', pm: '' }], annual: [], incM: { '2026-12': { i1: 5 } }, plan: { annualNow: 0 }, fills: [], incX: [], annX: [], bal: { d: '2026-12-01', a: { sal: 1000 } } },
  [{ id: 'p1', y: 2026, m: 12, d: 1, c: '식비', a: 100, t: '빵', pm: '카드', o: 0 }, { id: 'p2', y: 2026, m: 12, d: 2, c: '식비', a: 200, t: '', o: 0 }, { id: 'p3', y: 2026, m: 12, d: 3, c: '교통', a: 300, t: '', o: 0 }], ['식비', '교통']];
const ed = f => { const b = base(); f(b); return b }, m = (l, r, w = 'L', log = []) => C.merge3(base(), ed(l), ed(r), w, log), ids = L => L.map(x => x.id).join();
const N = () => {};
(async () => {
  T('바뀐 것이 없으면 그대로', () => assert.equal(C.cj(m(N, N)), C.cj(base())));
  T('양쪽에서 따로 적은 지출이 모두 남음', () => { const M = m(b => b[1].push({ id: 'a1', y: 2026, m: 12, d: 4, c: '식비', a: 1 }), b => b[1].push({ id: 'b1', y: 2026, m: 12, d: 4, c: '식비', a: 1 })); assert.equal(ids(M[1]).split(',').sort().join(), 'a1,b1,p1,p2,p3') });
  T('한쪽에서 지운 것은 되살아나지 않음', () => { for (const [l, r] of [[b => b[1].splice(1, 1), N], [N, b => b[1].splice(1, 1)], [b => b[1].splice(1, 1), b => b[1].splice(1, 1)], [b => b[1].splice(1, 1), b => b[1][0].a = 5]]) assert(!ids(m(l, r)[1]).includes('p2')) });
  T('지우기와 고치기가 겹치면 남기고 알림', () => { const g = [], M = m(b => b[1].splice(1, 1), b => b[1][1].a = 250, 'L', g); assert.equal(M[1].find(x => x.id === 'p2').a, 250); assert.equal(g.length, 1); assert(g[0].del) });
  T('같은 기록의 다른 칸은 둘 다 남음', () => { const g = [], M = m(b => b[1][0].a = 150, b => b[1][0].t = '우유', 'L', g), x = M[1].find(x => x.id === 'p1'); assert.equal(x.a + x.t, '150우유'); assert.equal(g.length, 0) });
  T('같은 칸이 어긋나면 나중에 고친 쪽, 다른 값은 목록에', () => { for (const [w, k, z] of [['L', 150, 170], ['R', 170, 150]]) { const g = [], M = m(b => b[1][0].a = 150, b => b[1][0].a = 170, w, g); assert.equal(M[1].find(x => x.id === 'p1').a, k); assert.equal(g[0].z, z) } });
  T('날짜는 섞이지 않음', () => { const g = [], M = m(b => { b[1][0].m = 11; b[1][0].d = 30 }, b => b[1][0].d = 31, 'R', g), x = M[1].find(x => x.id === 'p1'); assert.equal(x.m + '/' + x.d, '12/31'); assert.equal(g.length, 1) });
  T('지출 유형 이름을 바꾸는 동안 다른 쪽에서 새로 적어도 유형이 남음', () => { const M = m(b => { b[2][1] = '차비'; b[1][2].c = '차비' }, b => b[1].push({ id: 'b1', y: 2026, m: 12, d: 5, c: '교통', a: 9 })); assert(M[2].includes('차비') && M[2].includes('교통')) });
  T('지운 결제 방법과 계좌를 다른 쪽에서 새로 쓰면 되살림', () => { const M = m(b => { b[0].pays = ['현금']; delete b[0].payEnv.카드; b[0].envs.splice(2, 1); b[1][0].pm = '현금' }, b => { b[1].push({ id: 'b1', y: 2026, m: 12, d: 5, c: '식비', a: 9, pm: '카드' }); b[0].fills.push({ id: 'k1', y: 2026, m: 12, d: 5, a: 7, from: 'sal', to: 'chg' }) }); assert(M[0].pays.includes('카드')); assert(M[0].envs.some(e => e.id === 'chg')); assert.equal(M[0].payEnv.카드, 'allow') });
  T('급여 계좌는 하나만', () => { const M = m(b => { b[0].envs[0].k = 'set'; b[0].envs[1].k = 'sal' }, b => { b[0].envs[0].k = 'set'; b[0].envs[2].k = 'sal' }, 'R'); assert.equal(M[0].envs.filter(e => e.k === 'sal').length, 1); assert.equal(M[0].envs.find(e => e.k === 'sal').id, 'chg') });
  T('수시지출 계좌를 서로 다르게 정해도 하나는 남음', () => { const M = m(b => { b[0].envs[1].k = 'set'; b[0].envs[2].k = 'allow' }, b => { b[0].envs[1].k = 'set'; b[0].envs.push({ id: 'n', n: '새', k: 'allow' }); b[0].envs.splice(2, 1) }); assert.equal(M[0].envs.filter(e => e.k === 'allow').length, 1) });
  T('결제 방법을 이은 계좌가 지워졌으면 되살림', () => { const M = m(b => b[0].envs.splice(2, 1), b => b[0].payEnv.카드 = 'chg'); assert(M[0].envs.some(e => e.id === 'chg')) });
  T('합쳐도 받은 기록은 고치지 않음(바탕이 되므로)', () => { const L = ed(b => { b[0].pays = ['현금']; b[2].pop() }), Q = ed(b => { b[1].push({ id: 'b1', y: 2026, m: 12, d: 5, c: '교통', a: 9, pm: '카드' }); b[0].fixed[0].a = 77 }), z = C.cj(Q); C.merge3(base(), L, Q, 'L', []); assert.equal(C.cj(Q), z) });
  T('기준일 통장 금액은 통째로 한쪽', () => { const g = [], M = m(b => b[0].bal = { d: '2026-12-10', a: { sal: 5 } }, b => b[0].bal = { d: '2026-12-11', a: { sal: 6 } }, 'R', g); assert.equal(C.cj(M[0].bal), C.cj({ d: '2026-12-11', a: { sal: 6 } })); assert.equal(g.length, 1) });
  T('달별 수입은 달마다 따로', () => { const M = m(b => b[0].incM['2026-11'] = { i1: 7 }, b => b[0].incM['2026-12'].i1 = 8); assert.equal(C.cj(M[0].incM), C.cj({ '2026-11': { i1: 7 }, '2026-12': { i1: 8 } })) });
  T('순서 바꾸기와 새로 넣기가 함께', () => { assert.equal(C.order(['a', 'b', 'c'], ['c', 'a', 'b'], ['a', 'b', 'x', 'c'], new Set('abcx')).join(''), 'cabx'); assert.equal(C.order(['a', 'b', 'c'], ['a', 'y', 'b', 'c'], ['a', 'b', 'c', 'x'], new Set('abcxy')).join(''), 'aybcx') });
  T('처음 합치기: 다른 것은 더하고 똑같은 것은 하나로', () => { const L = ed(b => { b[1] = [{ id: 'q1', y: 2026, m: 12, d: 1, c: '식비', a: 100, t: '빵', pm: '카드' }, { id: 'q2', y: 2026, m: 12, d: 1, c: '식비', a: 100, t: '빵', pm: '카드' }, { id: 'q3', y: 2026, m: 11, d: 9, c: '술', a: 5, t: '', pm: '카드2' }]; b[2] = ['식비', '술'] }), J = C.join(L, base()); assert.equal(J.add, 2); assert.equal(J.dup, 1); assert.equal(J.T[1].length, 5); assert(J.T[2].includes('술')); assert(J.T[0].pays.includes('카드2')); assert.equal(J.T[0].income[0].a, 100) });
  T('메모장: 한쪽만 고치면 그대로, 둘 다 고치면 나중 것과 목록, 처음 합칠 때는 이어 붙임', () => { const g = []; assert.equal(m(b => b[0].memo = '가', N, 'R', g)[0].memo, '가'); assert.equal(g.length, 0); assert.equal(m(b => b[0].memo = '가', b => b[0].memo = '나', 'L', g)[0].memo, '가'); assert.equal(g[0].z, '나'); const J = (x, y) => C.join(ed(b => { if (x) b[0].memo = x }), ed(b => { if (y) b[0].memo = y })).T[0].memo; assert.equal(J('가', '나'), '나\n\n가'); assert.equal(J('가', ''), '가'); assert.equal(J('', '나'), '나'); assert.equal(J('나', '나'), '나') });
  T('살 것 목록: 두 기기에서 더한 것은 모두 남고, 한쪽에서 비운 것은 되살아나지 않음', () => { const w = (i, n, a) => ({ id: i, n, a, wg: 'b', wo: 1 }), W = ed(b => b[0].wish = [w('w1', '컵', 5), w('w2', '책', 7)]), on = f => { const x = JSON.parse(JSON.stringify(W)); f(x); return x }, ids = M => M[0].wish.map(x => x.id).join(); assert.equal(ids(C.merge3(base(), ed(b => b[0].wish = [w('a', '가', 1)]), ed(b => b[0].wish = [w('b', '나', 2)]), 'L', [])).split(',').sort().join(), 'a,b'); assert.equal(ids(C.merge3(W, on(b => b[0].wish = []), on(b => b[0].wish.push(w('w3', '펜', 1))), 'L', [])), 'w3'); const J = C.join(ed(b => b[0].wish = [w('x', '컵', 5), w('y', '신발', 9)]), W).T; assert.equal(J[0].wish.map(x => x.n).join(), '컵,책,신발') });
  T('처음 합치기: 번호가 같은데 내용이 다르면 적어 둠', () => { const J = C.join(ed(b => { b[1][0].a = 999; b[1][1].o = 5 }), base()); assert.equal(J.add, 0); assert.equal(J.dif.length, 1); assert.equal(J.dif[0].z.a, 999); assert.equal(J.T[1].find(x => x.id === 'p1').a, 100) });
  T('서버가 잠깐 거절한 것과 등록이 끊긴 것 가리기', () => { const t = 1e12, m = 60000; assert(!C.isCut(t, 1, t)); assert(!C.isCut(t, 9, t + 9 * m)); assert(!C.isCut(t, 2, t + 60 * m)); assert(C.isCut(t, 3, t + 10 * m)) });
  T('한꺼번에 지운 것 알아보기', () => { const a = base(); a[1] = Array.from({ length: 50 }, (_, i) => ({ id: 'z' + i })); const b = cp(a); b[1] = b[1].slice(0, 46); assert(!C.isBulk(C.gone(a, b))); b[1] = b[1].slice(0, 29); assert(C.isBulk(C.gone(a, b))); const c = base(); c[1] = []; c[0].income = []; c[0].fixed = []; assert(C.isBulk(C.gone(base(), c))) });
  /* 아무렇게나: 기기 셋이 섞어서 적고 고치고 지우고 순서를 바꾸며, 서버의 판을 견주어 올림. 끝에는 셋이 똑같고, 적은 것은 모두 있고, 지운 것은 없어야 함 */
  T('기기 셋, 아무 순서로 2,000번', () => {
    let sd = 7; const R = k => (sd = (sd * 1103515245 + 12345) % 2147483648, (sd >>> 9) % k);
    for (let g = 0; g < 40; g++) {
      let srv = { v: 1, j: base() }, id = 0; const D = [0, 1, 2].map(i => ({ i, b: base(), bv: 1, s: base(), on: 1 })), made = new Set(['p1', 'p2', 'p3']), dead = new Set(), touch = new Map();
      const sync = d => { if (srv.v > d.bv) { const L = d.s, M = C.merge3(d.b, L, srv.j, R(2) ? 'L' : 'R'); d.s = cp(M); d.b = cp(srv.j); d.bv = srv.v } if (C.cj(d.s) !== C.cj(d.b)) { srv = { v: srv.v + 1, j: cp(d.s) }; d.b = cp(d.s); d.bv = srv.v } };
      for (let k = 0; k < 50; k++) { const d = D[R(3)], q = R(10), L = d.s[1];
        if (q < 4) { const x = 'n' + (++id) + 'd' + d.i; L.splice(R(L.length + 1), 0, { id: x, y: 2026, m: 12, d: 1 + R(28), c: R(2) ? '식비' : '교통', a: R(1000), o: R(9) - 4 }); made.add(x) }
        else if (q < 6 && L.length) { const x = L[R(L.length)]; x.a = R(1000); touch.set(x.id, k) }
        else if (q === 6 && L.length) { const i = R(L.length); dead.add(L[i].id); L.splice(i, 1) }
        else if (q === 7) { const x = L.splice(R(L.length || 1), 1)[0]; if (x) L.splice(R(L.length + 1), 0, x) }
        else sync(d) }
      for (let t = 0; t < 3; t++) D.forEach(sync);
      assert.equal(C.cj(D[0].s), C.cj(D[1].s)); assert.equal(C.cj(D[1].s), C.cj(D[2].s));
      const have = new Set(D[0].s[1].map(x => x.id)); assert.equal(have.size, D[0].s[1].length);
      for (const x of made) if (!dead.has(x)) assert(have.has(x), '잃은 기록 ' + x);
      for (const x of dead) if (!touch.has(x)) assert(!have.has(x), '되살아난 기록 ' + x);
    }
  });
  T('열쇠: 20글자, 잘못 적으면 알아봄, 헷갈리는 글자', () => { for (let i = 0; i < 300; i++) { const k = C.keyNew(); assert.equal(k.length, 20); assert.equal(C.keyFix(C.keyShow(k).toLowerCase()), k); assert.equal(C.keyFix(k.replace(/0/g, 'o').replace(/1/g, 'l')), k); const j = i % 19, z = k.slice(0, j) + (k[j] === 'A' ? 'B' : 'A') + k.slice(j + 1); assert.notEqual(C.keyFix(z), z) } assert.equal(C.keyFix('ABC'), '') });
  await T('같은 열쇠는 같은 값, 등록 값으로는 암호 열쇠를 알 수 없음', async () => { const k = C.keyNew(), a = await C.derive(k), b = await C.derive(k), c = await C.derive(C.keyNew()); assert.deepEqual(a, b); assert.notEqual(a.enc, c.enc); assert.notEqual(a.reg, a.enc); assert.equal(a.fp, await C.sha(a.reg)); assert.match(a.fp, /^[\w-]{43}$/) });
  await T('잠그고 풀기, 다른 열쇠·다른 판·고친 덩어리는 안 풀림', async () => { const a = await C.derive(C.keyNew()), b = await C.derive(C.keyNew()), o = { j: base(), t: '한글 ✓' }, s = await C.seal(a.enc, o, 'yd1|3'); assert.match(s, /^[\w-]+$/); assert(!Buffer.from(s, 'base64url').toString('latin1').includes('annualNow')); assert.deepEqual(await C.unseal(a.enc, s, 'yd1|3'), o); await assert.rejects(C.unseal(b.enc, s, 'yd1|3')); await assert.rejects(C.unseal(a.enc, s, 'yd1|4')); const z = s.slice(0, 40) + (s[40] === 'A' ? 'B' : 'A') + s.slice(41); await assert.rejects(C.unseal(a.enc, z, 'yd1|3')) });
  console.log(`${n}가지 모두 맞음`);
})().catch(e => { console.error(e); process.exit(1) });
