/* ============================================================
   Login state, loaded in the <head> of every page (before anything is drawn).

   - Visitors can read every open page without logging in.
   - A page whose <script src=".../js/auth.js" data-gate> tag has data-gate
     (course lessons, notes pages, Drafts) sends visitors to the Log in page
     first, and back to that page after they log in.
   - Anything marked data-needs-login (Edit portfolio, Add media, Add link, the
     resume builder, the contact form on the sample portfolio) does the same
     when a visitor clicks or types in it.
   - After logging in on a device, <html data-owner="on"> shows the extras
     (.owner-only) and hides .guest-only (the Log in button).

   Accounts themselves live in Firebase (js/accounts.js). This file only keeps a
   small note of who is logged in on this device, so every page (even those that
   don't load Firebase) knows at once. On github.io the testing and live sites
   share one browser storage, so the note's key carries the repository name.
   ============================================================ */
window.portfolioAuth = (() => {
  const me = document.currentScript;
  const ROOT = new URL('..', me.src).href;           // the site root (auth.js lives in js/)
  const LOGIN = ROOT + 'login/';
  const gh = /\.github\.io$/i.test(location.hostname);
  const KEY = 'portfolio-login-v2' + (gh ? ':' + (location.pathname.split('/').filter(Boolean)[0] || '') : '');
  const DAYS = 30;
  const read = store => { try { return JSON.parse(window[store].getItem(KEY) || 'null'); } catch { return null; } };
  const loggedIn = () => {
    if (read('sessionStorage')) return true;          // until the browser is closed
    const kept = read('localStorage');                 // "Keep me logged in": 30 days since the last visit
    return !!(kept && typeof kept.t === 'number' && Date.now() - kept.t < DAYS * 864e5);
  };
  const clear = () => {
    for (const store of ['localStorage', 'sessionStorage']) { try { window[store].removeItem(KEY); } catch {} }
    try { localStorage.removeItem('portfolio-edit-mode'); } catch {}
  };
  const logIn = (keep, account = {}) => {
    clear();
    const { uid = '', username = '', name = '' } = account || {};
    try { window[keep ? 'localStorage' : 'sessionStorage'].setItem(KEY, JSON.stringify({ t: Date.now(), uid, username, name })); } catch {}
    document.documentElement.dataset.owner = 'on';
  };
  const account = () => (loggedIn() ? read('sessionStorage') || read('localStorage') : null);
  // Where to come back to after logging in: only a page of this site.
  const safeNext = next => {
    try {
      const u = new URL(next, location.href);
      return u.origin === location.origin && u.href.startsWith(ROOT) && !u.pathname.startsWith(new URL(LOGIN).pathname) ? u.pathname + u.search + u.hash : '';
    } catch { return ''; }
  };
  const loginUrl = (next = location.href) => {
    const n = safeNext(next);
    return LOGIN + (n ? '?next=' + encodeURIComponent(n) : '');
  };
  const requireLogin = next => location.assign(loginUrl(next));
  // Forget the Firebase sign-in on this device too, even on pages that never loaded Firebase
  const forgetFirebase = async () => {
    try { await window.QAAccounts?.signOut(); } catch {}
    try { Object.keys(sessionStorage).filter(k => k.startsWith('firebase:')).forEach(k => sessionStorage.removeItem(k)); } catch {}
    try { indexedDB.deleteDatabase('firebaseLocalStorageDb'); } catch {}
  };
  const logOut = async ({ go = true } = {}) => {
    clear();
    try { localStorage.removeItem('portfolio-mine-v1'); } catch {}
    delete document.documentElement.dataset.owner;
    await forgetFirebase();
    if (!go) return;
    location.assign(ROOT + 'index.html#home');
    if (location.pathname.replace(/index\.html$/, '') === new URL(ROOT).pathname) location.reload();
  };

  try { ['portfolio-owner-v1', 'portfolio-login-v1', 'portfolio-login-v1' + KEY.slice('portfolio-login-v2'.length)].forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }); } catch {}  // older logins no longer count
  const isIn = loggedIn();
  if (isIn) document.documentElement.dataset.owner = 'on';
  else clear();
  // A kept login lasts 30 days from the last visit, not from the day you logged in: each visit (once a day) moves it on
  if (isIn) {
    const kept = read('localStorage');
    if (kept && typeof kept.t === 'number' && Date.now() - kept.t > 864e5) {
      try { localStorage.setItem(KEY, JSON.stringify({ ...kept, t: Date.now() })); } catch {}
    }
  }
  // The portfolio page shows your own portfolio (or a shared one, ?u=…): hide the sample until it has loaded
  if ([ROOT, ROOT + 'index.html'].includes(location.href.split(/[?#]/)[0]) && (isIn || new URLSearchParams(location.search).has('u'))) {
    document.documentElement.dataset.pfLoading = 'on';
    setTimeout(() => { delete document.documentElement.dataset.pfLoading; }, 15000);
  }

  // Locked page: go to Log in before anything shows.
  if (me.hasAttribute('data-gate') && !isIn) {
    document.documentElement.style.visibility = 'hidden';
    location.replace(loginUrl());
  }

  // Actions that need a login.
  const ACT = 'a,button,input,select,textarea,label,summary,[contenteditable=""],[contenteditable=true],[role=button]';
  const guard = e => {
    if (loggedIn()) return;
    const zone = e.target.closest?.('[data-needs-login]');
    if (!zone) return;
    const act = e.target.closest(ACT);
    if (!act || !zone.contains(act) && act !== zone) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const next = zone.dataset.needsLogin || (act.tagName === 'A' && act.getAttribute('href')) || location.href;
    requireLogin(next);
  };
  document.addEventListener('click', guard, true);
  document.addEventListener('focusin', e => { if (e.target.matches?.('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable]')) guard(e); }, true);
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-logout]')) { e.preventDefault(); logOut(); }
  });
  // Log in links remember the page they were clicked on.
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-login-link]').forEach(a => { a.href = loginUrl(); });
  });

  return { loggedIn, logIn, logOut, account, loginUrl, requireLogin, safeNext, root: ROOT };
})();
