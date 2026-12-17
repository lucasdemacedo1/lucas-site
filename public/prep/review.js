// Spaced review: questions she got wrong come back later, as different questions on the same skill.
// Used by the review slide in live classes (/live/ and /tutor/live/) and the "Review your misses" card on /me/.
// Needs window.SSAT_BANK (/prep/ssat-bank.js) and window.LESSONS (/live/lessons.js) loaded first.
// Nothing about a student is stored here: her answers come from GET /api/review when a page asks for them.
//
// The rules:
//   a topic is "open" when she has missed a question in it and has not since got questions in it right on 2 different days;
//   open topics are ranked by misses, recent misses counting most (a miss counts half as much each week);
//   for each topic the picker serves a question she has not missed: one she has never seen first, then ones she got
//   right longest ago, then a question on the same broader skill; the exact question she missed only if nothing else exists.
window.Review = (() => {
  const DAY = 864e5;
  const SKIP = new Set(['', 'Guessing strategy', 'Pacing', 'Timed practice']); // strategy questions, not skills
  // analogy types are named differently on the drill pages and in live lessons
  const ANALOGY = { 'category & type': 'type & category', 'opposites & lack': 'opposites', 'function & use': 'tool & use', 'tool & user': 'tool & use' };
  // each fine topic belongs to a broader skill: the fallback when a topic has no other question
  const SKILL = {
    Algebra: ['Algebra', 'Equations', 'Exponents', 'Expressions', 'Inequalities', 'Symbol problems', 'Functions & tables', 'Number properties'],
    'Word problems': ['Word problems', 'Rates', 'Data & word problems'],
    'Fractions & percents': ['Fractions & percents', 'Fractions', 'Percents', 'Percent change', 'Ratios', 'Decimals'],
    'Number sense': ['Number sense', 'Estimation', 'Comparing numbers'],
    Geometry: ['Geometry', 'Angles', 'Area & perimeter', 'Circles', 'Coordinate geometry', 'Right triangles', 'Scale', 'Volume'],
    Data: ['Charts & tables', 'Counting', 'Mean, median, mode', 'Probability']
  };
  const SKILL_OF = {};
  for (const [k, v] of Object.entries(SKILL)) for (const t of v) SKILL_OF[t] = k;

  // { topic, skill } for a question or an answer row; null when it isn't a skill worth reviewing
  function norm(section, category, topic) {
    let t = String(topic || '').trim();
    if (SKIP.has(t)) return null;
    if (section === 'Verbal' && (category === 'Analogies' || /^Analogy:/i.test(t))) {
      const k = t.replace(/^Analogy:\s*/i, '').toLowerCase();
      return { topic: 'Analogy: ' + (ANALOGY[k] || k), skill: 'Verbal|Analogies' };
    }
    if (section === 'Verbal') return { topic: t, skill: 'Verbal|Synonyms' };
    if (section === 'Reading') return { topic: t, skill: 'Reading' };
    return { topic: t, skill: 'Quantitative|' + (SKILL_OF[t] || t) };
  }

  // ---------- every question that can be served, keyed by uid ----------
  // drill and diagnostic questions: their bank id (/ssat_quant/#26, /ssat/diagnostic/#1.4)
  // live questions: live:<lesson id>#<slide number>, or #<slide number>.<question number> inside a set (what the class logs)
  let POOL = null;
  function pool() {
    if (POOL) return POOL;
    POOL = new Map();
    const add = (uid, q, from) => {
      if (!q || !Array.isArray(q.ch) || q.a == null) return;
      const n = norm(q.section, q.category, q.topic);
      if (!n) return;
      POOL.set(uid, { uid, from, section: q.section, category: q.category, topic: q.topic, ntopic: n.topic, skill: n.skill, ctx: q.ctx || '', pass: q.pass || '', stem: q.stem || '', ch: q.ch, a: q.a, why: q.why || '' });
    };
    const B = window.SSAT_BANK;
    if (B) for (const q of B.qs) add(q.id, { ...q, pass: q.pass ? B.passages[q.pass] || '' : '' }, q.id.split('#')[0]);
    for (const l of Object.values(window.LESSONS || {})) {
      if (l.exam !== 'SSAT') continue;
      l.slides.forEach((s, i) => {
        if (s.type === 'mc') add(`live:${l.id}#${i + 1}`, s, 'live:' + l.id);
        if (s.type === 'set') s.qs.forEach((q, j) => add(`live:${l.id}#${i + 1}.${j + 1}`, q, 'live:' + l.id));
      });
    }
    return POOL;
  }

  // the uid of the question an answer row was for
  function uidOf(r) {
    const q = String(r.qref || '');
    if (q.includes('#')) return q; // review answers log the uid itself
    const src = String(r.source || '');
    return (src.startsWith('live:') ? src : src.toLowerCase()) + '#' + q;
  }
  const dayOf = ts => new Date(ts).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const ago = d => (d < 1 ? 'today' : d < 2 ? 'yesterday' : `${Math.floor(d)} days ago`);

  // rows: [{ ts, source, qref, section, category, topic, correct }] from /api/review
  function analyze(rows, now = Date.now()) {
    const T = new Map(), seen = new Map(), missed = new Set();
    const sorted = [...rows].sort((a, b) => a.ts - b.ts);
    for (const r of sorted) {
      const uid = uidOf(r);
      seen.set(uid, { ts: r.ts, correct: !!r.correct });
      if (!r.correct) missed.add(uid);
      const n = norm(r.section, r.category, r.topic);
      if (!n) continue;
      let t = T.get(n.topic);
      if (!t) T.set(n.topic, t = { topic: n.topic, skill: n.skill, section: r.section, misses: 0, score: 0, lastMiss: 0, last: 0, rightDays: new Set(), missedUids: new Set() });
      t.last = r.ts;
      if (!r.correct) {
        t.misses++; t.score += Math.pow(0.5, (now - r.ts) / (7 * DAY)); t.lastMiss = r.ts; t.rightDays = new Set(); t.missedUids.add(uid);
      } else if (t.lastMiss) t.rightDays.add(dayOf(r.ts));
    }
    const today = dayOf(now);
    const open = [...T.values()].filter(t => t.lastMiss && t.rightDays.size < 2)
      .map(t => ({ ...t, due: !t.rightDays.has(today), why: `missed ${t.misses === 1 ? 'once' : t.misses + ' times'}, last ${ago((now - t.lastMiss) / DAY)}${t.rightDays.size ? ', right once since' : ''}` }))
      .sort((a, b) => b.score - a.score || b.lastMiss - a.lastMiss);
    const taught = new Set(rows.filter(r => String(r.source || '').startsWith('live:')).map(r => r.source));
    return { open, seen, missed, taught };
  }

  // pick up to `count` questions. o: { count, now, lesson (current live lesson id: its questions are skipped),
  // exclude (uids not to serve), dueOnly (only topics not already practised today) }
  // returns { qs: [pool questions], why: [{ t: topic, r: reason, n: how many picked }] }
  function pick(rows, o = {}) {
    const count = o.count || 5, now = o.now || Date.now();
    const A = analyze(rows, now), P = pool();
    const exclude = new Set(o.exclude || []);
    // live questions only from classes she has had (so a review never spoils a later class), never from this one
    const usable = q => !exclude.has(q.uid) && (!q.from.startsWith('live:') || (A.taught.has(q.from) && q.from !== 'live:' + o.lesson));
    const topics = A.open.filter(t => !o.dueOnly || t.due);
    const rank = q => { const s = A.seen.get(q.uid); return s ? 1 + (1 - (now - s.ts) / (400 * DAY)) : Math.random() * 0.5; }; // never seen first, then right longest ago
    const queues = topics.map(t => {
      const all = [...P.values()].filter(usable);
      const fresh = all.filter(q => !A.missed.has(q.uid));
      const same = fresh.filter(q => q.ntopic === t.topic).sort((a, b) => rank(a) - rank(b));
      const near = fresh.filter(q => q.ntopic !== t.topic && q.skill === t.skill).sort((a, b) => rank(a) - rank(b));
      const again = all.filter(q => q.ntopic === t.topic && A.missed.has(q.uid)).sort((a, b) => (A.seen.get(a.uid) || {}).ts - (A.seen.get(b.uid) || {}).ts);
      return { t, list: [...same, ...near, ...(same.length + near.length ? [] : again)] };
    });
    const out = [], used = new Set(), why = new Map();
    let more = true;
    while (out.length < count && more) {
      more = false;
      for (const { t, list } of queues) {
        if (out.length >= count) break;
        while (list.length && used.has(list[0].uid)) list.shift();
        if (!list.length) continue;
        const q = list.shift();
        used.add(q.uid); out.push(q); more = true;
        const w = why.get(t.topic) || { t: t.topic, r: t.why, n: 0 };
        w.n++; why.set(t.topic, w);
      }
    }
    return { qs: out, why: [...why.values()], open: A.open };
  }

  // ---------- the live review slide ----------
  // { id, type: 'review', count: 5, title?, minutes? } in a lesson. The tutor's console picks the questions when the class
  // opens and saves their uids in the class state (state.review[slide id] = { uids, why }); both screens then show it as a set.
  function resolveSlide(s, st) {
    if (!s || s.type !== 'review') return s;
    const title = s.title || 'Review: questions you missed before';
    const saved = ((st || {}).review || {})[s.id];
    const base = { id: s.id, min: s.min, opt: s.opt, notes: s.notes, review: saved || null, count: s.count || 5 };
    if (!saved) return { ...base, type: 'content', title, html: '<p class="lead">Picking your review questions…</p>' };
    const qs = saved.uids.map(u => pool().get(u)).filter(Boolean);
    if (!qs.length) return { ...base, type: 'content', title, html: '<p class="lead">Nothing to review today: no missed topics are waiting. Nice work.</p>' };
    return { ...base, type: 'set', title, minutes: s.minutes || Math.max(3, Math.round(qs.length * 0.9)), qs };
  }
  function resolveLesson(lesson, st) {
    if (!lesson || !lesson.slides.some(s => s.type === 'review')) return lesson;
    return { ...lesson, slides: lesson.slides.map(s => resolveSlide(s, st)) };
  }

  return { norm, pool, uidOf, analyze, pick, resolveSlide, resolveLesson, dayOf };
})();
