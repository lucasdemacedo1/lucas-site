// Official practice test scorer (ACT and SSAT). The student works from the real test (PDF or paper),
// bubbles answers here, and the server grades them against the key the tutor entered on /tutor/.
// Keys never reach the browser before submitting. The exam comes from the page (window.OFFICIAL_EXAM).
(() => {
const EXAM = window.OFFICIAL_EXAM || 'ACT';
const $ = id => document.getElementById(id);
const esc = s => Study.esc(s);
const root = $('app');
let tests = [], test = null, si = 0, ans = [], timer = null, left = 0, startedAt = 0;
const draftKey = () => `official.${test.id}.${si}`;
const letters = (n, choices) => EXAM === 'SSAT' ? 'ABCDE'.slice(0, choices).split('') : (n % 2 ? 'ABCDE' : 'FGHJK').slice(0, choices).split('');

async function boot() {
  await Study.ready;
  if (!Study.user) {
    root.innerHTML = `<div class="card stack" style="max-width:560px"><h2>Sign in first</h2><p class="mut">Your score and the skill breakdown are saved to your account, so sign in before you bubble.</p><div><button class="btn pri" type="button" id="goIn">Sign in</button></div></div>`;
    $('goIn').onclick = () => Study.openLogin({ then: boot });
    return;
  }
  try { tests = (await Study.api('/tests?exam=' + EXAM)).tests; } catch (e) { root.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
  list();
}
Study.onUser(u => { if (!u) boot(); });

function list() {
  stop();
  const tutor = Study.user.role === 'tutor';
  if (!tests.length) {
    root.innerHTML = `<div class="empty"><h2>No answer keys loaded yet</h2><p>${tutor ? 'Add an official test and its key on the <a href="/tutor/">tutor dashboard</a>.' : 'Your tutor will add an official practice test here. Until then, try the <a href="/' + EXAM + '/diagnostic/">diagnostic</a>.'}</p></div>`;
    return;
  }
  root.innerHTML = `<div class="stack">${tests.map(t => `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:baseline"><h2 style="margin:0">${esc(t.name)}</h2>${t.url ? `<a class="btn" href="${esc(t.url)}" target="_blank" rel="noopener">Open the test ↗</a>` : ''}</div>
    <div class="grid3" style="margin-top:16px">${t.sections.map((s, i) => {
      const d = localStorage.getItem(`official.${t.id}.${i}`);
      const n = d ? JSON.parse(d).ans.filter(Boolean).length : 0;
      return `<button type="button" class="panel" style="border:1.5px solid var(--line);text-align:left;display:grid;gap:4px" data-t="${t.id}" data-s="${i}">
        <b style="font-size:19px">${esc(s.name)}</b><span class="mut">${s.count} questions${s.minutes ? ` · ${s.minutes} min` : ''}</span>
        <span style="color:var(--blue);font-weight:700">${n ? `Continue (${n} bubbled) →` : 'Bubble answers →'}</span></button>`;
    }).join('')}</div></section>`).join('')}
    ${tutor ? '<p class="small mut">You are signed in as the tutor, so a sheet you submit is saved to your account, not a student\'s.</p>' : ''}</div>`;
}

function sheet() {
  const s = test.sections[si];
  const d = JSON.parse(localStorage.getItem(draftKey()) || 'null');
  ans = d ? d.ans : Array(s.count).fill('');
  left = d && d.left != null ? d.left : s.minutes * 60;
  startedAt = d && d.startedAt || 0;
  const rows = ans.map((a, i) => `<div class="bq" data-q="${i}"><span class="bn">${i + 1}</span>${letters(i + 1, s.choices || (EXAM === 'SSAT' ? 5 : 4)).map(L => `<button type="button" class="bub${a === L ? ' on' : ''}" data-l="${L}" aria-pressed="${a === L}" aria-label="Question ${i + 1}, ${L}">${L}</button>`).join('')}</div>`).join('');
  root.innerHTML = `<div class="stack">
    <div class="sheethead card"><div><p class="small mut" style="margin:0">${esc(test.name)}</p><h2 style="margin:0">${esc(s.name)}</h2><p class="mut small" style="margin:4px 0 0">${s.count} questions. Tap a letter to bubble it, tap again to erase.${EXAM === 'SSAT' ? ' Leave a question blank if you can\'t rule out any choice: a wrong answer costs ¼ point.' : ' There is no penalty for guessing, so fill every bubble.'}</p></div>
      <div class="clockbox">${s.minutes ? `<div class="clock" id="clock"></div><div style="display:flex;gap:6px"><button class="btn" type="button" id="tgo"></button><button class="btn" type="button" id="treset">Reset</button></div>` : ''}<div class="small mut" id="count"></div></div></div>
    ${test.url ? `<p style="margin:0"><a href="${esc(test.url)}" target="_blank" rel="noopener">Open the test ↗</a></p>` : ''}
    <div class="bsheet">${rows}</div>
    <div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn pri" type="button" id="submit">Submit and score</button><button class="btn" type="button" id="back">← All sections</button><button class="btn danger" type="button" id="clear">Erase all</button><span class="err" id="subErr"></span></div></div>`;
  paint();
}
function save() { localStorage.setItem(draftKey(), JSON.stringify({ ans, left, startedAt })); }
const fmt = t => `${Math.floor(Math.abs(t) / 60)}:${String(Math.abs(t) % 60).padStart(2, '0')}`;
function paint() {
  const s = test.sections[si];
  if ($('count')) $('count').textContent = `${ans.filter(Boolean).length} of ${s.count} bubbled`;
  if ($('clock')) { $('clock').textContent = left >= 0 ? fmt(left) : '+' + fmt(left); $('clock').classList.toggle('over', left < 0); }
  if ($('tgo')) $('tgo').textContent = timer ? 'Pause' : left === s.minutes * 60 ? `Start ${s.minutes}:00` : 'Resume';
}
function stop() { if (timer) { clearInterval(timer); timer = null; } }

root.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.t) { test = tests.find(t => t.id === +b.dataset.t); si = +b.dataset.s; sheet(); window.scrollTo(0, 0); return; }
  if (b.classList.contains('bub')) {
    const i = +b.closest('.bq').dataset.q, L = b.dataset.l;
    ans[i] = ans[i] === L ? '' : L;
    for (const x of b.parentNode.querySelectorAll('.bub')) { const on = x.dataset.l === ans[i]; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }
    if (!startedAt) startedAt = Date.now();
    save(); paint(); return;
  }
  if (b.id === 'tgo') { if (timer) stop(); else { if (!startedAt) startedAt = Date.now(); timer = setInterval(() => { left--; save(); paint(); }, 1000); } paint(); }
  if (b.id === 'treset') { stop(); left = test.sections[si].minutes * 60; save(); paint(); }
  if (b.id === 'back') { stop(); list(); }
  if (b.id === 'clear' && confirm('Erase every bubble on this sheet?')) { ans = ans.map(() => ''); save(); sheet(); }
  if (b.id === 'submit') {
    const blanks = ans.filter(a => !a).length;
    if (blanks && !confirm(`${blanks} question${blanks > 1 ? 's are' : ' is'} blank. Submit anyway?`)) return;
    stop(); b.disabled = true;
    try {
      const ms = startedAt ? Date.now() - startedAt : 0;
      const d = await Study.api(`/tests/${test.id}/submit`, { method: 'POST', body: { section: si, answers: ans, ms } });
      localStorage.removeItem(draftKey());
      results(d.result);
    } catch (x) { $('subErr').textContent = x.message; b.disabled = false; }
  }
});

