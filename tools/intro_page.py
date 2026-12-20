#!/usr/bin/env python3
"""Writes intro/index.html: how to answer "Tell me about yourself" (fresher or experienced), with samples,
   and an AI helper that turns your details (typed or spoken) into two answers to pick from.
   Run: python tools/intro_page.py"""
import os, sys
from html import escape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ai_html import mic_row, page, SPARK

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FRESHER = [
    ('Greet and say your name', 'Smile, say your name clearly, and where you are from. Leave out family details unless they ask.',
     'Good morning. My name is Ravi Kumar, and I’m from Hyderabad.'),
    ('Your education', 'Your degree, branch, college and year. Add your marks if they are good.',
     'I finished my B.Tech in Computer Science at JNTU Hyderabad in 2024, with a CGPA of 7.8.'),
    ('Your training and skills', 'The course you took and the skills and tools you learned, the ones the job asks for first.',
     'After college I trained in software testing: manual testing, Selenium with Java, TestNG and SQL.'),
    ('Your projects', 'One or two projects: what you tested, what you did, and a number if you have one.',
     'In my project I tested a shopping website. I wrote 60 test cases, found 12 bugs and logged them in JIRA, and automated the login and cart flows.'),
    ('Your strengths, with proof', 'Two strengths, each with something that shows it. Not “hard-working”, but what you did.',
     'I’m good at finding edge cases, and my trainer used my bug reports as examples for the batch.'),
    ('Why this job, then close', 'Say what you want to do next and why this role fits. End with a line that hands it back.',
     'I’m looking for a QA role where I can learn from a strong team and grow into automation. That’s a little about me.'),
]
EXPERIENCED = [
    ('Name, role and years', 'Start with who you are at work: your role and how long you’ve done it.',
     'I’m Ravi Kumar, a QA engineer with 3 years of experience in web and API testing.'),
    ('Where you work and on what', 'The company and the product or domain, in one line.',
     'At present I work at Bright Retail Solutions on an e-commerce platform used by 200 stores.'),
    ('Your daily work, tools and process', 'How you work in the team: sprints, stories, the kinds of testing, the tools.',
     'I join sprint planning, write test cases from user stories, run functional and regression testing, test APIs in Postman, and automate with Selenium and Java. Bugs go into JIRA.'),
    ('What you achieved, with numbers', 'One or two results. Numbers make them real: time saved, bugs caught, tests automated.',
     'I automated 150 regression tests, which cut a regression cycle from 3 days to 4 hours, and I caught a billing bug before release that would have hit every invoice.'),
    ('Skills you’re adding, and your degree', 'What you’re learning now shows you keep growing. Your degree gets one short line.',
     'Lately I’ve been learning Playwright with TypeScript. I have a B.Tech in Electronics.'),
    ('Why this role, then close', 'Why you want to move, said in a positive way, and why this role fits.',
     'I’m looking for a role with more automation and more ownership of quality, and that’s what drew me to this one.'),
]
TIPS = [
    'Keep it to 1 to 2 minutes. Practise it aloud until it sounds like talking, not reading.',
    'Talk about work: study, skills, projects, results. Family and hobbies only if they ask.',
    'Don’t read out your resume line by line. Pick what matters for this job.',
    'Use your own true details. If you can’t explain something you said, leave it out.',
    'End with a line that hands it back, so the next question comes from what you said.',
]


def steps(prefix, items):
    lis = ''.join(
        f'<li id="{prefix}-step-{i}" data-testid="{prefix}-step-{i}"><div><b>{escape(t)}</b><p>{escape(d)}</p><q>{escape(q)}</q></div></li>'
        for i, (t, d, q) in enumerate(items, 1))
    return f'<ol class="steps" id="{prefix}-steps-list" data-testid="{prefix}-steps-list">{lis}</ol>'


def sample(prefix, items):
    return (f'<h3 class="planh" id="{prefix}-sample-title">The whole answer</h3>'
            f'<p class="sample" id="{prefix}-sample-text" data-testid="{prefix}-sample-text" aria-labelledby="{prefix}-sample-title">'
            f'{escape(" ".join(q for _, _, q in items))}</p>')


