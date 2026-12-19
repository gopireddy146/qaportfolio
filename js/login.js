/* ============================================================
   Log in and Sign up.

   Log in: data/login.json holds PBKDF2-SHA-256 values made from the owner's
   username and password (never the words). What is typed is turned into the same
   values and compared, so each wrong field gets its own message.

   Sign up, Forgot username and Forgot password check every field here. Making
   the account and sending the email link need the accounts service
   (window.QAAccounts, added with Firebase). Until it is connected the forms say so
   and nothing is sent.

   Change (site owner): writes a new data/login.json with the GitHub token.
   ============================================================ */
(() => {
  const $ = id => document.getElementById(id);
  const auth = window.portfolioAuth;
  const accounts = () => window.QAAccounts || null;
  const CHECK_URL = '../data/login.json';
  const params = new URLSearchParams(location.search);
  const afterLogin = () => {
    const n = auth.safeNext(params.get('next') || '');
    return n || '../index.html#edit';
  };
  const enc = new TextEncoder();
  const NOT_READY = 'Accounts aren’t switched on yet, so ';

  /* ---------- Screens and tabs ---------- */
  const screens = { login: $('login-screen'), done: $('login-done-screen'), change: $('change-screen') };
  const pageTitle = { login: 'Log in', signup: 'Sign up', done: 'You’re logged in', change: 'Change the owner’s login' };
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
    $('login-owner-row').hidden = name !== 'login';
    if (name === 'login') selectTab(location.hash === '#signup' ? 'signup' : tab, { remember: false });
    else setTitle(name);
    if (focus && name !== 'login') $({ done: 'login-done-title', change: 'change-title' }[name]).focus();
  };
  const route = focus => show(location.hash === '#change' ? 'change' : auth.loggedIn() ? 'done' : 'login', focus);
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
  $('change-back-link').addEventListener('click', e => {
    e.preventDefault();
    history.pushState(null, '', location.pathname + location.search);
    route(true);
  });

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

  /* ---------- Field rules (shared by Sign up and the Forgot pop-ups) ---------- */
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

  /* ---------- The owner's check ---------- */
  const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const derive = async (kind, text, salt, iterations) => {
    const key = await crypto.subtle.importKey('raw', enc.encode(`${kind}:${text}`), 'PBKDF2', false, ['deriveBits']);
    return toHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
  };
  const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length &&
    [...a].reduce((d, c, i) => d | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;
  const noCrypto = () => !(window.crypto && crypto.subtle);
  const NO_CRYPTO = 'This browser can’t check the login on this address. Open the site’s https:// address and try again.';
  const loadCheck = async () => {
    const res = await fetch(CHECK_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    const cfg = await res.json();
    if (!cfg || !cfg.salt || !cfg.user || !cfg.pass || !(cfg.iterations > 0)) throw new Error('bad check file');
    return cfg;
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
    if (noCrypto()) { alertBox('login-alert', NO_CRYPTO); return; }
    busy(loginBtn, true, 'Checking…');
    let okUser, okPass;
    try {
      const cfg = await loadCheck();
      const salt = fromB64(cfg.salt);
      const [u, p] = await Promise.all([derive('user', user.toLowerCase(), salt, cfg.iterations), derive('pass', pass, salt, cfg.iterations)]);
      okUser = same(u, cfg.user);
      okPass = same(p, cfg.pass);
    } catch {
      busy(loginBtn, false, 'Log in');
      alertBox('login-alert', 'Couldn’t check the login just now. Check your internet connection and try again.');
      return;
    }
    busy(loginBtn, false, 'Log in');
    if (okUser && okPass) {
      auth.logIn($('login-keep-checkbox').checked);
      passIn.value = '';
      location.assign(afterLogin());
      return;
    }
    if (!okUser) setErr(userIn, 'Please enter a valid username or email.');
    if (!okPass) setErr(passIn, 'Please enter the correct password.');
    alertBox('login-alert', !okUser && !okPass ? 'The username and password are both wrong.'
      : !okUser ? 'The username is wrong.' : 'The password is wrong.');
    const first = okUser ? passIn : userIn;
    first.focus();
    first.select();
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
    const service = accounts();
    if (!service) { alertBox('signup-alert', NOT_READY + 'no account was made yet. Sign-up opens soon.', 'info'); return; }
    busy(signupBtn, true, 'Creating your account…');
    try {
      await service.signUp({ name: v('name'), email: v('email'), username: v('username'), password: su('password').value });
      auth.logIn(false);
      location.assign('../index.html#edit');
    } catch (err) {
      alertBox('signup-alert', err.message || 'Couldn’t create the account. Try again.');
      if (err.field) setErr(su(err.field), err.message);
    } finally { busy(signupBtn, false, 'Sign up'); }
  });

  /* ---------- Forgot username / password pop-ups ---------- */
  const forgot = (kind, { first, firstRule, newRules, send, save }) => {
    const dlg = $(`forgot-${kind}-dialog`);
    const form = $(`forgot-${kind}-form`);
    const step = name => {
      form.dataset.step = name;
      form.querySelectorAll('[data-step-panel]').forEach(p => { p.hidden = p.dataset.stepPanel !== name; });
    };
    clearOnType(form, `forgot-${kind}-alert`);
    $(`login-forgot-${kind}-btn`).addEventListener('click', () => {
      step('email');
      alertBox(`forgot-${kind}-alert`, '');
      form.querySelectorAll('input').forEach(i => setErr(i, ''));
      const typed = userIn.value.trim();
      if (typed && !$(first).value) $(first).value = kind === 'username' && !typed.includes('@') ? '' : typed;
      dlg.showModal();
      $(first).focus();
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      alertBox(`forgot-${kind}-alert`, '');
      const service = accounts();
      if (form.dataset.step === 'email') {
        const input = $(first);
        setErr(input, firstRule(input.value.trim()));
        if (firstBad(form)) return;
        if (!service) { alertBox(`forgot-${kind}-alert`, NOT_READY + 'no link was sent. This opens soon.', 'info'); return; }
        try { await send(service, input.value.trim()); alertBox(`forgot-${kind}-alert`, 'Check your email: we sent you a link. Open it on this device to continue.', 'ok'); }
        catch (err) { alertBox(`forgot-${kind}-alert`, err.message || 'Couldn’t send the link. Try again.'); }
        return;
      }
      newRules();
      if (firstBad(form)) return;
      try { await save(service); alertBox(`forgot-${kind}-alert`, kind === 'password' ? 'Saved. Log in with your new password.' : 'Saved. Log in with your new username.', 'ok'); }
      catch (err) { alertBox(`forgot-${kind}-alert`, err.message || 'Couldn’t save. Try again.'); }
    });
    return { dlg, step };
  };
  forgot('username', {
    first: 'forgot-username-email-input', firstRule: rules.email,
    newRules: () => {
      const n = $('forgot-username-new-input'), c = $('forgot-username-confirm-input');
      setErr(n, rules.username(n.value.trim()));
      setErr(c, rules.sameUsername(c.value.trim(), n.value.trim()));
    },
    send: (s, email) => s.sendUsernameLink(email),
    save: s => s.setUsername($('forgot-username-new-input').value.trim()),
  });
  forgot('password', {
    first: 'forgot-password-email-input', firstRule: rules.userOrEmail,
    newRules: () => {
      const n = $('forgot-password-new-input'), c = $('forgot-password-confirm-input');
      setErr(n, rules.password(n.value));
      setErr(c, rules.samePassword(c.value, n.value));
    },
    send: (s, who) => s.sendPasswordLink(who),
    save: s => s.setPassword($('forgot-password-new-input').value),
  });

  /* ---------- Change the owner's login (GitHub token) ---------- */
  const gh = (() => { try { return JSON.parse(localStorage.getItem('portfolio-github-v1') || '{}') || {}; } catch { return {}; } })();
  const repo = (() => {  // on github.io the address names the repository; elsewhere use the one saved in Edit portfolio
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    const firstSeg = location.pathname.split('/').filter(Boolean)[0];
    if (m && firstSeg && firstSeg !== 'login') return `${m[1]}/${firstSeg}`;
    return gh.repo || 'gopireddy146/qaportfolio';
  })();
  const branch = gh.branch || 'main';
  $('change-repo-text').textContent = `Saves to the repository ${repo} (${branch} branch).`;
  const tokenIn = $('change-token-input');
  try { tokenIn.value = gh.token || sessionStorage.getItem('portfolio-github-token') || ''; } catch { tokenIn.value = gh.token || ''; }
  const apiError = status => ({
    401: 'GitHub says the token is wrong or has expired. Make a new token and paste it again.',
    403: 'This token can’t write to the repository. Give it “Contents: Read and write” for this repository.',
    404: 'GitHub can’t find the repository or branch, or the token has no access to it.',
    409: 'The file changed on GitHub at the same moment. Press Save again.',
    422: 'GitHub refused the file. Press Save again.',
  }[status] || `GitHub returned an error (${status}). Try again in a minute.`);
  const OFFLINE = 'Couldn’t reach GitHub. Check your internet connection and try again.';
  const putFile = async (token, path, text, message) => {
    const url = `https://api.github.com/repos/${repo}/contents/${path}`;
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    let res;
    try { res = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' }); }
    catch { throw new Error(OFFLINE); }
    let sha;
    if (res.ok) sha = (await res.json()).sha;
    else if (res.status !== 404) throw new Error(apiError(res.status));
    try { res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message, content: btoa(text), branch, ...(sha ? { sha } : {}) }) }); }
    catch { throw new Error(OFFLINE); }
    if (!res.ok) throw new Error(apiError(res.status));
  };
  const changeForm = $('change-form');
  const nUser = $('change-username-input');
  const nPass = $('change-password-input');
  const nConfirm = $('change-confirm-input');
  const changeBtn = $('change-submit-btn');
  clearOnType(changeForm, 'change-alert');
  changeForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (changeBtn.disabled) return;
    const user = nUser.value.trim();
    const pass = nPass.value;
    const token = tokenIn.value.trim();
    alertBox('change-alert', '');
    setErr(nUser, user.length >= 3 ? '' : user ? 'Use at least 3 characters.' : 'Enter the new username.');
    setErr(nPass, pass.length >= 8 ? '' : pass ? 'Use at least 8 characters.' : 'Enter the new password.');
    setErr(nConfirm, !nConfirm.value ? 'Type the new password again.' : nConfirm.value !== pass ? 'The two passwords don’t match.' : '');
    setErr(tokenIn, token ? '' : 'Paste your GitHub access token.');
    if (firstBad(changeForm)) { alertBox('change-alert', 'Fix the fields marked below.'); return; }
    if (noCrypto()) { alertBox('change-alert', NO_CRYPTO); return; }
    busy(changeBtn, true, 'Saving…');
    try {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iterations = 310000;
      const [u, p] = await Promise.all([derive('user', user.toLowerCase(), salt, iterations), derive('pass', pass, salt, iterations)]);
      const file = JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA-256', iterations, salt: btoa(String.fromCharCode(...salt)), user: u, pass: p }, null, 2) + '\n';
      await putFile(token, 'data/login.json', file, 'Change the portfolio login');
    } catch (err) {
      busy(changeBtn, false, 'Save the new login');
      alertBox('change-alert', err.message || OFFLINE);
      return;
    }
    busy(changeBtn, false, 'Save the new login');
    nPass.value = nConfirm.value = '';
    alertBox('change-alert', 'Saved. The new username and password start working in about a minute, after GitHub updates the site.', 'ok');
  });

  route(false);
})();
