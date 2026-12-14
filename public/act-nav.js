// The test-prep bar (styles in /prep/nav.css). It goes on every ACT, SAT and SSAT page, the progress page, My work and the tutor pages.
// Row 1: the exams (ACT, SAT, SSAT), then the pages for whoever is signed in, a light/dark toggle and the sign-in chip.
// Row 2, on exam pages: that exam's sections and tests, and the Level 1 / Advanced / Lectures switch where a section has one.
// A signed-in student only sees her own exam. Links a page already had in its own top bar (.top a.h) are moved into row 1,
// keeping their ids, so the page's script can still update them.
// To add a section, give it a path in EXAMS below; a section with path null shows as "soon".
// Include it as <script src="/act-nav.js" defer blocking="render"> so the bar exists before the first paint (that's what lets
// the marker slide between pages), with <link rel="stylesheet" href="/prep/nav.css">. It loads /study.js if the page didn't.
(() => {
  if (!window.Study) { const s = document.createElement('script'); s.src = '/study.js'; document.head.appendChild(s); }
  const EXAMS = {
    ACT: {
      home: '/ACT/',
      sections: [
        { name: 'English', path: '/ACT_ENG/' },
        { name: 'Math', path: '/ACT_MATH/', lectures: true },
        { name: 'Reading', path: '/ACT_READ/' },
        { name: 'Speed reading', path: '/ACT_SPEED/', levels: false }
      ],
      tests: [{ name: 'Diagnostic', path: '/ACT/diagnostic/' }, { name: 'Official test', path: '/ACT/official/' }, { name: 'Test-day tips', path: '/ACT/tips/' }]
    },
    SAT: {
      home: '/SAT/',
      sections: [
        { name: 'Reading and Writing', path: '/SAT_RW/', levels: false },
        { name: 'Math', path: '/SAT_MATH/', levels: false }
      ],
      tests: [{ name: 'Diagnostic', path: '/SAT/diagnostic/' }, { name: 'Test-day tips', path: '/SAT/tips/' }]
    },
    SSAT: {
      home: '/SSAT/',
      sections: [
        { name: 'Quantitative', path: '/SSAT_QUANT/', levels: false },
        { name: 'Verbal', path: '/SSAT_VERBAL/', levels: false },
        { name: 'Reading', path: '/SSAT_READ/', levels: false },
        { name: 'Writing', path: '/SSAT/writing/', levels: false }
      ],
      tests: [{ name: 'Diagnostic', path: '/SSAT/diagnostic/' }, { name: 'Official test', path: '/SSAT/official/' }]
    }
  };
  const ORDER = ['ACT', 'SAT', 'SSAT'];
  const root = document.documentElement;
  const here = location.pathname.toLowerCase().replace(/index\.html$/, '');
  const examOf = p => (p.startsWith('/ssat') ? 'SSAT' : p.startsWith('/sat') ? 'SAT' : p.startsWith('/act') ? 'ACT' : null);
  const exam = examOf(here);
  const family = here.startsWith('/progress') && new URLSearchParams(location.search).get('k');
  const norm = p => { p = p.toLowerCase().split(/[?#]/)[0]; return p.endsWith('/') ? p : p + '/'; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- theme: system by default, or what was picked with the toggle ----------
  const TK = 'prep.theme';
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const stored = () => { try { return localStorage.getItem(TK); } catch { return null; } };
  function applyTheme() {
    const t = stored();
    if (t) root.dataset.theme = t; else delete root.dataset.theme;
    const dark = t ? t === 'dark' : mq.matches;
    root.toggleAttribute('data-pn-dark', dark);
    const b = document.querySelector('.pn-theme');
    if (b) { b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'); b.title = b.getAttribute('aria-label'); }
  }
  applyTheme();
  mq.addEventListener('change', applyTheme);
  function toggleTheme(e) {
    const dark = root.hasAttribute('data-pn-dark');
    const set = () => { try { localStorage.setItem(TK, dark ? 'light' : 'dark'); } catch {} applyTheme(); };
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return set();
    const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty('--pn-x', x + 'px'); root.style.setProperty('--pn-y', y + 'px');
    root.style.setProperty('--pn-r', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    root.classList.add('pn-switching');
    document.startViewTransition(set).finished.finally(() => root.classList.remove('pn-switching'));
  }

  // ---------- who is looking ----------
  function who() {
    if (window.Study && Study.user !== undefined) return Study.user;
    try { return JSON.parse(localStorage.getItem('study.user') || 'null'); } catch { return null; }
  }

  const SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  const MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/></svg>';

  let bar, adopted = [];
  function build() {
    const u = family ? null : who();
    const student = u && u.role === 'student', tutor = u && u.role === 'tutor';
    const exams = family ? [] : student && EXAMS[u.exam] ? [u.exam] : ORDER;
    // the pages for this person; a link the page brought with it replaces one with the same path
    let pages = family ? [] : tutor ? [['Dashboard', '/tutor/'], ['Live class', '/tutor/live/']] : [['Progress', '/progress/']];
    const links = pages.map(([t, h]) => { const a = document.createElement('a'); a.href = h; a.textContent = t; return a; });
    for (const a of adopted) {
      const i = links.findIndex(l => norm(new URL(l.href).pathname) === norm(new URL(a.href).pathname));
      if (i >= 0) links[i] = a; else links.push(a);
    }
    // where are we: the exam, or the page link with the longest matching path
    let cur = null;
    if (!exam) { let best = 0; for (const a of links) { const p = norm(new URL(a.href, location.href).pathname); if (here.startsWith(p) && p.length > best) { best = p.length; cur = a; } } }
    const X = exam && EXAMS[exam];
    const all = X ? [...X.sections, ...X.tests] : [];
    const curSec = all.filter(s => s.path && here.startsWith(s.path.toLowerCase())).sort((a, b) => b.path.length - a.path.length)[0];
    const adv = here.includes('/advanced'), lec = here.includes('/lectures');
    const brandHref = student ? '/me/' : tutor ? '/tutor/' : (X ? X.home : '/progress/');

    const pill = '<i class="pn-pill" aria-hidden="true"></i>';
    // the exam tab is current on every page of that exam ("page" on its home page, "true" inside it)
    const examLinks = exams.map(x => `<a class="pn-ex" href="${EXAMS[x].home}"${x === exam ? ` aria-current="${here === EXAMS[x].home.toLowerCase() ? 'page' : 'true'}"` : ''}><span style="--vt:pn-t-${x}">${x}</span>${x === exam ? pill : ''}</a>`).join('');
    const chip = document.getElementById('studyChip'); if (chip) chip.remove(); // survives the rebuild below
    bar.innerHTML = `<div class="pn-row"><a class="pn-brand" href="${brandHref}"><b>LdM</b><span>Test Prep</span></a>
      <nav class="pn-main" aria-label="Test prep">${examLinks}${exams.length && links.length ? '<span class="pn-sep" aria-hidden="true"></span>' : ''}<i class="pn-ghost" aria-hidden="true"></i></nav>
      <div class="pn-right"><button class="pn-theme" type="button">${MOON}${SUN}</button></div></div>
      ${X ? `<div class="pn-row"><div class="pn-sub"><nav class="pn-secs" aria-label="${exam} sections">${X.sections.map(s => sub(s)).join('')}<i class="pn-ghost" aria-hidden="true"></i></nav>
        <nav class="pn-tests" aria-label="${exam} tests">${X.tests.map(s => sub(s)).join('')}<i class="pn-ghost" aria-hidden="true"></i></nav>
        ${curSec && X.sections.includes(curSec) && curSec.levels !== false ? `<nav class="pn-lv" aria-label="Level"><a href="${curSec.path}"${adv || lec ? '' : ' aria-current="page"'}>Level 1</a><a href="${curSec.path}advanced/"${adv ? ' aria-current="page"' : ''}>Advanced</a>${curSec.lectures ? `<a href="${curSec.path}lectures/"${lec ? ' aria-current="page"' : ''}>Lectures</a>` : ''}</nav>` : ''}</div></div>` : ''}`;
    const main = bar.querySelector('.pn-main'), ghost = main.querySelector('.pn-ghost');
    for (const a of links) {
      a.classList.remove('h', 'home'); a.removeAttribute('aria-current'); a.querySelector('.pn-pill')?.remove();
      if (!a.querySelector(':scope > span')) { const sp = document.createElement('span'); sp.append(...a.childNodes); a.append(sp); }
      a.firstElementChild.style.setProperty('--vt', 'pn-t-' + (norm(new URL(a.href).pathname).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home'));
      main.insertBefore(a, ghost);
    }
    if (cur) { cur.setAttribute('aria-current', 'page'); cur.insertAdjacentHTML('beforeend', pill); }
    bar.classList.toggle('pn-has-dash', tutor);
    // the sign-in chip lives at the right end (family pages don't get one)
    if (!family) { const right = bar.querySelector('.pn-right'); if (chip) right.appendChild(chip); else right.insertAdjacentHTML('beforeend', '<div id="studyChip"></div>'); }
    bar.querySelector('.pn-theme').addEventListener('click', toggleTheme);
    applyTheme();
    for (const n of bar.querySelectorAll('nav')) glide(n);
    function sub(s) {
      if (!s.path) return `<span class="pn-soon">${esc(s.name)} <small>soon</small></span>`;
      const on = s === curSec;
      return `<a href="${s.path}"${on ? ' aria-current="page"' : ''}><span style="--vt:pn-s-${s.path.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${esc(s.name)}</span>${on ? '<i class="pn-ink" aria-hidden="true"></i>' : ''}</a>`;
    }
  }

  // the lighter tab that follows the pointer (or keyboard focus) along a row of links
  function glide(nav) {
    const g = nav.querySelector('.pn-ghost'); if (!g) return;
    const under = nav.closest('.pn-sub');
    const to = a => {
      const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
      const x = r.left - n.left + nav.scrollLeft, w = r.width;
      if (under) { g.style.transform = `translate(${x + 10}px, ${r.bottom - n.top - 3}px)`; g.style.width = Math.max(0, w - 20) + 'px'; g.style.height = '3px'; }
      else { g.style.transform = `translate(${x}px, ${r.top - n.top}px)`; g.style.width = w + 'px'; g.style.height = r.height + 'px'; }
    };
    nav.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (!a || !nav.contains(a) || a.hasAttribute('aria-current')) return off(); if (!g.classList.contains('on')) { g.style.transition = 'none'; to(a); g.offsetWidth; g.style.transition = ''; } to(a); g.classList.add('on'); });
    nav.addEventListener('pointerleave', off);
    nav.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a && !a.hasAttribute('aria-current')) { to(a); g.classList.add('on'); } else off(); });
    nav.addEventListener('focusout', off);
    function off() { g.classList.remove('on'); }
  }

  function mount() {
    if (bar) return;
    bar = document.createElement('header');
    bar.className = 'pn';
    // links from the page's old top bar, kept as the same elements so their ids still work
    for (const old of document.querySelectorAll('body > .top, body .topm')) {
      adopted.push(...old.querySelectorAll(':scope a.h, :scope .wrap > a.h'));
      const chip = old.querySelector('#studyChip'); if (chip) document.body.appendChild(chip);
    }
    adopted = adopted.filter(a => !/\/(me|act|sat|ssat)\/$/i.test(new URL(a.href).pathname));
    for (const old of document.querySelectorAll('body > .top, body .topm')) old.remove();
    document.body.prepend(bar);
    try { if (!sessionStorage.getItem('pn.seen')) { bar.classList.add('pn-intro'); sessionStorage.setItem('pn.seen', '1'); } } catch {}
    build();
    // the strip of drill tabs sticks just under this bar
    const setH = () => root.style.setProperty('--pn-h', bar.offsetHeight + 'px');
    new ResizeObserver(setH).observe(bar); setH();
    const onScroll = () => bar.classList.toggle('pn-up', scrollY > 6);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    if (window.Study) { Study.chip(); Study.onUser(() => { build(); Study.chip(); }); }
    else addEventListener('load', () => { if (window.Study) { Study.chip(); Study.onUser(() => { build(); Study.chip(); }); } });
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
