// Official VCC50000 AI Assistant link
const GPT_ASSISTANT_URL = 'https://chatgpt.com/g/g-69d308e63dec8191a773b8cf9cf13ddd-vcc50000-ai';
const CONTACT = Object.assign({ email: 'vcc5000000@gmail.com', whatsapp: '' }, window.VCC50000_CONTACT || {});
const CONTACT_EMAIL = CONTACT.email;

const VCC = window.VCC;
const t = (k, v) => VCC.i18n.t(k, v);

const nav = document.getElementById('nav');
const mobileToggle = document.getElementById('mobileToggle');
const profileCta = document.getElementById('profileCta');
const resetProfile = document.getElementById('resetProfile');
const profileSummary = document.getElementById('profileSummary');
const form = document.getElementById('contactForm');
const advisorModal = document.getElementById('advisorModal');
const advisorForm = document.getElementById('advisorForm');
const advisorInput = document.getElementById('advisorInput');
const advisorMessages = document.getElementById('advisorMessages');
const advisorSubmit = document.getElementById('advisorSubmit');
const isStaticHost = /(^|\.)github\.io$/.test(location.hostname);
const ASESOR_API_ENDPOINT = window.VCC50000_ASESOR_API_URL || (isStaticHost ? '' : '/api/asesor-principal');
let advisorPreviousResponseId = null;

const profile = { client: '', interest: [], experience: '' };
try {
  const saved = JSON.parse(localStorage.getItem('vcc-profile') || 'null');
  if (saved) { profile.client = String(saved.client || ''); profile.experience = String(saved.experience || ''); if (Array.isArray(saved.interest)) profile.interest = saved.interest.map(String); }
} catch (e) {}
VCC.profileBase = profile;

// ---------- i18n + tools ----------
VCC.i18n.init();
VCC.tools.renderAll();
VCC.i18n.onChange(() => { VCC.tools.renderAll(); VCC.plan.renderAll(); updateProfileSummary(); });
VCC.committee.onChange(() => VCC.tools.renderAll());
VCC.plan.renderAll();
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => VCC.i18n.setLang(b.dataset.lang)));

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll('[data-gpt-link]').forEach((link) => { link.href = GPT_ASSISTANT_URL; });

document.querySelectorAll('[data-contact-email] a').forEach((a) => { a.href = 'mailto:' + CONTACT_EMAIL; a.textContent = CONTACT_EMAIL; });
const waDigits = String(CONTACT.whatsapp || '').replace(/\D/g, '');
if (waDigits) {
  document.querySelectorAll('[data-contact-wa], [data-wa-float]').forEach((el) => { el.hidden = false; });
  document.querySelectorAll('[data-contact-wa] a, [data-wa-float]').forEach((a) => { a.href = 'https://wa.me/' + waDigits; });
  document.querySelector('[data-contact-wa] a').textContent = '+' + waDigits;
}

// Service cards open the matching tool.
document.querySelectorAll('[data-tool]').forEach((a) => a.addEventListener('click', () => VCC.services.open(a.dataset.tool)));

// ---------- Mobile nav ----------
if (mobileToggle && nav) {
  mobileToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    mobileToggle.setAttribute('aria-expanded', String(open));
  });
  const closeSubs = (except) => nav.querySelectorAll('.sub-btn').forEach((b) => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.parentElement.classList.remove('open'); } });
  nav.querySelectorAll('.sub-btn').forEach((b) => b.addEventListener('click', () => { closeSubs(b); const o = b.parentElement.classList.toggle('open'); b.setAttribute('aria-expanded', String(o)); }));
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-sub') || e.target.closest('.sub-menu a')) closeSubs(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSubs(); });
  nav.querySelectorAll('.nav-links a, .nav-actions a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    mobileToggle.setAttribute('aria-expanded', 'false');
  }));
}

