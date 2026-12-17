// lucasdemacedo.dev Worker.
// Static files in public/ are served straight from Cloudflare's asset store; only /api/* runs this code (see wrangler.jsonc).
// All tutoring data (tutor + student accounts, every answer logged by the ACT/SSAT pages, official-test answer keys,
// writing samples) lives in ONE Durable Object with built-in SQLite storage, so there is nothing to provision by hand.
//
// First run: open /tutor/, enter the one-time setup code, and pick the tutor username + password.
// The code itself is not in this repo, only its SHA-256 hash, so it is safe for the repo to be public.
import { DurableObject } from 'cloudflare:workers';

const SETUP_HASH = 'fc1a81b84a991bbe70fc8bdd2a45b014cfc045674b53a7efb7eeecedb93d1a17';
const TOKEN_DAYS = 120;
const PBKDF2_ITER = 100000; // Workers' maximum for PBKDF2

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      const stub = env.STUDY.get(env.STUDY.idFromName('main'));
      return stub.fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
  // daily homework reminders (see "triggers" in wrangler.jsonc); /internal/* is only reachable from here, never from the web
  async scheduled(event, env, ctx) {
    const stub = env.STUDY.get(env.STUDY.idFromName('main'));
    ctx.waitUntil(stub.fetch('https://internal/internal/cron', { method: 'POST' }));
  }
};

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
async function pbkdf2(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: PBKDF2_ITER }, key, 256);
  return hex(bits);
}
function same(a, b) { // constant-time string compare
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const WORDS = 'apple river maple tiger cloud piano rocket lemon cedar comet otter mango harbor pepper falcon violet canyon ember garden jungle kayak lantern meadow nectar orbit pebble quartz raven sierra tulip velvet willow zebra anchor basil coral delta frost glacier honey iris jade koala lotus marble nova olive prism quill ridge saffron thunder umber vapor wren yarrow'.split(' ');
const pick = a => a[crypto.getRandomValues(new Uint32Array(1))[0] % a.length];
const newPassword = () => `${pick(WORDS)}-${pick(WORDS)}-${10 + crypto.getRandomValues(new Uint32Array(1))[0] % 90}`;

const str = (v, max = 200) => (v == null ? '' : String(v)).slice(0, max);
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const EXAMS = ['ACT', 'SAT', 'SSAT'];
const exam = v => (EXAMS.includes(String(v).toUpperCase()) ? String(v).toUpperCase() : 'ACT');
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new HttpError(status, msg); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hwPath = v => { let s = str(v, 120).toLowerCase().split(/[?#]/)[0]; if (s && !s.endsWith('/')) s += '/'; return s; };
const splitEmails = v => String(v || '').split(/[\s,;]+/).filter(e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
const emails = (v, max) => { const raw = String(v || '').trim(); if (!raw) return ''; const l = splitEmails(raw); if (!l.length) fail(400, 'That email address doesn\'t look right.'); return l.slice(0, max).join(', '); };
// the tutor's course plan for a student: { testDate: 'YYYY-MM-DD', testLabel, goal, classes: [{ date: 'YYYY-MM-DD', time: 'HH:MM' or '', note }] }
function cleanPlan(p) {
  p = p && typeof p === 'object' ? p : {};
  const day = v => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
  const classes = (Array.isArray(p.classes) ? p.classes : []).slice(0, 40)
    .map(c => ({ date: day(str(c && c.date, 10)), time: /^\d{2}:\d{2}$/.test(str(c && c.time, 5)) ? c.time : '', note: str(c && c.note, 80).trim() }))
    .filter(c => c.date).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return { testDate: day(str(p.testDate, 10)), testLabel: str(p.testLabel, 60).trim(), goal: str(p.goal, 120).trim(), classes };
}
const etDate = ts => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts));
const fmtDue = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });

export class StudyDB extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    const ddl = [
      `CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE, name TEXT, role TEXT, exam TEXT,
        salt TEXT, hash TEXT, created INTEGER, last_seen INTEGER, notes TEXT DEFAULT '')`,
      `CREATE TABLE IF NOT EXISTS tokens(hash TEXT PRIMARY KEY, user_id INTEGER, expires INTEGER)`,
      `CREATE TABLE IF NOT EXISTS fails(username TEXT, ts INTEGER)`,
      `CREATE TABLE IF NOT EXISTS sessions(id TEXT, user_id INTEGER, exam TEXT, kind TEXT, source TEXT, title TEXT,
        started INTEGER, finished INTEGER, meta TEXT, PRIMARY KEY(user_id, id))`,
      `CREATE TABLE IF NOT EXISTS answers(id INTEGER PRIMARY KEY, user_id INTEGER, sid TEXT, ts INTEGER, exam TEXT, section TEXT,
        category TEXT, topic TEXT, source TEXT, qref TEXT, correct INTEGER, chosen TEXT, ms INTEGER, UNIQUE(user_id, sid, qref))`,
      `CREATE INDEX IF NOT EXISTS answers_user ON answers(user_id, ts)`,
      `CREATE TABLE IF NOT EXISTS tests(id INTEGER PRIMARY KEY, exam TEXT, name TEXT, url TEXT, sections TEXT, created INTEGER)`,
      `CREATE TABLE IF NOT EXISTS writing(id INTEGER PRIMARY KEY, user_id INTEGER, ts INTEGER, exam TEXT, prompt TEXT, body TEXT, ms INTEGER, feedback TEXT DEFAULT '')`
    ];
    for (const q of ddl) this.sql.exec(q);
    // added later: lets a student open answer keys and explanations before submitting
    const cols = this.q(`PRAGMA table_info(users)`).map(c => c.name);
    if (!cols.includes('show_keys')) this.sql.exec(`ALTER TABLE users ADD COLUMN show_keys INTEGER DEFAULT 0`);
    // added later: a student's official score report (JSON), loaded on /tutor/live/ and shown on the lesson's score slides
    if (!cols.includes('baseline')) this.sql.exec(`ALTER TABLE users ADD COLUMN baseline TEXT DEFAULT ''`);
    // added later: live lessons (/tutor/live/ drives, /live/ follows). One row per class; responses and ink per slide.
    for (const q of [
      `CREATE TABLE IF NOT EXISTS live(id INTEGER PRIMARY KEY, tutor_id INTEGER, student_id INTEGER, lesson TEXT, title TEXT, exam TEXT,
        state TEXT, presence TEXT DEFAULT '{}', created INTEGER, updated INTEGER, ended INTEGER)`,
      `CREATE TABLE IF NOT EXISTS live_resp(live_id INTEGER, slide TEXT, data TEXT, updated INTEGER, PRIMARY KEY(live_id, slide))`,
      `CREATE TABLE IF NOT EXISTS live_ink(id INTEGER PRIMARY KEY, live_id INTEGER, slide TEXT, cid TEXT, who TEXT, stroke TEXT, ts INTEGER)`,
      `CREATE INDEX IF NOT EXISTS live_ink_live ON live_ink(live_id, slide)`,
      `CREATE TABLE IF NOT EXISTS live_tickets(hash TEXT PRIMARY KEY, user_id INTEGER, live_id INTEGER, expires INTEGER)`
    ]) this.sql.exec(q);
    // added later: homework (assigned on /tutor/student/, listed on the student's /me/ page and the family page), contact emails, email log
    for (const c of [['email', "TEXT DEFAULT ''"], ['parent_email', "TEXT DEFAULT ''"], ['mail_parents', 'INTEGER DEFAULT 1'], ['family_key', "TEXT DEFAULT ''"],
      ['plan', "TEXT DEFAULT ''"]]) // plan: the course plan the tutor enters (test date, class dates), shown to the family
      if (!cols.includes(c[0])) this.sql.exec(`ALTER TABLE users ADD COLUMN ${c[0]} ${c[1]}`);
    for (const q of [
      `CREATE TABLE IF NOT EXISTS homework(id INTEGER PRIMARY KEY, student_id INTEGER, kind TEXT, path TEXT, tab TEXT, ref TEXT, title TEXT, note TEXT,
        due TEXT, created INTEGER, done_at INTEGER, progress TEXT DEFAULT '{}', reminded INTEGER DEFAULT 0)`,
      `CREATE INDEX IF NOT EXISTS homework_student ON homework(student_id, done_at)`,
      `CREATE TABLE IF NOT EXISTS emails(id INTEGER PRIMARY KEY, ts INTEGER, student_id INTEGER, to_addr TEXT, subject TEXT, ok INTEGER, error TEXT)`
    ]) this.sql.exec(q);
    // keep idle sockets alive without waking this object
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  q(query, ...args) { return this.sql.exec(query, ...args).toArray(); }
  one(query, ...args) { return this.q(query, ...args)[0] || null; }

  async fetch(req) {
    try {
      return await this.route(req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Server error' }, 500);
    }
  }

  async auth(req, role) {
    const m = (req.headers.get('authorization') || '').match(/^Bearer ([0-9a-f]{64})$/);
    if (!m) fail(401, 'Sign in first');
    const th = await sha256(m[1]);
    const now = Date.now();
    const row = this.one(`SELECT u.* FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.hash = ? AND t.expires > ?`, th, now);
    if (!row) fail(401, 'Your sign-in expired. Sign in again.');
    if (!row.last_seen || now - row.last_seen > 60000) {
      this.sql.exec(`UPDATE users SET last_seen = ? WHERE id = ?`, now, row.id);
      this.sql.exec(`UPDATE tokens SET expires = ? WHERE hash = ?`, now + TOKEN_DAYS * 864e5, th);
    }
    if (role && row.role !== role) fail(403, 'Tutor only');
    return row;
  }

  async issue(user) {
    const token = rand(32);
    this.sql.exec(`DELETE FROM tokens WHERE expires < ?`, Date.now());
    this.sql.exec(`INSERT INTO tokens(hash, user_id, expires) VALUES(?, ?, ?)`, await sha256(token), user.id, Date.now() + TOKEN_DAYS * 864e5);
    return { token, user: this.pub(user) };
  }
  pub(u) { return { id: u.id, username: u.username, name: u.name, role: u.role, exam: u.exam, showKeys: !!u.show_keys }; }

  // A student may only read their own data; the tutor may read anyone's with ?student=ID.
  async subject(req, url) {
    const me = await this.auth(req);
    const sid = url.searchParams.get('student');
    if (sid && me.role === 'tutor') {
      const u = this.one(`SELECT * FROM users WHERE id = ? AND role = 'student'`, int(sid, 0, 1e12));
      if (!u) fail(404, 'No such student');
      return { me, who: u };
    }
    return { me, who: me };
  }

  async route(req) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/\/+$/, '');
    const M = req.method;
    const body = M === 'POST' || M === 'PUT' ? await req.json().catch(() => ({})) : {};
    let m;

    if (p === '/api/health') return json({ ok: true, setup: !!this.one(`SELECT id FROM users WHERE role = 'tutor'`) });

    if (p === '/api/setup' && M === 'POST') {
      if (this.one(`SELECT id FROM users WHERE role = 'tutor'`)) fail(409, 'The tutor account already exists. Sign in instead.');
      if (!same(await sha256(str(body.code).trim().toUpperCase()), SETUP_HASH)) fail(403, 'That setup code is not right.');
      const username = str(body.username, 40).trim();
      const password = str(body.password, 200);
      if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) fail(400, 'Username: 3 to 40 letters, numbers, dots, dashes or underscores.');
      if (password.length < 10) fail(400, 'Use a password of at least 10 characters.');
      const salt = rand(16);
      this.sql.exec(`INSERT INTO users(username, name, role, exam, salt, hash, created) VALUES(?, ?, 'tutor', 'ACT', ?, ?, ?)`,
        username, str(body.name, 80).trim() || username, salt, await pbkdf2(password, salt), Date.now());
      return json(await this.issue(this.one(`SELECT * FROM users WHERE username = ?`, username)));
    }

    if (p === '/api/login' && M === 'POST') {
      const username = str(body.username, 40).trim();
      const since = Date.now() - 15 * 60000;
      this.sql.exec(`DELETE FROM fails WHERE ts < ?`, since);
      if (this.one(`SELECT COUNT(*) n FROM fails WHERE username = ? COLLATE NOCASE`, username).n >= 8) fail(429, 'Too many tries. Wait 15 minutes.');
      const u = this.one(`SELECT * FROM users WHERE username = ? COLLATE NOCASE`, username);
      const ok = u && same(await pbkdf2(str(body.password, 200), u.salt), u.hash);
      if (!ok) { this.sql.exec(`INSERT INTO fails VALUES(?, ?)`, username, Date.now()); fail(401, 'Wrong username or password.'); }
      return json(await this.issue(u));
    }

    if (p === '/api/logout' && M === 'POST') {
      const m2 = (req.headers.get('authorization') || '').match(/^Bearer ([0-9a-f]{64})$/);
      if (m2) this.sql.exec(`DELETE FROM tokens WHERE hash = ?`, await sha256(m2[1]));
      return json({ ok: true });
    }

    if (p === '/api/me' && M === 'GET') return json({ user: this.pub(await this.auth(req)) });

    if (p === '/api/me/password' && M === 'POST') {
      const me = await this.auth(req);
      if (!same(await pbkdf2(str(body.old, 200), me.salt), me.hash)) fail(403, 'Current password is wrong.');
      const pw = str(body.password, 200);
      if (pw.length < (me.role === 'tutor' ? 10 : 6)) fail(400, `Use at least ${me.role === 'tutor' ? 10 : 6} characters.`);
      const salt = rand(16);
      this.sql.exec(`UPDATE users SET salt = ?, hash = ? WHERE id = ?`, salt, await pbkdf2(pw, salt), me.id);
      return json({ ok: true });
    }

    // ---------- logging from the drill / test pages ----------
    if (p === '/api/answers' && M === 'POST') {
      const me = await this.auth(req);
      const s = body.session || {};
      const sid = str(s.sid, 64);
      if (!/^[A-Za-z0-9_-]{6,64}$/.test(sid)) fail(400, 'Bad session id');
      const items = Array.isArray(body.items) ? body.items.slice(0, 300) : [];
      const now = Date.now();
      this.ctx.storage.transactionSync(() => {
        this.sql.exec(`INSERT OR IGNORE INTO sessions(id, user_id, exam, kind, source, title, started) VALUES(?, ?, ?, ?, ?, ?, ?)`,
          sid, me.id, exam(s.exam), str(s.kind, 20) || 'drill', str(s.source), str(s.title), int(s.started || now, 0, now + 864e5));
        for (const a of items) {
          this.sql.exec(`INSERT OR IGNORE INTO answers(user_id, sid, ts, exam, section, category, topic, source, qref, correct, chosen, ms)
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            me.id, sid, int(a.ts || now, 0, now + 864e5), exam(s.exam), str(a.section, 40), str(a.category, 80), str(a.topic, 80),
            str(s.source), str(a.q, 40), a.correct ? 1 : 0, str(a.chosen, 4), a.ms == null ? null : int(a.ms, 0, 36e5));
        }
      });
      // drill pages report how far she is through the tab she's on; that moves any homework for that tab
      const tabs = new Map();
      for (const a of items) if (a.tab && a.of) tabs.set(str(a.tab, 80), { got: int(a.got, 0, 999), of: int(a.of, 1, 999), right: int(a.right, 0, 999) });
      for (const [tab, pr] of tabs) this.hwDrill(me.id, str(s.source), tab, pr);
      return json({ ok: true, saved: items.length });
    }

    if (p === '/api/sessions/finish' && M === 'POST') {
      const me = await this.auth(req);
      const sid = str(body.sid, 64);
      const now = Date.now();
      this.sql.exec(`INSERT OR IGNORE INTO sessions(id, user_id, exam, kind, source, title, started) VALUES(?, ?, ?, ?, ?, ?, ?)`,
        sid, me.id, exam(body.exam), str(body.kind, 20) || 'drill', str(body.source), str(body.title), now);
      this.sql.exec(`UPDATE sessions SET finished = ?, meta = ? WHERE id = ? AND user_id = ?`, now, JSON.stringify(body.meta || {}).slice(0, 20000), sid, me.id);
      if (str(body.kind, 20) === 'diagnostic') this.hwDone(me.id, 'test', hwPath(body.source), { right: int((body.meta || {}).right || 0, 0, 999), total: int((body.meta || {}).total || 0, 0, 999) });
      return json({ ok: true });
    }

    // ---------- analytics ----------
    if (p === '/api/stats' && M === 'GET') {
      const { me, who } = await this.subject(req, url);
      const st = this.stats(who, int(url.searchParams.get('tz') || 0, -900, 900));
      st.course = this.course(who); // the course summary (plan, classes, homework, score checkpoints), same as the family page
      if (me.id === who.id) delete st.course.plan.goal;
      return json(st);
    }

    // ---------- spaced review: her recent SSAT answers, so /prep/review.js can bring missed topics back ----------
    if (p === '/api/review' && M === 'GET') {
      const { who } = await this.subject(req, url);
      const rows = this.q(`SELECT ts, source, qref, section, category, topic, correct FROM answers
        WHERE user_id = ? AND exam = 'SSAT' AND ts > ? ORDER BY ts`, who.id, Date.now() - 60 * 864e5);
      return json({ rows });
    }

    // ---------- tutor: students ----------
    if (p === '/api/students' && M === 'GET') {
      await this.auth(req, 'tutor');
      const rows = this.q(`SELECT u.id, u.username, u.name, u.exam, u.created, u.last_seen, u.notes, u.show_keys, u.baseline,
          u.email, u.parent_email, u.mail_parents, u.family_key, u.plan,
          (SELECT COUNT(*) FROM homework h WHERE h.student_id = u.id AND h.done_at IS NULL) hw_open,
          (SELECT COUNT(*) FROM answers a WHERE a.user_id = u.id) n,
          (SELECT SUM(correct) FROM answers a WHERE a.user_id = u.id) c,
          (SELECT MAX(ts) FROM answers a WHERE a.user_id = u.id) last_answer,
          (SELECT COUNT(*) FROM answers a WHERE a.user_id = u.id AND a.ts > ?) n7,
          (SELECT SUM(correct) FROM answers a WHERE a.user_id = u.id AND a.ts > ?) c7
        FROM users u WHERE u.role = 'student' ORDER BY u.name COLLATE NOCASE`, Date.now() - 7 * 864e5, Date.now() - 7 * 864e5);
      return json({ students: rows });
    }
    if (p === '/api/students' && M === 'POST') {
      await this.auth(req, 'tutor');
      const name = str(body.name, 80).trim();
      if (!name) fail(400, 'Give the student a name.');
      let username = str(body.username, 40).trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
      if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) fail(400, 'Username: 3 to 40 letters, numbers, dots, dashes or underscores.');
      if (this.one(`SELECT id FROM users WHERE username = ? COLLATE NOCASE`, username)) fail(409, `The username "${username}" is taken.`);
      const chosen = str(body.password, 200);
      if (chosen && chosen.length < 6) fail(400, 'A chosen password needs at least 6 characters (or leave it blank to generate one).');
      const password = chosen || newPassword();
      const salt = rand(16);
      this.sql.exec(`INSERT INTO users(username, name, role, exam, salt, hash, created, show_keys) VALUES(?, ?, 'student', ?, ?, ?, ?, ?)`,
        username, name, exam(body.exam), salt, await pbkdf2(password, salt), Date.now(), body.showKeys ? 1 : 0);
      return json({ student: this.pub(this.one(`SELECT * FROM users WHERE username = ? COLLATE NOCASE`, username)), password });
    }
    if ((m = p.match(/^\/api\/students\/(\d+)(\/reset)?$/))) {
      await this.auth(req, 'tutor');
      const u = this.one(`SELECT * FROM users WHERE id = ? AND role = 'student'`, +m[1]);
      if (!u) fail(404, 'No such student');
      if (m[2] && M === 'POST') {
        const password = newPassword();
        const salt = rand(16);
        this.sql.exec(`UPDATE users SET salt = ?, hash = ? WHERE id = ?`, salt, await pbkdf2(password, salt), u.id);
        this.sql.exec(`DELETE FROM tokens WHERE user_id = ?`, u.id);
        return json({ password });
      }
      if (!m[2] && M === 'POST') {
        if (body.name != null) this.sql.exec(`UPDATE users SET name = ? WHERE id = ?`, str(body.name, 80).trim() || u.name, u.id);
        if (body.exam != null) this.sql.exec(`UPDATE users SET exam = ? WHERE id = ?`, exam(body.exam), u.id);
        if (body.notes != null) this.sql.exec(`UPDATE users SET notes = ? WHERE id = ?`, str(body.notes, 4000), u.id);
        if (body.showKeys != null) this.sql.exec(`UPDATE users SET show_keys = ? WHERE id = ?`, body.showKeys ? 1 : 0, u.id);
        if (body.baseline != null) {
          const b = body.baseline === '' ? '' : JSON.stringify(body.baseline);
          if (b.length > 20000) fail(400, 'That score report is too large.');
          this.sql.exec(`UPDATE users SET baseline = ? WHERE id = ?`, b, u.id);
        }
        if (body.email != null) this.sql.exec(`UPDATE users SET email = ? WHERE id = ?`, emails(body.email, 1), u.id);
        if (body.parentEmail != null) this.sql.exec(`UPDATE users SET parent_email = ? WHERE id = ?`, emails(body.parentEmail, 3), u.id);
        if (body.mailParents != null) this.sql.exec(`UPDATE users SET mail_parents = ? WHERE id = ?`, body.mailParents ? 1 : 0, u.id);
        let plan;
        if (body.plan != null) { plan = cleanPlan(body.plan); this.sql.exec(`UPDATE users SET plan = ? WHERE id = ?`, JSON.stringify(plan), u.id); }
        let familyKey;
        if (body.familyKey === 'new') { familyKey = rand(16); this.sql.exec(`UPDATE users SET family_key = ? WHERE id = ?`, familyKey, u.id); }
        if (body.familyKey === '') { familyKey = ''; this.sql.exec(`UPDATE users SET family_key = '' WHERE id = ?`, u.id); }
        return json({ ok: true, ...(familyKey != null ? { familyKey } : {}), ...(plan ? { plan } : {}) });
      }
      if (!m[2] && M === 'DELETE') {
        if (url.searchParams.get('confirm') !== u.username) fail(400, 'Confirm with the username');
        this.ctx.storage.transactionSync(() => {
          for (const t of ['answers', 'sessions', 'writing', 'tokens']) this.sql.exec(`DELETE FROM ${t} WHERE user_id = ?`, u.id);
          this.sql.exec(`DELETE FROM homework WHERE student_id = ?`, u.id);
          this.sql.exec(`DELETE FROM users WHERE id = ?`, u.id);
        });
        return json({ ok: true });
      }
    }

    // ---------- official practice tests (keys stay on the server; students only submit) ----------
    // A section: { name, minutes, choices, scale?: [scale score for raw 0..n], items: [{ key, cat, topic?, ns?, x? }] }
    // ns = not scored (ACT field-test item); x = explanation, shown only after the student has submitted that section.
    if (p === '/api/tests' && M === 'GET') {
      const me = await this.auth(req);
      const rows = this.q(`SELECT id, exam, name, url, sections FROM tests ORDER BY created DESC`);
      const done = {};
      for (const r of this.q(`SELECT source, meta, finished FROM sessions WHERE user_id = ? AND kind = 'official' ORDER BY finished`, me.id)) {
        const mt = JSON.parse(r.meta || '{}');
        done[`${mt.testId}|${mt.sectionIndex ?? mt.section}`] = { right: mt.right, total: mt.total, raw: mt.raw, scored: mt.scored, scale: mt.scale, ts: r.finished };
      }
      return json({ tests: rows.filter(r => !url.searchParams.get('exam') || r.exam === exam(url.searchParams.get('exam'))).map(r => ({
        id: r.id, exam: r.exam, name: r.name, url: r.url,
        sections: JSON.parse(r.sections).map((s, i) => ({
          name: s.name, minutes: s.minutes, count: s.items.length, choices: s.choices,
          scored: s.items.filter(it => !it.ns).length, explained: s.items.some(it => it.x),
          done: done[`${r.id}|${i}`] || done[`${r.id}|${s.name}`] || null
        }))
      })) });
    }
    const cleanSections = list => (Array.isArray(list) ? list : []).slice(0, 12).map(s => {
      const items = (Array.isArray(s.items) ? s.items : []).slice(0, 200).map(it => ({
        key: str(it.key, 1).toUpperCase(), cat: str(it.cat, 80), topic: str(it.topic, 80), ns: it.ns ? 1 : 0, x: str(it.x, 4000)
      }));
      const scale = Array.isArray(s.scale) ? s.scale.slice(0, 201).map(v => int(v, 0, 100)) : null;
      return { name: str(s.name, 40), minutes: int(s.minutes, 0, 300), choices: int(s.choices || 4, 4, 5), scale, items };
    }).filter(s => s.name && s.items.length);
    const checkSections = secs => {
      for (const s of secs) for (const it of s.items) if (!/^[A-K]$/.test(it.key)) fail(400, `${s.name}: every answer must be a letter A to K.`);
    };
    if (p === '/api/tests' && M === 'POST') {
      await this.auth(req, 'tutor');
      const secs = cleanSections(body.sections);
      if (!str(body.name).trim() || !secs.length) fail(400, 'A test needs a name and at least one section with an answer key.');
      checkSections(secs);
      // keep explanations / scale tables from an imported pack when the tutor edits a key by hand
      if (body.id) {
        const old = this.one(`SELECT sections FROM tests WHERE id = ?`, int(body.id, 0, 1e12));
        if (old) {
          const prev = JSON.parse(old.sections);
          secs.forEach((s, i) => {
            const o = prev.find(x => x.name === s.name) || prev[i];
            if (!o) return;
            if (!s.scale && o.scale) s.scale = o.scale;
            s.items.forEach((it, j) => { const oi = o.items[j]; if (oi) { if (!it.x) it.x = oi.x || ''; if (!it.topic) it.topic = oi.topic || ''; if (!it.ns && oi.ns && it.key === oi.key) it.ns = 1; } });
          });
        }
        this.sql.exec(`UPDATE tests SET exam = ?, name = ?, url = ?, sections = ? WHERE id = ?`, exam(body.exam), str(body.name).trim(), str(body.url, 500), JSON.stringify(secs), int(body.id, 0, 1e12));
      } else this.sql.exec(`INSERT INTO tests(exam, name, url, sections, created) VALUES(?, ?, ?, ?, ?)`, exam(body.exam), str(body.name).trim(), str(body.url, 500), JSON.stringify(secs), Date.now());
      return json({ ok: true });
    }
    if (p === '/api/tests/import' && M === 'POST') {
      await this.auth(req, 'tutor');
      const list = Array.isArray(body.tests) ? body.tests.slice(0, 20) : [];
      if (!list.length) fail(400, 'That file has no tests in it.');
      const out = [];
      for (const t of list) {
        const secs = cleanSections(t.sections);
        const name = str(t.name).trim();
        if (!name || !secs.length) continue;
        checkSections(secs);
        const ex = this.one(`SELECT id FROM tests WHERE name = ? AND exam = ?`, name, exam(t.exam));
        if (ex) this.sql.exec(`UPDATE tests SET url = ?, sections = ? WHERE id = ?`, str(t.url, 500), JSON.stringify(secs), ex.id);
        else this.sql.exec(`INSERT INTO tests(exam, name, url, sections, created) VALUES(?, ?, ?, ?, ?)`, exam(t.exam), name, str(t.url, 500), JSON.stringify(secs), Date.now() + out.length);
        out.push({ name, updated: !!ex });
      }
      return json({ imported: out });
    }
    if ((m = p.match(/^\/api\/tests\/(\d+)$/))) {
      await this.auth(req, 'tutor');
      if (M === 'DELETE') { this.sql.exec(`DELETE FROM tests WHERE id = ?`, +m[1]); return json({ ok: true }); }
      const t = this.one(`SELECT * FROM tests WHERE id = ?`, +m[1]);
      if (!t) fail(404, 'No such test');
      return json({ test: { ...t, sections: JSON.parse(t.sections) } });
    }
    if ((m = p.match(/^\/api\/tests\/(\d+)\/review$/)) && M === 'GET') {
      // Explanations unlock per section once the student has submitted it (the tutor can always see them).
      const { me, who } = await this.subject(req, url);
      const t = this.one(`SELECT * FROM tests WHERE id = ?`, +m[1]);
      if (!t) fail(404, 'No such test');
      const secs = JSON.parse(t.sections);
      const si = int(url.searchParams.get('section') || 0, 0, secs.length - 1);
      const sec = secs[si];
      const subs = this.q(`SELECT meta, finished FROM sessions WHERE user_id = ? AND kind = 'official' AND source = ? ORDER BY finished DESC`, who.id, `official:${t.id}`)
        .map(r => ({ ...JSON.parse(r.meta || '{}'), ts: r.finished })).filter(x => (x.sectionIndex ?? -1) === si || x.section === sec.name);
      if (me.role !== 'tutor' && !me.show_keys && !subs.length) fail(403, 'Bubble and submit this section first; the explanations unlock after you see your score.');
      const last = subs[0] || null;
      return json({ test: { id: t.id, name: t.name, exam: t.exam }, section: { index: si, name: sec.name, choices: sec.choices },
        items: sec.items.map((it, i) => ({ n: i + 1, key: it.key, cat: it.cat, topic: it.topic || it.cat, ns: it.ns || 0, x: it.x || '' })),
        given: last && last.given ? last.given : null, result: last });
    }
    if ((m = p.match(/^\/api\/tests\/(\d+)\/submit$/)) && M === 'POST') {
      const me = await this.auth(req);
      const t = this.one(`SELECT * FROM tests WHERE id = ?`, +m[1]);
      if (!t) fail(404, 'No such test');
      const secs = JSON.parse(t.sections);
      const si = int(body.section, 0, secs.length - 1);
      const sec = secs[si];
      const given = Array.isArray(body.answers) ? body.answers : [];
      const sid = `off${t.id}s${si}-${rand(6)}`;
      const now = Date.now();
      const graded = sec.items.map((it, i) => {
        const g = given[i] ? str(given[i], 1).toUpperCase() : '';
        return { n: i + 1, key: it.key, cat: it.cat || 'Uncategorized', topic: it.topic || it.cat || 'Uncategorized', ns: it.ns || 0, x: it.x || '', given: g, correct: g === it.key };
      });
      const scoredItems = graded.filter(g => !g.ns);
      const right = scoredItems.filter(g => g.correct).length;
      const wrong = scoredItems.filter(g => g.given && !g.correct).length;
      const omitted = scoredItems.filter(g => !g.given).length;
      const raw = t.exam === 'SSAT' ? right - wrong / 4 : right;
      const scale = Array.isArray(sec.scale) && sec.scale.length ? sec.scale[Math.max(0, Math.min(sec.scale.length - 1, Math.floor(raw)))] : null;
      const byCat = {};
      for (const g of scoredItems) { const c = byCat[g.cat] ||= { n: 0, c: 0 }; c.n++; if (g.correct) c.c++; }
      const byTopic = {};
      for (const g of graded) { const c = byTopic[g.topic] ||= { n: 0, c: 0 }; c.n++; if (g.correct) c.c++; }
      const meta = { test: t.name, testId: t.id, section: sec.name, sectionIndex: si, right, wrong, omitted, total: scoredItems.length, scored: scoredItems.length,
        all: graded.length, allRight: graded.filter(g => g.correct).length, raw, scale, ms: int(body.ms || 0, 0, 36e5 * 4), byCat, byTopic,
        missed: graded.filter(g => !g.correct).map(g => g.n), given: graded.map(g => g.given) };
      this.ctx.storage.transactionSync(() => {
        this.sql.exec(`INSERT INTO sessions(id, user_id, exam, kind, source, title, started, finished, meta) VALUES(?, ?, ?, 'official', ?, ?, ?, ?, ?)`,
          sid, me.id, t.exam, `official:${t.id}`, `${t.name}: ${sec.name}`, now - meta.ms, now, JSON.stringify(meta));
        for (const g of graded) {
          if (!g.given) continue; // an omitted bubble is not evidence about a skill
          this.sql.exec(`INSERT OR IGNORE INTO answers(user_id, sid, ts, exam, section, category, topic, source, qref, correct, chosen, ms)
            VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`, me.id, sid, now, t.exam, sec.name.replace(/\s*\(optional\)$/, ''), g.cat, g.topic, `official:${t.id}`, `${si}.${g.n}`, g.correct ? 1 : 0, g.given);
        }
      });
      this.hwOfficial(me.id, t.id, si, secs.length, { right, total: scoredItems.length, raw, scale });
      return json({ result: { ...meta, items: graded } });
    }

    // ---------- writing samples ----------
    if (p === '/api/writing' && M === 'POST') {
      const me = await this.auth(req);
      if (body.id && body.feedback != null) {
        if (me.role !== 'tutor') fail(403, 'Tutor only');
        this.sql.exec(`UPDATE writing SET feedback = ? WHERE id = ?`, str(body.feedback, 8000), int(body.id, 0, 1e12));
        return json({ ok: true });
      }
      const text = str(body.body, 20000);
      if (text.trim().length < 20) fail(400, 'Write a little more before saving.');
      this.sql.exec(`INSERT INTO writing(user_id, ts, exam, prompt, body, ms) VALUES(?, ?, ?, ?, ?, ?)`, me.id, Date.now(), exam(body.exam), str(body.prompt, 1000), text, int(body.ms || 0, 0, 36e5));
      this.hwDone(me.id, 'writing', null, {});
      return json({ ok: true });
    }
    if (p === '/api/writing' && M === 'GET') {
      const { who } = await this.subject(req, url);
      return json({ writing: this.q(`SELECT id, ts, exam, prompt, body, ms, feedback FROM writing WHERE user_id = ? ORDER BY ts DESC LIMIT 50`, who.id) });
    }

    // ---------- live lessons ----------
    if (p.startsWith('/api/live')) return this.liveRoute(req, url, p, M, body);

    // ---------- homework, email, family page ----------
    if (p === '/internal/cron') return json(await this.cron());
    if (p === '/api/mail-test' && M === 'POST') { // tutor: send a test email to any address, to check the email setup end to end
      const me = await this.auth(req);
      if (me.role !== 'tutor') fail(403, 'Tutor only');
      const to = str(body.to, 200).trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) fail(400, 'That doesn\'t look like an email address');
      return json({ ready: this.mailReady(), ...await this.mail(null, [to], `Test email from ${me.name.split(' ')[0]}'s tutoring site`,
        `<p style="font-family:sans-serif">It works. Homework emails and reminders will come from ${esc(this.env.MAIL_FROM || '')}.</p>`, 'It works. Homework emails and reminders will come from this address.') });
    }
    if (p.startsWith('/api/homework') || p === '/api/family' || /^\/api\/students\/\d+\/(test-email|emails)$/.test(p)) return this.hwRoute(req, url, p, M, body);

    fail(404, 'Not found');
  }

  // ======================= homework =======================
  // kind: drill (path + tab, progress comes from the drill page), test (a diagnostic, by path), official (ref = test id, or id.section),
  // writing (any writing sample), task (anything else; she ticks it off herself). due is a date (YYYY-MM-DD, Eastern time).
  hwRows(uid, all) {
    return this.q(`SELECT * FROM homework WHERE student_id = ? ${all ? '' : 'AND (done_at IS NULL OR done_at > ?)'} ORDER BY done_at IS NOT NULL, due IS NULL OR due = '', due, id`,
      uid, ...(all ? [] : [Date.now() - 45 * 864e5])).map(h => ({ ...h, progress: JSON.parse(h.progress || '{}') }));
  }
  hwDrill(uid, source, tab, pr) {
    for (const h of this.q(`SELECT id, progress FROM homework WHERE student_id = ? AND kind = 'drill' AND path = ? AND tab = ? AND done_at IS NULL`, uid, hwPath(source), tab)) {
      const done = pr.got >= pr.of;
      this.sql.exec(`UPDATE homework SET progress = ?, done_at = ? WHERE id = ?`, JSON.stringify(pr), done ? Date.now() : null, h.id);
    }
  }
  hwDone(uid, kind, path, pr) {
    const rows = path == null ? this.q(`SELECT id FROM homework WHERE student_id = ? AND kind = ? AND done_at IS NULL`, uid, kind)
      : this.q(`SELECT id FROM homework WHERE student_id = ? AND kind = ? AND path = ? AND done_at IS NULL`, uid, kind, path);
    for (const h of rows) this.sql.exec(`UPDATE homework SET done_at = ?, progress = ? WHERE id = ?`, Date.now(), JSON.stringify(pr || {}), h.id);
  }
  hwOfficial(uid, testId, si, nsec, res) {
    for (const h of this.q(`SELECT * FROM homework WHERE student_id = ? AND kind = 'official' AND (ref = ? OR ref = ?) AND done_at IS NULL`, uid, String(testId), `${testId}.${si}`)) {
      const pr = JSON.parse(h.progress || '{}');
      pr.secs = { ...(pr.secs || {}), [si]: res };
      const done = h.ref.includes('.') || Object.keys(pr.secs).length >= nsec;
      this.sql.exec(`UPDATE homework SET progress = ?, done_at = ? WHERE id = ?`, JSON.stringify(pr), done ? Date.now() : null, h.id);
    }
  }

  // ---------- email (Resend). Needs the RESEND_API_KEY secret and the MAIL_FROM variable; without them nothing is sent. ----------
  mailReady() { return !!(this.env.RESEND_API_KEY && this.env.MAIL_FROM); }
  async mail(studentId, to, subject, html, text) {
    to = [...new Set(to.filter(Boolean))];
    if (!to.length) return { ok: false, error: 'No email address on file' };
    if (!this.mailReady()) return { ok: false, error: 'Email is not set up yet' };
    let ok = false, error = '';
    try {
      const r = await fetch(this.env.RESEND_URL || 'https://api.resend.com/emails', { // RESEND_URL: only for local testing
        method: 'POST',
        headers: { authorization: `Bearer ${this.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: this.env.MAIL_FROM, to, subject, html, text, ...(this.env.MAIL_REPLY_TO ? { reply_to: this.env.MAIL_REPLY_TO } : {}) })
      });
      ok = r.ok;
      if (!ok) error = ((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`).slice(0, 300);
    } catch (e) { error = String(e.message || e).slice(0, 300); }
    for (const a of to) this.sql.exec(`INSERT INTO emails(ts, student_id, to_addr, subject, ok, error) VALUES(?, ?, ?, ?, ?, ?)`, Date.now(), studentId, a, subject, ok ? 1 : 0, error);
    return { ok, error, to };
  }
  site() { return (this.env.SITE_URL || 'https://lucasdemacedo.dev').replace(/\/$/, ''); }
  hwEmail(stu, items, kind, parents) {
    const first = stu.name.split(' ')[0];
    const tutor = (this.one(`SELECT name FROM users WHERE role = 'tutor' LIMIT 1`) || {}).name || 'Your tutor';
    const tFirst = tutor.split(' ')[0];
    const me = parents ? (stu.family_key ? `${this.site()}/progress/?k=${stu.family_key}` : '') : `${this.site()}/me/`;
    const lines = items.map(h => ({ t: h.title, d: h.due ? fmtDue(h.due) : '', n: h.note || '' }));
    const subject = kind === 'remind' ? `Due today: ${items.length === 1 ? items[0].title : `${items.length} ${stu.exam} assignments`}` : `New ${stu.exam} homework from ${tFirst}`;
    const intro = parents ? `Hello, ${tFirst} assigned ${first} this ${stu.exam} homework:` : kind === 'remind' ? `Hi ${first}, a reminder that this is due today:` : `Hi ${first}, here's your homework from ${tFirst}:`;
    const li = lines.map(l => `<tr><td style="padding:12px 0;border-top:1px solid #e6e8ee"><div style="font-weight:600;color:#14161c">${esc(l.t)}</div>${l.d ? `<div style="color:#6a7184;font-size:14px">Due ${esc(l.d)}</div>` : ''}${l.n ? `<div style="color:#3b4150;font-size:14px;margin-top:4px">${esc(l.n)}</div>` : ''}</td></tr>`).join('');
    const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#14161c">
      <p style="font-size:16px;margin:0 0 12px">${esc(intro)}</p><table style="width:100%;border-collapse:collapse;font-size:16px">${li}</table>
      ${me ? `<p style="margin:22px 0"><a href="${me}" style="display:inline-block;background:#15171d;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600">${parents ? `See ${esc(first)}'s homework and progress` : 'Open my homework'}</a></p>` : ''}
      <p style="color:#6a7184;font-size:13px;margin:0">${parents ? `Each item checks itself off as ${esc(first)} finishes it.${stu.family_key ? ' The link above is private to your family.' : ''}` : `Sign in with the username and password ${esc(tFirst)} gave you. Your work saves automatically and ${esc(tFirst)} can see it.`}</p></div>`;
    const text = `${intro}\n\n${lines.map(l => `- ${l.t}${l.d ? ` (due ${l.d})` : ''}${l.n ? `\n  ${l.n}` : ''}`).join('\n')}${me ? `\n\n${parents ? 'Homework and progress' : 'Open your homework'}: ${me}` : ''}`;
    return { subject, html, text };
  }
  async cron() { // morning reminder for homework due today (Eastern time) that isn't done yet, one email per student
    const today = etDate(Date.now());
    const due = this.q(`SELECT * FROM homework WHERE due = ? AND done_at IS NULL AND reminded = 0`, today);
    const by = new Map();
    for (const h of due) { if (!by.has(h.student_id)) by.set(h.student_id, []); by.get(h.student_id).push(h); }
    let sent = 0;
    for (const [sid, items] of by) {
      const stu = this.one(`SELECT * FROM users WHERE id = ?`, sid);
      if (!stu || !stu.email) continue;
      const m = this.hwEmail(stu, items, 'remind');
      const r = await this.mail(sid, [stu.email], m.subject, m.html, m.text);
      if (r.ok) { sent++; for (const h of items) this.sql.exec(`UPDATE homework SET reminded = 1 WHERE id = ?`, h.id); }
    }
    return { ok: true, today, due: due.length, sent };
  }

  async hwRoute(req, url, p, M, body) {
    let m;
    // the family page: anyone with the link can see homework and progress (read only); the tutor can turn the link off
    if (p === '/api/family' && M === 'GET') {
      const k = str(url.searchParams.get('k'), 64);
      const stu = /^[0-9a-f]{32}$/.test(k) && this.one(`SELECT * FROM users WHERE role = 'student' AND family_key = ?`, k);
      if (!stu) fail(404, 'This link was turned off or is wrong. Ask the tutor for a new one.');
      const stats = this.stats(stu, int(url.searchParams.get('tz') || 0, -900, 900));
      stats.misses = []; // keep the parent view to progress, not individual questions
      const classes = this.q(`SELECT l.id, l.title, l.created, l.ended, (SELECT COUNT(*) FROM answers a WHERE a.user_id = l.student_id AND a.sid = 'live' || l.id) n,
        (SELECT SUM(correct) FROM answers a WHERE a.user_id = l.student_id AND a.sid = 'live' || l.id) c FROM live l WHERE l.student_id = ? ORDER BY l.id DESC LIMIT 20`, stu.id);
      const tutor = (this.one(`SELECT name FROM users WHERE role = 'tutor' LIMIT 1`) || {}).name || '';
      return json({ ...stats, homework: this.hwRows(stu.id, false), classes, tutor, family: true, course: this.course(stu) });
    }

    const me = await this.auth(req);
    const tutor = me.role === 'tutor';
    if ((m = p.match(/^\/api\/students\/(\d+)\/(test-email|emails)$/))) {
      if (!tutor) fail(403, 'Tutor only');
      const stu = this.one(`SELECT * FROM users WHERE id = ? AND role = 'student'`, +m[1]);
      if (!stu) fail(404, 'No such student');
      if (m[2] === 'emails') return json({ ready: this.mailReady(), emails: this.q(`SELECT ts, to_addr, subject, ok, error FROM emails WHERE student_id = ? ORDER BY id DESC LIMIT 30`, stu.id) });
      const to = M === 'POST' && body.to === 'parents' ? splitEmails(stu.parent_email) : [stu.email];
      const r = await this.mail(stu.id, to, `Test email from ${me.name.split(' ')[0]}'s tutoring site`,
        `<p style="font-family:sans-serif">This is a test. Homework emails for ${esc(stu.name.split(' ')[0])} will come from this address.</p>`, 'This is a test.');
      return json(r);
    }
    if (p === '/api/homework' && M === 'GET') {
      const uid = tutor ? int(url.searchParams.get('student') || 0, 0, 1e12) : me.id;
      if (tutor && !this.one(`SELECT id FROM users WHERE id = ? AND role = 'student'`, uid)) fail(404, 'No such student');
      return json({ homework: this.hwRows(uid, tutor && url.searchParams.get('all') === '1'), mail: tutor ? this.mailReady() : undefined });
    }
    if (p === '/api/homework' && M === 'POST') {
      if (!tutor) fail(403, 'Tutor only');
      const stu = this.one(`SELECT * FROM users WHERE id = ? AND role = 'student'`, int(body.student, 0, 1e12));
      if (!stu) fail(404, 'Pick a student');
      const items = (Array.isArray(body.items) ? body.items : []).slice(0, 30);
      if (!items.length) fail(400, 'Pick at least one thing to assign');
      const now = Date.now(), made = [];
      for (const it of items) {
        const kind = ['drill', 'test', 'official', 'writing', 'task'].includes(it.kind) ? it.kind : 'task';
        const title = str(it.title, 160).trim();
        if (!title) fail(400, 'Every assignment needs a title');
        const due = /^\d{4}-\d{2}-\d{2}$/.test(str(it.due, 10)) ? str(it.due, 10) : '';
        this.sql.exec(`INSERT INTO homework(student_id, kind, path, tab, ref, title, note, due, created) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          stu.id, kind, kind === 'task' ? (/^(https?:\/\/|\/)/.test(str(it.path, 300)) ? str(it.path, 300) : '') : it.path ? hwPath(it.path) : '', str(it.tab, 80), str(it.ref, 40), title, str(it.note, 1000), due, now);
        made.push(this.one(`SELECT * FROM homework WHERE id = last_insert_rowid()`));
      }
      let mailed = null;
      if (body.notify) {
        const e = this.hwEmail(stu, made, 'new');
        mailed = await this.mail(stu.id, [stu.email], e.subject, e.html, e.text);
        const pe = stu.mail_parents ? splitEmails(stu.parent_email) : [];
        if (pe.length) { // parents get their own copy, pointing to the family page instead of her sign-in
          const f = this.hwEmail(stu, made, 'new', true);
          const r = await this.mail(stu.id, pe, `${stu.name.split(' ')[0]}'s ${stu.exam} homework`, f.html, f.text);
          mailed = { ok: mailed.ok && r.ok, error: [mailed.error, r.error].filter(Boolean).join('; '), to: [...(mailed.to || []), ...(r.to || [])] };
        }
      }
      return json({ ok: true, created: made.length, mailed });
    }
    if ((m = p.match(/^\/api\/homework\/(\d+)$/))) {
      const h = this.one(`SELECT * FROM homework WHERE id = ?`, +m[1]);
      if (!h || (!tutor && h.student_id !== me.id)) fail(404, 'No such assignment');
      if (M === 'DELETE') { if (!tutor) fail(403, 'Tutor only'); this.sql.exec(`DELETE FROM homework WHERE id = ?`, h.id); return json({ ok: true }); }
      if (M === 'POST') {
        if (!tutor && h.kind !== 'task') fail(403, 'This one checks itself off when you finish it.');
        if (body.done != null) this.sql.exec(`UPDATE homework SET done_at = ? WHERE id = ?`, body.done ? Date.now() : null, h.id);
        if (tutor) {
          if (body.title != null) this.sql.exec(`UPDATE homework SET title = ? WHERE id = ?`, str(body.title, 160).trim() || h.title, h.id);
          if (body.note != null) this.sql.exec(`UPDATE homework SET note = ? WHERE id = ?`, str(body.note, 1000), h.id);
          if (body.due != null) this.sql.exec(`UPDATE homework SET due = ?, reminded = 0 WHERE id = ?`, /^\d{4}-\d{2}-\d{2}$/.test(str(body.due, 10)) ? str(body.due, 10) : '', h.id);
        }
        return json({ ok: true });
      }
    }
    fail(404, 'Not found');
  }

  // ======================= live lessons =======================
  // The tutor opens /tutor/live/, picks a student and a lesson, and drives the slides; the student follows on /live/.
  // Both sides hold a WebSocket to this object (hibernating, so idle classes cost nothing). Every change is also saved,
  // so a reload or a dropped connection picks up exactly where the class was. If a WebSocket can't connect, the pages
  // fall back to polling GET /api/live/:id and sending changes to POST /api/live/:id/act.
  liveRow(id) { return this.one(`SELECT * FROM live WHERE id = ?`, id); }
  liveAccess(me, row) {
    if (!row) fail(404, 'No such class');
    if (me.role === 'tutor') return;
    if (row.student_id !== me.id) fail(403, 'This class belongs to someone else');
  }
  liveSnapshot(row) {
    const st = this.one(`SELECT id, name, username, baseline FROM users WHERE id = ?`, row.student_id) || {};
    const tu = this.one(`SELECT name FROM users WHERE id = ?`, row.tutor_id) || {};
    const resp = {};
    for (const r of this.q(`SELECT slide, data FROM live_resp WHERE live_id = ?`, row.id)) resp[r.slide] = JSON.parse(r.data);
    const ink = this.q(`SELECT cid, slide, who, stroke FROM live_ink WHERE live_id = ? ORDER BY id`, row.id)
      .map(r => ({ cid: r.cid, slide: r.slide, who: r.who, stroke: JSON.parse(r.stroke) }));
    let baseline = null;
    try { baseline = st.baseline ? JSON.parse(st.baseline) : null; } catch {}
    return {
      live: { id: row.id, lesson: row.lesson, title: row.title, exam: row.exam, state: JSON.parse(row.state || '{}'), presence: JSON.parse(row.presence || '{}'),
        created: row.created, updated: row.updated, ended: row.ended, student: { id: st.id, name: st.name, username: st.username }, tutor: { name: tu.name || 'Tutor' } },
      resp, ink, baseline, now: Date.now()
    };
  }

  async liveRoute(req, url, p, M, body) {
    let m;
    // WebSocket: the page first gets a one-minute ticket over HTTPS (so the long-lived sign-in token never sits in a URL)
    if (p === '/api/live/ws') {
      if ((req.headers.get('upgrade') || '').toLowerCase() !== 'websocket') fail(426, 'Expected a WebSocket');
      const th = await sha256(str(url.searchParams.get('t'), 100));
      const t = this.one(`SELECT * FROM live_tickets WHERE hash = ?`, th);
      this.sql.exec(`DELETE FROM live_tickets WHERE hash = ? OR expires < ?`, th, Date.now());
      if (!t || t.expires < Date.now()) fail(401, 'Ticket expired');
      const u = this.one(`SELECT id, role FROM users WHERE id = ?`, t.user_id);
      const row = this.liveRow(t.live_id);
      if (!u || !row || row.ended) fail(410, 'This class has ended');
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server, [`L${row.id}`, `L${row.id}:${u.role}`]);
      server.serializeAttachment({ uid: u.id, role: u.role, live: row.id });
      if (u.role === 'student') this.livePresence(row.id, { online: true, seen: Date.now() });
      return new Response(null, { status: 101, webSocket: client });
    }

    const me = await this.auth(req);

    if (p === '/api/live' && M === 'POST') {
      if (me.role !== 'tutor') fail(403, 'Tutor only');
      const sid = int(body.student, 0, 1e12);
      const stu = this.one(`SELECT * FROM users WHERE id = ? AND role = 'student'`, sid);
      if (!stu) fail(404, 'Pick a student first');
      const lesson = str(body.lesson, 60);
      if (!/^[a-z0-9-]{2,60}$/.test(lesson)) fail(400, 'Pick a lesson');
      if (!body.fresh) {
        const open = this.one(`SELECT * FROM live WHERE student_id = ? AND lesson = ? AND ended IS NULL ORDER BY id DESC LIMIT 1`, sid, lesson);
        if (open) return json(this.liveSnapshot(open));
      }
      const now = Date.now();
      // one open class per student: starting a new one closes any other
      for (const o of this.q(`SELECT id FROM live WHERE student_id = ? AND ended IS NULL`, sid)) this.liveEnd(o.id);
      const state = { slide: 0, lock: true, paused: false, board: false, timer: null, reveal: {}, quick: null };
      this.sql.exec(`INSERT INTO live(tutor_id, student_id, lesson, title, exam, state, presence, created, updated) VALUES(?, ?, ?, ?, ?, ?, '{}', ?, ?)`,
        me.id, sid, lesson, str(body.title, 120) || lesson, exam(body.exam || stu.exam), JSON.stringify(state), now, now);
      return json(this.liveSnapshot(this.one(`SELECT * FROM live WHERE id = last_insert_rowid()`)));
    }
    if (p === '/api/live' && M === 'GET') {
      if (me.role !== 'tutor') fail(403, 'Tutor only');
      const sid = int(url.searchParams.get('student') || 0, 0, 1e12);
      const rows = this.q(`SELECT l.id, l.lesson, l.title, l.created, l.updated, l.ended, l.student_id, u.name,
          (SELECT COUNT(*) FROM live_resp r WHERE r.live_id = l.id) nresp
        FROM live l LEFT JOIN users u ON u.id = l.student_id WHERE (? = 0 OR l.student_id = ?) ORDER BY l.id DESC LIMIT 30`, sid, sid);
      return json({ classes: rows });
    }
    if (p === '/api/live/mine' && M === 'GET') {
      const row = this.one(`SELECT * FROM live WHERE student_id = ? AND ended IS NULL AND updated > ? ORDER BY id DESC LIMIT 1`, me.id, Date.now() - 12 * 36e5);
      return json(row ? this.liveSnapshot(row) : { live: null });
    }
    if ((m = p.match(/^\/api\/live\/(\d+)(?:\/(ticket|act|end))?$/))) {
      const row = this.liveRow(+m[1]);
      this.liveAccess(me, row);
      if (!m[2] && M === 'GET') return json(this.liveSnapshot(row));
      if (m[2] === 'ticket' && M === 'POST') {
        if (row.ended) fail(410, 'This class has ended');
        const t = rand(24);
        this.sql.exec(`INSERT INTO live_tickets(hash, user_id, live_id, expires) VALUES(?, ?, ?, ?)`, await sha256(t), me.id, row.id, Date.now() + 60000);
        return json({ ticket: t });
      }
      if (m[2] === 'act' && M === 'POST') {
        if (me.role === 'student') this.livePresence(row.id, { online: true, seen: Date.now(), polling: true });
        const out = this.liveApply({ uid: me.id, role: me.role, live: row.id }, body);
        return json({ ok: true, ...(out || {}) });
      }
      if (m[2] === 'end' && M === 'POST') {
        if (me.role !== 'tutor') fail(403, 'Tutor only');
        this.liveEnd(row.id);
        return json({ ok: true });
      }
    }
    fail(404, 'Not found');
  }

  liveSend(id, msg, except) {
    const s = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets(`L${id}`)) {
      if (ws === except) continue;
      try { ws.send(s); } catch {}
    }
  }
  livePresence(id, patch) {
    const row = this.liveRow(id);
    if (!row) return;
    const pr = { ...JSON.parse(row.presence || '{}'), ...patch };
    this.sql.exec(`UPDATE live SET presence = ? WHERE id = ?`, JSON.stringify(pr), id);
    this.liveSend(id, { t: 'presence', presence: pr });
  }
  liveEnd(id) {
    const row = this.liveRow(id);
    if (!row || row.ended) return;
    const now = Date.now();
    this.sql.exec(`UPDATE live SET ended = ?, updated = ? WHERE id = ?`, now, now, id);
    const sid = `live${id}`;
    const tot = this.one(`SELECT COUNT(*) n, COALESCE(SUM(correct), 0) c FROM answers WHERE user_id = ? AND sid = ?`, row.student_id, sid);
    this.sql.exec(`UPDATE sessions SET finished = ?, meta = ? WHERE id = ? AND user_id = ?`, now, JSON.stringify({ right: tot.c, total: tot.n, lesson: row.lesson }), sid, row.student_id);
    this.liveSend(id, { t: 'ended' });
    for (const ws of this.ctx.getWebSockets(`L${id}`)) { try { ws.close(1000, 'Class ended'); } catch {} }
  }

  // One handler for every change, whether it arrives over the WebSocket or POST /act. Returns nothing; changes are broadcast.
  liveApply(att, msg, from) {
    const row = this.liveRow(att.live);
    if (!row || row.ended) fail(410, 'This class has ended');
    const tutor = att.role === 'tutor';
    const now = Date.now();
    const id = row.id;
    const slide = str(msg.slide, 40);
    switch (msg.t) {
      case 'state': { // tutor: move slides, lock/unlock, pause, whiteboard, timer, reveal answers, quick check, review picks
        if (!tutor) fail(403, 'Tutor only');
        const st = JSON.parse(row.state || '{}');
        const pa = msg.patch || {};
        if (pa.slide != null) st.slide = int(pa.slide, 0, 500);
        for (const k of ['lock', 'paused', 'board']) if (pa[k] != null) st[k] = !!pa[k];
        if ('timer' in pa) st.timer = pa.timer ? { ends: int(pa.timer.ends, 0, now + 4 * 36e5), secs: int(pa.timer.secs, 0, 4 * 3600), label: str(pa.timer.label, 80), paused: pa.timer.paused ? int(pa.timer.paused, 0, 4 * 3600 * 1000) : 0 } : null;
        if (pa.reveal) { st.reveal ||= {}; for (const [k, v] of Object.entries(pa.reveal).slice(0, 50)) { if (v) st.reveal[str(k, 40)] = 1; else delete st.reveal[str(k, 40)]; } }
        if (pa.review) { // review slides: the questions the tutor's console picked, and why
          st.review ||= {};
          for (const [k, v] of Object.entries(pa.review).slice(0, 20)) {
            if (!v) { delete st.review[str(k, 40)]; continue; }
            st.review[str(k, 40)] = {
              uids: (Array.isArray(v.uids) ? v.uids : []).slice(0, 12).map(x => str(x, 40)),
              why: (Array.isArray(v.why) ? v.why : []).slice(0, 12).map(w => ({ t: str(w && w.t, 80), r: str(w && w.r, 120), n: int(w && w.n, 0, 12) }))
            };
          }
        }
        if ('quick' in pa) st.quick = pa.quick ? { id: str(pa.quick.id, 20), prompt: str(pa.quick.prompt, 300), kind: str(pa.quick.kind, 10) } : null;
        this.sql.exec(`UPDATE live SET state = ?, updated = ? WHERE id = ?`, JSON.stringify(st), now, id);
        this.liveSend(id, { t: 'state', state: st });
        return;
      }
      case 'resp': { // student: a choice, a draft, a submission (submissions with `log` count toward the progress page)
        if (tutor) fail(403, 'Only the student answers');
        const data = msg.data && typeof msg.data === 'object' ? msg.data : {};
        const s = JSON.stringify(data);
        if (s.length > 12000) fail(400, 'Answer too long');
        const prev = this.one(`SELECT data FROM live_resp WHERE live_id = ? AND slide = ?`, id, slide);
        const was = prev ? JSON.parse(prev.data) : {};
        if (was.final && !data.final) return; // a graded answer, once submitted, is locked in (only the tutor can reopen it)
        this.sql.exec(`INSERT INTO live_resp(live_id, slide, data, updated) VALUES(?, ?, ?, ?)
          ON CONFLICT(live_id, slide) DO UPDATE SET data = excluded.data, updated = excluded.updated`, id, slide, s, now);
        this.sql.exec(`UPDATE live SET updated = ? WHERE id = ?`, now, id);
        if (data.submitted && !was.submitted && Array.isArray(msg.log) && msg.log.length) {
          const sid = `live${id}`;
          this.ctx.storage.transactionSync(() => {
            this.sql.exec(`INSERT OR IGNORE INTO sessions(id, user_id, exam, kind, source, title, started) VALUES(?, ?, ?, 'lesson', ?, ?, ?)`,
              sid, att.uid, row.exam || 'SSAT', `live:${row.lesson}`, `Live class: ${row.title}`, row.created);
            for (const a of msg.log.slice(0, 40)) {
              if (a.skipped) continue; // a deliberate blank is not evidence about a skill
              this.sql.exec(`INSERT OR IGNORE INTO answers(user_id, sid, ts, exam, section, category, topic, source, qref, correct, chosen, ms)
                VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, att.uid, sid, now, row.exam || 'SSAT', str(a.section, 40), str(a.category, 80), str(a.topic, 80),
                `live:${row.lesson}`, str(a.q, 40), a.correct ? 1 : 0, str(a.chosen, 4), a.ms == null ? null : int(a.ms, 0, 36e5));
            }
          });
        }
        this.liveSend(id, { t: 'resp', slide, data });
        return;
      }
      case 'clearResp': { // tutor: let her try a slide again
        if (!tutor) fail(403, 'Tutor only');
        this.sql.exec(`DELETE FROM live_resp WHERE live_id = ? AND slide = ?`, id, slide);
        const st = JSON.parse(row.state || '{}');
        if (st.reveal && st.reveal[slide]) { delete st.reveal[slide]; this.sql.exec(`UPDATE live SET state = ? WHERE id = ?`, JSON.stringify(st), id); this.liveSend(id, { t: 'state', state: st }); }
        this.liveSend(id, { t: 'resp', slide, data: null });
        return;
      }
      case 'ink': { // a finished pen stroke, on the 1280×800 stage
        const st = msg.stroke || {};
        const pts = Array.isArray(st.p) ? st.p.slice(0, 6000).map(v => Math.round(Number(v) || 0)) : [];
        if (pts.length < 2) return;
        const stroke = { c: str(st.c, 20), w: int(st.w, 1, 60), p: pts, e: st.e ? 1 : 0 };
        const cid = str(msg.cid, 30);
        const who = tutor ? 'T' : 'S';
        this.sql.exec(`INSERT INTO live_ink(live_id, slide, cid, who, stroke, ts) VALUES(?, ?, ?, ?, ?, ?)`, id, slide, cid, who, JSON.stringify(stroke), now);
        this.liveSend(id, { t: 'ink', slide, cid, who, stroke }, from);
        return;
      }
      case 'cursor': // where the other person's pointer is on the slide: relayed, not saved
        this.liveSend(id, { t: 'cursor', slide, who: tutor ? 'T' : 'S', x: msg.x == null ? null : int(msg.x, -50, 1400), y: msg.y == null ? null : int(msg.y, -50, 900) }, from);
        return;
      case 'inkLive': // the stroke being drawn right now: relayed, not saved
        this.liveSend(id, { t: 'inkLive', slide, who: tutor ? 'T' : 'S', cid: str(msg.cid, 30), stroke: msg.stroke }, from);
        return;
      case 'inkDel': { // undo one stroke, or clear mine / clear everything on a slide (only the tutor can clear the student's ink)
        const who = tutor ? 'T' : 'S';
        let rows;
        if (msg.cid) rows = this.q(`SELECT id, cid FROM live_ink WHERE live_id = ? AND slide = ? AND cid = ? AND (who = ? OR ?)`, id, slide, str(msg.cid, 30), who, tutor ? 1 : 0);
        else if (msg.all && tutor) rows = this.q(`SELECT id, cid FROM live_ink WHERE live_id = ? AND slide = ?`, id, slide);
        else rows = this.q(`SELECT id, cid FROM live_ink WHERE live_id = ? AND slide = ? AND who = ?`, id, slide, who);
        for (const r of rows) this.sql.exec(`DELETE FROM live_ink WHERE id = ?`, r.id);
        if (rows.length) this.liveSend(id, { t: 'inkDel', slide, cids: rows.map(r => r.cid) });
        return;
      }
      case 'presence': // student: which slide she is looking at, whether this tab is in front, which question of a set
        if (tutor) return;
        this.livePresence(id, { online: true, seen: now, slide: str(msg.slide, 40), focus: !!msg.focus, q: msg.q == null ? null : int(msg.q, 0, 99) });
        return;
      case 'end':
        if (!tutor) fail(403, 'Tutor only');
        this.liveEnd(id);
        return;
      default:
        fail(400, 'Unknown message');
    }
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== 'string' || message.length > 100000) return;
    let msg;
    try { msg = JSON.parse(message); } catch { return; }
    const att = ws.deserializeAttachment();
    if (!att) return;
    try {
      this.liveApply(att, msg, ws);
      if (msg.ack) ws.send(JSON.stringify({ t: 'ack', ack: msg.ack }));
    } catch (e) {
      ws.send(JSON.stringify({ t: 'err', ack: msg.ack, error: e instanceof HttpError ? e.message : 'Server error' }));
      if (!(e instanceof HttpError)) console.error(e);
    }
  }
  async webSocketClose(ws, code, reason) {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, reason); } catch {}
    this.liveGone(ws);
  }
  async webSocketError(ws) { this.liveGone(ws); }
  liveGone(ws) {
    const att = ws.deserializeAttachment();
    if (!att || att.role !== 'student') return;
    const left = this.ctx.getWebSockets(`L${att.live}:student`).filter(w => w !== ws && w.readyState === 1);
    if (!left.length) this.livePresence(att.live, { online: false, seen: Date.now() });
  }

  // The course summary at the top of the progress page (family link, tutor and student): the tutor's plan (test date,
  // class dates), the live classes held, homework counts, and score checkpoints (the first score report's scores and
  // percentiles, then diagnostics and official practice tests). No individual questions.
  course(stu) {
    let plan = {}, base = null;
    try { plan = stu.plan ? JSON.parse(stu.plan) : {}; } catch {}
    try { base = stu.baseline ? JSON.parse(stu.baseline) : null; } catch {}
    const held = this.q(`SELECT id, title, lesson, created, ended FROM live WHERE student_id = ? AND (ended IS NOT NULL OR EXISTS
      (SELECT 1 FROM answers a WHERE a.user_id = live.student_id AND a.sid = 'live' || live.id)) ORDER BY created`, stu.id)
      .reduce((days, c) => { // one entry per class day; a reopened class on the same day isn't a second class
        const day = etDate(c.created), t = String(c.title || '');
        const d = days.find(x => x.day === day);
        if (d) { if (t && !d.titles.includes(t)) d.titles.push(t); } else days.push({ day, titles: t ? [t] : [] });
        return days;
      }, []);
    const hw = this.q(`SELECT COUNT(*) n, SUM(done_at IS NOT NULL) done FROM homework WHERE student_id = ?`, stu.id)[0] || {};
    const checks = [];
    if (base && base.total) checks.push({ kind: 'report', title: base.test || 'Score report', date: base.date || '', total: { score: base.total.score, pct: base.total.pct },
      sections: (base.sections || []).map(x => ({ name: x.name, score: x.score, pct: x.pct, right: x.right, items: x.items })) });
    for (const r of this.q(`SELECT kind, title, finished, meta FROM sessions WHERE user_id = ? AND exam = ? AND kind IN ('diagnostic', 'official') AND finished IS NOT NULL ORDER BY finished`, stu.id, stu.exam)) {
      let m = {}; try { m = JSON.parse(r.meta || '{}'); } catch {}
      if (r.kind === 'diagnostic') checks.push({ kind: 'diagnostic', title: r.title || 'Diagnostic', ts: r.finished, right: m.right, total: m.total,
        sections: (m.sections || []).map(x => ({ name: x.name, right: x.right, total: x.total })) });
      else checks.push({ kind: 'official', title: m.test || r.title, ts: r.finished, section: m.section, right: m.right, total: m.total, scale: m.scale });
    }
    return { plan: { ...plan }, held, homework: { n: hw.n || 0, done: hw.done || 0 }, checks, today: etDate(Date.now()) };
  }

  stats(who, tz) {
    const uid = who.id;
    const shift = -tz * 60000; // tz = getTimezoneOffset(), minutes; local day = floor((ts + shift) / day); weeks start Monday
    const topics = this.q(`SELECT exam, section, category, topic, COUNT(*) n, SUM(correct) c, AVG(MIN(ms, 300000)) ms, MIN(ts) first, MAX(ts) last, MAX(source) src
      FROM answers WHERE user_id = ? GROUP BY exam, section, category, topic`, uid);
    const recent = this.q(`SELECT exam, section, category, topic, COUNT(*) n, SUM(correct) c FROM (
        SELECT exam, section, category, topic, correct, ROW_NUMBER() OVER (PARTITION BY exam, section, category, topic ORDER BY ts DESC, id DESC) rn
        FROM answers WHERE user_id = ?) WHERE rn <= 10 GROUP BY exam, section, category, topic`, uid);
    const early = this.q(`SELECT exam, section, category, topic, COUNT(*) n, SUM(correct) c FROM (
        SELECT exam, section, category, topic, correct, ROW_NUMBER() OVER (PARTITION BY exam, section, category, topic ORDER BY ts, id) rn
        FROM answers WHERE user_id = ?) WHERE rn <= 10 GROUP BY exam, section, category, topic`, uid);
    const key = r => `${r.exam}|${r.section}|${r.category}|${r.topic}`;
    const rmap = Object.fromEntries(recent.map(r => [key(r), r]));
    const emap = Object.fromEntries(early.map(r => [key(r), r]));
    for (const t of topics) {
      const r = rmap[key(t)], e = emap[key(t)];
      t.rn = r.n; t.rc = r.c; t.en = e.n; t.ec = e.c; t.ms = t.ms == null ? null : Math.round(t.ms);
    }
    const sections = this.q(`SELECT exam, section, COUNT(*) n, SUM(correct) c, AVG(MIN(ms, 300000)) ms FROM answers WHERE user_id = ? GROUP BY exam, section`, uid);
    const weekly = this.q(`SELECT exam, section, CAST((ts + ? - 345600000) / 604800000 AS INTEGER) wk, COUNT(*) n, SUM(correct) c
      FROM answers WHERE user_id = ? GROUP BY exam, section, wk ORDER BY wk`, shift, uid);
    const days = this.q(`SELECT CAST((ts + ?) / 86400000 AS INTEGER) d, COUNT(*) n, SUM(correct) c, SUM(MIN(COALESCE(ms, 60000), 300000)) ms
      FROM answers WHERE user_id = ? GROUP BY d ORDER BY d`, shift, uid);
    const sessions = this.q(`SELECT s.id, s.exam, s.kind, s.source, s.title, s.started, s.finished, s.meta,
        COUNT(a.id) n, COALESCE(SUM(a.correct), 0) c, MIN(a.ts) a0, MAX(a.ts) a1
      FROM sessions s LEFT JOIN answers a ON a.user_id = s.user_id AND a.sid = s.id
      WHERE s.user_id = ? GROUP BY s.id ORDER BY COALESCE(s.finished, MAX(a.ts), s.started) DESC LIMIT 80`, uid)
      .map(s => ({ ...s, meta: s.meta ? JSON.parse(s.meta) : null }));
    const misses = this.q(`SELECT a.exam, a.section, a.topic, a.source, a.qref, a.ts, s.title FROM answers a
      LEFT JOIN sessions s ON s.user_id = a.user_id AND s.id = a.sid
      WHERE a.user_id = ? AND a.correct = 0 ORDER BY a.ts DESC LIMIT 40`, uid);
    const writing = this.one(`SELECT COUNT(*) n FROM writing WHERE user_id = ?`, uid).n;
    return { student: this.pub(who), topics, sections, weekly, days, sessions, misses, writing, now: Date.now() };
  }
}
