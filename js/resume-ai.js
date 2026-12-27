/* ============================================================
   "Make it with AI" in the resume builder.
   Two ways to give your details:
     Answer questions   one question at a time (type or press Speak)
     Type or say it all one box for everything
   The AI sends back two versions side by side: your own words sorted into
   the resume, and the same facts written up. Pick one; it fills the open
   resume, where you can change anything.
   ============================================================ */
import { askJSON, Schema } from './ai.js';

const $ = id => document.getElementById(id);
const rb = window.resumeBuilder;
const dlg = $('resume-ai-dialog');
const KEY = 'resume-ai-answers-v1';

const QUESTIONS = [
  { id: 'name', q: 'What is your full name?', hint: 'As it should appear on the resume.' },
  { id: 'level', q: 'Are you a fresher, or experienced?', hint: 'If experienced, say how many years, e.g. “Experienced, 2 years in manual and automation testing”.' },
  { id: 'role', q: 'Which job do you want?', hint: 'e.g. QA Automation Engineer, Manual Tester, SDET.' },
  { id: 'phone', q: 'Your mobile number?', hint: 'With the country code if you like, e.g. +91 98765 43210.' },
  { id: 'email', q: 'Your email?', hint: 'One you check every day.' },
  { id: 'city', q: 'Which city do you live in?', hint: 'e.g. Hyderabad, Telangana.' },
  { id: 'education', q: 'Your education?', hint: 'Degree and branch, college, year, and your marks, e.g. “B.Tech CSE, JNTU Hyderabad, 2024, CGPA 7.8”.' },
  { id: 'skills', q: 'Which skills and tools do you know?', hint: 'e.g. manual testing, Selenium, Java, TestNG, SQL, Postman, JIRA, Git.' },
  { id: 'projects', q: 'Tell me about your projects.', hint: 'For each: the name, what it was, what you tested, the tools, and any numbers (test cases, bugs found).' },
  { id: 'work', q: 'Your work experience?', hint: 'Company, job title, from–to, and what you did. Freshers: internships, or say “none”.' },
  { id: 'courses', q: 'Courses or certifications?', hint: 'e.g. “Automation testing course at XYZ Institute, 2025”, ISTQB Foundation.' },
  { id: 'extra', q: 'Anything else?', hint: 'Achievements, languages you speak, LinkedIn or GitHub links.' },
];
let answers = {};
try { answers = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch { answers = {}; }
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(answers)); } catch { /* fine */ } };
let step = 0;
let result = null;

/* ---------- Tabs ---------- */
const tabs = { ask: $('resume-ai-ask-tab'), text: $('resume-ai-text-tab'), jd: $('resume-ai-jd-tab') };
const panels = { ask: $('resume-ai-ask-panel'), text: $('resume-ai-text-panel'), jd: $('resume-ai-jd-panel') };
const selectTab = (name, focusTab = false) => {
  for (const k of Object.keys(tabs)) {
    tabs[k].setAttribute('aria-selected', String(k === name));
    tabs[k].tabIndex = k === name ? 0 : -1;
    panels[k].hidden = k !== name;
  }
  if (focusTab) tabs[name].focus();
};
Object.entries(tabs).forEach(([name, btn]) => {
  btn.addEventListener('click', () => selectTab(name));
  btn.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const order = Object.keys(tabs), i = order.indexOf(name);
    selectTab(order[(i + (e.key === 'ArrowRight' ? 1 : order.length - 1)) % order.length], true);
  });
});

/* ---------- Messages ---------- */
const alertBox = msg => { $('resume-ai-alert').textContent = msg; $('resume-ai-alert').hidden = !msg; };
const busy = on => {
  $('resume-ai-busy').hidden = !on;
  for (const id of ['resume-ai-next-btn', 'resume-ai-back-btn', 'resume-ai-skip-btn', 'resume-ai-text-btn']) $(id).disabled = on;
};