// ---------- Onboarding ----------
document.querySelectorAll('.selectable-group').forEach((group) => {
  const groupName = group.dataset.group;
  const isMultiple = group.classList.contains('multiple');

  group.querySelectorAll('.select-card').forEach((card) => {
    const was = isMultiple ? profile[groupName].includes(card.dataset.value) : profile[groupName] === card.dataset.value;
    card.classList.toggle('selected', was);
    card.setAttribute('aria-pressed', String(was));
    card.addEventListener('click', () => {
      const value = card.dataset.value;
      if (isMultiple) {
        const on = card.classList.toggle('selected');
        card.setAttribute('aria-pressed', String(on));
        profile[groupName] = on ? profile[groupName].concat(value) : profile[groupName].filter((i) => i !== value);
      } else {
        group.querySelectorAll('.select-card').forEach((item) => { item.classList.remove('selected'); item.setAttribute('aria-pressed', 'false'); });
        card.classList.add('selected');
        card.setAttribute('aria-pressed', 'true');
        profile[groupName] = value;
      }
      updateProfileSummary();
    });
  });
});

if (resetProfile) {
  resetProfile.addEventListener('click', () => {
    profile.client = ''; profile.interest = []; profile.experience = '';
    document.querySelectorAll('.select-card').forEach((card) => { card.classList.remove('selected'); card.setAttribute('aria-pressed', 'false'); });
    VCC.plan.reset();
    updateProfileSummary();
  });
}

function updateProfileSummary() {
  const summary = [
    profile.client ? `Client profile: ${profile.client}` : '',
    profile.interest.length ? `Interests: ${profile.interest.join(', ')}` : '',
    profile.experience ? `Experience: ${profile.experience}` : ''
  ].filter(Boolean).join(' | ');

  if (profileSummary) profileSummary.value = summary;
  try { localStorage.setItem('vcc-profile', JSON.stringify(profile)); } catch (e) {}
  VCC.plan.afterProfile();
}
if (profileCta) profileCta.addEventListener('click', (e) => { if (profileCta.getAttribute('aria-disabled') === 'true') { e.preventDefault(); document.getElementById('planResult').scrollIntoView({ block: 'center' }); } });

