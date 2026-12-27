#!/usr/bin/env python3
"""Writes studyplan/index.html: make a day-by-day study plan with AI (type or speak), download as Excel or PDF.
   Run: python tools/studyplan_page.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ai_html import mic_row, page, SPARK

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def select(id_, label, options, default):
    opts = ''.join(f'<option value="{v}"{" selected" if v == default else ""}>{t}</option>' for v, t in options)
    return f'''<div class="field">
            <label for="{id_}">{label}</label>
            <select id="{id_}" data-testid="{id_}" name="{id_}">{opts}</select>
          </div>'''


body = f'''    <section class="band" aria-labelledby="plan-title">
      <div class="wrap">
        <p class="eyebrow">Learn</p>
        <h1 id="plan-title" data-testid="plan-title">Make my study plan</h1>
        <p class="lead">Say or type what you want to learn. You get a day-by-day plan: every day starts with a short revision, then something new to learn, then a task to do, with a revision day at the end of each week. Download it as Excel or PDF.</p>
        <form id="plan-form" data-testid="plan-form" class="aicard" novalidate aria-labelledby="plan-title">
          <div class="alert" id="plan-alert" data-testid="plan-alert" role="alert" hidden></div>
          <div class="field">
            <label for="plan-goal-input" class="aiq">What do you want to learn, and why?</label>
            <p class="hint" id="plan-goal-hint">For example: “Selenium with Java from zero, for a tester job in 3 months. I can study 2 hours a day after work. Give it to me in Excel.” Type it, or press Speak and say it.</p>
            <textarea id="plan-goal-input" data-testid="plan-goal-input" name="goal" rows="4" maxlength="2000" aria-describedby="plan-goal-hint plan-goal-error"></textarea>
            <p class="error" id="plan-goal-error" data-testid="plan-goal-error"></p>
          </div>
          {mic_row('plan', 'plan-goal-input')}
          <div class="aigrid">
          {select('plan-time-select', 'Time each day', [('30', '30 minutes'), ('60', '1 hour'), ('120', '2 hours'), ('180', '3 hours')], '60')}
          {select('plan-weeks-select', 'How long', [('auto', 'Let the AI decide'), ('2', '2 weeks'), ('4', '1 month'), ('8', '2 months'), ('12', '3 months'), ('16', '4 months'), ('24', '6 months')], 'auto')}
          {select('plan-days-select', 'Days a week', [('5', '5 days'), ('6', '6 days'), ('7', '7 days')], '6')}
          {select('plan-level-select', 'Your level', [('new', 'New to it'), ('basics', 'I know the basics'), ('working', 'I already work with it')], 'new')}
          {select('plan-format-select', 'Download as', [('later', 'Decide later'), ('excel', 'Excel (.xlsx)'), ('pdf', 'PDF')], 'later')}
          </div>
          <div class="aiactions"><span class="grow"></span>
            <button type="submit" id="plan-make-btn" data-testid="plan-make-btn" class="btn solid">{SPARK}<span>Make my plan</span></button>
          </div>
          <div class="aibusy" id="plan-busy" data-testid="plan-busy" role="status" hidden></div>
        </form>
      </div>
    </section>

    <section class="band planout" id="plan-result" data-testid="plan-result" aria-labelledby="plan-result-title" hidden>
      <div class="wrap">
        <div class="planhead">
          <p class="eyebrow">Your study plan</p>
          <h2 id="plan-result-title" data-testid="plan-result-title" tabindex="-1"></h2>
          <p class="lead" id="plan-summary" data-testid="plan-summary"></p>
          <p class="planmeta" id="plan-meta" data-testid="plan-meta"></p>
          <div class="aiactions noprint">
            <button type="button" id="plan-excel-btn" data-testid="plan-excel-btn" class="btn solid">Download Excel</button>
            <button type="button" id="plan-pdf-btn" data-testid="plan-pdf-btn" class="btn line">Download PDF</button>
            <button type="button" id="plan-new-btn" data-testid="plan-new-btn" class="btn line">Make a new plan</button>
          </div>
          <p class="hint noprint" id="plan-status" data-testid="plan-status" role="status" aria-live="polite"></p>
        </div>
        <h3 class="planh">Phases</h3>
        <div class="tablewrap"><table class="plantable phases" id="plan-phases-table" data-testid="plan-phases-table">
          <thead><tr><th scope="col">Phase</th><th scope="col">Weeks</th><th scope="col">You’re done when</th></tr></thead><tbody></tbody>
        </table></div>
        <div id="plan-weeks" data-testid="plan-weeks"></div>
      </div>
    </section>'''

html = page(title='Study plan', desc='Make a day-by-day study plan with AI: type or say what you want to learn, then download it as Excel or PDF.',
            active='studyplan', body=body, gate=True,
            scripts='  <script src="../lib/xlsx.mini.min.js"></script>\n  <script src="../js/pdf.js"></script>\n  <script type="module" src="../js/studyplan.js"></script>')
os.makedirs(os.path.join(ROOT, 'studyplan'), exist_ok=True)
open(os.path.join(ROOT, 'studyplan', 'index.html'), 'w').write(html)
print('studyplan/index.html written')