/* ---------- Questions ---------- */
const answerIn = $('resume-ai-answer-input');
const showStep = () => {
  const q = QUESTIONS[step];
  $('resume-ai-step').textContent = `Question ${step + 1} of ${QUESTIONS.length}`;
  $('resume-ai-question').textContent = q.q;
  $('resume-ai-question-hint').textContent = q.hint;
  answerIn.value = answers[q.id] || '';
  $('resume-ai-back-btn').disabled = step === 0;
  $('resume-ai-next-btn').textContent = step === QUESTIONS.length - 1 ? 'Make my resume' : 'Next';
};
const saveAnswer = () => { answers[QUESTIONS[step].id] = answerIn.value.trim(); keep(); };
const go = delta => {
  saveAnswer();
  alertBox('');
  if (step + delta >= QUESTIONS.length) { make('ask'); return; }
  step = Math.max(0, step + delta);
  showStep();
  answerIn.focus();
};
$('resume-ai-next-btn').addEventListener('click', () => go(1));
$('resume-ai-back-btn').addEventListener('click', () => go(-1));
$('resume-ai-skip-btn').addEventListener('click', () => { answerIn.value = ''; go(1); });
answerIn.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(1); } });

/* ---------- Voice typing ---------- */
for (const [p, target] of [['resume-ai-ask', answerIn], ['resume-ai-text', $('resume-ai-text-input')]]) {
  window.qaVoice?.attach({ button: $(`${p}-mic-btn`), target, lang: $(`${p}-lang-select`), status: $(`${p}-mic-status`) });
}

/* ---------- The AI ---------- */
const S = Schema;
const str = () => S.string();
const resumeSchema = () => S.object({ properties: {
  personal: S.object({ properties: { name: str(), title: str(), phone: str(), email: str(), location: str(), linkedin: str(), github: str() } }),
  summary: str(),
  skills: S.array({ items: S.object({ properties: { label: str(), items: str() } }) }),
  experience: S.array({ items: S.object({ properties: { role: str(), company: str(), location: str(), start: str(), end: str(), current: S.boolean(), bullets: str() } }) }),
  projects: S.array({ items: S.object({ properties: { name: str(), context: str(), tools: str(), bullets: str() } }) }),
  education: S.array({ items: S.object({ properties: { degree: str(), school: str(), location: str(), year: str(), score: str() } }) }),
  certifications: S.array({ items: S.object({ properties: { name: str(), issuer: str(), year: str() } }) }),
  achievements: str(),
  languages: str(),
} });
const SYSTEM = `You help job seekers in software testing (QA) write a one-page, ATS-friendly resume in English.
The person's details may be in English, Telugu or Hindi, or mixed, and may come from speech: always write in clear English.
Never invent anything: no companies, dates, numbers, tools, projects, links or results the person didn't give.
Return two versions of the same resume:
- "mine": the person's own words, only sorted into the right fields, with spelling and capitals fixed. No new sentences.
- "improved": the same facts written up professionally: a summary of 2 to 4 lines (25 to 90 words) naming the job wanted, their training or years of experience and main tools;
  points that start with an action verb (Tested, Automated, Designed, Reported…); skills grouped (e.g. Testing, Automation, Tools, Languages).
Rules for both: "bullets" and "achievements" hold one point per line, separated by a newline, with no bullet symbols. "title" is the job they want.
Use "" or [] for anything not given. "current" is true only for a job they still do.
"tips": 2 to 4 short suggestions in simple English of facts they could add to make it stronger (for example how many test cases they wrote).`;
const schema = () => S.object({ properties: { mine: resumeSchema(), improved: resumeSchema(), tips: S.array({ items: str() }) } });

