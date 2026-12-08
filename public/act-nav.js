// Shared bar across the ACT prep pages: ACT home (/ACT/), switch section (English, Math, Reading, Speed reading) and level.
// To add a section, give it a path here; a section with path null shows as "soon". levels: false hides the Level 1 / Advanced switch.
(() => {
  const SECTIONS = [
    { name: 'English', path: '/ACT_ENG/' },
    { name: 'Math', path: '/ACT_MATH/' },
    { name: 'Reading', path: '/ACT_READ/' },
    { name: 'Speed reading', path: '/ACT_SPEED/', levels: false }
  ];
  const here = location.pathname.toLowerCase();
  const cur = SECTIONS.find(s => s.path && here.startsWith(s.path.toLowerCase()));
  const adv = here.includes('/advanced');
  const home = here === '/act/' || here === '/act' || here === '/act/index.html';

  const css = `
.actbar{background:var(--bg,#fff);border-bottom:1px solid var(--line,#d6dbf0);font:600 15px/1.3 Figtree,system-ui,sans-serif;color:var(--ink,#121420)}
.actbar-in{max-width:calc(1240px + 10vw);margin:0 auto;padding:8px max(5vw,16px);display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.actbar a.actbar-t{font-weight:800;border-color:transparent;padding-inline:10px}
.actbar nav{display:flex;flex-wrap:wrap;gap:6px}
.actbar-l{margin-left:auto}
.actbar a,.actbar .soon{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line,#d6dbf0);color:inherit;text-decoration:none;white-space:nowrap}
.actbar a:hover{border-color:var(--blue,#2340ff)}
.actbar a:focus-visible{outline:3px solid var(--blue,#2340ff);outline-offset:2px}
.actbar a[aria-current=page]{background:var(--blue,#2340ff);border-color:var(--blue,#2340ff);color:#fff}
.actbar .soon{color:var(--mut,#555c75);border-style:dashed}
.actbar .soon small{font-size:13px;font-weight:400}
@media(max-width:600px){.actbar-l{margin-left:0}}`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const sec = SECTIONS.map(s => s.path
    ? `<a href="${s.path}"${s === cur ? ' aria-current="page"' : ''}>${s.name}</a>`
    : `<span class="soon">${s.name} <small>soon</small></span>`).join('');
  const lvl = cur && cur.levels !== false
    ? `<nav class="actbar-l" aria-label="Level"><a href="${cur.path}"${adv ? '' : ' aria-current="page"'}>Level 1</a><a href="${cur.path}advanced/"${adv ? ' aria-current="page"' : ''}>Advanced</a></nav>`
    : '';
  const mount = () => {
  const bar = document.createElement('div');
  bar.className = 'actbar';
  bar.innerHTML = `<div class="actbar-in"><a class="actbar-t" href="/ACT/"${home ? ' aria-current="page"' : ''}>ACT home</a><nav aria-label="ACT sections">${sec}</nav>${lvl}</div>`;
  document.body.prepend(bar);
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
