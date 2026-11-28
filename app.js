// Official VCC50000 AI Assistant link
const GPT_ASSISTANT_URL = 'https://chatgpt.com/g/g-69d308e63dec8191a773b8cf9cf13ddd-vcc50000-ai';
const CONTACT_EMAIL = 'contact@vcc50000.com';

const VCC = window.VCC;
const t = (k, v) => VCC.i18n.t(k, v);

const nav = document.getElementById('nav');
const mobileToggle = document.getElementById('mobileToggle');
const profileCta = document.getElementById('profileCta');
const resetProfile = document.getElementById('resetProfile');
const profileSummary = document.getElementById('profileSummary');
const obNext = document.getElementById('obNext');
const form = document.getElementById('contactForm');
const advisorModal = document.getElementById('advisorModal');
const advisorForm = document.getElementById('advisorForm');
const advisorInput = document.getElementById('advisorInput');
const advisorMessages = document.getElementById('advisorMessages');
const advisorSubmit = document.getElementById('advisorSubmit');
const ASESOR_API_ENDPOINT = window.VCC50000_ASESOR_API_URL || '/api/asesor-principal';
let advisorPreviousResponseId = null;

const profile = { client: '', interest: [], experience: '' };

// ---------- i18n + tools ----------
VCC.i18n.init();
VCC.tools.renderAll();
VCC.i18n.onChange(() => { VCC.tools.renderAll(); updateProfileSummary(); });
VCC.committee.onChange(() => VCC.tools.renderAll());
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => VCC.i18n.setLang(b.dataset.lang)));

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

document.querySelectorAll('[data-gpt-link]').forEach((link) => { link.href = GPT_ASSISTANT_URL; });

// ---------- Mobile nav ----------
if (mobileToggle && nav) {
  mobileToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    mobileToggle.setAttribute('aria-expanded', String(open));
  });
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
    card.setAttribute('aria-pressed', 'false');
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
  if (profileCta) profileCta.textContent = summary ? t('ob.withProfile') : t('ob.continue');

  document.querySelectorAll('[data-dot]').forEach((d) => {
    const v = profile[d.dataset.dot];
    d.classList.toggle('active', Array.isArray(v) ? v.length > 0 : !!v);
  });

  // Suggested next step: route the profile to the right tool.
  if (obNext) {
    const steps = [];
    const re = profile.client === 'Real Estate Buyer' || profile.interest.includes('Florida Real Estate');
    const pf = ['Individual Investor', 'Family Office / Company'].includes(profile.client) ||
      ['Asset Management', 'Portfolio Advisory', 'Stocks & ETFs', 'Risk Management', 'Alternative Assets'].some((i) => profile.interest.includes(i));
    const tr = profile.client === 'Active Trader' || ['Trading Strategies', 'Market Research'].some((i) => profile.interest.includes(i));
    if (re) steps.push(`<a class="btn btn-dark btn-sm" href="#analyzer">${t('ob.next.re')}</a>`);
    if (pf) steps.push(`<a class="btn btn-dark btn-sm" href="#portfolio">${t('ob.next.pf')}</a>`);
    if (tr) steps.push(`<button class="btn btn-red btn-sm" type="button" data-principal-advisor>${t('ob.next.tr')}</button>`);
    obNext.hidden = !steps.length;
    obNext.innerHTML = steps.length ? `<b>${t('ob.next.t')}</b><div>${steps.join('')}</div>` : '';
  }
}

// ---------- Contact (mailto draft) ----------
if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const attach = document.getElementById('attachAnalysis');
    const extra = attach && attach.checked
      ? [VCC.lastSummary, VCC.lastPortfolio].filter(Boolean).join('\n')
      : '';
    const subject = encodeURIComponent('VCC50000 Consultation Request');
    const body = encodeURIComponent(
      `Name: ${data.get('name')}\n` +
      `Email: ${data.get('email')}\n` +
      `Service: ${data.get('service')}\n` +
      `Investment Range: ${data.get('budget') || 'Not specified'}\n` +
      `Investor Profile: ${(profileSummary && profileSummary.value) || 'Not completed'}\n` +
      `Language: ${VCC.i18n.lang.toUpperCase()}\n\n` +
      `Message:\n${data.get('message') || 'No additional message.'}` +
      (extra ? `\n\n---\n${extra}` : '')
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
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

    const ctxBox = document.getElementById('advisorContext');
    const context = ctxBox && ctxBox.checked
      ? [profileSummary && profileSummary.value, VCC.lastSummary, VCC.lastPortfolio].filter(Boolean).join('\n')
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
        const text = await response.text();
        throw new Error(
          text.trim().startsWith('<')
            ? 'El frontend está recibiendo HTML en vez de JSON. En GitHub Pages esto pasa porque /api/asesor-principal no existe. Publica server.js en Render, Railway o Vercel y coloca esa URL en config.js.'
            : 'El servidor no devolvió JSON. Revisa la URL del backend en config.js.'
        );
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
