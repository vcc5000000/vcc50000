// VCC50000 · 2-page A4 Book per property (print or save as PDF).
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const t = (k, v) => VCC.i18n.t(k, v);

  function routeName(s, q) { return s === 'S4' ? t(q.mode === 'own' ? 's.S4own' : 's.S4buy') : t('s.' + s); }

  function build(A, G, C, state) {
    const f = VCC.fmt, R = A.R, q = A.q, P = A.P, y = A.sc.S0.rows[0];
    const es = VCC.i18n.lang === 'es';
    const date = new Date().toLocaleDateString(es ? 'es-CO' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const head = (p) => `<header class="bk-head"><div class="bk-brand"><div class="brand-mark">V</div><div><b>VCC50000</b><span>${t('bk.title')}</span></div></div>
      <div class="bk-meta"><b>${f.esc(VCC.dispName(q.name))}</b><span>${f.esc(q.market)}, Florida · ${t(q.mode === 'own' ? 'an.own' : 'an.buy')} · ${t('bk.date')}: ${date}</span><span>${p}</span></div></header>`;
    const foot = (n) => `<footer class="bk-foot"><span>${t('bk.foot')}</span><span>${t('an.version')} #${A.signature} · ${n}/2</span></footer>`;

    const dims = G.dims.map((d) => `<div class="bk-dim"><span>${t(d.key)}</span><div class="bar"><i style="width:${d.s || 0}%" data-lvl="${d.s == null ? 'na' : VCC.grade.letter(d.s)}"></i></div><b>${d.s == null ? '—' : Math.round(d.s)}</b></div>`).join('');
    const kp = [
      ['k.cap', f.pct(R.cap)], ['k.coc', f.pct(R.coc)], ['k.dscr', R.dscr === Infinity ? '∞' : f.num(R.dscr) + '×'],
      ['k.cf', f.usd(R.cfm)], ['k.beocc', f.pct(R.beocc, 0)], ['k.irr', f.pct(R.irr)]
    ].map(([k, v]) => `<div class="bk-kpi"><span>${t(k)}</span><b>${v}</b></div>`).join('');

    const pnl = [
      ['pl.gpr', y.gpr], ['pl.vac', -y.vacL], ['pl.egi', y.egi, 1], ['pl.mgmt', -y.mgmt], ['pl.hoa', -y.hoa], ['pl.ins', -y.ins],
      ['pl.tax', -y.tax], ['pl.maint', -y.maint], ['pl.res', -y.res], ['pl.noi', y.noi, 1], ['pl.ds', -y.ds], ['pl.cf', y.cf, 1]
    ].map(([k, v, b]) => `<tr class="${b ? 'b' : ''}"><td>${t(k)}</td><td>${f.usd(v)}</td><td>${f.usd(v / 12)}</td></tr>`).join('');

    const inputs = [
      ['an.price', f.usd(q.price), 'price'], ['an.rent', f.usd(q.rent), 'rent'],
      q.mode === 'own' ? ['an.loan', f.usd(q.loanBal), 'loanBal'] : ['an.down', f.pct(q.down, 0), 'down'],
      ['an.rate', f.pct(q.rate, 2), 'rate'], ['an.vac', f.pct(q.vac, 0), 'vac'], ['an.ins', f.usd(q.ins), 'ins'],
      ['an.tax', f.pct(q.tax, 2), 'tax'], ['an.hoa', f.usd(q.hoa), 'hoa'], ['an.rg', f.pct(q.rg, 1), 'rg'], ['an.ap', f.pct(q.ap, 1), 'ap']
    ].map(([k, v, id]) => `<tr><td>${t(k)}</td><td>${v}</td><td><span class="tag tag-${state.touched.has(id) ? 'input' : 'example'}">${t(state.touched.has(id) ? 'prov.input' : 'prov.example')}</span></td></tr>`).join('');

    const risks = A.risks.map((r) => `<tr><td>${t(r.k)}</td><td>${f.usd(r.loss)}</td><td>${f.pct(r.pctNoi, 0)}</td></tr>`).join('');

    const routes = VCC.engine.ROUTES.map((s) => {
      const el = A.eligible.includes(s), sc = A.sc[s], mc = A.mc[s];
      return `<tr class="${s === C.r ? 'on' : ''}"><td><b>${s}</b> ${routeName(s, q)}</td><td>${el ? f.usdK(sc.npv) : t('s.na')}</td><td>${el && s !== 'S4' ? f.pct(sc.irr) : '—'}</td><td>${el && mc ? f.pct(mc.p, 0) : '—'}</td></tr>`;
    }).join('');

    const tree = A.tree.path.map((s) => `<li>${t(s.k)} <b class="${s.ok ? 'yes' : 'no'}">${t(s.ok ? 't.yes' : 't.no')}</b></li>`).join('') + `<li class="leaf">→ ${t(A.tree.leaf)}</li>`;

    const chosen = A.sc[C.r];
    const hoyCon = C.r === 'S4' ? '' : `<div class="bk-kpis bk-kpis3">
      <div class="bk-kpi"><span>${t('k.noi')} · ${t('s.S0')}</span><b>${f.usd(y.noi)}</b></div>
      <div class="bk-kpi"><span>${t('k.noi')} · ${C.r}</span><b>${f.usd(chosen.rows[0].noi * chosen.lev.share)}</b></div>
      <div class="bk-kpi"><span>${t('k.npv')} ${C.r} − S0</span><b>${f.usdK(chosen.npv - A.sc.S0.npv)}</b></div></div>`;


    return `
    <section class="bk-page">
      ${head(t('bk.p1'))}
      <div class="bk-grade"><div class="grade-badge lg" data-g="${G.g}">${G.g}</div>
        <div><b>${t('g.' + G.g)} · ${Math.round(G.total)}/100</b>${G.worst ? `<span>${t('g.pulls')} ${t(G.worst.k)}</span>` : ''}</div>
        <div class="bk-dims">${dims}</div></div>
      <div class="bk-kpis">${kp}</div>
      <div class="bk-cols">
        <div><h4>${t('an.pnl')}</h4><table class="bk-tbl"><thead><tr><th></th><th>/yr</th><th>/mo</th></tr></thead><tbody>${pnl}</tbody></table></div>
        <div><h4>${t('an.three')}</h4>${state.threeHTML || ''}
          <h4>${t('an.risks')}</h4><table class="bk-tbl"><tbody>${risks}</tbody></table><p class="bk-note">${t('rk.note')}</p></div>
      </div>
      <h4>${t('an.assump')}</h4>
      <table class="bk-tbl bk-inputs"><tbody>${inputs}</tbody></table>
      ${foot(1)}
    </section>
    <section class="bk-page">
      ${head(t('bk.p2'))}
      <div class="bk-route"><span>${t('an.rec')}</span><h2>${C.r} · ${routeName(C.r, q)}</h2><p>${C.src}</p>
        <p>${t('an.best')}: <b>${A.best} · ${routeName(A.best, q)}</b> · ${t('an.fit')}: <b>${A.fit} · ${routeName(A.fit, q)}</b> — ${t(A.best === A.fit ? 'an.same' : 'an.diff')}</p></div>
      ${hoyCon}
      <div class="bk-cols">
        <div><h4>${t('an.routes')}</h4><table class="bk-tbl"><thead><tr><th></th><th>${t('k.npv')}</th><th>${t('k.irr')}</th><th>${t('k.prob')}</th></tr></thead><tbody>${routes}</tbody></table>
          <p class="bk-note">${t('k.npv')} @ ${P.irrMin}% · ${P.years} ${es ? 'años' : 'years'} · ${A.mc.runs} ${t('an.runs')}</p></div>
        <div><h4>${t('an.tree')}</h4><ol class="bk-tree">${tree}</ol></div>
      </div>
      <div class="bk-cols">
        <div><h4>${t('an.miles')}</h4><ol class="bk-list"><li>${t('m.1')}</li><li>${t('m.2')}</li><li>${t('m.3')}</li><li>${t('m.4')}</li></ol></div>
        <div><h4>${t('bk.ask')}</h4><ol class="bk-list"><li>${t('bk.ask1')}</li><li>${t('bk.ask2')}</li><li>${t('bk.ask3')}</li></ol>
          <h4>${t('an.kpi')}</h4><p class="bk-kpi-goal">${t('kpi.' + C.r)}</p></div>
      </div>
      <h4>${t('an.assump')}</h4><p class="bk-note">${t('an.limits')}</p>
      ${foot(2)}
    </section>`;
  }

  function print(A, G, C, state) {
    const el = document.getElementById('book');
    el.innerHTML = build(A, G, C, state);
    document.body.classList.add('printing-book');
    const done = () => { document.body.classList.remove('printing-book'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 1500); }, 60);
  }

  VCC.book = { build, print };
})();
