/* ============================================================
   The AI helper: Google Gemini through Firebase AI Logic (free tier,
   no billing account). Used by the resume builder, the study plan and
   "Tell me about yourself".

   askJSON(task, prompt, schema) asks the model for JSON that follows the
   schema and returns it parsed; askText(task, turns) asks for plain text
   (Ask AI in the lessons). Models are tried in order; one that this
   project can't use is skipped. Errors come back as plain sentences.

   Switch it on once in the Firebase console: AI Logic → Get started →
   Gemini Developer API. Until then every call says the helper is off.
   ============================================================ */
import { initializeApp, getAI, getGenerativeModel, GoogleAIBackend, Schema, AIErrorCode } from '../lib/firebase-ai.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'];
const app = initializeApp(FIREBASE_CONFIG, 'qa-ai');
const ai = getAI(app, { backend: new GoogleAIBackend() });

export { Schema };
export class AIHelperError extends Error {
  constructor(message, code = '') { super(message); this.code = code; }
}

const statusOf = e => e?.customErrorData?.status || Number((String(e?.message).match(/\[(\d{3})\b/) || [])[1]) || 0;
const text = e => `${e?.message || ''} ${JSON.stringify(e?.customErrorData?.errorDetails || '')}`;
const modelMissing = e => statusOf(e) === 404 || /not found for API version|is not found|model .* not (found|supported)|unsupported model/i.test(text(e));
const friendly = e => {
  if (e instanceof AIHelperError) return e;
  const s = statusOf(e), t = text(e);
  if (e?.code === AIErrorCode.API_NOT_ENABLED || /API_NOT_ENABLED|SERVICE_DISABLED|has not been used in project|is disabled/i.test(t))
    return new AIHelperError('The AI helper isn’t switched on yet. Please try again later.', 'off');
  if (s === 429 || /RESOURCE_EXHAUSTED|quota/i.test(t))
    return new AIHelperError('The AI helper has used its free limit for now. Try again in a few minutes.', 'limit');
  if (s === 403 || /PERMISSION_DENIED|API key/i.test(t))
    return new AIHelperError('The AI helper isn’t allowed to answer from this site yet. Please try again later.', 'denied');
  if (/SAFETY|blocked/i.test(t))
    return new AIHelperError('The AI couldn’t answer that. Change a few words and try again.', 'blocked');
  if (e?.code === AIErrorCode.FETCH_ERROR || e instanceof TypeError || /Failed to fetch|NetworkError|network/i.test(t))
    return new AIHelperError('Couldn’t reach the AI helper. Check your internet connection and try again.', 'offline');
  return new AIHelperError('The AI helper couldn’t answer just now. Try again.', 'error');
};

let workingModel = null;
try { workingModel = sessionStorage.getItem('qa-ai-model'); } catch { /* no storage */ }

/**
 * Ask for JSON. task: a short name (shown to the model, handy in tests); prompt: the request;
 * schema: built with Schema; opts.system: standing instructions; opts.temperature.
 */
export async function askJSON(task, prompt, schema, opts = {}) {
  const order = workingModel ? [workingModel, ...MODELS.filter(m => m !== workingModel)] : MODELS;
  let last;
  for (const model of order) {
    const m = getGenerativeModel(ai, {
      model,
      systemInstruction: opts.system,
      generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: opts.temperature ?? 0.7 },
    });
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await m.generateContent(`TASK: ${task}\n\n${prompt}`);
        const out = JSON.parse(res.response.text());
        if (workingModel !== model) { workingModel = model; try { sessionStorage.setItem('qa-ai-model', model); } catch { /* fine */ } }
        return out;
      } catch (e) {
        last = e;
        if (e instanceof SyntaxError) continue;           // half an answer: ask once more
        if (modelMissing(e)) break;                       // this model isn't available here: try the next one
        throw friendly(e);
      }
    }
  }
  throw last instanceof SyntaxError ? new AIHelperError('The AI helper sent back an answer it couldn’t finish. Try again.', 'parse') : friendly(last);
}

/**
 * Ask for plain text (an explanation, a chat reply). turns: [{ role: 'user' | 'model', text }], oldest first,
 * ending with the user's question. The first turn carries the task name. opts as for askJSON.
 */
export async function askText(task, turns, opts = {}) {
  const contents = turns.map((t, i) => ({ role: t.role, parts: [{ text: i === 0 ? `TASK: ${task}\n\n${t.text}` : t.text }] }));
  const order = workingModel ? [workingModel, ...MODELS.filter(m => m !== workingModel)] : MODELS;
  let last;
  for (const model of order) {
    const m = getGenerativeModel(ai, { model, systemInstruction: opts.system, generationConfig: { temperature: opts.temperature ?? 0.6 } });
    try {
      const res = await m.generateContent({ contents });
      const out = res.response.text().trim();
      if (!out) throw new AIHelperError('The AI helper sent back an empty answer. Try again.', 'empty');
      if (workingModel !== model) { workingModel = model; try { sessionStorage.setItem('qa-ai-model', model); } catch { /* fine */ } }
      return out;
    } catch (e) {
      last = e;
      if (modelMissing(e)) continue;
      throw friendly(e);
    }
  }
  throw friendly(last);
}

window.QAAI = { askJSON, askText, Schema, AIHelperError };
