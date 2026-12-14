// SAT student-produced response ("type your answer") checking, shared by the SAT math drills and the SAT diagnostic.
// It follows the College Board's entry rules: up to 5 characters for a positive answer and 6 for a negative one,
// fractions or decimals (no mixed numbers, %, $ or commas), and a decimal that doesn't end may be cut off or rounded,
// but only if it fills the space: for 2/3, .6666 .6667 0.666 0.667 all count, .66 and 0.67 don't.
// accepted: a list of exact answers as strings ('7/2', '-3', '12.5'); any one of them counts.
window.SPR = (() => {
  const RX = /^-?(\d+|\d*\.\d+|\d+\.|\d+\/\d+)$/;
  function parse(s) {
    s = String(s ?? '').trim().replace(/\s+/g, '');
    if (!s) return { err: '' };
    if (/[%$,]/.test(s)) return { err: 'Leave out %, $ and commas: type the number only.' };
    if (/^-?\d+\s*\d+\/\d+$/.test(s)) return { err: 'Write a mixed number as an improper fraction (7/2, not 3 1/2).' };
    if (!RX.test(s)) return { err: 'Type a whole number, a decimal like 2.5, or a fraction like 7/2.' };
    const neg = s.startsWith('-');
    if (s.length > (neg ? 6 : 5)) return { err: `That's too long: the answer box holds ${neg ? 6 : 5} characters${neg ? ' including the minus sign' : ''}. Use a fraction or round the decimal.` };
    let v;
    if (s.includes('/')) { const [a, b] = s.replace('-', '').split('/').map(Number); if (!b) return { err: "A fraction can't have 0 on the bottom." }; v = a / b; if (neg) v = -v; }
    else v = Number(s);
    return { v, s };
  }
  function check(input, accepted) {
    const p = parse(input);
    if (p.v == null || !isFinite(p.v)) return false;
    return accepted.some(a => {
      const e = parse(a).v;
      if (Math.abs(p.v - e) < 1e-9) return true;
      // a cut-off or rounded decimal counts only when it fills the box
      return !p.s.includes('/') && Math.abs(p.v - e) < 0.001 && p.s.replace('-', '').length >= 5;
    });
  }
  const show = a => String(a).replace(/^-/, '−');
  return { parse, check, show };
})();
