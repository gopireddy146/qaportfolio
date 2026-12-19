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

   On github.io the testing and live sites share one browser storage, so the key
   carries the repository name and each site has its own login.
   ============================================================ */
window.portfolioAuth = (() => {
  const me = document.currentScript;
  const ROOT = new URL('..', me.src).href;           // the site root (auth.js lives in js/)
  const LOGIN = ROOT + 'login/';
  const gh = /\.github\.io$/i.test(location.hostname);
  const KEY = 'portfolio-login-v1' + (gh ? ':' + (location.pathname.split('/').filter(Boolean)[0] || '') : '');
  const DAYS = 30;
  const read = store => { try { return JSON.parse(window[store].getItem(KEY) || 'null'); } catch { return null; } };
  const loggedIn = () => {
    if (read('sessionStorage')) return true;          // until the browser is closed
    const kept = read('localStorage');                 // "Keep me logged in": 30 days
    return !!(kept && typeof kept.t === 'number' && Date.now() - kept.t < DAYS * 864e5);
  };
  const clear = () => {
    for (const store of ['localStorage', 'sessionStorage']) { try { window[store].removeItem(KEY); } catch {} }
    try { localStorage.removeItem('portfolio-edit-mode'); } catch {}
  };
  const logIn = keep => {
    clear();
    try { window[keep ? 'localStorage' : 'sessionStorage'].setItem(KEY, JSON.stringify({ t: Date.now() })); } catch {}
    document.documentElement.dataset.owner = 'on';
  };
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
  const logOut = () => {
    clear();
    delete document.documentElement.dataset.owner;
    location.assign(ROOT + 'index.html#home');
    if (location.pathname.replace(/index\.html$/, '') === new URL(ROOT).pathname) location.reload();
  };

  try { localStorage.removeItem('portfolio-owner-v1'); } catch {}  // the old #owner switch no longer works
  const isIn = loggedIn();
  if (isIn) document.documentElement.dataset.owner = 'on';
  else clear();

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

  return { loggedIn, logIn, logOut, loginUrl, requireLogin, safeNext, root: ROOT };
})();
