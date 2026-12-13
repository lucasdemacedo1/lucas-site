// Shared code for live lessons: slide renderer, the drawing layer, and the connection to the server.
// Used by /live/ (the student follows) and /tutor/live/ (the tutor drives and sees a mirror of her screen).
window.Live = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LET = 'ABCDE';
  const INK = { S: '#2340ff', T: '#e8590c' }; // student blue, tutor orange
  const SEC = { verbal: { c: '#a3267f', name: 'Verbal' }, quant: { c: '#e2502b', name: 'Quantitative' }, reading: { c: '#1a67b5', name: 'Reading' } };
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
  const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const fmtRaw = x => (Number.isInteger(x) ? String(x) : x.toFixed(2).replace(/0$/, ''));
  const isQ = s => s && (s.type === 'mc' || s.type === 'set' || s.type === 'poll' || s.type === 'text');
  const inkKey = (slide, cur) => (slide.type === 'set' ? `${slide.id}#${cur || 0}` : slide.id);

  // ---------- slide renderer ----------
  // o: { role: 'student'|'tutor', resp, revealed, baseline, lesson, n, cur (set question), editing }
  function render(slide, o) {
    const r = o.resp || {};
    const f = R[slide.type] || R.content;
    return f(slide, o, r);
  }
  const head = (s, kick) => `${kick ? `<span class="kick">${kick}</span>` : ''}${s.title ? `<h2>${s.title}</h2>` : ''}`;
  const tut = o => o.role === 'tutor';

  function choices(q, o, r, chosen, opts = {}) {
    const rev = opts.revealed, multi = opts.multi;
    return `<div class="chs">${q.ch.map((c, i) => {
      const picked = multi ? (chosen || []).includes(i) : chosen === i;
      let cls = 'ch' + (multi ? ' multi' : '');
      if (rev && q.a != null) { if (i === q.a) cls += ' right'; else if (picked) cls += ' wrong'; }
      else if (picked) cls += ' pick';
      let tag = '';
      if (tut(o) && q.a === i && !rev) tag += '<span class="tag key">key</span>';
      if (tut(o) && picked) tag += `<span class="tag her">${r.submitted ? 'her answer' : 'her pick'}</span>`;
      return `<button type="button" class="${cls}" data-ch="${i}"${opts.locked ? ' disabled' : ''}><span class="l">${multi ? (picked ? '✓' : '') : LET[i]}</span><span>${c}</span>${tag}</button>`;
    }).join('')}</div>`;
  }
  function verdict(q, choice, skipped) {
    if (skipped || choice == null) return `<b class="v">Left blank</b>`;
    return choice === q.a ? `<b class="v ok">✓ Right</b>` : `<b class="v no">✗ The answer is ${LET[q.a]}</b>`;
  }

  const R = {
    title: (s, o) => `<div class="sl title"><span class="kick">${esc(o.lesson ? o.lesson.title.split('·')[0] : '')}</span><h2>${s.title}</h2><p>${s.sub || ''}</p></div>`,
    content: s => `<div class="sl">${head(s)}${s.html || ''}</div>`,
    board: s => `<div class="sl">${head(s)}${s.prompt ? `<div class="board-p">${s.prompt}</div>` : ''}<div class="work"><span>Whiteboard: grab the pen</span></div></div>`,

    mc: (s, o, r) => {
      const rev = !!o.revealed;
      const locked = tut(o) || !!r.submitted;
      let act = '';
      if (!tut(o)) {
        if (!r.submitted) act = `<button type="button" class="pri" data-act="submit"${r.choice == null && !r.skip ? ' disabled' : ''}>Submit</button>
          <button type="button" data-act="skip" class="${r.skip ? 'on' : ''}" title="On the real test, leave it blank if you can't rule out any choice">${r.skip ? 'Leaving it blank' : 'Leave blank'}</button>`;
        else if (!rev) act = `<span class="msg">Locked in${r.skip ? ' (left blank)' : ''}. Wait for Lucas to go over it.</span>`;
        else act = `<span class="msg ${r.skip ? '' : r.choice === s.a ? 'ok' : 'no'}">${r.skip ? 'You left it blank' : r.choice === s.a ? 'You got it!' : 'Not this time'}</span>`;
      } else {
        act = `<span class="msg">${r.submitted ? (r.skip ? 'She left it blank' : `She submitted ${LET[r.choice]}${r.choice === s.a ? ' ✓' : ' ✗'}`) : r.skip ? 'Leaning toward leaving it blank' : r.choice != null ? `Picking ${LET[r.choice]} (not submitted)` : 'No pick yet'}${r.ms ? ` · ${Math.round(r.ms / 1000)} s` : ''}</span>`;
      }
      return `<div class="sl">${head(s, esc(s.category || ''))}<div class="qgrid"><div class="qcol">
        ${s.ctx ? `<div class="ctx">${s.ctx}</div>` : ''}<p class="stem">${s.stem}</p>${choices(s, o, r, r.skip ? null : r.choice, { revealed: rev, locked })}
        <div class="qact">${act}</div></div>
        <div class="lv-side">${rev ? `<div class="why">${verdict(s, r.choice, r.skip || !r.submitted)}${s.why}</div>` : ''}<div class="work"><span>Scratch work</span></div></div></div></div>`;
    },

    poll: (s, o, r) => {
      const picks = r.picks || [];
      let act = '';
      if (!tut(o)) act = r.submitted ? `<span class="msg ok">Sent ✓</span>` : `<button type="button" class="pri" data-act="submit"${picks.length ? '' : ' disabled'}>Send</button>${s.multi ? '<span class="msg">Pick all that apply</span>' : ''}`;
      else act = `<span class="msg">${r.submitted ? 'Sent' : picks.length ? 'Choosing…' : 'No pick yet'}</span>`;
      return `<div class="sl">${head(s, 'Check-in')}<p class="stem">${s.stem}</p><div class="poll">${choices(s, o, r, s.multi ? picks : picks[0], { multi: s.multi, locked: tut(o) || r.submitted })}</div><div class="qact">${act}</div></div>`;
    },

    text: (s, o, r) => {
      const ro = tut(o) || r.submitted;
      const act = tut(o) ? `<span class="msg">${r.submitted ? 'Sent' : r.text ? 'Typing…' : 'Nothing yet'}</span>`
        : r.submitted ? `<span class="msg ok">Sent ✓</span><button type="button" data-act="edit">Edit</button>` : `<button type="button" class="pri" data-act="submit">Send</button>`;
      return `<div class="sl">${head(s, 'Your turn')}<p class="stem">${s.stem}</p>
        <textarea class="txt" data-text${ro ? ' readonly' : ''} placeholder="${esc(tut(o) ? 'Her answer shows here as she types' : s.placeholder || '')}">${esc(r.text || '')}</textarea><div class="qact">${act}</div></div>`;
    },

    set: (s, o, r) => {
      const ans = r.answers || {}, times = r.times || {};
      const cur = Math.min(s.qs.length - 1, Math.max(0, o.cur || 0));
      const q = s.qs[cur];
      const rev = !!o.revealed;
      const pal = s.qs.map((qq, i) => {
        const a = ans[i];
        let c = a == null ? '' : a === -1 ? 's' : 'a';
        if (rev && r.submitted) c = a == null || a === -1 ? 's' : a === qq.a ? 'y' : 'n';
        return `<button type="button" data-q="${i}" class="${c}${i === cur ? ' cur' : ''}">${i + 1}${tut(o) && times[i] ? `<small>${Math.round(times[i] / 1000)}s</small>` : ''}</button>`;
      }).join('');
      const a = ans[cur];
      const locked = tut(o) || !!r.submitted;
      const done = s.qs.filter((_, i) => ans[i] != null).length;
      let act = '';
      if (!tut(o)) {
        if (!r.submitted) act = `${cur < s.qs.length - 1 ? `<button type="button" class="pri" data-act="next">Next →</button>` : ''}
          <button type="button" data-act="skip" class="${a === -1 ? 'on' : ''}">${a === -1 ? 'Leaving it blank' : 'Leave blank'}</button>
          <button type="button" class="${cur === s.qs.length - 1 ? 'pri' : ''}" data-act="submit">Submit section (${done}/${s.qs.length})</button>`;
        else act = rev ? `<span class="msg">Tap a number to review each one</span>` : `<span class="msg">Submitted. Wait for Lucas to go over it.</span>`;
      } else {
        act = `<span class="msg">${r.submitted ? 'Submitted' : r.started ? `Working · ${done} of ${s.qs.length} answered` : 'Not started'}</span>`;
      }
      return `<div class="sl">${head(s)}<div class="qgrid"><div class="qcol"><div class="pal">${pal}</div>
        <p class="stem" style="margin-top:12px"><span class="mut">${cur + 1}.</span> ${q.stem}</p>${choices(q, o, r, a === -1 ? null : a, { revealed: rev && r.submitted, locked })}
        <div class="qact">${act}</div></div>
        <div class="lv-side">${rev && r.submitted ? `<div class="why">${verdict(q, a, a == null || a === -1)}${q.why}</div>` : ''}<div class="work"><span>Scratch work · question ${cur + 1}</span></div></div></div></div>`;
    },

    scores: (s, o) => {
      const b = o.baseline;
      if (!b || !b.sections) return `<div class="sl">${head(s)}<div class="empty-st">${tut(o) ? 'Load her score report (the Score report box on the right) to fill this slide.' : 'Your score report will show here.'}</div></div>`;
      const cards = ['verbal', 'quant', 'reading'].map(k => {
        const x = b.sections.find(y => y.key === k);
        if (!x) return '';
        const c = SEC[k].c, n = x.items || (x.right + x.wrong + x.blank);
        return `<div class="sc" style="--c:${c}"><h3>${esc(x.name || SEC[k].name)} <span class="pct">${ord(x.pct)} percentile</span></h3>
          <div class="num">${x.score}</div><div class="avg">Average 8th grader: ${x.avg}${x.range ? ` · your range ${esc(x.range)}` : ''}</div>
          <div class="bar"><i class="r" style="width:${pct(x.right, n)}%">${x.right}</i><i class="w" style="width:${pct(x.wrong, n)}%">${x.wrong}</i><i class="b" style="width:${pct(x.blank, n)}%">${x.blank || ''}</i></div></div>`;
      }).join('');
      const t = b.total;
      return `<div class="sl">${head(s, esc(b.test || 'Score report'))}<div class="scards">${cards}</div>
        <div class="legend"><span><i style="background:linear-gradient(90deg,#a3267f,#e2502b,#1a67b5)"></i>right</span><span><i style="background:#9aa0b4"></i>wrong</span><span><i></i>blank</span></div>
        ${t ? `<p class="totline">Total <b>${t.score}</b> · ${ord(t.pct)} percentile${t.avg ? ` <span class="mut">(average 8th grader: ${t.avg})</span>` : ''}</p>` : ''}${focus()}</div>`;
      function focus() { // the section with the lowest percentile is where the most points are
        const lo = [...b.sections].filter(y => SEC[y.key]).sort((p, q) => p.pct - q.pct)[0];
        if (!lo) return '';
        const hi = [...b.sections].filter(y => SEC[y.key]).sort((p, q) => q.pct - p.pct)[0];
        return `<p class="callout" style="--c:${SEC[lo.key].c}"><b>Most room to grow: ${esc(lo.name)}.</b> ${lo.blank ? `${lo.blank} of ${lo.items} questions were left blank, and a blank is worth 0. ` : ''}${hi && hi !== lo ? `${esc(hi.name)} is already a strength.` : ''}</p>`;
      }
    },

    breakdown: (s, o) => {
      const b = o.baseline;
      const x = b && b.sections && b.sections.find(y => y.key === s.section);
      if (!x) return `<div class="sl">${head(s)}<div class="empty-st">${tut(o) ? 'Load her score report to fill this slide.' : 'Your score report will show here.'}</div></div>`;
      const c = SEC[s.section].c;
      const ans = x.right + x.wrong;
      const raw = x.right - x.wrong / 4;
      const skipped = x.blank - (x.notReached || 0);
      const rows = (x.topics || []).map(t => {
        const a = t.right + t.wrong, p = pct(t.right, a);
        return `<tr><td>${esc(t.name)}</td><td class="n">${t.right}</td><td class="n">${t.wrong}</td><td class="n"><b>${t.blank}</b></td>
          <td><div class="acc"><div class="m"><i style="width:${p}%"></i></div><b>${a ? p + '%' : '—'}</b><span class="mut" style="font-size:17px">${t.right}/${a}</span></div></td></tr>`;
      }).join('');
      return `<div class="sl" style="--c:${c}">${head(s, esc(x.name))}<div class="bd"><div style="display:grid;gap:14px;align-content:start">
          <div class="stat"><b style="color:${c}">${pct(x.right, ans)}%</b><span>right when you answered (${x.right} of ${ans})</span></div>
          <div class="stat"><b>${x.blank}</b><span>left blank${x.blank ? ` (${skipped} skipped${x.notReached ? `, ${x.notReached} never reached` : ''})` : ''}</span></div>
          <div class="stat"><b>${fmtRaw(raw)}</b><span>raw score: ${x.right} − ${x.wrong} × ¼</span></div></div>
        <div><table><thead><tr><th>Topic</th><th class="n">Right</th><th class="n">Wrong</th><th class="n">Blank</th><th>Right when you answered</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`;
    }
  };
  // a slide nobody has seen: the whiteboard the tutor can pop up any time, the pause screen, and the quick check
  const special = {
    wb: { id: 'wb', type: 'board', title: 'Whiteboard' },
    pause: (who) => `<div class="sl pause"><h2>Eyes up here</h2><p>${esc(who)} paused the screen for a minute.</p></div>`,
    quick: (q, o, r) => {
      const kind = q.kind === 'text' ? 'text' : 'abcde';
      const ro = tut(o) || r.submitted;
      const act = tut(o) ? `<span class="msg">${r.submitted ? 'Sent' : 'Waiting…'}</span>` : r.submitted ? `<span class="msg ok">Sent ✓</span><button type="button" data-act="edit">Change</button>` : `<button type="button" class="pri" data-act="submit"${kind === 'abcde' && r.choice == null ? ' disabled' : ''}>Send</button>`;
      const body = kind === 'text' ? `<textarea class="txt" data-text${ro ? ' readonly' : ''}>${esc(r.text || '')}</textarea>`
        : `<div class="chs">${LET.split('').map((l, i) => `<button type="button" class="ch${r.choice === i ? ' pick' : ''}" data-ch="${i}"${ro ? ' disabled' : ''}><span class="l"></span>${l}</button>`).join('')}</div>`;
      return `<div class="sl"><span class="kick">Quick check</span><h2>${esc(q.prompt || 'Your answer?')}</h2><div class="quick">${body}</div><div class="qact">${act}</div></div>`;
    }
  };

  // ---------- results (for logging and the tutor's summary) ----------
  function logItems(slide, r, n) {
    if (slide.type === 'mc') return [{ q: String(n), section: slide.section, category: slide.category, topic: slide.topic, skipped: !!r.skip || r.choice == null, correct: r.choice === slide.a, chosen: r.choice == null ? '' : LET[r.choice], ms: r.ms }];
    if (slide.type === 'set') return slide.qs.map((q, i) => {
      const a = (r.answers || {})[i];
      return { q: `${n}.${i + 1}`, section: q.section, category: q.category, topic: q.topic, skipped: a == null || a === -1, correct: a === q.a, chosen: a == null || a === -1 ? '' : LET[a], ms: (r.times || {})[i] };
    });
    return [];
  }

  // ---------- stage: scales the 1280×800 slide into its box ----------
  function stage(box) {
    box.classList.add('stagebox');
    box.innerHTML = `<div class="stage"><div class="slot"></div><canvas class="ink"></canvas></div>`;
    const st = box.firstElementChild;
    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight;
      const k = Math.min(w / 1280, (h || w * 0.625) / 800);
      st.style.transform = `scale(${k})`;
      st.style.left = `${Math.max(0, (w - 1280 * k) / 2)}px`;
    };
    new ResizeObserver(fit).observe(box);
    fit();
    return { el: st, slot: st.querySelector('.slot'), canvas: st.querySelector('canvas'), fit };
  }

  // ---------- drawing layer ----------
  class Ink {
    constructor(canvas, who, send) {
      this.cv = canvas; this.who = who; this.send = send;
      this.strokes = new Map(); // cid -> {who, stroke, slide}
      this.live = new Map();
      this.slide = null; this.tool = null;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = 1280 * dpr; canvas.height = 800 * dpr;
      this.g = canvas.getContext('2d'); this.g.scale(dpr, dpr);
      this.cur = null; this.lastLive = 0;
      const pt = e => { const b = canvas.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * 1280 / b.width), Math.round((e.clientY - b.top) * 800 / b.height)]; };
      canvas.addEventListener('pointerdown', e => {
        if (!this.tool || this.slide == null) return;
        e.preventDefault(); canvas.setPointerCapture(e.pointerId);
        this.cur = { cid: Math.random().toString(36).slice(2, 12), stroke: { c: this.tool, w: this.tool === 'hi' ? 26 : 4, p: pt(e) } };
      });
      canvas.addEventListener('pointermove', e => {
        if (!this.cur) return;
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        for (const ev of evs) { const [x, y] = pt(ev); const p = this.cur.stroke.p; if (Math.abs(x - p[p.length - 2]) + Math.abs(y - p[p.length - 1]) >= 2) p.push(x, y); }
        this.redraw();
        if (Date.now() - this.lastLive > 70) { this.lastLive = Date.now(); this.send({ t: 'inkLive', slide: this.slide, cid: this.cur.cid, stroke: this.cur.stroke }); }
      });
      const end = () => {
        if (!this.cur) return;
        const c = this.cur; this.cur = null;
        if (c.stroke.p.length === 2) c.stroke.p.push(c.stroke.p[0] + 1, c.stroke.p[1]);
        this.strokes.set(c.cid, { who: this.who, stroke: c.stroke, slide: this.slide });
        this.mine.push(c.cid);
        this.send({ t: 'ink', slide: this.slide, cid: c.cid, stroke: c.stroke });
        this.redraw();
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      this.mine = [];
    }
    setTool(t) { this.tool = t; this.cv.parentElement.classList.toggle('drawing', !!t); }
    load(list) { this.strokes.clear(); this.mine = []; for (const s of list) { this.strokes.set(s.cid, { who: s.who, stroke: s.stroke, slide: s.slide }); if (s.who === this.who) this.mine.push(s.cid); } this.redraw(); }
    add(m) { this.live.delete(m.cid); this.strokes.set(m.cid, { who: m.who, stroke: m.stroke, slide: m.slide }); if (m.slide === this.slide) this.redraw(); }
    liveStroke(m) { this.live.set(m.cid, { who: m.who, stroke: m.stroke, slide: m.slide, at: Date.now() }); if (m.slide === this.slide) this.redraw(); }
    del(cids) { for (const c of cids) { this.strokes.delete(c); this.mine = this.mine.filter(x => x !== c); } this.redraw(); }
    show(slide) { if (this.slide !== slide) { this.slide = slide; this.cur = null; } this.redraw(); }
    undo() {
      const mineHere = [...this.strokes].filter(([, v]) => v.who === this.who && v.slide === this.slide).map(([k]) => k);
      const cid = mineHere.pop();
      if (!cid) return;
      this.del([cid]);
      this.send({ t: 'inkDel', slide: this.slide, cid });
    }
    clear(all) {
      const gone = [...this.strokes].filter(([, v]) => v.slide === this.slide && (all || v.who === this.who)).map(([k]) => k);
      this.del(gone);
      this.send({ t: 'inkDel', slide: this.slide, all: !!all });
    }
    count(slide, who) { let n = 0; for (const v of this.strokes.values()) if (v.slide === slide && (!who || v.who === who)) n++; return n; }
    redraw() {
      const g = this.g;
      g.clearRect(0, 0, 1280, 800);
      const now = Date.now();
      const draw = (who, s) => {
        const p = s.p; if (!p || p.length < 2) return;
        g.save();
        g.lineCap = g.lineJoin = 'round';
        g.lineWidth = s.w || 4;
        if (s.c === 'hi') { g.globalAlpha = 0.35; g.strokeStyle = '#ffcc00'; } else g.strokeStyle = INK[who] || '#222';
        g.beginPath(); g.moveTo(p[0], p[1]);
        for (let i = 2; i < p.length - 2; i += 2) { const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; g.quadraticCurveTo(p[i], p[i + 1], mx, my); }
        g.lineTo(p[p.length - 2], p[p.length - 1]);
        g.stroke(); g.restore();
      };
      for (const v of this.strokes.values()) if (v.slide === this.slide && v.stroke.c === 'hi') draw(v.who, v.stroke);
      for (const v of this.strokes.values()) if (v.slide === this.slide && v.stroke.c !== 'hi') draw(v.who, v.stroke);
      for (const [k, v] of this.live) { if (now - v.at > 8000) { this.live.delete(k); continue; } if (v.slide === this.slide) draw(v.who, v.stroke); }
      if (this.cur) draw(this.who, this.cur.stroke);
    }
  }

  // ---------- connection: WebSocket first, polling if it can't connect ----------
  class Conn {
    constructor(id, on) { this.id = id; this.on = on; this.ws = null; this.fails = 0; this.pollT = 0; this.closed = false; this.skew = 0; this.status = 'connecting'; }
    setStatus(s) { if (this.status !== s) { this.status = s; this.on.status && this.on.status(s); } }
    async start() { await this.resync(); if (!this.closed) this.open(); }
    async resync() {
      try {
        const d = await Study.api(`/live/${this.id}`);
        this.skew = d.now - Date.now();
        if (d.live.ended) { this.stop(); this.on.ended(d); return; }
        this.on.snapshot(d);
      } catch (e) { if (e.status === 404 || e.status === 403) { this.stop(); this.on.ended(null); } }
    }
    async open() {
      if (this.closed) return;
      let t;
      try { t = (await Study.api(`/live/${this.id}/ticket`, { method: 'POST' })).ticket; }
      catch (e) { if (e.status === 410) { this.stop(); this.on.ended(null); return; } return this.retry(); }
      let ws;
      try { ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/live/ws?t=${t}`); } catch { return this.retry(); }
      this.ws = ws;
      const opened = setTimeout(() => { if (ws.readyState !== 1) ws.close(); }, 8000);
      ws.onopen = () => {
        clearTimeout(opened); this.fails = 0; this.stopPoll(); this.setStatus('live');
        this.resync();
        clearInterval(this.ping); this.ping = setInterval(() => { try { ws.send('ping'); } catch {} }, 25000);
      };
      ws.onmessage = e => {
        if (e.data === 'pong') return;
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'ended') { this.stop(); this.on.ended(null); return; }
        if (m.t === 'err') { this.on.error && this.on.error(m.error); return; }
        this.on.msg(m);
      };
      ws.onclose = () => {
        clearTimeout(opened); clearInterval(this.ping);
        if (this.ws === ws) this.ws = null;
        if (this.closed) return;
        this.fails++;
        if (this.fails >= 2) this.startPoll(); else this.setStatus('reconnecting');
        this.retry();
      };
    }
    retry() { if (this.closed) return; clearTimeout(this.rt); this.rt = setTimeout(() => this.open(), Math.min(10000, 800 * 2 ** this.fails)); }
    startPoll() { this.setStatus('polling'); if (!this.pollT) this.pollT = setInterval(() => this.resync(), 1500); }
    stopPoll() { clearInterval(this.pollT); this.pollT = 0; }
    send(m) {
      if (this.closed) return;
      if (this.ws && this.ws.readyState === 1) { this.ws.send(JSON.stringify(m)); return; }
      if (m.t === 'inkLive') return;
      Study.api(`/live/${this.id}/act`, { method: 'POST', body: m }).then(() => { if (this.pollT) this.resync(); })
        .catch(e => { if (e.status === 410) { this.stop(); this.on.ended(null); } else this.on.error && this.on.error(e.message); });
    }
    stop() { this.closed = true; this.stopPoll(); clearTimeout(this.rt); clearInterval(this.ping); try { this.ws && this.ws.close(); } catch {} this.setStatus('ended'); }
    now() { return Date.now() + this.skew; }
  }

  return { esc, LET, INK, render, special, stage, Ink, Conn, logItems, isQ, inkKey, clock, ord, pct };
})();