body = f'''    <section class="band" aria-labelledby="intro-title">
      <div class="wrap aitools">
        <p class="eyebrow">Career</p>
        <h1 id="intro-title" data-testid="intro-title">Tell me about yourself</h1>
        <p class="lead">The first question in almost every interview. Say these parts in this order, in about a minute and a half. Pick your level to see the order and a sample answer, then let the AI write yours from your own details.</p>

        <div class="aicard">
          <fieldset class="levelpick" id="intro-level-group" data-testid="intro-level-group">
            <legend class="sr">Your level</legend>
            <label for="intro-fresher-radio"><input type="radio" name="intro-level" id="intro-fresher-radio" data-testid="intro-fresher-radio" value="fresher" checked>Fresher</label>
            <label for="intro-experienced-radio"><input type="radio" name="intro-level" id="intro-experienced-radio" data-testid="intro-experienced-radio" value="experienced">Experienced</label>
          </fieldset>
          <div id="intro-fresher-panel" data-testid="intro-fresher-panel">
            <h2 id="intro-fresher-title">If you’re a fresher, say it in this order</h2>
            {steps('intro-fresher', FRESHER)}
            {sample('intro-fresher', FRESHER)}
          </div>
          <div id="intro-experienced-panel" data-testid="intro-experienced-panel" hidden>
            <h2 id="intro-experienced-title">If you have experience, say it in this order</h2>
            {steps('intro-experienced', EXPERIENCED)}
            {sample('intro-experienced', EXPERIENCED)}
          </div>
          <h3 class="planh" id="intro-tips-title">Tips</h3>
          <ul class="tips" id="intro-tips-list" data-testid="intro-tips-list" aria-labelledby="intro-tips-title">{''.join(f'<li>{escape(t)}</li>' for t in TIPS)}</ul>
        </div>
      </div>
    </section>

    <section class="band" aria-labelledby="intro-make-title" id="intro-make">
      <div class="wrap aitools">
        <form id="intro-form" data-testid="intro-form" class="aicard" novalidate aria-labelledby="intro-make-title" data-needs-login="">
          <h2 id="intro-make-title" data-testid="intro-make-title">Make yours with AI</h2>
          <div class="alert" id="intro-alert" data-testid="intro-alert" role="alert" hidden></div>
          <div class="field">
            <label for="intro-details-input" class="aiq">Tell us about yourself</label>
            <p class="hint" id="intro-details-hint">Type it or press Speak, in any order. For example: “I’m a fresher, Ravi Kumar from Hyderabad, B.Tech CSE 2024 with 7.8, did an automation testing course, did 2 projects: an e-commerce site and a banking app.” The AI uses only what you say.</p>
            <textarea id="intro-details-input" data-testid="intro-details-input" name="details" rows="5" maxlength="3000" aria-describedby="intro-details-hint intro-details-error"></textarea>
            <p class="error" id="intro-details-error" data-testid="intro-details-error"></p>
          </div>
          {mic_row('intro', 'intro-details-input')}
          <div class="field">
            <label for="intro-role-input">The job you’re going for <span class="opt">(optional)</span></label>
            <input type="text" id="intro-role-input" data-testid="intro-role-input" name="role" maxlength="80" autocomplete="organization-title" placeholder="e.g. QA Automation Engineer">
          </div>
          <div class="aiactions"><span class="grow"></span>
            <button type="submit" id="intro-make-btn" data-testid="intro-make-btn" class="btn solid">{SPARK}<span>Make 2 answers</span></button>
          </div>
          <div class="aibusy" id="intro-busy" data-testid="intro-busy" role="status" hidden>Writing two answers…</div>

          <div id="intro-result" data-testid="intro-result" hidden>
            <h3 class="planh" id="intro-result-title" tabindex="-1">Pick the one you like</h3>
            <div class="compare">
              <article class="choice" id="intro-option-1-card" data-testid="intro-option-1-card" aria-labelledby="intro-option-1-title">
                <h4 id="intro-option-1-title" data-testid="intro-option-1-title"></h4>
                <span class="aitag" id="intro-option-1-time" data-testid="intro-option-1-time"></span>
                <div class="body" id="intro-option-1-text" data-testid="intro-option-1-text"></div>
                <button type="button" id="intro-option-1-use-btn" data-testid="intro-option-1-use-btn" class="btn solid">Use this one</button>
              </article>
              <article class="choice" id="intro-option-2-card" data-testid="intro-option-2-card" aria-labelledby="intro-option-2-title">
                <h4 id="intro-option-2-title" data-testid="intro-option-2-title"></h4>
                <span class="aitag" id="intro-option-2-time" data-testid="intro-option-2-time"></span>
                <div class="body" id="intro-option-2-text" data-testid="intro-option-2-text"></div>
                <button type="button" id="intro-option-2-use-btn" data-testid="intro-option-2-use-btn" class="btn solid">Use this one</button>
              </article>
            </div>
            <ul class="tips" id="intro-ai-tips" data-testid="intro-ai-tips" hidden></ul>
          </div>

          <div id="intro-final" data-testid="intro-final" class="field" hidden>
            <label for="intro-final-input" class="aiq" id="intro-final-title">Your answer</label>
            <p class="hint" id="intro-final-hint">Change anything so it sounds like you. It stays in this browser.</p>
            <textarea id="intro-final-input" data-testid="intro-final-input" name="final" rows="8" aria-describedby="intro-final-hint"></textarea>
            <div class="aiactions">
              <button type="button" id="intro-copy-btn" data-testid="intro-copy-btn" class="btn line">Copy</button>
              <button type="button" id="intro-read-btn" data-testid="intro-read-btn" class="btn line" aria-pressed="false">Read it aloud</button>
              <span class="grow"></span>
              <span class="micnote" id="intro-final-count" data-testid="intro-final-count" aria-live="polite"></span>
            </div>
            <p class="micnote" id="intro-final-status" data-testid="intro-final-status" role="status" aria-live="polite"></p>
          </div>
        </form>
      </div>
    </section>'''

html = page(title='Tell me about yourself', desc='How to answer “Tell me about yourself” as a fresher or an experienced tester, with samples, and an AI helper that writes two answers from your own details.',
            active='intro', body=body, scripts='  <script type="module" src="../js/intro.js"></script>')
os.makedirs(os.path.join(ROOT, 'intro'), exist_ok=True)
open(os.path.join(ROOT, 'intro', 'index.html'), 'w').write(html)
print('intro/index.html written')
