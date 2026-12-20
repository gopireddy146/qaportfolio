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
const tabs = { ask: $('resume-ai-ask-tab'), text: $('resume-ai-text-tab') };
const panels = { ask: $('resume-ai-ask-panel'), text: $('resume-ai-text-panel') };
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
    selectTab(name === 'ask' ? 'text' : 'ask', true);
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
