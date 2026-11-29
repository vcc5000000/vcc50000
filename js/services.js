// VCC50000 · Service toolbox: one working tool for every service that had none.
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const KEY = 'vcc-services';
  const es = () => VCC.i18n.lang === 'es';
  const L = (en, sp) => (es() ? sp : en);
  const F = () => VCC.fmt;
  const pv = (cls, en, sp) => `<span class="tag tag-${cls}">${L(en, sp)}</span>`;
  const EST = () => pv('est', 'Estimate', 'Estimado');

  // ---------- Pure calculations (testable without a page) ----------
  function trading(d) {
    const short = d.side === 'short';
    const perShare = short ? d.stop - d.entry : d.entry - d.stop;
    const gain = short ? d.entry - d.target : d.target - d.entry;
    if (!(d.account > 0 && d.entry > 0 && perShare > 0 && gain > 0)) return null;
    const budget = d.account * d.risk / 100;
    const byRisk = Math.floor(budget / perShare);
    const byWeight = Math.floor(d.account * d.maxPos / 100 / d.entry);
    const shares = Math.max(0, Math.min(byRisk, byWeight));
    const w = d.win / 100, R = gain / perShare;
    return { shares, capped: byWeight < byRisk, risk: shares * perShare, gain: shares * gain, R, exposure: shares * d.entry,
      weight: shares * d.entry / d.account, expectancy: w * R - (1 - w), breakeven: 1 / (1 + R), streak5: 1 - Math.pow(1 - d.risk / 100, 5) };
  }
  function screen(row) {
    const vals = [row.ret, row.vol, row.dd, row.fee, row.top10];
    if (vals.some((v) => v === '' || v == null || !isFinite(v))) return null;
    const p = VCC.grade.punt, eff = row.vol > 0 ? row.ret / row.vol : 0;
    return VCC.grade.score([
      { key: 'ret', w: 25, items: [{ k: 'ret', v: row.ret, a: [0, 7, 14] }] },
      { key: 'eff', w: 20, items: [{ k: 'eff', v: eff, a: [0, 0.4, 0.9] }] },
      { key: 'res', w: 20, items: [{ k: 'res', v: Math.abs(row.dd), a: [60, 35, 10] }] },
      { key: 'fee', w: 20, items: [{ k: 'fee', v: row.fee, a: [1.5, 0.5, 0.03] }] },
      { key: 'div', w: 15, items: [{ k: 'div', v: row.top10, a: [80, 45, 15] }] }
    ]);
  }
  const SHOCKS = [
    ['Equity bear market', 'Caída fuerte de acciones', { us: -0.35, intl: -0.38, bond: 0.03, re: -0.10, alt: -0.20, cash: 0 }],
    ['Rates +2 points', 'Tasas +2 puntos', { us: -0.12, intl: -0.12, bond: -0.12, re: -0.12, alt: -0.08, cash: 0.01 }],
    ['Florida property correction', 'Corrección inmobiliaria en Florida', { us: -0.03, intl: -0.03, bond: 0.01, re: -0.25, alt: -0.03, cash: 0 }],
    ['High inflation', 'Inflación alta', { us: -0.12, intl: -0.10, bond: -0.10, re: 0.03, alt: 0.02, cash: -0.04 }],
    ['Stronger dollar', 'Dólar más fuerte', { us: -0.03, intl: -0.12, bond: 0, re: 0, alt: -0.05, cash: 0 }]
  ];
  function stress(pf, maxLoss) {
    const c = VCC.portfolio.CLASSES, total = c.reduce((s, k) => s + (Number(pf[k]) || 0), 0);
    if (total <= 0) return null;
    const rows = SHOCKS.map(([en, sp, m]) => {
      const parts = c.map((k) => [k, (Number(pf[k]) || 0) * m[k]]);
      const chg = parts.reduce((s, x) => s + x[1], 0);
      const worst = parts.reduce((a, b) => (b[1] < a[1] ? b : a));
      return { en, sp, chg, pct: chg / total, worst: worst[1] < 0 ? worst[0] : null, ok: chg / total >= -maxLoss / 100, recover: chg < 0 ? 1 / (1 + chg / total) - 1 : 0 };
    }).sort((a, b) => a.chg - b.chg);
    const big = c.reduce((a, b) => ((Number(pf[b]) || 0) > (Number(pf[a]) || 0) ? b : a));
    return { total, rows, big, bigW: (Number(pf[big]) || 0) / total };
  }
  function pmt(loan, rate, term) {
    const i = rate / 1200, n = term * 12;
    return loan <= 0 ? 0 : i === 0 ? loan / n : loan * i / (1 - Math.pow(1 + i, -n));
  }
  function financing(d) {
    if (!(d.price > 0 && d.income > 0 && d.term > 0)) return null;
    const hous = (price) => pmt(price * (1 - d.down / 100), d.rate, d.term) + price * d.tax / 1200 + d.ins / 12 + d.hoa;
    const h = hous(d.price), dti = (h + d.debts) / d.income;
    const needed = d.price * (d.down + d.closing) / 100;
    const months = h > 0 ? Math.max(0, d.cash - needed) / h : 0;
    const byIncome = (() => {
      const cap = d.income * d.dtiMax / 100 - d.debts;
      const slope = (hous(1e6) - hous(0)) / 1e6;
      return Math.max(0, (cap - hous(0)) / slope);
    })();
    // Cash must cover down payment, closing and the reserve months.
    const slopeCash = (d.down + d.closing) / 100 + d.resMin * (hous(1e6) - hous(0)) / 1e6;
    const byCash = slopeCash > 0 ? Math.max(0, (d.cash - d.resMin * hous(0)) / slopeCash) : Infinity;
    return { loan: d.price * (1 - d.down / 100), pi: pmt(d.price * (1 - d.down / 100), d.rate, d.term), h, dti, needed, gap: d.cash - needed, months, byIncome, byCash, maxPrice: Math.min(byIncome, byCash) };
  }
  function rental(d) {
    const fixed = d.fixed * 12;
    const annual = d.rent * 12 * (1 - d.vac / 100) * (1 - d.mgmt / 100) - fixed;
    const nights = 365 * d.occ / 100;
    const stays = d.stay > 0 ? nights / d.stay : 0;
    const perNight = d.rate * (1 - (d.platform + d.smgmt) / 100) - (d.stay > 0 ? d.clean / d.stay : 0);
    const seasonal = nights * perNight - d.util * 12 - fixed - d.furnish / 5;
    const be = perNight > 0 ? (annual + d.util * 12 + fixed + d.furnish / 5) / perNight / 365 : null;
    return { annual, seasonal, diff: seasonal - annual, nights, stays, be };
  }
  function market(r) {
    const f = [r.price, r.rent, r.tax, r.ins, r.hoa, r.vac];
    if (f.some((v) => v === '' || v == null || !isFinite(v)) || !(r.price > 0)) return null;
    const gross = r.rent * 12, noi = gross * (1 - r.vac / 100) * 0.82 - r.price * r.tax / 100 - r.ins - r.hoa * 12;
    return { gross: gross / r.price, cap: noi / r.price, ptr: r.price / gross, noi };
  }

  // ---------- State ----------
  const DEF = {
    tab: 'trading',
    trading: { side: 'long', account: 50000, risk: 1, maxPos: 20, entry: 100, stop: 95, target: 112, win: 45 },
    stocks: [
      { name: 'Fund A', ret: 9, vol: 16, dd: 34, fee: 0.05, top10: 30 },
      { name: 'Fund B', ret: 11, vol: 22, dd: 42, fee: 0.6, top10: 55 },
      { name: 'Fund C', ret: 5, vol: 7, dd: 15, fee: 0.1, top10: 12 }
    ],
    risk: { maxLoss: 20 },
    financing: { price: 289000, down: 25, closing: 3, rate: 6.6, term: 30, tax: 1.75, ins: 3200, hoa: 0, income: 9000, debts: 600, cash: 110000, dtiMax: 43, resMin: 6 },
    rental: { rent: 2525, vac: 6, mgmt: 8, rate: 165, occ: 58, stay: 4, clean: 110, platform: 3, smgmt: 20, util: 320, fixed: 690, furnish: 15000 },
    market: ['Miami', 'Orlando', 'Tampa', 'Fort Lauderdale', 'Jacksonville'].map((name) => ({ name, price: '', rent: '', tax: '', ins: '', hoa: '', vac: '' })),
    buyer: {}, touched: {}
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = clone(DEF);
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) Object.keys(DEF).forEach((k) => { if (v[k] != null && typeof v[k] === typeof DEF[k]) S[k] = Array.isArray(DEF[k]) || typeof DEF[k] === 'string' ? v[k] : Object.assign(clone(DEF[k]), v[k]); }); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  const TABS = [
    ['trading', 'Trading plan', 'Plan de trading'], ['stocks', 'Stocks & ETF screen', 'Filtro de acciones y ETFs'],
    ['risk', 'Risk stress', 'Prueba de riesgo'], ['financing', 'Financing', 'Financiación'],
    ['rental', 'Annual vs. seasonal', 'Renta anual vs. temporada'], ['market', 'Compare markets', 'Comparar mercados'],
    ['buyer', 'Buyer roadmap', 'Ruta del comprador']
  ];
  const FIELDS = {
    trading: [['account', 'Account ($)', 'Cuenta ($)'], ['risk', 'Risk per trade (%)', 'Riesgo por operación (%)'], ['maxPos', 'Maximum position (%)', 'Posición máxima (%)'], ['entry', 'Entry price', 'Precio de entrada'], ['stop', 'Stop price', 'Precio de stop'], ['target', 'Target price', 'Precio objetivo'], ['win', 'Assumed win rate (%)', 'Acierto supuesto (%)']],
    risk: [['maxLoss', 'Largest loss you accept (%)', 'Pérdida máxima que aceptas (%)']],
    financing: [['price', 'Price ($)', 'Precio ($)'], ['down', 'Down payment (%)', 'Cuota inicial (%)'], ['closing', 'Closing costs (%)', 'Costos de cierre (%)'], ['rate', 'Rate (%)', 'Tasa (%)'], ['term', 'Term (years)', 'Plazo (años)'], ['tax', 'Property tax (%)', 'Impuesto predial (%)'], ['ins', 'Insurance / year ($)', 'Seguro / año ($)'], ['hoa', 'HOA / month ($)', 'HOA / mes ($)'], ['income', 'Gross income / month ($)', 'Ingreso bruto / mes ($)'], ['debts', 'Other debts / month ($)', 'Otras deudas / mes ($)'], ['cash', 'Cash available ($)', 'Efectivo disponible ($)'], ['dtiMax', 'Maximum debt-to-income (%)', 'Deuda / ingreso máximo (%)'], ['resMin', 'Reserve months', 'Meses de reserva']],
    rental: [['rent', 'Annual lease: rent / month ($)', 'Anual: renta / mes ($)'], ['vac', 'Annual: vacancy (%)', 'Anual: vacancia (%)'], ['mgmt', 'Annual: management (%)', 'Anual: administración (%)'], ['rate', 'Seasonal: nightly rate ($)', 'Temporada: tarifa por noche ($)'], ['occ', 'Seasonal: occupancy (%)', 'Temporada: ocupación (%)'], ['stay', 'Average stay (nights)', 'Estadía promedio (noches)'], ['clean', 'Net cleaning cost / stay ($)', 'Aseo neto / estadía ($)'], ['platform', 'Platform fee (%)', 'Comisión de plataforma (%)'], ['smgmt', 'Seasonal management (%)', 'Administración temporada (%)'], ['util', 'Utilities / month ($)', 'Servicios / mes ($)'], ['fixed', 'Tax + insurance + HOA / month ($)', 'Predial + seguro + HOA / mes ($)'], ['furnish', 'Furnishing ($, over 5 years)', 'Amoblar ($, a 5 años)']]
  };
  const STEPS = [
    ['Budget', 'Presupuesto', [['Written budget with cash for reserves', 'Presupuesto escrito con efectivo para reservas'], ['Lender pre-approval or proof of funds', 'Preaprobación o prueba de fondos'], ['Tax and ownership structure reviewed by a professional', 'Estructura tributaria y de propiedad revisada por un profesional']]],
    ['Search', 'Búsqueda', [['Target markets and property type defined', 'Mercados y tipo de propiedad definidos'], ['Property analyzed with your thresholds', 'Propiedad analizada con tus umbrales'], ['Flood zone and insurance quote obtained', 'Zona de inundación y cotización de seguro obtenidas'], ['HOA budget, reserves and rental rules read', 'Presupuesto, reservas y reglas de renta del HOA leídos']]],
    ['Offer', 'Oferta', [['Maximum price set in advance', 'Precio máximo fijado de antemano'], ['Contingencies agreed with a licensed agent', 'Contingencias acordadas con un agente con licencia']]],
    ['Inspection', 'Inspección', [['General, roof and wind-mitigation inspections', 'Inspección general, de techo y de mitigación de viento'], ['Repairs priced and renegotiated', 'Reparaciones valoradas y renegociadas'], ['Appraisal reviewed', 'Avalúo revisado']]],
    ['Closing', 'Cierre', [['Title search and insurance confirmed', 'Estudio y seguro de título confirmados'], ['Closing disclosure checked', 'Declaración de cierre verificada'], ['Wire instructions confirmed by phone with a known number', 'Datos de transferencia confirmados por teléfono a un número conocido'], ['Final walk-through done', 'Visita final hecha']]]
  ];

  // ---------- Views ----------
  const tagFor = (k) => (S.touched[k] ? pv('input', 'Your input', 'Tu dato') : pv('example', 'Example', 'Ejemplo'));
  const formFor = (tab, extra) => `<form class="tool-inputs card svc-form" data-form="${tab}">${extra || ''}<div class="fld-grid">${FIELDS[tab].map(([k, en, sp]) => `<label class="fld"><span>${L(en, sp)} ${tagFor(tab + '.' + k)}</span><input type="number" step="any" min="0" data-k="${k}" value="${S[tab][k]}" /></label>`).join('')}</div></form>`;
  const kpi = (label, val, ok) => `<div class="kpi ${ok == null ? '' : ok ? 'ok' : 'bad'}"><span>${label}</span><strong>${val}</strong>${ok == null ? '' : `<i>${ok ? '✓' : '✕'}</i>`}</div>`;
  const verdict = (ok, txt) => `<div class="svc-verdict ${ok ? 'ok' : 'bad'}">${txt}</div>`;
  const note = (txt) => `<p class="note">${EST()} ${txt}</p>`;
  const invalid = (txt) => `<div class="card"><p>${txt}</p></div>`;
  const N = (v, d) => F().num(v, d == null ? 1 : d);

  const OUT = {
    trading() {
      const r = trading(S.trading), f = F();
      if (!r) return invalid(L('Check the prices: for a long trade the stop goes below entry and the target above; for a short, the opposite.', 'Revisa los precios: en compra el stop va debajo de la entrada y el objetivo encima; en corto, al revés.'));
      const ok = r.shares > 0 && r.expectancy > 0;
      return verdict(ok, r.shares === 0 ? L('Position size is zero: the risk budget does not cover one share.', 'El tamaño es cero: el riesgo permitido no alcanza para una acción.') : ok ? L('The plan has a positive expected result under your assumed win rate.', 'El plan tiene resultado esperado positivo con el acierto que supusiste.') : L('With that win rate, the plan loses on average. Improve the target or pass.', 'Con ese acierto, el plan pierde en promedio. Mejora el objetivo o no operes.')) +
        `<div class="kpis">${kpi(L('Shares', 'Acciones'), r.shares.toLocaleString())}${kpi(L('Loss at stop', 'Pérdida en el stop'), f.usd(r.risk))}${kpi(L('Gain at target', 'Ganancia en objetivo'), f.usd(r.gain))}${kpi(L('Reward ÷ risk', 'Ganancia ÷ riesgo'), N(r.R) + '×', r.R >= 1.5)}${kpi(L('Expected per $ risked', 'Esperado por $ arriesgado'), f.usd(r.expectancy, 2), r.expectancy > 0)}${kpi(L('Position weight', 'Peso de la posición'), f.pct(r.weight), r.weight <= S.trading.maxPos / 100)}</div>
        <div class="card"><table class="tbl"><tbody><tr><td>${L('Win rate needed to break even', 'Acierto para no perder')}</td><td>${f.pct(r.breakeven)}</td></tr><tr><td>${L('Account drop after 5 losses in a row at full risk', 'Caída de la cuenta tras 5 pérdidas seguidas a riesgo completo')}</td><td>${f.pct(r.streak5)}</td></tr><tr><td>${L('Size limited by', 'Tamaño limitado por')}</td><td>${r.capped ? L('maximum position', 'posición máxima') : L('risk budget', 'riesgo permitido')}</td></tr></tbody></table></div>` +
        note(L('Excludes commissions, slippage and price gaps; a gap can lose more than the stop.', 'No incluye comisiones, deslizamiento ni saltos de precio; un salto puede perder más que el stop.'));
    },
    risk() {
      const pf = VCC.tools.state.pf, r = stress(pf, S.risk.maxLoss), f = F();
      if (!r) return invalid(L('Enter your holdings in Portfolio Check first.', 'Ingresa primero tus activos en el Chequeo de portafolio.'));
      const bad = r.rows.filter((x) => !x.ok).length;
      return verdict(!bad, bad ? L(`${bad} of ${r.rows.length} shocks exceed the loss you accept.`, `${bad} de ${r.rows.length} choques superan la pérdida que aceptas.`) : L('No shock exceeds the loss you accept.', 'Ningún choque supera la pérdida que aceptas.')) +
        `<div class="kpis">${kpi(L('Portfolio', 'Portafolio'), f.usdK(r.total))}${kpi(L('Worst shock', 'Peor choque'), f.pct(r.rows[0].pct), r.rows[0].ok)}${kpi(L('Largest class', 'Clase más grande'), f.pct(r.bigW, 0))}</div>
        <div class="card tbl-scroll"><table class="tbl"><thead><tr><th>${L('Shock', 'Choque')}</th><th>$</th><th>%</th><th>${L('Main driver', 'Origen principal')}</th><th>${L('Gain to recover', 'Alza para recuperar')}</th></tr></thead><tbody>${r.rows.map((x) => `<tr class="${x.ok ? '' : 'row-bad'}"><td>${L(x.en, x.sp)}</td><td>${f.usdK(x.chg)}</td><td>${f.pct(x.pct)}</td><td>${x.worst ? VCC.i18n.t('pf.' + x.worst) : '—'}</td><td>${x.recover ? f.pct(x.recover) : '—'}</td></tr>`).join('')}</tbody></table></div>` +
        note(L('Uses your Portfolio Check holdings. Shocks are illustrative, not forecasts.', 'Usa tus activos del Chequeo de portafolio. Los choques son ilustrativos, no pronósticos.')) + `<a class="btn btn-outline btn-sm" href="#portfolio">${L('Edit holdings', 'Editar activos')}</a>`;
    },
    financing() {
      const d = S.financing, r = financing(d), f = F();
      if (!r) return invalid(L('Enter price, income and term.', 'Ingresa precio, ingreso y plazo.'));
      const ok = r.dti <= d.dtiMax / 100 && r.gap >= 0 && r.months >= d.resMin;
      return verdict(ok, ok ? L('The purchase fits your income, cash and reserve limits.', 'La compra cabe en tus límites de ingreso, efectivo y reservas.') : L(`Outside your limits. Your indicative maximum price is ${f.usdK(r.maxPrice)}.`, `Fuera de tus límites. Tu precio máximo indicativo es ${f.usdK(r.maxPrice)}.`)) +
        `<div class="kpis">${kpi(L('Housing cost / month', 'Costo vivienda / mes'), f.usd(r.h))}${kpi(L('Debt ÷ income', 'Deuda ÷ ingreso'), f.pct(r.dti), r.dti <= d.dtiMax / 100)}${kpi(L('Cash to close', 'Efectivo al cierre'), f.usdK(r.needed), r.gap >= 0)}${kpi(L('Reserve months left', 'Meses de reserva'), N(r.months), r.months >= d.resMin)}${kpi(L('Max price by income', 'Precio máx. por ingreso'), f.usdK(r.byIncome))}${kpi(L('Max price by cash', 'Precio máx. por efectivo'), f.usdK(r.byCash))}</div>` +
        note(L('Excludes mortgage insurance, points and escrow prepaids. Rental income is not counted. A lender sets the real limits.', 'No incluye seguro hipotecario, puntos ni prepagos. No cuenta ingresos por renta. El prestamista fija los límites reales.'));
    },
    rental() {
      const r = rental(S.rental), f = F(), ok = r.diff > 0;
      return verdict(ok, ok ? L(`Seasonal leaves ${f.usd(r.diff)} more a year before mortgage.`, `La temporada deja ${f.usd(r.diff)} más al año antes de hipoteca.`) : L(`Annual lease leaves ${f.usd(-r.diff)} more a year before mortgage.`, `La renta anual deja ${f.usd(-r.diff)} más al año antes de hipoteca.`)) +
        `<div class="kpis">${kpi(L('Annual lease, net', 'Anual, neto'), f.usd(r.annual))}${kpi(L('Seasonal, net', 'Temporada, neto'), f.usd(r.seasonal))}${kpi(L('Occupancy to match annual', 'Ocupación para igualar'), r.be == null ? '—' : f.pct(r.be, 0), r.be != null && S.rental.occ / 100 >= r.be)}${kpi(L('Nights / year', 'Noches / año'), N(r.nights, 0))}${kpi(L('Stays / year', 'Estadías / año'), N(r.stays, 0))}</div>` +
        note(L('Confirm city, county and HOA rules and lodging taxes before any seasonal rental. Maintenance is not included in either option.', 'Confirma reglas de ciudad, condado y HOA e impuestos de hospedaje antes de rentar por temporada. No incluye mantenimiento en ninguna opción.'));
    },
    stocks() {
      const rows = S.stocks.map((r, i) => ({ r, i, g: screen(r) })).sort((a, b) => (b.g ? b.g.total : -1) - (a.g ? a.g.total : -1)), f = F();
      const lab = { ret: L('Return', 'Retorno'), eff: L('Return ÷ risk', 'Retorno ÷ riesgo'), res: L('Drawdown', 'Caída'), fee: L('Cost', 'Costo'), div: L('Concentration', 'Concentración') };
      return `<div class="svc-rank">${rows.map(({ r, g }) => g ? `<div class="card svc-rank-row"><div class="grade-badge" data-g="${g.g}">${g.g}</div><div><b>${f.esc(r.name)}</b><small>${Math.round(g.total)}/100 · ${L('weakest', 'lo más débil')}: ${lab[g.worst.k]}</small></div></div>` : `<div class="card svc-rank-row"><div class="grade-badge">–</div><div><b>${f.esc(r.name || '—')}</b><small>${L('Complete every field to score', 'Completa todos los campos para calificar')}</small></div></div>`).join('')}</div>` +
        note(L('Scores only the figures you enter. Past results do not predict the future; a grade is not a recommendation to buy or sell.', 'Califica solo las cifras que ingresas. Los resultados pasados no predicen el futuro; la nota no es una recomendación de compra o venta.'));
    },
    market() {
      const rows = S.market.map((r) => ({ r, m: market(r) })).sort((a, b) => (b.m ? b.m.cap : -9) - (a.m ? a.m.cap : -9)), f = F(), n = rows.filter((x) => x.m).length;
      return (n >= 2 ? verdict(true, L(`${f.esc(rows[0].r.name)} shows the highest net yield with your figures.`, `${f.esc(rows[0].r.name)} muestra el mayor rendimiento neto con tus cifras.`)) : '') +
        `<div class="card tbl-scroll"><table class="tbl"><thead><tr><th>${L('Market', 'Mercado')}</th><th>${L('Gross yield', 'Rend. bruto')}</th><th>${L('Net yield', 'Rend. neto')}</th><th>${L('Price ÷ annual rent', 'Precio ÷ renta anual')}</th></tr></thead><tbody>${rows.map(({ r, m }) => `<tr><td>${f.esc(r.name)}</td><td>${m ? f.pct(m.gross) : '—'}</td><td>${m ? f.pct(m.cap) : '—'}</td><td>${m ? N(m.ptr) + '×' : '—'}</td></tr>`).join('')}</tbody></table></div>` +
        note(L('No market data is preloaded: enter figures from your agent or a source you trust. Net yield assumes 18% of collected rent for management, maintenance and reserves.', 'No hay datos de mercado precargados: ingresa cifras de tu agente o de una fuente confiable. El neto supone 18% de la renta cobrada en administración, mantenimiento y reservas.'));
    }
  };
  function tableForm(tab, cols) {
    const rows = S[tab];
    return `<form class="card svc-form tbl-scroll" data-form="${tab}"><table class="tbl svc-edit"><thead><tr>${cols.map((c) => `<th>${L(c[1], c[2])}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map((r, i) => `<tr>${cols.map(([k, en, sp]) => `<td><input aria-label="${L(en, sp)}" ${k === 'name' ? 'type="text" maxlength="40"' : 'type="number" step="any"'} data-i="${i}" data-k="${k}" value="${F().esc(r[k])}" /></td>`).join('')}<td><button type="button" class="svc-x" data-del="${i}" aria-label="${L('Remove', 'Quitar')}">×</button></td></tr>`).join('')}</tbody></table>
      <div class="svc-row"><button type="button" class="btn btn-outline btn-sm" data-add>+ ${L('Add row', 'Agregar fila')}</button>${S.touched[tab] ? pv('input', 'Your input', 'Tu dato') : tab === 'stocks' ? pv('example', 'Example', 'Ejemplo') : ''}</div></form>`;
  }
  const COLS = {
    stocks: [['name', 'Name', 'Nombre'], ['ret', 'Return %/yr', 'Retorno %/año'], ['vol', 'Volatility %', 'Volatilidad %'], ['dd', 'Max drop %', 'Caída máx. %'], ['fee', 'Cost %', 'Costo %'], ['top10', 'Top 10 %', 'Top 10 %']],
    market: [['name', 'Market', 'Mercado'], ['price', 'Price $', 'Precio $'], ['rent', 'Rent/mo $', 'Renta/mes $'], ['tax', 'Tax %', 'Predial %'], ['ins', 'Insurance/yr $', 'Seguro/año $'], ['hoa', 'HOA/mo $', 'HOA/mes $'], ['vac', 'Vacancy %', 'Vacancia %']]
  };
  function buyerView() {
    const all = STEPS.reduce((s, x) => s + x[2].length, 0);
    let done = 0; STEPS.forEach((s, i) => s[2].forEach((_, j) => { if (S.buyer[i + '-' + j]) done++; }));
    return `<div class="card"><div class="svc-row"><strong>${done}/${all} ${L('completed', 'completados')}</strong><div class="bar svc-progress"><i data-lvl="A" style="width:${done / all * 100}%"></i></div></div></div>
      <div class="svc-steps">${STEPS.map((s, i) => `<div class="card"><h4>${i + 1}. ${L(s[0], s[1])}</h4>${s[2].map((c, j) => `<label class="check"><input type="checkbox" data-step="${i}-${j}" ${S.buyer[i + '-' + j] ? 'checked' : ''}/> <span>${L(c[0], c[1])}</span></label>`).join('')}</div>`).join('')}</div>
      <p class="note">${L('Saved in this browser. General guide: your licensed agent, lender, attorney and tax advisor define the real requirements.', 'Se guarda en este navegador. Guía general: tu agente con licencia, prestamista, abogado y asesor tributario definen los requisitos reales.')}</p>`;
  }
  function outHTML() { return S.tab === 'buyer' ? '' : OUT[S.tab](); }
  function refreshOut() { const o = document.getElementById('svcOut'); if (o && OUT[S.tab]) o.innerHTML = outHTML(); }

  function render() {
    const root = document.getElementById('toolboxTool');
    if (!root) return;
    const tab = S.tab;
    let body;
    if (tab === 'buyer') body = buyerView();
    else if (COLS[tab]) body = `<div class="svc-stack">${tableForm(tab, COLS[tab])}<div id="svcOut" class="tool-out" aria-live="polite"></div></div>`;
    else {
      const extra = tab === 'trading' ? `<div class="seg">${['long', 'short'].map((k) => `<button type="button" data-side="${k}" aria-pressed="${S.trading.side === k}">${k === 'long' ? L('Long (buy)', 'Compra') : L('Short (sell)', 'Venta en corto')}</button>`).join('')}</div>` : '';
      body = `<div class="tool">${formFor(tab, extra)}<div id="svcOut" class="tool-out" aria-live="polite"></div></div>`;
    }
    root.innerHTML = `<div class="svc-tabs" role="tablist">${TABS.map(([k, en, sp]) => `<button type="button" role="tab" data-svc="${k}" aria-selected="${k === tab}">${L(en, sp)}</button>`).join('')}</div>
      <div class="svc-body">${body}</div>
      <div class="svc-row svc-end"><button type="button" class="btn btn-outline btn-sm" id="svcReset">${L('Restore this tool', 'Restablecer esta herramienta')}</button><a class="btn btn-primary btn-sm" href="#contact">${L('Discuss this with VCC50000', 'Conversarlo con VCC50000')}</a></div>`;
    refreshOut();

    root.querySelectorAll('[data-svc]').forEach((b) => b.addEventListener('click', () => { S.tab = b.dataset.svc; save(); render(); }));
    root.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => { S.trading.side = b.dataset.side; save(); render(); }));
    root.querySelectorAll('[data-step]').forEach((c) => c.addEventListener('change', () => { S.buyer[c.dataset.step] = c.checked; save(); render(); }));
    root.querySelector('#svcReset').addEventListener('click', () => {
      S[tab] = clone(DEF[tab]);
      Object.keys(S.touched).forEach((k) => { if (k === tab || k.startsWith(tab + '.')) delete S.touched[k]; });
      save(); render();
    });
    const form = root.querySelector('.svc-form');
    if (!form) return;
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', (e) => {
      const el = e.target, k = el.dataset.k;
      if (!k) return;
      if (el.dataset.i != null) {
        S[tab][+el.dataset.i][k] = el.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value;
        S.touched[tab] = true;
      } else {
        if (el.value === '') return;
        S[tab][k] = Math.max(0, Number(el.value));
        S.touched[tab + '.' + k] = true;
        const tg = el.closest('.fld').querySelector('.tag'); if (tg) tg.outerHTML = tagFor(tab + '.' + k);
      }
      save(); refreshOut();
    });
    const add = form.querySelector('[data-add]');
    if (add) add.addEventListener('click', () => { if (S[tab].length < 10) { const r = {}; COLS[tab].forEach(([k]) => { r[k] = ''; }); S[tab].push(r); S.touched[tab] = true; save(); render(); } });
    form.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { S[tab].splice(+b.dataset.del, 1); S.touched[tab] = true; save(); render(); }));
  }
  function open(tab) { if (TABS.some((x) => x[0] === tab)) { S.tab = tab; save(); render(); } }

  VCC.services = { render, refresh: refreshOut, open, calc: { trading, screen, stress, financing, rental, market }, DEF };
})();
