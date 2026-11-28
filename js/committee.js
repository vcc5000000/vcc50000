// VCC50000 · Investment thresholds (single source of truth for every tool).
(function () {
  const VCC = (window.VCC = window.VCC || {});
  const KEY = 'vcc-committee';

  const DEFAULTS = {
    capMin: 6,      // %
    cocMin: 5,      // %
    dscrMin: 1.2,   // x
    expMax: 45,     // % of collected rent
    irrMin: 10,     // % hurdle / discount rate
    pMin: 50,       // % probability of meeting the target
    beMax: 85,      // % break-even occupancy
    years: 10
  };
  const FIELDS = [
    ['capMin', 0.5, 0, 15], ['cocMin', 0.5, -5, 20], ['dscrMin', 0.05, 0.8, 2.5], ['expMax', 1, 20, 80],
    ['irrMin', 0.5, 3, 25], ['pMin', 5, 10, 95], ['beMax', 1, 50, 100], ['years', 1, 3, 30]
  ];

  let J = Object.assign({}, DEFAULTS);
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) Object.assign(J, s); } catch (e) {}

  const listeners = [];

  function signature() {
    const s = FIELDS.map(([k]) => k + '=' + J[k]).join('|');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ('0000' + (h >>> 0).toString(16)).slice(-6).toUpperCase();
  }

  function save(next) {
    FIELDS.forEach(([k, , lo, hi]) => {
      const v = Number(next[k]);
      if (isFinite(v)) J[k] = Math.min(hi, Math.max(lo, v));
    });
    try { localStorage.setItem(KEY, JSON.stringify(J)); } catch (e) {}
    listeners.forEach((fn) => { try { fn(J); } catch (e) { console.error(e); } });
  }

  function reset() { save(DEFAULTS); }

  function renderPanel() {
    const t = VCC.i18n.t;
    const body = document.getElementById('committeeBody');
    if (!body) return;
    body.innerHTML =
      '<form class="cm-form" id="cmForm">' +
      FIELDS.map(([k, step, lo, hi]) =>
        `<label><span>${t('cm.' + k)}</span><input type="number" name="${k}" value="${J[k]}" step="${step}" min="${lo}" max="${hi}" /></label>`
      ).join('') +
      `</form>
       <div class="cm-actions">
         <span class="sig">${t('an.version')}: <b>#${signature()}</b></span>
         <button class="btn btn-outline btn-sm" type="button" id="cmReset">${t('cm.reset')}</button>
         <button class="btn btn-primary btn-sm" type="button" id="cmSave">${t('cm.save')}</button>
       </div>
       <p class="advisor-note">${t('cm.local')}</p>`;
    document.getElementById('cmSave').onclick = () => {
      const fd = new FormData(document.getElementById('cmForm'));
      const next = {};
      fd.forEach((v, k) => { next[k] = v; });
      save(next);
      close();
    };
    document.getElementById('cmReset').onclick = () => { reset(); renderPanel(); };
  }

  const modal = () => document.getElementById('committeeModal');
  function open() {
    renderPanel();
    const m = modal(); if (!m) return;
    m.classList.add('open'); m.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setTimeout(() => { const i = m.querySelector('input'); if (i) i.focus(); }, 80);
  }
  function close() {
    const m = modal(); if (!m) return;
    m.classList.remove('open'); m.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  VCC.committee = {
    get J() { return J; }, DEFAULTS, signature, save, reset, open, close,
    onChange(fn) { listeners.push(fn); }
  };
})();
