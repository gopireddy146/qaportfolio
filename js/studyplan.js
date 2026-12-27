/* ============================================================
   Study plan: say or type what you want to learn; the AI makes a
   day-by-day plan in this shape (the one the site's own plan uses):
     every day   revise (yesterday + an older day) · learn · task · Done tick
     last day of each week   review only
     phases      each ends with "You're done when …"
   First the AI plans the phases, then it writes the days phase by phase,
   so a long plan never comes back cut short. Revision and review days are
   filled in here, from the days already planned.
   Download as Excel (SheetJS) or PDF (the browser's Save as PDF).
   ============================================================ */
import { askJSON, Schema as S } from './ai.js';

const $ = id => document.getElementById(id);
const who = window.portfolioAuth?.account()?.uid || 'guest';
const KEY = `studyplan-v1:${who}`;
const form = $('plan-form');
const goalIn = $('plan-goal-input');
let plan = null;

window.qaVoice?.attach({ button: $('plan-mic-btn'), target: goalIn, lang: $('plan-lang-select'), status: $('plan-mic-status') });

const alertBox = msg => { $('plan-alert').textContent = msg; $('plan-alert').hidden = !msg; };
const busy = msg => {
  $('plan-busy').textContent = msg || '';
  $('plan-busy').hidden = !msg;
  $('plan-make-btn').disabled = !!msg;
};
const status = msg => { $('plan-status').textContent = msg || ''; };

/* ---------- Minutes in a day ---------- */
const split = mins => {
  const revise = Math.max(5, Math.round(mins / 6 / 5) * 5);
  const task = Math.max(5, Math.round(mins / 3 / 5) * 5);
  return { revise, learn: mins - revise - task, task };
};
const hm = m => (m % 60 === 0 ? `${m / 60} hour${m === 60 ? '' : 's'}` : m > 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);

/* ---------- The AI ---------- */
const SYSTEM = `You plan self-study for people learning software testing, programming and related IT skills.
The request may be in English, Telugu or Hindi, or mixed, and may come from speech: always answer in simple English.
Plans are practical: every day has one small topic, where to learn it, and a hands-on task with a clear result.
Topics build on each other in a sensible order, from the person's level. Never invent course names or links;
for "where", name the kind of free source (official docs, the tool's own tutorial, a practice site such as
demo sites for testing) or "your own notes".`;

const outlineSchema = S.object({ properties: {
  title: S.string(), summary: S.string(),
  format: S.enumString({ enum: ['excel', 'pdf', 'none'] }),
  weeks: S.integer(),
  phases: S.array({ items: S.object({ properties: {
    name: S.string(), weeks: S.integer(), goal: S.string(), topics: S.array({ items: S.string() }),
  } }) }),
} });
const daysSchema = S.object({ properties: {
  days: S.array({ items: S.object({ properties: { topic: S.string(), learn: S.string(), task: S.string() } }) }),
} });

const settings = () => ({
  goal: goalIn.value.trim(),
  mins: Number($('plan-time-select').value),
  weeks: $('plan-weeks-select').value,
  perWeek: Number($('plan-days-select').value),
  level: $('plan-level-select').selectedOptions[0].textContent,
  format: $('plan-format-select').value,
});

