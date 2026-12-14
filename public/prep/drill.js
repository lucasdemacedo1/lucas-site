// Drill engine for the SAT drill pages (same behaviour as the ACT and SSAT drill pages, which carry their own copy).
// The page sets window.DRILL = { id, letters, timedSeconds, secs: [{ tab, kind, title, rule, trap, timed, qs: [...] }] }.
// A question is multiple choice ({ ctx, stem, ch, a, why }) or type-in ({ ctx, stem, spr: ['7/2', ...], why }), checked by /prep/spr.js.
// Answers stay on this device between visits, and each one is saved to the signed-in student's account through Study.answer,
// with how far through the tab she is, so a tab assigned as homework checks itself off.
(() => {
const D = window.DRILL, SECS = D.secs, ALL = SECS.flatMap(s => s.qs);
const LET = (D.letters || 'ABCD').split('');
// q.at moves the right answer to another letter (questions are written with it anywhere; this spreads the key across A–D).
// {0}…{3} in an explanation print as the letter of that choice, after the move.
for (const q of ALL) if (q.at != null && !q.spr && q.at !== q.a) {
  const i = q.a, j = q.at; [q.ch[i], q.ch[j]] = [q.ch[j], q.ch[i]];
  q.why = q.why.replace(/\{(\d)\}/g, (m, k) => `{${+k === i ? j : +k === j ? i : +k}}`); q.a = j;
}
const why = q => q.why.replace(/\{(\d)\}/g, (m, k) => LET[+k]);
const KEY = 'drill.' + D.id;
const $ = id => document.getElementById(id);
let st = { sec: 0, idx: 0, ans: {}, big: false };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.ans) st = { ...st, ...s }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ans: st.ans, big: st.big })); } catch {} };
// a homework link opens a tab directly: /SAT_MATH/#Algebra
{ const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); const k = h ? SECS.findIndex(x => x.tab.toLowerCase() === h) : -1;
  if (k >= 0) { st.sec = k; const j = SECS[k].qs.findIndex(q => !(q.n in st.ans)); st.idx = j < 0 ? 0 : j; } }
const TOTAL = D.timedSeconds || 420; let tLeft = TOTAL, tRun = null;
const right = q => (q.n in st.ans) && (q.spr ? SPR.check(st.ans[q.n], q.spr) : st.ans[q.n] === q.a);
const fmt = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

