# Shared header + menu drawer markup. p = path prefix to the site root; home = '' on the portfolio page itself.
X = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
LOGO = '<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#e8251a"/><path d="M9 16.5l4.5 4.5L23 11.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
PEN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
KEY = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l4-4-4-4M14 12H4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
OUT = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
GROUPS = [
    ('Portfolio', [('Home', '#home', 'home'), ('About', '#about', 'about'), ('Skills', '#skills', 'skills'),
                   ('Experience', '#experience', 'experience'), ('Projects', '#projects', 'projects'), ('Contact', '#contact', 'contact')]),
    ('Career', [('Resume builder', 'resume/', 'resume'), ('Tell me about yourself', 'intro/', 'intro'), ('Mock interview', 'interview/', 'interview')]),
    ('Learn', [('Courses', 'courses/', 'courses'), ('Study plan', 'studyplan/', 'studyplan'), ('Languages', 'languages/', 'languages'), ('Notes', 'notes/', 'notes')]),
    ('More', [('Media', '#media', 'media'), ('Links', '#links', 'links'), ('Drafts', 'drafts/', 'drafts')]),
]

def header(p='', on_home=True, active=''):
    def href(h):
        if h.startswith('#'):
            return h if on_home else f'{p}index.html{h}'
        return f'{p}{h}'
    groups = ''
    for gi, (label, items) in enumerate(GROUPS):
        lis = ''.join(
            f'<li><a href="{href(h)}" id="nav-{k}-link" data-testid="nav-{k}-link" data-view="{k}"'
            f'{" aria-current=\"page\"" if k == active else ""}>{t}</a></li>' for t, h, k in items)
        groups += f'<p class="mgroup" id="menu-group-{label.lower()}-text">{label}</p><ul class="mlist" aria-labelledby="menu-group-{label.lower()}-text">{lis}</ul>'
    cur = lambda k: ' aria-current="page"' if active == k else ''
    groups += (f'<ul class="mlist medit">'
               f'<li class="guest-only"><a href="{href("login/")}" id="nav-login-link" data-testid="nav-login-link" data-view="login" data-login-link{cur("login")}>{KEY}Log in</a></li>'
               f'<li><a href="{href("#edit")}" id="nav-edit-link" data-testid="nav-edit-link" data-view="edit"{cur("edit")}>{PEN}Edit portfolio</a></li>'
               f'<li class="owner-only"><button type="button" class="mlink" id="nav-logout-btn" data-testid="nav-logout-btn" data-logout>{OUT}Log out</button></li>'
               '</ul>')
    return f'''  <header id="site-header" data-testid="site-header" class="head">
    <nav id="main-nav" data-testid="main-nav" class="nav wrap" aria-label="Main">
      <a href="{href('#home')}" id="nav-logo-link" data-testid="nav-logo-link" class="logo" aria-label="Home">
        {LOGO}
        <span id="nav-logo-text" data-testid="nav-logo-text">QA Portfolio</span>
      </a>
      <div class="navright">
        <a href="{href('#contact')}" id="nav-contact-btn" data-testid="nav-contact-btn" class="btn solid navcta">Contact me</a>
        <a href="{p}login/" id="nav-login-btn" data-testid="nav-login-btn" class="btn small navlogin guest-only" data-login-link>{KEY}<span>Log in</span></a>
        <button type="button" id="nav-logout-btn-head" data-testid="nav-logout-btn-head" class="btn small navlogin owner-only" data-logout>{OUT}<span>Log out</span></button>
        <button type="button" id="nav-menu-toggle-btn" data-testid="nav-menu-toggle-btn" class="menubtn"
                aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu-dialog">
          <span class="bars" aria-hidden="true"><span></span><span></span><span></span></span><span class="mlabel">Menu</span>
        </button>
      </div>
    </nav>
  </header>
  <dialog id="site-menu-dialog" data-testid="site-menu-dialog" class="drawer" aria-labelledby="site-menu-title">
    <div class="drawerhead">
      <p id="site-menu-title" data-testid="site-menu-title" class="drawertitle">Menu</p>
      <button type="button" id="site-menu-close-btn" data-testid="site-menu-close-btn" class="x" aria-label="Close menu">{X}</button>
    </div>
    <nav id="site-menu-nav" data-testid="site-menu-nav" aria-label="Site">{groups}</nav>
  </dialog>'''
