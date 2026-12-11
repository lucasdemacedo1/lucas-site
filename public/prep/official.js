// Official practice test scorer (ACT and SSAT). The student works from the real test (PDF or paper),
// bubbles answers here, and the server grades them against the key the tutor loaded on /tutor/.
// Keys and explanations never reach the browser before that section is submitted.
// The exam comes from the page (window.OFFICIAL_EXAM). ?review=TEST&section=I[&student=ID] opens a review directly.
(() => {
const EXAM = window.OFFICIAL_EXAM || 'ACT';
const $ = id => document.getElementById(id);
const esc = s => Study.esc(s);
const root = $('app');
const params = new URLSearchParams(location.search);
let tests = [], test = null, si = 0, ans = [], timer = null, left = 0, startedAt = 0, reviewData = null, filter = 'miss';
const draftKey = () => `official.${test.id}.${si}`;
const letters = (n, choices) => EXAM === 'SSAT' ? 'ABCDE'.slice(0, choices).split('') : (n % 2 ? 'ABCDE' : 'FGHJK').slice(0, choices).split('');

async function boot() {
  await Study.ready;
  if (!Study.user) {
    root.innerHTML = `<div class="card stack" style="max-width:560px"><h2>Sign in first</h2><p class="mut">Your score, the skill breakdown and the explanations are saved to your account, so sign in before you bubble.</p><div><button class="btn pri" type="button" id="goIn">Sign in</button></div></div>`;
    $('goIn').onclick = () => Study.openLogin({ then: boot });
    return;
  }
  if (params.get('review')) return review(+params.get('review'), +(params.get('section') || 0), params.get('student'));
  try { tests = (await Study.api('/tests?exam=' + EXAM)).tests; } catch (e) { root.innerHTML = `<p class="err">${esc(e.message)}</p>`; return; }
  list();
}
Study.onUser(u => { if (!u) boot(); });

function list() {
  stop();
  const tutor = Study.user.role === 'tutor';
  const keys = !!Study.user.showKeys;
  if (!tests.length) {
    root.innerHTML = `<div class="empty"><h2>No answer keys loaded yet</h2><p>${tutor ? 'Add an official test and its key on the <a href="/tutor/">tutor dashboard</a>.' : 'Your tutor will add an official practice test here. Until then, try the <a href="/' + EXAM + '/diagnostic/">diagnostic</a>.'}</p></div>`;
    return;
  }
  root.innerHTML = `<div class="stack">${tests.map(t => `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:baseline"><h2 style="margin:0">${esc(t.name)}</h2>${t.url ? `<a class="btn" href="${esc(t.url)}" target="_blank" rel="noopener">Open the test ↗</a>` : ''}</div>
    <div class="grid3" style="margin-top:16px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${t.sections.map((s, i) => {
      let n = 0; try { const d = localStorage.getItem(`official.${t.id}.${i}`); n = d ? JSON.parse(d).ans.filter(Boolean).length : 0; } catch {}
      const d = s.done;
      return `<div class="panel" style="display:grid;gap:6px;align-content:start">
        <b style="font-size:19px">${esc(s.name)}</b><span class="mut small">${s.count} questions${s.minutes ? ` · ${s.minutes} min` : ''}${s.scored < s.count ? ` · ${s.scored} scored` : ''}</span>
        ${d ? `<span class="small"><b>Last score: ${d.right}/${d.total}</b>${d.scale ? ` · scale <b>${d.scale}</b>` : ''}${EXAM === 'SSAT' ? ` · raw ${d.raw}` : ''}</span>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">
          <button type="button" class="btn${d ? '' : ' pri'}" data-t="${t.id}" data-s="${i}">${n ? `Continue (${n} bubbled)` : d ? 'Bubble again' : 'Bubble answers'}</button>
          ${d || tutor || keys ? `<button type="button" class="btn${d ? ' pri' : ''}" data-rv="${t.id}" data-s="${i}">${s.explained ? 'Explanations' : 'Answer review'}</button>` : ''}
        </div></div>`;
    }).join('')}</div></section>`).join('')}
    <p class="small mut">${keys && !tutor ? 'Your tutor has opened the full answer keys, so you can review any section before or after you submit it.' : 'Explanations for each section unlock after you submit it.'}${tutor ? ' You are signed in as the tutor, so a sheet you submit is saved to your account, not a student\'s.' : ''}</p></div>`;
}

function sheet() {
  const s = test.sections[si];
  let d = null; try { d = JSON.parse(localStorage.getItem(draftKey()) || 'null'); } catch {}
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
function save() { try { localStorage.setItem(draftKey(), JSON.stringify({ ans, left, startedAt })); } catch {} }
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
  if (b.dataset.rv) { review(+b.dataset.rv, +b.dataset.s); return; }
  if (b.dataset.f) { filter = b.dataset.f; drawReview(); return; }
  if (b.classList.contains('bub')) {
    const i = +b.closest('.bq').dataset.q, L = b.dataset.l;
    ans[i] = ans[i] === L ? '' : L;
    for (const x of b.parentNode.querySelectorAll('.bub')) { const on = x.dataset.l === ans[i]; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }
    if (!startedAt) startedAt = Date.now();
    save(); paint(); return;
  }
  if (b.id === 'tgo') { if (timer) stop(); else { if (!startedAt) startedAt = Date.now(); timer = setInterval(() => { left--; save(); paint(); }, 1000); } paint(); }
  if (b.id === 'treset') { stop(); left = test.sections[si].minutes * 60; save(); paint(); }
  if (b.id === 'back') { stop(); if (params.get('review')) { location.href = location.pathname; return; } tests = (await Study.api('/tests?exam=' + EXAM)).tests; list(); }
  if (b.id === 'clear' && confirm('Erase every bubble on this sheet?')) { ans = ans.map(() => ''); save(); sheet(); }
  if (b.id === 'submit') {
    const blanks = ans.filter(a => !a).length;
    if (blanks && !confirm(`${blanks} question${blanks > 1 ? 's are' : ' is'} blank. Submit anyway?`)) return;
    stop(); b.disabled = true;
    try {
      const ms = startedAt ? Date.now() - startedAt : 0;
      const d = await Study.api(`/tests/${test.id}/submit`, { method: 'POST', body: { section: si, answers: ans, ms } });
      try { localStorage.removeItem(draftKey()); } catch {}
      results(d.result);
    } catch (x) { $('subErr').textContent = x.message; b.disabled = false; }
  }
});

const pct = (c, n) => Math.round(100 * c / n);
function bars(obj, label) {
  const rows = Object.entries(obj).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
  return `<table class="t"><thead><tr><th>${label}</th><th class="n">Right</th><th style="width:40%">Accuracy</th></tr></thead><tbody>
    ${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="n">${v.c}/${v.n}</td><td><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:10px;border-radius:999px;background:var(--paper);position:relative"><span style="position:absolute;inset:0 auto 0 0;width:${pct(v.c, v.n)}%;border-radius:999px;background:var(--blue)"></span></div><b style="min-width:3.2em;text-align:right">${pct(v.c, v.n)}%</b></div></td></tr>`).join('')}
  </tbody></table>`;
}
function scoreCard(r) {
  return `<section class="card"><p class="small mut" style="margin:0">${esc(r.test)}</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px 28px;align-items:end;margin-top:4px">
      <div><h2 style="margin:0">${esc(r.section)}: ${r.right} of ${r.total} right</h2>
      <p class="mut" style="margin:4px 0 0">${r.wrong} wrong · ${r.omitted} blank${r.all > r.total ? ` · ${r.all - r.total} unscored field-test questions not counted (you got ${r.allRight - r.right} of them)` : ''}${EXAM === 'SSAT' ? ` · <b style="color:var(--ink)">raw score ${r.raw}</b> (1 point per right answer, minus ¼ per wrong one)` : ''}${r.ms >= 60000 ? ` · took ${Math.round(r.ms / 60000)} min` : ''}</p></div>
      ${r.scale ? `<div style="text-align:right"><div style="font:800 54px/1 Figtree,system-ui,sans-serif">${r.scale}</div><div class="small mut">scale score, from this test's own conversion table</div></div>` : ''}
    </div>${r.scale ? '' : '<p class="small mut" style="margin-bottom:0">To turn this into a scale score, use the conversion table printed with the test.</p>'}</section>`;
}
function results(r) {
  reviewData = { test: { id: test.id, name: test.name }, section: { index: si, name: test.sections[si].name }, items: r.items, given: r.given, result: r };
  filter = r.items.some(x => !x.correct) ? 'miss' : 'all';
  root.innerHTML = `<div class="stack">${scoreCard(r)}
    <section class="card"><h2>By skill</h2>${bars(r.byTopic || r.byCat, 'Skill')}${Object.keys(r.byCat).length > 1 ? `<details style="margin-top:12px"><summary class="small">By ACT reporting category</summary>${bars(r.byCat, 'Category')}</details>` : ''}</section>
    <div id="rv"></div>
    <div style="display:flex;flex-wrap:wrap;gap:10px">${Study.user.role === 'student' ? '<a class="btn pri" href="/progress/">See my progress</a>' : ''}<button class="btn" type="button" id="back">← All sections</button></div></div>`;
  drawReview();
  window.scrollTo(0, 0);
}
async function review(testId, sIndex, student) {
  stop();
  root.innerHTML = '<p class="mut">Loading…</p>';
  try {
    reviewData = await Study.api(`/tests/${testId}/review?section=${sIndex}${student ? '&student=' + encodeURIComponent(student) : ''}`);
  } catch (e) { root.innerHTML = `<div class="card"><p class="err">${esc(e.message)}</p><button class="btn" type="button" id="back">← All sections</button></div>`; return; }
  const r = reviewData.result;
  const given = reviewData.given || [];
  reviewData.items = reviewData.items.map((it, i) => ({ ...it, given: given[i] || '', correct: (given[i] || '') === it.key }));
  filter = reviewData.given && reviewData.items.some(x => !x.correct) ? 'miss' : 'all';
  root.innerHTML = `<div class="stack">${r ? scoreCard(r) : `<section class="card"><p class="small mut" style="margin:0">${esc(reviewData.test.name)}</p><h2 style="margin:0">${esc(reviewData.section.name)}: answer key and explanations</h2></section>`}
    <div id="rv"></div><div><button class="btn" type="button" id="back">← All sections</button></div></div>`;
  drawReview();
  window.scrollTo(0, 0);
}
function drawReview() {
  const box = $('rv'); if (!box || !reviewData) return;
  const items = reviewData.items, hasGiven = items.some(x => x.given);
  const show = items.filter(x => filter === 'all' || !x.correct);
  box.innerHTML = `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center"><h2 style="margin:0">Explanations</h2>
    ${hasGiven ? `<div class="tabs" role="tablist"><button type="button" role="tab" data-f="miss" aria-selected="${filter === 'miss'}">Missed (${items.filter(x => !x.correct).length})</button><button type="button" role="tab" data-f="all" aria-selected="${filter === 'all'}">All ${items.length}</button></div>` : ''}</div>
    <p class="small mut">Have the test booklet open beside this: the explanations refer to question numbers and line numbers but don't reprint the questions.</p>
    ${show.length ? show.map(it => `<article class="xq ${it.correct ? 'y' : hasGiven ? 'n' : ''}">
      <header><span class="xn">${it.n}</span>
        <span class="xa">Answer <b>${it.key}</b>${hasGiven ? (it.given ? ` · you: <b class="${it.correct ? 'ok' : 'err'}">${it.given}</b>` : ' · <span class="err">blank</span>') : ''}</span>
        <span class="xs">${esc(it.topic)}${it.cat && it.cat !== it.topic ? ` · <span class="mut">${esc(it.cat)}</span>` : ''}${it.ns ? ' · <span class="mut">field test, not scored</span>' : ''}</span></header>
      ${it.x ? `<p>${it.x}</p>` : '<p class="mut small">No written explanation for this question.</p>'}</article>`).join('') : '<p>Nothing missed. Switch to "All" to read every explanation.</p>'}</section>`;
}
boot();
})();
