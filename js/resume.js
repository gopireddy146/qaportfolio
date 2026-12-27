/* ============================================================
   Resume builder
     #           My resumes (open, duplicate, delete)
     #new        Choose a template (filter: beginner / experienced)
     #r-<id>     Edit a resume: form, live A4 preview, resume check,
                 job-description keyword match, Download PDF, Copy as text
   Resumes are saved in this browser (localStorage).
   Elements are found by id or data-testid, the same locators a test uses.
   ============================================================ */
{
  const byId = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const TEMPLATES = window.RESUME_TEMPLATES || [];
  const NAMES = window.RESUME_SECTIONS || {};
  const KEYWORDS = window.RESUME_KEYWORDS || [];
  const VERBS = new Set(window.RESUME_ACTION_VERBS || []);
  const CLICHES = window.RESUME_CLICHES || [];
  const KEY = 'resume-builder-v1';
  const MM = 96 / 25.4;                       // CSS px per millimetre

  /* ---------- Helpers ---------- */
  const str = v => (v == null ? '' : String(v));
  const lines = s => str(s).split('\n').map(x => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
  const commaList = s => str(s).split(/[,\n]/).map(x => x.trim()).filter(Boolean);
  const shortUrl = u => str(u).trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(str(e).trim());
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;   // fixed strings only
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.flat().filter(x => x != null && x !== false && x !== ''));
    return n;
  };
  const tplById = id => TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
  const levelName = l => (l === 'beginner' ? 'Beginner' : 'Experienced');
  const when = ms => new Date(ms).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  /* ---------- Storage ---------- */
  let db = { resumes: [] };
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Array.isArray(v.resumes)) db = v; } catch { /* fresh */ }
  let saveOk = true;
  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); saveOk = true; }
    catch { saveOk = false; }
    return saveOk;
  };
  const newId = () => (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`).slice(0, 8);
  const findResume = id => db.resumes.find(r => r.id === id);

  // Your portfolio's details: this browser's unsaved edits first, then your saved portfolio (logged in), else the sample
  const portfolio = () => {
    const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
    const me = window.portfolioAuth?.account?.();
    if (me?.uid) {
      const mine = read('portfolio-mine-v1');
      return read(`portfolio-draft-v1:${me.uid}`) || (mine?.uid === me.uid ? mine.profile : null) || window.PROFILE || {};
    }
    return read('portfolio-draft-v1') || window.PROFILE || {};
  };
  const emptyData = () => ({
    personal: { name: '', title: '', phone: '', email: '', location: '', linkedin: '', github: '' },
    summary: '', skills: [], experience: [], projects: [], education: [], certifications: [], achievements: '', languages: '',
  });
  const dataFromTemplate = tpl => {
    const d = Object.assign(emptyData(), structuredClone(tpl.sample || {}));
    const p = portfolio();
    d.personal = { ...emptyData().personal, ...(tpl.sample?.personal || {}),
      name: p.name || '', email: p.email || '', phone: p.phone || '', location: p.location || '', linkedin: p.linkedin || '', github: p.github || '' };
    return d;
  };

  /* ---------- The resume itself (also used for template previews and the PDF) ---------- */
  const renderPaper = (d, tpl) => {
    const s = tpl.style || {};
    const extra = [s.nameFont && `name-${s.nameFont}`, s.upperName && 'upname', s.justify && 'justify', s.skills && `skills-${s.skills}`].filter(Boolean).join(' ');
    const vars = [`--accent:${s.accent || '#111'}`, s.nameColor && `--name:${s.nameColor}`, s.headColor && `--head:${s.headColor}`, s.text && `--text:${s.text}`,
      s.contactColor && `--contact:${s.contactColor}`, s.size && `font-size:${s.size}pt`].filter(Boolean).join(';');
    const paper = el('article', { class: `paper font-${s.font || 'arial'} head-${s.heading || 'rule'} align-${s.align || 'left'} ${extra}`.trim(), style: vars });
    const p = d.personal || {};
    const contact = [p.phone, p.email, p.location, shortUrl(p.linkedin), shortUrl(p.github)].map(x => str(x).trim()).filter(Boolean).join('  |  ');
    paper.append(el('header', { class: 'rhead' },
      el('h1', { class: 'rname', 'data-testid': 'resume-paper-name' }, str(p.name).trim() || 'Your Name'),
      str(p.title).trim() && el('p', { class: 'rtitle', 'data-testid': 'resume-paper-title' }, p.title.trim()),
      contact && el('p', { class: 'rcontact', 'data-testid': 'resume-paper-contact' }, contact)));
    const heading = key => el('h2', {}, (tpl.labels && tpl.labels[key]) || NAMES[key] || key);
    const sec = (key, ...body) => el('section', { class: 'rsec', 'data-section': key }, heading(key), ...body);
    const ul = items => items.length && el('ul', {}, items.map(x => el('li', {}, x)));
    const row = (left, right) => el('p', { class: 'rrow' }, el('span', { class: 'rleft' }, ...left), right && el('span', { class: 'rdate' }, right));
    for (const key of tpl.sections) {
      let node = null;
      if (key === 'summary' && str(d.summary).trim()) node = sec(key, el('p', {}, d.summary.trim()));
      if (key === 'skills') {
        const rows = (d.skills || []).filter(g => str(g.items).trim());
        if (rows.length) node = sec(key, rows.map(g => (s.skills === 'table' && str(g.label).trim()
          ? el('p', { class: 'rskill' }, el('b', {}, g.label.trim()), el('span', { class: 'rcolon' }, ':'), el('span', {}, commaList(g.items).join(', ')))
          : el('p', { class: 'rskill' }, str(g.label).trim() && el('b', {}, `${g.label.trim()}: `), commaList(g.items).join(', ')))));
      }
      if (key === 'experience') {
        const jobs = (d.experience || []).filter(j => str(j.role).trim() || str(j.company).trim());
        if (jobs.length) node = sec(key, jobs.map(j => el('div', { class: 'ritem' },
          row([el('b', {}, str(j.role).trim()), [j.company, j.location].map(x => str(x).trim()).filter(Boolean).length ? `, ${[j.company, j.location].map(x => str(x).trim()).filter(Boolean).join(', ')}` : ''],
              [str(j.start).trim(), j.current ? 'Present' : str(j.end).trim()].filter(Boolean).join(' – ')),
          ul(lines(j.bullets)))));
      }
      if (key === 'projects') {
        const ps = (d.projects || []).filter(x => str(x.name).trim());
        if (ps.length) node = sec(key, ps.map(x => el('div', { class: 'ritem' },
          row([el('b', {}, x.name.trim()), str(x.context).trim() ? `  |  ${x.context.trim()}` : '']),
          str(x.tools).trim() && el('p', { class: 'rtools' }, `Tools: ${commaList(x.tools).join(', ')}`),
          ul(lines(x.bullets)))));
      }
      if (key === 'education') {
        const es = (d.education || []).filter(x => str(x.degree).trim());
        if (es.length) node = sec(key, es.map(x => el('div', { class: 'ritem' },
          row([el('b', {}, x.degree.trim()), [x.school, x.location].map(v => str(v).trim()).filter(Boolean).length ? `, ${[x.school, x.location].map(v => str(v).trim()).filter(Boolean).join(', ')}` : ''], str(x.year).trim()),
          str(x.score).trim() && el('p', { class: 'rscore' }, x.score.trim()))));
      }
      if (key === 'certifications') {
        const cs = (d.certifications || []).filter(x => str(x.name).trim());
        if (cs.length) node = sec(key, el('ul', {}, cs.map(x => el('li', {}, el('b', {}, x.name.trim()),
          [x.issuer, x.year].map(v => str(v).trim()).filter(Boolean).length ? `, ${[x.issuer, x.year].map(v => str(v).trim()).filter(Boolean).join(', ')}` : ''))));
      }
      if (key === 'achievements' && lines(d.achievements).length) node = sec(key, ul(lines(d.achievements)));
      if (key === 'languages' && str(d.languages).trim()) node = sec(key, el('p', {}, commaList(d.languages).join(', ')));
      if (node) paper.append(node);
    }
    return paper;
  };

  // Plain text: for pasting into job portals' forms
  const plainText = (d, tpl) => {
    const p = d.personal || {};
    const out = [str(p.name).trim() || 'Your Name'];
    if (str(p.title).trim()) out.push(p.title.trim());
    out.push([p.phone, p.email, p.location, shortUrl(p.linkedin), shortUrl(p.github)].map(x => str(x).trim()).filter(Boolean).join(' | '));
    const head = key => { out.push('', ((tpl.labels && tpl.labels[key]) || NAMES[key]).toUpperCase()); };
    for (const key of tpl.sections) {
      if (key === 'summary' && str(d.summary).trim()) { head(key); out.push(d.summary.trim()); }
      if (key === 'skills') { const rows = d.skills.filter(g => str(g.items).trim()); if (rows.length) { head(key); rows.forEach(g => out.push(`${str(g.label).trim() ? `${g.label.trim()}: ` : ''}${commaList(g.items).join(', ')}`)); } }
      if (key === 'experience') { const jobs = d.experience.filter(j => str(j.role).trim()); if (jobs.length) { head(key); jobs.forEach(j => { out.push(`${j.role.trim()}${[j.company, j.location].filter(x => str(x).trim()).length ? `, ${[j.company, j.location].map(x => str(x).trim()).filter(Boolean).join(', ')}` : ''} (${[str(j.start).trim(), j.current ? 'Present' : str(j.end).trim()].filter(Boolean).join(' - ')})`); lines(j.bullets).forEach(b => out.push(`- ${b}`)); }); } }
      if (key === 'projects') { const ps = d.projects.filter(x => str(x.name).trim()); if (ps.length) { head(key); ps.forEach(x => { out.push(`${x.name.trim()}${str(x.context).trim() ? ` | ${x.context.trim()}` : ''}`); if (str(x.tools).trim()) out.push(`Tools: ${commaList(x.tools).join(', ')}`); lines(x.bullets).forEach(b => out.push(`- ${b}`)); }); } }
      if (key === 'education') { const es = d.education.filter(x => str(x.degree).trim()); if (es.length) { head(key); es.forEach(x => out.push([x.degree, x.school, x.location, x.year, x.score].map(v => str(v).trim()).filter(Boolean).join(', '))); } }
      if (key === 'certifications') { const cs = d.certifications.filter(x => str(x.name).trim()); if (cs.length) { head(key); cs.forEach(x => out.push(`- ${[x.name, x.issuer, x.year].map(v => str(v).trim()).filter(Boolean).join(', ')}`)); } }
      if (key === 'achievements' && lines(d.achievements).length) { head(key); lines(d.achievements).forEach(b => out.push(`- ${b}`)); }
      if (key === 'languages' && str(d.languages).trim()) { head(key); out.push(commaList(d.languages).join(', ')); }
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n');
  };

  /* ---------- Screens ---------- */
  const screens = { list: byId('resume-list-screen'), templates: byId('resume-templates-screen'), editor: byId('resume-editor-screen') };
  let current = null;   // the resume being edited
  const showScreen = (name, userAction = true) => {
    for (const [k, s] of Object.entries(screens)) s.hidden = k !== name;
    document.body.dataset.screen = name;
    if (userAction) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      const h = screens[name].querySelector('h1:not(.visually-hidden)') || byId('resume-name-input');
      if (h) { if (h.tagName === 'H1') h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
  };
  const route = (userAction = true) => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h === 'main-content') return;
    if (h === 'new') { renderTemplates(); showScreen('templates', userAction); document.title = 'Choose a template · Resume builder'; return; }
    const m = h.match(/^r-(.+)$/);
    if (m && findResume(m[1])) { showScreen('editor', false); openEditor(m[1]); showScreen('editor', userAction); return; }
    current = null;
    renderList();
    showScreen('list', userAction);
    document.title = 'Resume builder';
  };
  window.addEventListener('hashchange', () => route(true));
  [byId('resume-templates-back-link'), byId('resume-editor-back-link')].forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    history.pushState(null, '', location.pathname);
    route(true);
  }));

  /* ---------- My resumes ---------- */
  const listConfirm = new Map();
  const renderList = () => {
    const rs = [...db.resumes].sort((a, b) => b.updated - a.updated);
    byId('resume-list').replaceChildren(...rs.map(r => {
      const tpl = tplById(r.template);
      const confirm = listConfirm.get(r.id);
      return el('li', { id: `resume-${r.id}-card`, 'data-testid': 'resume-card', 'data-resume': r.id, class: 'card rcard' },
        el('div', { class: 'rcardtext' },
          el('h3', { 'data-testid': 'resume-card-title' }, r.name),
          el('p', { class: 'rmeta', 'data-testid': 'resume-card-meta' }, `${tpl.name} · ${levelName(tpl.level)} · Edited ${when(r.updated)}`)),
        el('div', { class: 'cardbtns' },
          el('a', { href: `#r-${r.id}`, class: 'btn solid small', 'data-testid': 'resume-open-link', 'data-resume': r.id }, 'Open'),
          el('button', { type: 'button', class: 'btn line small', 'data-testid': 'resume-duplicate-btn', 'data-resume': r.id, onclick: () => {
            const copy = { ...structuredClone(r), id: newId(), name: `${r.name} (copy)`.slice(0, 60), updated: Date.now() };
            db.resumes.push(copy);
            persist();
            renderList();
            byId(`resume-${copy.id}-card`)?.querySelector('a')?.focus();
          } }, 'Duplicate'),
          el('button', { type: 'button', class: 'btn line small danger', 'data-testid': 'resume-delete-btn', 'data-resume': r.id,
            'data-state': confirm ? 'confirm' : 'idle', 'aria-label': `Delete ${r.name}`, onclick: () => {
              if (!listConfirm.get(r.id)) {
                listConfirm.set(r.id, true);
                renderList();
                setTimeout(() => { if (listConfirm.get(r.id)) { listConfirm.delete(r.id); renderList(); } }, 5000);
                byId(`resume-${r.id}-card`)?.querySelector('[data-testid="resume-delete-btn"]')?.focus();
                return;
              }
              listConfirm.delete(r.id);
              db.resumes = db.resumes.filter(x => x.id !== r.id);
              persist();
              renderList();
              byId('resume-new-link').focus();
            } }, confirm ? 'Press again to delete' : 'Delete')));
    }));
    byId('resume-empty-text').hidden = db.resumes.length > 0;
    byId('resume-list-title').hidden = db.resumes.length === 0;
  };

  /* ---------- Templates ---------- */
  let tplFilter = 'all';
  all('[data-testid="resume-filter-btn"]').forEach(b => b.addEventListener('click', () => {
    tplFilter = b.dataset.filter;
    renderTemplates();
  }));
  const renderTemplates = () => {
    all('[data-testid="resume-filter-btn"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === tplFilter)));
    for (const k of ['all', 'beginner', 'experienced']) {
      const c = document.querySelector(`.fcount[data-count="${k}"]`);
      if (c) c.textContent = String(TEMPLATES.filter(t => k === 'all' || t.level === k).length);
    }
    const list = TEMPLATES.filter(t => tplFilter === 'all' || t.level === tplFilter);
    byId('resume-template-grid').replaceChildren(...list.map(t => el('article', { id: `template-${t.id}-card`, 'data-testid': 'resume-template-card',
      'data-template': t.id, 'data-level': t.level, class: 'card tcard' },
      el('div', { class: 'tthumb', 'aria-hidden': 'true' }, el('div', { class: 'tthumbscale' }, renderPaper(dataFromTemplate(t), t))),
      el('p', { class: `tlevel lvl-${t.level}`, 'data-testid': 'resume-template-level' }, levelName(t.level)),
      el('h3', { 'data-testid': 'resume-template-name' }, t.name),
      el('p', { class: 'tbest' }, t.bestFor),
      el('p', { class: 'torder' }, el('b', {}, 'Order: '), t.sections.map(k => (t.labels[k] || NAMES[k])).join(' → ')),
      el('button', { type: 'button', class: 'btn solid small', 'data-testid': 'resume-template-use-btn', 'data-template': t.id, 'data-needs-login': '',
        onclick: () => {
          const r = { id: newId(), name: `My ${t.name.replace(' · ', ' ')} resume`.slice(0, 60), template: t.id, updated: Date.now(), jd: '', data: dataFromTemplate(t) };
          db.resumes.push(r);
          persist();
          location.hash = `r-${r.id}`;
        } }, 'Use this template'))));
  };

  /* ---------- Editor: the form ---------- */
  const SCHEMA = {
    personal: { title: 'Personal details', fields: [
      ['name', 'Full name', { req: 1, ac: 'name' }], ['title', 'Job title you want', { req: 1, ph: 'e.g. QA Automation Engineer' }],
      ['phone', 'Phone', { req: 1, type: 'tel', ac: 'tel' }], ['email', 'Email', { req: 1, type: 'email', ac: 'email' }],
      ['location', 'City', { ph: 'e.g. Hyderabad, Telangana' }], ['linkedin', 'LinkedIn URL', { type: 'url', ph: 'https://www.linkedin.com/in/your-name' }],
      ['github', 'GitHub or portfolio URL', { type: 'url' }]],
      hint: 'Keep these in the page, not in a header or footer: some ATS skip those. No photo, date of birth or full address needed.' },
    summary: { text: true, rows: 5, hint: '2 to 4 lines (25 to 90 words): the role you want, years of experience or training, your main tools, and one result with a number.' },
    skills: { repeat: true, add: 'Add a skill group', item: 'Skill group', blank: { label: '', items: '' },
      fields: [['label', 'Group', { ph: 'e.g. Automation' }], ['items', 'Skills, separated by commas', { ph: 'e.g. Selenium WebDriver, TestNG, Page Object Model' }]],
      hint: 'Use the exact names from job posts (Selenium WebDriver, TestNG, Postman, JIRA): recruiters search for them.' },
    experience: { repeat: true, add: 'Add a job', item: 'Job', blank: { role: '', company: '', location: '', start: '', end: '', current: false, bullets: '' },
      fields: [['role', 'Job title', { req: 1 }], ['company', 'Company', { req: 1 }], ['location', 'Location'], ['start', 'Start', { ph: 'e.g. Jan 2024' }],
        ['end', 'End', { ph: 'e.g. Mar 2025' }], ['current', 'I work here now', { type: 'checkbox' }],
        ['bullets', 'What you did and achieved (one point per line)', { text: 1, rows: 5 }]],
      hint: 'Newest first. Start each point with a verb (Automated, Designed, Reduced…) and add a number: test cases, defects, time saved.' },
    projects: { repeat: true, add: 'Add a project', item: 'Project', blank: { name: '', context: '', tools: '', bullets: '' },
      fields: [['name', 'Project name', { req: 1 }], ['context', 'Type or domain', { ph: 'e.g. Web · E-commerce' }], ['tools', 'Tools used', { ph: 'e.g. Selenium, Java, TestNG' }],
        ['bullets', 'What you did (one point per line)', { text: 1, rows: 4 }]],
      hint: 'Freshers: training and personal projects count. Say what you tested, how many test cases or defects, and the tools.' },
    education: { repeat: true, add: 'Add education', item: 'Education', blank: { degree: '', school: '', location: '', year: '', score: '' },
      fields: [['degree', 'Degree and subject', { req: 1, ph: 'e.g. B.Tech, Computer Science' }], ['school', 'College or university'], ['location', 'Location'],
        ['year', 'Year', { ph: 'e.g. 2024' }], ['score', 'Score', { ph: 'e.g. CGPA 7.8 / 10' }]] },
    certifications: { repeat: true, add: 'Add a certification', item: 'Certification', blank: { name: '', issuer: '', year: '' },
      fields: [['name', 'Certification or course', { req: 1, ph: 'e.g. ISTQB Certified Tester Foundation Level (CTFL)' }], ['issuer', 'Issued by'], ['year', 'Year']] },
    achievements: { text: true, rows: 4, hint: 'One per line. Results with numbers stand out.' },
    languages: { input: true, ph: 'e.g. English, Telugu, Hindi' },
  };
  const form = byId('resume-form');
  const labelFor = (tpl, key) => (key === 'personal' ? SCHEMA.personal.title : (tpl.labels && tpl.labels[key]) || NAMES[key]);
  const removeConfirm = new Map();

  const fieldNode = (id, path, label, opt = {}, value = "") => {
    const req = opt.req ? el('span', { class: 'req', 'aria-hidden': 'true' }, ' *') : null;
    if (opt.type === 'checkbox') {
      return el('label', { class: 'check', for: id }, el('input', { type: 'checkbox', id, 'data-testid': id, 'data-path': path, ...(value ? { checked: true } : {}) }), ` ${label}`);
    }
    const input = opt.text
      ? el('textarea', { id, 'data-testid': id, 'data-path': path, rows: String(opt.rows || 4), maxlength: '4000', spellcheck: 'true' })
      : el('input', { type: opt.type || 'text', id, 'data-testid': id, 'data-path': path, maxlength: '200', autocomplete: opt.ac || 'off',
          spellcheck: opt.type ? 'false' : 'true', ...(opt.type === 'tel' ? { inputmode: 'tel' } : {}) });
    input.value = str(value);
    if (opt.ph) input.placeholder = opt.ph;
    input.setAttribute('aria-describedby', `${id}-error`);
    return el('div', { class: 'field' }, el('label', { for: id }, label, req), input, el('p', { class: 'error', id: `${id}-error`, 'data-testid': `${id}-error`, 'aria-live': 'polite' }));
  };

  const buildForm = () => {
    const tpl = tplById(current.template);
    const d = current.data;
    const keys = ['personal', ...tpl.sections];
    const openSet = new Set(all('details.fsec[open]', form).map(x => x.dataset.section));
    const first = !form.childElementCount;
    form.replaceChildren(...keys.map((key, ki) => {
      const sc = SCHEMA[key];
      const required = key === 'personal' || (tpl.required || []).includes(key);
      const body = el('div', { class: 'fbody' }, sc.hint && el('p', { class: 'hint' }, sc.hint));
      if (key === 'personal') sc.fields.forEach(([f, label, opt]) => body.append(fieldNode(`rf-personal-${f}`, `personal.${f}`, label, opt, d.personal[f])));
      else if (sc.text) body.append(fieldNode(`rf-${key}`, key, labelFor(tpl, key), { text: 1, rows: sc.rows }, d[key]));
      else if (sc.input) body.append(fieldNode(`rf-${key}`, key, labelFor(tpl, key), { ph: sc.ph }, d[key]));
      else {
        const items = d[key] || [];
        items.forEach((it, i) => {
          const ck = `${key}-${i}`;
          const head = el('div', { class: 'fitemhead' }, el('b', {}, `${sc.item} ${i + 1}`),
            el('div', { class: 'fitembtns' },
              el('button', { type: 'button', class: 'iconbtn', 'data-testid': 'rf-up-btn', 'data-section': key, 'data-index': String(i), 'aria-label': `Move ${sc.item.toLowerCase()} ${i + 1} up`,
                disabled: i === 0, html: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                onclick: () => move(key, i, -1) }),
              el('button', { type: 'button', class: 'iconbtn', 'data-testid': 'rf-down-btn', 'data-section': key, 'data-index': String(i), 'aria-label': `Move ${sc.item.toLowerCase()} ${i + 1} down`,
                disabled: i === items.length - 1, html: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                onclick: () => move(key, i, 1) }),
              el('button', { type: 'button', class: 'btn line small danger', 'data-testid': 'rf-remove-btn', 'data-section': key, 'data-index': String(i),
                'data-state': removeConfirm.get(ck) ? 'confirm' : 'idle', 'aria-label': `Remove ${sc.item.toLowerCase()} ${i + 1}`,
                onclick: () => remove(key, i) }, removeConfirm.get(ck) ? 'Press again' : 'Remove')));
          const box = el('div', { class: 'fitem', 'data-testid': 'rf-item', 'data-section': key, 'data-index': String(i) }, head);
          sc.fields.forEach(([f, label, opt]) => box.append(fieldNode(`rf-${key}-${i}-${f}`, `${key}.${i}.${f}`, label, opt, it[f])));
          body.append(box);
          if (key === 'experience') { const end = box.querySelector(`#rf-${key}-${i}-end`); if (end) end.disabled = !!it.current; }
        });
        body.append(el('button', { type: 'button', class: 'btn line small addbtn', id: `rf-add-${key}-btn`, 'data-testid': `rf-add-${key}-btn`,
          onclick: () => {
            d[key] = [...(d[key] || []), structuredClone(sc.blank)];
            changed(true);
            const n = d[key].length - 1;
            byId(`rf-${key}-${n}-${sc.fields[0][0]}`)?.focus();
          } }, `+ ${sc.add}`));
      }
      const det = el('details', { class: 'fsec', id: `rf-sec-${key}`, 'data-testid': 'rf-section', 'data-section': key },
        el('summary', {}, el('span', {}, labelFor(tpl, key)), required ? el('span', { class: 'reqtag' }, 'Required') : el('span', { class: 'opttag' }, 'Optional')), body);
      if ((first && ki < 2) || openSet.has(key)) det.open = true;
      return det;
    }));
  };
  const move = (key, i, dir) => {
    const a = current.data[key];
    const j = i + dir;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    changed(true);
    byId(`rf-sec-${key}`).querySelector(`[data-testid="${dir < 0 ? 'rf-up-btn' : 'rf-down-btn'}"][data-index="${j}"]`)?.focus()
      || byId(`rf-sec-${key}`).querySelector(`[data-index="${j}"] input, [data-index="${j}"] textarea`)?.focus();
  };
  const remove = (key, i) => {
    const ck = `${key}-${i}`;
    if (!removeConfirm.get(ck)) {
      removeConfirm.set(ck, true);
      buildForm();
      byId(`rf-sec-${key}`).querySelector(`[data-testid="rf-remove-btn"][data-index="${i}"]`)?.focus();
      setTimeout(() => { if (removeConfirm.get(ck)) { removeConfirm.delete(ck); if (current) { buildForm(); } } }, 5000);
      return;
    }
    removeConfirm.clear();
    current.data[key].splice(i, 1);
    changed(true);
    byId(`rf-add-${key}-btn`)?.focus();
  };

  // Typing updates the resume, the preview and the check
  const setPath = (path, value) => {
    const parts = path.split('.');
    let o = current.data;
    for (let i = 0; i < parts.length - 1; i++) o = o[/^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i]];
    o[parts[parts.length - 1]] = value;
  };
  const fieldProblem = (input) => {
    const v = input.value.trim();
    if (!v) return '';
    if (input.type === 'email' && !isEmail(v)) return 'Enter an email like name@example.com.';
    if (input.type === 'tel' && (!/^\+?[\d\s()-]+$/.test(v) || v.replace(/\D/g, '').length < 7 || v.replace(/\D/g, '').length > 15)) return 'Enter a phone number with 7 to 15 digits.';
    if (input.type === 'url') { try { const u = new URL(/^[a-z]+:/i.test(v) ? v : `https://${v}`); if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) throw 0; } catch { return 'Enter a web address, e.g. https://…'; } }
    return '';
  };
  form.addEventListener('input', e => {
    const t = e.target;
    if (!t.dataset.path || !current) return;
    setPath(t.dataset.path, t.type === 'checkbox' ? t.checked : t.value);
    if (t.type === 'checkbox' && t.dataset.path.endsWith('.current')) {
      const end = byId(t.id.replace(/-current$/, '-end'));
      if (end) end.disabled = t.checked;
    }
    if (byId(`${t.id}-error`)?.textContent) byId(`${t.id}-error`).textContent = fieldProblem(t);
    changed(false);
  });
  form.addEventListener('focusout', e => {
    const t = e.target;
    if (!t.dataset?.path || t.type === 'checkbox') return;
    const msg = fieldProblem(t);
    const err = byId(`${t.id}-error`);
    if (err) err.textContent = msg;
    t.setAttribute('aria-invalid', String(!!msg));
  });

  let saveTimer = 0;
  let renderTimer = 0;
  const changed = rebuild => {
    current.updated = Date.now();
    if (rebuild) { buildForm(); render(); persist(); setStatus(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { persist(); setStatus(); }, 250);
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, 120);
  };
  const setStatus = (msg) => {
    byId('resume-editor-status').textContent = msg || (saveOk ? `Saved in this browser · ${when(current.updated)}` : 'This browser couldn’t save the resume (storage full or turned off). Download it as a PDF to keep it.');
  };

  /* ---------- Editor: preview, page count and fitting it to the column ---------- */
  const holder = byId('resume-paper-holder');
  const measure = el('div', { class: 'pmeasure', 'aria-hidden': 'true' });
  document.body.append(measure);
  const scaleBox = byId('resume-preview-scale');
  const previewBox = byId('resume-preview-box');
  let pages = 1;
  const fit = () => {
    const paper = holder.firstElementChild;
    if (!paper) return;
    const avail = previewBox.clientWidth - 28;
    const s = Math.min(1, Math.max(0.3, avail / (210 * MM)));
    // transform doesn't change layout size, so negative margins give back the space the full-size paper would take
    scaleBox.style.transform = `scale(${s})`;
    scaleBox.style.marginBottom = `${paper.offsetHeight * s - paper.offsetHeight}px`;
    scaleBox.style.marginRight = `${210 * MM * s - 210 * MM}px`;
  };
  // Blocks that print keeps in one piece, in reading order, as [top, bottom] in px from the paper's top
  const paginate = paper => {
    // The preview is zoomed out to fit the column: measure in the paper's own (unzoomed) pixels
    const pr = paper.getBoundingClientRect();
    const zoom = pr.height / paper.offsetHeight || 1;
    const box = n => { const r = n.getBoundingClientRect(); return [(r.top - pr.top) / zoom, (r.bottom - pr.top) / zoom]; };
    const units = [];
    for (const child of paper.children) {
      if (child.classList.contains('rsec')) {
        const kids = [...child.children];
        const parts = kids.slice(1).flatMap(k => (k.tagName === 'UL' ? [...k.children] : [k]));
        if (!parts.length) { units.push(box(kids[0])); continue; }
        const [t] = box(kids[0]);
        units.push([t, box(parts[0])[1]]);
        parts.slice(1).forEach(n => units.push(box(n)));
      } else units.push(box(child));
    }
    const pagePx = 297 * MM, margin = 14 * MM;   // .paper padding (top and bottom), repeated on every printed page
    let shift = 0, end = pagePx - margin;
    const breaks = [];
    for (const [t, b] of units) {
      if (b + shift > end + 0.5 && b - t < pagePx - 2 * margin) {
        const nextTop = end + 2 * margin;
        breaks.push(t);
        shift = nextTop - t;
        end += pagePx;
      }
    }
    return breaks;
  };
  const render = () => {
    if (!current) return;
    const tpl = tplById(current.template);
    const paper = renderPaper(current.data, tpl);
    paper.id = 'resume-paper';
    paper.dataset.testid = 'resume-paper';
    // Measure at full A4 size off screen (the preview may be hidden or zoomed), then show it
    measure.replaceChildren(paper);
    // Pages: lay the blocks out the way print does (a heading stays with its first line, a job or
    // project stays together, 16 mm margins on every page), then draw a dashed line where each page starts
    const breaks = paginate(paper);
    pages = breaks.length + 1;
    breaks.forEach((top, k) => paper.append(el('span', { class: 'pageguide', style: `top:${top}px`, 'aria-hidden': 'true' }, `Page ${k + 2}`)));
    holder.replaceChildren(paper);
    byId('resume-pages-text').textContent = `A4 preview · about ${pages} page${pages === 1 ? '' : 's'}`;
    byId('resume-pages-text').dataset.pages = String(pages);
    fit();
    runCheck(tpl);
  };
  new ResizeObserver(() => fit()).observe(previewBox);

  /* ---------- Resume check (rules from recruiter surveys and ATS guidance) ---------- */
  const words = s => str(s).match(/[A-Za-z0-9+#][A-Za-z0-9+#./'-]*/g) || [];
  const kwRegex = alias => new RegExp(`(^|[^a-z0-9])${alias.replace(/[.*+?^${}()|[\]\\/#]/g, '\\$&')}(?![a-z0-9])`, 'i');
  const KW = KEYWORDS.map(([name, ...aliases]) => ({ name, res: aliases.map(kwRegex) }));
  const hasKw = (k, text) => k.res.some(r => r.test(text));
  const resumeText = d => plainText(d, { sections: Object.keys(NAMES), labels: {} });
  const runCheck = tpl => {
    const d = current.data;
    const p = d.personal;
    const text = resumeText(d);
    const beginner = tpl.level === 'beginner';
    const bullets = [...d.experience.flatMap(j => lines(j.bullets)), ...d.projects.flatMap(x => lines(x.bullets)), ...lines(d.achievements)];
    const withNum = bullets.filter(b => /\d/.test(b)).length;
    const verbStart = bullets.filter(b => VERBS.has((b.match(/^[A-Za-z]+/) || [''])[0].toLowerCase())).length;
    const skillCount = d.skills.reduce((n, g) => n + commaList(g.items).length, 0);
    const summaryWords = words(d.summary).length;
    const kwHits = KW.filter(k => hasKw(k, text)).length;
    const cliche = CLICHES.find(c => text.toLowerCase().includes(c));
    const longest = bullets.reduce((m, b) => Math.max(m, words(b).length), 0);
    const jobs = d.experience.filter(j => str(j.role).trim() || str(j.company).trim());
    const local = str(p.email).split('@')[0];
    const checks = [
      { id: 'contact', w: 3, ok: !!(str(p.name).trim() && str(p.phone).trim() && isEmail(p.email)), pass: 'Name, phone and email are at the top.', fail: 'Add your name, phone number and a valid email at the top.' },
      { id: 'email', w: 1, ok: !isEmail(p.email) || !(/\d{6,}/.test(local) || /(^|[^a-z])(cool|sexy|babe|baby|cute|hot|rockstar|devil|lover|crazy|naughty)([^a-z]|$)|coolboy|cutegirl|sexyboy|rockstar|naughtyboy|smartboy|crazyboy/i.test(local)), pass: 'The email address looks professional.', fail: 'Use a professional email (like firstname.lastname@…): many recruiters reject unprofessional addresses.' },
      { id: 'title', w: 2, ok: !!str(p.title).trim(), pass: 'The job title you want is under your name.', fail: 'Add the job title you want (e.g. QA Automation Engineer): recruiters look at titles first.' },
      { id: 'linkedin', w: 1, ok: !!str(p.linkedin).trim(), pass: 'LinkedIn is included.', fail: 'Add your LinkedIn URL: recruiters often check it.' },
      { id: 'summary', w: 2, ok: summaryWords >= 25 && summaryWords <= 90, pass: `The summary is a good length (${summaryWords} words).`,
        fail: summaryWords < 25 ? `Write a 2–4 line summary (25–90 words; now ${summaryWords}): role, tools and one result.` : `Shorten the summary to 90 words or fewer (now ${summaryWords}).` },
      { id: 'skills', w: 2, ok: skillCount >= 8, pass: `${skillCount} skills listed.`, fail: `List at least 8 skills with exact tool names (now ${skillCount}).` },
      { id: 'keywords', w: 2, ok: kwHits >= 8, pass: `Uses ${kwHits} common testing keywords.`, fail: `Mention more testing terms recruiters search for (test cases, regression, API testing, JIRA…). Found ${kwHits}.` },
      ...(beginner ? [
        { id: 'projects', w: 3, ok: d.projects.some(x => str(x.name).trim() && lines(x.bullets).length >= 2), pass: 'At least one project with details.', fail: 'Add at least one testing project with 2 or more points.' },
        { id: 'education', w: 2, ok: d.education.some(x => str(x.degree).trim()), pass: 'Education is included.', fail: 'Add your degree.' },
        { id: 'certifications', w: 1, ok: d.certifications.some(x => str(x.name).trim()), pass: 'A certification or course is listed.', fail: 'Add a certification or course, such as ISTQB Foundation Level.' },
      ] : [
        { id: 'experience', w: 3, ok: jobs.some(j => str(j.role).trim() && str(j.company).trim()), pass: 'Work experience is included.', fail: 'Add your work experience: job title and company.' },
        { id: 'dates', w: 2, ok: jobs.length > 0 && jobs.every(j => str(j.start).trim() && (j.current || str(j.end).trim())), pass: 'Every job has start and end dates.', fail: 'Add start and end dates to every job (or tick “I work here now”).' },
        { id: 'job-points', w: 2, ok: jobs.length > 0 && jobs.every(j => lines(j.bullets).length >= 2), pass: 'Every job has at least 2 points.', fail: 'Give every job at least 2 points about what you achieved.' },
        { id: 'education', w: 1, ok: d.education.some(x => str(x.degree).trim()), pass: 'Education is included.', fail: 'Add your degree.' },
      ]),
      { id: 'numbers', w: beginner ? 1 : 3, ok: bullets.length > 0 && withNum / bullets.length >= (beginner ? 0.3 : 0.4), pass: `${withNum} of ${bullets.length} points have a number.`,
        fail: bullets.length ? `Add numbers to more points (test cases, defects, % time saved): ${withNum} of ${bullets.length} have one.` : 'Add points under your jobs or projects.' },
      { id: 'verbs', w: 2, ok: bullets.length > 0 && verbStart / bullets.length >= 0.7, pass: 'Points start with action verbs.', fail: `Start each point with an action verb (Automated, Designed, Reduced…): ${verbStart} of ${bullets.length} do.` },
      { id: 'long-points', w: 1, ok: longest <= 40, pass: 'Points are short and easy to scan.', fail: `Split points longer than 40 words (the longest has ${longest}).` },
      { id: 'cliches', w: 1, ok: !cliche, pass: 'No overused phrases.', fail: `Replace “${cliche}” with a fact that shows it.` },
      { id: 'length', w: 2, ok: pages <= tpl.pages, pass: `About ${pages} page${pages === 1 ? '' : 's'}: a good length.`, fail: beginner ? `Keep a fresher resume to one page (now about ${pages}).` : `Keep it to two pages at most (now about ${pages}).` },
      { id: 'samples', w: 3, ok: !/company name|college name|your name|training institute|you@example\.com|00000 00000|your city|\[[^\]\n]{1,40}\]/i.test(`${text} ${str(p.name)} ${str(p.email)} ${str(p.phone)} ${str(p.location)}`),
        pass: 'No sample text left.', fail: 'Replace the sample text (“Company name”, “[number]”, the sample name, email and phone…) with your own details.' },
    ];
    const total = checks.reduce((n, c) => n + c.w, 0);
    const got = checks.reduce((n, c) => n + (c.ok ? c.w : 0), 0);
    const score = Math.round((got / total) * 100);
    const fails = checks.filter(c => !c.ok).length;
    const scoreEl = byId('resume-score-text');
    scoreEl.textContent = String(score);
    scoreEl.dataset.level = score >= 85 ? 'high' : score >= 65 ? 'mid' : 'low';
    byId('resume-tab-score').textContent = String(score);
    byId('resume-score-label').textContent = fails === 0 ? 'Strong. Every check passes.'
      : `${score >= 85 ? 'Strong' : score >= 65 ? 'Good' : 'Needs work'} · ${fails} thing${fails === 1 ? '' : 's'} to fix`;
    byId('resume-check-list').replaceChildren(...[...checks].sort((a, b) => a.ok - b.ok).map(c => el('li', { 'data-testid': 'resume-check-item', 'data-check': c.id,
      'data-state': c.ok ? 'pass' : 'fail' }, el('span', { class: 'cicon', 'aria-hidden': 'true' }, c.ok ? '✓' : '!'), el('span', {}, c.ok ? c.pass : c.fail))));
    runMatch();
  };

  // Job description keyword match
  const jd = byId('resume-jd-input');
  const runMatch = () => {
    if (!current) return;
    const want = KW.filter(k => hasKw(k, jd.value));
    const text = resumeText(current.data);
    const found = want.filter(k => hasKw(k, text));
    const missing = want.filter(k => !hasKw(k, text));
    const chip = (k, ok) => el('span', { class: `kw ${ok ? 'yes' : 'no'}`, 'data-testid': ok ? 'resume-match-found-item' : 'resume-match-missing-item' }, k.name);
    byId('resume-match-found').replaceChildren(...(found.length ? [el('b', {}, 'In your resume: '), ...found.map(k => chip(k, true))] : []));
    byId('resume-match-missing').replaceChildren(...(missing.length ? [el('b', {}, 'Missing: '), ...missing.map(k => chip(k, false))] : []));
    const mt = byId('resume-match-text');
    if (!jd.value.trim()) { mt.textContent = ''; mt.dataset.percent = ''; return; }
    if (!want.length) { mt.textContent = 'No testing skills found in this text. Paste the full job post.'; mt.dataset.percent = ''; return; }
    const pct = Math.round((found.length / want.length) * 100);
    mt.dataset.percent = String(pct);
    mt.textContent = `Your resume mentions ${found.length} of the ${want.length} testing skills in this job post (${pct}%).`;
  };
  let jdTimer = 0;
  jd.addEventListener('input', () => {
    if (!current) return;
    current.jd = jd.value;
    clearTimeout(jdTimer);
    jdTimer = setTimeout(() => { runMatch(); persist(); }, 150);
  });

  /* ---------- Editor: open, name, template, tabs, buttons ---------- */
  const tplSelect = byId('resume-template-select');
  tplSelect.replaceChildren(...['beginner', 'experienced'].map(l => el('optgroup', { label: levelName(l) },
    TEMPLATES.filter(t => t.level === l).map(t => el('option', { value: t.id }, t.name)))));
  const openEditor = id => {
    if (current?.id !== id) { removeConfirm.clear(); form.replaceChildren(); }
    current = findResume(id);
    byId('resume-name-input').value = current.name;
    byId('resume-name-error').textContent = '';
    tplSelect.value = current.template;
    jd.value = current.jd || '';
    resetFill();
    buildForm();
    render();
    setStatus();
    document.title = `${current.name} · Resume builder`;
  };
  byId('resume-name-input').addEventListener('input', e => {
    if (!current) return;
    const v = e.target.value.trim();
    byId('resume-name-error').textContent = v ? '' : 'Give the resume a name.';
    if (!v) return;
    current.name = v;
    current.updated = Date.now();
    persist();
    setStatus();
    document.title = `${current.name} · Resume builder`;
  });
  byId('resume-name-input').addEventListener('blur', e => { if (current && !e.target.value.trim()) { e.target.value = current.name; byId('resume-name-error').textContent = ''; } });
  tplSelect.addEventListener('change', () => {
    current.template = tplSelect.value;
    changed(true);
    setStatus(`Template changed to ${tplById(current.template).name}. Your details are kept.`);
  });

  const setPane = pane => {
    document.body.dataset.pane = pane;
    all('[data-testid="resume-pane-btn"]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pane === pane)));
    if (pane !== 'edit') requestAnimationFrame(fit);
  };
  all('[data-testid="resume-pane-btn"]').forEach(b => b.addEventListener('click', () => setPane(b.dataset.pane)));
  // On a wide screen the form is always shown, so "Edit" means "show the preview beside it".
  // On a phone or tablet, start side by side: the preview stays in view while you type.
  setPane(window.matchMedia('(min-width:981px)').matches ? 'preview' : 'split');
  window.matchMedia('(min-width:981px)').addEventListener?.('change', e => { if (e.matches && document.body.dataset.pane === 'split') setPane('preview'); });

  // While you type, the preview shows the part you are changing, and marks it for a moment
  let flashTimer = 0;
  const showPart = key => {
    if (previewBox.offsetParent === null || document.body.dataset.pane === 'check') return;
    const paper = holder.firstElementChild;
    const part = !paper ? null : key === 'personal' ? paper.querySelector('.rhead') : paper.querySelector(`[data-section="${key}"]`);
    if (!part) return;
    const top = part.getBoundingClientRect().top - previewBox.getBoundingClientRect().top + previewBox.scrollTop - 10;
    if (Math.abs(previewBox.scrollTop - top) > 4) previewBox.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    paper.querySelectorAll('.pflash').forEach(x => x.classList.remove('pflash'));
    part.classList.add('pflash');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => part.classList.remove('pflash'), 1400);
  };
  const keyOf = t => (t.closest('[id^="rf-sec-"]')?.id || '').replace('rf-sec-', '');
  byId('resume-form').addEventListener('focusin', e => { const k = keyOf(e.target); if (k) showPart(k); });
  let partTimer = 0;
  byId('resume-form').addEventListener('input', e => { const k = keyOf(e.target); if (!k) return; clearTimeout(partTimer); partTimer = setTimeout(() => showPart(k), 180); });

  // Fill from my portfolio: replaces details, summary, skills, experience and projects (press twice)
  const fillBtn = byId('resume-fill-btn');
  let fillTimer = 0;
  function resetFill() { clearTimeout(fillTimer); fillBtn.dataset.state = 'idle'; fillBtn.textContent = 'Fill from my portfolio'; }
  fillBtn.addEventListener('click', () => {
    if (!current) return;
    if (fillBtn.dataset.state !== 'confirm') {
      fillBtn.dataset.state = 'confirm';
      fillBtn.textContent = 'Press again to fill';
      setStatus('This replaces your details, summary, skills, experience and projects with the ones from your portfolio.');
      clearTimeout(fillTimer);
      fillTimer = setTimeout(() => { resetFill(); setStatus(); }, 6000);
      return;
    }
    resetFill();
    const p = portfolio();
    const d = current.data;
    d.personal = { ...d.personal, name: p.name || d.personal.name, title: (p.role || '').split('·')[0].trim() || d.personal.title,
      email: p.email || d.personal.email, phone: p.phone || d.personal.phone, location: p.location || d.personal.location,
      linkedin: p.linkedin || d.personal.linkedin, github: p.github || d.personal.github };
    if (p.summary) d.summary = p.summary;
    if (Array.isArray(p.skills) && p.skills.length) d.skills = p.skills.map(g => ({ label: g.group || '', items: (g.items || []).join(', ') }));
    if (Array.isArray(p.experience) && p.experience.length) d.experience = p.experience.map(j => ({ role: j.title || '', company: j.company || '', location: '',
      start: j.from || '', end: j.current ? '' : j.to || '', current: !!j.current, bullets: (j.points || []).join('\n') }));
    if (Array.isArray(p.projects) && p.projects.length) d.projects = p.projects.map(x => ({ name: x.name || '', context: x.type || '', tools: (x.tools || []).join(', '),
      bullets: [...(x.did || []), ...(x.how || [])].join('\n') || x.summary || '' }));
    changed(true);
    setStatus('Filled from your portfolio. Check every line, then fix what the resume check points out.');
  });

  // Copy as text
  byId('resume-copy-btn').addEventListener('click', async () => {
    const text = plainText(current.data, tplById(current.template));
    try { await navigator.clipboard.writeText(text); setStatus('Copied the resume as plain text. Paste it into job-portal forms.'); }
    catch {
      const ta = el('textarea', { class: 'visually-hidden' });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand?.('copy');
      ta.remove();
      setStatus(ok ? 'Copied the resume as plain text.' : 'Copying was blocked by the browser.');
    }
  });

  // Download PDF: a real PDF file (text that job sites can read), built from the resume with pdfmake.
  // The look follows the template: font, accent colour, heading style, alignment.
  const resumePdf = (d, tpl) => {
    const s = tpl.style || {};
    const serif = /georgia|times/.test(s.font || '');
    const accent = s.accent || '#111111';
    const align = s.align === 'center' ? 'center' : 'left';
    const head = s.heading || 'rule';
    const W = 595.28 - 2 * 42.5;                       // A4 width less 15 mm margins, in points
    const p = d.personal || {};
    const name = str(p.name).trim() || 'Your Name';
    const contact = [p.phone, p.email, p.location, shortUrl(p.linkedin), shortUrl(p.github)].map(x => str(x).trim()).filter(Boolean).join('  |  ');
    const rule = (w, color, top = 0, bottom = 0) => ({ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: w, lineColor: color }], margin: [0, top, 0, bottom] });
    const heading = key => {
      const t = { text: ((tpl.labels && tpl.labels[key]) || NAMES[key] || key).toUpperCase(), bold: true, color: accent,
        fontSize: head === 'caps' ? 10.5 : 11, characterSpacing: head === 'caps' ? 0.6 : 0.4, alignment: head === 'caps' && align === 'center' ? 'center' : 'left' };
      if (head === 'bar') return [rule(1.5, accent, 0, 3), { ...t, margin: [0, 0, 0, 4] }];
      if (head === 'divider') return [rule(0.8, '#000000', 0, 9), { ...t, fontSize: 12, characterSpacing: 0, color: s.headColor || '#000000', alignment: 'left', margin: [0, 0, 0, 5] }];
      return [{ ...t, margin: [0, 0, 0, 2] }, rule(head === 'caps' ? 1.1 : 0.75, head === 'caps' ? accent : '#8a8a8a', 0, 4)];
    };
    const just = s.justify ? 'justify' : undefined;
    const bullets = items => items.length ? { ul: items.map(x => ({ text: x, margin: [0, 1.5, 0, 0], alignment: just })), markerColor: '#333333', margin: [2, 1, 0, 0] } : null;
    const dateStyle = head === 'divider' ? { bold: true, color: '#000000' } : { color: '#2b2b2b' };
    const row = (left, right) => right ? { columns: [{ width: '*', text: left }, { width: 'auto', text: right, ...dateStyle, margin: [10, 0, 0, 0] }] } : { text: left };
    const item = (parts, first) => ({ stack: parts.filter(Boolean), unbreakable: true, margin: [0, first ? 2 : 6, 0, 0] });
    const joinBits = arr => arr.map(x => str(x).trim()).filter(Boolean).join(', ');
    const content = [
      { text: s.upperName ? name.toUpperCase() : name, fontSize: s.nameFont ? 20 : 22, bold: true, alignment: align, lineHeight: 1, color: s.nameColor || undefined },
      str(p.title).trim() && { text: p.title.trim(), fontSize: 12, bold: true, color: accent, alignment: align, margin: [0, 3, 0, 0] },
      contact && { text: contact, fontSize: s.nameFont ? 8.5 : 9.5, color: s.contactColor || '#262626', alignment: align, margin: [0, 4, 0, s.heading === 'divider' ? 2 : 0] },
    ].filter(Boolean);
    for (const key of tpl.sections) {
      let items = [];
      if (key === 'summary' && str(d.summary).trim()) items = [{ text: d.summary.trim(), alignment: just }];
      if (key === 'skills') items = (d.skills || []).filter(g => str(g.items).trim()).map((g, i) => (s.skills === 'table' && str(g.label).trim()
        ? { columns: [{ width: 110, text: g.label.trim(), bold: true }, { width: 10, text: ':' }, { width: '*', text: commaList(g.items).join(', ') }], margin: [0, i ? 4 : 0, 0, 0] }
        : { text: [str(g.label).trim() ? { text: `${g.label.trim()}: `, bold: true } : '', commaList(g.items).join(', ')], margin: [0, i ? 2 : 0, 0, 0] }));
      if (key === 'experience') items = (d.experience || []).filter(j => str(j.role).trim() || str(j.company).trim()).map((j, i) => item([
        row([{ text: str(j.role).trim(), bold: true }, joinBits([j.company, j.location]) ? `, ${joinBits([j.company, j.location])}` : ''], [str(j.start).trim(), j.current ? 'Present' : str(j.end).trim()].filter(Boolean).join(' \u2013 ')),
        bullets(lines(j.bullets))], i === 0));
      if (key === 'projects') items = (d.projects || []).filter(x => str(x.name).trim()).map((x, i) => item([
        row([{ text: x.name.trim(), bold: true }, str(x.context).trim() ? `  |  ${x.context.trim()}` : '']),
        str(x.tools).trim() && { text: `Tools: ${commaList(x.tools).join(', ')}`, italics: true, fontSize: 9.8, color: '#333333' },
        bullets(lines(x.bullets))], i === 0));
      if (key === 'education') items = (d.education || []).filter(x => str(x.degree).trim()).map((x, i) => item([
        row([{ text: x.degree.trim(), bold: true }, joinBits([x.school, x.location]) ? `, ${joinBits([x.school, x.location])}` : ''], str(x.year).trim()),
        str(x.score).trim() && { text: x.score.trim(), fontSize: 9.8, color: '#333333' }], i === 0));
      if (key === 'certifications') {
        const cs = (d.certifications || []).filter(x => str(x.name).trim());
        if (cs.length) items = [{ ul: cs.map(x => ({ text: [{ text: x.name.trim(), bold: true }, joinBits([x.issuer, x.year]) ? `, ${joinBits([x.issuer, x.year])}` : ''], margin: [0, 1.5, 0, 0] })), markerColor: '#333333', margin: [2, 0, 0, 0] }];
      }
      if (key === 'achievements' && lines(d.achievements).length) items = [bullets(lines(d.achievements))];
      if (key === 'languages' && str(d.languages).trim()) items = [{ text: commaList(d.languages).join(', ') }];
      if (!items.length) continue;
      // The heading stays with the first item; each item stays in one piece
      content.push({ stack: [...heading(key), items[0]], unbreakable: true, margin: [0, head === 'divider' ? 9 : 10, 0, 0] }, ...items.slice(1));
    }
    return {
      pageSize: 'A4', pageMargins: [42.5, 39.7, 42.5, 39.7], content,
      defaultStyle: { font: serif ? 'Times' : 'Helvetica', fontSize: s.size || (s.font === 'times' ? 11 : 10.5), lineHeight: 1.18, color: s.text || '#141414' },
      info: { title: `${name} - Resume`, author: name, subject: str(p.title).trim() || 'Resume', creator: 'QA Portfolio resume builder' },
    };
  };
  const printResume = () => {
    const p = current.data.personal;
    const before = document.title;
    document.title = `${str(p.name).trim() || 'Resume'} - ${str(p.title).trim() || 'Resume'}`.replace(/[\\/:*?"<>|]+/g, ' ').trim();
    const restore = () => { document.title = before; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    window.print();
    setTimeout(restore, 1000);
  };
  byId('resume-pdf-btn').addEventListener('click', async () => {
    const btn = byId('resume-download-btn');
    const p = current.data.personal;
    const file = `${str(p.name).trim() || 'Resume'} - ${str(p.title).trim() || 'Resume'}`;
    if (!window.qaPdf) { setStatus('In the print window, choose “Save as PDF” as the printer, then Save.'); printResume(); return; }
    btn.disabled = true;
    setStatus('Making your PDF…');
    try {
      await window.qaPdf.download(resumePdf(current.data, tplById(current.template)), file);
      setStatus(`Downloaded “${window.qaPdf.safeName(file)}”. It holds real text, so job sites can read it.`);
    } catch (e) {
      console.warn('PDF', e);
      setStatus('The PDF maker didn’t load, so the print window opened instead: choose “Save as PDF” as the printer, then Save.');
      printResume();
    }
    btn.disabled = false;
  });

  // Download in Word (.docx): the same resume as an editable Word file, in the template's look
  const resumeDocx = (d, tpl, D) => {
    const s = tpl.style || {};
    const font = { arial: 'Arial', calibri: 'Calibri', georgia: 'Georgia', times: 'Times New Roman' }[s.font || 'arial'] || 'Arial';
    const size = s.size ? Math.round(s.size * 2) : s.font === 'times' ? 22 : 21;   // half-points
    const just = s.justify ? D.AlignmentType.JUSTIFIED : undefined;
    const nameFont = s.nameFont === 'arial' ? 'Arial' : undefined;
    const accent = (s.accent || '#111111').replace('#', '');
    const center = s.align === 'center';
    const head = s.heading || 'rule';
    const W = 11906 - 2 * 850;                                 // A4 width less 15 mm margins, in twips
    const p = d.personal || {};
    const contact = [p.phone, p.email, p.location, shortUrl(p.linkedin), shortUrl(p.github)].map(x => str(x).trim()).filter(Boolean).join('  |  ');
    const R = (text, o = {}) => new D.TextRun({ text, ...o });
    const P = (children, o = {}) => new D.Paragraph({ children, ...o });
    const joinBits = arr => arr.map(x => str(x).trim()).filter(Boolean).join(', ');
    const out = [
      P([R(str(p.name).trim() || 'Your Name', { bold: true, size: nameFont ? 40 : 44, font: nameFont, allCaps: !!s.upperName, color: (s.nameColor || '').replace('#', '') || undefined })], { alignment: center ? D.AlignmentType.CENTER : D.AlignmentType.LEFT, spacing: { line: 240 } }),
    ];
    if (str(p.title).trim()) out.push(P([R(p.title.trim(), { bold: true, size: 24, color: accent })], { alignment: center ? D.AlignmentType.CENTER : D.AlignmentType.LEFT, spacing: { before: 60 } }));
    if (contact) out.push(P([R(contact, { size: nameFont ? 17 : 19, font: nameFont, color: (s.contactColor || '#262626').replace('#', '') })], { alignment: center ? D.AlignmentType.CENTER : D.AlignmentType.LEFT, spacing: { before: 80 } }));
    const heading = key => {
      if (head === 'divider') return P([R(((tpl.labels && tpl.labels[key]) || NAMES[key] || key).toUpperCase(), { bold: true, size: 24, color: (s.headColor || '#000000').replace('#', '') })],
        { border: { top: { style: D.BorderStyle.SINGLE, size: 6, color: '000000', space: 9 } }, keepNext: true, keepLines: true, spacing: { before: 200, after: 100 } });
      const line = head === 'bar' ? { top: { style: D.BorderStyle.SINGLE, size: 12, color: accent, space: 3 } }
        : { bottom: { style: D.BorderStyle.SINGLE, size: head === 'caps' ? 9 : 6, color: head === 'caps' ? accent : '8A8A8A', space: 2 } };
      return P([R(((tpl.labels && tpl.labels[key]) || NAMES[key] || key).toUpperCase(), { bold: true, size: head === 'caps' ? 21 : 22, color: accent, characterSpacing: head === 'caps' ? 12 : 8 })],
        { border: line, keepNext: true, keepLines: true, spacing: { before: 200, after: 80 }, alignment: head === 'caps' && center ? D.AlignmentType.CENTER : D.AlignmentType.LEFT });
    };
    const bullet = (children, last) => P(children, { numbering: { reference: 'dots', level: 0 }, spacing: { before: 30 }, keepNext: !last, keepLines: true, alignment: just });
    const dateRun = right => (head === 'divider' ? R(`\t${right}`, { bold: true, color: '000000' }) : R(`\t${right}`, { color: '2B2B2B' }));
    const row = (left, right, first, keep = true) => P([...left, ...(right ? [dateRun(right)] : [])],
      { tabStops: [{ type: D.TabStopType.RIGHT, position: W }], spacing: { before: first ? 40 : 120 }, keepNext: keep, keepLines: true });
    for (const key of tpl.sections) {
      const body = [];
      if (key === 'summary' && str(d.summary).trim()) body.push(P([R(d.summary.trim())], { alignment: just }));
      if (key === 'skills') (d.skills || []).filter(g => str(g.items).trim()).forEach((g, i) => body.push(s.skills === 'table' && str(g.label).trim()
        ? P([R(g.label.trim(), { bold: true }), R('\t:\t'), R(commaList(g.items).join(', '))], { tabStops: [{ type: D.TabStopType.LEFT, position: 2100 }, { type: D.TabStopType.LEFT, position: 2350 }], indent: { left: 2350, hanging: 2350 }, spacing: { before: i ? 80 : 0 } })
        : P([...(str(g.label).trim() ? [R(`${g.label.trim()}: `, { bold: true })] : []), R(commaList(g.items).join(', '))], { spacing: { before: i ? 40 : 0 } })));
      if (key === 'experience') (d.experience || []).filter(j => str(j.role).trim() || str(j.company).trim()).forEach((j, i) => {
        const pts = lines(j.bullets);
        body.push(row([R(str(j.role).trim(), { bold: true }), R(joinBits([j.company, j.location]) ? `, ${joinBits([j.company, j.location])}` : '')],
          [str(j.start).trim(), j.current ? 'Present' : str(j.end).trim()].filter(Boolean).join(' \u2013 '), i === 0, pts.length > 0));
        pts.forEach((x, k) => body.push(bullet([R(x)], k === pts.length - 1)));
      });
      if (key === 'projects') (d.projects || []).filter(x => str(x.name).trim()).forEach((x, i) => {
        const pts = lines(x.bullets);
        body.push(row([R(x.name.trim(), { bold: true }), R(str(x.context).trim() ? `  |  ${x.context.trim()}` : '')], '', i === 0, !!(str(x.tools).trim() || pts.length)));
        if (str(x.tools).trim()) body.push(P([R(`Tools: ${commaList(x.tools).join(', ')}`, { italics: true, size: 20, color: '333333' })], { keepNext: pts.length > 0, keepLines: true }));
        pts.forEach((t, k) => body.push(bullet([R(t)], k === pts.length - 1)));
      });
      if (key === 'education') (d.education || []).filter(x => str(x.degree).trim()).forEach((x, i) => {
        body.push(row([R(x.degree.trim(), { bold: true }), R(joinBits([x.school, x.location]) ? `, ${joinBits([x.school, x.location])}` : '')], str(x.year).trim(), i === 0, !!str(x.score).trim()));
        if (str(x.score).trim()) body.push(P([R(x.score.trim(), { size: 20, color: '333333' })], { keepLines: true }));
      });
      if (key === 'certifications') {
        const cs = (d.certifications || []).filter(x => str(x.name).trim());
        cs.forEach((x, k) => body.push(bullet([R(x.name.trim(), { bold: true }), R(joinBits([x.issuer, x.year]) ? `, ${joinBits([x.issuer, x.year])}` : '')], k === cs.length - 1)));
      }
      if (key === 'achievements') { const pts = lines(d.achievements); pts.forEach((x, k) => body.push(bullet([R(x)], k === pts.length - 1))); }
      if (key === 'languages' && str(d.languages).trim()) body.push(P([R(commaList(d.languages).join(', '))]));
      if (body.length) out.push(heading(key), ...body);
    }
    const name = str(p.name).trim() || 'Your Name';
    return new D.Document({
      creator: 'QA Portfolio resume builder', title: `${name} - Resume`, subject: str(p.title).trim() || 'Resume',
      styles: { default: { document: { run: { font, size, color: (s.text || '#141414').replace('#', '') }, paragraph: { spacing: { line: 264, before: 0, after: 0 } } } } },
      numbering: { config: [{ reference: 'dots', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '\u2022', alignment: D.AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 300, hanging: 200 } }, run: { color: '333333' } } }] }] },
      sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 794, bottom: 794, left: 850, right: 850 } } }, children: out }],
    });
  };

  // The Download menu: PDF or Word
  const dlBtn = byId('resume-download-btn'), dlMenu = byId('resume-download-menu');
  const menuOpen = open => {
    dlMenu.hidden = !open;
    dlBtn.setAttribute('aria-expanded', String(open));
    if (open) byId('resume-pdf-btn').focus();
  };
  dlBtn.addEventListener('click', () => menuOpen(dlMenu.hidden));
  dlMenu.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); menuOpen(false); dlBtn.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = [...dlMenu.querySelectorAll('button')];
      const i = items.indexOf(document.activeElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
    }
  });
  document.addEventListener('click', e => { if (!dlMenu.hidden && !byId('resume-download-wrap').contains(e.target)) menuOpen(false); });
  byId('resume-pdf-btn').addEventListener('click', () => menuOpen(false), true);
  byId('resume-word-btn').addEventListener('click', async () => {
    menuOpen(false);
    const p = current.data.personal;
    const file = `${str(p.name).trim() || 'Resume'} - ${str(p.title).trim() || 'Resume'}`;
    if (!window.qaDocx) { setStatus('The Word maker didn’t load. Refresh the page and try again.'); return; }
    dlBtn.disabled = true;
    setStatus('Making your Word file…');
    try {
      const saved = await window.qaDocx.download(D => resumeDocx(current.data, tplById(current.template), D), file);
      setStatus(`Downloaded “${saved}”. Open it in Word or Google Docs to change anything.`);
    } catch (e) {
      console.warn('Word', e);
      setStatus('The Word file couldn’t be made just now. Check your internet connection and try again.');
    }
    dlBtn.disabled = false;
  });

  /* ---------- For "Make it with AI" (js/resume-ai.js) ---------- */
  window.resumeBuilder = {
    current: () => current,
    setStatus: msg => current && setStatus(msg),
    // Put details into the open resume: filled fields replace, empty ones keep what's there
    apply(src) {
      if (!current || !src) return false;
      const d = current.data;
      const t = v => (typeof v === 'string' ? v.trim() : '');
      const lines = v => t(v).split('\n').map(x => x.replace(/^\s*(?:[-•*▪●]|\d+[.)])\s*/, '').trim()).filter(Boolean).join('\n');
      for (const k of Object.keys(d.personal)) if (t(src.personal?.[k])) d.personal[k] = t(src.personal[k]);
      if (t(src.summary)) d.summary = t(src.summary);
      for (const k of ['skills', 'experience', 'projects', 'education', 'certifications']) {
        const list = (Array.isArray(src[k]) ? src[k] : []).filter(x => x && Object.values(x).some(v => t(v)));
        if (!list.length) continue;
        d[k] = list.map(x => {
          const item = { ...SCHEMA[k].blank };
          for (const f of Object.keys(item)) {
            if (typeof item[f] === 'boolean') item[f] = !!x[f];
            else item[f] = f === 'bullets' ? lines(x[f]) : t(x[f]);
          }
          return item;
        });
      }
      if (t(src.achievements)) d.achievements = lines(src.achievements);
      if (t(src.languages)) d.languages = t(src.languages);
      changed(true);
      return true;
    },
  };

  /* ---------- Start ---------- */
  renderList();
  route(false);
}
