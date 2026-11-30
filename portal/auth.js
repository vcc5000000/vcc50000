// VCC portal · Authentication with email and password.
// Passwords travel straight to Supabase Auth, which hashes them. This code never stores or logs one.
(function () {
  const C = window.VCC_CONFIG || {}, $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let lang = 'es'; try { lang = localStorage.getItem('vcc-lang') === 'en' ? 'en' : 'es'; } catch (e) {}
  const L = (en, es) => (lang === 'es' ? es : en);
  const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>"]{2,}$/, MIN = 12;
  // Length first; no forced symbols. Returns an error code or ''.
  function checkPassword(p, email) {
    if (p.length < MIN) return 'short';
    if (new TextEncoder().encode(p).length > 72) return 'long';
    const low = p.toLowerCase(), name = String(email || '').split('@')[0].toLowerCase();
    if (name.length >= 4 && low.includes(name)) return 'email';
    if (/vcc50000/.test(low) || /^(.)\1+$/.test(p) || new Set(p).size < 5 || /^(?:0123456789|1234567890|password|contrase|qwerty)/.test(low)) return 'easy';
    return '';
  }
  // A key with server powers must never reach a browser.
  function badKey(k) { if (!k || /^sb_secret_/.test(k)) return true; try { const p = JSON.parse(atob(String(k).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return p.role === 'service_role'; } catch (e) { return false; } }
  window.VCC_AUTH_T = { checkPassword, badKey, EMAIL };
  if (!window.supabase) return;
  if (!C.dev && window.top !== window.self) { document.body.textContent = ''; return; } // never inside another site's frame

  const ui = { msg: '', err: '', busy: false, email: '', name: '', tmp: null, recovering: false };
  const ready = /^https?:\/\//.test(C.supabaseUrl || '') && !badKey(C.supabaseKey);
  const sb = ready ? window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' } }) : null;
  let session = null, profile = null;
  const PW = { short: () => L(`Use at least ${MIN} characters.`, `Usa al menos ${MIN} caracteres.`), long: () => L('It is too long: use up to 72 characters.', 'Es demasiado larga: usa hasta 72 caracteres.'), email: () => L('Do not include your email in the password.', 'No incluyas tu correo en la contraseña.'), easy: () => L('It is too easy to guess.', 'Es muy fácil de adivinar.') };
  // Messages never reveal whether an email is registered.
  const why = (e) => ({ invalid_credentials: L('The email or the password is not correct.', 'El correo o la contraseña no son correctos.'), email_not_confirmed: L('Confirm your email first. Check your inbox.', 'Primero confirma tu correo. Revisa tu bandeja.'), weak_password: L('Choose a stronger password.', 'Elige una contraseña más segura.'), same_password: L('Choose a password different from the current one.', 'Elige una contraseña distinta de la actual.'), over_request_rate_limit: L('Too many attempts. Wait a few minutes.', 'Muchos intentos. Espera unos minutos.'), over_email_send_rate_limit: L('Too many emails. Wait a few minutes.', 'Muchos correos. Espera unos minutos.'), otp_expired: L('The link is no longer valid. Ask for a new one.', 'El enlace ya no es válido. Pide uno nuevo.'), signup_disabled: L('New accounts are closed for now.', 'Por ahora no se abren cuentas nuevas.') }[(e && e.code) || ''] || L('It could not be completed. Try again in a moment.', 'No se pudo completar. Inténtalo en un momento.'));

  // ---------- Screens ----------
  const field = (id, t, type, auto, val, extra) => `<label class="f"><span>${t}</span><input id="${id}" name="${id}" type="${type}" autocomplete="${auto}" value="${esc(val || '')}" required ${extra || ''}/></label>`;
  const pass = (id, t, auto) => `<label class="f"><span>${t}</span><span class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${auto}" maxlength="128" required/><button type="button" data-eye="${id}" aria-pressed="false">${L('Show', 'Ver')}</button></span></label>`;
  const note = () => `${ui.msg ? `<p class="ok" role="status">${esc(ui.msg)}</p>` : ''}${ui.err ? `<p class="bad" role="alert">${esc(ui.err)}</p>` : ''}`;
  const btn = (t) => `<button class="main" ${ui.busy ? 'disabled' : ''}>${ui.busy ? L('One moment…', 'Un momento…') : t}</button>`;
  const tabs = (k) => `<div class="tabs" role="tablist"><a role="tab" href="#/login" aria-selected="${k === 'login'}">${L('Log in', 'Entrar')}</a><a role="tab" href="#/signup" aria-selected="${k === 'signup'}">${L('Create account', 'Crear cuenta')}</a></div>`;
  const hint = () => `<p class="n">${L(`At least ${MIN} characters. A phrase of several words works well.`, `Al menos ${MIN} caracteres. Una frase de varias palabras funciona bien.`)}</p>`;
  const S = {
    login: () => `<h1>${L('Welcome back', 'Qué bueno verte')}</h1>${tabs('login')}<form data-f="login" novalidate>${field('email', L('Email', 'Correo'), 'email', 'username', ui.email, 'maxlength="254"')}${pass('password', L('Password', 'Contraseña'), 'current-password')}${note()}${btn(L('Log in', 'Entrar'))}</form><p class="row"><a href="#/forgot">${L('I forgot my password', 'Olvidé mi contraseña')}</a><button type="button" class="lnk" data-resend>${L('Resend confirmation', 'Reenviar confirmación')}</button></p>`,
    signup: () => `<h1>${L('Welcome to VCC', 'Te damos la bienvenida a VCC')}</h1>${tabs('signup')}<form data-f="signup" novalidate><div class="two">${field('first', L('First name', 'Nombre'), 'text', 'given-name', ui.first, 'maxlength="60"')}${field('last', L('Last name', 'Apellido'), 'text', 'family-name', ui.last, 'maxlength="60"')}</div>${field('email', L('Email', 'Correo'), 'email', 'username', ui.email, 'maxlength="254"')}${pass('password', L('Create your password', 'Crea tu contraseña'), 'new-password')}${pass('again', L('Repeat it', 'Repítela'), 'new-password')}${hint()}<label class="c"><input type="checkbox" id="consent" name="consent"/><span>${`${L('I accept the', 'Acepto el')} <a href="privacidad.html" target="_blank" rel="noopener">${L('privacy notice', 'aviso de privacidad')}</a> ${L('and that VCC uses my details to give me the service.', 'y que VCC use mis datos para prestarme el servicio.')}`}</span></label>${note()}${btn(L('Create my account', 'Crear mi cuenta'))}</form>`,
    sent: () => `<h1>${L('Check your email', 'Revisa tu correo')}</h1><p>${L('If the address can be registered, you will receive a link to confirm it. It may take a few minutes; check spam too.', 'Si la dirección puede registrarse, recibirás un enlace para confirmarla. Puede tardar unos minutos; mira también en no deseados.')}</p>${note()}<p class="row"><a href="#/login">${L('Back to log in', 'Volver a entrar')}</a><button type="button" class="lnk" data-resend>${L('Resend', 'Reenviar')}</button></p>`,
    forgot: () => `<h1>${L('Recover your access', 'Recupera tu acceso')}</h1><form data-f="forgot" novalidate>${field('email', L('Email', 'Correo'), 'email', 'username', ui.email, 'maxlength="254"')}${note()}${btn(L('Send me a link', 'Enviarme un enlace'))}</form><p class="row"><a href="#/login">${L('Back to log in', 'Volver a entrar')}</a></p>`,
    link: () => `<h1>${ui.tmp && ui.tmp.type === 'recovery' ? L('Recover your access', 'Recupera tu acceso') : L('Confirm your email', 'Confirma tu correo')}</h1><p>${L('Press the button to continue.', 'Pulsa el botón para continuar.')}</p><form data-f="link">${note()}${btn(L('Continue', 'Continuar'))}</form>`,
    reset: () => `<h1>${L('Create a new password', 'Crea una contraseña nueva')}</h1><form data-f="reset" novalidate><input type="text" name="u" autocomplete="username" value="${esc(session && session.user.email)}" hidden/>${pass('password', L('New password', 'Contraseña nueva'), 'new-password')}${pass('again', L('Repeat it', 'Repítela'), 'new-password')}${hint()}${note()}${btn(L('Save password', 'Guardar contraseña'))}</form>`,
    space: () => `<h1>${L('Hello', 'Hola')}${profile && profile.first_name ? ', ' + esc(profile.first_name) : ''}</h1><p>${L('Your space is private and only opens with your account.', 'Tu espacio es privado y solo se abre con tu cuenta.')}</p><dl><div><dt>${L('Name', 'Nombre')}</dt><dd>${esc(profile ? `${profile.first_name} ${profile.last_name}` : '…')}</dd></div><div><dt>${L('Email', 'Correo')}</dt><dd>${esc(session.user.email)}</dd></div></dl>${note()}<details><summary>${L('Change my password', 'Cambiar mi contraseña')}</summary><form data-f="change" novalidate><input type="text" name="u" autocomplete="username" value="${esc(session.user.email)}" hidden/>${pass('current', L('Current password', 'Contraseña actual'), 'current-password')}${pass('password', L('New password', 'Contraseña nueva'), 'new-password')}${pass('again', L('Repeat it', 'Repítela'), 'new-password')}${hint()}${btn(L('Save password', 'Guardar contraseña'))}</form></details><p class="row"><button type="button" class="alt" data-out="local">${L('Log out', 'Salir')}</button><button type="button" class="lnk" data-out="global">${L('Log out on all devices', 'Salir en todos los equipos')}</button></p>`
  };
  const OPEN = ['login', 'signup', 'forgot', 'sent', 'link'];
  const where = () => { const k = location.hash.replace('#/', ''); if (ui.tmp) return 'link'; if (!session) return OPEN.includes(k) && k !== 'link' ? k : 'login'; if (ui.recovering) return 'reset'; return 'space'; };
  function draw() {
    const k = where(); document.documentElement.lang = lang;
    $('#app').innerHTML = `<div class="brand"><span>V</span><b>VCC50000</b><div class="lg">${['en', 'es'].map((x) => `<button type="button" data-lang="${x}" aria-pressed="${lang === x}">${x.toUpperCase()}</button>`).join('')}</div></div>${ready ? S[k]() : `<h1>${L('Almost ready', 'Casi listo')}</h1><p>${L('The portal is not connected yet.', 'El portal aún no está conectado.')}</p>`}${C.dev ? `<p class="dev">${L('Local test environment', 'Entorno local de prueba')} · <a href="/dev/mail" target="_blank" rel="noopener">${L('test mailbox', 'buzón de prueba')}</a></p>` : ''}`;
    document.body.dataset.view = k;
  }
  const say = (m, e) => { ui.msg = m || ''; ui.err = e || ''; };
  const fail = (t, id) => { say('', t); ui.busy = false; draw(); const x = id && $('#' + id); if (x) x.focus(); return false; };
  async function run(fn) { ui.busy = true; say(); document.querySelectorAll('button.main').forEach((b) => { b.disabled = true; }); try { await fn(); } catch (e) { fail(why(e)); return; } ui.busy = false; draw(); }
  const must = (r) => { if (r.error) throw r.error; return r.data; };
  const pair = (f, email) => { const a = f.password.value, c = checkPassword(a, email); if (c) { fail(PW[c](), 'password'); return null; } if (a !== f.again.value) { fail(L('The two passwords are different.', 'Las dos contraseñas no coinciden.'), 'again'); return null; } return a; };
  async function load() { profile = null; if (!session) return; const r = await sb.from('profiles').select('first_name,last_name').eq('id', session.user.id).maybeSingle(); profile = r.data || { first_name: '', last_name: '' }; }
  const F = {
    login(f) { const email = f.email.value.trim(); ui.email = email; if (!EMAIL.test(email)) return fail(L('Write a valid email.', 'Escribe un correo válido.'), 'email'); if (!f.password.value) return fail(L('Write your password.', 'Escribe tu contraseña.'), 'password'); const p = f.password.value; return run(async () => { session = must(await sb.auth.signInWithPassword({ email, password: p })).session; await load(); location.hash = '#/space'; }); },
    signup(f) {
      const g = (k) => f[k].value.trim(); ui.first = g('first'); ui.last = g('last'); ui.email = g('email');
      if (!ui.first) return fail(L('Write your first name.', 'Escribe tu nombre.'), 'first'); if (!ui.last) return fail(L('Write your last name.', 'Escribe tu apellido.'), 'last'); if (!EMAIL.test(ui.email)) return fail(L('Write a valid email.', 'Escribe un correo válido.'), 'email');
      if (!f.consent.checked) return keepPasswords(f, () => fail(L('Accept the privacy notice to continue.', 'Acepta el aviso de privacidad para continuar.'), 'consent')); const p = pair(f, ui.email); if (!p) return false;
      return run(async () => { const d = must(await sb.auth.signUp({ email: ui.email, password: p, options: { data: { first_name: ui.first.slice(0, 60), last_name: ui.last.slice(0, 60), lang, consent: 'v1' } } })); if (d.session) { session = d.session; await load(); location.hash = '#/space'; } else location.hash = '#/sent'; });
    },
    forgot(f) { const email = f.email.value.trim(); ui.email = email; if (!EMAIL.test(email)) return fail(L('Write a valid email.', 'Escribe un correo válido.'), 'email'); return run(async () => { must(await sb.auth.resetPasswordForEmail(email)); say(L('If the account exists, you will receive a link in a few minutes.', 'Si la cuenta existe, recibirás un enlace en unos minutos.')); }); },
    link() { const t = ui.tmp; return run(async () => { try { session = must(await sb.auth.verifyOtp({ token_hash: t.hash, type: t.type })).session; } catch (e) { ui.tmp = null; location.hash = '#/login'; throw e; } ui.tmp = null; ui.recovering = t.type === 'recovery'; await load(); if (!ui.recovering) say(L('Your email is confirmed. Welcome!', 'Tu correo quedó confirmado. ¡Te damos la bienvenida!')); location.hash = ui.recovering ? '#/reset' : '#/space'; }); },
    reset(f) { const p = pair(f, session.user.email); if (!p) return false; return run(async () => { must(await sb.auth.updateUser({ password: p })); await sb.auth.signOut({ scope: 'others' }); ui.recovering = false; say(L('Password saved. Other devices were logged out.', 'Contraseña guardada. Se cerró la sesión en los demás equipos.')); location.hash = '#/space'; }); },
    change(f) { const cur = f.current.value; if (!cur) return fail(L('Write your current password.', 'Escribe tu contraseña actual.'), 'current'); const p = pair(f, session.user.email); if (!p) return false; return run(async () => { session = must(await sb.auth.signInWithPassword({ email: session.user.email, password: cur })).session; must(await sb.auth.updateUser({ password: p })); await sb.auth.signOut({ scope: 'others' }); say(L('Password saved. Other devices were logged out.', 'Contraseña guardada. Se cerró la sesión en los demás equipos.')); }); }
  };
  const keepPasswords = (f, fn) => { const a = f.password.value, b = f.again.value; fn(); const x = $('#password'), y = $('#again'); if (x) x.value = a; if (y) y.value = b; return false; };
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); if (!ui.busy) F[f.dataset.f](f); });
  document.addEventListener('click', async (e) => {
    const t = e.target, eye = t.closest('[data-eye]'), l = t.closest('[data-lang]'), out = t.closest('[data-out]');
    if (eye) { const i = $('#' + eye.dataset.eye), on = i.type === 'password'; i.type = on ? 'text' : 'password'; eye.setAttribute('aria-pressed', String(on)); eye.textContent = on ? L('Hide', 'Ocultar') : L('Show', 'Ver'); }
    if (l) { lang = l.dataset.lang; try { localStorage.setItem('vcc-lang', lang); } catch (x) {} say(); draw(); }
    if (out) run(async () => { await sb.auth.signOut({ scope: out.dataset.out }); session = null; profile = null; ui.email = ''; location.hash = '#/login'; });
    if (t.closest('[data-resend]')) { const i = $('#email'); if (i) ui.email = i.value.trim(); if (!EMAIL.test(ui.email)) return fail(L('Write your email first.', 'Escribe primero tu correo.'), 'email'); run(async () => { must(await sb.auth.resend({ type: 'signup', email: ui.email })); say(L('If the account is waiting for confirmation, you will receive a new link.', 'Si la cuenta está por confirmar, recibirás un enlace nuevo.')); }); }
  });
  window.addEventListener('hashchange', () => { if (!ui.busy) say(ui.msg && where() === 'space' ? ui.msg : ''); draw(); });
  (async () => {
    const q = new URLSearchParams(location.search), h = q.get('token_hash'), ty = q.get('type');
    if (h && ['email', 'recovery'].includes(ty)) ui.tmp = { hash: h.slice(0, 300), type: ty };
    if (location.search) history.replaceState(null, '', location.pathname + location.hash); // the token does not stay in the address or in history
    if (!sb) return draw();
    sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT') { session = null; profile = null; ui.recovering = false; setTimeout(draw, 0); } else if (s) session = s; });
    // The server, not the browser copy, decides whether the session is still valid.
    const g = await sb.auth.getSession(); if (g.data.session) { const u = await sb.auth.getUser(); if (u.error) await sb.auth.signOut({ scope: 'local' }); else session = g.data.session; }
    await load(); draw();
  })();
})();
