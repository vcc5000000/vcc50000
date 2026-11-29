// VCC50000 · Tools UI: Property Analyzer, Portfolio Check and the hero dashboard.
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const t = (k, v) => VCC.i18n.t(k, v);
  const F = () => VCC.fmt;
  const SKEY = 'vcc-property', PKEY = 'vcc-portfolio', LKEY = 'vcc-levers';

  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const debounce = (fn, ms) => { let h; return (...a) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };

  // ---------- State ----------
  const savedP = load(SKEY);
  const state = {
    prop: Object.assign(clone(VCC.engine.EXAMPLE), savedP ? savedP.prop : {}),
    touched: new Set(savedP ? savedP.touched : []),
    override: savedP ? savedP.override || '' : '',
    tab: 'where',
    levers: Object.assign(clone(VCC.engine.LEVERS), load(LKEY) || {}),
    pf: Object.assign(clone(VCC.portfolio.EXAMPLE), (load(PKEY) || {}).pf || {}),
    pfTouched: new Set((load(PKEY) || {}).touched || []),
    A: null, G: null, PF: null
  };
  const persist = () => {
    store(SKEY, { prop: state.prop, touched: [...state.touched], override: state.override });
    store(LKEY, state.levers);
    store(PKEY, { pf: state.pf, touched: [...state.pfTouched] });
  };

  const EX_ES = 'Ejemplo · Casa unifamiliar 3 hab., Jacksonville';
  const dispName = (n) => (n === VCC.engine.EXAMPLE.name && VCC.i18n.lang === 'es' ? EX_ES : n);
  VCC.dispName = dispName;
  const tag = (kind) => `<span class="tag tag-${kind}">${t(kind === 'input' ? 'prov.input' : kind === 'est' ? 'prov.est' : 'prov.example')}</span>`;
  const routeName = (s, q) => (s === 'S4' ? t(q && q.mode === 'own' ? 's.S4own' : 's.S4buy') : t('s.' + s));
  const gradeBadge = (g, size) => `<div class="grade-badge ${size || ''}" data-g="${g}">${g}</div>`;

  // ---------- Analyzer: inputs ----------
  const FIELDS = [
    ['price', 'an.price', 1000], ['rent', 'an.rent', 25],
    ['closing', 'an.closing', 0.5, 'buy'], ['down', 'an.down', 1, 'buy'], ['loanBal', 'an.loan', 1000, 'own'],
    ['rate', 'an.rate', 0.1], ['term', 'an.term', 1],
    ['vac', 'an.vac', 0.5], ['mgmt', 'an.mgmt', 0.5], ['hoa', 'an.hoa', 10], ['ins', 'an.ins', 50],
    ['tax', 'an.tax', 0.05], ['maint', 'an.maint', 0.5], ['res', 'an.res', 0.5]
  ];
  const MORE = [['rg', 'an.rg', 0.25], ['ap', 'an.ap', 0.25], ['infl', 'an.infl', 0.25], ['sell', 'an.sell', 0.5]];
  const MARKETS = ['Miami', 'Fort Lauderdale', 'Orlando', 'Tampa', 'Jacksonville', 'Other Florida'];

  function fieldHTML([k, lbl, step, only]) {
    const p = state.prop;
    if (only && p.mode !== only) return '';
    return `<label class="fld"><span>${t(lbl)} ${tag(state.touched.has(k) ? 'input' : 'example')}</span>
      <input type="number" inputmode="decimal" name="${k}" value="${p[k]}" step="${step}" min="0" /></label>`;
  }

  function leverHTML() {
    const L = state.levers;
    const row = (s, k, lbl, mult) =>
      `<label class="fld fld-sm"><span>${routeName(s)} · ${lbl}</span><input type="number" step="1" data-lever="${s}.${k}" data-mult="${mult}" value="${Math.round((mult === 'up' ? L[s][k] - 1 : L[s][k]) * 1000) / 10}" /></label>`;
    return `<div class="fld-grid">
      ${row('S1', 'rm', '% rent', 'up')}${row('S1', 'capex', '% capex', 'pct')}${row('S1', 'valUp', '% value', 'pct')}
      ${row('S2', 'rm', '% rent', 'up')}${row('S2', 'vacAbs', '% vac.', 'pct')}${row('S2', 'mgmt', '% mgmt', 'pct')}
      ${row('S3', 'share', '% share', 'pct')}
    </div>`;
  }

  function renderAnalyzerInputs(root) {
    const p = state.prop;
    root.innerHTML = `
      <form class="tool-inputs card" id="anForm" autocomplete="off">
        <div class="tool-h"><h3>${t('an.inputs')}</h3><button type="button" class="btn btn-outline btn-sm" id="anReset">${t('an.reset')}</button></div>
        <div class="seg" role="radiogroup" aria-label="${t('an.mode')}">
          <button type="button" data-mode="buy" aria-pressed="${p.mode === 'buy'}">${t('an.buy')}</button>
          <button type="button" data-mode="own" aria-pressed="${p.mode === 'own'}">${t('an.own')}</button>
        </div>
        <label class="fld"><span>${t('an.name')}</span><input type="text" name="name" value="${F().esc(p.name)}" maxlength="80" /></label>
        <label class="fld"><span>${t('an.market')}</span><select name="market">${MARKETS.map((m) => `<option ${m === p.market ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
        <div class="fld-grid">${FIELDS.map(fieldHTML).join('')}</div>
        <label class="check"><input type="checkbox" name="str" ${p.str ? 'checked' : ''}/> <span>${t('an.str')}</span></label>
        <label class="check"><input type="checkbox" name="keep" ${p.keep ? 'checked' : ''}/> <span>${t('an.keep')}</span></label>
        <details><summary>${t('an.more')}</summary><div class="fld-grid">${MORE.map(fieldHTML).join('')}</div></details>
        <details><summary>${t('an.levers')}</summary>${leverHTML()}</details>
      </form>
      <div class="tool-out" id="anOut" aria-live="polite"></div>`;

    const form = root.querySelector('#anForm');
    const recompute = debounce(() => { persist(); renderAnalyzerOut(); renderDash(); }, 140);
    form.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.lever) {
        const [s, k] = el.dataset.lever.split('.');
        const v = Number(el.value) / 100;
        if (isFinite(v)) state.levers[s][k] = el.dataset.mult === 'up' ? 1 + v : v;
      } else if (el.name) {
        if (el.type === 'checkbox') state.prop[el.name] = el.checked;
        else if (el.type === 'number') { if (el.value === '') return; state.prop[el.name] = Number(el.value); }
        else state.prop[el.name] = el.value;
        if (el.type === 'number') {
          state.touched.add(el.name);
          const tg = el.closest('.fld').querySelector('.tag');
          if (tg) tg.outerHTML = tag('input');
        }
      }
      recompute();
    });
    form.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
      state.prop.mode = b.dataset.mode;
      if (state.prop.mode === 'own' && !state.prop.loanBal) state.prop.loanBal = Math.round(state.prop.price * 0.6 / 1000) * 1000;
      persist(); renderAnalyzer(); renderDash();
    }));
    root.querySelector('#anReset').onclick = () => {
      state.prop = clone(VCC.engine.EXAMPLE); state.touched = new Set(); state.override = '';
      state.levers = clone(VCC.engine.LEVERS);
      persist(); renderAnalyzer(); renderDash();
    };
  }

  // ---------- Analyzer: outputs ----------
  function gradeStrip(G, title) {
    const w = G.worst;
    return `<div class="grade-strip">
      ${gradeBadge(G.g, 'lg')}
      <div class="gs-main">
        <div class="gs-title"><strong>${title}</strong> <span>${t('g.' + G.g)} · ${t('g.score')} ${Math.round(G.total)}/100</span> ${tag('est')}</div>
        <div class="dims">${G.dims.map((d) => `<div class="dim"><span>${t(d.key)}</span><div class="bar"><i style="width:${d.s == null ? 0 : d.s}%" data-lvl="${d.s == null ? 'na' : VCC.grade.letter(d.s)}"></i></div><b>${d.s == null ? '—' : Math.round(d.s)}</b></div>`).join('')}</div>
        ${w ? `<div class="gs-worst">${t('g.pulls')} <b>${t(w.k)}</b></div>` : ''}
      </div>
    </div>`;
  }

  function kpis(A) {
    const R = A.R, f = F();
    const items = [
      ['k.cap', f.pct(R.cap), R.cap >= A.P.capMin / 100],
      ['k.coc', f.pct(R.coc), R.coc >= A.P.cocMin / 100],
      ['k.dscr', R.dscr === Infinity ? '∞' : f.num(R.dscr) + '×', R.dscr >= A.P.dscrMin],
      ['k.cf', f.usd(R.cfm), R.cfm >= 0],
      ['k.beocc', f.pct(R.beocc, 0), R.beocc <= A.P.beMax / 100],
      ['k.irr', f.pct(R.irr), R.irr != null && R.irr >= A.P.irrMin / 100]
    ];
    return `<div class="kpis">${items.map(([k, v, ok]) => `<div class="kpi ${ok ? 'ok' : 'bad'}"><span>${t(k)}</span><strong>${v}</strong><i>${ok ? '✓' : '✕'}</i></div>`).join('')}</div>`;
  }

  function pnlTable(A) {
    const y = A.sc.S0.rows[0], f = F();
    const rows = [
      ['pl.gpr', y.gpr], ['pl.vac', -y.vacL], ['pl.egi', y.egi, 'sub'],
      ['pl.mgmt', -y.mgmt], ['pl.hoa', -y.hoa], ['pl.ins', -y.ins], ['pl.tax', -y.tax], ['pl.maint', -y.maint], ['pl.res', -y.res],
      ['pl.noi', y.noi, 'sub'], ['pl.ds', -y.ds], ['pl.cf', y.cf, 'tot']
    ];
    return `<table class="tbl"><tbody>${rows.map(([k, v, c]) => `<tr class="${c || ''}"><td>${t(k)}</td><td>${f.usd(v)}</td><td>${f.usd(v / 12)}</td></tr>`).join('')}</tbody></table>`;
  }

  function threeLines(A, G) {
    const R = A.R, f = F(), P = A.P;
    const l1 = VCC.i18n.lang === 'es'
      ? `Escala: NOI de ${f.usd(R.noi)} al año sobre un valor de ${f.usdK(A.q.price)} (cap rate ${f.pct(R.cap)}).`
      : `Scale: NOI of ${f.usd(R.noi)} a year on a ${f.usdK(A.q.price)} value (cap rate ${f.pct(R.cap)}).`;
    const l2 = VCC.i18n.lang === 'es'
      ? `Rentabilidad: flujo de ${f.usd(R.cfm)} al mes y TIR a ${P.years} años de ${f.pct(R.irr)} frente a una meta de ${P.irrMin}%.`
      : `Return: ${f.usd(R.cfm)} cash flow a month and a ${P.years}-yr IRR of ${f.pct(R.irr)} against a ${P.irrMin}% target.`;
    const l3 = VCC.i18n.lang === 'es'
      ? `Datos: ${state.touched.size} de ${FIELDS.length + MORE.length} supuestos son tuyos; el resto son de ejemplo.`
      : `Data: ${state.touched.size} of ${FIELDS.length + MORE.length} assumptions are yours; the rest are example values.`;
    return `<ul class="three">${[l1, l2, l3].map((l) => `<li>${l}</li>`).join('')}</ul>`;
  }

  function risksTable(A) {
    const f = F();
    return `<table class="tbl tbl-risk"><thead><tr><th></th><th>${t('rk.loss')}</th><th>% NOI</th><th>${t('rk.months')}</th></tr></thead><tbody>
      ${A.risks.map((r) => `<tr><td><span class="lvl lvl-${r.lvl}"></span>${t(r.k)}</td><td>${f.usd(r.loss)}</td><td>${f.pct(r.pctNoi, 0)}</td><td>${r.months == null ? '—' : f.num(r.months, 1)}</td></tr>`).join('')}
      </tbody></table><p class="note">${t('rk.note')}</p>`;
  }

  function routesTable(A, chosen) {
    const f = F();
    const vals = A.eligible.map((s) => A.sc[s].npv);
    const max = Math.max(1, ...vals.map(Math.abs));
    return `<table class="tbl tbl-routes"><thead><tr><th></th><th>${t('k.npv')}</th><th>${t('k.irr')}</th><th>${t('k.prob')}</th></tr></thead><tbody>
      ${VCC.engine.ROUTES.map((s) => {
        const el = A.eligible.includes(s), sc = A.sc[s], mc = A.mc[s];
        const w = el ? (Math.abs(sc.npv) / max) * 50 : 0;
        return `<tr class="${s === chosen ? 'chosen' : ''} ${el ? '' : 'na'}">
          <td><b>${s}</b> ${routeName(s, A.q)}<small>${t(s === 'S4' ? (A.q.mode === 'own' ? 's.S4own.d' : 's.S4.d') : 's.' + s + '.d')}</small></td>
          <td class="npv"><div class="npvbar"><i class="${sc.npv < 0 ? 'neg' : ''}" style="width:${w}%"></i></div>${el ? f.usdK(sc.npv) : t('s.na')}</td>
          <td>${el && s !== 'S4' ? f.pct(sc.irr) : '—'}</td>
          <td>${el && mc ? f.pct(mc.p, 0) : '—'}</td></tr>`;
      }).join('')}</tbody></table>`;
  }

  function treeHTML(A) {
    return `<ol class="tree">${A.tree.path.map((s) => `<li><span>${t(s.k)}</span><b class="${s.ok ? 'yes' : 'no'}">${t(s.ok ? 't.yes' : 't.no')}</b></li>`).join('')}
      <li class="leaf"><span>→ ${t(A.tree.leaf)}</span></li></ol>`;
  }

  function chosenRoute(A) {
    if (state.override && A.eligible.includes(state.override)) return { r: state.override, src: VCC.i18n.lang === 'es' ? 'Ajuste manual del asesor' : 'Manual advisor override' };
    return { r: A.tree.route, src: (VCC.i18n.lang === 'es' ? 'Árbol de decisión' : 'Decision tree') + ` · ${t('an.version')} #${A.signature} · ${A.mc.runs} ${t('an.runs')}` };
  }

  function renderAnalyzerOut() {
    const out = document.getElementById('anOut');
    if (!out) return;
    let A;
    try { A = VCC.engine.analyze(state.prop, VCC.committee.J, state.levers); }
    catch (e) { console.error(e); out.innerHTML = `<div class="card"><p>Error: ${F().esc(e.message)}</p></div>`; return; }
    const G = VCC.grade.property(A);
    state.A = A; state.G = G;
    const C = chosenRoute(A);
    state.choice = C;
    state.threeHTML = threeLines(A, G);
    const f = F();

    const where = `
      <div class="panel-grid">
        <div class="card"><h4>${t('an.pnl')} ${tag('est')}</h4>${pnlTable(A)}</div>
        <div class="card"><h4>${t('an.three')}</h4>${threeLines(A, G)}
          <h4 class="mt">${t('an.risks')}</h4>${risksTable(A)}</div>
      </div>`;

    const agree = A.best === A.fit;
    const decide = `
      <div class="route-card">
        <div><span class="eyebrow-sm">${t('an.rec')}</span>
          <h3>${C.r} · ${routeName(C.r, A.q)}</h3>
          <p class="src">${C.src}</p></div>
        <div class="route-vs">
          <div><span>${t('an.best')}</span><b>${A.best} · ${routeName(A.best, A.q)}</b></div>
          <div><span>${t('an.fit')}</span><b>${A.fit} · ${routeName(A.fit, A.q)}</b></div>
          <p class="${agree ? 'agree' : 'disagree'}">${t(agree ? 'an.same' : 'an.diff')}</p>
        </div>
      </div>
      <div class="card"><h4>${t('an.routes')} ${tag('est')}</h4>${routesTable(A, C.r)}</div>
      <div class="panel-grid">
        <div class="card"><h4>${t('an.tree')}</h4>${treeHTML(A)}</div>
        <div class="card">
          <label class="fld"><span>${VCC.i18n.lang === 'es' ? 'Ajuste manual (opcional)' : 'Manual override (optional)'}</span>
            <select id="anOverride"><option value="">${VCC.i18n.lang === 'es' ? '— Usar el árbol —' : '— Use the tree —'}</option>
            ${A.eligible.map((s) => `<option value="${s}" ${state.override === s ? 'selected' : ''}>${s} · ${routeName(s, A.q)}</option>`).join('')}</select></label>
          <h4 class="mt">${t('an.kpi')}</h4><p>${t('kpi.' + C.r)}</p>
        </div>
      </div>
      <p class="note">${t('an.assump')}: ${t('an.limits')}</p>`;

    out.innerHTML = `
      ${gradeStrip(G, F().esc(dispName(A.q.name)))}
      ${kpis(A)}
      <div class="tabs" role="tablist">
        <button role="tab" data-tab="where" aria-selected="${state.tab === 'where'}">1 · ${t('an.where')}</button>
        <button role="tab" data-tab="decide" aria-selected="${state.tab === 'decide'}">2 · ${t('an.decide')}</button>
        <button type="button" class="btn btn-dark btn-sm" id="anBook">⬇ ${t('an.book')}</button>
      </div>
      <div class="tabpanel">${state.tab === 'where' ? where : decide}</div>`;

    out.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { state.tab = b.dataset.tab; renderAnalyzerOut(); }));
    const ov = out.querySelector('#anOverride');
    if (ov) ov.addEventListener('change', () => { state.override = ov.value; persist(); renderAnalyzerOut(); });
    out.querySelector('#anBook').addEventListener('click', () => VCC.book.print(A, G, C, state));

    if (VCC.plan) VCC.plan.refreshProperty();
    VCC.lastSummary = state.touched.size ? summaryText(A, G, C) : "";
  }

  function summaryText(A, G, C) {
    const f = F();
    return `${t('sum.title')}: ${dispName(A.q.name)} (${A.q.market}) · Grade ${G.g} (${Math.round(G.total)}/100) · ` +
      `${t('k.cap')} ${f.pct(A.R.cap)} · ${t('k.dscr')} ${A.R.dscr === Infinity ? '∞' : f.num(A.R.dscr)} · ${t('k.irr')} ${f.pct(A.R.irr)} · ` +
      `${t('an.rec')}: ${C.r} ${routeName(C.r, A.q)} · ${t('an.version')} #${A.signature}`;
  }

  function renderAnalyzer() {
    const root = document.getElementById('analyzerTool');
    if (!root) return;
    renderAnalyzerInputs(root);
    renderAnalyzerOut();
  }

  // ---------- Hero dashboard (always the example) ----------
  function renderDash() {
    const box = document.getElementById('dashGrade');
    if (!box) return;
    let A;
    try { A = VCC.engine.analyze(VCC.engine.EXAMPLE, VCC.committee.J, VCC.engine.LEVERS); } catch (e) { return; }
    const G = VCC.grade.property(A), f = F();
    box.querySelector('.grade-badge').outerHTML = gradeBadge(G.g);
    document.getElementById('dashName').textContent = dispName(A.q.name).replace(/^(Example|Ejemplo) · /, '');
    document.getElementById('dashRoute').textContent = `${t('g.' + G.g)} · ${t('an.rec')}: ${routeName(A.tree.route, A.q)}`;
    const vals = [f.pct(A.R.cap), f.pct(A.R.coc), A.R.dscr === Infinity ? '∞' : f.num(A.R.dscr) + '×', f.pct(A.R.irr)];
    document.querySelectorAll('#dashMetrics .metric strong').forEach((el, i) => { el.textContent = vals[i]; });
    const routes = A.eligible;
    const max = Math.max(1, ...routes.map((s) => Math.abs(A.sc[s].npv)));
    document.getElementById('dashBars').innerHTML = routes.map((s) => {
      const v = A.sc[s].npv, h = Math.max(2, (Math.abs(v) / max) * 100);
      return `<div class="db ${s === A.tree.route ? 'on' : ''}"><em>${f.usdK(v)}</em><i class="${v < 0 ? 'neg' : ''}" style="height:${h}%"></i><span>${s}</span></div>`;
    }).join('');
  }

  // ---------- Portfolio check ----------
  function renderPortfolio() {
    const root = document.getElementById('portfolioTool');
    if (!root) return;
    const p = state.pf;
    const fld = (k, lbl) => `<label class="fld"><span>${t(lbl)} ${tag(state.pfTouched.has(k) ? 'input' : 'example')}</span><input type="number" inputmode="decimal" min="0" step="1000" name="${k}" value="${p[k]}" /></label>`;
    root.innerHTML = `
      <form class="tool-inputs card" id="pfForm" autocomplete="off">
        <div class="tool-h"><h3>${t('pf.inputs')}</h3><button type="button" class="btn btn-outline btn-sm" id="pfReset">${t('an.reset')}</button></div>
        <span class="fld-l">${t('pf.profile')}</span>
        <div class="seg seg3">${['cons', 'bal', 'grow'].map((k) => `<button type="button" data-prof="${k}" aria-pressed="${p.profile === k}">${t('pf.' + k)}</button>`).join('')}</div>
        <div class="fld-grid">
          ${VCC.portfolio.CLASSES.map((c) => fld(c, 'pf.' + c)).join('')}
          ${fld('need', 'pf.need')}
          <label class="fld"><span>${t('pf.horizon')}</span><input type="number" min="1" max="50" step="1" name="horizon" value="${p.horizon}" /></label>
        </div>
      </form>
      <div class="tool-out" id="pfOut" aria-live="polite"></div>`;
    const form = root.querySelector('#pfForm');
    const recompute = debounce(() => { persist(); renderPortfolioOut(); }, 120);
    form.addEventListener('input', (e) => {
      const el = e.target; if (!el.name || el.value === '') return;
      p[el.name] = Number(el.value);
      if (el.name !== 'horizon' && !state.pfTouched.has(el.name)) {
        state.pfTouched.add(el.name);
        const tg = el.closest('.fld').querySelector('.tag'); if (tg) tg.outerHTML = tag('input');
      }
      recompute();
    });
    form.querySelectorAll('[data-prof]').forEach((b) => b.addEventListener('click', () => { p.profile = b.dataset.prof; persist(); renderPortfolio(); }));
    root.querySelector('#pfReset').onclick = () => { state.pf = clone(VCC.portfolio.EXAMPLE); state.pfTouched = new Set(); persist(); renderPortfolio(); };
    renderPortfolioOut();
  }

  function renderPortfolioOut() {
    const out = document.getElementById('pfOut');
    if (!out) return;
    const X = VCC.portfolio.analyze(state.pf);
    state.PF = X;
    if (!X) { out.innerHTML = `<div class="card"><p>${t('pf.empty')}</p></div>`; return; }
    const f = F();
    const bars = VCC.portfolio.CLASSES.map((c) => `<div class="alloc-row"><span>${t('pf.' + c)}</span>
        <div class="alloc"><i class="now" style="width:${X.w[c] * 100}%"></i><b class="tgt" style="left:${X.T[c] * 100}%"></b></div>
        <em>${f.pct(X.w[c], 0)} <small>/ ${f.pct(X.T[c], 0)}</small></em></div>`).join('');
    out.innerHTML = `
      ${gradeStrip(X.G, t('pf.total') + ' ' + f.usdK(X.total) + ' · ' + t('pf.' + state.pf.profile))}
      <div class="kpis">
        <div class="kpi"><span>${t('pf.ret')}</span><strong>${f.pct(X.ret)}</strong></div>
        <div class="kpi"><span>${t('pf.vol')}</span><strong>${f.pct(X.vol)}</strong></div>
        <div class="kpi"><span>${t('pf.bad')}</span><strong>${f.pct(X.bad)}</strong></div>
        <div class="kpi"><span>${t('pf.liq')}</span><strong>${f.pct(X.liqPct, 0)}</strong></div>
        <div class="kpi"><span>${t('pf.effn')}</span><strong>${f.num(X.effN, 1)}</strong></div>
      </div>
      <div class="panel-grid">
        <div class="card"><h4>${t('pf.now')} ▮ · ${t('pf.target')} ┃</h4>${bars}</div>
        <div class="card"><h4>${t('pf.next')}</h4><ol class="moves">${X.moves.map(([k, v]) => `<li>${t(k, v)}</li>`).join('')}</ol>
          <a class="btn btn-primary btn-sm mt" href="#contact">${t('cta.book')}</a></div>
      </div>
      <p class="note">${tag('est')} ${t('pf.cma')}</p>`;
    if (VCC.services) VCC.services.refresh();
    VCC.lastPortfolio = !state.pfTouched.size ? "" : `Portfolio ${f.usdK(X.total)} (${t('pf.' + state.pf.profile)}) · Grade ${X.G.g} (${Math.round(X.G.total)}/100) · ${t('pf.vol')} ${f.pct(X.vol)} · ${t('pf.next')}: ${t(X.moves[0][0], X.moves[0][1])}`;
  }

  function renderAll() { renderAnalyzer(); renderPortfolio(); renderDash(); if (VCC.services) VCC.services.render(); }

  VCC.tools = { renderAll, renderDash, get state() { return state; } };
})();
