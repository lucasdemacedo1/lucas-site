// Shared bar across the ACT and SSAT prep pages: exam home, switch section and level, tests, progress, and the sign-in chip.
// It also loads /study.js, which saves each answer to the signed-in student's account.
// To add a section, give it a path in SECTIONS below; a section with path null shows as "soon".
// levels: false hides the Level 1 / Advanced switch. The exam is picked from the URL (/SSAT... pages get the SSAT bar).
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
  const here = location.pathname.toLowerCase();
  const exam = here.startsWith('/ssat') ? 'SSAT' : here.startsWith('/sat') ? 'SAT' : 'ACT';
  const X = EXAMS[exam];
  const all = [...X.sections, ...X.tests];
  const cur = all.find(s => s.path && here.startsWith(s.path.toLowerCase()));
  const adv = here.includes('/advanced');
  const lec = here.includes('/lectures');
  const home = here === X.home.toLowerCase() || here === X.home.toLowerCase().slice(0, -1) || here === X.home.toLowerCase() + 'index.html';

  const css = `
.actbar{background:var(--bg,#fff);border-bottom:1px solid var(--line,#d6dbf0);font:600 15px/1.3 Figtree,system-ui,sans-serif;color:var(--ink,#121420)}
.actbar-in{max-width:calc(1240px + 10vw);margin:0 auto;padding:8px max(5vw,16px);display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.actbar a.actbar-t{font-weight:800;border-color:transparent;padding-inline:10px}
.actbar nav{display:flex;flex-wrap:wrap;gap:6px;border:0;position:static;background:none}
.actbar-r{margin-left:auto;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}
.actbar a,.actbar .soon{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line,#d6dbf0);color:inherit;text-decoration:none;white-space:nowrap}
.actbar a:hover{border-color:var(--blue,#2340ff)}
.actbar a:focus-visible{outline:3px solid var(--blue,#2340ff);outline-offset:2px}
.actbar a[aria-current=page]{background:var(--blue,#2340ff);border-color:var(--blue,#2340ff);color:#fff}
.actbar .soon{color:var(--mut,#555c75);border-style:dashed}
.actbar .soon small{font-size:13px;font-weight:400}
.actbar nav.actbar-x a{border-style:dashed}
.actbar nav.actbar-x a[aria-current=page]{border-style:solid}
@media(max-width:700px){.actbar-r{margin-left:0}.st-sub{display:none}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const link = s => s.path
    ? `<a href="${s.path}"${s === cur ? ' aria-current="page"' : ''}>${s.name}</a>`
    : `<span class="soon">${s.name} <small>soon</small></span>`;
  const lvl = cur && X.sections.includes(cur) && cur.levels !== false
    ? `<nav aria-label="Level"><a href="${cur.path}"${adv || lec ? '' : ' aria-current="page"'}>Level 1</a><a href="${cur.path}advanced/"${adv ? ' aria-current="page"' : ''}>Advanced</a>${cur.lectures ? `<a href="${cur.path}lectures/"${lec ? ' aria-current="page"' : ''}>Lectures</a>` : ''}</nav>`
    : '';
  const mount = () => {
    const bar = document.createElement('div');
    bar.className = 'actbar';
    bar.innerHTML = `<div class="actbar-in"><a class="actbar-t" href="${X.home}"${home ? ' aria-current="page"' : ''}>${exam} home</a>`
      + `<nav aria-label="${exam} sections">${X.sections.map(link).join('')}</nav>`
      + `<nav class="actbar-x" aria-label="${exam} tests">${X.tests.map(link).join('')}</nav>`
      + `<div class="actbar-r">${lvl}<div id="studyChip"></div></div></div>`;
    document.body.prepend(bar);
    if (window.Study) window.Study.chip();
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
