/* ============================================================
   Ask AI on lesson pages.
   - "Ask AI" stays in the corner; with words selected in the lesson it
     becomes "Ask AI about this" and asks about just those words.
   - "Explain" on each code example explains that code straight away.
   - Answers come in the language chosen, or the one the learner asks in
     (English, Telugu, Hindi, Tamil); technical words stay in English.
   - Follow-up questions keep the conversation; Listen reads an answer aloud.
   The panel sits beside the lesson (not modal), so the lesson stays readable.
   ============================================================ */
import { askText } from './ai.js';

const $ = id => document.getElementById(id);
const panel = $('ask-ai-panel');
const fab = $('ask-ai-fab');
const input = $('ask-ai-input');
const thread = $('ask-ai-thread');
const langSel = $('ask-ai-answer-lang-select');
const content = $('lesson-content');
const KEY = `askai-v1:${location.pathname}`;
const VOICE = { English: 'en-IN', Telugu: 'te-IN', Hindi: 'hi-IN', Tamil: 'ta-IN' };

let turns = [];          // { role: 'user' | 'model', text, shown }
let context = null;      // { label, text }
try { turns = JSON.parse(sessionStorage.getItem(KEY) || '[]') || []; } catch { turns = []; }
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(turns.slice(-16))); } catch { /* fine */ } };

window.qaVoice?.attach({ button: $('ask-ai-mic-btn'), target: input, lang: $('ask-ai-lang-select'), status: $('ask-ai-mic-status') });
// Speak in the language the answer is wanted in
langSel.addEventListener('change', () => {
  const v = VOICE[langSel.value];
  if (v) $('ask-ai-lang-select').value = v;
});

/* ---------- The lesson, for the AI ---------- */
const lesson = () => {
  const course = document.querySelector('.lesson .side summary span')?.textContent.trim() || '';
  const title = $('lesson-title')?.textContent.trim() || document.title;
  let text = (content?.innerText || '').replace(/\n{3,}/g, '\n\n').trim();
  if (text.length > 7000) text = `${text.slice(0, 7000)}\n[… the lesson goes on]`;
  return { course, title, text };
};
const SYSTEM = () => {
  const l = lesson();
  return `You are a patient tutor on QA Portfolio, a site where people learn software testing and test automation.
The learner is reading the lesson "${l.title}"${l.course ? ` in the course "${l.course}"` : ''}. Its text:
"""
${l.text}
"""
How to answer:
- Simple words, short paragraphs, a small example. Unless asked for more, at most about 220 words.
- Keep technical words in English (test case, bug, locator, variable, Selenium, SQL), even in Telugu, Hindi or Tamil.
- Code goes in \`\`\` blocks; keep code in English, explain it after the block.
- Use **bold** for key words and "- " lists where they help. No headings, no tables.
- If the question has nothing to do with testing, programming or jobs in IT, say in one line that you can help with this course.
- Never make up facts about tools; if unsure, say so.`;
};
const langNote = () => {
  const v = langSel.value;
  if (v === 'auto') return 'Answer in the language I asked in. If I typed Telugu, Hindi or Tamil in English letters, answer in that language in its own script.';
  return v === 'English' ? 'Answer in English.' : `Answer in ${v}, in ${v} script.`;
};

/* ---------- Showing answers (a little Markdown, built safely) ---------- */
const inline = (parent, text) => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  for (const p of parts) {
    if (!p) continue;
    if (/^\*\*[^*]+\*\*$/.test(p)) parent.append(Object.assign(document.createElement('strong'), { textContent: p.slice(2, -2) }));
    else if (/^`[^`]+`$/.test(p)) parent.append(Object.assign(document.createElement('code'), { textContent: p.slice(1, -1) }));
    else parent.append(p);
  }
};
const render = text => {
  const frag = document.createDocumentFragment();
  const lines = text.replace(/\r/g, '').split('\n');
  let list = null, para = null;
  const close = () => { list = null; para = null; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      close();
      const code = [];
      for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) code.push(lines[i]);
      const pre = document.createElement('pre');
      pre.append(Object.assign(document.createElement('code'), { textContent: code.join('\n') }));
      frag.append(pre);
      continue;
    }
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/), num = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || num) {
      const tag = bullet ? 'UL' : 'OL';
      if (!list || list.tagName !== tag) { list = document.createElement(tag); frag.append(list); para = null; }
      const li = document.createElement('li');
      inline(li, (bullet || num)[1].replace(/^#+\s*/, ''));
      list.append(li);
      continue;
    }
    if (!line.trim()) { close(); continue; }
    list = null;
    const clean = line.replace(/^#+\s*/, '');
    if (para) { para.append(document.createElement('br')); inline(para, clean); }
    else { para = document.createElement('p'); inline(para, clean); frag.append(para); }
  }
  return frag;
};
const scriptLang = t => (/[\u0C00-\u0C7F]/.test(t) ? 'te-IN' : /[\u0B80-\u0BFF]/.test(t) ? 'ta-IN' : /[\u0900-\u097F]/.test(t) ? 'hi-IN' : 'en-IN');
const speech = window.speechSynthesis;
let speaking = null;
const stopSpeaking = () => {
  speech?.cancel();
  if (speaking) { speaking.textContent = 'Listen'; speaking.setAttribute('aria-pressed', 'false'); speaking = null; }
};
const bubble = (t, n) => {
  const div = document.createElement('div');
  div.className = `askmsg ${t.role === 'user' ? 'me' : 'ai'}`;
  div.dataset.testid = t.role === 'user' ? 'ask-ai-question' : 'ask-ai-answer';
  if (t.role === 'user') {
    if (t.about) div.append(Object.assign(document.createElement('span'), { className: 'askabout', textContent: `About: ${t.about}` }));
    div.append(Object.assign(document.createElement('p'), { textContent: t.shown || t.text }));
  } else {
    div.append(render(t.text));
    if (speech) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'asklisten';
      b.textContent = 'Listen';
      b.dataset.testid = 'ask-ai-listen-btn';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', `Listen to answer ${n}`);
      b.addEventListener('click', () => {
        if (speaking === b) { stopSpeaking(); return; }
        stopSpeaking();
        const say = t.text.replace(/```[\s\S]*?```/g, ' ').replace(/[*`#]/g, '');
        const u = new SpeechSynthesisUtterance(say);
        u.lang = scriptLang(say);
        u.voice = speech.getVoices().find(v => v.lang?.replace('_', '-') === u.lang) || null;
        u.rate = 0.95;
        u.onend = u.onerror = () => { if (speaking === b) stopSpeaking(); };
        speech.speak(u);
        speaking = b;
        b.textContent = 'Stop';
        b.setAttribute('aria-pressed', 'true');
      });
      div.append(b);
    }
  }
  return div;
};
const showThread = () => {
  thread.querySelectorAll('.askmsg').forEach(n => n.remove());
  let n = 0;
  turns.forEach(t => thread.append(bubble(t, t.role === 'model' ? ++n : n)));
  $('ask-ai-hello').hidden = turns.length > 0;
  $('ask-ai-new-btn').hidden = turns.length === 0;
  thread.scrollTop = thread.scrollHeight;
};

