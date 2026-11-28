// VCC50000 · Property engine: P&L, financing, five routes over the horizon,
// Monte Carlo probability of meeting the target and the conditional decision tree.
(function () {
  const VCC = (window.VCC = window.VCC || {});

  // Illustrative example (labeled "Example" everywhere it is shown).
  const EXAMPLE = {
    name: 'Example · 3BR single-family, Jacksonville', market: 'Jacksonville', mode: 'buy',
    price: 289000, closing: 3, down: 30, loanBal: 0, rate: 6.6, term: 30,
    rent: 2525, vac: 6, mgmt: 8, hoa: 0, ins: 3200, tax: 1.75, maint: 5, res: 4,
    rg: 3, ap: 3.5, infl: 3.5, sell: 7, str: false, keep: false
  };

  // Route levers (generic, editable in the UI).
  const LEVERS = {
    S0: { rm: 1, vacD: 0, vacAbs: null, mgmt: null, capex: 0, maintM: 1, insM: 1, valUp: 0, share: 1, partnerCapex: false },
    S1: { rm: 1.10, vacD: -0.01, vacAbs: null, mgmt: null, capex: 0.06, maintM: 0.85, insM: 1, valUp: 0.06, share: 1, partnerCapex: false },
    S2: { rm: 1.55, vacD: 0, vacAbs: 0.32, mgmt: 0.20, capex: 0.035, maintM: 1.3, insM: 1.15, valUp: 0, share: 1, partnerCapex: false },
    S3: { rm: 1.10, vacD: -0.01, vacAbs: null, mgmt: null, capex: 0.06, maintM: 0.85, insM: 1, valUp: 0.06, share: 0.5, partnerCapex: true }
  };
  const ROUTES = ['S0', 'S1', 'S2', 'S3', 'S4'];

  function norm(p) {
    const d = (x) => Number(x) / 100;
    return {
      ...p,
      price: Math.max(1, Number(p.price) || 0), rent: Math.max(0, Number(p.rent) || 0),
      hoa: Math.max(0, Number(p.hoa) || 0), ins: Math.max(0, Number(p.ins) || 0),
      loanBal: Math.max(0, Number(p.loanBal) || 0), term: Math.max(1, Number(p.term) || 30),
      closing: d(p.closing), down: Math.min(1, Math.max(0, d(p.down))), rate: d(p.rate), vac: d(p.vac), mgmt: d(p.mgmt),
      tax: d(p.tax), maint: d(p.maint), res: d(p.res), rg: d(p.rg), ap: d(p.ap), infl: d(p.infl), sell: d(p.sell)
    };
  }

  function financing(q) {
    const loan = q.mode === 'own' ? Math.min(q.loanBal, q.price) : q.price * (1 - q.down);
    const equity = q.mode === 'own' ? q.price - loan : q.price * q.down + q.price * q.closing;
    const i = q.rate / 12, n = Math.round(q.term * 12);
    const pmt = loan <= 0 ? 0 : i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
    return { loan, equity, pmt, i, n };
  }

  function balance(f, months) {
    if (f.loan <= 0 || months >= f.n) return 0;
    if (f.i === 0) return f.loan - f.pmt * months;
    const g = Math.pow(1 + f.i, months);
    return f.loan * g - (f.pmt * (g - 1)) / f.i;
  }

  const ZERO = { rg: 0, ap: 0, vac: 0, ins: 0, rmI: 1, rmS: 1 };

  function year(q, f, lev, t, r, route) {
    r = r || ZERO;
    const rmShock = route === 'S2' ? r.rmS : route === 'S0' ? 1 : r.rmI;
    const rent = q.rent * lev.rm * rmShock * Math.pow(1 + q.rg + r.rg, t - 1);
    const gpr = rent * 12;
    const vacR = Math.min(0.95, Math.max(0, (lev.vacAbs != null ? lev.vacAbs : q.vac + lev.vacD) + r.vac));
    const vacL = gpr * vacR;
    const egi = gpr - vacL;
    const mgmtR = lev.mgmt != null ? lev.mgmt : q.mgmt;
    const mgmt = egi * mgmtR;
    const g = Math.pow(1 + q.infl, t - 1);
    const hoa = q.hoa * 12 * g;
    const ins = q.ins * lev.insM * (1 + r.ins) * g;
    const tax = q.price * q.tax * g;
    const maint = gpr * q.maint * lev.maintM;
    const res = gpr * q.res;
    const opex = mgmt + hoa + ins + tax + maint + res;
    const noi = egi - opex;
    const ds = t * 12 <= f.n ? f.pmt * 12 : Math.max(0, f.n - (t - 1) * 12) * f.pmt;
    return { rent, gpr, vacR, vacL, egi, mgmtR, mgmt, hoa, ins, tax, maint, res, opex, noi, ds, cf: noi - ds };
  }

  function irr(flows) {
    let pos = false, neg = false;
    flows.forEach((c) => { if (c > 0) pos = true; if (c < 0) neg = true; });
    if (!pos || !neg) return null;
    const npvAt = (r) => flows.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
    let lo = -0.99, hi = 1.5, flo = npvAt(lo), fhi = npvAt(hi);
    if (flo * fhi > 0) return null;
    for (let k = 0; k < 80; k++) {
      const mid = (lo + hi) / 2, fm = npvAt(mid);
      if (flo * fm <= 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    return (lo + hi) / 2;
  }

  function project(q, route, P, r, levers) {
    const f = financing(q);
    const N = P.years, rate = P.irrMin / 100;
    if (route === 'S4') {
      const npv = q.mode === 'own' ? -q.price * q.sell : 0;
      return { route, npv, irr: null, flows: [], rows: [], equity0: f.equity, f };
    }
    const lev = (levers || LEVERS)[route];
    const capex = q.price * lev.capex;
    const s = lev.share;
    const c0 = -(s * f.equity + (lev.partnerCapex ? 0 : s * capex));
    const flows = [c0], rows = [];
    for (let t = 1; t <= N; t++) {
      const y = year(q, f, lev, t, r, route);
      rows.push(y);
      flows.push(s * y.cf);
    }
    const ap = q.ap + (r ? r.ap : 0);
    const V = q.price * (1 + lev.valUp) * Math.pow(1 + ap, N);
    const sale = V * (1 - q.sell) - balance(f, N * 12);
    flows[N] += s * sale;
    const npv = flows.reduce((acc, c, t) => acc + c / Math.pow(1 + rate, t), 0);
    return { route, npv, irr: irr(flows), flows, rows, sale: s * sale, value: V, equity0: -c0, capex, f, lev };
  }

  // Seeded RNG so the same inputs always give the same probabilities.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function monteCarlo(q, P, levers, runs) {
    runs = runs || 400;
    const R = rng(hash(JSON.stringify(q) + JSON.stringify(P) + JSON.stringify(levers || LEVERS)));
    const gauss = () => { const u = 1 - R(), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const target = P.irrMin / 100;
    const hits = { S0: 0, S1: 0, S2: 0, S3: 0 }, valid = { S0: 0, S1: 0, S2: 0, S3: 0 };
    const irrs = { S0: [], S1: [], S2: [], S3: [] };
    for (let k = 0; k < runs; k++) {
      const r = {
        rg: gauss() * 0.015,
        ap: gauss() * 0.03,
        vac: -0.02 + R() * 0.08,
        ins: Math.max(-0.1, 0.1 + gauss() * 0.25),
        rmI: 1 + gauss() * 0.04,
        rmS: Math.max(0.5, 1 + gauss() * 0.15)
      };
      ['S0', 'S1', 'S2', 'S3'].forEach((s) => {
        const p = project(q, s, P, r, levers);
        valid[s]++;
        if (p.irr != null) irrs[s].push(p.irr);
        if (p.irr != null && p.irr >= target) hits[s]++;
      });
    }
    const out = {};
    Object.keys(hits).forEach((s) => {
      const a = irrs[s].slice().sort((x, y) => x - y);
      out[s] = { p: hits[s] / valid[s], p10: a.length ? a[Math.floor(a.length * 0.1)] : null, p90: a.length ? a[Math.floor(a.length * 0.9)] : null };
    });
    out.runs = runs;
    return out;
  }

  function ratios(q, P, base, mc) {
    const y = base.rows[0], f = base.f;
    const gpr = y.gpr;
    const beocc = gpr > 0 ? (y.hoa + y.ins + y.tax + y.maint + y.res + y.ds) / (gpr * (1 - y.mgmtR)) : null;
    const denom = 12 * ((1 - y.vacR) * (1 - y.mgmtR) - q.maint - q.res);
    const berent = denom > 0 ? (y.hoa + y.ins + y.tax + y.ds) / denom : null;
    return {
      noi: y.noi, cf: y.cf, cfm: y.cf / 12, equity: f.equity, loan: f.loan,
      cap: y.noi / q.price,
      coc: f.equity > 0 ? y.cf / f.equity : null,
      exp: y.egi > 0 ? y.opex / y.egi : null,
      rtp: q.rent / q.price,
      dscr: y.ds > 0 ? y.noi / y.ds : Infinity,
      cf100: f.equity > 0 ? y.cf / 12 / (f.equity / 100000) : null,
      beocc, berent,
      shock: y.noi > 0 ? (0.4 * y.ins) / y.noi : 1,
      irr: base.irr, prob: mc.S0.p,
      ltv: f.loan / q.price
    };
  }

  function risks(q, base) {
    const y = base.rows[0];
    const keep = 1 - y.mgmtR;
    const list = [
      ['rk.ins', 0.4 * y.ins, 'high'],
      ['rk.tax', 0.25 * y.tax, 'med'],
      ['rk.hoa', q.hoa > 0 ? y.hoa : null, 'med'],
      ['rk.rent', 0.1 * y.egi * keep, 'med'],
      ['rk.vac', 0.08 * y.gpr * keep, 'med'],
      ['rk.repair', 0.025 * q.price, 'low']
    ].map(([k, loss, lvl]) => ({
      k, loss, lvl,
      pctNoi: loss == null ? null : y.noi > 0 ? loss / y.noi : null,
      months: loss == null ? null : y.noi > 0 ? loss / (y.noi / 12) : null
    }));
    return list.sort((a, b) => (b.loss || 0) - (a.loss || 0));
  }

  // Conditional tree, same pattern as the institutional version:
  // thresholds → improve → change strategy → partner → binding constraint → exit.
  function decide(q, P, sc, mc, R) {
    const pMin = P.pMin / 100, path = [];
    const add = (k, ok) => { path.push({ k, ok }); return ok; };
    const meetsBase = (r) => r.cap >= P.capMin / 100 && r.dscr >= P.dscrMin;
    const y1 = (s) => sc[s].rows[0];
    const ok1 = (s) => { const y = y1(s); return y.noi / q.price >= P.capMin / 100 && (y.ds > 0 ? y.noi / y.ds : Infinity) >= P.dscrMin; };

    if (add('t.q1', meetsBase(R)) && add('t.q2', mc.S0.p >= pMin)) {
      const better = sc.S1.npv > sc.S0.npv && mc.S1.p >= pMin;
      add('t.q3', better);
      return { leaf: better ? 'leaf.holdimp' : 'leaf.hold', route: better ? 'S1' : 'S0', path };
    }
    if (add('t.q3', ok1('S1') && mc.S1.p >= pMin && sc.S1.npv > sc.S0.npv)) return { leaf: 'leaf.improve', route: 'S1', path };
    if (q.str && add('t.q4', ok1('S2') && mc.S2.p >= pMin && sc.S2.npv > sc.S0.npv)) return { leaf: 'leaf.str', route: 'S2', path };
    if (add('t.q5', mc.S3.p >= pMin && sc.S3.npv > 0)) return { leaf: 'leaf.partner', route: 'S3', path };
    if (add('t.q6', !!q.keep)) {
      const opts = ['S0', 'S1', 'S3'].concat(q.str ? ['S2'] : []);
      const best = opts.reduce((a, b) => (sc[b].npv > sc[a].npv ? b : a));
      return { leaf: 'leaf.keepbest', route: best, path };
    }
    return { leaf: 'leaf.exit', route: 'S4', path };
  }

  function analyze(input, P, levers) {
    const q = norm(input);
    const sc = {};
    ROUTES.forEach((s) => { sc[s] = project(q, s, P, null, levers); });
    const mc = monteCarlo(q, P, levers);
    const R = ratios(q, P, sc.S0, mc);
    const eligible = ROUTES.filter((s) => s !== 'S2' || q.str);
    const best = eligible.reduce((a, b) => (sc[b].npv > sc[a].npv ? b : a));
    const cands = eligible.filter((s) => s !== 'S4' && sc[s].npv >= 0);
    let fit = 'S4';
    if (cands.length) {
      const top = cands.reduce((a, b) => (mc[b].p > mc[a].p || (mc[b].p === mc[a].p && sc[b].npv > sc[a].npv) ? b : a));
      if (mc[top].p >= P.pMin / 100) fit = top;
    }
    const tree = decide(q, P, sc, mc, R);
    return { q, P, sc, mc, R, eligible, best, fit, tree, risks: risks(q, sc.S0), signature: VCC.committee.signature() };
  }

  VCC.engine = { EXAMPLE, LEVERS, ROUTES, analyze, norm, financing, project, irr };
})();
