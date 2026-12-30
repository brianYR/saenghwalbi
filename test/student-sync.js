/* 학생판 동기화의 셈(student/sync.js의 합치기, 열쇠, 암호)을 시험함. 쓰는 법: node test/student-sync.js
   지어낸 기록만 씀. 가계부의 sync.js와 같은 열쇠에서 같은 값이 나오는지도 견줌 */
const S = require('../student/sync.js'), G = require('../sync.js'), assert = require('assert');
const cp = x => JSON.parse(JSON.stringify(x));
let n = 0; const T = (name, f) => { const q = e => { console.error('✗ ' + name); throw e }; let r; try { r = f() } catch (e) { q(e) } if (r && r.then) return r.then(() => { n++ }, q); n++ };
const base = () => ({ d: { v: 2, mode: 'kids', seq: 20, acs: {}, split: { spend: 70, save: 30 }, allow: { a: 0, day: 0 }, plans: {}, posted: {}, fixed: [{ id: 9, name: '폰', a: 100, day: 5, start: '2026-11' }],
  goals: [{ id: 7, name: '자전거', emo: '🚲', target: 9000, monthly: 0 }, { id: 8, name: '책', emo: '📚', target: 500, monthly: 0 }],
  recs: [{ id: 1, t: 'in', a: 1000, c: 'allow', m: '', d: '2026-12-01', sp: { spend: 700, save: 300 } }, { id: 2, t: 'out', a: 200, c: 'snack', m: '', d: '2026-12-02', ac: 'spend' }, { id: 3, t: 'tag', g: 7, a: 300, d: '2026-12-02' }],
  par: { pin: { h: 'a', s: 'b' }, on: true, rate: 20, cap: 1000, lvl: 300, log: [], cps: [{ u: 'c1', p: '약속', r: '영화', s: 'open', d: '2026-12-01', e: '' }], sv: { on: true, a: 500, m: 99, r: '산책', lvl: 300 }, bad: { n: 0, t: 0 } } } });
