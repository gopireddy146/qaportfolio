/* ============================================================
   The Menu (a drawer that holds every page), shared by every page.
   ============================================================ */
/* The login state (window.portfolioAuth) is in js/auth.js, loaded in each page's <head>. */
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
