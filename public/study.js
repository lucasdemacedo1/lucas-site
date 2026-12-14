// Student accounts + progress tracking, shared by every ACT and SSAT page (act-nav.js loads it).
// Pages report answers with Study.answer({...}); this file batches them to /api/answers for the signed-in student.
// Nothing is sent while signed out or signed in as the tutor (so demoing a drill in class doesn't pollute anyone's stats).
(() => {
  if (window.Study) return;
  const TK = 'study.token', UK = 'study.user', QK = 'study.queue';
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} }
  };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
  let token = ls.get(TK);
  let user = null;
  try { user = JSON.parse(ls.get(UK) || 'null'); } catch {}
  const subs = [];

  async function api(path, { method = 'GET', body, keepalive } = {}) {
    let r;
    try {
      r = await fetch('/api' + path, {
        method, keepalive,
        headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch { throw Object.assign(new Error('No connection. Check the internet and try again.'), { status: 0 }); }
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && token && path !== '/login' && path !== '/me/password') setAuth(null, null);
    if (!r.ok) throw Object.assign(new Error(d.error || `Something went wrong (${r.status})`), { status: r.status });
    return d;
  }
  function setAuth(t, u) {
    token = t; user = u;
    t ? ls.set(TK, t) : ls.del(TK);
    u ? ls.set(UK, JSON.stringify(u)) : ls.del(UK);
    subs.forEach(f => { try { f(user); } catch (e) { console.error(e); } });
    todo = null; todoAsked = false;
    chip();
  }
  async function login(username, password) {
    const d = await api('/login', { method: 'POST', body: { username, password } });
    setAuth(d.token, d.user);
    adoptPending();
    return d.user;
  }
  async function setup(code, username, password, name) {
    const d = await api('/setup', { method: 'POST', body: { code, username, password, name } });
    setAuth(d.token, d.user);
    return d.user;
  }
  async function logout() {
    await flush().catch(() => {});
    try { await api('/logout', { method: 'POST' }); } catch {}
    ls.del(QK);
    setAuth(null, null);
  }
  const ready = token
    ? api('/me').then(d => { setAuth(token, d.user); flush(); return d.user; }).catch(e => (e.status === 401 ? null : user))
    : Promise.resolve(null);

  // ---------- which page is this ----------
  const PAGES = [
    ['/act_eng/', 'ACT', 'English'], ['/act_math/', 'ACT', 'Math'], ['/act_read/', 'ACT', 'Reading'], ['/act_speed/', 'ACT', 'Reading'],
    ['/ssat_quant/', 'SSAT', 'Quantitative'], ['/ssat_verbal/', 'SSAT', 'Verbal'], ['/ssat_read/', 'SSAT', 'Reading'],
    ['/sat_rw/', 'SAT', 'Reading and Writing'], ['/sat_math/', 'SAT', 'Math']
  ];
  const path = location.pathname.toLowerCase();
  const hit = PAGES.find(p => path.startsWith(p[0]));
  const examGuess = path.startsWith('/ssat') ? 'SSAT' : path.startsWith('/sat') ? 'SAT' : 'ACT';
  const level = path.includes('/advanced') ? 'Advanced' : 'Level 1';
  const page = Object.assign({
    exam: hit ? hit[1] : examGuess,
    section: hit ? hit[2] : '',
    kind: path.startsWith('/act_speed') ? 'speed' : 'drill',
    title: hit ? (path.startsWith('/act_speed') ? 'Speed reading' : `${hit[2]} · ${level}`) : document.title
  }, window.STUDY_PAGE || {});
  // Drill tabs are named for teaching; a few read better as topics on the progress page.
  const TOPIC = {
    'Warm-up': 'Concision & tone', 'NOT acceptable': '"NOT acceptable" questions', 'Timed passage': 'Timed practice',
    'Timed set': 'Timed practice', 'Timed science + data': 'Timed practice', 'Hard grammar': 'Grammar & agreement',
    'Hard rhetoric': 'Rhetorical choices', 'Stats & numbers': 'Statistics & numbers'
  };

  // ---------- sessions and answers ----------
  let sess = null, viewAt = Date.now(), pending = [];
  function session(o = {}) {
    sess = { sid: rid(), exam: o.exam || page.exam, kind: o.kind || page.kind, source: o.source || location.pathname, title: o.title || page.title, started: Date.now() };
    viewAt = Date.now();
    return sess;
  }
  function view() { viewAt = Date.now(); }
  const tracking = () => user && user.role === 'student';
  function readQ() { try { return JSON.parse(ls.get(QK) || '[]'); } catch { return []; } }
  function answer(a) {
    if (!sess) session();
    const ms = a.ms != null ? a.ms : Date.now() - viewAt;
    const item = {
      section: a.section || page.section, category: a.category || '', topic: TOPIC[a.topic] || a.topic || '',
      q: String(a.q), correct: !!a.correct, chosen: a.chosen == null ? '' : String(a.chosen), ms: Math.max(0, Math.min(ms, 36e5)), ts: Date.now(),
      ...(a.tab ? { tab: a.tab, of: a.of, got: a.got, right: a.right } : {}) // how far through the drill tab (moves homework)
    };
    const entry = { s: { ...sess }, i: item };
    if (!tracking()) { pending.push(entry); if (pending.length > 300) pending.shift(); return; }
    const q = readQ(); q.push(entry); ls.set(QK, JSON.stringify(q.slice(-1500)));
    schedule();
  }
  function adoptPending() { // answers given on this page before signing in count for the student who signs in
    if (!tracking() || !pending.length) return;
    const q = readQ(); q.push(...pending); pending = [];
    ls.set(QK, JSON.stringify(q.slice(-1500)));
    flush();
  }
  let timer = 0, busy = null, state = 'idle';
  function schedule() { clearTimeout(timer); timer = setTimeout(flush, 1200); setState('saving'); }
  async function flush(keepalive) {
    if (!tracking()) return;
    if (busy) return busy;
    // nothing queued: return before setting busy (an early return inside the block below would leave busy set forever,
    // and every later save would wait for it, so answers only went out on the next page load)
    if (!readQ().length) { setState('idle'); return; }
    busy = (async () => {
      const q = readQ();
      const groups = new Map();
      for (const e of q) { const k = e.s.sid; if (!groups.has(k)) groups.set(k, { session: e.s, items: [] }); groups.get(k).items.push(e.i); }
      let sent = 0;
      try {
        for (const g of groups.values()) {
          for (let i = 0; i < g.items.length; i += 250) {
            await api('/answers', { method: 'POST', body: { session: g.session, items: g.items.slice(i, i + 250) }, keepalive });
            sent += g.items.slice(i, i + 250).length;
          }
        }
        setState('saved');
      } catch (e) {
        setState(e.status === 0 ? 'offline' : 'error');
      } finally {
        // drop exactly what was sent (they were sent in queue order, group by group)
        const sentIds = new Set();
        let n = sent;
        for (const g of groups.values()) for (const it of g.items) if (n-- > 0) sentIds.add(g.session.sid + '|' + it.q + '|' + it.ts);
        const left = readQ().filter(e => !sentIds.has(e.s.sid + '|' + e.i.q + '|' + e.i.ts));
        left.length ? ls.set(QK, JSON.stringify(left)) : ls.del(QK);
        busy = null;
      }
    })();
    return busy;
  }
  async function finish(meta = {}, o = {}) {
    const s = o.session || sess || session(o);
    if (!tracking()) return false;
    await flush();
    await api('/sessions/finish', { method: 'POST', body: { sid: s.sid, exam: s.exam, kind: o.kind || s.kind, source: s.source, title: o.title || s.title, meta } });
    return true;
  }
  addEventListener('pagehide', () => { if (readQ().length) flush(true); });
  addEventListener('online', () => flush());

  // ---------- account chip + sign-in dialog ----------
  const css = `
.st-chip{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.st-chip a,.st-chip button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line,#d6dbf0);background:transparent;color:inherit;font:600 15px/1.3 Figtree,system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap}
.st-chip .st-n{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:var(--blue,#2340ff);color:#fff;font-size:13px;font-weight:700}
.st-chip .st-in{background:var(--blue,#2340ff);border-color:var(--blue,#2340ff);color:#fff}
.st-chip a:hover,.st-chip button:hover{border-color:var(--blue,#2340ff)}
.st-chip .st-in:hover{filter:brightness(1.1)}
.st-chip :focus-visible{outline:3px solid var(--blue,#2340ff);outline-offset:2px}
.st-dot{width:8px;height:8px;border-radius:50%;background:#0aac23;flex:none}
.st-dot.saving{background:#fbb315}.st-dot.offline,.st-dot.error{background:#dc3c3d}
.st-float{position:fixed;top:10px;right:10px;z-index:50;background:var(--bg,#fff);color:var(--ink,#121420);border-radius:999px;box-shadow:0 2px 12px rgba(0,0,0,.15)}
dialog.st-dlg{border:0;border-radius:18px;padding:0;width:min(420px,calc(100vw - 32px));background:var(--bg,#fff);color:var(--ink,#121420);box-shadow:0 20px 60px rgba(0,0,0,.3);font:16px/1.5 Figtree,system-ui,sans-serif}
dialog.st-dlg::backdrop{background:rgba(10,14,30,.45)}
.st-dlg form{padding:26px 26px 22px;display:grid;gap:14px}
.st-dlg h2{margin:0;font-size:24px;line-height:1.15;font-weight:800}
.st-dlg p{margin:0;color:var(--mut,#555c75);font-size:15px}
.st-dlg label{display:grid;gap:5px;font-weight:600;font-size:15px}
.st-dlg input{font:inherit;color:inherit;background:transparent;padding:11px 13px;border-radius:10px;border:1.5px solid var(--line,#d6dbf0);min-height:46px}
.st-dlg input:focus{outline:3px solid var(--blue,#2340ff);outline-offset:1px;border-color:var(--blue,#2340ff)}
.st-dlg .st-err{color:var(--red,#d4261f);font-weight:600;min-height:1.4em}
.st-dlg .st-row{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}
.st-dlg button{font:600 16px Figtree,system-ui,sans-serif;min-height:46px;padding:10px 18px;border-radius:999px;border:1.5px solid var(--line,#d6dbf0);background:transparent;color:inherit;cursor:pointer}
.st-dlg button.pri{background:var(--blue,#2340ff);border-color:var(--blue,#2340ff);color:#fff}
.st-dlg button:disabled{opacity:.6;cursor:wait}`;
  const style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function setState(s) { state = s; const d = document.querySelector('.st-dot'); if (d) { d.className = 'st-dot ' + s; d.title = LABEL[s] || ''; } }
  const LABEL = { idle: 'Progress is saving to your account', saved: 'Progress saved', saving: 'Saving…', offline: 'Offline: answers will save when you reconnect', error: 'Could not save yet; will retry' };
  var todo = null, todoAsked = false; // her open homework, shown as a count on the chip (var: setAuth can run first)
  function chip() {
    let el = document.getElementById('studyChip');
    if (!el) {
      if (!document.body || window.STUDY_NO_FLOAT) return;
      el = document.createElement('div'); el.id = 'studyChip'; el.className = 'st-float'; document.body.appendChild(el);
    }
    el.classList.add('st-chip');
    if (!user) {
      el.innerHTML = `<button type="button" class="st-in" data-st="login">Sign in<span class="st-sub"> to save progress</span></button>`;
    } else if (user.role === 'tutor') {
      el.innerHTML = `<a href="/tutor/">Tutor dashboard</a><button type="button" data-st="logout" title="Signed in as ${esc(user.username)}">Sign out</button>`;
    } else {
      el.innerHTML = `<a href="/me/"><span class="st-dot ${state}" title="${esc(LABEL[state])}"></span>My work${todo ? ` <span class="st-n" title="${todo} to do">${todo}</span>` : ''}</a><button type="button" data-st="logout">Sign out</button>`;
      if (todo == null && !todoAsked) { todoAsked = true; api('/homework').then(d => { todo = d.homework.filter(h => !h.done_at).length; chip(); }).catch(() => {}); }
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-st]');
    if (!b) return;
    if (b.dataset.st === 'login') openLogin();
    if (b.dataset.st === 'logout') logout();
  });
  let dlg;
  function openLogin(opts = {}) {
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'st-dlg';
      dlg.innerHTML = `<form method="dialog" novalidate><h2>Sign in</h2><p>Use the username and password your tutor gave you. Every answer you give will count toward your progress page.</p>
        <label>Username<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label>Password<input name="p" type="password" autocomplete="current-password" required></label>
        <div class="st-err" role="alert"></div>
        <div class="st-row"><button type="button" value="cancel" data-x>Cancel</button><button class="pri" type="submit">Sign in</button></div></form>`;
      document.body.appendChild(dlg);
      dlg.querySelector('[data-x]').onclick = () => dlg.close();
      dlg.querySelector('form').addEventListener('submit', async e => {
        e.preventDefault();
        const f = e.target, err = f.querySelector('.st-err'), btn = f.querySelector('.pri');
        err.textContent = '';
        btn.disabled = true;
        try {
          await login(f.u.value.trim(), f.p.value);
          f.p.value = '';
          dlg.close();
          if (dlg._then) dlg._then(user);
        } catch (x) { err.textContent = x.message; }
        btn.disabled = false;
      });
    }
    dlg._then = opts.then;
    dlg.querySelector('.st-err').textContent = '';
    dlg.showModal();
    dlg.querySelector('input[name=u]').focus();
  }
  if (document.body) chip(); else document.addEventListener('DOMContentLoaded', chip);

  window.Study = {
    api, login, logout, setup, ready, openLogin, esc, page, chip, flush, finish, answer, view, session,
    get user() { return user; },
    onUser(f) { subs.push(f); }
  };
})();
