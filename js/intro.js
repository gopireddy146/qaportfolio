/* ============================================================
   "Tell me about yourself"
   - Fresher / Experienced shows the order to say things in, and a sample.
   - The AI turns the person's details (typed or spoken) into two answers,
     short and detailed. They pick one; it lands in a box they can edit,
     copy or hear read aloud. The answer stays in this browser.
   ============================================================ */
import { askJSON, Schema as S } from './ai.js';

const $ = id => document.getElementById(id);
const who = window.portfolioAuth?.account()?.uid || 'guest';
const KEY = `intro-v1:${who}`;
const level = () => document.querySelector('input[name="intro-level"]:checked')?.value || 'fresher';

/* ---------- Level picker ---------- */
const showLevel = () => {
  const l = level();
  $('intro-fresher-panel').hidden = l !== 'fresher';
  $('intro-experienced-panel').hidden = l !== 'experienced';
};
document.querySelectorAll('input[name="intro-level"]').forEach(r => r.addEventListener('change', showLevel));
showLevel();

/* ---------- Voice ---------- */
const detailsIn = $('intro-details-input');
window.qaVoice?.attach({ button: $('intro-mic-btn'), target: detailsIn, lang: $('intro-lang-select'), status: $('intro-mic-status') });

const alertBox = msg => { $('intro-alert').textContent = msg; $('intro-alert').hidden = !msg; };
const busy = on => { $('intro-busy').hidden = !on; $('intro-make-btn').disabled = on; };

/* ---------- The AI ---------- */
const ORDER = {
  fresher: 'greeting and name (and city); education (degree, branch, college, year, marks if given); training or course and the skills and tools learned; projects with what they did and any numbers; two strengths, each with proof; why this job, then a short closing line',
  experienced: 'name, role and years of experience; current company and product or domain; daily work, testing types, process and tools; achievements with numbers; skills they are learning now and their degree in one line; why this role, then a short closing line',
};
const SYSTEM = `You help job seekers in software testing answer the interview question "Tell me about yourself".
The person's details may be in English, Telugu or Hindi, or mixed, and may come from speech: always write in natural spoken English,
first person, the way a confident candidate in India would say it. Short sentences, no fancy words, no headings or bullet points.
Use only facts the person gave. Never invent names, companies, colleges, years, marks, numbers, tools or projects.
If a part of the order has no facts, leave that part out rather than making it up.`;
const schema = S.object({ properties: {
  options: S.array({ items: S.object({ properties: { label: S.string(), seconds: S.integer(), text: S.string() } }) }),
  tips: S.array({ items: S.string() }),
} });
let options = [];

$('intro-form').addEventListener('submit', async e => {
  e.preventDefault();
  const details = detailsIn.value.trim();
  $('intro-details-error').textContent = '';
  detailsIn.removeAttribute('aria-invalid');
  if (details.split(/\s+/).filter(Boolean).length < 8) {
    $('intro-details-error').textContent = 'Tell us a bit more first: at least your name, your education or role, and your skills.';
    detailsIn.setAttribute('aria-invalid', 'true');
    detailsIn.focus();
    return;
  }
  const role = $('intro-role-input').value.trim();
  const l = level();
  alertBox('');
  $('intro-result').hidden = true;
  busy(true);
  let got;
  try {
    got = await askJSON('intro', `The person is ${l === 'fresher' ? 'a fresher (no job experience yet)' : 'experienced'}.
${role ? `The job they are going for: ${role}.` : ''}
Their details:
"""${details}"""

Write two answers that follow this order: ${ORDER[l]}.
Option 1: label "Short", about 45 to 60 seconds when spoken (90 to 130 words).
Option 2: label "Detailed", about 90 seconds when spoken (170 to 230 words).
"seconds" is how long each takes to say. "tips": 1 to 3 short suggestions of true facts they could add to make it stronger.`,
      schema, { system: SYSTEM, temperature: 0.8 });
  } catch (err) {
    busy(false);
    alertBox(err.message);
    return;
  }
  busy(false);
  options = (got.options || []).filter(o => o && o.text?.trim()).slice(0, 2);
  if (options.length < 2) { alertBox('The AI sent back only part of the answer. Try again.'); return; }
  options.forEach((o, i) => {
    const n = i + 1;
    $(`intro-option-${n}-title`).textContent = `Option ${n}: ${o.label || (n === 1 ? 'Short' : 'Detailed')}`;
    const words = o.text.trim().split(/\s+/).length;
    $(`intro-option-${n}-time`).textContent = `About ${Math.max(15, Math.round((o.seconds || words / 2.3) / 5) * 5)} seconds · ${words} words`;
    $(`intro-option-${n}-text`).textContent = o.text.trim();
    $(`intro-option-${n}-card`).dataset.picked = 'false';
  });
  const tips = $('intro-ai-tips');
  tips.replaceChildren(...(got.tips || []).filter(Boolean).map(t => Object.assign(document.createElement('li'), { textContent: t })));
  tips.hidden = !tips.children.length;
  $('intro-result').hidden = false;
  $('intro-result-title').focus({ preventScroll: true });
  $('intro-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ---------- Pick one, then edit ---------- */
const finalIn = $('intro-final-input');
const count = () => {
  const w = finalIn.value.trim() ? finalIn.value.trim().split(/\s+/).length : 0;
  $('intro-final-count').textContent = w ? `${w} words · about ${Math.max(5, Math.round(w / 2.3 / 5) * 5)} seconds` : '';
};
const keep = () => { try { localStorage.setItem(KEY, finalIn.value); } catch { /* fine */ } };
[1, 2].forEach(n => $(`intro-option-${n}-use-btn`).addEventListener('click', () => {
  [1, 2].forEach(m => { $(`intro-option-${m}-card`).dataset.picked = String(m === n); });
  finalIn.value = options[n - 1].text.trim();
  $('intro-final').hidden = false;
  count();
  keep();
  $('intro-final-status').textContent = `Option ${n} is in the box. Change anything so it sounds like you.`;
  finalIn.focus();
  finalIn.scrollIntoView({ behavior: 'smooth', block: 'center' });
}));
finalIn.addEventListener('input', () => { count(); keep(); });

$('intro-copy-btn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(finalIn.value); $('intro-final-status').textContent = 'Copied.'; }
  catch { finalIn.select(); $('intro-final-status').textContent = 'Press Ctrl+C (or long-press and Copy) to copy it.'; }
});

/* Read it aloud, to hear how long it takes */
const readBtn = $('intro-read-btn');
const speech = window.speechSynthesis;
if (!speech) readBtn.hidden = true;
const stopReading = () => { speech?.cancel(); readBtn.textContent = 'Read it aloud'; readBtn.setAttribute('aria-pressed', 'false'); };
readBtn.addEventListener('click', () => {
  if (readBtn.getAttribute('aria-pressed') === 'true') { stopReading(); return; }
  if (!finalIn.value.trim()) return;
  const u = new SpeechSynthesisUtterance(finalIn.value);
  const voices = speech.getVoices();
  u.voice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang?.startsWith('en')) || null;
  u.lang = u.voice?.lang || 'en-IN';
  u.rate = 0.95;
  u.onend = u.onerror = stopReading;
  speech.cancel();
  speech.speak(u);
  readBtn.textContent = 'Stop reading';
  readBtn.setAttribute('aria-pressed', 'true');
});

/* ---------- The last answer comes back ---------- */
try {
  const saved = localStorage.getItem(KEY);
  if (saved && window.portfolioAuth?.loggedIn()) { finalIn.value = saved; $('intro-final').hidden = false; count(); }
} catch { /* fine */ }
