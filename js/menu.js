/* ============================================================
   The Menu (a drawer that holds every page), shared by every page.
   Also puts the current name into the header and footer, so a
   renamed portfolio shows the new name everywhere.
   ============================================================ */
/* The owner's login (see login/ and js/login.js). Visitors read everything without
   logging in; after the owner logs in on a device, the menu there shows Edit portfolio
   and Log out instead of Log in. Publishing still needs the owner's GitHub token: the
   login keeps editing out of visitors' way, the token is what protects the live site.
   On github.io the testing and live sites share one browser storage, so the key
   carries the repository name and each site has its own login. */
window.portfolioAuth = (() => {
  const gh = /\.github\.io$/i.test(location.hostname);
  const KEY = 'portfolio-login-v1' + (gh ? ':' + (location.pathname.split('/').filter(Boolean)[0] || '') : '');
  const DAYS = 30;
  const read = store => { try { return JSON.parse(window[store].getItem(KEY) || 'null'); } catch { return null; } };
  const loggedIn = () => {
    if (read('sessionStorage')) return true;  // until the browser is closed
    const kept = read('localStorage');        // "Keep me logged in": 30 days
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
  const home = () => document.getElementById('nav-logo-link')?.getAttribute('href') || 'index.html';
  const logOut = () => {
    clear();
    delete document.documentElement.dataset.owner;
    const h = home();
    if (h.startsWith('#')) { history.replaceState(null, '', h); location.reload(); }
    else location.href = h;
  };
  try { localStorage.removeItem('portfolio-owner-v1'); } catch {}  // the old #owner switch no longer works
  if (loggedIn()) document.documentElement.dataset.owner = 'on';
  else clear();
  document.addEventListener('click', e => {
    if (e.target.closest?.('[data-logout]')) { e.preventDefault(); logOut(); }
  });
  return { loggedIn, logIn, logOut };
})();
{
  const btn = document.getElementById('nav-menu-toggle-btn');
  const drawer = document.getElementById('site-menu-dialog');
  if (btn && drawer) {
    const setOpen = open => btn.setAttribute('aria-expanded', String(open));
    btn.addEventListener('click', () => {
      if (drawer.open) return;
      if (typeof drawer.showModal === 'function') drawer.showModal(); else drawer.setAttribute('open', '');
      setOpen(true);
      (drawer.querySelector('a[aria-current]') || drawer.querySelector('a'))?.focus({ preventScroll: true });
    });
    document.getElementById('site-menu-close-btn')?.addEventListener('click', () => drawer.close());
    drawer.addEventListener('close', () => setOpen(false));
    // A tap outside the drawer, or on any link in it, closes it
    drawer.addEventListener('click', e => {
      if (e.target === drawer || e.target.closest('a')) drawer.close();
    });
  }

  // The name: this browser's unpublished edits first, then the published profile
  let name = '';
  try { name = JSON.parse(localStorage.getItem('portfolio-draft-v1') || 'null')?.name || ''; } catch { /* no storage */ }
  name = name || window.PROFILE?.name || '';
  if (name) {
    const logo = document.getElementById('nav-logo-text');
    const foot = document.getElementById('footer-name-text');
    if (logo) logo.textContent = name;
    if (foot) foot.textContent = name;
  }
}

/* ============================================================
   Testing site: the same code as the live site. On the testing
   address only, show a strip at the top and ask search engines
   not to list the page. The live site never shows it.
   ============================================================ */
{
  const testing = /^\/testing-?portfolio(\/|$)/i.test(location.pathname) || /(^|\.)testingportfolio\.com$/i.test(location.hostname);
  if (testing) {
    document.documentElement.dataset.site = 'testing';
    const robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    // Keep "[Testing]" in the tab title, also when a page changes its title later
    const mark = () => { if (!document.title.startsWith('[Testing]')) document.title = '[Testing] ' + document.title; };
    mark();
    const t = document.querySelector('title');
    if (t) new MutationObserver(mark).observe(t, { childList: true, characterData: true, subtree: true });
    const bar = document.createElement('div');
    bar.id = 'testing-site-bar'; bar.dataset.testid = 'testing-site-bar'; bar.setAttribute('role', 'note');
    bar.textContent = 'Testing site: changes here are not live yet.';
    bar.style.cssText = 'background:#ffd166;color:#0b0d0f;font:600 14px/1.4 Inter,system-ui,sans-serif;text-align:center;padding:8px 16px';
    document.body.prepend(bar);
  }
}
