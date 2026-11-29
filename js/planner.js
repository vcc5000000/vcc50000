// VCC50000 · Planner engine (no page code): investor profile, model portfolios and
// projections by investment type plus the aggregate.
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const TYPES = ['us', 'intl', 'bond', 're', 'alt', 'trade', 'cash'];
  const HORIZONS = [1, 3, 5, 10];
  const MAXY = 10;

  // Generic long-term assumptions (estimates, editable): compound return and volatility, % a year.
  const ASSUME = {
    us: { ret: 7, vol: 16 }, intl: { ret: 7.5, vol: 18 }, bond: { ret: 4.5, vol: 6 }, re: { ret: 6.5, vol: 12 },
    alt: { ret: 7, vol: 14 }, trade: { ret: 4, vol: 20 }, cash: { ret: 4, vol: 1 }
  };
  const C = { us: [1, .85, .1, .5, .5, .3, 0], intl: [.85, 1, .1, .45, .5, .3, 0], bond: [.1, .1, 1, .2, .1, 0, .1], re: [.5, .45, .2, 1, .4, .1, 0], alt: [.5, .5, .1, .4, 1, .2, 0], trade: [.3, .3, 0, .1, .2, 1, 0], cash: [0, 0, .1, 0, 0, 0, 1] };

  // ---------- 1. Profile ----------
  const QUESTIONS = {
    objective: 4, loss: 4, horizon: 4, emergency: 3, income: 3, share: 3, liquidity: 3
  };
  const EXP = { Beginner: 0, Intermediate: 1, Advanced: 2 };

  // Final level = the lower of willingness and capacity to take risk, then hard caps.
  function profile(base, a) {
    const missing = [];
    if (!base.client) missing.push('client');
    if (!base.interest.length) missing.push('interest');
    if (!(base.experience in EXP)) missing.push('experience');
    Object.keys(QUESTIONS).forEach((k) => { if (!(a[k] >= 0 && a[k] < QUESTIONS[k])) missing.push(k); });
    if (missing.length) return { done: false, missing, total: 10 };
    const tolerance = (a.objective + a.loss + EXP[base.experience] * 1.5) / 9;
    const capacity = (a.horizon + a.emergency + a.income + a.share + a.liquidity) / 11;
    const lv = (x) => Math.min(4, Math.floor(x * 5));
    let level = Math.min(lv(tolerance), lv(capacity));
    const caps = [];
    if (a.horizon === 0) caps.push('horizon');
    if (a.emergency === 0) caps.push('emergency');
    if (a.liquidity === 0) caps.push('liquidity');
    const capped = caps.length > 0 && level > 1;
    if (caps.length) level = Math.min(level, 1);
    return { done: true, level, tolerance, capacity, limiter: tolerance < capacity ? 'tolerance' : capacity < tolerance ? 'capacity' : 'equal', caps, capped };
  }

  // ---------- 2. Portfolios ----------
  const MODELS = [
    { us: 8, intl: 2, bond: 50, re: 10, alt: 0, trade: 0, cash: 30 },
    { us: 20, intl: 5, bond: 45, re: 15, alt: 0, trade: 0, cash: 15 },
    { us: 35, intl: 10, bond: 30, re: 15, alt: 4, trade: 0, cash: 6 },
    { us: 47, intl: 13, bond: 16, re: 16, alt: 5, trade: 0, cash: 3 },
    { us: 55, intl: 18, bond: 5, re: 14, alt: 6, trade: 0, cash: 2 }
  ];
  function model(level, base, a) {
    const w = Object.assign({}, MODELS[level]);
    const shift = (from, to, x) => { const m = Math.min(x, w[from]); w[from] -= m; w[to] += m; };
    if ((base.client === 'Real Estate Buyer' || base.interest.includes('Florida Real Estate')) && a.liquidity > 0 && a.horizon > 0) shift(level >= 3 ? 'us' : 'bond', 're', 5);
    if (level >= 2 && base.experience !== 'Beginner' && (base.client === 'Active Trader' || base.interest.includes('Trading Strategies'))) shift('us', 'trade', 5);
    return w;
  }
  function scenarios(p, base, a) {
    const out = [];
    if (p.level > 0) out.push({ id: 'defensive', level: p.level - 1 });
    out.push({ id: 'base', level: p.level });
    if (p.level < 4) out.push({ id: 'growth', level: p.level + 1, above: true });
    return out.map((s) => Object.assign(s, { w: model(s.level, base, a) }));
  }
  function stats(w, A) {
    const tot = TYPES.reduce((s, k) => s + (w[k] || 0), 0);
    if (tot <= 0) return null;
    const x = TYPES.map((k) => (w[k] || 0) / tot);
    const ret = x.reduce((s, v, i) => s + v * A[TYPES[i]].ret / 100, 0);
    let v2 = 0;
    TYPES.forEach((k, i) => TYPES.forEach((m, j) => { v2 += x[i] * x[j] * A[k].vol * A[m].vol / 1e4 * C[k][j]; }));
    const illiquid = (w.re + w.alt) / tot;
    return { ret, vol: Math.sqrt(v2), bad: ret - 1.65 * Math.sqrt(v2), illiquid };
  }

  // ---------- 3. Projection ----------
  function chol() {
    const n = TYPES.length, M = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = C[TYPES[i]][j];
      for (let k = 0; k < j; k++) s -= M[i][k] * M[j][k];
      M[i][j] = i === j ? Math.sqrt(Math.max(1e-9, s)) : s / M[j][j];
    }
    return M;
  }
  const PATHS = 1500;
  let Z = null;
  function draws() {
    if (Z) return Z;
    let a = 20261128;
    const R = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const g = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
    const L = chol(), n = TYPES.length;
    Z = [];
    for (let p = 0; p < PATHS; p++) {
      const path = [];
      for (let t = 0; t < MAXY; t++) {
        const e = Array.from({ length: n }, g);
        path.push(L.map((row, i) => { let s = 0; for (let j = 0; j <= i; j++) s += row[j] * e[j]; return s; }));
      }
      Z.push(path);
    }
    return Z;
  }

  // Wealth multiple of the analyzed property if sold at the end of each year
  // (cash flows kept at the cash return; sale after selling costs and loan payoff).
  function propertyMultiples(prop, route, P, levers, cashRet) {
    const q = VCC.engine.norm(prop), out = [1];
    const rt = ['S0', 'S1', 'S2', 'S3'].includes(route) ? route : 'S0';
    let outlay = 0, p1 = null;
    for (let t = 1; t <= MAXY; t++) {
      const p = VCC.engine.project(q, rt, Object.assign({}, P, { years: t }), null, levers);
      p1 = p1 || p; outlay = -p.flows[0];
      if (!(outlay > 0)) return null;
      let fv = 0;
      for (let k = 1; k <= t; k++) fv += p.flows[k] * Math.pow(1 + cashRet, t - k);
      out.push(Math.max(0, fv / outlay));
    }
    return { m: out, outlay, route: rt, leverage: Math.min(3, q.price / (outlay / (p1.lev ? Math.max(0.05, p1.lev.share) : 1))) };
  }

  function quantile(a, q) { const s = Float64Array.from(a).sort(); const i = (s.length - 1) * q, l = Math.floor(i); return s[l] + (s[Math.min(l + 1, s.length - 1)] - s[l]) * (i - l); }

  // Annual money-weighted return of an initial amount plus mid-year contributions.
  function annualized(init, yearly, years, fv) {
    if (init + yearly <= 0 || fv <= 0) return fv <= 0 ? -1 : null;
    const f = (r) => { let s = init * Math.pow(1 + r, years); for (let k = 1; k <= years; k++) s += yearly * Math.pow(1 + r, years - k + 0.5); return s - fv; };
    let lo = -0.99, hi = 2;
    if (f(lo) > 0) return -1;
    for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }

  // plan: {w, amount, monthly, fee, infl, real, assume, propertyM?}
  function projectPlan(plan) {
    const tot = TYPES.reduce((s, k) => s + (plan.w[k] || 0), 0);
    if (Math.abs(tot - 100) > 0.05 || !(plan.amount + plan.monthly > 0)) return null;
    const A = plan.assume, types = TYPES.filter((k) => plan.w[k] > 0), Zs = draws();
    const infl = plan.real ? plan.infl / 100 : 0;
    const def = (t) => Math.pow(1 + infl, -t);
    const net = (k) => (A[k].ret - (k === 'cash' ? 0 : plan.fee)) / 100;
    const res = {}, idx = {};
    TYPES.forEach((k, i) => { idx[k] = i; });
    const totalPaths = Array.from({ length: MAXY + 1 }, () => new Float64Array(PATHS));
    types.forEach((k) => {
      const share = plan.w[k] / 100, init = plan.amount * share, yr = plan.monthly * 12 * share;
      const usesProp = k === 're' && plan.propertyM;
      const r = net(k), mu = Math.log(1 + r), vol = A[k].vol / 100;
      const central = [init], contributed = [init];
      let c = 0;
      for (let t = 1; t <= MAXY; t++) {
        c = c * (1 + r) + yr * Math.sqrt(1 + r);
        const base = usesProp ? init * plan.propertyM.m[t] : init * Math.pow(1 + r, t);
        central.push((base + c) * def(t));
        let paid = init; for (let j = 1; j <= t; j++) paid += yr * def(j - 0.5);
        contributed.push(paid);
      }
      const pv = usesProp ? vol * plan.propertyM.leverage : vol;
      const paths = Array.from({ length: MAXY + 1 }, () => new Float64Array(PATHS));
      for (let p = 0; p < PATHS; p++) {
        let x = init, acc = 0, noise = 0;
        paths[0][p] = init; totalPaths[0][p] += init;
        for (let t = 1; t <= MAXY; t++) {
          const z = Zs[p][t - 1][idx[k]], g = Math.exp(mu + vol * z);
          x *= g; acc = acc * g + yr * Math.sqrt(g); noise += pv * z;
          const v = ((usesProp ? init * plan.propertyM.m[t] * Math.exp(noise) : x) + acc) * def(t);
          paths[t][p] = v; totalPaths[t][p] += v;
        }
      }
      res[k] = pack(central, contributed, paths, init, yr, plan);
    });
    const sum = (f) => Array.from({ length: MAXY + 1 }, (_, t) => types.reduce((s, k) => s + res[k][f][t], 0));
    const total = pack(sum('central'), sum('contributed'), totalPaths, plan.amount, plan.monthly * 12, plan);
    return { types, res, total };
  }
  function pack(central, contributed, paths, init, yr, plan) {
    const o = { central, contributed, lo: paths.map((a) => quantile(a, 0.1)), hi: paths.map((a) => quantile(a, 0.9)), at: {} };
    HORIZONS.forEach((t) => {
      const v = central[t], paid = contributed[t];
      // Annual return is computed in nominal dollars, then deflated if needed.
      const infl = plan.real ? plan.infl / 100 : 0;
      const nom = annualized(init, yr, t, v * Math.pow(1 + infl, t));
      const n = paths[t].length; let under = 0;
      for (let i = 0; i < n; i++) if (paths[t][i] < paid) under++;
      o.at[t] = { value: v, paid, gain: v - paid, cum: paid > 0 ? v / paid - 1 : null, ann: nom == null ? null : (1 + nom) / (1 + infl) - 1, lo: o.lo[t], hi: o.hi[t], pLoss: under / n };
    });
    return o;
  }

  VCC.planner = { TYPES, HORIZONS, MAXY, PATHS, ASSUME, QUESTIONS, MODELS, profile, model, scenarios, stats, projectPlan, propertyMultiples, annualized };
})();