const make = async mode => {
  let prompt;
  if (mode === 'ask') {
    const given = QUESTIONS.filter(q => answers[q.id]).map(q => `${q.q}\n${answers[q.id]}`);
    if (given.length < 3) { alertBox('Answer at least a few questions first: your name, the job you want, and your education or skills.'); return; }
    prompt = `The person answered these questions:\n\n${given.join('\n\n')}`;
  } else {
    const text = $('resume-ai-text-input').value.trim();
    if (text.split(/\s+/).length < 12) { alertBox('Tell us a little more first: at least your name, the job you want, your education and skills.'); $('resume-ai-text-input').focus(); return; }
    prompt = `The person wrote or said this about themselves:\n\n${text}`;
  }
  alertBox('');
  $('resume-ai-result').hidden = true;
  busy(true);
  try {
    result = await askJSON('resume', prompt, schema(), { system: SYSTEM, temperature: 0.5 });
  } catch (e) {
    busy(false);
    alertBox(e.message);
    return;
  }
  busy(false);
  showResult();
};
$('resume-ai-text-btn').addEventListener('click', () => make('text'));

/* ---------- The two versions ---------- */
const node = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const preview = (box, d) => {
  box.replaceChildren();
  const t = v => (typeof v === 'string' ? v.trim() : '');
  const add = (title, ...nodes) => { const parts = nodes.filter(Boolean); if (parts.length) box.append(node('h5', title), ...parts); };
  const list = text => { const ul = node('ul'); t(text).split('\n').map(x => x.replace(/^\s*(?:[-•*▪●]|\d+[.)])\s*/, '').trim()).filter(Boolean).forEach(x => ul.append(node('li', x))); return ul.children.length ? ul : null; };
  const p = d.personal || {};
  add('Details', node('p', [t(p.name), t(p.title)].filter(Boolean).join(' · ')),
    node('p', [t(p.phone), t(p.email), t(p.location), t(p.linkedin), t(p.github)].filter(Boolean).join(' | ')));
  if (t(d.summary)) add('Summary', node('p', t(d.summary)));
  const skills = (d.skills || []).filter(g => t(g.items));
  if (skills.length) add('Skills', ...skills.map(g => node('p', t(g.label) ? `${t(g.label)}: ${t(g.items)}` : t(g.items))));
  for (const j of (d.experience || []).filter(j => t(j.role) || t(j.company))) {
    add('Experience', node('p', [t(j.role), t(j.company)].filter(Boolean).join(', ') + ([t(j.start), j.current ? 'now' : t(j.end)].filter(Boolean).length ? ` (${[t(j.start), j.current ? 'now' : t(j.end)].filter(Boolean).join(' – ')})` : '')), list(j.bullets));
  }
  for (const x of (d.projects || []).filter(x => t(x.name))) add('Project', node('p', [t(x.name), t(x.context), t(x.tools)].filter(Boolean).join(' · ')), list(x.bullets));
  const edu = (d.education || []).filter(x => t(x.degree));
  if (edu.length) add('Education', ...edu.map(x => node('p', [t(x.degree), t(x.school), t(x.year), t(x.score)].filter(Boolean).join(', '))));
  const certs = (d.certifications || []).filter(x => t(x.name));
  if (certs.length) add('Courses and certifications', ...certs.map(x => node('p', [t(x.name), t(x.issuer), t(x.year)].filter(Boolean).join(', '))));
  if (t(d.achievements)) add('Achievements', list(d.achievements));
  if (t(d.languages)) add('Languages', node('p', t(d.languages)));
  if (!box.children.length) box.append(node('p', 'Nothing to show.'));
};
const showResult = () => {
  preview($('resume-ai-mine-preview'), result.mine || {});
  preview($('resume-ai-better-preview'), result.improved || {});
  for (const id of ['resume-ai-mine-card', 'resume-ai-better-card']) $(id).dataset.picked = 'false';
  const tips = $('resume-ai-tips');
  tips.replaceChildren(...(result.tips || []).filter(Boolean).map(x => node('li', x)));
  tips.hidden = !tips.children.length;
  $('resume-ai-result').hidden = false;
  $('resume-ai-result-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
  $('resume-ai-result-title').setAttribute('tabindex', '-1');
  $('resume-ai-result-title').focus({ preventScroll: true });
};
const use = which => {
  const data = which === 'mine' ? result.mine : result.improved;
  $(which === 'mine' ? 'resume-ai-mine-card' : 'resume-ai-better-card').dataset.picked = 'true';
  if (!rb.apply(data)) { alertBox('Open a resume first, then try again.'); return; }
  dlg.close();
  rb.setStatus(`Filled in with ${which === 'mine' ? 'your own words' : 'the AI version'}. Check every line and change anything in the form; the preview updates as you type.`);
};
$('resume-ai-use-mine-btn').addEventListener('click', () => use('mine'));
$('resume-ai-use-better-btn').addEventListener('click', () => use('better'));

/* ---------- Open and close ---------- */
$('resume-ai-btn').addEventListener('click', () => {
  if (!rb?.current()) return;
  alertBox('');
  busy(false);
  $('resume-ai-result').hidden = true;
  selectTab('ask');
  step = 0;
  showStep();
  dlg.showModal();
  answerIn.focus();
});
$('resume-ai-close-btn').addEventListener('click', () => dlg.close());

/* ============================================================
   Job description: Check with AI
   Scores the match, lists what the job wants that the resume lacks (tick
   only what you know, then add), and writes a summary for this job from
   facts already in the resume.
   ============================================================ */
const jdSchema = S.object({ properties: {
  score: S.integer(), verdict: S.string(), have: S.array({ items: str() }), missing: S.array({ items: str() }),
  summary: str(), tips: S.array({ items: str() }),
} });
const JD_SYSTEM = `You are a recruiter for software testing (QA) jobs who also knows how ATS software reads resumes.
Compare a resume with a job description honestly. Never claim the person has a skill the resume doesn't show.`;
const jdAlert = msg => { $('resume-jd-ai-alert').textContent = msg; $('resume-jd-ai-alert').hidden = !msg; };
let jdResult = null;
const resumeText = d => {
  const t = v => (typeof v === 'string' ? v.trim() : '');
  const out = [`Name: ${t(d.personal?.name)}`, `Title: ${t(d.personal?.title)}`, `Summary: ${t(d.summary)}`];
  (d.skills || []).forEach(g => t(g.items) && out.push(`Skills (${t(g.label) || 'general'}): ${t(g.items)}`));
  (d.experience || []).forEach(j => (t(j.role) || t(j.company)) && out.push(`Job: ${t(j.role)} at ${t(j.company)} (${t(j.start)} – ${j.current ? 'now' : t(j.end)})\n${t(j.bullets)}`));
  (d.projects || []).forEach(p => t(p.name) && out.push(`Project: ${t(p.name)} [${t(p.tools)}]\n${t(p.bullets)}`));
  (d.education || []).forEach(e => t(e.degree) && out.push(`Education: ${t(e.degree)}, ${t(e.school)} ${t(e.year)}`));
  (d.certifications || []).forEach(c => t(c.name) && out.push(`Certification: ${t(c.name)} ${t(c.issuer)}`));
  if (t(d.achievements)) out.push(`Achievements: ${t(d.achievements)}`);
  return out.join('\n');
};
$('resume-jd-ai-btn').addEventListener('click', async () => {
  const jd = $('resume-jd-input').value.trim();
  if (jd.split(/\s+/).length < 15) { jdAlert('Paste the job description first (the whole post works best).'); $('resume-jd-input').focus(); return; }
  if (!rb?.current()) return;
  jdAlert('');
  $('resume-jd-ai-result').hidden = true;
  $('resume-jd-ai-busy').hidden = false;
  $('resume-jd-ai-btn').disabled = true;
  try {
    jdResult = await askJSON('jd-match', `RESUME:
"""
${resumeText(rb.current().data)}
"""

JOB DESCRIPTION:
"""
${jd.slice(0, 9000)}
"""

Return:
- score: 0 to 100, how well this resume matches the job's must-have skills, experience and level
- verdict: one sentence on the match
- have: the job's key skills and tools that the resume shows (short names)
- missing: the job's key skills, tools or requirements that the resume does not show (short names, most important first, at most 10)
- summary: a resume summary of 2 to 4 lines (35 to 80 words) aimed at this job, using ONLY facts in the resume; bring forward what matches the job
- tips: 2 to 4 specific changes to the resume for this job (e.g. which project points to rewrite), never inventing experience`,
      jdSchema, { system: JD_SYSTEM, temperature: 0.3 });
  } catch (e) {
    $('resume-jd-ai-busy').hidden = true;
    $('resume-jd-ai-btn').disabled = false;
    jdAlert(e.message);
    return;
  }
  $('resume-jd-ai-busy').hidden = true;
  $('resume-jd-ai-btn').disabled = false;
  const r = jdResult;
  const score = Math.max(0, Math.min(100, Math.round(Number(r.score) || 0)));
  $('resume-jd-ai-score').textContent = `${score}/100`;
  $('resume-jd-ai-verdict').textContent = r.verdict || '';
  const have = (r.have || []).filter(Boolean);
  $('resume-jd-ai-have').replaceChildren(...(have.length ? [node('b', 'Your resume shows: '), ...have.map(k => node('span', k, 'kw yes'))] : []));
  const missing = (r.missing || []).filter(Boolean).slice(0, 10);
  $('resume-jd-ai-missing').hidden = !missing.length;
  $('resume-jd-ai-missing-list').replaceChildren(...missing.map((k, i) => {
    const l = document.createElement('label');
    const c = document.createElement('input');
    c.type = 'checkbox';
    c.value = k;
    c.id = `resume-jd-ai-skill-${i + 1}-checkbox`;
    c.dataset.testid = `resume-jd-ai-skill-${i + 1}-checkbox`;
    c.addEventListener('change', () => { $('resume-jd-ai-add-btn').disabled = !document.querySelector('#resume-jd-ai-missing-list input:checked'); });
    l.append(c, k);
    return l;
  }));
  $('resume-jd-ai-add-btn').disabled = true;
  $('resume-jd-ai-summary').textContent = r.summary || '';
  $('resume-jd-ai-use-summary-btn').hidden = !r.summary;
  $('resume-jd-ai-tips').replaceChildren(...(r.tips || []).filter(Boolean).map(x => node('li', x)));
  $('resume-jd-ai-status').textContent = '';
  $('resume-jd-ai-result').hidden = false;
});
$('resume-jd-ai-add-btn').addEventListener('click', () => {
  const ticked = [...document.querySelectorAll('#resume-jd-ai-missing-list input:checked')];
  if (!ticked.length) return;
  const d = rb.current().data;
  const skills = (d.skills || []).map(g => ({ ...g }));
  if (!skills.length) skills.push({ label: 'Skills', items: '' });
  const have = skills.flatMap(g => (g.items || '').split(',').map(x => x.trim().toLowerCase()));
  const add = ticked.map(c => c.value).filter(k => !have.includes(k.toLowerCase()));
  skills[0].items = [skills[0].items, ...add].filter(x => x && x.trim()).join(', ');
  rb.apply({ skills });
  ticked.forEach(c => { c.closest('label').remove(); });
  $('resume-jd-ai-add-btn').disabled = true;
  if (!document.querySelector('#resume-jd-ai-missing-list input')) $('resume-jd-ai-missing').hidden = true;
  $('resume-jd-ai-status').textContent = add.length ? `Added to “${skills[0].label || 'Skills'}”: ${add.join(', ')}.` : 'Those skills are already in your resume.';
});
$('resume-jd-ai-use-summary-btn').addEventListener('click', () => {
  rb.apply({ summary: $('resume-jd-ai-summary').textContent });
  $('resume-jd-ai-status').textContent = 'Summary replaced. You can still change it in the form.';
});


/* ============================================================
   From a job post: paste or upload the job description, and the AI
   makes a starting resume for that job (its skills and tools, a summary
   and points that match it). Personal details and every [ … ] are
   placeholders to replace; the resume check flags any that are left.
   Files: PDF and pictures go to the AI as they are; Word (.docx) and
   text files are read here.
   ============================================================ */
let jdFile = null;     // { name, mimeType, data } or { name, text }
const jdFileName = $('resume-ai-jd-file-name');
const showJdFile = () => {
  jdFileName.textContent = jdFile ? `Added: ${jdFile.name}` : 'PDF, Word (.docx), text, or a screenshot';
  $('resume-ai-jd-file-remove-btn').hidden = !jdFile;
};
const toBase64 = buf => {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
// The text of a .docx: a zip file whose word/document.xml holds the text
const docxText = async buf => {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip');
  let p = v.getUint32(eocd + 16, true);
  const n = v.getUint16(eocd + 10, true);
  for (let k = 0; k < n; k++) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true), extra = v.getUint16(p + 30, true), comment = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nameLen));
    if (name === 'word/document.xml') {
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
      const raw = u8.subarray(start, start + size);
      const xml = method === 0 ? new TextDecoder().decode(raw)
        : await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      return xml.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
    }
    p += 46 + nameLen + extra + comment;
  }
  throw new Error('no document.xml');
};
$('resume-ai-jd-file-input').addEventListener('change', async e => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (!f) return;
  alertBox('');
  if (f.size > 10 * 1024 * 1024) { alertBox('That file is over 10 MB. Paste the text instead, or upload a smaller file.'); return; }
  try {
    const buf = await f.arrayBuffer();
    const type = f.type || '';
    if (type === 'application/pdf' || /\.pdf$/i.test(f.name)) jdFile = { name: f.name, mimeType: 'application/pdf', data: toBase64(buf) };
    else if (/^image\/(png|jpe?g|webp|heic|heif)$/.test(type)) jdFile = { name: f.name, mimeType: type, data: toBase64(buf) };
    else if (/\.docx$/i.test(f.name)) jdFile = { name: f.name, text: await docxText(buf) };
    else if (/^text\//.test(type) || /\.txt$/i.test(f.name)) jdFile = { name: f.name, text: new TextDecoder().decode(buf) };
    else { alertBox('Upload a PDF, a Word (.docx) file, a text file or a screenshot.'); return; }
    if (jdFile.text !== undefined && jdFile.text.trim().split(/\s+/).length < 15) { jdFile = null; alertBox('That file has almost no text. Paste the job description instead.'); }
  } catch {
    jdFile = null;
    alertBox('That file couldn’t be read. Paste the job description instead.');
  }
  showJdFile();
});
$('resume-ai-jd-file-remove-btn').addEventListener('click', () => { jdFile = null; showJdFile(); $('resume-ai-jd-input').focus(); });

