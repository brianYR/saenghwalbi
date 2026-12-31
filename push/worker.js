/* 유돈노미 서버 (Cloudflare Workers + D1). 하는 일은 셋이고 서로 섞이지 않음
   ① 알림: 정해 둔 시각이 되면 그 휴대폰으로 "가계부 적을 시간입니다"를 보냄.
      저장하는 것: 알림을 보낼 주소와 암호 열쇠(휴대폰의 브라우저가 만들어 줌), 받을 시각. 가계부 기록과 금액은 받지도 저장하지도 않음.
   ② 주인의 기기끼리 기록 맞추기(/s/, 12.20-335): 앱 주인 한 사람의 등록한 기기만 씀. 변수 OWNER가 없으면 이 길은 모두 닫혀 있음(404).
      저장하는 것: 기기가 잠가서(암호화해서) 올린 덩어리 하나, 등록한 기기 목록(표의 지문, 잠근 이름, 때). 여는 열쇠는 서버로 오지 않으므로 서버도 내용을 읽지 못함.
      학생판(어린이 kids · 청소년 teen)은 길(/s/kids/, /s/teen/)과 보관함이 따로라 가계부의 덩어리와 섞이지 않음(학생판 동기화, 12-30).
   ③ 가족(/f/, 12-31): 아이가 체크한 것을 부모님 휴대폰으로 알리고 허락을 돌려줌. 주인의 가족만 씀. 내용은 휴대폰에서 잠가 오므로 서버는 읽지 못함.
   준비(README의 '알림 서버'): 변수 이름이 DB인 D1 데이터베이스를 연결하고, 크론(Cron Triggers)을 * * * * * 로 둠.
   배포: push 폴더를 고쳐 main에 합치면 Cloudflare가 저절로 배포함(설정은 push/wrangler.jsonc). 'Edit code'에서 직접 고친 것은 다음 배포 때 이 파일의 내용으로 덮임.
   비밀 열쇠: 처음 한 번 스스로 만들어 D1에 넣어 둠. 이 파일과 저장소에는 비밀이 없음. DB를 지우면 열쇠가 바뀌고, 앱이 다음에 열릴 때 저절로 다시 등록함.
   시각은 모두 한국 시간이고 0시부터 센 분(12:40 = 760)으로 적음. */
const ORIGIN = 'https://brianyr.github.io';            // 이 주소에서 연 앱의 요청만 받음
const APP = ORIGIN + '/saenghwalbi/';
const KST = 540, DAY = 1440;                           // 분
const LATE = 15;                                       // 크론이 거르거나 전송이 실패하면 이만큼(분)까지는 뒤늦게라도 보냄
const BATCH = 10;                                      // 한 번에 보내는 수(무료 요금제는 한 번 실행에 계산 시간 10ms까지). 나머지는 다음 1분에
const MAXT = 4, MAXD = 500;                            // 휴대폰마다 시각 수, 받아 주는 휴대폰 수
// 알림을 실제로 전하는 곳(애플, 구글, 모질라, 마이크로소프트). 다른 주소로는 아무것도 보내지 않음
const HOSTS = /^([\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^([\w-]+\.)*push\.services\.mozilla\.com$|^([\w-]+\.)*notify\.windows\.com$/;

const MAXB = 1500000, MAXG = 8;                         // 잠근 기록의 크기(글자 수), 등록할 수 있는 기기 수

const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length } return r };

/* ── 저장소 ── last = 마지막으로 살핀 때(1970년부터 센 분, 한국 시간) */
let ready = null;
const init = env => ready || (ready = env.DB.batch([
  env.DB.prepare('CREATE TABLE IF NOT EXISTS conf(k TEXT PRIMARY KEY, v TEXT)'),
  env.DB.prepare('CREATE TABLE IF NOT EXISTS sub(ep TEXT PRIMARY KEY, p TEXT, a TEXT, t TEXT, last INTEGER, tst INTEGER DEFAULT 0)'),
  env.DB.prepare('CREATE TABLE IF NOT EXISTS sdev(id TEXT PRIMARY KEY, o TEXT, h TEXT, n TEXT, c INTEGER, l INTEGER)'),
  env.DB.prepare('CREATE TABLE IF NOT EXISTS svt(o TEXT PRIMARY KEY, v INTEGER, b TEXT, t INTEGER, d TEXT, g INTEGER DEFAULT 0)')
]).catch(e => { ready = null; throw e }));