function renderHead() {
  const done = ALL.filter(q => q.n in st.ans).length, ok = ALL.filter(right).length;
  $('score').textContent = `${ok}/${ALL.length}`;
  $('scoreLbl').textContent = done ? `correct · ${done} answered` : 'correct so far';
  const cur = SECS[st.sec].qs[st.idx].n;
  $('strip').innerHTML = SECS.map((s, si) => `<div class="grp"><small>${s.short || s.tab}</small><div class="cells">${s.qs.map((q, qi) => `<button type="button" class="cell ${q.n in st.ans ? (right(q) ? 'ok' : 'no') : ''} ${q.n === cur ? 'cur' : ''}" data-s="${si}" data-i="${qi}" aria-label="Question ${q.n}">${q.n}</button>`).join('')}</div></div>`).join('');
  $('tabs').innerHTML = SECS.map((s, si) => { const a = s.qs.filter(q => q.n in st.ans).length, k = s.qs.filter(right).length; return `<button type="button" class="tab" role="tab" aria-selected="${si === st.sec}" data-s="${si}">${s.tab}<em>${a ? k + '/' + s.qs.length : s.qs.length + ' Qs'}</em></button>`; }).join('');
  document.documentElement.classList.toggle('big', st.big);
  $('bigBtn').textContent = st.big ? 'Normal text' : 'Larger text';
}
function renderMove() {
  const s = SECS[st.sec];
  let h = `<p class="kind">${s.kind}</p><h2>${s.title}</h2><p>${s.rule}</p><p class="trap">${s.trap}</p>`;
  if (s.timed) h += `<div class="timer"><div class="clock ${tLeft === 0 ? 'done' : ''}" id="clock">${tLeft === 0 ? 'Time' : fmt(tLeft)}</div><div class="bar"><i id="barI" style="width:${tLeft / TOTAL * 100}%"></i></div><div class="btns"><button type="button" class="btn pri" id="tGo">${tRun ? 'Pause' : (tLeft < TOTAL && tLeft > 0 ? 'Resume' : 'Start ' + fmt(TOTAL))}</button><button type="button" class="btn" id="tReset">Reset timer</button></div></div>`;
  $('move').innerHTML = h;
}
function sprBox(q, done) {
  const got = st.ans[q.n], ok = done && right(q);
  const alts = q.spr.map(SPR.show).join(' or ');
  return `<div class="spr"><label for="sprIn">Your answer</label><div class="row"><input id="sprIn" autocomplete="off" inputmode="text" spellcheck="false" maxlength="7" value="${done ? String(got).replace(/"/g, '') : ''}"${done ? ` disabled class="${ok ? 'ok' : 'no'}"` : ''} aria-describedby="sprMsg">${done ? '' : '<button type="button" class="btn pri" id="sprGo">Check</button>'}</div>
    <small id="sprMsg">${done ? (ok ? '' : `Correct answer: ${alts}`) : 'Type a number, a decimal or a fraction like 7/2. Up to 5 characters, 6 if negative.'}</small></div>`;
}
function renderWork() {
  const s = SECS[st.sec], q = s.qs[st.idx], got = st.ans[q.n], done = got !== undefined, ok = right(q);
  let body;
  if (q.spr) body = sprBox(q, done);
  else body = `<div class="choices">${q.ch.map((c, i) => { let cls = 'ch'; if (done) { if (i === q.a) cls += ' ok'; else if (i === got) cls += ' no'; else cls += ' dim'; } return `<button type="button" class="${cls}" data-c="${i}" ${done ? 'aria-disabled="true"' : ''}><span class="l">${LET[i]}</span><span>${c}</span></button>`; }).join('')}</div>`;
  const verdict = q.spr ? (ok ? 'Correct.' : `Not quite. The answer is ${q.spr.map(SPR.show).join(' (or ')}${q.spr.length > 1 ? ')' : ''}.`) : (ok ? 'Correct.' : `Not quite. The answer is ${LET[q.a]}.`);
  const fb = done ? `<div class="fb ${ok ? '' : 'bad'}"><strong>${verdict}</strong><p>${why(q)}</p></div>` : '';
  const last = st.sec === SECS.length - 1 && st.idx === s.qs.length - 1, first = st.sec === 0 && st.idx === 0;
  $('work').innerHTML = `${q.ctx ? `<div class="passage" id="pass">${q.ctx}</div>` : ''}<div class="qhead"><span>Question ${q.n} · ${st.idx + 1} of ${s.qs.length} in ${s.tab}${q.spr ? ' · type your answer' : ''}</span>${done ? '<button type="button" class="btn" id="redo">Try again</button>' : ''}</div><p class="stem">${q.stem}</p>${body}${fb}<div class="navq"><button type="button" class="btn" id="prev" ${first ? 'disabled' : ''}>← Previous</button><button type="button" class="btn pri" id="next" ${last ? 'disabled' : ''}>${st.idx === s.qs.length - 1 ? 'Next drill →' : 'Next →'}</button></div>`;
  const inp = $('sprIn');
  if (inp && !done) inp.addEventListener('input', () => { const p = SPR.parse(inp.value); const m = $('sprMsg'); m.textContent = p.err || 'Press Enter or Check.'; m.className = p.err ? 'warn' : ''; });
}
function render() { renderHead(); renderMove(); renderWork(); save(); window.Study && Study.view(); }
function go(si, qi) { if (si !== st.sec && tRun) { clearInterval(tRun); tRun = null; } st.sec = si; st.idx = qi; render(); }
function step(d) { const s = SECS[st.sec]; let si = st.sec, qi = st.idx + d; if (qi >= s.qs.length) { si++; qi = 0; } if (qi < 0) { si--; qi = si >= 0 ? SECS[si].qs.length - 1 : 0; } if (si < 0 || si >= SECS.length) return; go(si, qi); }
function answer(v) {
  const s = SECS[st.sec], q = s.qs[st.idx];
  if (q.n in st.ans) return;
  st.ans[q.n] = v;
  window.Study && Study.answer({ category: s.kind, topic: q.topic || s.tab, q: q.n, chosen: q.spr ? String(v) : LET[v], correct: right(q),
    tab: s.tab, of: s.qs.length, got: s.qs.filter(x => x.n in st.ans).length, right: s.qs.filter(right).length });
  render();
}
function submitSpr() {
  const inp = $('sprIn'); if (!inp) return;
  const p = SPR.parse(inp.value);
  if (p.v == null) { const m = $('sprMsg'); m.textContent = p.err || 'Type your answer first.'; m.className = 'warn'; inp.focus(); return; }
  answer(p.s);
}
function tick() { tLeft = Math.max(0, tLeft - 1); const c = $('clock'), b = $('barI'); if (c) { c.textContent = tLeft ? fmt(tLeft) : 'Time'; c.classList.toggle('done', !tLeft); } if (b) b.style.width = tLeft / TOTAL * 100 + '%'; if (!tLeft) { clearInterval(tRun); tRun = null; renderMove(); } }
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.c !== undefined && t.classList.contains('ch')) answer(+t.dataset.c);
  else if (t.id === 'sprGo') submitSpr();
  else if (t.classList.contains('cell')) go(+t.dataset.s, +t.dataset.i);
  else if (t.classList.contains('tab')) go(+t.dataset.s, 0);
  else if (t.id === 'prev') step(-1);
  else if (t.id === 'next') step(1);
  else if (t.id === 'redo') { delete st.ans[SECS[st.sec].qs[st.idx].n]; render(); }
  else if (t.id === 'bigBtn') { st.big = !st.big; renderHead(); save(); }
  else if (t.id === 'resetAll') { if (!confirm('Erase every answer on this page?')) return; st.ans = {}; window.Study && Study.session(); tLeft = TOTAL; if (tRun) { clearInterval(tRun); tRun = null; } render(); }
  else if (t.id === 'tGo') { if (tRun) { clearInterval(tRun); tRun = null; } else if (tLeft > 0) { tRun = setInterval(tick, 1000); } renderMove(); }
  else if (t.id === 'tReset') { if (tRun) { clearInterval(tRun); tRun = null; } tLeft = TOTAL; renderMove(); }
});
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.id === 'sprIn') { if (e.key === 'Enter') submitSpr(); return; }
  if (/input|textarea|select/i.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') { step(1); return; }
  if (e.key === 'ArrowLeft') { step(-1); return; }
  const q = SECS[st.sec].qs[st.idx]; if (q.spr) return;
  const i = LET.indexOf(e.key.toUpperCase());
  if (i >= 0 && i < q.ch.length) answer(i);
});
render();
})();
