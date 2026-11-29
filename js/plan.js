// VCC50000 · My plan UI: profile result, portfolio builder and projections.
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const E = VCC.planner, KEY = 'vcc-plan';
  const es = () => VCC.i18n.lang === 'es';
  const L = (en, sp) => (es() ? sp : en);
  const F = () => VCC.fmt;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const base = () => VCC.profileBase || { client: '', interest: [], experience: '' };
  const tag = (k) => `<span class="tag tag-${k}">${VCC.i18n.t(k === 'input' ? 'prov.input' : k === 'est' ? 'prov.est' : 'prov.example')}</span>`;

  // Fixed color per type (validated categorical order; never re-assigned).
  const COLOR = { us: '#2a78d6', intl: '#eb6834', bond: '#1baf7a', re: '#eda100', alt: '#e87ba4', trade: '#008300', cash: '#6250d6' };
  const NAME = {
    us: ['US stocks & ETFs', 'Acciones y ETFs de EE. UU.'], intl: ['International stocks', 'Acciones internacionales'], bond: ['Fixed income', 'Renta fija'],
    re: ['Real estate', 'Bienes raíces'], alt: ['Alternative assets', 'Activos alternativos'], trade: ['Trading strategies', 'Estrategias de trading'], cash: ['Cash', 'Efectivo']
  };
  const nm = (k) => L(NAME[k][0], NAME[k][1]);
  const LEVEL = [
    ['Preservation', 'Preservación', 'Protecting capital comes first; small ups and downs.', 'Proteger el capital es primero; pocas variaciones.'],
    ['Conservative', 'Conservador', 'Income and stability, with a small growth portion.', 'Ingreso y estabilidad, con una parte pequeña de crecimiento.'],
    ['Balanced', 'Balanceado', 'Growth and stability in similar measure.', 'Crecimiento y estabilidad en medida similar.'],
    ['Growth', 'Crecimiento', 'Long-term growth, accepting strong falls along the way.', 'Crecimiento de largo plazo, aceptando caídas fuertes en el camino.'],
    ['Aggressive', 'Agresivo', 'Maximum growth, accepting very large falls.', 'Máximo crecimiento, aceptando caídas muy grandes.']
  ];
  const Q = [
    ['objective', 'What is your main objective?', '¿Cuál es tu objetivo principal?', [['Preserve capital', 'Conservar el capital'], ['Receive income', 'Recibir ingresos'], ['Grow the capital', 'Hacer crecer el capital'], ['Maximum growth', 'Máximo crecimiento']]],
    ['horizon', 'When will you need most of this money?', '¿Cuándo necesitarás la mayor parte de este dinero?', [['Under 3 years', 'Menos de 3 años'], ['3 to 5 years', '3 a 5 años'], ['5 to 10 years', '5 a 10 años'], ['Over 10 years', 'Más de 10 años']]],
    ['loss', 'If your portfolio fell 20% in a year, you would…', 'Si tu portafolio cae 20% en un año, tú…', [['Sell everything', 'Vendes todo'], ['Sell a part', 'Vendes una parte'], ['Hold', 'Mantienes'], ['Invest more', 'Inviertes más']]],
    ['emergency', 'How many months of expenses do you have in reserve?', '¿Cuántos meses de gastos tienes en reserva?', [['Under 3', 'Menos de 3'], ['3 to 6', '3 a 6'], ['Over 6', 'Más de 6']]],
    ['income', 'How stable is your income?', '¿Qué tan estable es tu ingreso?', [['Variable', 'Variable'], ['Stable', 'Estable'], ['Very stable', 'Muy estable']]],
    ['share', 'What part of your wealth will you invest here?', '¿Qué parte de tu patrimonio invertirás aquí?', [['Over 75%', 'Más del 75%'], ['40% to 75%', '40% a 75%'], ['Under 40%', 'Menos del 40%']]],
    ['liquidity', 'How much of it might you withdraw within 3 years?', '¿Cuánto podrías retirar en los próximos 3 años?', [['Over 50%', 'Más del 50%'], ['20% to 50%', '20% a 50%'], ['Under 20%', 'Menos del 20%']]]
  ];

  const DEF = { answers: {}, scenario: '', w: null, amount: 100000, monthly: 500, fee: 0.5, infl: 2.5, real: false, reSource: 'generic', assume: E.ASSUME, touched: {} };
  let S = clone(DEF);
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v) Object.keys(DEF).forEach((k) => { if (v[k] !== undefined) S[k] = v[k]; });
    E.TYPES.forEach((k) => { if (!S.assume[k]) S.assume[k] = clone(E.ASSUME[k]); });
  } catch (e) { S = clone(DEF); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const prof = () => E.profile(base(), S.answers);
  const sumW = () => E.TYPES.reduce((s, k) => s + (S.w ? S.w[k] || 0 : 0), 0);
  const ready = () => prof().done && S.w && Math.abs(sumW() - 100) < 0.05;

  // The stored portfolio must belong to the current profile.
  function sync() {
    const p = prof();
    if (!p.done) return p;
    const key = p.level + '|' + JSON.stringify(base()) + '|' + JSON.stringify(S.answers);
    if (S.key !== key) { S.key = key; S.scenario = 'base'; S.w = E.model(p.level, base(), S.answers); save(); }
    return p;
  }

  function stepper() {
    const p = prof(), st = [['#onboarding', L('Profile', 'Perfil'), p.done], ['#build', L('Portfolio', 'Portafolio'), ready()], ['#projection', L('Projection', 'Proyección'), ready()]];
    document.querySelectorAll('[data-stepper]').forEach((el) => {
      el.innerHTML = st.map(([h, n, ok], i) => `<a href="${h}" class="${ok ? 'done' : ''} ${el.dataset.stepper === String(i + 1) ? 'now' : ''}" ${el.dataset.stepper === String(i + 1) ? 'aria-current="step"' : ''}><b>${ok && el.dataset.stepper !== String(i + 1) ? '✓' : i + 1}</b> ${n}</a>`).join('<i></i>');
    });
  }

  // ---------- Step 1 ----------
  function renderQuestions() {
    const el = document.getElementById('planQuestions');
    if (!el) return;
    el.innerHTML = Q.map(([k, en, sp, opts], qi) => `<fieldset class="pq"><legend>${qi + 4}. ${L(en, sp)}</legend><div class="pq-opts">${opts.map((o, i) => `<label class="${S.answers[k] === i ? 'on' : ''}"><input type="radio" name="pq-${k}" value="${i}" ${S.answers[k] === i ? 'checked' : ''}/> ${L(o[0], o[1])}</label>`).join('')}</div></fieldset>`).join('');
    el.querySelectorAll('input').forEach((i) => i.addEventListener('change', () => {
      S.answers[i.name.slice(3)] = Number(i.value); save();
      i.closest('.pq-opts').querySelectorAll('label').forEach((l) => l.classList.toggle('on', l.contains(i)));
      afterProfile();
    }));
  }
  function renderResult() {
    const el = document.getElementById('planResult'), p = sync();
    if (!el) return p;
    const cta = document.getElementById('profileCta');
    if (!p.done) {
      const n = p.total - p.missing.length;
      el.innerHTML = `<div class="bar"><i data-lvl="C" style="width:${n * 10}%"></i></div><p class="note">${L(`${n} of 10 answers. Complete all of them to see your profile.`, `${n} de 10 respuestas. Complétalas todas para ver tu perfil.`)}</p>`;
      if (cta) { cta.setAttribute('aria-disabled', 'true'); cta.classList.add('is-off'); cta.textContent = L('Create my portfolio', 'Crear mi portafolio'); }
      return p;
    }
    if (cta) { cta.removeAttribute('aria-disabled'); cta.classList.remove('is-off'); cta.textContent = L('Create my portfolio', 'Crear mi portafolio') + ' →'; }
    const lv = LEVEL[p.level], cap = { horizon: L('you need the money in under 3 years', 'necesitas el dinero en menos de 3 años'), emergency: L('your reserve is under 3 months', 'tu reserva es menor a 3 meses'), liquidity: L('you may withdraw over half', 'podrías retirar más de la mitad') };
    const why = p.capped ? L('Limited to Conservative because ', 'Limitado a Conservador porque ') + p.caps.map((c) => cap[c]).join(L(' and ', ' y ')) + '.'
      : p.limiter === 'capacity' ? L('Set by your financial capacity, which is lower than your willingness to take risk.', 'Lo define tu capacidad financiera, menor que tu disposición al riesgo.')
      : p.limiter === 'tolerance' ? L('Set by your willingness to take risk, which is lower than your financial capacity.', 'Lo define tu disposición al riesgo, menor que tu capacidad financiera.') : L('Your willingness and capacity agree.', 'Tu disposición y tu capacidad coinciden.');
    el.innerHTML = `<div class="plan-profile"><div class="pp-scale" aria-hidden="true">${LEVEL.map((x, i) => `<i class="${i <= p.level ? 'on' : ''}"></i>`).join('')}</div>
      <span class="eyebrow-sm">${L('Your investor profile', 'Tu perfil de inversor')}</span><h3>${L(lv[0], lv[1])}</h3><p>${L(lv[2], lv[3])}</p><p class="pp-why">${why}</p>
      <div class="pp-two"><div><span>${L('Willingness', 'Disposición')}</span><b>${Math.round(p.tolerance * 100)}/100</b></div><div><span>${L('Capacity', 'Capacidad')}</span><b>${Math.round(p.capacity * 100)}/100</b></div></div></div>
      <p class="note">${tag('est')} ${L('Indicative result from your answers; it does not replace a suitability review by a licensed professional.', 'Resultado orientativo según tus respuestas; no reemplaza la evaluación de un profesional con licencia.')}</p>`;
    return p;
  }

  function locked(step) {
    return `<div class="card plan-locked"><h3>${step === 2 ? L('First complete your investor profile', 'Primero completa tu perfil de inversor') : L('First create your portfolio', 'Primero crea tu portafolio')}</h3><p>${L('The portfolio and the projection are built from your answers.', 'El portafolio y la proyección se construyen con tus respuestas.')}</p><a class="btn btn-primary" href="${step === 2 || !prof().done ? '#onboarding' : '#build'}">${L('Continue', 'Continuar')}</a></div>`;
  }

  // ---------- Step 2 ----------
  const SC = { defensive: ['Defensive', 'Defensivo'], base: ['Your profile', 'Tu perfil'], growth: ['More growth', 'Más crecimiento'], custom: ['Custom', 'Personalizado'] };
  const segBar = (w) => `<div class="seg-bar" role="img" aria-label="${E.TYPES.filter((k) => w[k] > 0).map((k) => nm(k) + ' ' + w[k] + '%').join(', ')}">${E.TYPES.filter((k) => w[k] > 0).map((k) => `<i style="flex:${w[k]};background:${COLOR[k]}" title="${nm(k)} ${w[k]}%"></i>`).join('')}</div>`;
  const legend = (types) => `<div class="lg">${types.map((k) => `<span><i style="background:${COLOR[k]}"></i>${nm(k)}</span>`).join('')}</div>`;

  function renderBuild() {
    const root = document.getElementById('buildTool');
    if (!root) return;
    const p = sync();
    if (!p.done) { root.innerHTML = locked(2); return; }
    const f = F(), sc = E.scenarios(p, base(), S.answers);
    const inp = (k, en, sp, step) => `<label class="fld"><span>${L(en, sp)} ${tag(S.touched[k] ? 'input' : 'example')}</span><input type="number" min="0" step="${step}" data-n="${k}" value="${S[k]}" /></label>`;
    root.innerHTML = `
      <p class="plan-lead">${L('Profile', 'Perfil')}: <b>${L(LEVEL[p.level][0], LEVEL[p.level][1])}</b> · <a href="#onboarding">${L('change answers', 'cambiar respuestas')}</a></p>
      <h3 class="plan-h">${L('Choose a starting scenario', 'Elige un escenario de partida')}</h3>
      <div class="sc-grid">${sc.map((s) => { const x = E.stats(s.w, S.assume); return `<button type="button" class="card sc ${S.scenario === s.id ? 'on' : ''}" data-sc="${s.id}" aria-pressed="${S.scenario === s.id}"><strong>${L(SC[s.id][0], SC[s.id][1])}</strong><small>${L(LEVEL[s.level][0], LEVEL[s.level][1])}</small>${segBar(s.w)}<span class="sc-n"><em>${L('Return', 'Retorno')} <b>${f.pct(x.ret)}</b></em><em>${L('Volatility', 'Volatilidad')} <b>${f.pct(x.vol)}</b></em><em>${L('Bad year', 'Año malo')} <b>${f.pct(x.bad)}</b></em></span>${s.above ? `<span class="sc-warn">⚠ ${L('Riskier than your profile', 'Más riesgoso que tu perfil')}</span>` : ''}</button>`; }).join('')}</div>
      ${legend(E.TYPES)}
      <h3 class="plan-h">${L('Adjust your portfolio', 'Ajusta tu portafolio')}</h3>
      <div class="tool">
        <div class="card plan-money"><div class="fld-grid">${inp('amount', 'Initial amount ($)', 'Monto inicial ($)', 1000)}${inp('monthly', 'Monthly contribution ($)', 'Aporte mensual ($)', 50)}${inp('fee', 'Annual cost (%)', 'Costo anual (%)', 0.1)}${inp('infl', 'Inflation (%)', 'Inflación (%)', 0.1)}</div></div>
        <div class="tool-out"><div class="card tbl-scroll"><table class="tbl w-table"><thead><tr><th>${L('Investment type', 'Tipo de inversión')}</th><th>${L('Weight %', 'Peso %')}</th><th>$</th><th>${L('Return %/yr', 'Retorno %/año')}</th><th>${L('Volatility %', 'Volatilidad %')}</th></tr></thead><tbody>
          ${E.TYPES.map((k) => `<tr><td><label class="w-name"><input type="checkbox" data-on="${k}" ${S.w[k] > 0 ? 'checked' : ''}/><i style="background:${COLOR[k]}"></i>${nm(k)}</label></td><td><input type="number" min="0" max="100" step="1" data-w="${k}" aria-label="${nm(k)} %" value="${S.w[k]}"/></td><td data-usd="${k}"></td><td><input type="number" step="0.1" min="-20" max="40" data-a="${k}.ret" aria-label="${nm(k)} ${L('return', 'retorno')}" value="${S.assume[k].ret}"/></td><td><input type="number" step="0.5" min="0" max="80" data-a="${k}.vol" aria-label="${nm(k)} ${L('volatility', 'volatilidad')}" value="${S.assume[k].vol}"/></td></tr>`).join('')}
          </tbody><tfoot><tr class="tot"><td>Total</td><td id="wTot"></td><td id="wUsd"></td><td></td><td></td></tr></tfoot></table>
          <div class="svc-row mt"><button type="button" class="btn btn-outline btn-sm" id="wNorm">${L('Adjust to 100%', 'Ajustar a 100%')}</button><button type="button" class="btn btn-outline btn-sm" id="wAssume">${L('Restore assumptions', 'Restablecer supuestos')}</button></div></div>
          <div class="card"><h4>${L('Real estate in this portfolio', 'Bienes raíces en este portafolio')}</h4>
            <div class="seg"><button type="button" data-re="generic" aria-pressed="${S.reSource === 'generic'}">${L('General assumption', 'Supuesto general')}</button><button type="button" data-re="property" aria-pressed="${S.reSource === 'property'}">${L('My analyzed property', 'Mi propiedad analizada')}</button></div><div id="reInfo"></div></div>
          <div id="buildOut"></div>
        </div>
      </div>`;
    root.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => { S.scenario = b.dataset.sc; S.w = clone(sc.find((s) => s.id === S.scenario).w); save(); renderBuild(); renderProjection(); stepper(); }));
    root.querySelectorAll('[data-re]').forEach((b) => b.addEventListener('click', () => { S.reSource = b.dataset.re; save(); renderBuild(); renderProjection(); }));
    const change = () => { save(); buildOut(); schedule(); stepper(); };
    const custom = () => { S.scenario = 'custom'; root.querySelectorAll('[data-sc]').forEach((b) => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); };
    root.querySelectorAll('[data-n]').forEach((i) => i.addEventListener('input', () => { if (i.value === '') return; S[i.dataset.n] = Math.max(0, Number(i.value)); S.touched[i.dataset.n] = true; i.closest('.fld').querySelector('.tag').outerHTML = tag('input'); change(); }));
    root.querySelectorAll('[data-w]').forEach((i) => i.addEventListener('input', () => { S.w[i.dataset.w] = Math.min(100, Math.max(0, Number(i.value) || 0)); root.querySelector(`[data-on="${i.dataset.w}"]`).checked = S.w[i.dataset.w] > 0; custom(); change(); }));
    root.querySelectorAll('[data-on]').forEach((c) => c.addEventListener('change', () => { const k = c.dataset.on; S.w[k] = c.checked ? 5 : 0; root.querySelector(`[data-w="${k}"]`).value = S.w[k]; custom(); change(); }));
    root.querySelectorAll('[data-a]').forEach((i) => i.addEventListener('input', () => { if (i.value === '') return; const [k, m] = i.dataset.a.split('.'); S.assume[k][m] = m === 'vol' ? Math.min(80, Math.max(0, Number(i.value))) : Math.min(40, Math.max(-20, Number(i.value))); change(); }));
    root.querySelector('#wNorm').onclick = () => {
      const t = sumW(); if (!t) return;
      const keys = E.TYPES.filter((k) => S.w[k] > 0); let acc = 0;
      keys.forEach((k) => { S.w[k] = Math.round(S.w[k] / t * 1000) / 10; acc += S.w[k]; });
      const big = keys.reduce((a, b) => (S.w[b] > S.w[a] ? b : a)); S.w[big] = Math.round((S.w[big] + 100 - acc) * 10) / 10;
      save(); renderBuild(); renderProjection(); stepper();
    };
    root.querySelector('#wAssume').onclick = () => { S.assume = clone(E.ASSUME); save(); renderBuild(); renderProjection(); };
    buildOut();
  }

  function propM() {
    const st = VCC.tools.state, A = st.A;
    if (!A) return null;
    const route = st.choice ? st.choice.r : 'S0';
    return E.propertyMultiples(st.prop, route, VCC.committee.J, st.levers, S.assume.cash.ret / 100);
  }
  function buildOut() {
    const f = F(), tot = sumW(), p = prof();
    E.TYPES.forEach((k) => { const c = document.querySelector(`[data-usd="${k}"]`); if (c) c.textContent = f.usd(S.amount * S.w[k] / 100); });
    const a = document.getElementById('wTot'); if (!a) return;
    a.textContent = f.num(tot, tot % 1 ? 1 : 0) + '%'; a.className = Math.abs(tot - 100) < 0.05 ? 'w-ok' : 'w-bad';
    document.getElementById('wUsd').textContent = f.usd(S.amount * tot / 100);
    const re = document.getElementById('reInfo');
    if (S.reSource === 'property') {
      const st = VCC.tools.state, m = propM(), amt = S.amount * S.w.re / 100;
      re.innerHTML = m ? `<p class="mt"><b>${f.esc(VCC.dispName(st.prop.name))}</b> · ${m.route} ${VCC.i18n.t('s.' + m.route)} ${st.touched.size ? '' : tag('example')}</p><p class="note">${L(`It needs ${f.usd(m.outlay)} of your capital; this portfolio assigns ${f.usd(amt)}. `, `Requiere ${f.usd(m.outlay)} de tu capital; este portafolio asigna ${f.usd(amt)}. `)}${amt < m.outlay * 0.99 ? `<b>⚠ ${L('Not enough to buy it alone: the projection shows a proportional share.', 'No alcanza para comprarla solo: la proyección muestra una parte proporcional.')}</b> ` : ''}${st.choice && st.choice.r === 'S4' ? `<b>⚠ ${L('The analyzer recommends not buying or exiting; here it is projected as Hold.', 'El analizador recomienda no comprar o salir; aquí se proyecta como Mantener.')}</b> ` : ''}${L('Values assume selling at the end of each year, after costs and loan payoff; monthly contributions use the general assumption.', 'Los valores suponen vender al final de cada año, tras costos y pago del préstamo; los aportes mensuales usan el supuesto general.')}</p><a class="card-link" href="#analyzer">${L('Edit the property', 'Editar la propiedad')} →</a>` : `<p class="note">—</p>`;
    } else re.innerHTML = `<p class="note">${L('Uses the return and volatility of the table. Choose “My analyzed property” to use your analyzer results.', 'Usa el retorno y la volatilidad de la tabla. Elige “Mi propiedad analizada” para usar los resultados del analizador.')}</p>`;
    const out = document.getElementById('buildOut'), x = E.stats(S.w, S.assume), ok = Math.abs(tot - 100) < 0.05;
    if (!x) { out.innerHTML = `<div class="svc-verdict bad">${L('Select at least one investment type.', 'Selecciona al menos un tipo de inversión.')}</div>`; return; }
    const ref = E.stats(E.model(p.level, base(), S.answers), S.assume), over = x.vol > ref.vol + 0.01;
    out.innerHTML = (ok ? '' : `<div class="svc-verdict bad">${L(`Weights add up to ${f.num(tot, 1)}%. They must total 100% to project.`, `Los pesos suman ${f.num(tot, 1)}%. Deben sumar 100% para proyectar.`)}</div>`) +
      (ok && over ? `<div class="svc-verdict bad">⚠ ${L('This portfolio is riskier than your profile.', 'Este portafolio es más riesgoso que tu perfil.')}</div>` : '') +
      (ok && S.w.re > 0 && S.answers.horizon === 0 ? `<div class="svc-verdict bad">⚠ ${L('Real estate is hard to sell within your horizon of under 3 years.', 'Los bienes raíces son difíciles de vender en tu plazo de menos de 3 años.')}</div>` : '') +
      `<div class="kpis kpis4"><div class="kpi"><span>${L('Return / yr before costs', 'Retorno / año antes de costos')}</span><strong>${f.pct(x.ret)}</strong></div><div class="kpi"><span>${L('Volatility', 'Volatilidad')}</span><strong>${f.pct(x.vol)}</strong></div><div class="kpi"><span>${L('Bad year (1 in 20)', 'Año malo (1 en 20)')}</span><strong>${f.pct(x.bad)}</strong></div><div class="kpi"><span>${L('Hard to sell', 'Difícil de vender')}</span><strong>${f.pct(x.illiquid, 0)}</strong></div></div>
      <p class="note">${tag('est')} ${L('Illustrative starting portfolios and generic assumptions by class; not a recommendation of any security.', 'Portafolios de partida ilustrativos y supuestos genéricos por clase; no recomiendan ningún título.')}</p>${ok ? `<a class="btn btn-primary mt" href="#projection">${L('See the projection', 'Ver la proyección')} →</a>` : ''}`;
  }
  let timer; const schedule = () => { clearTimeout(timer); timer = setTimeout(renderProjection, 250); };

  // ---------- Step 3 ----------
  function nice(max) { const p = Math.pow(10, Math.floor(Math.log10(max || 1))), m = max / p; const s = m <= 1 ? 0.25 : m <= 2 ? 0.5 : m <= 5 ? 1 : 2; return s * p; }
  function ticks(max) { const st = nice(max), out = []; for (let v = 0; v < max + st * 0.999; v += st) out.push(v); return out; }

  function lineChart(id, d, color, o) {
    const W = o.w, H = o.h, ml = o.mini ? 4 : 52, mr = o.mini ? 8 : 14, mt = 12, mb = 22, f = F();
    const tk = ticks(Math.max(...d.hi, ...d.contributed)), max = tk[tk.length - 1];
    const X = (t) => ml + (W - ml - mr) * t / 10, Y = (v) => mt + (H - mt - mb) * (1 - v / max);
    const pts = (a) => a.map((v, t) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    return `<div class="pc" data-line="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${o.label}">
      ${o.mini ? '' : tk.map((v) => `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${ml - 6}" y="${Y(v) + 4}" text-anchor="end">${f.usdK(v)}</text>`).join('')}
      <line x1="${ml}" x2="${W - mr}" y1="${Y(0)}" y2="${Y(0)}" class="axis"/>
      <polygon points="${pts(d.hi)} ${d.lo.map((v, t) => [v, t]).reverse().map(([v, t]) => `${X(t).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="${color}" opacity=".13"/>
      <polyline points="${pts(d.contributed)}" class="paid"/>
      <polyline points="${pts(d.central)}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
      ${E.HORIZONS.map((t) => `<circle cx="${X(t)}" cy="${Y(d.central[t])}" r="4" fill="${color}" stroke="var(--surface)" stroke-width="2"/>`).join('')}
      ${(o.mini ? [1, 5, 10] : [0, 1, 3, 5, 10]).map((t) => `<text x="${X(t)}" y="${H - 6}" text-anchor="middle">${t === 0 ? L('Today', 'Hoy') : t + L('y', 'a')}</text>`).join('')}
      <line class="cross" y1="${mt}" y2="${Y(0)}" x1="-9" x2="-9"/></svg><div class="tip" hidden></div></div>`;
  }
  function wireLine(el, d, o) {
    const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), cross = el.querySelector('.cross'), f = F();
    const W = o.w, ml = o.mini ? 4 : 52, mr = o.mini ? 8 : 14; let cur = 10;
    const show = (t) => {
      cur = t; const x = ml + (W - ml - mr) * t / 10, r = svg.getBoundingClientRect(), px = x / W * r.width;
      cross.setAttribute('x1', x); cross.setAttribute('x2', x);
      tip.hidden = false;
      tip.innerHTML = `<b>${t === 0 ? L('Today', 'Hoy') : t + ' ' + L(t === 1 ? 'year' : 'years', t === 1 ? 'año' : 'años')}</b><br>${L('Central', 'Central')} <b>${f.usd(d.central[t])}</b><br>${L('Range', 'Rango')} ${f.usdK(d.lo[t])} – ${f.usdK(d.hi[t])}<br>${L('Invested', 'Aportado')} ${f.usd(d.contributed[t])}`;
      tip.style.left = Math.max(0, Math.min(r.width - tip.offsetWidth, px + 10 + tip.offsetWidth > r.width ? px - tip.offsetWidth - 10 : px + 10)) + 'px';
    };
    const hide = () => { tip.hidden = true; cross.setAttribute('x1', -9); cross.setAttribute('x2', -9); };
    svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; show(Math.max(0, Math.min(10, Math.round((x - ml) / (W - ml - mr) * 10)))); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide); svg.addEventListener('focus', () => show(cur));
    svg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(Math.max(0, cur - 1)); else if (e.key === 'ArrowRight') show(Math.min(10, cur + 1)); else return; e.preventDefault(); });
  }
  function stackChart(X, o) {
    const W = o.w, H = o.h, ml = 52, mt = 22, mb = 24, f = F(), cols = [0, ...E.HORIZONS];
    const tk = ticks(Math.max(...cols.map((t) => X.total.central[t]))), max = tk[tk.length - 1], ph = H - mt - mb, bw = 24, slot = (W - ml) / cols.length;
    return `<div class="pc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${L('Portfolio value by investment type and horizon', 'Valor del portafolio por tipo de inversión y plazo')}">
      ${tk.map((v) => `<line x1="${ml}" x2="${W}" y1="${mt + ph * (1 - v / max)}" y2="${mt + ph * (1 - v / max)}" class="grid"/><text x="${ml - 6}" y="${mt + ph * (1 - v / max) + 4}" text-anchor="end">${f.usdK(v)}</text>`).join('')}
      ${cols.map((t, i) => { let y = mt + ph; const x = ml + slot * i + (slot - bw) / 2, lab = t === 0 ? L('Today', 'Hoy') : t + ' ' + L(t === 1 ? 'year' : 'years', t === 1 ? 'año' : 'años');
        const top = X.types.filter((k) => X.res[k].central[t] > 0).pop();
        return X.types.map((k) => { const v = X.res[k].central[t], h = v / max * ph; if (h <= 0) return ''; y -= h; const hh = Math.max(0.5, h - 2), yy = y + (h - hh > 0 ? 1 : 0); const r = k === top ? Math.min(4, hh) : 0;
          return `<path d="M${x},${yy + hh}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + bw - r}Q${x + bw},${yy} ${x + bw},${yy + r}V${yy + hh}Z" fill="${COLOR[k]}"/>`; }).join('') +
          `<text x="${x + bw / 2}" y="${y - 6}" text-anchor="middle" class="cap">${f.usdK(X.total.central[t])}</text><text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${lab}</text><rect x="${ml + slot * i}" y="0" width="${slot}" height="${H}" fill="transparent" data-col="${t}" tabindex="0" aria-label="${lab}: ${f.usd(X.total.central[t])}"/>`; }).join('')}
      </svg><div class="tip" hidden></div></div>`;
  }
  function wireStack(el, X) {
    const tip = el.querySelector('.tip'), f = F();
    el.querySelectorAll('[data-col]').forEach((c) => {
      const show = () => { const t = +c.dataset.col, b = el.getBoundingClientRect(), r = c.getBoundingClientRect(); tip.hidden = false;
        tip.innerHTML = `<b>${f.usd(X.total.central[t])}</b>` + X.types.slice().reverse().map((k) => `<div class="tr"><i style="background:${COLOR[k]}"></i>${nm(k)} <b>${f.usd(X.res[k].central[t])}</b></div>`).join('');
        const left = r.right - b.left; tip.style.left = Math.max(0, left + tip.offsetWidth > b.width ? r.left - b.left - tip.offsetWidth : left) + 'px'; };
      c.addEventListener('pointerenter', show); c.addEventListener('focus', show);
      ['pointerleave', 'blur'].forEach((e) => c.addEventListener(e, () => { tip.hidden = true; }));
    });
  }

  function renderProjection() {
    const root = document.getElementById('projectionTool');
    if (!root) return;
    sync(); VCC.lastPlan = '';
    if (!ready()) { root.innerHTML = locked(3); return; }
    const f = F(), pm = S.reSource === 'property' && S.w.re > 0 ? propM() : null;
    const X = E.projectPlan({ w: S.w, amount: S.amount, monthly: S.monthly, fee: S.fee, infl: S.infl, real: S.real, assume: S.assume, propertyM: pm });
    if (!X) { root.innerHTML = `<div class="card"><p>${L('Enter an initial amount or a monthly contribution.', 'Ingresa un monto inicial o un aporte mensual.')}</p></div>`; return; }
    const T = X.total, unit = S.real ? L('today’s dollars', 'dólares de hoy') : L('future dollars', 'dólares futuros');
    const hd = E.HORIZONS.map((t) => `<th>${t} ${L(t === 1 ? 'year' : 'years', t === 1 ? 'año' : 'años')}</th>`).join('');
    const cell = (d, t) => { const c = d.at[t]; return `<td><b>${c.ann == null ? '—' : f.pct(c.ann)}</b><small>${c.cum == null ? '—' : f.pct(c.cum)} · ${f.usdK(c.gain)}</small></td>`; };
    const check = E.HORIZONS.every((t) => Math.abs(X.types.reduce((s, k) => s + X.res[k].central[t], 0) - T.central[t]) < 0.01);
    root.innerHTML = `
      <div class="svc-row plan-lead"><span>${L('Scenario', 'Escenario')}: <b>${L(SC[S.scenario][0], SC[S.scenario][1])}</b> · ${f.usd(S.amount)} + ${f.usd(S.monthly)}/${L('mo', 'mes')} · <a href="#build">${L('edit portfolio', 'editar portafolio')}</a></span>
        <div class="seg plan-seg"><button type="button" data-real="0" aria-pressed="${!S.real}">${L('Future dollars', 'Dólares futuros')}</button><button type="button" data-real="1" aria-pressed="${S.real}">${L('Today’s dollars', 'Dólares de hoy')}</button></div></div>
      <div class="kpis kpis4">${E.HORIZONS.map((t) => { const c = T.at[t]; return `<div class="kpi"><span>${t} ${L(t === 1 ? 'year' : 'years', t === 1 ? 'año' : 'años')}</span><strong>${f.usdK(c.value)}</strong><small>${L('return', 'rentab.')} ${f.pct(c.ann)} ${L('a year', 'anual')} · ${L('total', 'total')} ${f.pct(c.cum)}</small><small>${L('range', 'rango')} ${f.usdK(c.lo)} – ${f.usdK(c.hi)}</small><small>${L('chance of less than invested', 'prob. de tener menos de lo aportado')} ${f.pct(c.pLoss, 0)}</small></div>`; }).join('')}</div>
      <div class="panel-grid"><div class="card"><h4>${L('Total portfolio', 'Portafolio agregado')} ${tag('est')}</h4>${lineChart('total', T, '#111827', { w: 520, h: 260, label: L('Projected total portfolio', 'Proyección del portafolio agregado') })}<div class="lg"><span><i style="background:#111827"></i>${L('Central', 'Central')}</span><span><i class="band"></i>${L('Range: 8 of 10 cases', 'Rango: 8 de 10 casos')}</span><span><i class="pd"></i>${L('Invested', 'Aportado')}</span></div></div>
      <div class="card"><h4>${L('What each type contributes', 'Lo que aporta cada tipo')} ${tag('est')}</h4>${stackChart(X, { w: 520, h: 260 })}${legend(X.types)}</div></div>
      <h3 class="plan-h">${L('By investment type', 'Por tipo de inversión')}</h3>
      <div class="mini-grid">${X.types.map((k) => { const d = X.res[k]; return `<div class="card mini"><h4><i class="dot-c" style="background:${COLOR[k]}"></i>${nm(k)} <small>${f.num(S.w[k], S.w[k] % 1 ? 1 : 0)}%</small></h4>${lineChart(k, d, COLOR[k], { w: 260, h: 120, mini: true, label: nm(k) })}<div class="mini-h">${E.HORIZONS.map((t) => `<div><span>${t}${L('y', 'a')}</span><b>${f.pct(d.at[t].cum)}</b><small>${f.pct(d.at[t].ann)} ${L("/yr", "anual")}</small><small>${f.usdK(d.at[t].value)}</small></div>`).join('')}</div></div>`; }).join('')}</div>
      <div class="card tbl-scroll mt"><h4>${L('Return by type and total', 'Rentabilidad por tipo y agregado')}</h4><table class="tbl proj"><thead><tr><th>${L('Type', 'Tipo')}</th>${hd}</tr></thead><tbody>${X.types.map((k) => `<tr><td><i class="dot-c" style="background:${COLOR[k]}"></i>${nm(k)}</td>${E.HORIZONS.map((t) => cell(X.res[k], t)).join('')}</tr>`).join('')}<tr class="tot"><td>${L('Total portfolio', 'Portafolio agregado')}</td>${E.HORIZONS.map((t) => cell(T, t)).join('')}</tr></tbody></table>
      <p class="note">${L('Bold: return per year. Below: total return on money invested and gain in dollars.', 'En negrita: rentabilidad anual. Debajo: rentabilidad total sobre lo aportado y ganancia en dólares.')} ${check ? '✓ ' + L('The types add up to the total.', 'Los tipos suman el agregado.') : '✕ ' + L('The types do not add up.', 'Los tipos no suman.')}</p></div>
      <p class="note">${tag('est')} ${L(`Not a forecast or a guarantee. ${unit}, after annual costs (except cash and an analyzed property), before taxes; no rebalancing; contributions at mid-year. Range from ${E.PATHS} simulated cases with the assumptions in step 2.`, `No es un pronóstico ni una garantía. En ${unit}, después del costo anual (salvo efectivo y propiedad analizada), antes de impuestos; sin rebalanceo; aportes a mitad de año. Rango de ${E.PATHS} casos simulados con los supuestos del paso 2.`)}</p>
      <div class="svc-row mt"><a class="btn btn-primary" href="#contact">${L('Review my plan with VCC50000', 'Revisar mi plan con VCC50000')}</a><button type="button" class="btn btn-outline" id="planCsv">${L('Download CSV', 'Descargar CSV')}</button></div>`;
    root.querySelectorAll('[data-real]').forEach((b) => b.addEventListener('click', () => { S.real = b.dataset.real === '1'; save(); renderProjection(); }));
    root.querySelectorAll('[data-line]').forEach((el) => wireLine(el, el.dataset.line === 'total' ? T : X.res[el.dataset.line], el.dataset.line === 'total' ? { w: 520 } : { w: 260, mini: true }));
    const st = root.querySelector('[data-col]'); if (st) wireStack(st.closest('.pc'), X);
    root.querySelector('#planCsv').onclick = () => {
      const rows = [[L('Type', 'Tipo'), L('Years', 'Años'), L('Invested', 'Aportado'), L('Value', 'Valor'), L('Gain', 'Ganancia'), L('Return per year %', 'Rentabilidad anual %'), L('Low', 'Bajo'), L('High', 'Alto')]];
      [...X.types.map((k) => [nm(k), X.res[k]]), [L('Total portfolio', 'Portafolio agregado'), T]].forEach(([n, d]) => E.HORIZONS.forEach((t) => { const c = d.at[t]; rows.push([n, t, c.paid.toFixed(0), c.value.toFixed(0), c.gain.toFixed(0), c.ann == null ? '' : (c.ann * 100).toFixed(2), c.lo.toFixed(0), c.hi.toFixed(0)]); }));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map((x) => `"${x}"`).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'vcc50000-plan.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    const p = prof();
    VCC.lastPlan = `${L('Investor profile', 'Perfil de inversor')}: ${L(LEVEL[p.level][0], LEVEL[p.level][1])}\n${L('Portfolio', 'Portafolio')}: ${X.types.map((k) => nm(k) + ' ' + S.w[k] + '%').join(', ')}\n${f.usd(S.amount)} + ${f.usd(S.monthly)}/${L('mo', 'mes')} (${unit}): ${E.HORIZONS.map((t) => t + L('y ', 'a ') + f.usdK(T.at[t].value) + ' (' + f.pct(T.at[t].ann) + ')').join(' · ')}`;
  }

  function afterProfile() { renderResult(); renderBuild(); renderProjection(); stepper(); }
  function renderAll() { renderQuestions(); afterProfile(); }
  function reset() { S = clone(DEF); save(); renderAll(); }
  VCC.plan = { renderAll, afterProfile, renderProjection, refreshProperty() { if (S.reSource === 'property' && prof().done && S.w) { buildOut(); schedule(); } }, reset, get state() { return S; } };
})();
