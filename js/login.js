/* ============================================================
   Log in and Sign up (accounts in Firebase: js/accounts.js).

   Log in takes a username or an email and the password. Each wrong field
   gets its own message: an unknown username or email marks the username box,
   a wrong password marks the password box.
   Sign up checks every field here first, then makes the account.
   Forgot password emails a link; the link opens this page with a pop-up to
   set a new password. Forgot username asks for the email and password, then
   a new username.
   ============================================================ */
(() => {
  const $ = id => document.getElementById(id);
  const auth = window.portfolioAuth;
  const params = new URLSearchParams(location.search);
  const afterLogin = () => auth.safeNext(params.get('next') || '') || '../index.html';   // your portfolio's home page, unless a page sent you here
  const OFFLINE = 'Couldn’t reach the accounts service. Check your internet connection and try again.';
  // js/accounts.js is a module that loads after this script: wait for it (up to 10 seconds)
  const service = () => new Promise(resolve => {
    if (window.QAAccounts) return resolve(window.QAAccounts);
    let n = 0;
    const t = setInterval(() => { if (window.QAAccounts || ++n > 100) { clearInterval(t); resolve(window.QAAccounts || null); } }, 100);
  });

  /* ---------- Screens and tabs ---------- */
  const screens = { login: $('login-screen'), done: $('login-done-screen') };
  const pageTitle = { login: 'Log in', signup: 'Sign up', done: 'You’re logged in' };
  const tabs = { login: $('auth-login-tab'), signup: $('auth-signup-tab') };
  const panels = { login: $('auth-login-panel'), signup: $('auth-signup-panel') };
  let tab = 'login';
  const setTitle = name => { document.title = `${pageTitle[name]} · QA Portfolio`; };
  const selectTab = (name, { focus = '', remember = true } = {}) => {
    tab = name;
    for (const k of Object.keys(tabs)) {
      const on = k === name;
      tabs[k].setAttribute('aria-selected', String(on));
      tabs[k].tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    }
    setTitle(name);
    if (remember) history.replaceState(null, '', location.pathname + location.search + (name === 'signup' ? '#signup' : ''));
    if (focus === 'tab') tabs[name].focus();
    if (focus === 'heading') (name === 'signup' ? $('signup-title') : $('login-title')).focus();
  };
  const show = (name, focus) => {
    for (const [k, n] of Object.entries(screens)) n.hidden = k !== name;
    if (name === 'login') selectTab(location.hash === '#signup' ? 'signup' : tab, { remember: false });
    else {
      setTitle(name);
      const me = auth.account();
      if (me?.username) $('login-done-text').textContent = `You’re logged in as ${me.username}. On this device you can edit your portfolio, open the notes and start the courses.`;
      if (focus) $('login-done-title').focus();
    }
  };
  const route = focus => show(auth.loggedIn() ? 'done' : 'login', focus);
  window.addEventListener('hashchange', () => route(true));
  Object.entries(tabs).forEach(([name, btn]) => {
    btn.addEventListener('click', () => selectTab(name));
    btn.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      selectTab(e.key === 'Home' ? 'login' : e.key === 'End' ? 'signup' : name === 'login' ? 'signup' : 'login', { focus: 'tab' });
    });
  });
  $('login-to-signup-btn').addEventListener('click', () => selectTab('signup', { focus: 'heading' }));
  $('signup-to-login-btn').addEventListener('click', () => selectTab('login', { focus: 'heading' }));

  /* ---------- Show / hide password ---------- */
  document.querySelectorAll('.pwshow').forEach(btn => btn.addEventListener('click', () => {
    const input = $(btn.getAttribute('aria-controls'));
    const showing = input.type === 'password';
    input.type = showing ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(showing));
    btn.querySelector('span').textContent = showing ? 'Hide' : 'Show';
    input.focus();
  }));

  /* ---------- Messages ---------- */
  const setErr = (input, msg) => {
    $(`${input.id.replace(/-input$/, '')}-error`).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  const alertBox = (id, msg, tone = '') => {
    const box = $(id);
    box.textContent = msg;
    box.dataset.tone = tone;
    box.hidden = !msg;
  };
  const clearOnType = (form, alertId) => form.querySelectorAll('input:not([type=checkbox])').forEach(input =>
    input.addEventListener('input', () => {
      setErr(input, '');
      if (!form.querySelector('[aria-invalid=true]') && !['ok', 'info'].includes($(alertId).dataset.tone)) alertBox(alertId, '');
    }));
  const busy = (btn, on, text) => { btn.disabled = on; btn.textContent = text; };
  const firstBad = form => {
    const bad = form.querySelector('[aria-invalid=true]');
    if (bad) bad.focus();
    return bad;
  };

  /* ---------- Field rules ---------- */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const USERNAME = /^[A-Za-z][A-Za-z0-9._]{2,19}$/;
  const rules = {
    name: v => !v ? 'Enter your full name.' : v.length < 2 ? 'Use at least 2 letters.'
      : !/^[\p{L}][\p{L} .'-]*$/u.test(v) ? 'Use letters, spaces, dots, apostrophes or hyphens.' : '',
    email: v => !v ? 'Enter your email.' : !EMAIL.test(v) ? 'Enter a valid email, like name@example.com.' : '',
    username: v => !v ? 'Enter a username.' : !USERNAME.test(v) ? 'Use 3 to 20 letters, numbers, dots or underscores, starting with a letter.' : '',
    sameUsername: (v, first) => !v ? 'Type the username again.' : v.toLowerCase() !== first.toLowerCase() ? 'The usernames don’t match.' : '',
    password: v => !v ? 'Enter a password.' : v.length < 8 ? 'Use at least 8 characters.'
      : !/[A-Za-z]/.test(v) || !/\d/.test(v) ? 'Use at least one letter and one number.' : '',
    samePassword: (v, first) => !v ? 'Type the password again.' : v !== first ? 'The passwords don’t match.' : '',
    userOrEmail: v => !v ? 'Enter your username or email.' : v.includes('@') ? rules.email(v) : rules.username(v),
  };

  /* ---------- Log in ---------- */
  const loginForm = $('login-form');
  const userIn = $('login-username-input');
  const passIn = $('login-password-input');
  const loginBtn = $('login-submit-btn');
  clearOnType(loginForm, 'login-alert');
  loginForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (loginBtn.disabled) return;
    const user = userIn.value.trim();
    const pass = passIn.value;
    alertBox('login-alert', '');
    setErr(userIn, user ? '' : 'Enter your username or email.');
    setErr(passIn, pass ? '' : 'Enter your password.');
    if (!user || !pass) {
      alertBox('login-alert', !user && !pass ? 'Enter your username or email and your password.' : !user ? 'Enter your username or email.' : 'Enter your password.');
      (user ? passIn : userIn).focus();
      return;
    }
    busy(loginBtn, true, 'Logging in…');
    const svc = await service();
    if (!svc) { busy(loginBtn, false, 'Log in'); alertBox('login-alert', OFFLINE); return; }
    try {
      const keep = $('login-keep-checkbox').checked;
      const account = await svc.signIn(user, pass, keep);
      auth.logIn(keep, account);
      passIn.value = '';
      location.assign(afterLogin());
    } catch (err) {
      busy(loginBtn, false, 'Log in');
      if (err.field === 'user') {
        setErr(userIn, 'Please enter a valid username or email.');
        alertBox('login-alert', user.includes('@') ? 'The email is wrong: no account uses it.' : 'The username is wrong: no account uses it.');
        userIn.focus(); userIn.select();
      } else if (err.field === 'password') {
        setErr(passIn, 'Please enter the correct password.');
        alertBox('login-alert', 'The password is wrong.');
        passIn.focus(); passIn.select();
      } else alertBox('login-alert', err.message || OFFLINE);
    }
  });

  /* ---------- Sign up ---------- */
  const signupForm = $('signup-form');
  const signupBtn = $('signup-submit-btn');
  const su = id => $(`signup-${id}-input`);
  clearOnType(signupForm, 'signup-alert');
  signupForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (signupBtn.disabled) return;
    const v = id => su(id).value.trim();
    alertBox('signup-alert', '');
    setErr(su('name'), rules.name(v('name')));
    setErr(su('email'), rules.email(v('email')));
    setErr(su('username'), rules.username(v('username')));
    setErr(su('confirm-username'), rules.sameUsername(v('confirm-username'), v('username')));
    setErr(su('password'), rules.password(su('password').value));
    setErr(su('confirm-password'), rules.samePassword(su('confirm-password').value, su('password').value));
    if (firstBad(signupForm)) { alertBox('signup-alert', 'Fix the fields marked below.'); return; }
    busy(signupBtn, true, 'Creating your account…');
    const svc = await service();
    if (!svc) { busy(signupBtn, false, 'Sign up'); alertBox('signup-alert', OFFLINE); return; }
    try {
      const account = await svc.signUp({ name: v('name'), email: v('email'), username: v('username'), password: su('password').value });
      // The account is made; now log in with it (sign-up doesn't log you in by itself)
      await svc.signOut();
      busy(signupBtn, false, 'Sign up');
      signupForm.reset();
      signupForm.querySelectorAll('input').forEach(i => setErr(i, ''));
      alertBox('signup-alert', '');
      selectTab('login');
      userIn.value = account.username;
      passIn.value = '';
      alertBox('login-alert', `Your account is ready, ${account.name.split(' ')[0] || account.username}. Log in with your username and password.`, 'ok');
      passIn.focus();
    } catch (err) {
      busy(signupBtn, false, 'Sign up');
      alertBox('signup-alert', err.message || OFFLINE);
      if (err.field && su(err.field)) { setErr(su(err.field), err.message); su(err.field).focus(); }
    }
  });

  /* ---------- Pop-ups ---------- */
  const stepper = form => name => {
    form.dataset.step = name;
    form.querySelectorAll('[data-step-panel]').forEach(p => { p.hidden = p.dataset.stepPanel !== name; });
  };
  const resetDialog = (form, alertId) => { alertBox(alertId, ''); form.querySelectorAll('input').forEach(i => setErr(i, '')); };

  /* Forgot password */
  const fpDlg = $('forgot-password-dialog');
  const fpForm = $('forgot-password-form');
  const fpStep = stepper(fpForm);
  const fpWho = $('forgot-password-email-input');
  const fpNew = $('forgot-password-new-input');
  const fpConfirm = $('forgot-password-confirm-input');
  const resetCode = params.get('mode') === 'resetPassword' ? params.get('oobCode') : '';
  clearOnType(fpForm, 'forgot-password-alert');
  $('login-forgot-password-btn').addEventListener('click', () => {
    fpStep('email');
    resetDialog(fpForm, 'forgot-password-alert');
    if (userIn.value.trim() && !fpWho.value) fpWho.value = userIn.value.trim();
    fpDlg.showModal();
    fpWho.focus();
  });
  fpForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = fpForm.querySelector(`[data-step-panel="${fpForm.dataset.step}"] button[type=submit]`);
    if (btn.disabled) return;
    alertBox('forgot-password-alert', '');
    if (fpForm.dataset.step === 'email') {
      setErr(fpWho, rules.userOrEmail(fpWho.value.trim()));
      if (firstBad(fpForm)) return;
      busy(btn, true, 'Sending…');
      const svc = await service();
      try {
        if (!svc) throw new Error(OFFLINE);
        const to = await svc.sendPasswordLink(fpWho.value.trim());
        alertBox('forgot-password-alert', `We sent a link to ${to}. Open it on this device to set a new password. If it isn’t in your inbox, check spam.`, 'ok');
      } catch (err) {
        if (err.field === 'user') { setErr(fpWho, err.message); fpWho.focus(); } else alertBox('forgot-password-alert', err.message || OFFLINE);
      } finally { busy(btn, false, 'Send the link'); }
      return;
    }
    setErr(fpNew, rules.password(fpNew.value));
    setErr(fpConfirm, rules.samePassword(fpConfirm.value, fpNew.value));
    if (firstBad(fpForm)) return;
    busy(btn, true, 'Saving…');
    const svc = await service();
    try {
      if (!svc) throw new Error(OFFLINE);
      await svc.resetPassword(resetCode, fpNew.value);
      fpNew.value = fpConfirm.value = '';
      history.replaceState(null, '', location.pathname);
      alertBox('forgot-password-alert', 'Saved. Close this and log in with your new password.', 'ok');
      btn.hidden = true;
    } catch (err) { alertBox('forgot-password-alert', err.message || OFFLINE); }
    finally { busy(btn, false, 'Save the new password'); }
  });
  // The link from the email lands here: open the pop-up on "set a new password"
  if (resetCode) {
    fpStep('new');
    fpDlg.showModal();
    fpNew.focus();
    service().then(async svc => {
      if (!svc) { alertBox('forgot-password-alert', OFFLINE); return; }
      try {
        const email = await svc.checkPasswordLink(resetCode);
        $('forgot-password-for').textContent = `Set a new password for ${email}. You’ll log in with it from now on.`;
        userIn.value = email;
      } catch (err) {
        alertBox('forgot-password-alert', err.message);
        fpStep('email');
      }
    });
  }

  /* Forgot username */
  const fuDlg = $('forgot-username-dialog');
  const fuForm = $('forgot-username-form');
  const fuStep = stepper(fuForm);
  const fuEmail = $('forgot-username-email-input');
  const fuPass = $('forgot-username-password-input');
  const fuNew = $('forgot-username-new-input');
  const fuConfirm = $('forgot-username-confirm-input');
  clearOnType(fuForm, 'forgot-username-alert');
  $('login-forgot-username-btn').addEventListener('click', () => {
    fuStep('email');
    resetDialog(fuForm, 'forgot-username-alert');
    const typed = userIn.value.trim();
    if (typed.includes('@') && !fuEmail.value) fuEmail.value = typed;
    fuDlg.showModal();
    fuEmail.focus();
  });
  fuForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = fuForm.querySelector(`[data-step-panel="${fuForm.dataset.step}"] button[type=submit]`);
    if (btn.disabled) return;
    alertBox('forgot-username-alert', '');
    const svc = await service();
    if (fuForm.dataset.step === 'email') {
      setErr(fuEmail, rules.email(fuEmail.value.trim()));
      setErr(fuPass, fuPass.value ? '' : 'Enter your password.');
      if (firstBad(fuForm)) return;
      busy(btn, true, 'Checking…');
      try {
        if (!svc) throw new Error(OFFLINE);
        await svc.checkForUsernameChange(fuEmail.value.trim(), fuPass.value);
        fuPass.value = '';
        fuStep('new');
        fuNew.focus();
      } catch (err) {
        if (err.field === 'user') { setErr(fuEmail, 'No account uses this email.'); fuEmail.focus(); }
        else if (err.field === 'password') { setErr(fuPass, 'Please enter the correct password.'); fuPass.focus(); }
        else alertBox('forgot-username-alert', err.message || OFFLINE);
      } finally { busy(btn, false, 'Continue'); }
      return;
    }
    setErr(fuNew, rules.username(fuNew.value.trim()));
    setErr(fuConfirm, rules.sameUsername(fuConfirm.value.trim(), fuNew.value.trim()));
    if (firstBad(fuForm)) return;
    busy(btn, true, 'Saving…');
    try {
      if (!svc) throw new Error(OFFLINE);
      const account = await svc.changeUsername(fuNew.value.trim());
      auth.logIn(false, account);
      alertBox('forgot-username-alert', `Saved. Your username is now ${account.username}, and you’re logged in.`, 'ok');
      setTimeout(() => location.assign(afterLogin()), 1500);
    } catch (err) {
      if (err.field === 'new') { setErr(fuNew, err.message); fuNew.focus(); } else alertBox('forgot-username-alert', err.message || OFFLINE);
      busy(btn, false, 'Save the new username');
    }
  });

  route(false);
  // Sent here by something that needs a login: say why
  const next = auth.safeNext(params.get('next') || '');
  if (next && !auth.loggedIn() && !resetCode) {
    const why = /#edit$/.test(next) ? 'edit your portfolio'
      : /\/courses\/[^/]+\/[^/]+\.html/.test(next) ? 'start this lesson'
      : /\/notes\/[^/]+\.html/.test(next) ? 'open these notes'
      : /\/drafts\//.test(next) ? 'open Drafts'
      : /\/resume\//.test(next) ? 'make a resume'
      : /\/studyplan\//.test(next) ? 'make a study plan'
      : /\/intro\//.test(next) ? 'make your “Tell me about yourself” answer'
      : /\/interview\//.test(next) ? 'practise a mock interview'
      : /#media$/.test(next) ? 'add media'
      : /#links$/.test(next) ? 'add a link'
      : /#contact$/.test(next) ? 'send a message' : 'continue';
    alertBox('login-alert', `Please log in to ${why}. You’ll come straight back after logging in.`, 'info');
  }
  // The note on this device says "logged in" but Firebase has no sign-in (it ended, or was cleared): log out here too
  service().then(async svc => {
    if (svc && auth.loggedIn() && !(await svc.current().catch(() => true))) { await auth.logOut({ go: false }); route(false); }
  });
})();
