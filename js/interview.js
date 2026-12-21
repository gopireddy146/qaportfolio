/* ============================================================
   Mock interview.
   1. The AI writes the questions (each with its topic and the points a
      good answer covers).
   2. One question at a time: type or speak the answer; Skip; Listen.
   3. One more call marks every answer out of 10 and says what was good,
      what was missing and a better answer. Score = marks out of 100.
   4. Every attempt is saved in this browser (per account): the score
      against the last attempt on the same subject, a chart, and a report
      by topic across all attempts (strong, okay, weak).
   ============================================================ */
import { askJSON, Schema as S } from './ai.js';

const $ = id => document.getElementById(id);
const who = window.portfolioAuth?.account()?.uid || 'guest';
const HKEY = `interview-history-v1:${who}`;
const CKEY = `interview-current-v1:${who}`;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const save = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* fine */ } };
let history = load(HKEY, []);
let run = load(CKEY, null);     // { subject, level, lang, focus, questions: [{q, topic, points}], answers: [], at }
let focus = [];

const node = (tag, text, props = {}) => Object.assign(document.createElement(tag), text != null ? { textContent: text } : {}, props);
const show = (id, on) => { $(id).hidden = !on; };
const alertIn = (id, msg) => { $(id).textContent = msg; $(id).hidden = !msg; };
const fmtDate = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const band = s => (s >= 80 ? 'Interview ready' : s >= 60 ? 'Good: a little more practice' : s >= 40 ? 'Getting there' : 'Needs more practice');

window.qaVoice?.attach({ button: $('iv-mic-btn'), target: $('iv-answer-input'), lang: $('iv-lang-select'), status: $('iv-mic-status') });

/* ---------- The AI ---------- */
const SYSTEM = `You are an experienced interviewer for software testing (QA) jobs in India.
Questions are the kind really asked in interviews for the level given: clear, one thing at a time, no trick wording.
When marking, be fair and specific, like a kind senior tester. Answers may be in English, Telugu, Hindi or Tamil,
or mixed, and may come from speech, so ignore small grammar slips and judge the content.`;
const qSchema = S.object({ properties: {
  questions: S.array({ items: S.object({ properties: { q: S.string(), topic: S.string(), points: S.array({ items: S.string() }) } }) }),
} });
const gSchema = S.object({ properties: {
  results: S.array({ items: S.object({ properties: { score: S.integer(), good: S.string(), missing: S.string(), better: S.string() } }) }),
  summary: S.string(), strengths: S.array({ items: S.string() }), improve: S.array({ items: S.string() }),
} });

/* ---------- Start ---------- */
const setFocus = list => {
  focus = list;
  $('iv-focus-note').textContent = list.length ? `This interview will focus on: ${list.join(', ')}.` : '';
  show('iv-focus-note', list.length > 0);
};
$('iv-form').addEventListener('submit', async e => {
  e.preventDefault();
  const subject = $('iv-subject-select').value, level = $('iv-level-select').value;
  const n = Number($('iv-count-select').value), lang = $('iv-feedback-lang-select').value;
  const asked = history.filter(h => h.subject === subject).slice(-3).flatMap(h => h.items.map(i => i.q));
  alertIn('iv-alert', '');
  $('iv-busy').textContent = 'Getting your questions ready…';
  show('iv-busy', true);
  $('iv-start-btn').disabled = true;
  let got;
  try {
    got = await askJSON('interview-questions', `Interview on: ${subject}
Candidate level: ${level}
Number of questions: exactly ${n}
${focus.length ? `Focus on these topics, where the candidate was weak before: ${focus.join('; ')}.` : 'Cover a good spread of topics, from basic to harder.'}
${asked.length ? `Do not repeat these questions from earlier attempts:\n- ${asked.join('\n- ')}` : ''}

For each question give:
- q: the question, as the interviewer would say it
- topic: its topic in 1 to 3 words (e.g. "Locators", "Bug life cycle", "Joins"), so results can be grouped by topic
- points: 3 to 5 short points that a good answer covers`, qSchema, { system: SYSTEM, temperature: 0.9 });
  } catch (err) {
    show('iv-busy', false);
    $('iv-start-btn').disabled = false;
    alertIn('iv-alert', err.message);
    return;
  }
  show('iv-busy', false);
  $('iv-start-btn').disabled = false;
  const questions = (got.questions || []).filter(q => q && q.q).slice(0, n);
  if (!questions.length) { alertIn('iv-alert', 'The AI sent back no questions. Try again.'); return; }
  run = { subject, level, lang, focus: [...focus], questions, answers: questions.map(() => ''), step: 0, at: Date.now() };
  save(CKEY, run);
  setFocus([]);
  startRun();
});

