// VCC50000 · Portfolio check: allocation vs. profile, A–E grade and next move.
(function () {
  const VCC = (window.VCC = window.VCC || {});

  const CLASSES = ['us', 'intl', 'bond', 're', 'alt', 'cash'];
  // Generic long-term assumptions (estimates): expected return, volatility, liquid?
  const CMA = {
    us: [0.07, 0.16, true], intl: [0.075, 0.18, true], bond: [0.045, 0.06, true],
    re: [0.065, 0.12, false], alt: [0.07, 0.14, false], cash: [0.04, 0.01, true]
  };
  const CORR = {
    us: { us: 1, intl: 0.85, bond: 0.1, re: 0.5, alt: 0.5, cash: 0 },
    intl: { us: 0.85, intl: 1, bond: 0.1, re: 0.45, alt: 0.5, cash: 0 },
    bond: { us: 0.1, intl: 0.1, bond: 1, re: 0.2, alt: 0.1, cash: 0.1 },
    re: { us: 0.5, intl: 0.45, bond: 0.2, re: 1, alt: 0.4, cash: 0 },
    alt: { us: 0.5, intl: 0.5, bond: 0.1, re: 0.4, alt: 1, cash: 0 },
    cash: { us: 0, intl: 0, bond: 0.1, re: 0, alt: 0, cash: 1 }
  };
  const TARGETS = {
    cons: { us: 0.25, intl: 0.05, bond: 0.45, re: 0.15, alt: 0.0, cash: 0.10, vol: 0.07 },
    bal: { us: 0.40, intl: 0.10, bond: 0.25, re: 0.15, alt: 0.05, cash: 0.05, vol: 0.10 },
    grow: { us: 0.55, intl: 0.15, bond: 0.10, re: 0.12, alt: 0.05, cash: 0.03, vol: 0.14 }
  };
  const EXAMPLE = { profile: 'bal', horizon: 10, need: 30000, us: 420000, intl: 40000, bond: 60000, re: 0, alt: 0, cash: 180000 };

  function analyze(inp) {
    const amt = {}; let total = 0;
    CLASSES.forEach((c) => { amt[c] = Math.max(0, Number(inp[c]) || 0); total += amt[c]; });
    if (total <= 0) return null;
    const w = {}; CLASSES.forEach((c) => { w[c] = amt[c] / total; });
    const T = TARGETS[inp.profile] || TARGETS.bal;
    const ret = CLASSES.reduce((s, c) => s + w[c] * CMA[c][0], 0);
    let v2 = 0;
    CLASSES.forEach((a) => CLASSES.forEach((b) => { v2 += w[a] * w[b] * CMA[a][1] * CMA[b][1] * CORR[a][b]; }));
    const vol = Math.sqrt(v2);
    const bad = ret - 1.65 * vol;
    const hhi = CLASSES.reduce((s, c) => s + w[c] * w[c], 0);
    const effN = 1 / hhi;
    const liquid = CLASSES.reduce((s, c) => s + (CMA[c][2] ? amt[c] : 0), 0);
    const liqPct = liquid / total;
    const need = Math.max(0, Number(inp.need) || 0);
    const liqCover = need > 0 ? (liquid - amt.cash * 0) / need : Infinity;
    const cashCover = need > 0 ? amt.cash / need : amt.cash > 0 ? Infinity : 0;
    const drift = CLASSES.reduce((s, c) => s + Math.abs(w[c] - T[c]), 0) / 2;
    const volGap = Math.abs(vol - T.vol);
    const cashExcess = w.cash - T.cash;

    const pc = VCC.fmt.pct, nm = VCC.fmt.num;
    const G = VCC.grade.score([
      { key: 'pf.d.div', w: 25, items: [{ k: 'pf.effn', v: effN, a: [1.3, 3, 4.5], f: nm(effN, 1) }] },
      { key: 'pf.d.liq', w: 20, items: [{ k: 'pf.liq', v: liqPct, a: [0.3, 0.6, 0.85], f: pc(liqPct, 0) }] },
      { key: 'pf.d.risk', w: 20, items: [{ k: 'pf.vol', v: volGap, a: [0.08, 0.03, 0], f: pc(vol) }] },
      { key: 'pf.d.drift', w: 20, items: [{ k: 'pf.target', v: drift, a: [0.4, 0.15, 0.03], f: pc(drift, 0) }] },
      { key: 'pf.d.cash', w: 15, items: [{ k: 'pf.cash', v: cashCover === Infinity ? 99 : cashCover, a: [0.25, 1, 2], f: need > 0 ? nm(cashCover === Infinity ? 0 : cashCover, 1) + '×' : '—' },
                                         { k: 'pf.cash', v: cashExcess, a: [0.25, 0.08, 0], f: pc(w.cash, 0) }] }
    ]);
    // Cash use: two anchors in opposite directions (enough cash, not too much). Keep the lower.
    const cashDim = G.dims[4];
    if (cashDim.items.every((i) => i.s != null)) {
      cashDim.s = Math.min(cashDim.items[0].s, cashDim.items[1].s);
      let tw = 0, tot = 0; G.dims.forEach((d) => { if (d.s != null) { tw += d.w; tot += d.s * d.w; } });
      G.total = tot / tw; G.g = VCC.grade.letter(G.total);
    }

    const moves = [];
    if (vol > T.vol + 0.03) moves.push(['pf.mv.derisk']);
    if (need > 0 && liquid < need) moves.push(['pf.mv.liq']);
    if (drift > 0.15) {
      moves.push(['pf.mv.reb', { x: VCC.fmt.usdK(drift * total) }]);
    }
    if (w.re < T.re - 0.05) moves.push(['pf.mv.re']);
    if (cashExcess > 0.1 && (need === 0 || amt.cash > 2 * need)) moves.push(['pf.mv.cash']);
    if (!moves.length) moves.push(['pf.mv.keep']);

    return { amt, total, w, T, ret, vol, bad, effN, liqPct, liquid, need, drift, G, moves };
  }

  VCC.portfolio = { CLASSES, TARGETS, EXAMPLE, analyze };
})();