const make = async () => {
  const s = settings();
  $('plan-goal-error').textContent = '';
  goalIn.removeAttribute('aria-invalid');
  if (s.goal.split(/\s+/).filter(Boolean).length < 3) {
    $('plan-goal-error').textContent = 'Say or type what you want to learn, in a few words at least.';
    goalIn.setAttribute('aria-invalid', 'true');
    goalIn.focus();
    return;
  }
  alertBox('');
  const t = split(s.mins);
  const learnDays = s.perWeek - 1;
  try {
    busy('Planning the phases…');
    const outline = await askJSON('plan-outline', `What the person wants:
"""${s.goal}"""

Their level: ${s.level}. Time each day: ${hm(s.mins)}. Study days a week: ${s.perWeek} (${learnDays} learning days, then 1 review day).
Length: ${s.weeks === 'auto' ? 'choose a sensible number of weeks between 1 and 24, unless they said how long' : `${s.weeks} weeks`}.

Return:
- title: a short name for the plan, e.g. "Selenium with Java: 12 weeks"
- summary: one or two sentences on what they will be able to do at the end
- format: "excel" if they asked for Excel or a spreadsheet, "pdf" if they asked for PDF, else "none"
- weeks: the total number of weeks (1 to 24)
- phases: 2 to 6 phases in order, whose weeks add up to the total. For each: name; weeks; goal, written as what they can do
  when the phase is finished (it is shown after "You're done when"); topics: the topics in learning order, about ${learnDays} per week.`,
    outlineSchema, { system: SYSTEM, temperature: 0.6 });

    let phases = (outline.phases || []).filter(p => p && p.name && p.weeks > 0);
    if (!phases.length) throw new Error('The AI sent back an empty plan. Try again, or say a little more about what you want to learn.');
    const wanted = s.weeks === 'auto' ? Math.min(24, Math.max(1, outline.weeks || phases.reduce((a, p) => a + p.weeks, 0))) : Number(s.weeks);
    phases = fitWeeks(phases, wanted);

    const learning = [];
    for (const [i, p] of phases.entries()) {
      busy(`Writing the days for phase ${i + 1} of ${phases.length}: ${p.name}…`);
      const count = p.weeks * learnDays;
      const before = learning.slice(-3).map(d => d.topic).join('; ');
      const got = await askJSON('plan-days', `The person's request: """${s.goal}"""
Their level: ${s.level}.
Phase ${i + 1} of ${phases.length}: ${p.name}. Goal: ${p.goal}
Topics to cover: ${(p.topics || []).join('; ') || 'choose them'}.
${before ? `The days just before this phase covered: ${before}.` : 'This is the very first phase.'}

Write exactly ${count} learning days for this phase, in order. For each day:
- topic: the day's topic in 2 to 6 words
- learn: what to study for ${t.learn} minutes, and where (one line)
- task: one hands-on task for ${t.task} minutes with a clear result, e.g. "Write 5 test cases for the login page" (one line)`,
        daysSchema, { system: SYSTEM, temperature: 0.6 });
      const days = (got.days || []).filter(d => d && (d.topic || d.learn)).slice(0, count);
      while (days.length < count) days.push({ topic: 'Practice and catch up', learn: 'Go back over any topic from this phase that still feels hard.', task: 'Redo one task from this phase without looking at your notes.' });
      days.forEach(d => learning.push({ ...d, phase: i }));
    }
    plan = build({ outline, phases, learning, s, t });
    save();
  } catch (e) {
    busy('');
    alertBox(e.message || 'Something went wrong. Try again.');
    return;
  }
  busy('');
  show(true);
};

/* Make the phases add up to the number of weeks asked for */
const fitWeeks = (phases, total) => {
  const sum = phases.reduce((a, p) => a + p.weeks, 0);
  if (sum === total) return phases;
  if (phases.length > total) phases = phases.slice(0, total);
  const scaled = phases.map(p => ({ ...p, weeks: Math.max(1, Math.round(p.weeks * total / Math.max(1, sum))) }));
  let diff = total - scaled.reduce((a, p) => a + p.weeks, 0);
  for (let i = scaled.length - 1; diff !== 0; i = (i - 1 + scaled.length) % scaled.length) {
    if (diff > 0) { scaled[i].weeks++; diff--; } else if (scaled[i].weeks > 1) { scaled[i].weeks--; diff++; }
  }
  return scaled;
};

