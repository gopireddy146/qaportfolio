#!/usr/bin/env python3
"""Writes interview/index.html: AI mock interview with marks, saved attempts, progress and a topic report.
   Run: python tools/interview_page.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ai_html import mic_row, page, SPARK

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBJECTS = ['Manual testing', 'Selenium with Java', 'Playwright with TypeScript', 'API testing', 'SQL for testers',
            'Python for testers', 'Agile, Scrum and JIRA', 'HR and behaviour questions', 'Mixed: a full QA interview']


def select(id_, label, options, default=None):
    opts = ''.join(f'<option value="{v}"{" selected" if v == default else ""}>{t}</option>' for v, t in options)
    return f'''<div class="field">
            <label for="{id_}">{label}</label>
            <select id="{id_}" data-testid="{id_}">{opts}</select>
          </div>'''


body = f'''    <section class="band" aria-labelledby="iv-title" id="iv-setup">
      <div class="wrap">
        <p class="eyebrow">Career</p>
        <h1 id="iv-title" data-testid="iv-title">Mock interview</h1>
        <p class="lead">The AI asks interview questions one by one. Answer by typing or speaking, then get marks for each answer, what was missing, and a better answer to learn from. Every attempt is saved, so you can see your score go up and which topics need more work.</p>
        <form id="iv-form" data-testid="iv-form" class="aicard" novalidate aria-labelledby="iv-title">
          <div class="alert" id="iv-alert" data-testid="iv-alert" role="alert" hidden></div>
          <div class="aigrid">
          {select('iv-subject-select', 'Interview on', [(s, s) for s in SUBJECTS])}
          {select('iv-level-select', 'Your level', [('Fresher', 'Fresher'), ('1 to 3 years', '1 to 3 years'), ('3 or more years', '3 or more years')])}
          {select('iv-count-select', 'Questions', [('5', '5 questions'), ('8', '8 questions'), ('10', '10 questions')], '5')}
          {select('iv-feedback-lang-select', 'Feedback in', [('English', 'English'), ('Telugu', 'తెలుగు (Telugu)'), ('Hindi', 'हिन्दी (Hindi)'), ('Tamil', 'தமிழ் (Tamil)')])}
          </div>
          <p class="hint" id="iv-focus-note" data-testid="iv-focus-note" hidden></p>
          <div class="aiactions">
            <button type="button" id="iv-resume-btn" data-testid="iv-resume-btn" class="btn line" hidden>Carry on with my unfinished interview</button>
            <span class="grow"></span>
            <button type="submit" id="iv-start-btn" data-testid="iv-start-btn" class="btn solid">{SPARK}<span>Start the interview</span></button>
          </div>
          <div class="aibusy" id="iv-busy" data-testid="iv-busy" role="status" hidden></div>
        </form>
      </div>
    </section>

    <section class="band" aria-labelledby="iv-question" id="iv-run" data-testid="iv-run" hidden>
      <div class="wrap">
        <div class="aicard ivcard">
          <div class="ivtop">
            <p class="aistep" id="iv-progress" data-testid="iv-progress"></p>
            <span class="aitag" id="iv-q-topic" data-testid="iv-q-topic"></span>
          </div>
          <div class="ivbar" aria-hidden="true"><span id="iv-bar"></span></div>
          <h2 id="iv-question" data-testid="iv-question" tabindex="-1"></h2>
          <div><button type="button" id="iv-listen-btn" data-testid="iv-listen-btn" class="btn line small" aria-pressed="false">Listen to the question</button></div>
          <div class="field">
            <label for="iv-answer-input">Your answer</label>
            <p class="hint" id="iv-answer-hint">Answer as you would in the interview, in English if you can. You can also type or speak in Telugu, Hindi or Tamil.</p>
            <textarea id="iv-answer-input" data-testid="iv-answer-input" rows="7" maxlength="4000" aria-describedby="iv-answer-hint"></textarea>
          </div>
          {mic_row('iv', 'iv-answer-input')}
          <div class="alert" id="iv-run-alert" data-testid="iv-run-alert" role="alert" hidden></div>
          <div class="aiactions">
            <button type="button" id="iv-quit-btn" data-testid="iv-quit-btn" class="btn line">Stop interview</button>
            <span class="grow"></span>
            <button type="button" id="iv-skip-btn" data-testid="iv-skip-btn" class="btn line">Skip</button>
            <button type="button" id="iv-next-btn" data-testid="iv-next-btn" class="btn solid">Next question</button>
          </div>
          <div class="aibusy" id="iv-run-busy" data-testid="iv-run-busy" role="status" hidden>Marking your answers…</div>
        </div>
      </div>
    </section>

    <section class="band" aria-labelledby="iv-report-title" id="iv-report" data-testid="iv-report" hidden>
      <div class="wrap">
        <div class="aicard">
          <p class="eyebrow" id="iv-report-kicker" data-testid="iv-report-kicker"></p>
          <h2 id="iv-report-title" data-testid="iv-report-title" tabindex="-1">Your score</h2>
          <div class="ivscore">
            <p class="ivbig"><b id="iv-score" data-testid="iv-score"></b><span>/100</span></p>
            <div>
              <p class="ivverdict" id="iv-verdict" data-testid="iv-verdict"></p>
              <p id="iv-compare" data-testid="iv-compare"></p>
            </div>
          </div>
          <p id="iv-summary" data-testid="iv-summary"></p>
          <div class="ivcols">
            <div><h3>Strong topics</h3><ul class="ivtags" id="iv-strong-list" data-testid="iv-strong-list"></ul></div>
            <div><h3>Needs work</h3><ul class="ivtags weak" id="iv-weak-list" data-testid="iv-weak-list"></ul></div>
          </div>
          <h3>What to do next</h3>
          <ul class="tips" id="iv-improve-list" data-testid="iv-improve-list"></ul>
          <h3>Each answer</h3>
          <div id="iv-answers-list" data-testid="iv-answers-list" class="ivanswers"></div>
          <div class="aiactions">
            <button type="button" id="iv-again-btn" data-testid="iv-again-btn" class="btn solid">New interview, same topic</button>
            <button type="button" id="iv-weak-btn" data-testid="iv-weak-btn" class="btn line">Practise my weak topics</button>
            <a href="#iv-history" id="iv-progress-link" data-testid="iv-progress-link" class="btn line">See my progress</a>
          </div>
        </div>
      </div>
    </section>

    <section class="band" aria-labelledby="iv-history-title" id="iv-history" data-testid="iv-history">
      <div class="wrap">
        <h2 id="iv-history-title">My progress</h2>
        <p class="lead" id="iv-history-empty" data-testid="iv-history-empty">Your interviews will show here, with your scores over time and the topics you are strong and weak in. They are saved in this browser.</p>
        <div id="iv-history-body" hidden>
          <p class="ivtrend" id="iv-trend" data-testid="iv-trend"></p>
          <div class="ivchart" id="iv-chart" data-testid="iv-chart"></div>
          <h3 class="planh">Every interview</h3>
          <div class="tablewrap"><table class="plantable ivtable" id="iv-history-table" data-testid="iv-history-table">
            <thead><tr><th scope="col">Date</th><th scope="col">Interview on</th><th scope="col">Level</th><th scope="col">Score</th><th scope="col">Change</th><th scope="col"><span class="sr">Report</span></th></tr></thead><tbody></tbody>
          </table></div>
          <h3 class="planh">By topic, across all interviews</h3>
          <div class="tablewrap"><table class="plantable ivtable" id="iv-topics-table" data-testid="iv-topics-table">
            <thead><tr><th scope="col">Topic</th><th scope="col">Questions</th><th scope="col">Average</th><th scope="col">How you are doing</th></tr></thead><tbody></tbody>
          </table></div>
          <div class="aiactions"><span class="grow"></span><button type="button" id="iv-clear-btn" data-testid="iv-clear-btn" class="btn line small">Delete my interview history</button></div>
        </div>
      </div>
    </section>'''

html = page(title='Mock interview', desc='Practise interview questions with AI: answer by voice or text, get marks and feedback, and track your progress by topic.',
            active='interview', body=body, gate=True, scripts='  <script type="module" src="../js/interview.js"></script>')
os.makedirs(os.path.join(ROOT, 'interview'), exist_ok=True)
open(os.path.join(ROOT, 'interview', 'index.html'), 'w').write(html)
print('interview/index.html written')