const JD_DRAFT_SYSTEM = `You write first drafts of resumes for software testing (QA) job seekers, aimed at one job description, so that an ATS finds the job's keywords.
Use the job's own words for skills and tools. Write in clear English.
The person will put in their own details, so every personal fact is a placeholder in square brackets, e.g. [Company name], [Start date], [number], [College name].
Never invent real companies, colleges, dates, numbers or certificates the person may not have.`;
const jdSchema2 = () => S.object({ properties: { title: str(), resume: resumeSchema(), fill: S.array({ items: str() }) } });
let jdDraft = null;
$('resume-ai-jd-btn').addEventListener('click', async () => {
  const pasted = $('resume-ai-jd-input').value.trim();
  const jdText = [pasted, jdFile?.text || ''].filter(Boolean).join('\n\n');
  const inline = jdFile?.data ? [{ mimeType: jdFile.mimeType, data: jdFile.data }] : [];
  if (!inline.length && jdText.split(/\s+/).filter(Boolean).length < 15) {
    alertBox('Paste the job description (the whole post works best), or upload it.');
    $('resume-ai-jd-input').focus();
    return;
  }
  const level = $('resume-ai-jd-level-select').value;
  alertBox('');
  $('resume-ai-jd-result').hidden = true;
  busy(true);
  $('resume-ai-jd-btn').disabled = true;
  try {
    jdDraft = await askJSON('resume-jd', `Make a first-draft resume for a ${level === 'fresher' ? 'fresher (no job experience yet; course, internship or training projects)' : 'tester with some years of experience'} applying for this job.
${jdText ? `JOB DESCRIPTION:\n"""\n${jdText.slice(0, 12000)}\n"""` : 'The job description is in the attached file.'}

Return:
- title: the job title from the post
- resume:
  - personal: name "Your Name", email "you@example.com", phone "+91 00000 00000", location "Your city", linkedin and github "", title = the job title
  - summary: 2 to 4 lines (35 to 80 words) aimed at this job, with the job's main skills; use placeholders like [X years] or [your degree] for personal facts
  - skills: 3 to 6 groups (e.g. Testing, Automation, API and database, Tools, Process) holding the skills and tools the job asks for, in its words
  - ${level === 'fresher' ? 'experience: one internship with role "QA Intern", company "[Company name]", start "[Start]", end "[End]" and 2 points, or [] if the job is for freshers with no internship' : 'experience: 2 jobs with titles that fit the job (e.g. QA Engineer), company "[Company name]", start "[Start]", end "[End]" (current true for the first), 3 to 4 points each that match the job\'s duties, with [number] where a result goes'}
  - projects: ${level === 'fresher' ? '2' : '1'} testing project(s) using the job's tools, name and context generic (e.g. "E-commerce Website Testing", "[Course or training] project"), 2 to 3 points each with [number] where a result goes
  - education: one entry with degree "[Your degree, branch]", school "[College name]", year "[Year]", score ""
  - certifications: only ones the job names (e.g. ISTQB), else []
  - achievements "" and languages ""
  Points start with an action verb, one per line, no bullet symbols.
- fill: 3 to 5 short reminders of what the person must change before sending it (replace the sample name, email and phone; every [ … ]; remove any skill they haven't used)`,
      jdSchema2(), { system: JD_DRAFT_SYSTEM, temperature: 0.5, files: inline });
  } catch (e) {
    busy(false);
    $('resume-ai-jd-btn').disabled = false;
    alertBox(e.message);
    return;
  }
  busy(false);
  $('resume-ai-jd-btn').disabled = false;
  preview($('resume-ai-jd-preview'), jdDraft.resume || {});
  $('resume-ai-jd-fill').replaceChildren(...[...(jdDraft.fill || []), 'Keep only the skills you really know: interviewers ask about every one.'].filter(Boolean).map(x => node('li', x)));
  $('resume-ai-jd-result').hidden = false;
  $('resume-ai-jd-result-title').focus();
  $('resume-ai-jd-result-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
  jdDraft.jdText = jdText;
});
$('resume-ai-jd-use-btn').addEventListener('click', () => {
  if (!jdDraft?.resume || !rb.apply(jdDraft.resume)) { alertBox('Open a resume first, then try again.'); return; }
  // Keep the job post in the job-match box, so the match check uses it too
  const box = document.getElementById('resume-jd-input');
  if (box && jdDraft.jdText) { box.value = jdDraft.jdText.slice(0, 8000); box.dispatchEvent(new Event('input', { bubbles: true })); }
  dlg.close();
  rb.setStatus('Draft filled from the job post. Replace the sample name, email and phone and every [ … ] with your real details, and remove any skill you haven’t used.');
});
// Start the level from the template that's open
$('resume-ai-btn').addEventListener('click', () => {
  const t = (window.RESUME_TEMPLATES || []).find(x => x.id === rb?.current()?.template);
  if (t) $('resume-ai-jd-level-select').value = t.level === 'experienced' ? 'experienced' : 'fresher';
});
