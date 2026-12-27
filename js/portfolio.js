/* ============================================================
   Portfolio: the brief home page, the menu pages (views) and editing.

   Which portfolio shows (decided at the bottom of this file)
     sample   visitors: window.PROFILE (js/profile-data.js), read-only.
     public   ?u=username: that person's saved portfolio, read-only.
              Its contact form sends to the email in their details.
     mine     logged in: your own portfolio from your account
              (js/accounts.js). Edits are kept in this browser as a draft
              and shown at once; "Save to my account" saves them, and
              everyone with your link sees them.

   Views
     Only the section named in the address shows: #about, #skills,
     #experience, #projects, #media, #links, #contact, #edit.
     No name (or #home) shows the brief home page.

   Elements are found by id or data-testid, the same locators a test uses.
   ============================================================ */
const startPortfolio = SOURCE => {
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];

  const DRAFT_KEY = SOURCE.mode === 'mine' ? `portfolio-draft-v1:${SOURCE.account.uid}` : 'portfolio-draft-v1';  // unsaved edits (whole profile, may hold photoData)
  const PUB_KEY = 'portfolio-published-v1';      // { json, at } what was last published from here, until it is live
  const PHOTO_KEY = 'portfolio-photo-cache-v1';  // { path, data } a just-published photo, until it is live
  const EDIT_KEY = 'portfolio-edit-mode';
  const GH_KEY = 'portfolio-github-v1';          // { repo, branch, token? }
  const TOKEN_SESSION_KEY = 'portfolio-github-token';
  const DEFAULT_PHOTO = 'img/sample-portrait.svg';

  /* ---------- Small helpers ---------- */
  const str = v => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
  const splitList = s => String(s || '').split(/[,\n]/).map(x => x.trim()).filter(Boolean);
  const lines = s => String(s || '').split('\n').map(x => x.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
  const list = v => (Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === 'string' ? splitList(v) : []);
  const uniq = a => a.filter((x, i) => a.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
  const slug = t => str(t).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  const store = {
    get: (k, fallback = null) => { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
    del: k => { try { localStorage.removeItem(k); } catch { /* ignore */ } },
  };
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;   // only used with fixed strings (icons)
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(x => x != null && x !== false));
    return n;
  };
  const isUrl = u => { try { return /^https?:$/.test(new URL(u).protocol) && new URL(u).hostname.includes('.'); } catch { return false; } };
  const withHttps = u => (u && !/^[a-z][a-z0-9+.-]*:/i.test(u) ? `https://${u}` : u);
  const shortUrl = u => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

  /* ---------- The content ---------- */
  // One fixed shape, so two copies can be compared and saved predictably
  // The made-up projects an earlier sample portfolio had: dropped from saved portfolios unless the person changed them
  const OLD_SAMPLE_PROJECTS = new Set([["E-commerce regression suite", "Search, cart, checkout and account flows automated end to end and run in parallel across Chrome, Firefox and Edge."], ["Banking REST API suite", "Account, payee and transfer endpoints covered with positive, negative and authorisation checks plus schema validation."], ["BDD acceptance tests", "Business-readable Gherkin features that product owners review, backed by step definitions on Selenium."], ["Android app smoke pack", "Login, home feed and profile checks on Android emulators, run before every release build is shared."], ["Nightly test pipeline", "Jenkins and GitHub Actions jobs that spin up Selenium Grid in Docker, run the suites and publish reports."]].map(([n, s]) => `${n}|${s}`));
  const normalize = p => {
    p = p || {};
    return {
      name: str(p.name), role: str(p.role), summary: str(p.summary),
      photo: str(p.photo) || DEFAULT_PHOTO, photoAlt: str(p.photoAlt),
      location: str(p.location), email: str(p.email), phone: str(p.phone), linkedin: str(p.linkedin), github: str(p.github),
      keySkills: list(p.keySkills), openTo: list(p.openTo),
      about: { title: str(p.about?.title), text: str(p.about?.text), testingTypes: list(p.about?.testingTypes) },
      skills: (Array.isArray(p.skills) ? p.skills : []).map(g => ({ group: str(g?.group), items: list(g?.items) })).filter(g => g.group),
      experience: (Array.isArray(p.experience) ? p.experience : []).map(j => ({
        title: str(j?.title), company: str(j?.company), from: str(j?.from), to: str(j?.to), current: !!j?.current, points: list(j?.points),
      })).filter(j => j.title),
      projects: (Array.isArray(p.projects) ? p.projects : []).map(x => ({
        name: str(x?.name), type: str(x?.type) || 'Other', summary: str(x?.summary), tools: list(x?.tools),
        goal: str(x?.goal), did: list(x?.did), how: list(x?.how),
      })).filter(x => x.name && !OLD_SAMPLE_PROJECTS.has(`${x.name}|${x.summary}`)),
    };
  };
  const canon = p => JSON.stringify(normalize(p));
  const live = normalize(SOURCE.profile);
  const canEdit = () => SOURCE.mode === 'mine';
  let neverSaved = !!SOURCE.isNew;

  // What was last published from this browser counts as published until GitHub Pages serves it
  let pubRecord = SOURCE.mode === 'sample' ? store.get(PUB_KEY) : null;
  if (pubRecord && pubRecord.json === canon(live)) { store.del(PUB_KEY); pubRecord = null; }
  let baseline = pubRecord ? normalize(JSON.parse(pubRecord.json)) : live;
  let photoCache = SOURCE.mode === 'sample' ? store.get(PHOTO_KEY) : null;
  if (photoCache && photoCache.path === live.photo) { store.del(PHOTO_KEY); photoCache = null; }

  let data = (() => {
    const d = store.get(DRAFT_KEY);
    if (!d) return normalize(baseline);
    const n = normalize(d);
    if (d.photoData) n.photoData = d.photoData;
    return n;
  })();
  const isDirty = () => !!data.photoData || canon(data) !== canon(baseline);
  let lastSaveFailed = false;
  const saveDraft = () => {
    if (!isDirty()) { store.del(DRAFT_KEY); lastSaveFailed = false; return true; }
    lastSaveFailed = !store.set(DRAFT_KEY, data);
    return !lastSaveFailed;
  };
  if (!isDirty()) store.del(DRAFT_KEY);
  const photoSrc = d => d.photoData || (photoCache && photoCache.path === d.photo ? photoCache.data : d.photo);

  /* ---------- Rendering ---------- */
  const PEN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BIN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const editing = () => document.body.dataset.edit === 'on';
  const setText = (id, t) => { const n = byId(id); if (n) n.textContent = t; };
  const fillChips = (id, items, testid, key) => {
    byId(id).replaceChildren(...items.map(t => el('li', { 'data-testid': testid, [`data-${key}`]: slug(t) }, t)));
  };

  const renderHome = () => {
    setText('hero-name-title', data.name);
    setText('hero-role-value', data.role);
    setText('hero-summary-text', data.summary);
    const img = byId('hero-portrait-img');
    img.src = photoSrc(data);
    img.alt = data.photoAlt || `Photo of ${data.name}`;
    fillChips('hero-stack-list', data.keySkills, 'hero-stack-item', 'skill');
    byId('home-projects-grid').replaceChildren(...data.projects.slice(0, 3).map((p, i) => projectCard(p, i, 'home')));
    byId('home-projects').querySelector('.headrow a').hidden = data.projects.length <= 3;
    byId('home-projects').dataset.count = String(data.projects.length);
    byId('home-projects').classList.toggle('noprojects', !data.projects.length);
  };

  const renderAbout = () => {
    setText('about-title', data.about.title || `About ${data.name}`);
    setText('about-summary-text', data.about.text);
    fillChips('about-testing-types-list', data.about.testingTypes, 'testing-type-item', 'type');
    fillChips('about-roles-list', data.openTo, 'about-role-item', 'role');
  };

  /* Skills: groups of chips. With editing on: add a skill, delete a skill, rename or delete a group. */
  const groupConfirm = new Map();
  const renderSkills = () => {
    const ed = editing();
    byId('skills-grid').replaceChildren(...data.skills.map((g, gi) => {
      const key = slug(g.group);
      const head = el('div', { class: 'grouphead' }, el('h3', { id: `skills-${key}-title`, 'data-testid': 'skill-group-title' }, g.group));
      if (ed) {
        const del = el('button', { type: 'button', class: 'iconbtn danger', 'data-testid': 'skill-group-delete-btn', 'data-group': key,
          'aria-label': `Delete the group ${g.group}`, 'data-state': groupConfirm.get(key) ? 'confirm' : 'idle', html: BIN,
          onclick: () => {
            if (!groupConfirm.get(key)) {
              groupConfirm.set(key, true);
              renderSkills();
              toast(`Press the bin again to delete the group “${g.group}”.`);
              setTimeout(() => { if (groupConfirm.get(key)) { groupConfirm.delete(key); renderSkills(); } }, 5000);
              return;
            }
            groupConfirm.delete(key);
            const before = structuredClone(data.skills);
            data.skills.splice(gi, 1);
            commit(`Deleted the group “${g.group}”.`, () => { data.skills = before; });
          } });
        const ren = el('button', { type: 'button', class: 'iconbtn', 'data-testid': 'skill-group-rename-btn', 'data-group': key,
          'aria-label': `Rename the group ${g.group}`, html: PEN, onclick: () => openGroupDialog(gi) });
        head.append(el('div', { class: 'groupbtns' }, ren, del));
      }
      const chips = el('ul', { class: 'chips' }, g.items.map((s, si) => el('li', { id: `skill-${key}-${slug(s)}-chip`, 'data-testid': 'skill-chip', 'data-skill': slug(s) },
        el('span', {}, s),
        ed && el('button', { type: 'button', class: 'chipx', 'data-testid': 'skill-delete-btn', 'data-skill': slug(s), 'aria-label': `Delete ${s}`,
          html: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
          onclick: () => {
            const before = structuredClone(data.skills);
            g.items.splice(si, 1);
            commit(`Deleted “${s}”.`, () => { data.skills = before; });
          } }))));
      const card = el('article', { id: `skills-${key}-card`, 'data-testid': 'skill-group-card', 'data-group': key, class: 'card' }, head, chips);
      if (ed) {
        const input = el('input', { type: 'text', id: `skill-add-${key}-input`, 'data-testid': 'skill-add-input', 'data-group': key, maxlength: '60',
          autocomplete: 'off', placeholder: 'Add a skill (or several, with commas)', 'aria-label': `Add a skill to ${g.group}`, 'aria-describedby': `skill-add-${key}-error` });
        const err = el('p', { class: 'error', id: `skill-add-${key}-error`, 'data-testid': 'skill-add-error', 'aria-live': 'polite' });
        const form = el('form', { class: 'addskill', 'data-testid': 'skill-add-form', 'data-group': key, novalidate: true, onsubmit: e => {
          e.preventDefault();
          const want = splitList(input.value);
          if (!want.length) { err.textContent = 'Type a skill first.'; input.focus(); return; }
          const fresh = uniq(want).filter(s => !g.items.some(x => x.toLowerCase() === s.toLowerCase()));
          if (!fresh.length) { err.textContent = want.length === 1 ? 'That skill is already in this group.' : 'Those skills are already in this group.'; input.focus(); return; }
          g.items.push(...fresh);
          commit(fresh.length === 1 ? `Added “${fresh[0]}”.` : `Added ${fresh.length} skills.`);
          byId(`skill-add-${key}-input`)?.focus();
        } }, input, el('button', { type: 'submit', class: 'btn solid small', 'data-testid': 'skill-add-btn', 'data-group': key }, 'Add'));
        card.append(form, err);
      }
      return card;
    }));
    if (!data.skills.length) byId('skills-grid').append(el('p', { class: 'mediaempty', 'data-testid': 'skills-empty-text' }, 'No skills added yet.'));
  };

  /* Experience: newest first. With editing on: add, edit and delete jobs. */
  const yearOf = t => { const m = String(t || '').match(/(19|20)\d{2}/g); return m ? Number(m[m.length - 1]) : 0; };
  const sortJobs = jobs => jobs.map((j, i) => [j, i]).sort(([a, ai], [b, bi]) => {
    const ka = a.current ? 9999 : yearOf(a.to) || yearOf(a.from), kb = b.current ? 9999 : yearOf(b.to) || yearOf(b.from);
    return kb - ka || yearOf(b.from) - yearOf(a.from) || ai - bi;
  }).map(([j]) => j);
  const jobWhen = j => `${j.from}${j.current ? ' – present' : j.to ? ` – ${j.to}` : ''}`;
  const confirmState = new Map();
  const twoPress = (key, label, onConfirm) => {
    if (!confirmState.get(key)) {
      confirmState.set(key, true);
      renderAll();
      toast(`Press Delete again to delete “${label}”.`);
      setTimeout(() => { if (confirmState.get(key)) { confirmState.delete(key); renderAll(); } }, 5000);
      return;
    }
    confirmState.delete(key);
    onConfirm();
  };
  const renderExperience = () => {
    const ed = editing();
    byId('experience-list').replaceChildren(...data.experience.map((j, i) => {
      const key = `job-${i}`;
      const body = el('div', {},
        el('h3', { 'data-testid': 'experience-role-title' }, j.title),
        el('p', { class: 'org', 'data-testid': 'experience-org-text' }, j.company),
        j.points.length && el('ul', {}, j.points.map(p => el('li', {}, p))));
      if (ed) {
        body.append(el('div', { class: 'cardbtns' },
          el('button', { type: 'button', class: 'btn line small', 'data-testid': 'experience-edit-btn', 'data-index': String(i), 'aria-haspopup': 'dialog',
            'aria-label': `Edit ${j.title}`, onclick: () => openJobDialog(i) }, 'Edit'),
          el('button', { type: 'button', class: 'btn line small danger', 'data-testid': 'experience-delete-btn', 'data-index': String(i),
            'data-state': confirmState.get(key) ? 'confirm' : 'idle', 'aria-label': `Delete ${j.title}`,
            onclick: () => twoPress(key, j.title, () => {
              const before = structuredClone(data.experience);
              data.experience.splice(i, 1);
              commit(`Deleted “${j.title}”.`, () => { data.experience = before; });
            }) }, confirmState.get(key) ? 'Press again to delete' : 'Delete')));
      }
      return el('li', { id: `exp-${i}-item`, 'data-testid': 'experience-item', 'data-index': String(i), 'data-current': String(j.current) },
        el('p', { class: 'when', 'data-testid': 'experience-when-text' }, jobWhen(j)), body);
    }));
    byId('experience-empty-text').hidden = data.experience.length > 0;
  };

  /* Projects: filters by type, cards, details pop-up. With editing on: add, edit and delete. */
  let projFilter = 'all';
  const projectKeys = () => {
    const used = new Map();
    return data.projects.map(p => {
      const base = slug(p.name);
      const n = (used.get(base) || 0) + 1;
      used.set(base, n);
      return n > 1 ? `${base}-${n}` : base;
    });
  };
  const projectCard = (p, i, where = 'projects') => {
    const key = projectKeys()[i];
    const prefix = where === 'home' ? 'home-project' : 'project';
    const card = el('article', { id: `${prefix}-${key}-card`, 'data-testid': where === 'home' ? 'home-project-card' : 'project-card',
      'data-project': key, 'data-category': slug(p.type), class: 'card proj' },
      el('p', { class: 'kind' }, p.type),
      el('h3', { id: `${prefix}-${key}-title`, 'data-testid': where === 'home' ? 'home-project-title' : 'project-title' }, p.name),
      el('p', {}, p.summary),
      p.tools.length && el('ul', { class: 'tags' }, p.tools.map(t => el('li', {}, t))));
    const btns = el('div', { class: 'cardbtns' },
      el('button', { type: 'button', id: `${prefix}-${key}-details-btn`, 'data-testid': where === 'home' ? 'home-project-details-btn' : 'project-details-btn', 'data-project': key,
        'aria-haspopup': 'dialog', class: 'btn small', onclick: e => openProject(i, e.currentTarget) }, 'View details'));
    if (where !== 'home' && editing()) {
      const ck = `project-${i}`;
      btns.append(
        el('button', { type: 'button', class: 'btn line small', 'data-testid': 'project-edit-btn', 'data-project': key, 'aria-haspopup': 'dialog',
          'aria-label': `Edit ${p.name}`, onclick: () => openProjectDialog(i) }, 'Edit'),
        el('button', { type: 'button', class: 'btn line small danger', 'data-testid': 'project-delete-btn', 'data-project': key,
          'data-state': confirmState.get(ck) ? 'confirm' : 'idle', 'aria-label': `Delete ${p.name}`,
          onclick: () => twoPress(ck, p.name, () => {
            const before = structuredClone(data.projects);
            data.projects.splice(i, 1);
            commit(`Deleted “${p.name}”.`, () => { data.projects = before; });
          }) }, confirmState.get(ck) ? 'Press again to delete' : 'Delete'));
    }
    card.append(btns);
    return card;
  };
  // Only the projects the person added (Edit portfolio → Add project); no type filters
  const renderProjects = () => {
    byId('projects-grid').replaceChildren(...data.projects.map((p, i) => projectCard(p, i)));
    const n = data.projects.length;
    setText('projects-count-text', n ? `${n} project${n === 1 ? '' : 's'}`
      : SOURCE.mode === 'mine' ? 'No projects yet. Press Edit portfolio, then Add project, to add your first one.' : 'No projects added yet.');
    byId('projects-count-text').dataset.empty = String(!n);
  };

  const projDialog = byId('project-dialog');
  let projOpener = null;
  const openProject = (i, btn) => {
    const p = data.projects[i];
    if (!p) return;
    setText('project-dialog-title', p.name);
    const body = byId('project-dialog-body');
    body.replaceChildren(
      el('p', { class: 'kind' }, p.type),
      el('p', {}, p.goal ? `Goal: ${p.goal}` : p.summary),
      p.did.length && el('h4', {}, 'What I tested or automated'), p.did.length && el('ul', {}, p.did.map(x => el('li', {}, x))),
      p.how.length && el('h4', {}, 'How'), p.how.length && el('ul', {}, p.how.map(x => el('li', {}, x))),
      p.tools.length && el('h4', {}, 'Tools'), p.tools.length && el('ul', { class: 'tags' }, p.tools.map(x => el('li', {}, x))));
    projDialog.dataset.project = projectKeys()[i];
    projOpener = btn;
    projDialog.showModal();
  };
  byId('project-dialog-close-btn').addEventListener('click', () => projDialog.close());
  projDialog.addEventListener('click', e => { if (e.target === projDialog) projDialog.close(); });
  projDialog.addEventListener('close', () => { projDialog.dataset.project = ''; if (projOpener?.isConnected) projOpener.focus(); });

  // The contact page shows only the form; the owner's email is kept (hidden) as where messages go
  const renderContact = () => {
    setText('contact-email-text', data.email);
    const row = (key, value, show) => {
      const term = byId(`contact-${key}-term`), dd = byId(`contact-${key}-text`) || byId(`contact-${key}-item`);
      if (!term || !dd) return;
      term.hidden = !show;
      dd.hidden = !show;
      if (show && value) {
        const a = byId(`contact-${key}-link`);
        if (a) { a.href = value; a.textContent = shortUrl(value); } else dd.textContent = value;
      }
    };
    row('phone', data.phone, !!data.phone);
    row('location', data.location, !!data.location);
    row('linkedin', data.linkedin, !!data.linkedin);
    row('github', data.github, !!data.github);
    if (byId('contact-roles-list')) fillChips('contact-roles-list', data.openTo, 'contact-role-item', 'role');
  };
  const renderFooter = () => {
    setText('footer-name-text', data.name);
    setText('footer-role-text', data.role);
    byId('footer-linkedin-item').hidden = !data.linkedin;
    if (data.linkedin) byId('footer-linkedin-link').href = data.linkedin;
    byId('footer-github-item').hidden = !data.github;
    if (data.github) byId('footer-github-link').href = data.github;
  };

  const renderAll = () => {
    renderHome();
    renderAbout();
    renderSkills();
    renderExperience();
    renderProjects();
    renderContact();
    renderFooter();
    renderPublishState();
    setTitle();
  };

  /* ---------- Saving an edit, with Undo ---------- */
  const toastBox = el('div', { id: 'edit-toast', 'data-testid': 'edit-toast', class: 'toast', role: 'status', 'aria-live': 'polite', hidden: true },
    el('span', { id: 'edit-toast-text', 'data-testid': 'edit-toast-text' }),
    el('button', { type: 'button', id: 'edit-toast-undo-btn', 'data-testid': 'edit-toast-undo-btn', class: 'textbtn' }, 'Undo'));
  document.body.append(toastBox);
  let toastTimer = 0;
  let undoFn = null;
  const toast = (msg, undo = null) => {
    setText('edit-toast-text', msg);
    undoFn = undo;
    byId('edit-toast-undo-btn').hidden = !undo;
    toastBox.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBox.hidden = true; undoFn = null; }, undo ? 8000 : 4000);
  };
  byId('edit-toast-undo-btn').addEventListener('click', () => {
    if (!undoFn) return;
    undoFn();
    undoFn = null;
    saveDraft();
    renderAll();
    toast('Undone.');
  });
  // Every change goes through here: keep it in this browser and show it everywhere at once
  const commit = (message, undo) => {
    data = Object.assign(normalize(data), data.photoData ? { photoData: data.photoData } : {});
    const ok = saveDraft();
    renderAll();
    if (!ok) toast('This browser couldn’t keep the change (storage is full or turned off). It will be lost on reload.');
    else if (message) toast(message, undo || null);
  };

  /* ---------- Views (menu pages) ---------- */
  const VIEWS = ['home', 'about', 'skills', 'experience', 'projects', 'media', 'links', 'contact', 'edit'];
  const TITLES = { about: 'About', skills: 'Skills', experience: 'Experience', projects: 'Projects', media: 'Photos and videos',
                   links: 'Links', contact: 'Contact', edit: 'Edit portfolio' };
  let view = '';
  const viewFromHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'main-content') return view || 'home';
    if (h.startsWith('media-')) return 'media';
    if (h === 'owner' || (h === 'edit' && !canEdit())) {  // editing is for your own portfolio, after logging in
      history.replaceState(null, '', '#home');
      if (window.portfolioAuth.loggedIn()) location.assign(location.pathname + '#edit');
      else window.portfolioAuth.requireLogin(location.pathname + '#edit');
      return 'home';
    }
    if (h === 'edit') return 'edit';
    return VIEWS.includes(h) ? h : 'home';
  };
  const setTitle = () => {
    document.title = view && view !== 'home' ? `${TITLES[view]} · ${data.name}` : `${data.name} · ${data.role}`;
  };
  const showView = (v, userAction) => {
    const changed = v !== view;
    view = v;
    all('main > section[data-view]').forEach(s => { s.hidden = s.dataset.view !== v; });
    document.body.dataset.view = v;
    all('#site-menu-nav a[data-view]').forEach(a => {
      if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    byId('nav-contact-btn').hidden = v === 'contact';
    setTitle();
    updateEditBar();
    if (v === 'edit') fillProfileForm();
    if (changed && userAction) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const h = document.querySelector(`main > section[data-view="${v}"] h1, main > section[data-view="${v}"] h2`);
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
  };
  window.addEventListener('hashchange', () => showView(viewFromHash(), true));

  /* ---------- Edit mode ---------- */
  const editBar = byId('edit-mode-bar');
  const editCheck = byId('edit-mode-checkbox');
  const updateEditBar = () => {
    editBar.hidden = !editing() || view === 'edit';
    setText('edit-mode-state-text', isDirty() ? 'You have unpublished changes.' : 'Changes are saved in this browser.');
  };
  const setEditing = on => {
    document.body.dataset.edit = on ? 'on' : 'off';
    editCheck.checked = on;
    store.set(EDIT_KEY, on);
    confirmState.clear();
    groupConfirm.clear();
    renderAll();
    updateEditBar();
  };
  editCheck.addEventListener('change', () => setEditing(editCheck.checked));
  byId('edit-mode-off-btn').addEventListener('click', () => setEditing(false));
  // Links on the Edit page turn editing on before they open the page
  ['edit-skills-link', 'edit-experience-link', 'edit-projects-link', 'hero-edit-link', 'about-edit-link']
    .forEach(id => byId(id)?.addEventListener('click', () => { if (!editing() && id.startsWith('edit-')) setEditing(true); }));

  /* ---------- Skill group pop-up ---------- */
  const groupDialog = byId('group-dialog');
  let groupIndex = -1;
  const openGroupDialog = (gi = -1) => {
    groupIndex = gi;
    byId('group-form').reset();
    setText('group-dialog-title', gi < 0 ? 'Add a skill group' : 'Rename the skill group');
    byId('group-skills-field').hidden = gi >= 0;
    byId('group-name-input').value = gi < 0 ? '' : data.skills[gi].group;
    setText('group-name-error', '');
    groupDialog.showModal();
    byId('group-name-input').focus();
  };
  byId('skills-add-group-btn').addEventListener('click', () => openGroupDialog(-1));
  [byId('group-close-btn'), byId('group-cancel-btn')].forEach(b => b.addEventListener('click', () => groupDialog.close()));
  byId('group-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = str(byId('group-name-input').value);
    const err = byId('group-name-error');
    if (!name) { err.textContent = 'Enter a group name.'; byId('group-name-input').focus(); return; }
    if (data.skills.some((g, i) => i !== groupIndex && g.group.toLowerCase() === name.toLowerCase())) { err.textContent = 'There is already a group with this name.'; byId('group-name-input').focus(); return; }
    if (groupIndex < 0) {
      data.skills.push({ group: name, items: uniq(splitList(byId('group-skills-input').value)) });
      groupDialog.close();
      commit(`Added the group “${name}”.`);
    } else {
      const old = data.skills[groupIndex].group;
      data.skills[groupIndex].group = name;
      groupDialog.close();
      commit(old === name ? '' : `Renamed “${old}” to “${name}”.`);
    }
  });

  /* ---------- Job pop-up ---------- */
  const jobDialog = byId('job-dialog');
  let jobIndex = -1;
  const jobFields = ['title', 'company', 'from', 'to'];
  const openJobDialog = (i = -1) => {
    jobIndex = i;
    byId('job-form').reset();
    jobFields.forEach(f => setText(`job-${f}-error`, ''));
    setText('job-dialog-title', i < 0 ? 'Add a job' : 'Edit the job');
    const j = data.experience[i];
    if (j) {
      jobFields.forEach(f => { byId(`job-${f}-input`).value = j[f]; });
      byId('job-current-checkbox').checked = j.current;
      byId('job-points-input').value = j.points.join('\n');
    }
    byId('job-to-input').disabled = byId('job-current-checkbox').checked;
    jobDialog.showModal();
    byId('job-title-input').focus();
  };
  byId('experience-add-btn').addEventListener('click', () => openJobDialog(-1));
  byId('job-current-checkbox').addEventListener('change', e => {
    byId('job-to-input').disabled = e.target.checked;
    if (e.target.checked) { byId('job-to-input').value = ''; setText('job-to-error', ''); }
  });
  [byId('job-close-btn'), byId('job-cancel-btn')].forEach(b => b.addEventListener('click', () => jobDialog.close()));
  byId('job-form').addEventListener('submit', e => {
    e.preventDefault();
    const v = Object.fromEntries(jobFields.map(f => [f, str(byId(`job-${f}-input`).value)]));
    const current = byId('job-current-checkbox').checked;
    const errs = {
      title: v.title ? '' : 'Enter the job title.',
      company: v.company ? '' : 'Enter the company.',
      from: v.from ? '' : 'Enter when you started, e.g. Jan 2025.',
      to: current || v.to ? '' : 'Enter when you left, or tick “I work here now”.',
    };
    if (!errs.from && !errs.to && !current && yearOf(v.to) && yearOf(v.from) && yearOf(v.to) < yearOf(v.from)) errs.to = 'The end can’t be before the start.';
    jobFields.forEach(f => setText(`job-${f}-error`, errs[f]));
    const bad = jobFields.find(f => errs[f]);
    if (bad) { byId(`job-${bad}-input`).focus(); return; }
    const job = { ...v, to: current ? '' : v.to, current, points: lines(byId('job-points-input').value) };
    if (jobIndex < 0) data.experience.push(job); else data.experience[jobIndex] = job;
    data.experience = sortJobs(data.experience);
    jobDialog.close();
    commit(jobIndex < 0 ? `Added “${job.title}”.` : `Saved “${job.title}”.`);
  });

  /* ---------- Project pop-up ---------- */
  const projEditDialog = byId('project-edit-dialog');
  let projIndex = -1;
  const openProjectDialog = (i = -1) => {
    projIndex = i;
    byId('project-edit-form').reset();
    ['name', 'summary'].forEach(f => setText(`project-${f}-error`, ''));
    setText('project-edit-dialog-title', i < 0 ? 'Add a project' : 'Edit the project');
    const p = data.projects[i];
    if (p) {
      byId('project-name-input').value = p.name;
      const sel = byId('project-type-select');
      if (![...sel.options].some(o => o.value === p.type)) sel.append(el('option', {}, p.type));
      sel.value = p.type;
      byId('project-summary-input').value = p.summary;
      byId('project-tools-input').value = p.tools.join(', ');
      byId('project-goal-input').value = p.goal;
      byId('project-did-input').value = p.did.join('\n');
      byId('project-how-input').value = p.how.join('\n');
    }
    projEditDialog.showModal();
    byId('project-name-input').focus();
  };
  byId('projects-add-btn').addEventListener('click', () => openProjectDialog(-1));
  [byId('project-edit-close-btn'), byId('project-cancel-btn')].forEach(b => b.addEventListener('click', () => projEditDialog.close()));
  byId('project-edit-form').addEventListener('submit', e => {
    e.preventDefault();
    const name = str(byId('project-name-input').value);
    const summary = str(byId('project-summary-input').value);
    setText('project-name-error', name ? '' : 'Enter the project name.');
    setText('project-summary-error', summary ? '' : 'Describe the project in a sentence.');
    if (!name) { byId('project-name-input').focus(); return; }
    if (!summary) { byId('project-summary-input').focus(); return; }
    const p = { name, type: byId('project-type-select').value, summary, tools: uniq(splitList(byId('project-tools-input').value)),
                goal: str(byId('project-goal-input').value), did: lines(byId('project-did-input').value), how: lines(byId('project-how-input').value) };
    if (projIndex < 0) data.projects.unshift(p); else data.projects[projIndex] = p;
    projFilter = 'all';   // so the saved project is in view whatever filter was on
    projEditDialog.close();
    commit(projIndex < 0 ? `Added “${name}”.` : `Saved “${name}”.`);
  });
  // Pop-ups close when the backdrop is clicked
  [groupDialog, jobDialog, projEditDialog].forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  /* ---------- Profile form (Edit portfolio page) ---------- */
  const pf = byId('profile-form');
  const F = {
    name: 'profile-name-input', role: 'profile-role-input', summary: 'profile-summary-input', keySkills: 'profile-key-skills-input',
    email: 'profile-email-input', phone: 'profile-phone-input', location: 'profile-location-input', linkedin: 'profile-linkedin-input',
    github: 'profile-github-input', aboutTitle: 'profile-about-title-input', aboutText: 'profile-about-text-input',
    testingTypes: 'profile-testing-types-input', openTo: 'profile-open-to-input',
  };
  const formValues = () => Object.fromEntries(Object.entries(F).map(([k, id]) => [k, byId(id).value]));
  const dataValues = () => ({
    name: data.name, role: data.role, summary: data.summary, keySkills: data.keySkills.join(', '), email: data.email, phone: data.phone,
    location: data.location, linkedin: data.linkedin, github: data.github, aboutTitle: data.about.title, aboutText: data.about.text,
    testingTypes: data.about.testingTypes.join(', '), openTo: data.openTo.join(', '),
  });
  const sameValues = (a, b) => Object.keys(F).every(k => str(a[k]).replace(/\s*,\s*/g, ',') === str(b[k]).replace(/\s*,\s*/g, ','));
  const problems = v => {
    const p = {};
    if (str(v.name).length < 2) p.name = 'Enter your name (at least 2 letters).';
    if (!str(v.role)) p.role = 'Enter your role, e.g. Automation test engineer.';
    if (!str(v.summary)) p.summary = 'Write a short description for the home page.';
    if (!str(v.email)) p.email = 'Enter your email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(str(v.email))) p.email = 'Enter an email like name@example.com.';
    const digits = str(v.phone).replace(/\D/g, '');
    if (str(v.phone) && (!/^\+?[\d\s()-]+$/.test(str(v.phone)) || digits.length < 7 || digits.length > 15)) p.phone = 'Enter a phone number with 7 to 15 digits.';
    for (const k of ['linkedin', 'github']) if (str(v[k]) && !isUrl(withHttps(str(v[k])))) p[k] = 'Enter a web address, e.g. https://…';
    return p;
  };
  const ERR_FIELDS = ['name', 'role', 'summary', 'email', 'phone', 'linkedin', 'github'];
  let touched = new Set();
  const updateProfileForm = (showAll = false) => {
    const v = formValues();
    const p = problems(v);
    for (const k of ERR_FIELDS) {
      const show = (showAll || touched.has(k)) && p[k];
      setText(`profile-${k}-error`, show ? p[k] : '');
      byId(F[k]).setAttribute('aria-invalid', String(!!show));
    }
    const changed = !sameValues(v, dataValues());
    byId('profile-save-btn').disabled = !changed || Object.keys(p).length > 0;
    byId('profile-undo-btn').disabled = !changed;
    setText('profile-summary-count', `${byId(F.summary).value.length} / 400`);
    return p;
  };
  const fillProfileForm = () => {
    const v = dataValues();
    for (const [k, id] of Object.entries(F)) byId(id).value = v[k];
    touched = new Set();
    byId('profile-photo-preview').src = photoSrc(data);
    byId('profile-photo-reset-btn').hidden = !data.photoData;
    setText('profile-photo-error', '');
    updateProfileForm();
  };
  pf.addEventListener('input', e => {
    const k = Object.keys(F).find(key => F[key] === e.target.id);
    if (k) touched.add(k);
    setText('profile-status', '');
    updateProfileForm();
  });
  pf.addEventListener('focusout', e => {
    const k = Object.keys(F).find(key => F[key] === e.target.id);
    if (k) { touched.add(k); updateProfileForm(); }
  });
  byId('profile-undo-btn').addEventListener('click', () => { fillProfileForm(); setText('profile-status', 'Back to the saved details.'); });
  pf.addEventListener('submit', e => {
    e.preventDefault();
    const p = updateProfileForm(true);
    const bad = ERR_FIELDS.find(k => p[k]);
    if (bad) { byId(F[bad]).focus(); return; }
    const v = formValues();
    Object.assign(data, {
      name: str(v.name), role: str(v.role), summary: str(v.summary), keySkills: uniq(splitList(v.keySkills)), email: str(v.email),
      phone: str(v.phone), location: str(v.location), linkedin: withHttps(str(v.linkedin)), github: withHttps(str(v.github)),
    });
    data.about = { title: str(v.aboutTitle), text: str(v.aboutText), testingTypes: uniq(splitList(v.testingTypes)) };
    data.openTo = uniq(splitList(v.openTo));
    commit();
    fillProfileForm();
    setText('profile-status', lastSaveFailed
      ? 'Couldn’t keep the change in this browser (storage is full or turned off).'
      : 'Saved. The home page and other pages show it now. Publish to show it to everyone.');
  });

  // Photo: resized to at most 1200 px for the page, kept in this browser until published
  const resizePhoto = file => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file can’t be opened as a photo.')); };
    img.src = url;
  });
  byId('profile-photo-input').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const err = byId('profile-photo-error');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { err.textContent = 'Choose a JPG, PNG or WebP photo.'; return; }
    if (file.size > 20 * 1024 * 1024) { err.textContent = 'That photo is over 20 MB. Choose a smaller one.'; return; }
    err.textContent = '';
    try {
      data.photoData = await resizePhoto(file);
      data.photoAlt = '';
    } catch (x) { err.textContent = x.message; return; }
    commit();
    byId('profile-photo-preview').src = photoSrc(data);
    byId('profile-photo-reset-btn').hidden = false;
    setText('profile-status', lastSaveFailed ? 'The photo is too large for this browser’s storage. Try a smaller photo.' : 'Photo changed. Publish to show it to everyone.');
  });
  byId('profile-photo-reset-btn').addEventListener('click', () => {
    delete data.photoData;
    commit();
    byId('profile-photo-preview').src = photoSrc(data);
    byId('profile-photo-reset-btn').hidden = true;
    setText('profile-status', 'Back to the published photo.');
  });

  /* ---------- Publish ---------- */
  const pubCard = byId('publish-card');
  const pubBtn = byId('publish-btn');
  const discardBtn = byId('publish-discard-btn');
  const pubStatus = byId('publish-status');
  function renderPublishState() {
    const dirty = isDirty();
    if (SOURCE.mode === 'mine') {
      pubCard.dataset.state = dirty || neverSaved ? 'dirty' : 'clean';
      setText('publish-state-text', neverSaved && !dirty
        ? 'Your portfolio isn’t saved yet. Change the sample details to yours, then save to switch on your link.'
        : dirty ? 'You have changes that only this browser shows. Save them to your account so everyone with your link sees them.'
          : 'Everything is saved. Everyone with your link sees what you see.');
      pubBtn.disabled = !(dirty || neverSaved);
      discardBtn.disabled = !dirty;
      updateEditBar();
      return;
    }
    const waiting = !dirty && !!pubRecord;
    pubCard.dataset.state = dirty ? 'dirty' : waiting ? 'waiting' : 'clean';
    setText('publish-state-text', dirty
      ? 'You have changes that only this browser shows. Publish them so every visitor sees them.'
      : waiting
        ? `Published ${new Date(pubRecord.at).toLocaleString()}. GitHub Pages updates the live site about a minute after publishing.`
        : 'No unpublished changes. Everyone sees what you see.');
    pubBtn.disabled = !dirty;
    discardBtn.disabled = !dirty;
    updateEditBar();
  }
  const fileText = p => `/* ============================================================
   Portfolio content: what every visitor sees.
   Edit it on the site (Menu → Edit portfolio → Publish), or edit
   this file on GitHub and commit. No rebuild needed.
   ============================================================ */
window.PROFILE = ${JSON.stringify(normalize(p), null, 2)};
`;
  const b64utf8 = s => {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  const stamp = () => new Date().toISOString().replace(/\D/g, '').slice(0, 14);

  // GitHub settings
  // On github.io the address names the repository, so the testing site publishes to the
  // testing repository and the live site to the live one, even though they share storage.
  const repoFromAddress = () => {
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    const first = location.pathname.split('/').filter(Boolean)[0];
    return m && first && first !== 'index.html' ? `${m[1]}/${first}` : '';
  };
  const gh = store.get(GH_KEY, {}) || {};
  byId('github-repo-input').value = repoFromAddress() || gh.repo || 'gopireddy146/qaportfolio';
  byId('github-branch-input').value = gh.branch || 'main';
  let sessionToken = '';
  try { sessionToken = sessionStorage.getItem(TOKEN_SESSION_KEY) || ''; } catch { /* none */ }
  byId('github-token-input').value = gh.token || sessionToken;
  byId('github-remember-checkbox').checked = !!gh.token;
  const saveGh = () => {
    const token = byId('github-token-input').value.trim();
    const remember = byId('github-remember-checkbox').checked;
    store.set(GH_KEY, { repo: byId('github-repo-input').value.trim(), branch: byId('github-branch-input').value.trim() || 'main', ...(remember && token ? { token } : {}) });
    try { if (token && !remember) sessionStorage.setItem(TOKEN_SESSION_KEY, token); else sessionStorage.removeItem(TOKEN_SESSION_KEY); } catch { /* ignore */ }
  };
  ['github-repo-input', 'github-branch-input', 'github-token-input', 'github-remember-checkbox'].forEach(id => byId(id).addEventListener('change', saveGh));
  byId('github-forget-btn').addEventListener('click', () => {
    byId('github-token-input').value = '';
    byId('github-remember-checkbox').checked = false;
    saveGh();
    pubStatus.textContent = 'The token is removed from this browser.';
  });

  const apiError = status => ({
    401: 'GitHub says the token is wrong or has expired. Make a new token and paste it again.',
    403: 'The token can’t write to this repository. Give it “Contents: Read and write” for this repository.',
    404: 'GitHub can’t find that repository or branch. Check the owner/name and the branch, and that the token has access to this repository.',
    409: 'The file changed on GitHub at the same moment. Press Publish again.',
    422: 'GitHub refused the file. Check the branch name and press Publish again.',
  }[status] || `GitHub returned an error (${status}). Try again in a minute.`);
  const putFile = async (repo, branch, token, path, content, message) => {
    const url = `https://api.github.com/repos/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    let res;
    try { res = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' }); }
    catch { throw new Error('Couldn’t reach GitHub. Check your internet connection and try again.'); }
    let sha;
    if (res.ok) sha = (await res.json()).sha;
    else if (res.status !== 404) throw new Error(apiError(res.status));
    try { res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message, content, branch, ...(sha ? { sha } : {}) }) }); }
    catch { throw new Error('Couldn’t reach GitHub. Check your internet connection and try again.'); }
    if (!res.ok) throw new Error(apiError(res.status));
  };

  // Your own portfolio: save it to your account
  const saveToAccount = async () => {
    pubBtn.disabled = true;
    pubStatus.dataset.state = 'busy';
    pubStatus.textContent = 'Saving to your account…';
    const out = normalize(data);
    if (data.photoData) out.photo = data.photoData;
    try { await SOURCE.save(out); }
    catch (x) {
      pubStatus.dataset.state = 'error';
      pubStatus.textContent = x.message || 'Couldn’t save. Try again.';
      pubBtn.disabled = false;
      return;
    }
    neverSaved = false;
    baseline = normalize(out);
    data = normalize(out);
    store.del(DRAFT_KEY);
    store.set('portfolio-mine-v1', { uid: SOURCE.account.uid, profile: out });
    pubStatus.dataset.state = 'done';
    pubStatus.textContent = 'Saved. Everyone with your link sees it now.';
    renderAll();
    fillProfileForm();
  };

  pubBtn.addEventListener('click', async () => {
    if (SOURCE.mode === 'mine') return saveToAccount();
    const repo = byId('github-repo-input').value.trim();
    const branch = byId('github-branch-input').value.trim() || 'main';
    const token = byId('github-token-input').value.trim();
    setText('github-repo-error', /^[\w.-]+\/[\w.-]+$/.test(repo) ? '' : 'Enter the repository as owner/name, e.g. gopireddy146/qaportfolio.');
    setText('github-token-error', token ? '' : 'Paste your GitHub access token first.');
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) {
      byId('github-settings').open = true;
      (token ? byId('github-repo-input') : byId('github-token-input')).focus();
      pubStatus.textContent = 'Publishing needs your GitHub connection: see below.';
      return;
    }
    saveGh();
    pubBtn.disabled = true;
    pubStatus.dataset.state = 'busy';
    const out = normalize(data);
    try {
      if (data.photoData) {
        pubStatus.textContent = 'Uploading the photo…';
        out.photo = `img/profile-${stamp()}.jpg`;
        await putFile(repo, branch, token, out.photo, data.photoData.split(',')[1], 'Update profile photo');
      }
      pubStatus.textContent = 'Saving your details…';
      await putFile(repo, branch, token, 'js/profile-data.js', b64utf8(fileText(out)), 'Update portfolio content');
    } catch (x) {
      pubStatus.dataset.state = 'error';
      pubStatus.textContent = x.message;
      pubBtn.disabled = false;
      return;
    }
    // Published: keep showing the new photo from this browser until the live site has it
    if (data.photoData) { photoCache = { path: out.photo, data: data.photoData }; store.set(PHOTO_KEY, photoCache); }
    pubRecord = { json: canon(out), at: Date.now() };
    store.set(PUB_KEY, pubRecord);
    baseline = normalize(out);
    data = normalize(out);
    store.del(DRAFT_KEY);
    pubStatus.dataset.state = 'done';
    pubStatus.textContent = 'Published. The live site shows it in about a minute (refresh to check).';
    renderAll();
    fillProfileForm();
  });

  byId('publish-download-btn').addEventListener('click', () => {
    const out = normalize(data);
    const save = (blob, name) => {
      const a = el('a', { href: URL.createObjectURL(blob), download: name });
      document.body.append(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };
    let note = 'Downloaded profile-data.js. On GitHub, upload it into the js folder (Add file → Upload files) and commit.';
    if (data.photoData) {
      const name = `profile-${stamp()}.jpg`;
      out.photo = `img/${name}`;
      const bin = atob(data.photoData.split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      save(new Blob([bytes], { type: 'image/jpeg' }), name);
      note = `Downloaded profile-data.js and ${name}. On GitHub, upload the photo into the img folder and profile-data.js into the js folder, then commit.`;
    }
    save(new Blob([fileText(out)], { type: 'text/javascript' }), 'profile-data.js');
    pubStatus.dataset.state = 'done';
    pubStatus.textContent = note;
  });

  let discardTimer = 0;
  discardBtn.addEventListener('click', () => {
    if (discardBtn.dataset.state !== 'confirm') {
      discardBtn.dataset.state = 'confirm';
      discardBtn.textContent = 'Press again to discard';
      pubStatus.textContent = 'This removes every unpublished change from this browser.';
      clearTimeout(discardTimer);
      discardTimer = setTimeout(() => { discardBtn.dataset.state = 'idle'; discardBtn.textContent = 'Discard my changes'; }, 5000);
      return;
    }
    clearTimeout(discardTimer);
    discardBtn.dataset.state = 'idle';
    discardBtn.textContent = 'Discard my changes';
    data = normalize(baseline);
    store.del(DRAFT_KEY);
    renderAll();
    fillProfileForm();
    pubStatus.dataset.state = 'done';
    pubStatus.textContent = 'Your unpublished changes are discarded.';
  });

  /* ---------- Start ---------- */
  if (SOURCE.mode !== 'sample') byId('contact-form')?.removeAttribute('data-needs-login');  // a real person's portfolio: anyone can write to them
  if (SOURCE.mode === 'mine') {
    setText('publish-title', 'Save');
    pubBtn.textContent = 'Save to my account';
    byId('publish-download-btn').style.display = 'none';
    byId('github-settings').hidden = true;
    const link = SOURCE.linkFor(SOURCE.account.username);
    const status = el('p', { id: 'my-link-status', 'data-testid': 'my-link-status', class: 'hint', role: 'status', 'aria-live': 'polite' });
    byId('publish-card').before(el('div', { id: 'my-link-card', 'data-testid': 'my-link-card', class: 'card mylink' },
      el('h3', { id: 'my-link-title', 'data-testid': 'my-link-title', text: 'Your portfolio link' }),
      el('p', { class: 'hint', text: 'Send this link to recruiters. It shows your saved portfolio, and its contact form sends messages to the email in your details. (The first message asks you to confirm that email: open it and click Activate.)' }),
      el('div', { class: 'linkrow' },
        el('input', { type: 'text', id: 'my-link-input', 'data-testid': 'my-link-input', readonly: true, value: link, 'aria-labelledby': 'my-link-title' }),
        el('button', { type: 'button', id: 'my-link-copy-btn', 'data-testid': 'my-link-copy-btn', class: 'btn small', text: 'Copy', onclick: async () => {
          try { await navigator.clipboard.writeText(link); status.textContent = 'Link copied.'; }
          catch { byId('my-link-input').select(); status.textContent = 'Select the link and copy it.'; }
        } }),
        el('a', { href: link, id: 'my-link-open-link', 'data-testid': 'my-link-open-link', class: 'btn small', target: '_blank', rel: 'noopener', text: 'Open' })),
      status,
      neverSaved ? el('p', { id: 'my-link-new-note', 'data-testid': 'my-link-new-note', class: 'hint', text: 'Your link works after your first save.' }) : null));
  }
  if (SOURCE.mode === 'public') byId('hero-edit-portfolio-link').hidden = true;   // someone else's portfolio: nothing to edit here
  if (SOURCE.notice) byId('main-content').prepend(el('p', { id: 'portfolio-notice', 'data-testid': 'portfolio-notice', class: 'pfnotice', role: 'status', text: SOURCE.notice }));
  document.body.dataset.edit = canEdit() && store.get(EDIT_KEY) ? 'on' : 'off';
  editCheck.checked = editing();
  renderAll();
  showView(viewFromHash(), false);
};


/* ---------- Which portfolio to show ---------- */
{
  const auth = window.portfolioAuth;
  const who = (new URLSearchParams(location.search).get('u') || '').trim();
  const sample = window.PROFILE;
  const start = source => { delete document.documentElement.dataset.pfLoading; startPortfolio(source); };
  if (!who && !auth.loggedIn()) start({ mode: 'sample', profile: sample });
  else {
    document.documentElement.dataset.pfLoading = 'on';
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem('portfolio-mine-v1') || 'null'); } catch { /* none */ }
    const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
    import('./accounts.js')
      .then(m => within(m.accountsReady, 12000))
      .then(async acc => {
        if (who) {
          let found = null;
          try { found = await acc.loadPublic(who); }
          catch (e) { return start({ mode: 'public', profile: sample, notice: e.message }); }
          return start({ mode: 'public', profile: found ? found.profile : sample,
                         notice: found ? '' : 'No portfolio uses this link yet. You’re seeing the sample portfolio.' });
        }
        const me = await acc.current();
        if (!me) { await auth.logOut({ go: false }); return start({ mode: 'sample', profile: sample }); }
        let profile = null;
        try { profile = await acc.loadMine(); }
        catch (e) {
          if (cached?.uid === me.uid) return start({ mode: 'public', profile: cached.profile, notice: `${e.message} You’re seeing your last saved copy.` });
          return start({ mode: 'sample', profile: sample, notice: e.message });
        }
        const isNew = !profile;
        if (isNew) profile = { ...sample, name: me.name || sample.name, email: me.email || sample.email, photo: '', photoAlt: '' };
        else try { localStorage.setItem('portfolio-mine-v1', JSON.stringify({ uid: me.uid, profile })); } catch { /* full */ }
        start({ mode: 'mine', profile, account: me, isNew, save: out => acc.saveMine(out), linkFor: acc.linkFor,
                notice: isNew && !location.hash.startsWith('#edit') ? `Welcome, ${(me.name || me.username).split(' ')[0]}! This is your portfolio, starting from the sample. Open Menu → Edit portfolio to put in your details and save them.` : '' });
      })
      .catch(() => {
        const offline = 'Couldn’t reach the accounts service. Check your internet connection and refresh the page.';
        if (!who && cached && cached.uid === auth.account()?.uid) start({ mode: 'public', profile: cached.profile, notice: `${offline} You’re seeing your last saved copy.` });
        else start({ mode: who ? 'public' : 'sample', profile: sample, notice: offline });
      });
  }
}
