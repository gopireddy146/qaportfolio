#!/usr/bin/env python3
"""Writes resume/index.html (the resume builder page) with the shared header and menu.
   Run: python tools/resume_page.py   (only needed when the header or this page's markup changes)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu_html import header
from ai_html import mic_row, SPARK

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLUS = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
DL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Resume builder · QA Portfolio</title>
  <meta name="description" content="Free ATS-friendly resume builder for software testers: fresher and experienced templates, a resume check, job-description keyword match and PDF download.">
  <meta name="claude:search" content="Resume builder for software testing jobs: pick a beginner or experienced template, edit every section, see a live A4 preview, check the resume against recruiter and ATS rules, match it to a job description and download a PDF.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/resume.css">
  <link rel="stylesheet" href="../css/aitools.css">
  <script src="../js/auth.js"></script>
</head>
<body id="page-body" data-testid="page-body" data-screen="list" data-pane="edit">
  <a href="#main-content" id="skip-link" data-testid="skip-link" class="skip">Skip to main content</a>
{header('../', on_home=False, active='resume')}
  <main id="main-content" data-testid="main-content">

    <!-- ========== MY RESUMES ========== -->
    <section id="resume-list-screen" data-testid="resume-list-screen" class="band rscreen" aria-labelledby="resume-title">
      <div class="wrap">
        <div class="headrow">
          <div>
            <p class="eyebrow">Career</p>
            <h1 id="resume-title" data-testid="resume-title">Resume builder</h1>
            <p class="lead">Make an ATS-friendly resume for testing jobs: pick a template for freshers or experienced testers, fill in your details, check it against what recruiters look for, and download a PDF.</p>
          </div>
          <a href="#new" id="resume-new-link" data-testid="resume-new-link" class="btn solid" data-needs-login="">{PLUS}<span>Create a resume</span></a>
        </div>
        <h2 id="resume-list-title" data-testid="resume-list-title" class="listtitle">My resumes</h2>
        <ul id="resume-list" data-testid="resume-list" class="rlist"></ul>
        <p id="resume-empty-text" data-testid="resume-empty-text" class="mediaempty" hidden>No resumes yet. Create one from a template.</p>
        <p id="resume-storage-note" data-testid="resume-storage-note" class="note">Resumes are saved in this browser only. Download a PDF to keep or send one.</p>

        <section id="resume-tips" data-testid="resume-tips" class="card tips" aria-labelledby="resume-tips-title">
          <h2 id="resume-tips-title" data-testid="resume-tips-title">What recruiters and ATS check</h2>
          <ul class="tiplist">
            <li><b>The first look takes seconds.</b> In an eye-tracking study, recruiters spent about 7 seconds on the first scan, mostly on job titles, companies, dates and education. Put those where they are easy to find.</li>
            <li><b>Keep the layout simple.</b> One column, standard section names, no tables, text boxes, photos or icons. They can scramble how an ATS reads the resume.</li>
            <li><b>Tailor it to each job.</b> Recruiters filter by skills, titles and experience. Use the exact tools from the job post, and paste the post into the checker to see what is missing.</li>
            <li><b>Prove it with numbers.</b> Test cases written, defects found, regression time saved. Resumes that only list duties get passed over.</li>
            <li><b>No typos, one font, a professional email.</b> These are among the most common reasons recruiters give for rejecting a resume.</li>
            <li><b>Right length.</b> Freshers: one page. Experienced: no more than two.</li>
            <li><b>Be honest.</b> Recruiters verify, and exaggeration is one of the top reasons for rejection.</li>
          </ul>
          <p class="hint">Sources:
            <a href="https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/" target="_blank" rel="noopener">Ladders eye-tracking study</a>,
            <a href="https://www.jobscan.co/blog/resume-tables-columns-ats/" target="_blank" rel="noopener">Jobscan</a>,
            <a href="https://zety.com/blog/recruiting-preferences" target="_blank" rel="noopener">Zety recruiter survey</a>,
            <a href="https://www.fastcompany.com/90627979/avoid-these-7-resume-mistakes-" target="_blank" rel="noopener">CareerBuilder survey (Fast Company)</a>.</p>
        </section>
      </div>
    </section>

    <!-- ========== TEMPLATES ========== -->
    <section id="resume-templates-screen" data-testid="resume-templates-screen" class="band rscreen" aria-labelledby="resume-templates-title" hidden>
      <div class="wrap">
        <a href="#" id="resume-templates-back-link" data-testid="resume-templates-back-link" class="backlink">← My resumes</a>
        <h1 id="resume-templates-title" data-testid="resume-templates-title">Choose a template</h1>
        <p class="lead">Every template is one column with standard headings, so applicant tracking systems read it correctly. Pick the one that fits where you are in your career. You can switch later and keep what you typed.</p>
        <div id="resume-filter-group" data-testid="resume-filter-group" class="filters tfilters" role="group" aria-label="Show templates for">
          <button type="button" id="resume-filter-all-btn" data-testid="resume-filter-btn" data-filter="all" aria-pressed="true">All <span class="fcount" data-count="all">0</span></button>
          <button type="button" id="resume-filter-beginner-btn" data-testid="resume-filter-btn" data-filter="beginner" aria-pressed="false">Beginner (fresher) <span class="fcount" data-count="beginner">0</span></button>
          <button type="button" id="resume-filter-experienced-btn" data-testid="resume-filter-btn" data-filter="experienced" aria-pressed="false">Experienced <span class="fcount" data-count="experienced">0</span></button>
        </div>
        <div id="resume-template-grid" data-testid="resume-template-grid" class="tgrid"></div>
      </div>
    </section>

    <!-- ========== EDITOR ========== -->
    <section id="resume-editor-screen" data-testid="resume-editor-screen" class="rscreen redit" aria-labelledby="resume-editor-title" hidden>
      <div class="wrap edtop">
        <a href="#" id="resume-editor-back-link" data-testid="resume-editor-back-link" class="backlink">← My resumes</a>
        <h1 id="resume-editor-title" data-testid="resume-editor-title" class="visually-hidden">Edit resume</h1>
        <div class="edbar">
          <div class="field edname">
            <label for="resume-name-input">Resume name</label>
            <input type="text" id="resume-name-input" data-testid="resume-name-input" name="resumeName" maxlength="60" autocomplete="off" aria-describedby="resume-name-error">
            <p class="error" id="resume-name-error" data-testid="resume-name-error" aria-live="polite"></p>
          </div>
          <div class="field edtpl">
            <label for="resume-template-select">Template</label>
            <select id="resume-template-select" data-testid="resume-template-select" name="resumeTemplate"></select>
          </div>
          <div class="edbtns">
            <button type="button" id="resume-ai-btn" data-needs-login="" data-testid="resume-ai-btn" class="btn solid small" aria-haspopup="dialog" aria-controls="resume-ai-dialog">{SPARK}<span>Make it with AI</span></button>
            <button type="button" id="resume-fill-btn" data-needs-login="" data-testid="resume-fill-btn" class="btn line small" data-state="idle">Fill from my portfolio</button>
            <button type="button" id="resume-copy-btn" data-needs-login="" data-testid="resume-copy-btn" class="btn line small">Copy as text</button>
            <div class="dlwrap" id="resume-download-wrap">
              <button type="button" id="resume-download-btn" data-needs-login="" data-testid="resume-download-btn" class="btn solid small" aria-haspopup="true" aria-expanded="false" aria-controls="resume-download-menu">{DL}<span>Download</span></button>
              <div id="resume-download-menu" data-testid="resume-download-menu" class="dlmenu" role="group" aria-label="Download your resume as" hidden>
                <button type="button" id="resume-pdf-btn" data-testid="resume-pdf-btn"><b>PDF</b><span>To send or upload to job sites</span></button>
                <button type="button" id="resume-word-btn" data-testid="resume-word-btn"><b>Word (.docx)</b><span>To change it later in Word or Google Docs</span></button>
              </div>
            </div>
          </div>
        </div>
        <p id="resume-editor-status" data-testid="resume-editor-status" class="edstatus" role="status" aria-live="polite"></p>
        <div id="resume-pane-tabs" data-testid="resume-pane-tabs" class="edtabs" role="group" aria-label="Show">
          <button type="button" id="resume-pane-split-btn" data-testid="resume-pane-btn" data-pane="split" aria-pressed="false">Side by side</button>
          <button type="button" id="resume-pane-edit-btn" data-testid="resume-pane-btn" data-pane="edit" aria-pressed="true">Edit</button>
          <button type="button" id="resume-pane-preview-btn" data-testid="resume-pane-btn" data-pane="preview" aria-pressed="false">Preview</button>
          <button type="button" id="resume-pane-check-btn" data-testid="resume-pane-btn" data-pane="check" aria-pressed="false">Check <span id="resume-tab-score" data-testid="resume-tab-score" class="fcount">0</span></button>
        </div>
      </div>
      <div class="wrap edgrid">
        <form id="resume-form" data-testid="resume-form" class="edform" novalidate data-needs-login="" aria-label="Resume details"></form>
        <div class="edside">
          <div id="resume-preview-box" data-testid="resume-preview-box" class="previewbox" aria-label="Preview">
            <p id="resume-pages-text" data-testid="resume-pages-text" class="pagesline"></p>
            <div class="pscale" id="resume-preview-scale"><div id="resume-paper-holder"></div></div>
          </div>
          <div id="resume-check-card" data-testid="resume-check-card" class="card checkcard" aria-labelledby="resume-check-title">
            <div class="scorehead">
              <p id="resume-score-text" data-testid="resume-score-text" class="score" data-level="low">0</p>
              <div>
                <h2 id="resume-check-title" data-testid="resume-check-title">Resume check</h2>
                <p id="resume-score-label" data-testid="resume-score-label"></p>
              </div>
            </div>
            <ul id="resume-check-list" data-testid="resume-check-list" class="checklist"></ul>
            <h3 id="resume-jd-title" class="jdtitle">Match a job description</h3>
            <div class="field">
              <label for="resume-jd-input">Paste the job description</label>
              <textarea id="resume-jd-input" data-testid="resume-jd-input" name="jobDescription" rows="6" maxlength="20000" placeholder="Paste the full job post here to see which of its testing skills your resume mentions."></textarea>
            </div>
            <p id="resume-match-text" data-testid="resume-match-text" class="matchtext"></p>
            <div id="resume-match-found" data-testid="resume-match-found" class="kwrow"></div>
            <div id="resume-match-missing" data-testid="resume-match-missing" class="kwrow"></div>
            <p class="hint">Add a missing skill only if you really have it: recruiters check.</p>
            <div class="jdai">
              <button type="button" id="resume-jd-ai-btn" data-testid="resume-jd-ai-btn" class="btn solid small" data-needs-login="">{SPARK}<span>Check with AI</span></button>
              <p class="hint" id="resume-jd-ai-hint">The AI reads the whole job post and your resume, scores the match, lists missing skills and writes a summary for this job from what is already in your resume.</p>
              <div class="alert" id="resume-jd-ai-alert" data-testid="resume-jd-ai-alert" role="alert" hidden></div>
              <div class="aibusy" id="resume-jd-ai-busy" data-testid="resume-jd-ai-busy" role="status" hidden>Comparing your resume with the job…</div>
              <div id="resume-jd-ai-result" data-testid="resume-jd-ai-result" class="jdresult" hidden>
                <p class="jdscore"><b id="resume-jd-ai-score" data-testid="resume-jd-ai-score"></b> <span id="resume-jd-ai-verdict" data-testid="resume-jd-ai-verdict"></span></p>
                <div id="resume-jd-ai-have" data-testid="resume-jd-ai-have" class="kwrow"></div>
                <fieldset id="resume-jd-ai-missing" data-testid="resume-jd-ai-missing" class="jdmissing">
                  <legend>Missing from your resume: tick only the ones you really know</legend>
                  <div id="resume-jd-ai-missing-list" class="jdticks"></div>
                  <button type="button" id="resume-jd-ai-add-btn" data-testid="resume-jd-ai-add-btn" class="btn line small" disabled>Add ticked skills to my resume</button>
                </fieldset>
                <div class="jdsummary">
                  <p><b>A summary for this job</b> (only facts already in your resume)</p>
                  <p id="resume-jd-ai-summary" data-testid="resume-jd-ai-summary"></p>
                  <button type="button" id="resume-jd-ai-use-summary-btn" data-testid="resume-jd-ai-use-summary-btn" class="btn line small">Use this summary</button>
                </div>
                <p><b>Also change</b></p>
                <ul class="tips" id="resume-jd-ai-tips" data-testid="resume-jd-ai-tips"></ul>
                <p class="hint" id="resume-jd-ai-status" data-testid="resume-jd-ai-status" role="status" aria-live="polite"></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- ========== Make it with AI ========== -->
  <dialog id="resume-ai-dialog" data-testid="resume-ai-dialog" class="aidialog aitools" aria-labelledby="resume-ai-title">
    <div class="aihead">
      <h2 id="resume-ai-title" data-testid="resume-ai-title">Make my resume with AI</h2>
      <button type="button" class="x" id="resume-ai-close-btn" data-testid="resume-ai-close-btn" aria-label="Close">×</button>
    </div>
    <div class="aibody">
      <div class="aitabs" role="tablist" aria-label="How to give your details">
        <button type="button" role="tab" id="resume-ai-ask-tab" data-testid="resume-ai-ask-tab" aria-selected="true" aria-controls="resume-ai-ask-panel">Answer questions</button>
        <button type="button" role="tab" id="resume-ai-text-tab" data-testid="resume-ai-text-tab" aria-selected="false" aria-controls="resume-ai-text-panel" tabindex="-1">Type or say it all</button>
        <button type="button" role="tab" id="resume-ai-jd-tab" data-testid="resume-ai-jd-tab" aria-selected="false" aria-controls="resume-ai-jd-panel" tabindex="-1">From a job post</button>
      </div>

      <section id="resume-ai-ask-panel" data-testid="resume-ai-ask-panel" role="tabpanel" aria-labelledby="resume-ai-ask-tab">
        <p class="aistep" id="resume-ai-step" data-testid="resume-ai-step">Question 1 of 12</p>
        <label class="aiq" for="resume-ai-answer-input" id="resume-ai-question" data-testid="resume-ai-question"></label>
        <p class="hint" id="resume-ai-question-hint" data-testid="resume-ai-question-hint"></p>
        <textarea id="resume-ai-answer-input" data-testid="resume-ai-answer-input" rows="3" maxlength="3000" aria-describedby="resume-ai-question-hint"></textarea>
        {mic_row('resume-ai-ask', 'resume-ai-answer-input')}
        <div class="aiactions">
          <button type="button" id="resume-ai-back-btn" data-testid="resume-ai-back-btn" class="btn line small">Back</button>
          <span class="grow"></span>
          <button type="button" id="resume-ai-skip-btn" data-testid="resume-ai-skip-btn" class="btn line small">Skip</button>
          <button type="button" id="resume-ai-next-btn" data-testid="resume-ai-next-btn" class="btn solid small">Next</button>
        </div>
      </section>

      <section id="resume-ai-text-panel" data-testid="resume-ai-text-panel" role="tabpanel" aria-labelledby="resume-ai-text-tab" hidden>
        <label class="aiq" for="resume-ai-text-input">Tell us about you, in your own words</label>
        <p class="hint" id="resume-ai-text-hint">Your name, phone, email, city, the job you want, education, skills, projects, any work experience, courses. Type it, paste it, or press Speak and say it.</p>
        <textarea id="resume-ai-text-input" data-testid="resume-ai-text-input" rows="8" maxlength="6000" aria-describedby="resume-ai-text-hint"></textarea>
        {mic_row('resume-ai-text', 'resume-ai-text-input')}
        <div class="aiactions"><span class="grow"></span>
          <button type="button" id="resume-ai-text-btn" data-testid="resume-ai-text-btn" class="btn solid small">Make my resume</button>
        </div>
      </section>

      <section id="resume-ai-jd-panel" data-testid="resume-ai-jd-panel" role="tabpanel" aria-labelledby="resume-ai-jd-tab" hidden>
        <p class="hint" id="resume-ai-jd-hint">Paste the job description, or upload it. The AI makes a starting resume for that job: the skills and tools it asks for, a summary and points that match it. Name, email, phone and every <b>[ … ]</b> are placeholders for your real details.</p>
        <div class="field">
          <label for="resume-ai-jd-level-select">You are</label>
          <select id="resume-ai-jd-level-select" data-testid="resume-ai-jd-level-select"><option value="fresher">A fresher</option><option value="experienced">Experienced</option></select>
        </div>
        <label class="aiq" for="resume-ai-jd-input">The job description</label>
        <textarea id="resume-ai-jd-input" data-testid="resume-ai-jd-input" rows="7" maxlength="12000" aria-describedby="resume-ai-jd-hint" placeholder="Paste the whole job post here"></textarea>
        <div class="jdfile">
          <label for="resume-ai-jd-file-input" class="btn line small">Or upload the job post</label>
          <input type="file" id="resume-ai-jd-file-input" data-testid="resume-ai-jd-file-input" accept=".pdf,.docx,.txt,image/*" class="sr">
          <span id="resume-ai-jd-file-name" data-testid="resume-ai-jd-file-name" class="hint">PDF, Word (.docx), text, or a screenshot</span>
          <button type="button" id="resume-ai-jd-file-remove-btn" data-testid="resume-ai-jd-file-remove-btn" class="textlink" hidden>Remove</button>
        </div>
        <div class="aiactions"><span class="grow"></span>
          <button type="button" id="resume-ai-jd-btn" data-testid="resume-ai-jd-btn" class="btn solid small">Make a draft for this job</button>
        </div>
        <div id="resume-ai-jd-result" data-testid="resume-ai-jd-result" hidden>
          <h3 class="aiq" id="resume-ai-jd-result-title" tabindex="-1">Your draft for this job</h3>
          <article class="choice"><div class="body" id="resume-ai-jd-preview" data-testid="resume-ai-jd-preview"></div></article>
          <p class="aiq">Before you send it</p>
          <ul class="tips" id="resume-ai-jd-fill" data-testid="resume-ai-jd-fill"></ul>
          <div class="aiactions"><span class="grow"></span>
            <button type="button" id="resume-ai-jd-use-btn" data-testid="resume-ai-jd-use-btn" class="btn solid small">Use this draft</button>
          </div>
        </div>
      </section>

      <div class="alert" id="resume-ai-alert" data-testid="resume-ai-alert" role="alert" hidden></div>
      <div class="aibusy" id="resume-ai-busy" data-testid="resume-ai-busy" role="status" hidden>Writing your resume… this takes a few seconds.</div>

      <section id="resume-ai-result" data-testid="resume-ai-result" aria-labelledby="resume-ai-result-title" hidden>
        <h3 id="resume-ai-result-title" class="aiq">Choose the one you like</h3>
        <p class="hint">Left: your own words, just sorted into the resume. Right: the same facts, written up by AI. You can change anything after choosing.</p>
        <div class="compare">
          <article class="choice" id="resume-ai-mine-card" data-testid="resume-ai-mine-card" aria-labelledby="resume-ai-mine-title">
            <span class="aitag">Your words</span><h4 id="resume-ai-mine-title">As you gave it</h4>
            <div class="body" id="resume-ai-mine-preview" data-testid="resume-ai-mine-preview"></div>
            <button type="button" id="resume-ai-use-mine-btn" data-testid="resume-ai-use-mine-btn" class="btn line small">Use this one</button>
          </article>
          <article class="choice" id="resume-ai-better-card" data-testid="resume-ai-better-card" aria-labelledby="resume-ai-better-title">
            <span class="aitag">AI</span><h4 id="resume-ai-better-title">Written up by AI</h4>
            <div class="body" id="resume-ai-better-preview" data-testid="resume-ai-better-preview"></div>
            <button type="button" id="resume-ai-use-better-btn" data-testid="resume-ai-use-better-btn" class="btn solid small">Use this one</button>
          </article>
        </div>
        <ul class="tips" id="resume-ai-tips" data-testid="resume-ai-tips" aria-label="To make it stronger"></ul>
      </section>
    </div>
  </dialog>

  <footer id="site-footer" data-testid="site-footer" class="band dark foot">
    <div class="wrap footrow">
      <p id="footer-copyright-text" data-testid="footer-copyright-text">© 2026 <span id="footer-name-text" data-testid="footer-name-text">QA Portfolio</span> · Resume builder</p>
      <ul id="footer-links-list" data-testid="footer-links-list" class="footlinks">
        <li><a href="../index.html" id="footer-home-link" data-testid="footer-home-link">Portfolio</a></li>
        <li><a href="../courses/" id="footer-courses-link" data-testid="footer-courses-link">Courses</a></li>
      </ul>
    </div>
  </footer>

  <script src="../js/profile-data.js"></script>
  <script src="../js/menu.js"></script>
  <script src="../js/resume-templates.js"></script>
  <script src="../js/pdf.js"></script>
  <script src="../js/resume.js"></script>
  <script src="../js/voice.js"></script>
  <script type="module" src="../js/resume-ai.js"></script>
</body>
</html>
'''
open(os.path.join(ROOT, 'resume', 'index.html'), 'w').write(html)
print('wrote resume/index.html')
