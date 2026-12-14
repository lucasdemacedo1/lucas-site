// Homework: what the tutor can assign, and how an assignment is shown (her /me/ page, the family page, /tutor/student/).
// Drill tabs check themselves off as she answers every question in the tab (the drill pages report progress);
// a diagnostic, an official test or a writing sample checks off when she submits it; a "task" she ticks off herself.
// Tab names must match the tab names on the drill pages exactly.
window.HW = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const drills = (exam, section, path, tabs) => tabs.map(tab => ({ kind: 'drill', exam, section, path, tab, title: `${section}: ${tab}` }));
  const CATALOG = {
    SSAT: [
      { group: 'Quantitative', items: drills('SSAT', 'Quantitative', '/SSAT_QUANT/', ['Number sense', 'Fractions & percents', 'Algebra', 'Geometry', 'Data & word problems', 'Timed set']) },
      { group: 'Verbal', items: drills('SSAT', 'Verbal', '/SSAT_VERBAL/', ['Synonyms: roots', 'Synonyms: vocabulary', 'Analogies', 'Harder analogies', 'Timed set']) },
      { group: 'Reading', items: drills('SSAT', 'Reading', '/SSAT_READ/', ['Main idea', 'Details & inference', 'Vocabulary & tone', 'Poetry']) },
      { group: 'Tests and writing', items: [
        { kind: 'test', exam: 'SSAT', path: '/SSAT/diagnostic/', title: 'SSAT diagnostic test' },
        { kind: 'writing', exam: 'SSAT', path: '/SSAT/writing/', title: 'Writing sample' }
      ] }
    ],
    SAT: [
      { group: 'Reading and Writing', items: drills('SAT', 'Reading and Writing', '/SAT_RW/', ['Words in context', 'Structure & purpose', 'Central ideas & evidence', 'Inferences', 'Boundaries', 'Form, structure & sense', 'Transitions', 'Notes questions', 'Timed set']) },
      { group: 'Math', items: drills('SAT', 'Math', '/SAT_MATH/', ['Algebra', 'Advanced math', 'Problem-solving & data', 'Geometry & trig', 'Type-in answers', 'Timed set']) },
      { group: 'Tests', items: [{ kind: 'test', exam: 'SAT', path: '/SAT/diagnostic/', title: 'SAT diagnostic test' }] }
    ],
    ACT: [
      { group: 'Math lectures', items: [ // tab = the lesson id in /live/lessons.js; checks off when every practice question is answered
        { kind: 'drill', exam: 'ACT', section: 'Math', path: '/ACT_MATH/lectures/', tab: 'act-math-1', label: 'Lecture 1: matrices, logs, sequences', title: 'Math lecture 1: matrices, logs and sequences' },
        { kind: 'drill', exam: 'ACT', section: 'Math', path: '/ACT_MATH/lectures/', tab: 'act-math-2', label: 'Lecture 2: numbers, complex, counting, functions', title: 'Math lecture 2: number types, complex numbers, counting, functions' }
      ] },
      { group: 'Tests', items: [{ kind: 'test', exam: 'ACT', path: '/ACT/diagnostic/', title: 'ACT diagnostic test' }] }
    ]
  };
  const HOME = { SSAT: [['Quantitative', '/SSAT_QUANT/'], ['Verbal', '/SSAT_VERBAL/'], ['Reading', '/SSAT_READ/'], ['Writing', '/SSAT/writing/']],
    SAT: [['Reading and Writing', '/SAT_RW/'], ['Math', '/SAT_MATH/'], ['Test-day tips', '/SAT/tips/']],
    ACT: [['English', '/ACT_ENG/'], ['Math', '/ACT_MATH/'], ['Reading', '/ACT_READ/'], ['Speed reading', '/ACT_SPEED/']] };
  const DRILL_PATH = { '/ssat_quant/': '/SSAT_QUANT/', '/ssat_verbal/': '/SSAT_VERBAL/', '/ssat_read/': '/SSAT_READ/', '/ssat/diagnostic/': '/SSAT/diagnostic/', '/ssat/writing/': '/SSAT/writing/', '/act/diagnostic/': '/ACT/diagnostic/', '/act_math/lectures/': '/ACT_MATH/lectures/',
    '/sat_rw/': '/SAT_RW/', '/sat_math/': '/SAT_MATH/', '/sat/diagnostic/': '/SAT/diagnostic/' };

  function link(h) {
    const base = DRILL_PATH[h.path] || h.path || '';
    if (h.kind === 'drill') return `${base}#${encodeURIComponent(h.tab)}`;
    if (h.kind === 'official') return `/SSAT/official/`;
    if (h.kind === 'writing') return base || '/SSAT/writing/';
    return base;
  }
  // dates are plain YYYY-MM-DD in Eastern time
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
  const addDays = (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const fmtDay = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  function due(h) {
    if (h.done_at) return { k: 'done', t: `Done ${new Date(h.done_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` };
    if (!h.due) return { k: '', t: 'No due date' };
    const t = today();
    if (h.due < t) return { k: 'late', t: `Was due ${fmtDay(h.due)}` };
    if (h.due === t) return { k: 'today', t: 'Due today' };
    if (h.due === addDays(t, 1)) return { k: 'soon', t: 'Due tomorrow' };
    return { k: '', t: `Due ${fmtDay(h.due)}` };
  }
  function progress(h) { // { got, of, text } or null
    const p = h.progress || {};
    if (h.kind === 'drill' && p.of) return { got: p.got, of: p.of, text: `${p.got} of ${p.of} answered${p.got ? ` · ${p.right} right` : ''}` };
    if (h.kind === 'official' && p.secs) { const n = Object.keys(p.secs).length; return { got: n, of: null, text: `${n} section${n === 1 ? '' : 's'} submitted` }; }
    if (h.kind === 'test' && h.done_at && p.total) return { got: p.right, of: p.total, text: `${p.right} of ${p.total} right` };
    return null;
  }
  const verb = h => (h.done_at ? 'Review' : (h.progress || {}).got ? 'Continue' : 'Start');
  return { esc, CATALOG, HOME, link, due, progress, verb, today, addDays, fmtDay };
})();
