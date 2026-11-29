// VCC50000 · A–E grade: ratios anchored on the thresholds (bad = 0, threshold = 60, good = 100).
(function () {
  const VCC = (window.VCC = window.VCC || {});

  function punt(v, b, t, g) {
    if (v == null || !isFinite(v)) {
      if (v === Infinity) return 100;
      return null;
    }
    const x = (v - b) / (t - b);
    const s = x <= 1 ? 60 * x : 60 + (40 * (v - t)) / (g - t);
    return Math.max(0, Math.min(100, s));
  }

  function letter(x) { const s = Math.round(x); return s >= 80 ? 'A' : s >= 65 ? 'B' : s >= 50 ? 'C' : s >= 35 ? 'D' : 'E'; }

  // dims: [{key, w, items:[{k, v, a:[bad,thr,good], fmt}]}]
  function score(dims) {
    let tw = 0, tot = 0, worst = null;
    const out = dims.map((d) => {
      const items = d.items.map((it) => {
        const s = punt(it.v, it.a[0], it.a[1], it.a[2]);
        if (s != null && (!worst || s < worst.s)) worst = { k: it.k, s };
        return Object.assign({}, it, { s });
      });
      const valid = items.filter((i) => i.s != null);
      const ds = valid.length ? valid.reduce((a, i) => a + i.s, 0) / valid.length : null;
      if (ds != null) { tw += d.w; tot += ds * d.w; }
      return { key: d.key, w: d.w, s: ds, items };
    });
    const total = tw ? tot / tw : 0;
    return { total, g: letter(total), dims: out, worst };
  }

  function property(A) {
    const P = A.P, R = A.R, pc = VCC.fmt.pct, nm = VCC.fmt.num, usd = VCC.fmt.usd;
    const cap = P.capMin / 100, coc = P.cocMin / 100, ex = P.expMax / 100, h = P.irrMin / 100, be = P.beMax / 100, pm = P.pMin / 100;
    return score([
      { key: 'd.prof', w: 25, items: [
        { k: 'r.cap', v: R.cap, a: [cap - 0.02, cap, cap + 0.03], f: pc(R.cap) },
        { k: 'r.coc', v: R.coc, a: [coc - 0.05, coc, coc + 0.06], f: pc(R.coc) } ] },
      { key: 'd.eff', w: 20, items: [
        { k: 'r.exp', v: R.exp, a: [ex + 0.2, ex, Math.max(0.05, ex - 0.15)], f: pc(R.exp) },
        { k: 'r.rtp', v: R.rtp, a: [0.005, 0.007, 0.01], f: pc(R.rtp, 2) } ] },
      { key: 'd.cash', w: 20, items: [
        { k: 'r.dscr', v: R.dscr, a: [1.0, P.dscrMin, P.dscrMin + 0.4], f: R.dscr === Infinity ? '∞' : nm(R.dscr) + '×' },
        { k: 'r.cf100', v: R.cf100, a: [-200, 200, 700], f: usd(R.cf100) } ] },
      { key: 'd.res', w: 20, items: [
        { k: 'r.beocc', v: R.beocc, a: [1.0, be, be - 0.2], f: pc(R.beocc) },
        { k: 'r.shock', v: R.shock, a: [0.3, 0.15, 0.05], f: pc(R.shock) } ] },
      { key: 'd.val', w: 15, items: [
        { k: 'r.irr', v: R.irr, a: [h - 0.05, h, h + 0.06], f: pc(R.irr) },
        { k: 'r.prob', v: R.prob, a: [0.2, pm, 0.85], f: pc(R.prob, 0) } ] }
    ]);
  }

  VCC.grade = { punt, letter, score, property };
})();