// ---------- Contact (mailto draft or copy) ----------
function contactText() {
  const data = new FormData(form), es = VCC.i18n.lang === 'es', L = (en, sp) => (es ? sp : en);
  const attach = document.getElementById('attachAnalysis');
  const extra = attach && attach.checked ? [VCC.lastPlan, VCC.lastSummary, VCC.lastPortfolio].filter(Boolean).join('\n') : '';
  return `${L('Name', 'Nombre')}: ${data.get('name')}\nEmail: ${data.get('email')}\n${L('Service', 'Servicio')}: ${data.get('service')}\n` +
    `${L('Investment range', 'Rango de inversión')}: ${data.get('budget') || '—'}\n` +
    (attach && attach.checked ? `${L('Investor profile', 'Perfil')}: ${(profileSummary && profileSummary.value) || '—'}\n` : '') +
    `\n${data.get('message') || ''}` + (extra ? `\n\n---\n${extra}` : '');
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return Promise.reject(new Error('clipboard unavailable'));
}
if (form) {
  const status = document.getElementById('formStatus');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const subject = encodeURIComponent('VCC50000 Consultation Request');
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(contactText())}`;
    status.textContent = VCC.i18n.lang === 'es' ? 'Si tu correo no se abrió, usa “Copiar mensaje”.' : 'If your mail app did not open, use “Copy message”.';
  });
  document.getElementById('copyMsg').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    copyText(contactText()).then(
      () => { status.textContent = (VCC.i18n.lang === 'es' ? 'Mensaje copiado. Envíalo a ' : 'Message copied. Send it to ') + CONTACT_EMAIL; },
      () => { status.textContent = VCC.i18n.lang === 'es' ? 'El navegador no permitió copiar.' : 'The browser did not allow copying.'; });
  });
}

// ---------- Asesor Principal.ai ----------
function openAdvisorModal() {
  if (!advisorModal) return;
  advisorModal.classList.add('open');
  advisorModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  setTimeout(() => { if (advisorInput) advisorInput.focus(); }, 120);
}

function closeAdvisorModal() {
  if (!advisorModal) return;
  advisorModal.classList.remove('open');
  advisorModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
}

function addAdvisorMessage(message, type = 'assistant') {
  if (!advisorMessages) return;
  const bubble = document.createElement('div');
  bubble.className = `advisor-message ${type}`;
  bubble.textContent = message;
  advisorMessages.appendChild(bubble);
  advisorMessages.scrollTop = advisorMessages.scrollHeight;
}

function setAdvisorLoading(isLoading) {
  if (advisorSubmit) {
    advisorSubmit.disabled = isLoading;
    advisorSubmit.textContent = isLoading ? (VCC.i18n.lang === 'es' ? 'Consultando...' : 'Thinking...') : t('adv.send');
  }
  if (advisorInput) advisorInput.disabled = isLoading;
}

// Delegated so buttons rendered later (onboarding next step) also work.
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-principal-advisor]')) openAdvisorModal();
  if (e.target.closest('[data-advisor-close]')) closeAdvisorModal();
  if (e.target.closest('[data-open-committee]')) VCC.committee.open();
  if (e.target.closest('[data-committee-close]')) VCC.committee.close();
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (advisorModal && advisorModal.classList.contains('open')) closeAdvisorModal();
  VCC.committee.close();
});

if (advisorForm) {
  advisorForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const message = advisorInput ? advisorInput.value.trim() : '';
    if (!message) return;

    addAdvisorMessage(message, 'user');
    advisorForm.reset();
    setAdvisorLoading(true);

    if (!ASESOR_API_ENDPOINT) {
      addAdvisorMessage(VCC.i18n.lang === 'es'
        ? 'Este chat todavía no está conectado y tu mensaje no se envió. Mientras tanto puedes usar VCC50000 AI o agendar una consulta.'
        : 'This chat is not connected yet and your message was not sent. Meanwhile you can use VCC50000 AI or book a consultation.', 'assistant');
      const go = document.createElement('a');
      go.className = 'btn btn-dark btn-sm'; go.href = GPT_ASSISTANT_URL; go.target = '_blank'; go.rel = 'noopener'; go.textContent = 'VCC50000 AI';
      advisorMessages.appendChild(go);
      advisorMessages.scrollTop = advisorMessages.scrollHeight;
      setAdvisorLoading(false);
      return;
    }

    const ctxBox = document.getElementById('advisorContext');
    const context = ctxBox && ctxBox.checked
      ? [profileSummary && profileSummary.value, VCC.lastPlan, VCC.lastSummary, VCC.lastPortfolio].filter(Boolean).join('\n')
      : '';

    try {
      const response = await fetch(ASESOR_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          topic: message,
          context,
          language: VCC.i18n.lang,
          previousResponseId: advisorPreviousResponseId
        })
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(VCC.i18n.lang === 'es' ? 'El asesor no está disponible en este momento.' : 'The advisor is not available right now.');
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo invocar el agente.');

      advisorPreviousResponseId = data.responseId || advisorPreviousResponseId;
      addAdvisorMessage(data.reply || 'El agente no devolvió texto.', 'assistant');
    } catch (error) {
      console.error(error);
      addAdvisorMessage(error.message || 'No pude conectar con Asesor Principal.ai. Revisa que el backend esté publicado y que OPENAI_API_KEY esté configurado.', 'assistant error');
    } finally {
      setAdvisorLoading(false);
      if (advisorInput) advisorInput.focus();
    }
  });
}

// ---------- Reveal on scroll ----------
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduceMotion || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

updateProfileSummary();

// ---------- Pages: one view at a time, addressed by #anchor ----------
const views = [...document.querySelectorAll('main > section[data-view]')];
function route() {
  let target = null;
  try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (target && target.id === 'main') return;
  const sec = (target && target.closest('section[data-view]')) || document.getElementById('home');
  const view = sec.dataset.view;
  views.forEach((s) => { s.hidden = s.dataset.view !== view; });
  // My plan and Tools show one screen at a time.
  if (view === 'plan' || view === 'tools') views.forEach((s) => { if (s.dataset.view === view) s.hidden = s !== sec; });
  document.querySelectorAll('[data-nav]').forEach((n) => { if (n.dataset.nav === view) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current'); });
  const first = views.find((s) => !s.hidden);
  if (sec === first) window.scrollTo({ top: 0, behavior: 'instant' }); else sec.scrollIntoView({ behavior: 'instant' });
}
window.addEventListener('hashchange', route);
route();

const clearData = document.getElementById('clearData');
if (clearData) clearData.addEventListener('click', () => {
  const msg = VCC.i18n.lang === 'es' ? '¿Borrar tu perfil, portafolio y cifras de este navegador? No se puede deshacer.' : 'Erase your profile, portfolio and figures from this browser? This cannot be undone.';
  if (!window.confirm(msg)) return;
  try { Object.keys(localStorage).filter((k) => k.startsWith('vcc-')).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
  location.hash = '#home'; location.reload();
});
