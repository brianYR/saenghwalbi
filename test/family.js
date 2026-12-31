/* 아이 확인(push/worker.js의 /f/, student/fam.js)을 시험함. 쓰는 법: node test/family.js (Node 22.5 이상)
   진짜 서버와 알림 창구에는 닿지 않음: D1은 메모리의 SQLite로, 알림은 가로채서 셈. 지어낸 열쇠와 기록만 씀 */
const { DatabaseSync } = require('node:sqlite'), assert = require('assert'), fs = require('fs'), path = require('path');
const F = require('../student/fam.js'), G = require('../sync.js');
const ORI = 'https://brianyr.github.io';
function d1() {
  const db = new DatabaseSync(':memory:');
  const st = (q, a = []) => ({ bind: (...x) => st(q, x), _: () => { const s = db.prepare(q); return /^\s*(SELECT|WITH)|RETURNING/i.test(q) ? { results: s.all(...a), meta: { changes: 0 } } : { results: [], meta: { changes: Number(s.run(...a).changes) } } },
    async first(c) { const r = this._().results[0]; return r === undefined ? null : c ? r[c] : r }, async all() { return this._() }, async run() { return this._() } });
  return { db, prepare: q => st(q), async batch(L) { db.exec('BEGIN'); try { const r = L.map(x => x._()); db.exec('COMMIT'); return r } catch (e) { db.exec('ROLLBACK'); throw e } } };
}
let n = 0; const T = async (name, f) => { try { await f(); n++ } catch (e) { console.error('✗ ' + name); throw e } };
(async () => {
  const W = (await import('data:text/javascript;base64,' + fs.readFileSync(path.join(__dirname, '../push/worker.js')).toString('base64'))).default;
  const KEY = 'ABCDEFGH' + '01234567' + '89A', AB = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', key = KEY + AB[[...KEY].reduce((s, c, i) => s + AB.indexOf(c) * (i + 1), 0) % 31];
  const env = { DB: d1(), OWNER: await F.sha(await F.regOf(key)) }, sent = []; let code = 201;
  const real = Date.now; let skew = 0; Date.now = () => real() + skew;
  globalThis.fetch = async (u, o) => { sent.push({ u, ttl: o.headers.TTL }); return new Response('', { status: code }) };
  const P = async (p, b, h = { Origin: ORI }) => { const r = await W.fetch(new Request('https://x/f/' + p, { method: 'POST', headers: h, body: JSON.stringify(b) }), env); return { s: r.status, j: await r.json() } };
  const cred = m => ({ d: m.id, k: m.tk }), sub = async (m, x = {}) => { const k = await F.keys(1); return { ...cred(m), ep: 'https://web.push.apple.com/' + m.id, p: k.sp, a: F.rid(16), m: 1260, key: (await (await W.fetch(new Request('https://x/key'), env)).json()).key, ...x } };
  const tick = t => W.scheduled({ scheduledTime: t }, env);
  /* 한국 시간 h시 mi분인 다음 때 */const at = (h, mi) => { const m = Math.floor(Date.now() / 60000) + 540, d = m - m % 1440 + h * 60 + mi; return ((d > m ? d : d + 1440) - 540) * 60000 };
  const link = async (by, r, ext) => { const a = await F.ask(P, r, ext); assert.equal(a.s, 200); assert.equal(await F.asked(P, a), null); const z = await F.look(P, by, a.c); assert.equal(z.m.r, r); assert.equal(await F.admit(P, by, z), 200); const g = await F.asked(P, a); return { ...a.k, id: a.id, tk: a.tk, f: g.f, root: g.root } };
  const mem = async (m, id) => (await P('get', cred(m))).j.M.find(x => x.id === (id || m.id));
  const put = async (kid, ps, ids, x = {}) => { const b = {}; for (const p of ps) b[p.id] = await F.seal(await F.pairKey(kid.x, p.xp, kid.id, p.id), { v: 1, it: ids.map(i => ({ i })) }, 'req|' + kid.id + '|' + p.id); return P('put', { ...cred(kid), w: ids, b, ack: [], ...x }) };
  let dad, mom, k1, k2;
  await T('열쇠에서 만드는 등록 값이 기기 간 동기화와 같음', async () => { assert.equal(F.keyFix(key), key); assert.equal(G.keyFix(key), key); assert.equal((await G.derive(key)).reg, await F.regOf(key)); assert.equal(F.keyFix(key.slice(0, 19) + (key[19] === '0' ? '1' : '0')), '') });
  await T('가족이 없으면 연결 글자를 만들 수 없고, 다른 열쇠로는 가족을 만들 수 없음', async () => { assert.equal((await F.ask(P, 'c')).s, 404); assert.equal((await F.make(P, 'ZZZZZZZZZZZZZZZZZZZZ')).s, 403); assert.equal((await P('make', {}, { Origin: 'https://evil.example' })).s, 403) });
  await T('가족 만들기. 다시 만들 때는 먼저 물음', async () => { const r = await F.make(P, key); assert.equal(r.s, 200); dad = r.me; assert.equal((await F.make(P, key)).s, 409) });
  await T('OWNER가 없는 서버에서는 닫혀 있음', async () => { const o = env.OWNER; env.OWNER = ''; assert.equal((await P('get', cred(dad))).s, 404); env.OWNER = o });
  await T('아이 둘과 엄마를 글자로 연결. 엄마가 받아 준 휴대폰도 뿌리까지 확인됨', async () => { k1 = await link(dad, 'c', 1); mom = await link(dad, 'p'); mom.c = (await mem(mom)).c; k2 = await link(mom, 'c', 1);
    for (const m of (await P('get', cred(k1))).j.M) assert(await F.trusted(k1.root, k1.f, m), m.r); assert.equal(k2.root, dad.sp) });
  await T('틀린 글자, 쓴 글자, 10분 지난 글자는 쓸 수 없음', async () => { assert.equal((await F.look(P, dad, 'AAAAAAAA')).e, 404); const a = await F.ask(P, 'c'), z = await F.look(P, dad, a.c); skew = 600001; assert.equal(await F.admit(P, dad, z), 409); assert.equal(await F.asked(P, a), 404); skew = 0 });
  await T('글자를 열 번 넘게 넣어 볼 수 없음', async () => { let s; for (let i = 0; i < 11; i++) s = (await P('look', { ...cred(mom), q: F.rid(32) })).s; assert.equal(s, 429) });
  await T('아이 휴대폰은 다른 휴대폰을 받아 주거나 답하거나 남을 끊을 수 없음', async () => { const a = await F.ask(P, 'p'); assert.equal((await F.look(P, k1, a.c)).e, 403); assert.equal((await P('ans', { ...cred(k1), c: k1.id, L: [['a'.repeat(16), 'b'.repeat(40)]] })).s, 403); await P('cut', { ...cred(k1), id: 'x'.repeat(22) }).then(async () => { assert.equal((await P('get', cred(k1))).s, 401) }); k1 = await link(dad, 'c', 1) });
  await T('아이가 만든 보증서와 다른 가족의 보증서는 믿지 않음', async () => { const m = { id: F.rid(), r: 'p', s: k1.sp, x: k1.xp }; m.c = await F.certify({ ...k1, c: (await mem(k1)).c }, k1.f, m); assert(!await F.trusted(dad.root, dad.f, m)); const d = await mem(mom); assert(!await F.trusted(dad.root, 'other', d)); assert(!await F.trusted(dad.root, dad.f, { ...d, x: k1.xp })); assert(!await F.trusted(dad.root, dad.f, { ...(await mem(k1)), r: 'p' })) });
  const A = F.rid(12), B = F.rid(12), C = F.rid(12);
  await T('요청은 부모님만 열고, 서버에 있는 글에는 내용이 없음', async () => { assert.equal((await put(k1, [dad, mom], [A, B])).s, 200); const q = (await P('get', cred(mom))).j.Q[0], o = await F.open(await F.pairKey(mom.x, k1.xp, k1.id, mom.id), q.b, 'req|' + k1.id + '|' + mom.id); assert.deepEqual(o.it.map(x => x.i), [A, B]);
    await assert.rejects(async () => F.open(await F.pairKey(k2.x, k1.xp, k1.id, mom.id), q.b, 'req|' + k1.id + '|' + mom.id)) });
  await T('답은 먼저 온 하나만, 기다리는 번호에만', async () => { const d = await F.answer(dad, dad.f, { x: k1.xp, id: k1.id }, A, 400), m = await F.answer(mom, mom.f, { x: k1.xp, id: k1.id }, A, 0); assert.equal((await P('ans', { ...cred(dad), c: k1.id, L: [[A, d], [C, d]] })).j.n, 1); assert.equal((await P('ans', { ...cred(mom), c: k1.id, L: [[A, m]] })).j.n, 0);
    const g = (await P('get', cred(k1))).j; assert.equal(g.A.length, 1); assert.equal(await F.readAns(k1.x, k1.f, k1.id, g.M.find(x => x.id === dad.id), g.A[0]), 400);
    await assert.rejects(() => F.readAns(k1.x, k1.f, k1.id, g.M.find(x => x.id === dad.id), { ...g.A[0], i: B })); assert.equal((await P('get', cred(mom))).j.A[0].p, dad.id) });
  await T('도장이 없는 답은 아이 휴대폰이 스스로 만들어도 받지 않음', async () => { const b = await F.seal(await F.pairKey(k1.x, dad.xp, k1.id, dad.id), { m: JSON.stringify({ i: B, v: 400, t: 1 }), g: await F.sign(k1.s, 'x') }, 'ans|' + k1.id + '|' + B); await assert.rejects(() => F.readAns(k1.x, k1.f, k1.id, { id: dad.id, s: dad.sp, x: dad.xp }, { i: B, b })) });
  await T('다 읽은 답은 지워지고, 다시 올린 목록이 전의 것을 대신함', async () => { await put(k1, [dad, mom], [B], { ack: [A] }); const g = (await P('get', cred(dad))).j; assert.equal(g.A.length, 0); assert.equal(g.Q.length, 1) });
  await T('알림: 켜면 시험 알림, 이상한 주소는 거절', async () => { sent.length = 0; assert.equal((await P('push', await sub(dad, { test: 1 }))).s, 200); assert.equal(sent.length, 1); assert.equal(sent[0].ttl, '86400'); assert.equal((await P('push', await sub(mom))).s, 200); assert.equal((await P('push', await sub(mom, { ep: 'https://evil.example/x' }))).s, 400); assert.equal((await P('push', await sub(mom, { key: 'x' }))).s, 409) });
  await T('쿠폰은 두 분께 바로, 하루 세 번까지. 같은 번호로는 다시 울리지 않음', async () => { sent.length = 0; const ids = [B]; for (let i = 0; i < 5; i++) { ids.push(F.rid(12)); await put(k1, [dad, mom], ids, { now: 1 }) } assert.equal(sent.length, 6); await put(k2, [dad, mom], [C], { now: 1 }); assert.equal(sent.length, 8); await put(k2, [dad, mom], [C], { now: 1 }); assert.equal(sent.length, 8) });
  await T('저녁 알림은 한 분께 한 번, 다 답했으면 보내지 않음', async () => { const t = at(21, 0); sent.length = 0; await tick(t - 120000); assert.equal(sent.length, 0); await tick(t); assert.equal(sent.length, 2); await tick(t + 60000); assert.equal(sent.length, 2);
    await put(k1, [dad, mom], []); await P('ans', { ...cred(mom), c: k2.id, L: [[C, await F.answer(mom, mom.f, { x: k2.xp, id: k2.id }, C, 1)]] }); sent.length = 0; await tick(t + 864e5); assert.equal(sent.length, 0) });
  await T('줄 돈처럼 pay_로 시작하는 것만 남으면 저녁에 알리지 않음', async () => { const t = at(21, 0); await put(k1, [dad, mom], ['pay_' + F.rid(12)]); sent.length = 0; await tick(t + 864e5); assert.equal(sent.length, 0); const old = await put(k1, [dad, mom], ['pay_' + F.rid(12), F.rid(12)]); await tick(t + 2 * 864e5); assert.equal(sent.length > 0, true) });
  await T('한 번 쓰는 번호는 아이와 그 부모님만 같고 분마다 다름', async () => { const m = F.minute(), a = await F.once(await F.pairKey(k1.x, dad.xp, k1.id, dad.id), m), b = await F.once(await F.pairKey(dad.x, k1.xp, k1.id, dad.id), m), c = await F.once(await F.pairKey(mom.x, k1.xp, k1.id, mom.id), m), e = await F.once(await F.pairKey(dad.x, k1.xp, k1.id, dad.id), m + 1); assert.match(a, /^\d{6}$/); assert.equal(a, b); assert.notEqual(a, c); assert.notEqual(a, e) });
  await T('사흘 넘게 그대로인 것은 저녁에 알리지 않고, 14일이 지나면 지움', async () => { await put(k1, [dad, mom], [F.rid(12)]); const t = at(21, 0); sent.length = 0; await tick(t + 4 * 864e5); assert.equal(sent.length, 0); await tick(at(0, 7) + 16 * 864e5); assert.equal((await P('get', cred(dad))).j.Q.length, 0) });
  await T('사라진 알림 주소는 비움', async () => { const N = () => env.DB.db.prepare("SELECT count(*) n FROM fdev WHERE ep<>''").get().n; assert.equal(N(), 2); skew = 864e5; code = 410; sent.length = 0; await put(k1, [dad, mom], [F.rid(12)], { now: 1 }); assert.equal(sent.length, 2); assert.equal(N(), 0); code = 201; skew = 0 });
  await T('엄마 휴대폰을 끊어도 엄마가 받아 준 아이는 그대로 믿음. 끊은 휴대폰은 들어오지 못함', async () => { assert.equal((await P('cut', { ...cred(dad), id: mom.id })).s, 200); assert.equal((await P('get', cred(mom))).s, 401); assert(await F.trusted(dad.root, dad.f, await mem(dad, k2.id))) });
  await T('가계부 알림은 그대로(두 시간, 정한 시각)', async () => { const k = await F.keys(1), key = (await (await W.fetch(new Request('https://x/key'), env)).json()).key, r = await W.fetch(new Request('https://x/on', { method: 'POST', headers: { Origin: ORI }, body: JSON.stringify({ ep: 'https://web.push.apple.com/book', p: k.sp, a: F.rid(16), t: [760], k: key }) }), env); assert.equal(r.status, 200); sent.length = 0; await tick(at(12, 40)); assert.deepEqual(sent.map(x => [x.u, x.ttl]), [['https://web.push.apple.com/book', '7200']]) });
  await T('가족을 새로 만들면 전의 연결은 모두 끊김', async () => { const r = await F.make(P, key, 1); assert.equal(r.s, 200); assert.equal((await P('get', cred(dad))).s, 401); assert.equal((await P('get', cred(k1))).s, 401); assert.equal((await P('get', cred(r.me))).j.M.length, 1) });
  console.log(n + '가지 통과');
})().catch(e => { console.error(e); process.exit(1) });