/* ---------- One question at a time ---------- */
const answerIn = $('iv-answer-input');
const showQuestion = () => {
  const i = run.step, q = run.questions[i], last = i === run.questions.length - 1;
  $('iv-progress').textContent = `Question ${i + 1} of ${run.questions.length} · ${run.subject}`;
  $('iv-q-topic').textContent = q.topic || '';
  $('iv-bar').style.width = `${(i / run.questions.length) * 100}%`;
  $('iv-question').textContent = q.q;
  answerIn.value = run.answers[i] || '';
  $('iv-next-btn').textContent = last ? 'Finish and get my score' : 'Next question';
  alertIn('iv-run-alert', '');
  stopSpeaking();
  $('iv-question').focus();
};
const startRun = () => {
  show('iv-setup', false); show('iv-report', false); show('iv-history', false); show('iv-run', true);
  $('iv-quit-btn').dataset.confirm = '';
  $('iv-quit-btn').textContent = 'Stop interview';
  showQuestion();
  $('iv-run').scrollIntoView({ block: 'start' });
};
answerIn.addEventListener('input', () => { run.answers[run.step] = answerIn.value; save(CKEY, run); });
const step = skip => {
  if (skip) answerIn.value = '';
  run.answers[run.step] = answerIn.value.trim();
  if (!skip && !run.answers[run.step]) { alertIn('iv-run-alert', 'Type or say your answer, or press Skip.'); answerIn.focus(); return; }
  save(CKEY, run);
  if (run.step < run.questions.length - 1) { run.step++; save(CKEY, run); showQuestion(); return; }
  finish();
};
$('iv-next-btn').addEventListener('click', () => step(false));
$('iv-skip-btn').addEventListener('click', () => step(true));
$('iv-quit-btn').addEventListener('click', () => {
  const b = $('iv-quit-btn');
  if (b.dataset.confirm !== 'yes') { b.dataset.confirm = 'yes'; b.textContent = 'Press again to stop (answers are lost)'; return; }
  run = null;
  save(CKEY, null);
  stopSpeaking();
  backToStart();
});

/* Listen: the question read aloud, as an interviewer would ask it */
const speech = window.speechSynthesis;
if (!speech) $('iv-listen-btn').hidden = true;
const stopSpeaking = () => { speech?.cancel(); $('iv-listen-btn').setAttribute('aria-pressed', 'false'); $('iv-listen-btn').textContent = 'Listen to the question'; };
$('iv-listen-btn').addEventListener('click', () => {
  if ($('iv-listen-btn').getAttribute('aria-pressed') === 'true') { stopSpeaking(); return; }
  const u = new SpeechSynthesisUtterance($('iv-question').textContent);
  u.lang = 'en-IN';
  u.voice = speech.getVoices().find(v => v.lang?.replace('_', '-') === 'en-IN') || null;
  u.rate = 0.95;
  u.onend = u.onerror = stopSpeaking;
  speech.cancel();
  speech.speak(u);
  $('iv-listen-btn').setAttribute('aria-pressed', 'true');
  $('iv-listen-btn').textContent = 'Stop';
});

/* ---------- Marks ---------- */
const finish = async () => {
  show('iv-run-busy', true);
  for (const id of ['iv-next-btn', 'iv-skip-btn', 'iv-quit-btn']) $(id).disabled = true;
  let got;
  try {
    const qa = run.questions.map((q, i) => `Question ${i + 1} (topic: ${q.topic}): ${q.q}
A good answer covers: ${(q.points || []).join('; ')}
Candidate's answer: ${run.answers[i] ? `"""${run.answers[i]}"""` : '(skipped, no answer)'}`).join('\n\n');
    got = await askJSON('interview-grade', `Interview on: ${run.subject}. Candidate level: ${run.level}.

${qa}

Mark every answer, in the same order, ${run.questions.length} results in all:
- score: 0 to 10 for this level (a skipped or empty answer is 0; a fully correct, clear answer with an example is 9 or 10)
- good: what was good, in one or two sentences ("" if nothing)
- missing: what was missing or wrong, in one or two sentences
- better: a model answer the candidate could say in the interview, 2 to 5 sentences, in English
Then:
- summary: two or three sentences on how the interview went overall
- strengths: 1 to 3 things they did well
- improve: 2 to 4 concrete next steps (what to study or practise)
Write good, missing, summary, strengths and improve in ${run.lang}${run.lang === 'English' ? '' : `, in ${run.lang} script, keeping technical words in English`}.`,
      gSchema, { system: SYSTEM, temperature: 0.3 });
  } catch (err) {
    show('iv-run-busy', false);
    for (const id of ['iv-next-btn', 'iv-skip-btn', 'iv-quit-btn']) $(id).disabled = false;
    alertIn('iv-run-alert', `${err.message} Your answers are kept: press Finish again.`);
    return;
  }
  show('iv-run-busy', false);
  for (const id of ['iv-next-btn', 'iv-skip-btn', 'iv-quit-btn']) $(id).disabled = false;
  const res = got.results || [];
  const items = run.questions.map((q, i) => {
    const r = res[i] || {};
    const score = run.answers[i] ? Math.max(0, Math.min(10, Math.round(Number(r.score) || 0))) : 0;
    return { q: q.q, topic: q.topic || 'General', points: q.points || [], answer: run.answers[i], score, good: r.good || '', missing: r.missing || '', better: r.better || '' };
  });
  const attempt = {
    id: Date.now().toString(36), at: Date.now(), subject: run.subject, level: run.level, lang: run.lang, focus: run.focus || [],
    score: Math.round(items.reduce((a, x) => a + x.score, 0) / (items.length * 10) * 100),
    items, summary: got.summary || '', strengths: got.strengths || [], improve: got.improve || [],
  };
  history.push(attempt);
  if (history.length > 60) history = history.slice(-60);
  save(HKEY, history);
  run = null;
  save(CKEY, null);
  showReport(attempt);
};