/* ---------- What the question is about ---------- */
const setContext = c => {
  context = c;
  $('ask-ai-context').hidden = !c;
  $('ask-ai-context-text').textContent = c ? c.label : '';
};
$('ask-ai-context-remove-btn').addEventListener('click', () => { setContext(null); input.focus(); });
const cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/* ---------- Asking ---------- */
const alertBox = msg => { $('ask-ai-alert').textContent = msg; $('ask-ai-alert').hidden = !msg; };
let busy = false;
const ask = async (question, shown) => {
  if (busy) return;
  question = question.trim();
  if (!question) { alertBox('Type or say your question first.'); input.focus(); return; }
  alertBox('');
  const about = context ? context.label : '';
  const text = `${context ? `My question is about this part of the lesson:\n"""\n${context.text}\n"""\n\n` : ''}${question}\n\n(${langNote()})`;
  turns.push({ role: 'user', text, shown: shown || question, about });
  setContext(null);
  input.value = '';
  showThread();
  busy = true;
  $('ask-ai-busy').hidden = false;
  $('ask-ai-send-btn').disabled = true;
  try {
    // The last few turns are enough to follow the conversation, and keep each call small
    let recent = turns.slice(-9);
    if (recent[0].role !== 'user') recent = recent.slice(1);
    const answer = await askText('ask', recent.map(t => ({ role: t.role, text: t.text })), { system: SYSTEM() });
    turns.push({ role: 'model', text: answer });
    keep();
  } catch (e) {
    turns.pop();
    input.value = question;
    alertBox(e.message);
  }
  busy = false;
  $('ask-ai-busy').hidden = true;
  $('ask-ai-send-btn').disabled = false;
  showThread();
  if (!$('ask-ai-alert').hidden) input.focus();
};
$('ask-ai-form').addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); } });
document.querySelectorAll('.askchip').forEach(c => c.addEventListener('click', () => ask(c.dataset.ask, c.textContent)));
$('ask-ai-new-btn').addEventListener('click', () => {
  stopSpeaking();
  turns = [];
  keep();
  alertBox('');
  showThread();
  input.focus();
});

/* ---------- Open and close ---------- */
const open = () => {
  if (!panel.open) panel.show();
  document.body.dataset.ask = 'open';
  fab.setAttribute('aria-expanded', 'true');
  showThread();
};
const close = () => {
  stopSpeaking();
  panel.close();
  document.body.dataset.ask = '';
  fab.setAttribute('aria-expanded', 'false');
  fab.focus();
};
$('ask-ai-close-btn').addEventListener('click', close);
panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });

// Words selected in the lesson
let picked = '';
document.addEventListener('selectionchange', () => {
  const sel = getSelection();
  const text = sel && !sel.isCollapsed && content?.contains(sel.anchorNode) ? sel.toString().trim() : '';
  if (panel.contains(sel?.anchorNode)) return;
  picked = text.length >= 3 ? text.slice(0, 2000) : '';
  $('ask-ai-fab-text').textContent = picked ? 'Ask AI about this' : 'Ask AI';
  fab.dataset.selection = picked ? 'yes' : 'no';
});
fab.addEventListener('click', () => {
  if (picked) setContext({ label: `“${cut(picked.replace(/\s+/g, ' '), 70)}”`, text: picked });
  open();
  input.focus();
});

// Explain on every code example
document.querySelectorAll('.prose .hl').forEach((box, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'explain-code';
  b.dataset.testid = 'code-explain-btn';
  b.dataset.needsLogin = '';
  b.textContent = 'Explain';
  b.setAttribute('aria-label', `Explain code example ${i + 1} with AI`);
  b.addEventListener('click', () => {
    setContext({ label: `code example ${i + 1}`, text: box.querySelector('pre')?.innerText || '' });
    open();
    ask('Explain this code line by line in simple words: what each part does and why.', `Explain code example ${i + 1}`);
  });
  box.append(b);
});
if (turns.length) $('ask-ai-new-btn').hidden = false;
