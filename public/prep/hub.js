/* Motion for the ACT, SAT and SSAT home pages (styles in hub.css). Three small ports of React Bits components,
   rebuilt in plain JS because this site has no React or build step:
   - SplitText: the hero h1 rises out of word masks, line by line (700ms a line, 80ms apart), then [data-follow] fades up
   - CountUp:   [data-count] rolls its digits up to the number already written in the HTML, once, on load
   - ScrollReveal: the words of .say light up as the statement passes through the screen (colour only, scrubbed both ways)
   Everything is readable without this script and under reduced motion; the HTML always holds the final text. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function splitLines(h1) {
    // wrap each word, then group words that share a line into one mask, so a line rises as one
    const words = [];
    const walk = (node, wrapIn) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const p of parts) {
            if (!p) continue;
            if (/^\s+$/.test(p)) { frag.append(document.createTextNode(' ')); continue; }
            const s = document.createElement('span'); s.className = 'wi'; s.textContent = p;
            const holder = wrapIn ? Object.assign(wrapIn.cloneNode(false)) : null;
            if (holder) { holder.append(s); frag.append(holder); words.push(holder); } else { frag.append(s); words.push(s); }
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          // an inline element like <em>: each of its words keeps the element round it
          const el = n; walk(el, el); el.replaceWith(...el.childNodes);
        }
      }
    };
    walk(h1, null);
    const lines = []; let top = null;
    for (const w of words) { const t = w.offsetTop; if (top === null || Math.abs(t - top) > 4) { lines.push([]); top = t; } lines.at(-1).push(w); }
    lines.forEach((ws, i) => {
      const ln = document.createElement('span'); ln.className = 'ln'; ln.style.setProperty('--l', i);
      ws[0].before(ln);
      ws.forEach((w, j) => { ln.append(w); if (j < ws.length - 1) ln.append(' '); });
      if (i < lines.length - 1) ln.after(' ');
    });
    // drop the stray spaces the move left behind
    for (const n of [...h1.childNodes]) if (n.nodeType === 3 && !n.textContent.trim()) n.textContent = ' ';
    h1.classList.add('split');
  }

  function entrance() {
    const h1 = document.querySelector('.hub-hero h1');
    if (!h1 || still || !root.classList.contains('h-enter')) { root.classList.remove('h-enter'); return; }
    const original = h1.innerHTML;
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
    splitLines(h1);
    document.querySelectorAll('.hub-hero [data-follow]').forEach((el, i) => el.style.setProperty('--f', i));
    document.querySelectorAll('.bar i').forEach((el, i) => el.style.setProperty('--k', i));
    requestAnimationFrame(() => root.classList.add('h-run'));
    // give the h1 its own nodes back once it stands, so it reflows like plain text afterwards
    setTimeout(() => { h1.innerHTML = original; h1.removeAttribute('aria-label'); root.classList.remove('h-enter', 'h-run'); }, 1500);
  }

  function countUp() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const text = el.textContent.trim();
      if (still || !/^\d+$/.test(text)) return;
      el.setAttribute('aria-label', text);
      el.classList.add('roll');
      el.textContent = '';
      [...text].forEach((ch, k) => {
        const d = document.createElement('span'); d.className = 'd'; d.setAttribute('aria-hidden', 'true');
        const col = document.createElement('span'); col.style.setProperty('--k', k);
        for (let n = 0; n <= 9; n++) { const c = document.createElement('span'); c.textContent = n; col.append(c); }
        d.append(col); el.append(d);
        requestAnimationFrame(() => requestAnimationFrame(() => { col.style.transform = `translateY(-${+ch}em)`; }));
      });
    });
  }

  function scrollReveal() {
    const say = document.querySelector('.say');
    if (!say) return;
    const lit = new Set((say.dataset.hl || '').toLowerCase().split('|').filter(Boolean));
    const words = [];
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType !== 3) { walk(n); continue; }
        const frag = document.createDocumentFragment();
        for (const p of n.textContent.split(/(\s+)/)) {
          if (!p) continue;
          if (/^\s+$/.test(p)) { frag.append(p); continue; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = p;
          if (lit.has(p.toLowerCase().replace(/[^a-z0-9]/g, ''))) s.classList.add('hl');
          frag.append(s); words.push(s);
        }
        n.replaceWith(frag);
      }
    };
    walk(say);
    say.classList.add('split');
    if (still) { words.forEach(w => w.classList.add('on')); return; }
    let queued = false;
    const paint = () => {
      queued = false;
      const r = say.getBoundingClientRect(), vh = innerHeight;
      // lit from when its top passes 85% of the screen until its bottom passes 45%
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .4)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask, { passive: true });
    paint();
  }

  // The hero's first step follows the person: a student with homework is sent to it, a student with none to the drills,
  // a tutor to the dashboard. Signed out, the HTML as written stands: sign in to see your homework.
  // The diagnostic is never the headline; it is assigned as homework when the plan calls for it.
  async function firstStep() {
    const act = document.getElementById('hero-act'), fact = document.getElementById('hero-fact');
    if (!act || !fact) return;
    for (let n = 0; !window.Study && n < 100; n++) await new Promise(r => setTimeout(r, 50)); // act-nav.js loads study.js
    if (!window.Study) return;
    const signIn = act.querySelector('[data-signin]');
    if (signIn) signIn.addEventListener('click', e => { if (!Study.user) { e.preventDefault(); Study.openLogin({ then: paint }); } });
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ARR = act.querySelector('.arr') ? act.querySelector('.arr').outerHTML : '';
    const set = (pri, sec, text) => {
      act.innerHTML = `<a class="btn pri" href="${esc(pri[1])}">${esc(pri[0])}${ARR}</a>` + (sec ? `<a class="btn" href="${esc(sec[1])}">${esc(sec[0])}</a>` : '');
      fact.innerHTML = text;
    };
    async function paint() {
      await Study.ready;
      const u = Study.user;
      if (!u) return;
      if (u.role === 'tutor') return set(['Open your students', '/tutor/'], ['Run a live class', '/tutor/live/'], 'Signed in as the tutor.');
      if (!window.HW) await new Promise(r => { const s = document.createElement('script'); s.src = '/prep/homework.js'; s.onload = s.onerror = r; document.head.append(s); });
      let rows = [];
      try { rows = (await Study.api('/homework')).homework || []; } catch { return; }
      const open = rows.filter(h => !h.done_at);
      const first = esc((u.name || '').split(' ')[0]);
      if (!open.length) return set(['Pick a drill', '#sec-h'], ['See your progress', '/progress/'], `${first ? first + ', you' : 'You'}’re all caught up. Any drill below counts toward your progress.`);
      const next = open[0], due = window.HW ? HW.due(next) : { t: '' }, href = window.HW ? HW.link(next) : '/me/';
      const late = open.filter(h => window.HW && HW.due(h).k === 'late').length;
      set(['Do your homework', '/me/'], ['See your progress', '/progress/'],
        `${open.length} ${open.length === 1 ? 'thing' : 'things'} to do${late ? `, ${late} late` : ''}. Next: <a href="${esc(href)}">${esc(next.title)}</a>${due.t ? `, ${esc(due.t.charAt(0).toLowerCase() + due.t.slice(1))}` : ''}.`);
    }
    paint();
    Study.onUser(paint);
  }

  // the test-prep bar (act-nav.js) puts itself first in <body>; the skip link has to come before it to be the first Tab stop
  const skipFirst = () => { const s = document.querySelector('.skip'); if (s && document.body.firstElementChild !== s) document.body.prepend(s); };
  const start = () => { skipFirst(); entrance(); countUp(); scrollReveal(); firstStep(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
