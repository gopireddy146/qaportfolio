/* ============================================================
   The owner's Log in page.
   data/login.json holds PBKDF2-SHA-256 values made from the username and the
   password (never the words themselves). What is typed is turned into the same
   values here and compared, so each wrong field gets its own message.
   The Change panel writes a new data/login.json to the repository with the
   owner's GitHub token, which is the real proof of who is asking.
   ============================================================ */
(() => {
  const $ = id => document.getElementById(id);
  const auth = window.portfolioAuth;
  const CHECK_URL = '../data/login.json';
  const AFTER_LOGIN = '../index.html#edit';
  const enc = new TextEncoder();
  const screens = { login: $('login-screen'), done: $('login-done-screen'), change: $('change-screen') };
  const titles = { login: 'login-title', done: 'login-done-title', change: 'change-title' };
  const pageTitles = { login: 'Log in', done: 'You’re logged in', change: 'Change the login' };

  /* ---------- Screens ---------- */
  const show = (name, focus) => {
    for (const [k, n] of Object.entries(screens)) n.hidden = k !== name;
    document.title = `${pageTitles[name]} · Gopi Reddy`;
    if (focus) $(titles[name]).focus();
  };
  const route = focus => show(location.hash === '#change' ? 'change' : auth.loggedIn() ? 'done' : 'login', focus);
  window.addEventListener('hashchange', () => route(true));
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
      if (![...form.querySelectorAll('[aria-invalid=true]')].length && $(alertId).dataset.tone !== 'ok') alertBox(alertId, '');
    }));
  const busy = (btn, on, text) => { btn.disabled = on; btn.textContent = text; };

  /* ---------- The check ---------- */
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
    setErr(userIn, user ? '' : 'Enter your username.');
    setErr(passIn, pass ? '' : 'Enter your password.');
    if (!user || !pass) {
      alertBox('login-alert', !user && !pass ? 'Enter your username and password.' : !user ? 'Enter your username.' : 'Enter your password.');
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
      location.assign(AFTER_LOGIN);
      return;
    }
    if (!okUser) setErr(userIn, 'Please enter a valid username.');
    if (!okPass) setErr(passIn, 'Please enter the correct password.');
    alertBox('login-alert', !okUser && !okPass ? 'The username and password are both wrong.'
      : !okUser ? 'The username is wrong.' : 'The password is wrong.');
    const first = okUser ? passIn : userIn;
    first.focus();
    first.select();
  });

  /* ---------- Change the login ---------- */
  const gh = (() => { try { return JSON.parse(localStorage.getItem('portfolio-github-v1') || '{}') || {}; } catch { return {}; } })();
  const repo = (() => {  // on github.io the address names the repository; elsewhere use the one saved in Edit portfolio
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    const first = location.pathname.split('/').filter(Boolean)[0];
    if (m && first && first !== 'login') return `${m[1]}/${first}`;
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
    const bad = changeForm.querySelector('[aria-invalid=true]');
    if (bad) { alertBox('change-alert', 'Fix the fields marked below.'); bad.focus(); return; }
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