/* ---------- Report ---------- */
const topicSplit = items => {
  const by = new Map();
  items.forEach(x => { const t = by.get(x.topic) || []; t.push(x.score); by.set(x.topic, t); });
  const avg = [...by].map(([topic, s]) => ({ topic, n: s.length, avg: s.reduce((a, b) => a + b, 0) / s.length }));
  return { strong: avg.filter(t => t.avg >= 7), weak: avg.filter(t => t.avg < 5), all: avg };
};
let shown = null;
const showReport = a => {
  shown = a;
  show('iv-setup', false); show('iv-run', false); show('iv-report', true);
  $('iv-report-kicker').textContent = `${a.subject} · ${a.level} · ${fmtDate(a.at)}`;
  $('iv-score').textContent = a.score;
  $('iv-verdict').textContent = band(a.score);
  const before = history.filter(h => h.subject === a.subject && h.at < a.at).pop();
  const nth = history.filter(h => h.subject === a.subject && h.at <= a.at).length;
  $('iv-compare').textContent = !before
    ? `Your first ${a.subject} interview. Do another to see how you improve.`
    : a.score > before.score ? `Better than last time: up ${a.score - before.score} from ${before.score} in your last ${a.subject} interview (attempt ${nth}).`
    : a.score < before.score ? `Down ${before.score - a.score} from ${before.score} last time (attempt ${nth}). Check the answers below and try again.`
    : `The same as last time (${before.score}, attempt ${nth}).`;
  $('iv-summary').textContent = a.summary;
  const split = topicSplit(a.items);
  const tags = (id, list, empty) => $(id).replaceChildren(...(list.length ? list.map(t => node('li', `${t.topic} · ${Math.round(t.avg * 10) / 10}/10`)) : [node('li', empty, { className: 'none' })]));
  tags('iv-strong-list', split.strong, 'None yet: aim for 7 out of 10 or more.');
  tags('iv-weak-list', split.weak, 'Nothing below 5 out of 10. Well done.');
  $('iv-improve-list').replaceChildren(...a.improve.filter(Boolean).map(x => node('li', x)));
  $('iv-answers-list').replaceChildren(...a.items.map((x, i) => {
    const d = node('details', null, { id: `iv-answer-${i + 1}` });
    d.dataset.testid = `iv-answer-${i + 1}`;
    const sum = node('summary');
    sum.append(node('span', `${i + 1}. ${x.q}`), node('b', `${x.score}/10`, { className: `ivmark ${x.score >= 7 ? 'hi' : x.score < 5 ? 'lo' : ''}` }));
    d.append(sum);
    const row = (label, text, cls) => { if (!text) return; const p = node('p', null, { className: cls || '' }); p.append(node('b', `${label}: `), text); d.append(p); };
    row('Topic', x.topic);
    row('Your answer', x.answer || '(skipped)', 'yours');
    row('Good', x.good);
    row('Missing', x.missing);
    row('A better answer', x.better, 'better');
    if (x.points?.length) row('A good answer covers', x.points.join(' · '));
    return d;
  }));
  $('iv-weak-btn').hidden = !split.weak.length;
  showHistory();
  show('iv-history', true);
  $('iv-report-title').focus({ preventScroll: true });
  $('iv-report').scrollIntoView({ block: 'start' });
};
$('iv-again-btn').addEventListener('click', () => {
  $('iv-subject-select').value = shown.subject;
  $('iv-level-select').value = shown.level;
  setFocus([]);
  backToStart(true);
});
$('iv-weak-btn').addEventListener('click', () => {
  $('iv-subject-select').value = shown.subject;
  $('iv-level-select').value = shown.level;
  setFocus(topicSplit(shown.items).weak.map(t => t.topic));
  backToStart(true);
});
const backToStart = (focusStart = false) => {
  show('iv-run', false); show('iv-report', false); show('iv-setup', true); show('iv-history', true);
  $('iv-resume-btn').hidden = !run;
  showHistory();
  $('iv-setup').scrollIntoView({ block: 'start' });
  if (focusStart) $('iv-start-btn').focus();
};
$('iv-resume-btn').addEventListener('click', () => { if (run) startRun(); });

