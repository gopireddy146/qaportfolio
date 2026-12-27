/* ============================================================
   Direct PDF downloads (resume, study plan) with pdfmake.
   The library (about 0.9 MB) loads only when Download PDF is pressed.
   The PDF holds real text, so job sites (ATS) can read a resume.
   Fonts: Helvetica (looks like Arial) and Times, built into every PDF
   reader. They know Western European letters only, so other characters
   are swapped for something close, or left out.
   window.qaPdf.download(docDefinition, fileName)
   Word files too: window.qaDocx.download(docx => new docx.Document(...), fileName)
   ============================================================ */
(() => {
  const here = document.currentScript.src;
  const base = new URL('../lib/pdfmake/', here);
  let loading = null;
  const add = file => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = new URL(file, base).href;
    s.onload = ok;
    s.onerror = () => no(new Error(`Couldn't load ${file}`));
    document.head.append(s);
  });
  const load = () => (loading ||= add('pdfmake.min.js')
    .then(() => Promise.all([add('Helvetica.js'), add('Times.js')]))
    .then(() => window.pdfMake)
    .catch(e => { loading = null; throw e; }));

  const SWAP = { '\u2192': '->', '\u2190': '<-', '\u2713': 'Yes', '\u2714': 'Yes', '\u20B9': 'Rs. ', '\u2264': '<=', '\u2265': '>=', '\u2212': '-', '\u2011': '-', '\u00A0': ' ', '\u2009': ' ', '\u202F': ' ', '\u200B': '', '\u25CF': '\u2022', '\u25AA': '\u2022' };
  const OUTSIDE = /[^\n\t\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122\u0152\u0153\u0160\u0161\u0178\u017D\u017E\u0192\u02C6\u02DC]/g;
  const clean = t => String(t ?? '').replace(/[\u2192\u2190\u2713\u2714\u20B9\u2264\u2265\u2212\u2011\u00A0\u2009\u202F\u200B\u25CF\u25AA]/g, c => SWAP[c]).replace(OUTSIDE, '');
  // Clean every piece of text in a document definition
  const walk = (v, isText) => {
    if (typeof v === 'string') return isText ? clean(v) : v;
    if (Array.isArray(v)) return v.map(x => walk(x, isText || typeof x === 'string'));
    if (v && typeof v === 'object') {
      const o = {};
      for (const [k, x] of Object.entries(v)) o[k] = k === 'text' || k === 'ul' || k === 'ol' ? walk(x, true) : walk(x, false);
      return o;
    }
    return v;
  };
  const safeName = s => `${String(s).replace(/[\\/:*?"<>|#%&{}$!'@`=+]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Document'}.pdf`;

  // Word: the docx library (about 0.25 MB), also loaded only when needed
  let docxLoading = null;
  const loadDocx = () => (docxLoading ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = new URL('../lib/docx/docx.min.js', here).href;
    s.onload = () => (window.docx ? ok(window.docx) : no(new Error('docx missing')));
    s.onerror = () => no(new Error("Couldn't load docx"));
    document.head.append(s);
  }).catch(e => { docxLoading = null; throw e; }));
  const fileName = (s, ext) => safeName(s).replace(/\.pdf$/, `.${ext}`);
  window.qaDocx = {
    load: loadDocx,
    fileName,
    // build: (docx) => Document
    async download(build, name) {
      const D = await loadDocx();
      const blob = await D.Packer.toBlob(build(D));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName(name, 'docx');
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      return a.download;
    },
  };

  window.qaPdf = {
    load,
    clean,
    safeName,
    async download(doc, name) {
      const pm = await load();
      const dd = walk(doc, false);
      dd.info = Object.fromEntries(Object.entries(doc.info || {}).map(([k, x]) => [k, clean(x)]));
      await pm.createPdf(dd).download(safeName(name));
    },
  };
})();
