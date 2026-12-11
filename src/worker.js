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
const EXAMS = ['ACT', 'SSAT'];
const exam = v => (EXAMS.includes(String(v).toUpperCase()) ? String(v).toUpperCase() : 'ACT');
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new HttpError(status, msg); };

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
    if (!this.q(`PRAGMA table_info(users)`).some(c => c.name === 'show_keys')) this.sql.exec(`ALTER TABLE users ADD COLUMN show_keys INTEGER DEFAULT 0`);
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
      return json({ ok: true, saved: items.length });
    }

    if (p === '/api/sessions/finish' && M === 'POST') {
      const me = await this.auth(req);
      const sid = str(body.sid, 64);
      const now = Date.now();
      this.sql.exec(`INSERT OR IGNORE INTO sessions(id, user_id, exam, kind, source, title, started) VALUES(?, ?, ?, ?, ?, ?, ?)`,
        sid, me.id, exam(body.exam), str(body.kind, 20) || 'drill', str(body.source), str(body.title), now);
      this.sql.exec(`UPDATE sessions SET finished = ?, meta = ? WHERE id = ? AND user_id = ?`, now, JSON.stringify(body.meta || {}).slice(0, 20000), sid, me.id);
      return json({ ok: true });
    }

    // ---------- analytics ----------
    if (p === '/api/stats' && M === 'GET') {
      const { who } = await this.subject(req, url);
      return json(this.stats(who, int(url.searchParams.get('tz') || 0, -900, 900)));
    }

    // ---------- tutor: students ----------
    if (p === '/api/students' && M === 'GET') {
      await this.auth(req, 'tutor');
      const rows = this.q(`SELECT u.id, u.username, u.name, u.exam, u.created, u.last_seen, u.notes, u.show_keys,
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
        return json({ ok: true });
      }
      if (!m[2] && M === 'DELETE') {
        if (url.searchParams.get('confirm') !== u.username) fail(400, 'Confirm with the username');
        this.ctx.storage.transactionSync(() => {
          for (const t of ['answers', 'sessions', 'writing', 'tokens']) this.sql.exec(`DELETE FROM ${t} WHERE user_id = ?`, u.id);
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
      return json({ ok: true });
    }
    if (p === '/api/writing' && M === 'GET') {
      const { who } = await this.subject(req, url);
      return json({ writing: this.q(`SELECT id, ts, exam, prompt, body, ms, feedback FROM writing WHERE user_id = ? ORDER BY ts DESC LIMIT 50`, who.id) });
    }

    fail(404, 'Not found');
  }

  stats(who, tz) {
    const uid = who.id;
    const shift = -tz * 60000; // tz = getTimezoneOffset(), minutes; local day = floor((ts + shift) / day); weeks start Monday
    const topics = this.q(`SELECT exam, section, category, topic, COUNT(*) n, SUM(correct) c, AVG(ms) ms, MIN(ts) first, MAX(ts) last, MAX(source) src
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
    const sections = this.q(`SELECT exam, section, COUNT(*) n, SUM(correct) c, AVG(ms) ms FROM answers WHERE user_id = ? GROUP BY exam, section`, uid);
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