/* Lay the learning days out week by week, with revision and a review day */
const build = ({ outline, phases, learning, s, t }) => {
  const days = [];
  let week = 0, li = 0;
  phases.forEach((p, pi) => {
    for (let w = 0; w < p.weeks; w++) {
      week++;
      const first = days.length + 1;
      for (let d = 0; d < s.perWeek - 1; d++) {
        const L = learning[li];
        const older = li >= 20 && li % 2 === 0 ? learning[li - 20] : li >= 5 ? learning[li - 5] : li >= 2 ? learning[li - 2] : null;
        const revise = li === 0
          ? 'Nothing to revise yet. Read the topics for this week.'
          : `Yesterday: ${learning[li - 1].topic}${older && older !== learning[li - 1] ? `. Older: ${older.topic}` : ''}.`;
        L.day = days.length + 1;
        days.push({ day: L.day, week, phase: pi, review: false, revise, learn: `${L.topic}: ${L.learn}`, task: L.task });
        li++;
      }
      days.push({
        day: days.length + 1, week, phase: pi, review: true,
        revise: `Re-read your notes from Day ${first} to Day ${days.length}.`,
        learn: 'No new topic today. Go over the week and mark what still feels hard.',
        task: `Redo the hardest task from this week without help, then write 5 lines on what you learned.${w === p.weeks - 1 ? ` Check: ${p.goal}` : ''}`,
      });
    }
  });
  return {
    id: Date.now().toString(36), title: outline.title || 'My study plan', summary: outline.summary || '',
    format: s.format !== 'later' ? s.format : outline.format || 'none',
    mins: s.mins, split: t, perWeek: s.perWeek,
    phases: phases.map(p => ({ name: p.name, weeks: p.weeks, goal: p.goal })), days, done: {},
  };
};

/* ---------- Show it ---------- */
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch { /* fine */ } };
const cell = (tag, text, label) => { const c = document.createElement(tag); c.textContent = text; if (label) c.dataset.label = label; return c; };
const weekRange = (phases, i) => { const a = phases.slice(0, i).reduce((s, p) => s + p.weeks, 0); return a + 1 === a + phases[i].weeks ? `Week ${a + 1}` : `Weeks ${a + 1}–${a + phases[i].weeks}`; };