const ed = f => { const b = base(); f(b.d); return b }, N = () => {}, m = (l, r, w = 'L', log = []) => S.merge3(base(), ed(l), ed(r), w, log).d, ids = d => d.recs.map(x => x.id).sort((a, b) => a - b).join();
const bal = d => { const b = { spend: 0, save: 0 }; d.recs.forEach(r => { if (r.t === 'in') { if (r.sp) for (const k in r.sp) b[k] += r.sp[k]; else b[r.ac] += r.a } else if (r.t === 'out') b[r.ac] -= r.a; else if (r.t === 'move') { b[r.from] -= r.a; b[r.to] += r.a } }); return b }, saved = (d, g) => d.recs.reduce((s, r) => s + (r.g === g ? S.gp(r) : 0), 0);
const out = (id, a = 10, x = {}) => ({ id, t: 'out', a, c: 'snack', m: 'r' + id, d: '2026-12-03', ac: 'spend', ...x });
(async () => {
  T('바뀐 것이 없으면 그대로', () => assert(S.same({ d: m(N, N) }, base())));
  T('양쪽에서 따로 적은 것이 모두 남음', () => assert.equal(ids(m(d => d.recs.push(out(101)), d => d.recs.push(out(102)))), '1,2,3,101,102'));
  T('한쪽에서 지운 것은 되살아나지 않음', () => { for (const [l, r] of [[d => d.recs.splice(1, 1), N], [N, d => d.recs.splice(1, 1)], [d => d.recs.splice(1, 1), d => d.recs.push(out(9e3))], [d => d.recs.push(out(9e3)), d => d.recs.splice(1, 1)]]) assert(!m(l, r).recs.some(x => x.id === 2)) });
  T('번호만 같고 내용이 다른 새 기록은 둘 다 남음', () => { const d = m(d => d.recs.push(out(50, 11)), d => d.recs.push(out(50, 22))); assert.equal(d.recs.length, 5); assert.equal(new Set(d.recs.map(x => x.id)).size, 5) });
  T('저금통의 다른 칸은 둘 다, 같은 칸은 나중에 고친 쪽', () => { const g = []; let d = m(d => d.goals[0].name = '새 자전거', d => d.goals[0].target = 5000, 'L', g); assert.equal(d.goals[0].name + d.goals[0].target, '새 자전거5000'); assert.equal(g.length, 0); for (const [w, v] of [['L', 1], ['R', 2]]) { const g = []; d = m(d => d.goals[0].target = 1, d => d.goals[0].target = 2, w, g); assert.equal(d.goals[0].target, v); assert.equal(g.length, 1); assert.equal(g[0].c, 3 - v) } });
  const del = d => { const s = saved(d, 7); d.recs.push({ id: 200, t: 'tag', g: 7, a: -s, d: '2026-12-04', gn: '자전거' }); d.recs.forEach(r => { if (r.g === 7) r.gn = '자전거' }); d.goals.shift() };
  T('저금통을 지운 것은 그대로 지워지고 남은 몫은 0', () => { const d = m(del, d => d.recs.push(out(101))); assert(!d.goals.some(g => g.id === 7)); assert.equal(saved(d, 7), 0) });
  T('지운 저금통에 다른 기기가 돈을 넣었으면 남김(돈도 그대로)', () => { for (const sw of [0, 1]) { const g = [], put = d => d.recs.push({ id: 101, t: 'move', from: 'spend', to: 'save', g: 7, a: 100, d: '2026-12-04' }), d = sw ? m(put, del, 'L', g) : m(del, put, 'L', g); assert(d.goals.some(x => x.id === 7)); assert.equal(saved(d, 7), 400); assert.equal(g[0].k, 'keep'); assert.deepEqual(bal(d), { spend: 400, save: 400 }) } });
  T('지운 저금통의 기록을 다른 기기가 지웠으면 남은 몫을 다시 0으로', () => { for (const sw of [0, 1]) { const rm = d => d.recs.splice(2, 1), d = sw ? m(rm, del) : m(del, rm); assert(!d.goals.some(x => x.id === 7)); assert.equal(saved(d, 7), 0) } });
  T('두 기기에서 같은 저금통을 저마다 지워도 남은 몫은 0', () => { const d = m(del, d => { del(d); d.recs[d.recs.length - 1].id = 201 }); assert.equal(saved(d, 7), 0); assert.equal(d.recs.filter(x => x.gn && x.a < 0).length, 1) });
  const post = id => d => { d.recs.push({ id, t: 'out', a: 100, c: 'sub', m: '폰', d: '2026-12-05', fx: 9, ac: 'spend' }); d.posted['9|2026-12'] = 1 };
  T('매달 나가는 돈을 두 기기가 저마다 적어도 하나만', () => { const d = m(post(301), post(302)); assert.equal(d.recs.filter(x => x.fx === 9).length, 1); assert.equal(d.recs.find(x => x.fx === 9).id, 302) });
  T('매달 나가는 돈을 한쪽에서 지웠으면 지운 채로', () => { const pd = d => { d.posted['9|2026-12'] = 1 }; assert(!m(pd, post(302)).recs.some(x => x.fx)); assert(!m(post(301), pd).recs.some(x => x.fx)) });
  T('옮길 돈을 두 기기에서 눌러도 한 번만', () => { const pl = id => d => { d.recs.push({ id, t: 'move', from: 'spend', to: 'save', a: 50, d: '2026-12-05', pl: 'x' }); d.plans.x = 1 }; const d = m(pl(1001), pl(1002)); assert.equal(d.recs.filter(x => x.pl).length, 1); const e = m(pl(1001), d => d.plans.x = 'skip', 'R'); assert.equal(e.plans.x, 1) });
  T('똑같은 기록이 양쪽에 있으면 지우지 않고 알림', () => { const g = [], d = m(d => d.recs.push(out(101, 5, { m: '' })), d => d.recs.push(out(102, 5, { m: '' })), 'L', g); assert.equal(d.recs.length, 5); assert.equal(g[0].k, 'twin') });
  T('비율·용돈은 통째로 한쪽', () => { const d = m(d => d.split = { spend: 50, save: 50 }, d => d.split = { spend: 90, save: 10 }, 'R'); assert.deepEqual(d.split, { spend: 90, save: 10 }) });
  T('보상: 쿠폰은 더 나아간 쪽, 틀린 횟수는 이 기기 것, 지운 쿠폰은 지운 채로', () => { const d = m(d => { d.par.cps[0].s = 'asked'; d.par.bad = { n: 3, t: 5 } }, d => { d.par.cps[0].s = 'ready'; d.par.bad = { n: 1, t: 1 } }); assert.equal(d.par.cps[0].s, 'ready'); assert.equal(d.par.bad.n, 3); assert.equal(m(d => d.par.cps = [], N).par.cps.length, 0); assert.equal(m(N, d => d.par.log.push({ u: 'z' })).par.log.length, 1) });
  /* 보태기와 모으기 쿠폰(app.js의 matchPay · saveTick과 같은 셈): 이미 셈한 금액 lvl */
  const tg = d => d.recs.reduce((s, r) => s + S.gp(r), 0), put = (id, a) => d => d.recs.push({ id, t: 'move', from: 'spend', to: 'save', g: 7, a, d: '2026-12-06' }), all = (...f) => d => f.forEach(g => g(d));
  const pay = id => d => { const p = d.par, b = Math.max(0, tg(d) - p.lvl), a = Math.floor(b * p.rate / 1000) * 10; if (!a) return; d.recs.push({ id, t: 'in', a, c: 'match', m: '', d: '2026-12-06', ac: 'save', g: 7 }); p.log.push({ u: 'm' + id, k: 'm', a, b, d: '2026-12-06' }); p.lvl = Math.max(p.lvl, tg(d)); p.sv.lvl += a };
  let cu = 0; const tick = d => { const v = d.par.sv; while (tg(d) - v.lvl >= v.a) { d.par.cps.push({ u: 's' + ++cu, p: '', r: v.r, s: 'asked', d: '2026-12-06', e: '', k: 's', a: v.a }); v.lvl += v.a } }, sc = d => d.par.cps.filter(c => c.k === 's').length;
  T('보태기: 두 기기에서 저마다 넣고 보태도 같은 돈을 두 번 셈하지 않음', () => { let d = m(all(put(101, 1000), pay(102)), all(put(201, 2000), pay(202))); assert.equal(tg(d) - d.par.lvl, 0); assert.equal(d.par.log.length, 2); d = m(all(put(101, 1000), pay(102)), put(201, 2000)); assert.equal(tg(d) - d.par.lvl, 2000);
    const B = { d: ed(put(90, 1000)).d }, e = f => { const x = cp(B); f(x.d); return x }, one = S.merge3(B, e(pay(102)), e(pay(202)), 'L').d; assert.equal(tg(one) - one.par.lvl, 0); const two = S.merge3(B, e(pay(102)), e(put(201, 500)), 'L').d; assert.equal(tg(two) - two.par.lvl, 500) });
  T('모으기 쿠폰: 저마다 모은 만큼 나오고, 기다리던 같은 돈으로는 한 장만', () => { let d = m(all(put(101, 500), tick), all(put(201, 700), tick)); assert.equal(sc(d), 2); assert.equal(tg(d) - d.par.sv.lvl, 200);
    const B = ed(d => { put(90, 600)(d) }), e = f => { const x = cp(B); f(x.d); return x }, g = S.merge3(B, e(tick), e(tick), 'L').d; assert.equal(sc(g), 1); assert.equal(tg(g) - g.par.sv.lvl, 100);
    const h = S.merge3(B, e(tick), e(d => { tick(d); d.par.cps[1].s = 'ready' }), 'L').d; assert.equal(sc(h), 1); assert.equal(h.par.cps.find(c => c.k === 's').s, 'ready'); const off = d => { d.par.sv.on = false; d.par.sv.lvl = tg(d) }, k = S.merge3(B, e(off), e(off), 'L').d; assert.equal(k.par.sv.lvl, tg(k)); assert.equal(k.par.sv.on, false) });
  T('모으기 쿠폰: 설정은 통째로 한쪽', () => { const g = [], d = m(d => { d.par.sv.a = 900; d.par.sv.r = 'ㄱ' }, d => { d.par.sv.a = 800; d.par.sv.r = 'ㄴ' }, 'L', g); assert.deepEqual([d.par.sv.a, d.par.sv.r], [900, 'ㄱ']); assert.equal(g[0].f, 'sv') });
  T('모으기 쿠폰: 세 기기에서 무작위로 넣고 맞추기 300번, 장수가 모은 돈과 꼭 맞음', () => { for (let t = 0; t < 300; t++) { let sv = base(), q = 1000; const V = [0, 1, 2].map(() => ({ B: base(), L: base() })); const sync = v => { const M = S.merge3(v.B, v.L, sv, 'L'); sv = cp(M); v.B = cp(M); v.L = cp(M) };
    for (let i = 0; i < 25; i++) { const v = V[Math.random() * 3 | 0]; if (Math.random() < .6) { put(q++, 100 * (1 + Math.random() * 9 | 0))(v.L.d); tick(v.L.d) } else if (Math.random() < .3) tick(v.L.d); else sync(v) }
    V.forEach(sync); V.forEach(sync); const d = V[0].L.d; tick(d); assert.equal(300 + sc(d) * 500, d.par.sv.lvl); assert.equal(sc(d), Math.floor((tg(d) - 300) / 500)) } });
  /* 매일 체크(3.6) */
  const K = d => { d.ck = { s: '2026-12-01', nt: '규칙', it: [{ i: 'aa', n: '양치질', a: 400, k: 'p', h: 1, t: '', w: [], m: 'o', s: '', x: '' }, { i: 'bb', n: '취침', a: 500, k: 'f', h: 0, t: '', w: [], m: 'o', s: '', x: '' }], c: { '2026-12-01|aa': { k: 1, a: 400, v: 400 }, '2026-12-02|aa': { k: 1, a: 400 }, '2026-12-02|bb': { k: 3, a: 500 } }, o: {}, py: [] } }, kb = f => ed(d => { K(d); f && f(d.ck, d) }), km = (l, r, w = 'L', g = []) => S.merge3(kb(), kb(l), kb(r), w, g).d.ck, due = c => Object.values(c.c).reduce((n, x) => n + (x.v || 0), 0) - c.py.reduce((n, x) => n + x.a, 0), py = (u, a, d = '2026-12-03') => ({ u, a, d, t: d, r: 1 });
  T('매일 체크: 양쪽에서 따로 적은 칸이 모두 남고, 지운 칸은 지운 채로', () => { const c = km(c => { c.c['2026-12-03|aa'] = { k: 1, a: 400 }; delete c.c['2026-12-02|bb'] }, c => { c.c['2026-12-03|bb'] = { k: 1, a: 500 } }); assert.deepEqual(Object.keys(c.c).sort(), ['2026-12-01|aa', '2026-12-02|aa', '2026-12-03|aa', '2026-12-03|bb']) });
  T('매일 체크: 한쪽에서 허락했으면 허락한 것', () => { for (const w of ['L', 'R']) for (const sw of [0, 1]) { const y = c => { c.c['2026-12-02|aa'].v = 200 }, z = c => { c.c['2026-12-02|aa'].k = 2 }, c = sw ? km(y, z, w) : km(z, y, w); assert.equal(c.c['2026-12-02|aa'].v, 200) } });
  T('매일 체크: 다르게 허락했으면 나중 것, 알림', () => { const g = [], c = km(c => { c.c['2026-12-02|aa'].v = 200 }, c => { c.c['2026-12-02|aa'].v = 400 }, 'R', g); assert.equal(c.c['2026-12-02|aa'].v, 400); assert.equal(g[0].f, 'ck'); assert.equal(g[0].c, 200) });
  T('매일 체크: 준 돈은 모두 남고, 같은 날 같은 금액을 저마다 눌렀으면 한 번만', () => { let c = km(c => c.py.push(py('x', 400)), c => c.py.push(py('y', 400))); assert.equal(c.py.length, 1); assert.equal(due(c), 0); c = km(c => { c.py.push(py('x', 400)); c.py.push(py('z', 400)) }, c => c.py.push(py('y', 400))); assert.equal(c.py.length, 2); c = km(c => c.py.push(py('x', 400)), c => { c.c['2026-12-02|aa'].v = 400 }); assert.equal(due(c), 400); c = S.merge3(kb(c => c.py.push(py('x', 400))), kb(), kb(c => c.py.push(py('x', 400))), 'L').d.ck; assert.equal(c.py.length, 0) });
  T('매일 체크: 약속은 칸마다 합치고, 다른 기기에서 체크한 약속은 지워도 남음', () => { let c = km(c => { c.it[0].a = 300 }, c => { c.it[0].t = '아침' }); assert.equal(c.it[0].a + c.it[0].t, '300아침'); const rm = c => { c.it.splice(1, 1); delete c.c['2026-12-02|bb'] }; assert.equal(km(rm, () => {}).it.length, 1); assert.equal(km(rm, c => { c.c['2026-12-05|bb'] = { k: 1, a: 500 } }).it.length, 2) });
  T('매일 체크: 한쪽에만 있으면 그대로, 쓰지 않는 기록에는 새 칸이 생기지 않음', () => { assert.deepEqual(S.merge3(base(), kb(), ed(d => d.recs.push(out(101))), 'L').d.ck, kb().d.ck); assert.deepEqual(S.merge3(base(), ed(d => d.recs.push(out(101))), kb(), 'L').d.ck, kb().d.ck); assert(!('ck' in m(d => d.recs.push(out(101)), d => d.recs.push(out(102))))) });
  T('매일 체크: 허락한 칸이 한꺼번에 없어지면 멈춤', () => { const a = kb(c => { for (let i = 10; i < 31; i++) c.c['2026-12-' + i + '|aa'] = { k: 1, a: 400, v: 400 } }), b = cp(a); delete b.d.ck; assert(S.isBulk(S.gone(a, b))); assert(!S.isBulk(S.gone(a, a))) });
  T('매일 체크: 기기 셋, 아무 순서로 5,000번. 끝에는 셋이 같고 줄 돈 = 허락 − 준 돈', () => {
    let sd = 5; const R = k => (sd = (sd * 1103515245 + 12345) % 2147483648, (sd >>> 9) % k);
    for (let g = 0; g < 100; g++) { let srv = { v: 1, j: kb() }, u = 0; const V = [0, 1, 2].map(() => ({ b: kb(), bv: 1, s: kb() })), paid = new Set();
      const sync = d => { if (srv.v > d.bv) { d.s = cp(S.merge3(d.b, d.s, srv.j, R(2) ? 'L' : 'R')); d.b = cp(srv.j); d.bv = srv.v } if (!S.same(d.s, d.b)) { srv = { v: srv.v + 1, j: cp(d.s) }; d.b = cp(d.s); d.bv = srv.v } };
      for (let k = 0; k < 50; k++) { const d = V[R(3)], c = d.s.d.ck, q = R(10), z = '2026-12-' + (10 + R(9)) + '|' + ['aa', 'bb'][R(2)];
        if (q < 4) { if (!(c.c[z] && c.c[z].v != null)) c.c[z] = { k: 1 + R(3), a: 400 } } else if (q < 6) { for (const y in c.c) if (c.c[y].v == null && R(2)) c.c[y].v = R(5) * 100 - 100 } else if (q === 6) { const a = due(c); if (a > 0) { c.py.push(py('p' + ++u, a, '2026-12-' + (10 + u % 20))); paid.add('p' + u) } } else sync(d) }
      for (let t = 0; t < 3; t++) V.forEach(sync); const P = d => S.cj(d.s.d.ck); assert.equal(P(V[0]), P(V[1])); assert.equal(P(V[1]), P(V[2])); const have = new Set(V[0].s.d.ck.py.map(x => x.u)); assert(have.size <= paid.size) }
  });
  T('받은 것을 넣어도 다시 올릴 것이 없음(두 기기가 끝없이 주고받지 않음)', () => { const R = ed(d => { d.recs.push(out(101)); d.par.bad = { n: 9, t: 9 }; d.seq = 99 }), M = S.merge3(base(), base(), R, 'L'); assert(S.same(M, R)) });
  T('합쳐도 받은 기록은 고치지 않음', () => { const L = ed(del), R = ed(d => { d.recs.splice(2, 1); post(5)(d) }), z = S.cj(R); S.merge3(base(), L, R, 'L'); assert.equal(S.cj(R), z) });
  T('모르는 새 칸도 잃지 않음', () => { const d = m(d => d.neu = 1, d => { d.par.neu2 = [1] }); assert.equal(d.neu, 1); assert.deepEqual(d.par.neu2, [1]) });
  T('처음 합치기: 번호가 같아도 다른 기록은 더하고, 똑같은 것은 하나로', () => { const L = ed(d => { d.recs = [{ id: 1, t: 'out', a: 77, c: 'play', m: '', d: '2026-12-01', ac: 'spend' }, { ...d.recs[0], id: 2 }, { id: 3, t: 'tag', g: 5, a: 30, d: '2026-12-02' }]; d.goals = [{ id: 5, name: '새 저금통', emo: '🎁', target: 50, monthly: 0 }] }), J = S.join(L, base()); assert.equal(J.add, 2); assert.equal(J.dup, 1); assert.equal(J.T.d.recs.length, 5); assert.equal(new Set(J.T.d.recs.map(x => x.id)).size, 5); const g = J.T.d.goals.find(x => x.name === '새 저금통'); assert.equal(saved(J.T.d, g.id), 30); assert.equal(J.T.d.goals.length, 3); assert.equal(J.T.d.par.lvl, 330) });
  T('처음 합치기: 같은 이름의 저금통은 하나로', () => { const J = S.join(ed(d => { d.goals = [{ id: 70, name: '자전거', emo: '🚲', target: 9000, monthly: 0 }]; d.recs = [{ id: 71, t: 'tag', g: 70, a: 11, d: '2026-12-09' }] }), base()); assert.equal(J.T.d.goals.length, 2); assert.equal(saved(J.T.d, 7), 311) });
  T('한꺼번에 지운 것 알아보기', () => { const a = base(); a.d.recs = Array.from({ length: 50 }, (_, i) => out(i + 100)); const b = cp(a); b.d.recs.length = 47; assert(!S.isBulk(S.gone(a, b))); b.d.recs.length = 28; assert(S.isBulk(S.gone(a, b))) });
  T('거절 한두 번으로는 끊긴 것으로 보지 않음', () => { assert(!S.isCut(0, 2, 9e6)); assert(!S.isCut(0, 5, 5e5)); assert(S.isCut(0, 3, 6e5)) });
  /* 아무렇게나: 기기 셋이 섞어서 적고 지우고 저금통을 만들고 지우며 맞춤. 끝에는 셋이 똑같고, 적은 것은 모두 있고, 지운 것은 없고, 지운 저금통에 묶인 돈이 없어야 함 */
  T('기기 셋, 아무 순서로 6,000번', () => {
    let sd = 11; const R = k => (sd = (sd * 1103515245 + 12345) % 2147483648, (sd >>> 9) % k);
    for (let g = 0; g < 100; g++) {
      let srv = { v: 1, j: base() }, id = 1000; const D = [0, 1, 2].map(i => ({ i, b: base(), bv: 1, s: base() })), made = new Set([1, 2]), dead = new Set();
      const sync = d => { if (srv.v > d.bv) { const M = S.merge3(d.b, d.s, srv.j, R(2) ? 'L' : 'R'); d.s = cp(M); d.b = cp(srv.j); d.bv = srv.v } if (!S.same(d.s, d.b)) { srv = { v: srv.v + 1, j: cp(d.s) }; d.b = cp(d.s); d.bv = srv.v } };
      for (let k = 0; k < 60; k++) { const d = D[R(3)], s = d.s.d, q = R(12);
        if (q < 3) { id++; s.recs.push(out(id, R(500))); made.add(id) }
        else if (q < 5 && s.goals.length) { id++; s.recs.push({ id, t: R(2) ? 'move' : 'tag', from: 'spend', to: 'save', g: s.goals[R(s.goals.length)].id, a: 1 + R(90), d: '2026-12-06' }) }
        else if (q === 5) { id++; s.goals.push({ id, name: 'g' + id, emo: '🎁', target: 100, monthly: 0 }) }
        else if (q === 6 && s.goals.length) { const x = s.goals[R(s.goals.length)], v = saved(s, x.id); if (v) { id++; s.recs.push({ id, t: 'tag', g: x.id, a: -v, d: '2026-12-07', gn: x.name }) } s.recs.forEach(r => { if (r.g === x.id) r.gn = x.name }); s.goals = s.goals.filter(y => y !== x) }
        else if (q === 7) { const L = s.recs.filter(x => x.t === 'out'); if (L.length) { const x = L[R(L.length)]; s.recs = s.recs.filter(y => y !== x); dead.add(x.id) } }
        else if (q === 8 && s.goals.length) s.goals[R(s.goals.length)].target = 100 + R(900);
        else sync(d) }
      for (let t = 0; t < 3; t++) D.forEach(sync);
      const P = d => { const x = cp(d.s); delete x.d.seq; delete x.d.par.bad; return S.cj(x) }; assert.equal(P(D[0]), P(D[1])); assert.equal(P(D[1]), P(D[2]));
      const z = D[0].s.d, have = new Set(z.recs.map(x => x.id)), gs = new Set(z.goals.map(x => x.id)); assert.equal(have.size, z.recs.length);
      for (const x of made) assert.equal(have.has(x), !dead.has(x), (dead.has(x) ? '되살아난 ' : '잃은 ') + x);
      for (const x of new Set(z.recs.filter(r => r.g != null).map(r => r.g))) if (!gs.has(x)) assert.equal(saved(z, x), 0, '지운 저금통에 묶인 돈');
    }
  });
  await T('가계부와 같은 열쇠 → 같은 등록 값과 암호 열쇠', async () => { for (let i = 0; i < 5; i++) { const k = G.keyNew(), a = await S.derive(S.keyFix(G.keyShow(k).toLowerCase())), b = await G.derive(k); assert.equal(a.reg, b.reg); assert.equal(a.enc, b.enc) } assert.equal(S.keyFix('ABC'), '') });
  await T('판마다 암호 열쇠가 다르고, 서로 풀지 못함', async () => { const e = (await G.derive(G.keyNew())).enc, k = await S.appKey(e, 'kids'), t = await S.appKey(e, 'teen'); assert.equal(new Set([e, k, t]).size, 3); const s = await S.seal(k, { x: '한글' }, 'yds1|kids|3'); assert.deepEqual(await S.unseal(k, s, 'yds1|kids|3'), { x: '한글' }); for (const [q, ad] of [[e, 'yds1|kids|3'], [t, 'yds1|kids|3'], [k, 'yds1|teen|3'], [k, 'yds1|kids|4'], [k, 'yd1|3']]) await assert.rejects(S.unseal(q, s, ad)); await assert.rejects(G.unseal(e, s, 'yd1|3')) });
  console.log(`${n}가지 모두 맞음`);
})().catch(e => { console.error(e); process.exit(1) });
