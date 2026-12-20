/* ============================================================
   Voice typing: a "Speak" button that writes what you say into a text box.
   Uses the browser's own speech recognition (Chrome and Edge, also on
   Android). Where it isn't there, the button hides and a note says to type.
   window.qaVoice.attach({ button, target, lang, status })
     button  the Speak button (its <span> holds the label)
     target  the textarea or input to write into
     lang    a <select> of languages (en-IN, te-IN, hi-IN), optional
     status  an element for "Listening…" and problems, optional
   ============================================================ */
window.qaVoice = (() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const attach = ({ button, target, lang, status }) => {
    const say = msg => { if (status) status.textContent = msg; };
    if (!SR) {
      button.hidden = true;
      if (lang) lang.hidden = true;
      say('Voice typing works in Chrome or Edge. Here, type your answer.');
      return;
    }
    let rec = null, problem = false;
    const label = button.querySelector('span') || button;
    const setOn = on => {
      button.setAttribute('aria-pressed', String(on));
      button.dataset.listening = on ? 'on' : 'off';
      label.textContent = on ? 'Stop' : 'Speak';
      if (on) say('Listening… speak now. Press Stop when you’re done.');
      else if (!problem) say('');
    };
    button.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      problem = false;
      rec = new SR();
      rec.lang = lang?.value || 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;
      const base = target.value.trim() ? `${target.value.trim()} ` : '';
      let done = '';
      rec.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) done += `${r[0].transcript.trim()} `;
          else interim += r[0].transcript;
        }
        target.value = (base + done + interim).trimEnd();
        target.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onerror = e => {
        problem = true;
        say(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Allow the microphone for this site, then press Speak again.'
          : e.error === 'no-speech' ? 'I didn’t hear anything. Press Speak and try again.'
            : e.error === 'network' ? 'Voice typing needs the internet. Check your connection, or type instead.'
              : 'Voice typing stopped. Press Speak to try again, or type instead.');
      };
      rec.onend = () => { rec = null; setOn(false); target.focus(); };
      try { rec.start(); setOn(true); } catch { rec = null; }
    });
  };
  return { supported: !!SR, attach };
})();