const show = fresh => {
  const t = plan.split;
  $('plan-result-title').textContent = plan.title;
  $('plan-summary').textContent = plan.summary;
  const weeks = plan.phases.reduce((a, p) => a + p.weeks, 0);
  $('plan-meta').textContent = `${weeks} week${weeks === 1 ? '' : 's'} · ${plan.days.length} days · ${hm(plan.mins)} a day: ${t.revise} min revise, ${t.learn} min learn, ${t.task} min task · last day of each week is a review day`;

  const pb = $('plan-phases-table').tBodies[0];
  pb.replaceChildren(...plan.phases.map((p, i) => {
    const tr = document.createElement('tr');
    tr.append(cell('td', `${i + 1}. ${p.name}`), cell('td', weekRange(plan.phases, i).replace(/^Weeks? /, ''), 'Weeks'), cell('td', p.goal, 'You’re done when'));
    return tr;
  }));

  const box = $('plan-weeks');
  box.replaceChildren();
  const byWeek = new Map();
  plan.days.forEach(d => { if (!byWeek.has(d.week)) byWeek.set(d.week, []); byWeek.get(d.week).push(d); });
  for (const [w, list] of byWeek) {
    const h = document.createElement('h3');
    h.className = 'weekh';
    h.id = `plan-week-${w}-title`;
    h.append(`Week ${w}`, cell('span', plan.phases[list[0].phase].name));
    const table = document.createElement('table');
    table.className = 'plantable days';
    table.setAttribute('aria-labelledby', h.id);
    table.innerHTML = `<thead><tr><th scope="col">Day</th><th scope="col">Revise · ${t.revise} min</th><th scope="col">Learn · ${t.learn} min</th><th scope="col">Task · ${t.task} min</th><th scope="col">Done</th></tr></thead>`;
    const tb = document.createElement('tbody');
    for (const d of list) {
      const tr = document.createElement('tr');
      tr.id = `plan-day-${d.day}-row`;
      tr.dataset.testid = `plan-day-${d.day}-row`;
      if (d.review) tr.className = 'review';
      tr.dataset.done = String(!!plan.done[d.day]);
      const done = document.createElement('td');
      done.className = 'done';
      const tick = document.createElement('input');
      tick.type = 'checkbox';
      tick.className = 'tick';
      tick.id = `plan-day-${d.day}-done-checkbox`;
      tick.dataset.testid = `plan-day-${d.day}-done-checkbox`;
      tick.checked = !!plan.done[d.day];
      tick.setAttribute('aria-label', `Day ${d.day} done`);
      tick.addEventListener('change', () => {
        if (tick.checked) plan.done[d.day] = true; else delete plan.done[d.day];
        tr.dataset.done = String(tick.checked);
        save();
        progress();
      });
      done.append(tick);
      const dayCell = cell('td', d.review ? `Day ${d.day} · Review` : `Day ${d.day}`);
      dayCell.className = 'dayn';
      tr.append(dayCell, cell('td', d.revise, 'Revise'), cell('td', d.learn, d.review ? 'Review' : 'Learn'), cell('td', d.task, 'Task'), done);
      tb.append(tr);
    }
    table.append(tb);
    const wrap = document.createElement('div');
    wrap.className = 'tablewrap';
    wrap.append(table);
    box.append(h, wrap);
  }

  // Put the format they asked for first
  const excel = $('plan-excel-btn'), pdf = $('plan-pdf-btn');
  const first = plan.format === 'pdf' ? pdf : excel, second = first === pdf ? excel : pdf;
  first.className = 'btn solid first';
  second.className = 'btn line';
  $('plan-result').hidden = false;
  progress();
  if (fresh) {
    $('plan-result-title').focus({ preventScroll: true });
    $('plan-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (plan.format === 'excel') { downloadExcel(); status('Your plan is ready, and the Excel file is downloading. Tick each day when you finish it.'); }
    else if (plan.format === 'pdf') { $('plan-pdf-btn').click(); }
    else status('Your plan is ready. Tick each day when you finish it; ticks stay in this browser.');
  }
};
const progress = () => {
  const n = Object.keys(plan.done).length;
  if (n) status(`${n} of ${plan.days.length} days done.`);
};

/* ---------- Downloads ---------- */
const fileName = ext => `${plan.title.replace(/[^\p{L}\p{N} _-]+/gu, ' ').replace(/\s+/g, ' ').trim() || 'Study plan'}.${ext}`;
const downloadExcel = () => {
  const X = window.XLSX;
  if (!X) { status('The Excel maker didn’t load. Refresh the page and try again.'); return; }
  const t = plan.split;
  const rows = plan.days.map(d => ({
    Day: d.day, Week: d.week, Phase: plan.phases[d.phase].name, Type: d.review ? 'Review' : 'Learn',
    [`Revise (${t.revise} min)`]: d.revise, [`Learn (${t.learn} min)`]: d.learn, [`Task (${t.task} min)`]: d.task,
    Done: plan.done[d.day] ? 'Yes' : '',
  }));
  const ws = X.utils.json_to_sheet(rows);
  ws['!cols'] = [{ wch: 6 }, { wch: 6 }, { wch: 24 }, { wch: 8 }, { wch: 40 }, { wch: 60 }, { wch: 55 }, { wch: 6 }];
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  const ps = X.utils.json_to_sheet(plan.phases.map((p, i) => ({ Phase: `${i + 1}. ${p.name}`, Weeks: weekRange(plan.phases, i), "You're done when": p.goal })));
  ps['!cols'] = [{ wch: 30 }, { wch: 12 }, { wch: 80 }];
  const wb = X.utils.book_new();
  X.utils.book_append_sheet(wb, ws, 'Day by day');
  X.utils.book_append_sheet(wb, ps, 'Phases');
  X.writeFile(wb, fileName('xlsx'));
};
$('plan-excel-btn').addEventListener('click', () => { downloadExcel(); status('Excel file downloaded.'); });
// PDF: a real file, made with pdfmake (falls back to the print window if it can't load)
const planPdf = () => {
  const t = plan.split, weeks = plan.phases.reduce((a, p) => a + p.weeks, 0);
  const th = x => ({ text: x, bold: true, fontSize: 8.5, color: '#555555', fillColor: '#f1f1f1' });
  const content = [
    { text: plan.title, fontSize: 18, bold: true },
    plan.summary && { text: plan.summary, margin: [0, 4, 0, 0] },
    { text: `${weeks} week${weeks === 1 ? '' : 's'} · ${plan.days.length} days · ${hm(plan.mins)} a day: ${t.revise} min revise, ${t.learn} min learn, ${t.task} min task · last day of each week is a review day`, fontSize: 9, color: '#555555', margin: [0, 4, 0, 10] },
    { text: 'Phases', fontSize: 12, bold: true, margin: [0, 0, 0, 4] },
    { table: { headerRows: 1, widths: ['30%', 'auto', '*'], body: [[th('Phase'), th('Weeks'), th('You’re done when')],
      ...plan.phases.map((p, i) => [{ text: `${i + 1}. ${p.name}`, bold: true }, { text: weekRange(plan.phases, i).replace(/^Weeks? /, '') }, { text: p.goal }])] },
      layout: 'lightHorizontalLines', margin: [0, 0, 0, 6] },
  ].filter(Boolean);
  const byWeek = new Map();
  plan.days.forEach(d => { if (!byWeek.has(d.week)) byWeek.set(d.week, []); byWeek.get(d.week).push(d); });
  for (const [w, list] of byWeek) {
    content.push({ stack: [
      { text: [`Week ${w}  `, { text: plan.phases[list[0].phase].name, bold: false, color: '#555555', fontSize: 10 }], fontSize: 12, bold: true, margin: [0, 10, 0, 4] },
      { table: { headerRows: 1, dontBreakRows: true, widths: [44, '*', '*', '*', 30], body: [
        [th('Day'), th(`Revise · ${t.revise} min`), th(`Learn · ${t.learn} min`), th(`Task · ${t.task} min`), th('Done')],
        ...list.map(d => [d.review ? `Day ${d.day}\nReview` : `Day ${d.day}`, d.revise, d.learn, d.task, plan.done[d.day] ? 'Yes' : '']
          .map((x, i) => ({ text: x, bold: i === 0, fillColor: d.review ? '#f6f6f6' : undefined }))),
      ] }, layout: { hLineColor: () => '#dddddd', vLineColor: () => '#dddddd', paddingTop: () => 3, paddingBottom: () => 3 } },
    ], unbreakable: list.length <= 7 });
  }
  return {
    pageSize: 'A4', pageMargins: [36, 36, 36, 40], content,
    defaultStyle: { font: 'Helvetica', fontSize: 9, lineHeight: 1.15, color: '#1a1a1a' },
    footer: (page, pages) => ({ text: `${plan.title} · page ${page} of ${pages}`, fontSize: 8, color: '#888888', alignment: 'center', margin: [0, 12, 0, 0] }),
    info: { title: plan.title, subject: 'Study plan', creator: 'QA Portfolio study plan' },
  };
};
const printPlan = () => {
  const old = document.title;
  document.title = fileName('pdf').replace(/\.pdf$/, '');
  window.print();
  document.title = old;
};
$('plan-pdf-btn').addEventListener('click', async () => {
  const btn = $('plan-pdf-btn');
  if (!window.qaPdf) { status('In the print window, choose “Save as PDF” as the printer.'); printPlan(); return; }
  btn.disabled = true;
  status('Making your PDF…');
  try {
    await window.qaPdf.download(planPdf(), fileName('pdf').replace(/\.pdf$/, ''));
    status('PDF downloaded.');
  } catch (e) {
    console.warn('PDF', e);
    status('The PDF maker didn’t load, so the print window opened instead: choose “Save as PDF” as the printer.');
    printPlan();
  }
  btn.disabled = false;
});
$('plan-new-btn').addEventListener('click', () => {
  $('plan-result').hidden = true;
  status('');
  goalIn.focus();
  goalIn.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
form.addEventListener('submit', e => { e.preventDefault(); make(); });

/* ---------- The last plan comes back ---------- */
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved?.days?.length && saved.phases?.length) { plan = saved; plan.done ||= {}; show(false); }
} catch { /* start fresh */ }
