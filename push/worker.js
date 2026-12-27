/* 유돈노미 알림 서버 (Cloudflare Workers + D1)
   하는 일: 정해 둔 시각이 되면 그 휴대폰으로 "가계부 적을 시간입니다"를 보냄. 그것뿐임.
   저장하는 것: 알림을 보낼 주소와 암호 열쇠(휴대폰의 브라우저가 만들어 줌), 받을 시각. 가계부 기록과 금액은 받지도 저장하지도 않음.
   준비(README의 '알림 서버'): 변수 이름이 DB인 D1 데이터베이스를 연결하고, 크론(Cron Triggers)을 * * * * * 로 둠.
   비밀 열쇠: 처음 한 번 스스로 만들어 D1에 넣어 둠. 이 파일과 저장소에는 비밀이 없음. DB를 지우면 열쇠가 바뀌고, 앱이 다음에 열릴 때 저절로 다시 등록함.
   시각은 모두 한국 시간이고 0시부터 센 분(12:40 = 760)으로 적음. */
const ORIGIN = 'https://brianyr.github.io';            // 이 주소에서 연 앱의 요청만 받음
// 앱을 옮긴 새 주소: Worker의 변수 APP_ORIGIN에 적음(예: https://app.example.com, 끝에 /를 붙이지 않음). 옮기는 동안에는 옛 주소와 새 주소를 모두 받음
const okOri = (o, env) => o === ORIGIN || (!!env.APP_ORIGIN && o === env.APP_ORIGIN);
const APP = ORIGIN + '/saenghwalbi/';
const KST = 540, DAY = 1440;                           // 분
const LATE = 15;                                       // 크론이 거르거나 전송이 실패하면 이만큼(분)까지는 뒤늦게라도 보냄
const BATCH = 10;                                      // 한 번에 보내는 수(무료 요금제는 한 번 실행에 계산 시간 10ms까지). 나머지는 다음 1분에
const MAXT = 4, MAXD = 500;                            // 휴대폰마다 시각 수, 받아 주는 휴대폰 수
// 알림을 실제로 전하는 곳(애플, 구글, 모질라, 마이크로소프트). 다른 주소로는 아무것도 보내지 않음
const HOSTS = /^([\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^([\w-]+\.)*push\.services\.mozilla\.com$|^([\w-]+\.)*notify\.windows\.com$/;

const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length } return r };

/* ── 저장소 ── last = 마지막으로 살핀 때(1970년부터 센 분, 한국 시간) */
let ready = null;
const init = env => ready || (ready = env.DB.batch([
  env.DB.prepare('CREATE TABLE IF NOT EXISTS conf(k TEXT PRIMARY KEY, v TEXT)'),
  env.DB.prepare('CREATE TABLE IF NOT EXISTS sub(ep TEXT PRIMARY KEY, p TEXT, a TEXT, t TEXT, last INTEGER, tst INTEGER DEFAULT 0)')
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
async function push(V, r, msg) {
  try {
    const u = new URL(r.ep);
    const q = await fetch(r.ep, {
      method: 'POST', body: await seal(JSON.stringify(msg), r.p, r.a), signal: AbortSignal.timeout(10000),
      headers: { Authorization: await auth(V, u.origin), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '7200', Urgency: 'high' }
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

/* ── 앱의 요청 ── GET /key 공개 열쇠, POST /on 켜기·시각 바꾸기, /off 끄기, /test 시험 알림 */
const okEp = s => { try { const u = new URL(s); return typeof s === 'string' && s.length < 1000 && u.protocol === 'https:' && !u.port && !u.username && HOSTS.test(u.hostname) } catch { return false } };
const okKey = (s, n) => { try { return typeof s === 'string' && s.length < 200 && unb(s).length === n } catch { return false } };
async function api(req, env) {
  const path = new URL(req.url).pathname;
  if (req.method === 'GET') return path === '/key' ? [200, { key: (await vapid(env)).pub }] : path === '/' ? [200, { ok: 1, name: '유돈노미 알림 서버' }] : [404, {}];
  if (req.method !== 'POST') return [405, {}];
  if (!okOri(req.headers.get('Origin'), env)) return [403, {}];
  const raw = await req.text(); if (raw.length > 4000) return [413, {}];
  let b; try { b = JSON.parse(raw) } catch { return [400, {}] }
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
    const o = req.headers.get('Origin');
    const h = { 'Access-Control-Allow-Origin': okOri(o, env) ? o : ORIGIN, 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400', 'Cache-Control': 'no-store', 'Content-Type': 'application/json; charset=utf-8' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    let r; try { r = await api(req, env) } catch (e) { console.log('api', String(e)); r = [500, {}] }
    return new Response(JSON.stringify(r[1]), { status: r[0], headers: h });
  },
  async scheduled(ev, env) { await tick(env, ev.scheduledTime) }
};
