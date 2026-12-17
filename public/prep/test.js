// Timed diagnostic runner shared by /ACT/diagnostic/, /SAT/diagnostic/ and /SSAT/diagnostic/.
// A question with spr: ['7/2', ...] is an SAT type-in question (checked by /prep/spr.js) instead of multiple choice.
// Questions come from window.TEST (see questions.js beside each page): sections -> questions, each tagged with a
// reporting category (cat) and a skill (topic). Answers are hidden until the end, like the real test.
// Every answered question is saved to the signed-in student's account through Study.answer, with the time spent on it.
(() => {
const T = window.TEST;
const $ = id => document.getElementById(id);
const esc = s => window.Study ? Study.esc(s) : String(s);
const KEY = 'diag.' + T.id;
const app = $('app');
const LET = (exam, n, k) => exam === 'ACT' ? (n % 2 ? 'ABCDE' : 'FGHJK').slice(0, k).split('') : 'ABCDE'.slice(0, k).split('');
const isRight = (q, a) => a != null && (q.spr ? SPR.check(a, q.spr) : a === q.a);
const shown = (q, a, L) => (a == null ? '' : q.spr ? String(a) : L[a]);
let S = load() || fresh();
let tick = null, shownAt = 0;

function fresh() { return { phase: 'intro', sec: 0, q: 0, ans: {}, flag: {}, ms: {}, used: {}, done: {}, sid: null, started: 0 }; }
function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
const sec = () => T.sections[S.sec];
const qid = (si, qi) => `${si}.${qi}`;
const num = (si, qi) => T.sections.slice(0, si).reduce((a, s) => a + s.qs.length, 0) + qi + 1;
const fmt = t => `${Math.floor(Math.abs(t) / 60)}:${String(Math.floor(Math.abs(t) % 60)).padStart(2, '0')}`;

// rough ACT scale estimate from percent correct; good to about ±2, never shown as official
function actEst(p) {
  const pts = [[0, 1], [.1, 9], [.2, 12], [.3, 15], [.4, 17], [.5, 19], [.6, 21], [.7, 24], [.8, 27], [.9, 31], [.95, 33], [1, 36]];
  for (let i = 1; i < pts.length; i++) if (p <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return Math.round(y0 + (y1 - y0) * (p - x0) / (x1 - x0)); }
  return 36;
}

// rough SAT section estimate (200–800) from percent correct; the real test is adaptive, so this is only a ballpark
function satEst(p) {
  const pts = [[0, 200], [.2, 330], [.4, 450], [.6, 560], [.8, 680], [.9, 740], [1, 800]];
  for (let i = 1; i < pts.length; i++) if (p <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return Math.round((y0 + (y1 - y0) * (p - x0) / (x1 - x0)) / 10) * 10; }
  return 800;
}

function render() {
  stopClock();
  if (S.phase === 'intro') return intro();
  if (S.phase === 'secintro') return secIntro();
  if (S.phase === 'run') return run();
  if (S.phase === 'results') return results();
}

function intro() {
  const total = T.sections.reduce((a, s) => a + s.qs.length, 0), mins = T.sections.reduce((a, s) => a + s.minutes, 0);
  const u = window.Study && Study.user;
  app.innerHTML = `<div class="dg-intro stack">
    <div class="grid3">${T.sections.map((s, i) => `<div class="panel"><span class="small mut">Section ${i + 1}</span><h3 style="font-size:22px;margin:2px 0 4px">${esc(s.name)}</h3><p style="margin:0"><b>${s.qs.length}</b> questions · <b>${s.minutes}</b> min</p><p class="small mut" style="margin:6px 0 0">${esc(s.note || '')}</p></div>`).join('')}</div>
    <div class="card stack" style="gap:12px"><h2 style="margin:0">How it works</h2>
      <ul style="margin:0;padding-left:20px">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul>
      <p style="margin:0"><b>${total} questions, about ${mins} minutes.</b> You can take a break between sections; the clock only runs inside a section.</p>
      <div class="signbox">${u ? (u.role === 'student' ? `<span class="ok">Signed in as ${esc(u.name)}. Your results will be saved to your progress page.</span>` : `<span class="mut">Signed in as the tutor: results show here but aren't saved to a student.</span>`) : `<span class="mut">You're not signed in, so results stay on this device only.</span> <button class="btn" type="button" id="si">Sign in first</button>`}</div>
      <div><button class="btn pri" type="button" id="begin">${S.started ? 'Continue the diagnostic' : 'Start the diagnostic'}</button>${S.started ? ' <button class="btn" type="button" id="restart">Start over</button>' : ''}</div></div></div>`;
}
function secIntro() {
  const s = sec();
  app.innerHTML = `<div class="card stack" style="max-width:640px;margin:0 auto"><span class="small mut">Section ${S.sec + 1} of ${T.sections.length}</span><h2 style="margin:0">${esc(s.name)}</h2>
    <p style="margin:0"><b>${s.qs.length}</b> questions in <b>${s.minutes}</b> minutes${s.pace ? ` (${esc(s.pace)})` : ''}.</p><p class="mut" style="margin:0">${esc(s.note || '')}</p>
    <div><button class="btn pri" type="button" id="goSec">Start the clock</button></div></div>`;
}

function run() {
  const s = sec(), qi = S.q, q = s.qs[qi], id = qid(S.sec, qi), n = num(S.sec, qi);
  const L = q.spr ? [] : LET(T.exam, n, q.ch.length), got = S.ans[id];
  const left = s.minutes * 60 - (S.used[S.sec] || 0) / 1000;
  const pal = s.qs.map((x, i) => { const k = qid(S.sec, i); return `<button type="button" class="pq${S.ans[k] != null ? ' a' : ''}${S.flag[k] ? ' f' : ''}${i === qi ? ' cur' : ''}" data-go="${i}" aria-label="Question ${num(S.sec, i)}${S.ans[k] != null ? ', answered' : ''}${S.flag[k] ? ', flagged' : ''}">${num(S.sec, i)}</button>`; }).join('');
  const passage = q.p ? s.passages[q.p] : '';
  app.innerHTML = `<div class="dg-bar"><div><b>${esc(s.name)}</b> <span class="mut small">· ${s.qs.filter((x, i) => S.ans[qid(S.sec, i)] != null).length}/${s.qs.length} answered</span></div>
      <div class="dg-clock${left < 0 ? ' over' : ''}" id="clock" aria-live="off">${left < 0 ? '+' : ''}${fmt(left)}</div>
      <button class="btn" type="button" id="finishSec">Finish section</button></div>
    <div class="dg-pal">${pal}</div>
    <div class="dg-work${passage ? ' two' : ''}">${passage ? `<div class="dg-pass" id="pass">${passage}</div>` : ''}
      <div class="dg-q"><div class="small mut">Question ${n}</div>${q.ctx ? `<div class="dg-ctx">${q.ctx}</div>` : ''}<p class="dg-stem">${q.stem}</p>
        ${q.spr ? `<div class="dg-spr"><label for="sprIn">Your answer</label><input id="sprIn" autocomplete="off" spellcheck="false" maxlength="7" value="${got == null ? '' : esc(got)}"><small id="sprMsg" class="mut">A number, decimal or fraction like 7/2. Up to 5 characters, 6 if negative.</small></div>`
          : `<div class="dg-ch">${q.ch.map((c, i) => `<button type="button" class="ch${got === i ? ' on' : ''}" data-c="${i}" aria-pressed="${got === i}"><span class="l">${L[i]}</span><span>${c}</span></button>`).join('')}</div>`}
        <div class="dg-nav"><button class="btn" type="button" id="prev"${qi === 0 ? ' disabled' : ''}>← Previous</button>
          <button class="btn${S.flag[id] ? ' flagged' : ''}" type="button" id="flag" aria-pressed="${!!S.flag[id]}">${S.flag[id] ? '⚑ Flagged' : '⚐ Flag for review'}</button>
          ${qi === s.qs.length - 1 ? '<button class="btn pri" type="button" id="finishSec2">Finish section</button>' : '<button class="btn pri" type="button" id="next">Next →</button>'}</div></div></div>`;
  if (passage && q.u) { const el = document.querySelector(`#pass [data-u="${q.u}"]`); if (el) { el.classList.add('on'); el.scrollIntoView({ block: 'nearest' }); } }
  const inp = $('sprIn');
  if (inp) inp.addEventListener('input', () => { // a type-in answer saves as she types, like the real answer box
    const p = SPR.parse(inp.value), m = $('sprMsg');
    m.textContent = p.err || (p.v != null ? 'Saved.' : 'A number, decimal or fraction like 7/2. Up to 5 characters, 6 if negative.');
    m.className = p.err ? 'err' : 'mut';
    if (p.v != null) S.ans[id] = p.s; else delete S.ans[id];
    save();
    const b = document.querySelector(`.pq[data-go="${qi}"]`); if (b) b.classList.toggle('a', S.ans[id] != null);
  });
  shownAt = performance.now();
  startClock();
}
function account() { // add time on the current question
  if (S.phase !== 'run' || !shownAt) return;
  const d = performance.now() - shownAt;
  shownAt = performance.now();
  const id = qid(S.sec, S.q);
  S.ms[id] = (S.ms[id] || 0) + d;
  S.used[S.sec] = (S.used[S.sec] || 0) + d;
  save();
}
function startClock() {
  tick = setInterval(() => {
    account();
    const left = sec().minutes * 60 - S.used[S.sec] / 1000;
    const c = $('clock'); if (!c) return;
    c.textContent = (left < 0 ? '+' : '') + fmt(left);
    c.classList.toggle('over', left < 0);
    c.classList.toggle('low', left >= 0 && left < 120);
  }, 1000);
}
function stopClock() { if (tick) { clearInterval(tick); tick = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) account(); else shownAt = performance.now(); });

function finishSection() {
  account();
  const s = sec(), si = S.sec;
  S.done[si] = true;
  // save this section's answers to the student's account
  if (window.Study) {
    useSid();
    s.qs.forEach((q, i) => {
      const id = qid(si, i);
      if (S.ans[id] == null) return; // blank = pacing, not evidence about the skill
      Study.answer({ section: s.name, category: q.cat, topic: q.topic, q: id, chosen: shown(q, S.ans[id], q.spr ? [] : LET(T.exam, num(si, i), q.ch.length)), correct: isRight(q, S.ans[id]), ms: Math.round(S.ms[id] || 0) });
    });
  }
  if (si < T.sections.length - 1) { S.sec++; S.q = 0; S.phase = 'secintro'; }
  else { S.phase = 'results'; finishAll(); }
  save(); render(); window.scrollTo(0, 0);
}
// Keep one session id across sections (and page reloads) so the whole diagnostic shows as one test.
function useSid() {
  const cur = Study.session({ kind: 'diagnostic', title: T.title, exam: T.exam }); // returns the live session object
  if (!S.sid) S.sid = cur.sid; else cur.sid = S.sid;
}
function score() {
  return T.sections.map((s, si) => {
    let right = 0, wrong = 0, omitted = 0;
    s.qs.forEach((q, i) => { const a = S.ans[qid(si, i)]; if (a == null) omitted++; else if (isRight(q, a)) right++; else wrong++; });
    const total = s.qs.length, used = Math.round((S.used[si] || 0) / 1000);
    const out = { name: s.name, right, wrong, omitted, total, used, allowed: s.minutes * 60 };
    if (T.exam === 'ACT') out.est = actEst(right / total);
    else if (T.exam === 'SAT') out.est = satEst(right / total);
    else out.raw = right - wrong / 4;
    return out;
  });
}
async function finishAll() {
  const sc = score();
  const meta = { sections: sc };
  if (T.exam === 'ACT') { const core = sc.filter(x => x.est); meta.composite = Math.round(core.reduce((a, x) => a + x.est, 0) / core.length); }
  else if (T.exam === 'SAT') meta.composite = sc.reduce((a, x) => a + x.est, 0), meta.right = sc.reduce((a, x) => a + x.right, 0), meta.total = sc.reduce((a, x) => a + x.total, 0);
  else meta.right = sc.reduce((a, x) => a + x.right, 0), meta.total = sc.reduce((a, x) => a + x.total, 0);
  S.meta = meta; save();
  if (window.Study && S.sid) { useSid(); try { await Study.finish(meta, { kind: 'diagnostic', title: T.title }); } catch {} }
}

function results() {
  const sc = S.meta ? S.meta.sections : score();
  const rows = [];
  const cats = {};
  T.sections.forEach((s, si) => s.qs.forEach((q, i) => {
    const k = `${s.name}|${q.cat}|${q.topic}`, a = S.ans[qid(si, i)];
    const c = cats[k] ||= { sec: s.name, cat: q.cat, topic: q.topic, n: 0, c: 0, blank: 0 };
    c.n++; if (isRight(q, a)) c.c++; if (a == null) c.blank++;
  }));
  const list = Object.values(cats);
  const verdict = c => { const p = c.c / c.n; return c.n < 2 ? '' : p >= .8 ? '<span class="st good">Strong</span>' : p >= .5 ? '<span class="st warn">Building</span>' : '<span class="st crit">Needs work</span>'; };
  const focus = list.filter(c => c.n >= 2 && c.c / c.n < .67).sort((a, b) => a.c / a.n - b.c / b.n).slice(0, 4);
  app.innerHTML = `<div class="stack">
    <section class="card"><h2>Your results</h2>
      <div class="grid3">${sc.map(x => `<div class="panel"><span class="small mut">${esc(x.name)}</span><div style="font-size:34px;font-weight:800;line-height:1.1">${x.right}/${x.total}</div>
        <div class="small">${T.exam === 'ACT' ? `Rough estimate <b>~${x.est}</b> on the 1–36 scale` : T.exam === 'SAT' ? `Rough estimate <b>~${x.est}</b> on the 200–800 scale` : `Raw score <b>${x.raw}</b> (¼ off per wrong)`}</div>
        <div class="small mut">${x.omitted ? x.omitted + ' left blank · ' : ''}${fmt(x.used)} of ${fmt(x.allowed)}${x.used > x.allowed ? ' <span class="err">over time</span>' : ''}</div></div>`).join('')}</div>
      ${T.exam === 'ACT' && S.meta && S.meta.composite ? `<p style="margin:14px 0 0">Rough composite estimate: <b>~${S.meta.composite}</b>. This is a short diagnostic, so treat the scale scores as ±2. The skill breakdown below matters more than the score.</p>` : T.exam === 'SAT' ? `<p style="margin:14px 0 0">Rough total: <b>~${sc.reduce((a, x) => a + x.est, 0)}</b> out of 1600. The real SAT adapts its second module to how you did on the first, so treat this as a ballpark, give or take about 80 points. The skill breakdown below matters more than the score.</p>` : `<p style="margin:14px 0 0" class="mut">This is a short diagnostic. The skill breakdown below matters more than any score.</p>`}
    </section>
    ${focus.length ? `<section class="card"><h2>Start here</h2><div class="grid2">${focus.map(c => `<div class="panel"><span class="small mut">${esc(c.sec)} · ${esc(c.cat)}</span><b style="display:block;font-size:19px">${esc(c.topic)}</b><span>${c.c} of ${c.n} right</span></div>`).join('')}</div></section>` : ''}
    <section class="card"><h2>Every skill</h2><div style="overflow-x:auto"><table class="t"><thead><tr><th>Section</th><th>Skill</th><th class="n">Right</th><th>Verdict</th></tr></thead><tbody>
      ${list.map(c => `<tr><td>${esc(c.sec)}<div class="small mut">${esc(c.cat)}</div></td><td><b>${esc(c.topic)}</b></td><td class="n">${c.c}/${c.n}${c.blank ? `<div class="small mut">${c.blank} blank</div>` : ''}</td><td>${verdict(c)}</td></tr>`).join('')}
    </tbody></table></div></section>
    <section class="card"><h2>Review every question</h2>${T.sections.map((s, si) => `<details class="rv-sec"${si === 0 ? ' open' : ''}><summary><b>${esc(s.name)}</b> · ${sc[si].right}/${sc[si].total}</summary>${s.qs.map((q, i) => {
        const a = S.ans[qid(si, i)], n = num(si, i), L = q.spr ? [] : LET(T.exam, n, q.ch.length), ok = isRight(q, a);
        return `<details class="rv ${ok ? 'y' : 'n'}"><summary><i>${ok ? '✓' : a == null ? '–' : '✗'}</i> <span><b>${n}.</b> ${esc(q.topic)}</span></summary>
          ${q.p ? `<div class="dg-pass small" style="max-height:260px">${s.passages[q.p]}</div>` : ''}${q.ctx ? `<div class="dg-ctx">${q.ctx}</div>` : ''}<p class="dg-stem">${q.stem}</p>
          ${q.spr ? `<p class="dg-stem">Your answer: <b>${a == null ? 'blank' : esc(a)}</b> · Correct: <b>${q.spr.map(SPR.show).join(' or ')}</b></p>` : `<ol class="rv-ch">${q.ch.map((c, j) => `<li class="${j === q.a ? 'k' : j === a ? 'x' : ''}"><b>${L[j]}</b> ${c}${j === q.a ? ' <span class="ok">← answer</span>' : j === a ? ' <span class="err">← you</span>' : ''}</li>`).join('')}</ol>`}
          <p class="why">${q.why.replace(/\{(\d)\}/g, (m, k) => L[+k])}</p></details>`;
      }).join('')}</details>`).join('')}</section>
    <div style="display:flex;flex-wrap:wrap;gap:10px">${window.Study && Study.user && Study.user.role === 'student' ? '<a class="btn pri" href="/progress/">See my progress</a>' : ''}<a class="btn" href="/${T.exam}/">${T.exam} drills</a><button class="btn" type="button" id="restart">Take it again</button></div></div>`;
  for (const u of app.querySelectorAll('[data-u]')) u.classList.add('on');
}

app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'si') return Study.openLogin({ then: render });
  if (b.id === 'begin') { if (!S.started) S.started = Date.now(); S.phase = S.done[S.sec] ? 'results' : (S.used[S.sec] ? 'run' : 'secintro'); save(); return render(); }
  if (b.id === 'restart') { if (S.phase !== 'results' && !confirm('Erase your answers and start over?')) return; localStorage.removeItem(KEY); S = fresh(); return render(); }
  if (b.id === 'goSec') { S.phase = 'run'; save(); return render(); }
  if (S.phase !== 'run') return;
  if (b.dataset.c != null) { account(); const id = qid(S.sec, S.q); S.ans[id] = S.ans[id] === +b.dataset.c ? null : +b.dataset.c; if (S.ans[id] == null) delete S.ans[id]; save(); return render(); }
  if (b.dataset.go != null) { account(); S.q = +b.dataset.go; save(); return render(); }
  if (b.id === 'next') { account(); S.q++; save(); return render(); }
  if (b.id === 'prev') { account(); S.q--; save(); return render(); }
  if (b.id === 'flag') { const id = qid(S.sec, S.q); S.flag[id] = !S.flag[id]; save(); account(); return render(); }
  if (b.id === 'finishSec' || b.id === 'finishSec2') {
    const s = sec(), blanks = s.qs.filter((x, i) => S.ans[qid(S.sec, i)] == null).length, fl = s.qs.filter((x, i) => S.flag[qid(S.sec, i)]).length;
    const msg = [blanks ? `${blanks} unanswered` : '', fl ? `${fl} flagged` : ''].filter(Boolean).join(', ');
    if (!confirm(`Finish ${s.name}?${msg ? ' You have ' + msg + '.' : ''} You can't come back to this section.`)) return;
    return finishSection();
  }
});
document.addEventListener('keydown', e => {
  if (S.phase !== 'run' || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
  const q = sec().qs[S.q], L = q.spr ? [] : LET(T.exam, num(S.sec, S.q), q.ch.length), i = L.indexOf(e.key.toUpperCase());
  if (i >= 0) { account(); S.ans[qid(S.sec, S.q)] = i; save(); render(); }
  else if (e.key === 'ArrowRight' && S.q < sec().qs.length - 1) { account(); S.q++; save(); render(); }
  else if (e.key === 'ArrowLeft' && S.q > 0) { account(); S.q--; save(); render(); }
});
if (window.Study) Study.onUser(() => { if (S.phase === 'intro') render(); });
render();
})();