/* ---------- Progress ---------- */
const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const showHistory = () => {
  show('iv-history-empty', !history.length);
  show('iv-history-body', history.length > 0);
  if (!history.length) return;
  // Trend: first vs latest, per subject they've done more than once
  const subjects = [...new Set(history.map(h => h.subject))];
  const lines = subjects.map(s => { const l = history.filter(h => h.subject === s); return l.length > 1 ? `${s}: ${l[0].score} → ${l[l.length - 1].score} over ${l.length} interviews` : null; }).filter(Boolean);
  $('iv-trend').textContent = lines.length ? lines.join(' · ') : `${history.length} interview${history.length === 1 ? '' : 's'} so far.`;
  // Chart: the last 12 scores
  const last = history.slice(-12), W = 640, H = 220, pad = 28, bw = (W - pad * 2) / last.length;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-labelledby': 'iv-chart-title' });
  svg.append(Object.assign(svgEl('title', { id: 'iv-chart-title' }), { textContent: `Scores of your last ${last.length} interviews: ${last.map(h => h.score).join(', ')} out of 100` }));
  [0, 50, 100].forEach(v => {
    const y = H - pad - (v / 100) * (H - pad * 2);
    svg.append(svgEl('line', { x1: pad, x2: W - pad, y1: y, y2: y, class: 'grid' }));
    svg.append(Object.assign(svgEl('text', { x: pad - 6, y: y + 4, 'text-anchor': 'end', class: 'ax' }), { textContent: v }));
  });
  last.forEach((h, i) => {
    const bh = Math.max(2, (h.score / 100) * (H - pad * 2)), x = pad + i * bw + bw * 0.18, y = H - pad - bh;
    svg.append(svgEl('rect', { x, y, width: bw * 0.64, height: bh, rx: 4, class: h.score >= 60 ? 'ok' : 'low' }));
    svg.append(Object.assign(svgEl('text', { x: x + bw * 0.32, y: y - 6, 'text-anchor': 'middle', class: 'val' }), { textContent: h.score }));
  });
  $('iv-chart').replaceChildren(svg);
  // Table: newest first
  const tb = $('iv-history-table').tBodies[0];
  tb.replaceChildren(...history.map((h, i) => {
    const prev = history.slice(0, i).filter(x => x.subject === h.subject).pop();
    const tr = node('tr');
    tr.dataset.testid = 'iv-history-row';
    const change = prev ? (h.score - prev.score > 0 ? `+${h.score - prev.score}` : `${h.score - prev.score}`) : 'First';
    const open = node('button', 'Open', { type: 'button', className: 'btn line small' });
    open.dataset.testid = 'iv-history-open-btn';
    open.setAttribute('aria-label', `Open the report of your ${h.subject} interview on ${fmtDate(h.at)}`);
    open.addEventListener('click', () => showReport(h));
    const td = node('td'); td.append(open);
    tr.append(node('td', fmtDate(h.at)), node('td', h.subject), node('td', h.level), node('td', `${h.score}/100`), node('td', change, { className: change.startsWith('+') ? 'up' : change.startsWith('-') ? 'down' : '' }), td);
    return tr;
  }).reverse());
  // By topic across everything
  const all = topicSplit(history.flatMap(h => h.items)).all.sort((a, b) => a.avg - b.avg);
  $('iv-topics-table').tBodies[0].replaceChildren(...all.map(t => {
    const tr = node('tr');
    tr.dataset.testid = 'iv-topic-row';
    const state = t.avg >= 7 ? 'Strong' : t.avg >= 5 ? 'Okay' : 'Weak: practise this';
    tr.append(node('td', t.topic), node('td', String(t.n)), node('td', `${Math.round(t.avg * 10) / 10}/10`), node('td', state, { className: t.avg >= 7 ? 'up' : t.avg < 5 ? 'down' : '' }));
    return tr;
  }));
};
$('iv-clear-btn').addEventListener('click', () => {
  const b = $('iv-clear-btn');
  if (b.dataset.confirm !== 'yes') { b.dataset.confirm = 'yes'; b.textContent = 'Press again to delete every interview'; return; }
  history = [];
  save(HKEY, history);
  b.dataset.confirm = '';
  b.textContent = 'Delete my interview history';
  showHistory();
});

/* ---------- Start ---------- */
$('iv-resume-btn').hidden = !run;
showHistory();