/* 서버 신분증 열쇠(VAPID). 두 요청이 함께 만들어도 먼저 들어간 하나만 남음 */
async function vapid(env) {
  await init(env);
  const get = () => env.DB.prepare("SELECT v FROM conf WHERE k='vapid'").first('v');
  let v = await get();
  if (!v) {
    const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const o = { pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) };
    await env.DB.prepare("INSERT OR IGNORE INTO conf(k,v) VALUES('vapid',?)").bind(JSON.stringify(o)).run();
    v = await get();
  }
  return JSON.parse(v);
}

/* ── 보내기 ── 애플은 신분증을 한 시간에 한 번보다 자주 새로 만들지 말라고 하므로 만든 것을 다시 씀 */
const jwts = new Map();
async function auth(V, aud) {
  const now = Math.floor(Date.now() / 1000), id = V.pub + aud, c = jwts.get(id);
  if (c && c.exp - now > 3600) return c.h;
  const exp = now + 12 * 3600;
  const s = [{ typ: 'JWT', alg: 'ES256' }, { aud, exp, sub: APP }].map(o => b64(enc.encode(JSON.stringify(o)))).join('.');
  const { kty, crv, x, y, d } = V.jwk;
  const key = await crypto.subtle.importKey('jwk', { kty, crv, x, y, d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = `vapid t=${s}.${b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(s)))}, k=${V.pub}`;
  jwts.set(id, { h, exp });
  return h;
}
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits(
  { name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));
/* 알림 글을 그 휴대폰만 풀 수 있게 잠금(RFC 8291, aes128gcm) */
async function seal(text, p256dh, authKey) {
  const ua = unb(p256dh), me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const their = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: their }, me.privateKey, 256));
  const ikm = await hkdf(unb(authKey), shared, cat(enc.encode('WebPush: info\0'), ua, pub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const iv = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, cat(enc.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, body);
}
async function push(V, r, msg, ttl = 7200) {
  try {
    const u = new URL(r.ep);
    const q = await fetch(r.ep, {
      method: 'POST', body: await seal(JSON.stringify(msg), r.p, r.a), signal: AbortSignal.timeout(10000),
      headers: { Authorization: await auth(V, u.origin), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high' }
    });
    if (!q.ok) console.log('push', u.host, q.status, (await q.text()).slice(0, 200));
    return q.status;
  } catch (e) { console.log('push', String(e)); return 0 }
}

/* ── 알림 글 ── */
const say = t => t < 17 * 60
  ? { t: '가계부 적을 시간입니다', b: '지금까지 쓰신 돈을 잠깐 적어 두세요.' }
  : { t: '가계부 적을 시간입니다', b: '오늘 쓰신 돈을 빠짐없이 적으셨나요?' };
const TEST = { t: '시험 알림입니다', b: '알림이 잘 도착했습니다. 정하신 시각에 이렇게 알려 드립니다.' };

/* ── 1분마다 ── 지난번에 살핀 때 뒤로 지금까지 온 시각이 있으면 보냄 */
const nowMin = ms => Math.floor(ms / 60000) + KST;
function due(times, last, now) {
  const day = now - now % DAY; let hit = null;
  for (const d of [day - DAY, day]) for (const t of times) { const m = d + t; if (m > last && m <= now && now - m <= LATE && (hit === null || m > hit)) hit = m }
  return hit === null ? null : hit % DAY;
}
async function tick(env, ms) {
  await init(env);
  const now = nowMin(ms), { results } = await env.DB.prepare('SELECT * FROM sub').all();
  const L = results.map(r => ({ r, t: due(JSON.parse(r.t), r.last, now) })).filter(x => x.t !== null).slice(0, BATCH);
  if (!L.length) return 0;
  const V = await vapid(env);
  // 보내기 전에 먼저 적어 두어, 도중에 끊겨도 같은 알림이 두 번 가지 않게 함
  await env.DB.batch(L.map(({ r }) => env.DB.prepare('UPDATE sub SET last=? WHERE ep=?').bind(now, r.ep)));
  const S = await Promise.all(L.map(({ r, t }) => push(V, r, say(t)))), W = [];
  S.forEach((s, i) => {
    const r = L[i].r;
    if (s === 404 || s === 410) W.push(env.DB.prepare('DELETE FROM sub WHERE ep=?').bind(r.ep));          // 앱을 지웠거나 알림을 끈 휴대폰
    else if (s === 429 || s >= 500) W.push(env.DB.prepare('UPDATE sub SET last=? WHERE ep=? AND last=?').bind(r.last, r.ep, now));   // 받는 쪽이 거절한 것만 다음 1분에 다시
  });
  if (W.length) await env.DB.batch(W);
  return L.length;
}

/* ── 주인의 기기끼리 기록 맞추기 (12.20-335) ── 모두 POST. 주인(o) = 변수 OWNER = 등록 열쇠에서 만든 값의 지문(SHA-256)이라 이 값을 알아도 등록할 수 없음. 변수를 바꾸면 옛 기기와 옛 기록은 모두 쓸 수 없게 됨.
   /s/reg {r 등록 값, id 기기 번호, h 기기 표의 지문, n 잠근 이름} 등록. 나머지는 모두 {d 기기 번호, k 기기 표}가 맞아야 함(아니면 401)
   보관함(svt)과 기기(sdev)의 이름표 o = 주인(가계부) 또는 주인.kids · 주인.teen(학생판). 길에 판 이름이 있으면(/s/kids/get) 그 판의 보관함만 다룸. 옛 서버에는 이 길이 없어 404가 나오므로, 새 앱이 옛 서버를 만나도 가계부 보관함을 건드리지 않음.
   가계부에서 등록한 기기(o = 주인)는 세 보관함을 모두 쓰고, 학생판에서 등록한 기기(o = 주인.kids)는 그 판의 보관함과 제 등록만 다룸(다른 보관함은 403).
   /s/get {v 아는 판} 새 판이 있으면 받기 · /s/put {v 바탕 판, b 덩어리} 바탕이 지금 판일 때만 올리기(아니면 409, 덮어쓰지 않음) · /s/del 서버 기록 지우기(지웠다는 표시 g만 남김) · /s/dev 기기 목록 · /s/cut {id} 기기 등록 끊기 */
const sha = async s => b64(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0 };
const tok = (s, a, z) => typeof s === 'string' && s.length >= a && s.length <= z && /^[\w-]+$/.test(s);
const MINE = 'substr(o,1,43)=?';                          // 이 주인의 것(가계부와 학생판 모두)
async function sync(path, b, env) {
  const O = String(env.OWNER || '').trim(), DB = env.DB, now = Date.now();
  if (!tok(O, 43, 43)) return [404, {}];
  if (!b || typeof b !== 'object') return [400, {}];
  const [, app = '', act = ''] = /^\/s\/(?:(kids|teen)\/)?([a-z]+)$/.exec(path) || [], V = app ? O + '.' + app : O;   // V = 이 길이 다루는 보관함
  if (act === 'reg') {
    if (!tok(b.r, 43, 43) || !same(await sha(b.r), O)) return [403, {}];
    if (!tok(b.id, 16, 40) || !tok(b.h, 43, 43) || !tok(b.n, 1, 400)) return [400, {}];
    await init(env);
    await DB.batch(['sdev', 'svt'].map(t => DB.prepare(`DELETE FROM ${t} WHERE NOT ${MINE}`).bind(O)));   // 열쇠를 바꾸기 전의 것만 지움
    const q = await DB.prepare(`INSERT INTO sdev(id,o,h,n,c,l) SELECT ?1,?2,?3,?4,?5,?5 WHERE (SELECT count(*) FROM sdev)<${MAXG}`).bind(b.id, V, b.h, b.n, now).run();
    return q.meta.changes ? [200, { ok: 1 }] : [507, {}];
  }
  if (!tok(b.d, 16, 40) || !tok(b.k, 43, 43)) return [401, {}];
  await init(env);
  const me = await DB.prepare(`SELECT h,l,o FROM sdev WHERE id=? AND ${MINE}`).bind(b.d, O).first();
  if (!me || !same(await sha(b.k), me.h)) return [401, {}];
  if (me.o !== O && me.o !== V) return [403, {}];                                   // 학생판에서 등록한 기기가 다른 보관함을 물음
  if (now - me.l > 600000) await DB.prepare('UPDATE sdev SET l=? WHERE id=?').bind(now, b.d).run();
  if (act === 'get') {
    const r = await DB.prepare('SELECT v,b,t,d,g FROM svt WHERE o=?').bind(V).first();
    if (!r) return [200, { v: 0 }];
    return [200, r.v === b.v ? { v: r.v, g: r.g, same: 1 } : r];
  }
  if (act === 'put') {
    if (!tok(b.b, 20, MAXB) || !Number.isInteger(b.v) || b.v < 0) return [400, {}];
    const q = b.v ? await DB.prepare('UPDATE svt SET v=v+1,b=?,t=?,d=?,g=0 WHERE o=? AND v=?').bind(b.b, now, b.d, V, b.v).run()
      : await DB.prepare('INSERT OR IGNORE INTO svt(o,v,b,t,d,g) VALUES(?,1,?,?,?,0)').bind(V, b.b, now, b.d).run();
    return q.meta.changes ? [200, { v: b.v + 1 }] : [409, {}];
  }
  if (act === 'del') { await DB.prepare("UPDATE svt SET v=v+1,b='',t=?,d=?,g=1 WHERE o=? AND g=0").bind(now, b.d, V).run(); return [200, { ok: 1 }] }
  const all = me.o === O;                                                           // 가계부에서 등록한 기기만 다른 기기의 목록을 보고 끊음. 학생판 기기는 제 것만
  if (act === 'dev') return [200, { L: (await DB.prepare(`SELECT id,n,c,l FROM sdev WHERE ${MINE} AND (?=1 OR id=?) ORDER BY c`).bind(O, +all, b.d).all()).results }];
  if (act === 'cut') { if (!tok(b.id, 16, 40)) return [400, {}]; if (!all && b.id !== b.d) return [403, {}]; await DB.prepare(`DELETE FROM sdev WHERE id=? AND ${MINE}`).bind(b.id, O).run(); return [200, { ok: 1 }] }
  return [404, {}];
}

/* ── 가족: 아이가 체크한 것을 부모님 휴대폰에서 허락하기 (/f/, 12-31) ── 모두 POST. 변수 OWNER가 없으면 닫혀 있음(404). 가족은 주인의 열쇠로 하나만 만듦
   아이의 요청과 부모님의 답은 휴대폰에서 잠가 오므로 서버는 약속 이름, 금액, 쿠폰을 읽지 못함. 아는 것은 임의로 만든 기기 번호, 몇 가지가 기다리는지, 언제 왔는지뿐. 이름과 전화번호는 받지 않음
   ★ 기기 번호와 표는 주소(URL)에 넣지 않음(서버 로그에 주소가 남음). 답이 진짜 부모님 것인지는 아이 앱이 서명으로 확인함(student/fam.js). 서버를 믿지 않아도 되게 한 것이므로 그 확인을 빼지 말 것
   ffam 가족 하나 · fdev 휴대폰(r 'p' 부모님, 'c' 아이. s·x 공개 열쇠, c 보증서, ep·p·a 알림 주소, m 저녁 알림 시각, la 마지막으로 살핀 때, nd·nn 바로 알린 날과 횟수, wt·wn 연결 글자를 넣어 본 때와 횟수)
   fpair 연결을 기다리는 휴대폰(10분) · freq 아이마다 부모님마다 잠근 목록 하나(k 기다리는 것의 번호들) · fans 부모님의 답(먼저 온 하나만)
   /f/make 가족 만들기 · /f/new 연결 글자 올리기 · /f/look 그 글자의 휴대폰 보기 · /f/add 받아 주기 · /f/wait 받아 주었는지 · /f/get 받기 · /f/put 아이의 목록 올리기 · /f/ans 부모님의 답 · /f/push 알림 주소 · /f/cut 연결 끊기 */
const FP = 4, FD = 10, FT = 600000, FNOW = 3, D1 = 86400000;       // 부모님 휴대폰 수, 모든 휴대폰 수, 연결 글자가 살아 있는 때, 하루에 바로 알리는 횟수
let fready = null;
const finit = env => fready || (fready = env.DB.batch([
  'CREATE TABLE IF NOT EXISTS ffam(o TEXT PRIMARY KEY, f TEXT, t INTEGER)',
  "CREATE TABLE IF NOT EXISTS fdev(id TEXT PRIMARY KEY, f TEXT, r TEXT, h TEXT, s TEXT, x TEXT, c TEXT, at INTEGER, l INTEGER, ep TEXT DEFAULT '', p TEXT, a TEXT, m INTEGER DEFAULT 1260, la INTEGER DEFAULT 0, nd INTEGER DEFAULT 0, nn INTEGER DEFAULT 0, wt INTEGER DEFAULT 0, wn INTEGER DEFAULT 0)",
  'CREATE TABLE IF NOT EXISTS fpair(q TEXT PRIMARY KEY, id TEXT, r TEXT, h TEXT, b TEXT, t INTEGER, a TEXT)',
  'CREATE TABLE IF NOT EXISTS freq(c TEXT, p TEXT, b TEXT, k TEXT, t INTEGER, PRIMARY KEY(c,p))',
  'CREATE TABLE IF NOT EXISTS fans(c TEXT, i TEXT, p TEXT, b TEXT, t INTEGER, PRIMARY KEY(c,i))'
].map(s => env.DB.prepare(s))).catch(e => { fready = null; throw e }));
const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), okC = c => typeof c === 'string' && c.length > 20 && c.length < 6000;
const FMSG = { now: { t: '확인할 것이 있습니다', b: '아이가 부모님의 확인을 기다립니다.', u: 'fam' }, eve: { t: '오늘 확인할 것이 있습니다', b: '아이가 체크한 것을 보고 허락해 주세요.', u: 'fam' }, on: { t: '알림이 켜졌습니다', b: '아이가 확인을 기다리면 이렇게 알려 드립니다.', u: 'fam' } };
/* 부모님 한 분께 보냄. 사라진 주소는 비움 */
async function fsend(env, V, r, msg) {
  const s = await push(V, r, msg, 86400);
  if (s === 404 || s === 410) await env.DB.prepare("UPDATE fdev SET ep='' WHERE id=? AND ep=?").bind(r.id, r.ep).run();
  return s;
}
const fdrop = (DB, id) => [['freq', 'c=?1 OR p=?1'], ['fans', 'c=?1 OR p=?1'], ['fdev', 'id=?1']].map(([t, w]) => DB.prepare(`DELETE FROM ${t} WHERE ${w}`).bind(id));
async function family(act, b, env) {
  const O = String(env.OWNER || '').trim(), DB = env.DB, now = Date.now();
  if (!tok(O, 43, 43)) return [404, {}];
  if (!obj(b)) return [400, {}];
  if (act === 'make') {
    if (!tok(b.r, 43, 43) || !same(await sha(b.r), O)) return [403, {}];
    if (!tok(b.id, 16, 40) || !tok(b.h, 43, 43) || !okKey(b.s, 65) || !okKey(b.x, 65) || !okC(b.c) || !tok(b.f, 16, 40)) return [400, {}];
    await finit(env);
    if (!b.again && await DB.prepare('SELECT 1 y FROM ffam WHERE o=?').bind(O).first()) return [409, {}];           // 이미 있음. 다시 만들면 전의 연결은 모두 끊기므로 앱이 먼저 물음
    await DB.batch(['ffam', 'fdev', 'fpair', 'freq', 'fans'].map(t => DB.prepare('DELETE FROM ' + t)).concat(
      DB.prepare('INSERT INTO ffam(o,f,t) VALUES(?,?,?)').bind(O, b.f, now),
      DB.prepare("INSERT INTO fdev(id,f,r,h,s,x,c,at,l) VALUES(?1,?2,'p',?3,?4,?5,?6,?7,?7)").bind(b.id, b.f, b.h, b.s, b.x, b.c, now)));
    return [200, { ok: 1 }];
  }
  if (act === 'new') {
    if (!tok(b.q, 43, 43) || !tok(b.id, 16, 40) || !tok(b.h, 43, 43) || !/^[pc]$/.test(b.r) || !tok(b.b, 20, 1500)) return [400, {}];
    await finit(env);
    if (!await DB.prepare('SELECT 1 y FROM ffam WHERE o=?').bind(O).first()) return [404, {}];
    await DB.prepare('DELETE FROM fpair WHERE t<=? OR id=?').bind(now - FT, b.id).run();
    const q = await DB.prepare('INSERT OR IGNORE INTO fpair(q,id,r,h,b,t) SELECT ?1,?2,?3,?4,?5,?6 WHERE (SELECT count(*) FROM fpair)<20').bind(b.q, b.id, b.r, b.h, b.b, now).run();
    return q.meta.changes ? [200, { ok: 1 }] : [507, {}];
  }
  if (!tok(b.d, 16, 40) || !tok(b.k, 43, 43)) return [401, {}];
  await finit(env);
  if (act === 'wait') {
    const r = tok(b.q, 43, 43) && await DB.prepare('SELECT h,a FROM fpair WHERE q=? AND id=? AND t>?').bind(b.q, b.d, now - FT).first();
    return !r ? [404, {}] : !same(await sha(b.k), r.h) ? [401, {}] : [200, r.a ? { a: r.a } : {}];
  }
  const me = await DB.prepare('SELECT d.* FROM fdev d JOIN ffam m ON m.f=d.f WHERE d.id=? AND m.o=?').bind(b.d, O).first();
  if (!me || !same(await sha(b.k), me.h)) return [401, {}];
  if (now - me.l > 600000) await DB.prepare('UPDATE fdev SET l=? WHERE id=?').bind(now, me.id).run();
  const par = me.r === 'p';
  if (act === 'get') {
    const M = (await DB.prepare('SELECT id,r,s,x,c,at,l FROM fdev WHERE f=? ORDER BY at').bind(me.f).all()).results;
    if (!par) return [200, { M, A: (await DB.prepare('SELECT i,p,b FROM fans WHERE c=?').bind(me.id).all()).results, up: (await DB.prepare('SELECT max(t) t FROM freq WHERE c=?').bind(me.id).first()).t || 0 }];
    return [200, { M, Q: (await DB.prepare('SELECT c,b,t FROM freq WHERE p=?').bind(me.id).all()).results, A: (await DB.prepare('SELECT a.c,a.i,a.p FROM fans a JOIN fdev d ON d.id=a.c WHERE d.f=?').bind(me.f).all()).results, ep: me.ep ? await sha(me.ep) : '', m: me.m }];
  }
  if (act === 'cut') {
    const id = par && b.id !== undefined ? b.id : me.id;
    if (!tok(id, 16, 40)) return [400, {}];
    if (!await DB.prepare('SELECT 1 y FROM fdev WHERE id=? AND f=?').bind(id, me.f).first()) return [404, {}];
    await DB.batch(fdrop(DB, id)); return [200, { ok: 1 }];
  }
  if (!par) {
    if (act !== 'put') return [403, {}];
    /* 아이의 목록 전체를 바꿔 넣음. w 기다리는 번호들, b {부모님 기기: 잠근 목록}, ack 다 읽은 답, now 바로 알릴 것이 있음 */
    const K = b.w, B = b.b, A = b.ack || [], ids = L => Array.isArray(L) && L.length <= 300 && L.every(x => tok(x, 8, 24));
    if (!ids(K) || !ids(A) || !obj(B) || Object.keys(B).length > FP || !Object.entries(B).every(([p, x]) => tok(p, 16, 40) && tok(x, 20, 90000))) return [400, {}];
    const old = b.now ? await DB.prepare('SELECT k FROM freq WHERE c=? LIMIT 1').bind(me.id).first('k') : null;
    await DB.batch([
      DB.prepare('DELETE FROM fans WHERE c=? AND i IN (SELECT value FROM json_each(?))').bind(me.id, JSON.stringify(A)),
      DB.prepare('DELETE FROM freq WHERE c=?').bind(me.id),
      DB.prepare("INSERT INTO freq(c,p,b,k,t) SELECT ?1,j.key,j.value,?2,?3 FROM json_each(?4) j WHERE EXISTS(SELECT 1 FROM fdev WHERE id=j.key AND f=?5 AND r='p')").bind(me.id, JSON.stringify(K), now, JSON.stringify(B), me.f)]);
    const had = new Set(old ? JSON.parse(old) : []), day = Math.floor(nowMin(now) / DAY), n = me.nd === day ? me.nn : 0;
    if (b.now && n < FNOW && K.some(x => !had.has(x))) {
      const P = (await DB.prepare("SELECT id,ep,p,a FROM fdev WHERE f=? AND r='p' AND ep<>''").bind(me.f).all()).results;
      if (P.length) { await DB.prepare('UPDATE fdev SET nd=?,nn=? WHERE id=?').bind(day, n + 1, me.id).run(); const V = await vapid(env); await Promise.all(P.map(r => fsend(env, V, r, FMSG.now))) }
    }
    return [200, { t: now }];
  }
  if (act === 'look' || act === 'add') {
    if (!tok(b.q, 43, 43)) return [400, {}];
    if (act === 'look') {                                                          // 글자를 마구 넣어 보지 못하게 10분에 열 번까지
      const n = now - me.wt < FT ? me.wn : 0; if (n >= 10) return [429, {}];
      await DB.prepare('UPDATE fdev SET wt=?,wn=? WHERE id=?').bind(n ? me.wt : now, n + 1, me.id).run();
      const r = await DB.prepare('SELECT id,r,b FROM fpair WHERE q=? AND t>? AND a IS NULL').bind(b.q, now - FT).first();
      return r ? [200, r] : [404, {}];
    }
    if (!tok(b.id, 16, 40) || !okKey(b.s, 65) || !okKey(b.x, 65) || !okC(b.c) || !tok(b.a, 20, 1500)) return [400, {}];
    const q = await DB.prepare(`INSERT OR IGNORE INTO fdev(id,f,r,h,s,x,c,at,l) SELECT q.id,?1,q.r,q.h,?2,?3,?4,?5,?5 FROM fpair q WHERE q.q=?6 AND q.id=?7 AND q.t>?8 AND q.a IS NULL
      AND (SELECT count(*) FROM fdev)<${FD} AND (q.r='c' OR (SELECT count(*) FROM fdev WHERE r='p')<${FP})`).bind(me.f, b.s, b.x, b.c, now, b.q, b.id, now - FT).run();
    if (!q.meta.changes) return [409, {}];
    await DB.prepare('UPDATE fpair SET a=? WHERE q=?').bind(b.a, b.q).run(); return [200, { ok: 1 }];
  }
  if (act === 'ans') {                                                            // L [[번호, 잠근 답], …]. 지금 기다리는 번호에만, 먼저 온 답만 받음
    if (!tok(b.c, 16, 40) || !Array.isArray(b.L) || !b.L.length || b.L.length > 300 || !b.L.every(x => Array.isArray(x) && tok(x[0], 8, 24) && tok(x[1], 20, 1500))) return [400, {}];
    const q = await DB.prepare(`INSERT OR IGNORE INTO fans(c,i,p,b,t) SELECT ?1,json_extract(j.value,'$[0]'),?2,json_extract(j.value,'$[1]'),?3 FROM json_each(?4) j
      WHERE json_extract(j.value,'$[0]') IN (SELECT k.value FROM freq q, json_each(q.k) k WHERE q.c=?1 AND q.p=?2)`).bind(b.c, me.id, now, JSON.stringify(b.L)).run();
    return [200, { n: q.meta.changes }];
  }
  if (act === 'push') {
    if (b.off) { await DB.prepare("UPDATE fdev SET ep='' WHERE id=?").bind(me.id).run(); return [200, { ok: 1 }] }
    if (!okEp(b.ep) || !okKey(b.p, 65) || !okKey(b.a, 16) || !Number.isInteger(b.m) || b.m < 0 || b.m >= DAY) return [400, {}];
    const V = await vapid(env); if (b.key !== V.pub) return [409, {}];
    await DB.prepare('UPDATE fdev SET ep=?1,p=?2,a=?3,la=CASE WHEN m=?4 AND la>0 THEN la ELSE ?5 END,m=?4 WHERE id=?6').bind(b.ep, b.p, b.a, b.m, nowMin(now), me.id).run();
    if (b.test) { const s = await fsend(env, V, { id: me.id, ep: b.ep, p: b.p, a: b.a }, FMSG.on); return s >= 200 && s < 300 ? [200, { ok: 1 }] : [502, { s }] }
    return [200, { ok: 1 }];
  }
  return [404, {}];
}
/* 1분마다: 저녁 알림(답을 기다리는 것이 있고, 번호가 pay_로 시작하는 '줄 돈' 따위는 세지 않고, 그 목록이 사흘 안에 바뀐 때만)과 오래된 것 지우기 */
async function ftick(env, ms) {
  if (!tok(String(env.OWNER || '').trim(), 43, 43)) return 0;
  await finit(env);
  const DB = env.DB, now = nowMin(ms), del = (w, t) => DB.prepare(`DELETE FROM ${w}`).bind(t);
  if (now % 60 === 7) await DB.batch([del('fpair WHERE t<=?', ms - FT), del('freq WHERE t<?', ms - 14 * D1), del('fans WHERE t<?', ms - 30 * D1), del('fdev WHERE l<?', ms - 180 * D1)]);
  const { results } = await DB.prepare("SELECT id,ep,p,a,m,la FROM fdev WHERE r='p' AND ep<>''").all(), L = results.filter(r => due([r.m], r.la, now) !== null);
  if (!L.length) return 0;
  let n = 0; const V = await vapid(env);
  for (const r of L) {
    await DB.prepare('UPDATE fdev SET la=? WHERE id=?').bind(now, r.id).run();
    if (!await DB.prepare('SELECT 1 y FROM freq q, json_each(q.k) k WHERE q.p=? AND q.t>? AND substr(k.value,1,4)<>\'pay_\' AND NOT EXISTS(SELECT 1 FROM fans a WHERE a.c=q.c AND a.i=k.value) LIMIT 1').bind(r.id, ms - 3 * D1).first()) continue;
    const s = await fsend(env, V, r, FMSG.eve); n++;
    if (s === 429 || s >= 500) await DB.prepare('UPDATE fdev SET la=? WHERE id=? AND la=?').bind(r.la, r.id, now).run();
  }
  return n;
}

/* ── 앱의 요청 ── GET /key 공개 열쇠, POST /on 켜기·시각 바꾸기, /off 끄기, /test 시험 알림 */
const okEp = s => { try { const u = new URL(s); return typeof s === 'string' && s.length < 1000 && u.protocol === 'https:' && !u.port && !u.username && HOSTS.test(u.hostname) } catch { return false } };
const okKey = (s, n) => { try { return typeof s === 'string' && s.length < 200 && unb(s).length === n } catch { return false } };
async function api(req, env) {
  const path = new URL(req.url).pathname;
  if (req.method === 'GET') return path === '/key' ? [200, { key: (await vapid(env)).pub }] : path === '/' ? [200, { ok: 1, name: '유돈노미 알림 서버' }] : [404, {}];
  if (req.method !== 'POST') return [405, {}];
  if (req.headers.get('Origin') !== ORIGIN) return [403, {}];
  const sy = path.startsWith('/s/'), fa = /^\/f\/([a-z]+)$/.exec(path), top = sy ? MAXB + 1000 : fa ? 500000 : 4000;
  if (+req.headers.get('Content-Length') > top) return [413, {}];
  const raw = await req.text(); if (raw.length > top) return [413, {}];
  let b; try { b = JSON.parse(raw) } catch { return [400, {}] }
  if (sy) return sync(path, b, env);
  if (fa) return family(fa[1], b, env);
  if (!b || !okEp(b.ep)) return [400, { e: 'ep' }];
  const now = Date.now(), DB = env.DB;
  if (path === '/on') {
    if (!okKey(b.p, 65) || !okKey(b.a, 16)) return [400, { e: 'key' }];
    const t = Array.isArray(b.t) ? [...new Set(b.t)].sort((x, y) => x - y) : [];
    if (!t.length || t.length > MAXT || !t.every(x => Number.isInteger(x) && x >= 0 && x < DAY)) return [400, { e: 't' }];
    if (b.k !== (await vapid(env)).pub) return [409, {}];                                                    // 앱이 옛 열쇠로 등록함. 새 열쇠로 다시
    // 시각이 그대로면 last도 그대로 두어, 앱을 여는 때와 겹쳐도 알림이 빠지지 않게 함
    const q = await DB.prepare(`INSERT INTO sub(ep,p,a,t,last) SELECT ?1,?2,?3,?4,?5 WHERE (SELECT count(*) FROM sub)<${MAXD} OR EXISTS(SELECT 1 FROM sub WHERE ep=?1)
      ON CONFLICT(ep) DO UPDATE SET p=?2,a=?3,last=CASE WHEN t=?4 THEN last ELSE ?5 END,t=?4`).bind(b.ep, b.p, b.a, JSON.stringify(t), nowMin(now)).run();
    return q.meta.changes ? [200, { ok: 1 }] : [507, {}];
  }
  await init(env);
  if (path === '/off') { await DB.prepare('DELETE FROM sub WHERE ep=?').bind(b.ep).run(); return [200, { ok: 1 }] }
  if (path === '/test') {
    const r = await DB.prepare('UPDATE sub SET tst=?1 WHERE ep=?2 AND tst<?1-10000 RETURNING *').bind(now, b.ep).first();
    if (!r) return await DB.prepare('SELECT 1 x FROM sub WHERE ep=?').bind(b.ep).first() ? [429, {}] : [404, {}];
    const s = await push(await vapid(env), r, TEST);
    if (s === 404 || s === 410) { await DB.prepare('DELETE FROM sub WHERE ep=?').bind(b.ep).run(); return [404, {}] }
    return s >= 200 && s < 300 ? [200, { ok: 1 }] : [502, { s }];
  }
  return [404, {}];
}
export default {
  async fetch(req, env) {
    const h = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    let r; try { r = await api(req, env) } catch (e) { console.log('api', String(e)); r = [500, {}] }
    return new Response(JSON.stringify(r[1]), { status: r[0], headers: h });
  },
  async scheduled(ev, env) { try { await tick(env, ev.scheduledTime) } finally { await ftick(env, ev.scheduledTime).catch(e => console.log('가족', String(e))) } }   // 가족 쪽이 잘못되어도 가계부 알림은 그대로
};