function results(r) {
  const cats = Object.entries(r.byCat).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
  const p = (c, n) => Math.round(100 * c / n);
  root.innerHTML = `<div class="stack">
    <section class="card"><p class="small mut" style="margin:0">${esc(r.test)}</p><h2 style="margin:0 0 6px">${esc(r.section)}: ${r.right} of ${r.total} right</h2>
      <p class="mut" style="margin:0">${r.wrong} wrong · ${r.omitted} blank${EXAM === 'SSAT' ? ` · <b style="color:var(--ink)">raw score ${r.raw}</b> (1 point per right answer, minus ¼ per wrong one)` : ''}${r.ms ? ` · took ${Math.round(r.ms / 60000)} min` : ''}</p>
      <p class="small mut">To turn this into a scale score, use the conversion table printed with the test.</p></section>
    <section class="card"><h2>By skill</h2><table class="t"><thead><tr><th>Category</th><th class="n">Right</th><th style="width:40%">Accuracy</th></tr></thead><tbody>
      ${cats.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v.c}/${v.n}</td><td><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:10px;border-radius:999px;background:var(--paper);position:relative"><span style="position:absolute;inset:0 auto 0 0;width:${p(v.c, v.n)}%;border-radius:999px;background:var(--blue)"></span></div><b style="min-width:3.2em;text-align:right">${p(v.c, v.n)}%</b></div></td></tr>`).join('')}
    </tbody></table>${cats.length === 1 && cats[0][0] === 'Uncategorized' ? '<p class="small mut">Ask your tutor to add categories to this key to get a skill breakdown.</p>' : ''}</section>
    <section class="card"><h2>Questions to review</h2>${r.items.filter(x => !x.correct).length ? `<table class="t"><thead><tr><th>#</th><th>You</th><th>Answer</th><th>Category</th></tr></thead><tbody>${r.items.filter(x => !x.correct).map(x => `<tr><td><b>${x.n}</b></td><td>${x.given || '<span class="mut">blank</span>'}</td><td><b>${x.key}</b></td><td>${esc(x.cat)}</td></tr>`).join('')}</tbody></table>` : '<p>Perfect section.</p>'}</section>
    <div style="display:flex;flex-wrap:wrap;gap:10px"><a class="btn pri" href="/progress/">See my progress</a><button class="btn" type="button" id="back">← All sections</button></div></div>`;
  window.scrollTo(0, 0);
}
boot();
})();
