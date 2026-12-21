#!/usr/bin/env python3
"""
Builds the Learn section of the portfolio from content/ into static HTML.

    python tools/build.py

Reads
    content/courses.json            the course list (title, summary, parts, tools)
    content/courses/<slug>/*.md     one Markdown file per module, in file-name order
    content/languages.json          the language list
    content/languages/<slug>/*.md   one Markdown file per topic group
    content/notes.json              the paid notes (prices, index, what's inside)
Writes
    courses/index.html, courses/<slug>/index.html, courses/<slug>/<module>.html
    languages/index.html, languages/<slug>/...
    notes/index.html, notes/<slug>.html
    css/code.css                    colours for code blocks

Module front matter (between --- lines at the top of a .md file):
    title:   Module title
    summary: One line shown in lists
    part:    Part name the module belongs to
    minutes: Reading time

Markdown extras:
    !!! example "Real-time example"      boxed notes (example, tip, warning, info, interview)
    [Download Postman](https://...){.dl}  a download button
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu_html import header
from ai_html import ask_panel
import html
import json
import re
from pathlib import Path

import markdown
from pygments.formatters import HtmlFormatter

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / 'content'


def esc(s):
    return html.escape(str(s), quote=True)


def read_md(path):
    text = path.read_text(encoding='utf-8')
    meta = {}
    if text.startswith('---\n'):
        head, text = text[4:].split('\n---\n', 1)
        for line in head.splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                meta[k.strip()] = v.strip()
    return meta, text


def render_md(text):
    md = markdown.Markdown(
        extensions=['extra', 'admonition', 'toc', 'codehilite', 'sane_lists'],
        extension_configs={'codehilite': {'css_class': 'hl', 'guess_lang': False},
                           'toc': {'toc_depth': '2-2'}})
    body = md.convert(text)
    # Checklists: "- [x] item" and "- [ ] item"
    body = body.replace('<li>[x] ', '<li class="done">').replace('<li>[ ] ', '<li class="todo">')
    # Tables scroll sideways on small screens instead of widening the page
    body = re.sub(r'<table>', '<div class="scroll tablewrap"><table>', body)
    body = body.replace('</table>', '</table></div>')
    # Outside links open in a new tab; download buttons get an arrow icon
    body = re.sub(r'<a ([^>]*?)href="(https?://[^"]+)"', r'<a \1href="\2" target="_blank" rel="noopener"', body)
    body = re.sub(r'(<a [^>]*class="dl"[^>]*>)(.*?)(</a>)',
                  r'\1<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>\2</span>\3', body)
    return body, md.toc_tokens


def page(*, title, desc, body, depth, active, search, gate=False, ask=False):
    p = '../' * depth
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} · QA Portfolio</title>
  <meta name="claude:search" content="{esc(search)}">
  <meta name="description" content="{esc(desc)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="{p}css/style.css">
  <link rel="stylesheet" href="{p}css/learn.css">
  <link rel="stylesheet" href="{p}css/code.css">{f'''
  <link rel="stylesheet" href="{p}css/aitools.css">''' if ask else ''}
  <script src="{p}js/auth.js"{' data-gate' if gate else ''}></script>
</head>
<body id="page-body" data-testid="page-body" data-section="{active}">
  <a href="#main-content" id="skip-link" data-testid="skip-link" class="skip">Skip to main content</a>
{header(p, on_home=False, active=active)}
  <main id="main-content" data-testid="main-content">
{body}
  </main>
  <footer id="site-footer" data-testid="site-footer" class="band dark foot">
    <div class="wrap footrow">
      <p id="footer-copyright-text" data-testid="footer-copyright-text">© 2026 <span id="footer-name-text" data-testid="footer-name-text">QA Portfolio</span></p>
      <ul id="footer-links-list" data-testid="footer-links-list" class="footlinks">
        <li><a href="{p}courses/" id="footer-courses-link" data-testid="footer-courses-link">Courses</a></li>
        <li><a href="{p}notes/" id="footer-notes-link" data-testid="footer-notes-link">Notes</a></li>
        <li><a href="{p}index.html" id="footer-home-link" data-testid="footer-home-link">Portfolio</a></li>
      </ul>
    </div>
  </footer>
  <script src="{p}js/profile-data.js"></script>
  <script src="{p}js/menu.js"></script>
  <script src="{p}js/payment-links.js"></script>
  <script src="{p}js/learn.js"></script>{f'''
{ask_panel()}
  <script src="{p}js/voice.js"></script>
  <script type="module" src="{p}js/askai.js"></script>''' if ask else ''}
</body>
</html>
'''


def crumbs(items, depth):
    p = '../' * depth
    parts = []
    for i, (label, href) in enumerate(items):
        if href is None:
            parts.append(f'<li aria-current="page">{esc(label)}</li>')
        else:
            parts.append(f'<li><a href="{p}{href}">{esc(label)}</a></li>')
    return f'<nav class="crumbs" aria-label="Breadcrumb"><ol id="breadcrumb-list" data-testid="breadcrumb-list">{"".join(parts)}</ol></nav>'


def write(rel, text):
    out = ROOT / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(text, encoding='utf-8')


# ---------------------------------------------------------------- courses / languages

def load_track(kind):
    """kind = 'courses' or 'languages'. Returns the list with modules read from Markdown."""
    items = json.loads((CONTENT / f'{kind}.json').read_text(encoding='utf-8'))
    for it in items:
        folder = CONTENT / kind / it['slug']
        it['modules'] = []
        if not folder.is_dir():
            continue
        for i, f in enumerate(sorted(folder.glob('*.md')), 1):
            meta, text = read_md(f)
            slug = re.sub(r'^\d+-', '', f.stem)
            it['modules'].append(dict(meta, n=i, slug=slug, text=text))
    return items


def module_list(track, current, depth, kind, mods=None):
    """Sidebar list of modules grouped by part."""
    p = '../' * depth
    out, part = [], None
    for m in (mods or track['modules']):
        if m.get('part') != part:
            if part is not None:
                out.append('</ol>')
            part = m.get('part')
            out.append(f'<p class="side-part">{esc(part or "")}</p><ol>')
        cur = ' aria-current="page"' if current and m['slug'] == current['slug'] else ''
        out.append(f'<li><a href="{p}{kind}/{track["slug"]}/{m["slug"]}.html" data-testid="side-module-link" data-module="{m["slug"]}"{cur}>'
                   f'<span class="num">{m["n"]}</span><span>{esc(m["title"])}</span></a></li>')
    out.append('</ol>')
    return ''.join(out)


EXTRA_TOPICS = {'practice task': 'Practice task', 'interview questions': 'Interview questions', 'checklist': 'Checklist',
                'what you practised': 'What you practised', 'your turn': 'Your turn (practice)'}


def module_topics(text):
    """Topics a module covers = its H2 headings, without the numbering and the closing extras."""
    _, toc = render_md(text)
    topics, extras = [], []
    for x in toc:
        name = re.sub(r'^\d+\.\s+', '', x['name'])
        if name.lower() in EXTRA_TOPICS:
            extras.append(EXTRA_TOPICS[name.lower()])
        else:
            topics.append(name)
    return topics, extras


def outline_html(t, modules, live):
    """Course outline: each part with what it teaches, each module with the topics inside it."""
    groups = []
    for m in modules:
        if not groups or groups[-1][0] != m.get('part'):
            groups.append((m.get('part'), []))
        groups[-1][1].append(m)
    descs = t.get('parts', {})
    out = []
    for pi, (part, mods) in enumerate(groups, 1):
        rows = []
        for m in mods:
            topics = ''.join(f'<li>{esc(x)}</li>' for x in m['topics'])
            extras = (f'<p class="oextra">Also in this module: {esc(" · ".join(m["extras"]))}</p>' if m.get('extras') else '')
            head = (f'<span class="num">{m["n"]}</span><span class="otext"><b>{esc(m["title"])}</b>'
                    f'<span>{esc(m.get("summary", ""))}</span></span>')
            if live:
                row = (f'<a href="{m["slug"]}.html" data-testid="course-module-link" data-module="{m["slug"]}">{head}'
                       f'<span class="omin">{m.get("minutes", "")} min</span></a>')
            else:
                row = (f'<a href="{m["slug"]}.html" class="orow" data-testid="planned-module" data-module="{m["n"]}">{head}'
                       f'<span class="omin">Being written</span></a>')
            rows.append(f'<li class="omod" id="module-{m["n"]}">{row}<div class="otopics"><p class="otlabel">Topics you will learn</p>'
                        f'<ul data-testid="module-topics-list" data-module="{m["n"]}">{topics}</ul>{extras}</div></li>')
        n_topics = sum(len(m['topics']) for m in mods)
        desc = descs.get(part, '')
        out.append(f'<div class="opart" data-testid="outline-part" data-part="{pi}">'
                   f'<div class="ophead"><h3>{esc(part or "")}</h3><span class="opcount">{len(mods)} modules · {n_topics} topics</span></div>'
                   + (f'<p class="opdesc" data-testid="outline-part-desc">{esc(desc)}</p>' if desc else '')
                   + f'<ol class="olist">{"".join(rows)}</ol></div>')
    return ''.join(out)


def short_title(m):
    """Short module name for chips: the front-matter "short", else the title before a colon."""
    if m.get('short'):
        return m['short']
    return m['title'].split(':')[0].strip()


def planned_modules(t):
    """Modules of a course that is still being written, from the plan in its JSON."""
    mods, n = [], 0
    for part in t.get('plan', []):
        for m in part['modules']:
            n += 1
            slug = re.sub(r'[^a-z0-9]+', '-', m['title'].lower()).strip('-')
            mods.append(dict(m, n=n, part=part['part'], extras=[], slug=slug))
    return mods


def build_track(kind, label):
    tracks = load_track(kind)
    # Catalogue
    cards = []
    for t in tracks:
        n = len(t['modules'])
        live = n > 0
        planned = bool(t.get('plan')) and not live
        mins = sum(int(m.get('minutes', 0) or 0) for m in t['modules'])
        stat = (f'<span class="pill live">{n} {"modules" if kind == "courses" else "lessons"} · about {round(mins / 60)} hours</span>'
                if live else f'<span class="pill soon">{esc(t.get("soon", "Coming soon"))}</span>')
        href = f'{t["slug"]}/' if live or planned else None
        # Chips: every module by name, each opening that module; 5 shown, the rest behind "+N more"
        if live or planned:
            mods = t['modules'] if live else planned_modules(t)
            chips = []
            for i, m in enumerate(mods):
                to = f'{t["slug"]}/{m["slug"]}.html'
                more = ' class="more" hidden' if i >= 5 else ''
                chips.append(f'<li{more}><a href="{to}" data-testid="{kind[:-1]}-topic-link" data-module="{m["n"]}">'
                             f'<span class="cnum">{m["n"]}</span>{esc(short_title(m))}</a></li>')
            extra = len(mods) - 5
            if extra > 0:
                chips.append(f'<li class="morechip"><button type="button" class="morebtn" data-testid="{kind[:-1]}-topics-more-btn" data-{kind[:-1]}="{t["slug"]}" '
                             f'data-more="{extra}" aria-expanded="false" aria-controls="{t["slug"]}-topics">+{extra} more</button></li>')
            bullets = (f'<ul class="tcovers links" id="{t["slug"]}-topics" data-testid="{kind[:-1]}-topics-list" '
                       f'aria-label="{esc(t["title"])} modules">{"".join(chips)}</ul>')
        else:
            bullets = '<ul class="tcovers">' + ''.join(f'<li>{esc(b)}</li>' for b in t.get('covers', [])) + '</ul>'
        go = "Start learning →" if live else "See the full outline →" if planned else "Being written now"
        title = (f'<a href="{href}" data-testid="{kind[:-1]}-title-link">{esc(t["title"])}</a>' if href else esc(t["title"]))
        go_html = (f'<a class="tgo" href="{href}" data-testid="{kind[:-1]}-start-link">{go}</a>' if href
                   else f'<span class="tgo">{go}</span>')
        attr = '' if href else ' aria-disabled="true"'
        cards.append(f'''<article class="tcard" id="{kind}-{t["slug"]}-card" data-testid="{kind[:-1]}-card" data-{kind[:-1]}="{t["slug"]}" data-state="{"live" if live else "soon"}"{attr} style="--c:{t.get("color", "#e8251a")}">
  <span class="tband"><span class="tlevel">{esc(t.get("level", ""))}</span>{stat}</span>
  <h2 class="ttitle">{title}</h2>
  <p class="tsum">{esc(t["summary"])}</p>
  {bullets}
  {go_html}
</article>''')
    intro = {'courses': ('Testing courses, from zero to job-ready',
                         'Free, step-by-step courses that take a complete beginner to the level of an experienced tester: '
                         'every topic with a real-time example from real IT projects, installation guides with download buttons, '
                         'practice tasks and interview questions. Every course stands on its own: start with whichever one you need.'),
             'languages': ('Programming languages for testers',
                           'Each language taught for testing: what a topic is, why a tester needs it, when to use it, '
                           'and how it looks in real Selenium or Playwright code.')}[kind]
    body = f'''<section class="band lhero" aria-labelledby="{kind}-title">
  <div class="wrap">
    {crumbs([("Home", "index.html"), (label, None)], 1)}
    <h1 id="{kind}-title" data-testid="{kind}-title">{esc(intro[0])}</h1>
    <p class="lead">{esc(intro[1])}</p>
  </div>
</section>
<section class="band" aria-label="{label}">
  <div class="wrap"><div class="tgrid" id="{kind}-grid" data-testid="{kind}-grid">{"".join(cards)}</div></div>
</section>'''
    write(f'{kind}/index.html', page(title=label, desc=intro[1], body=body, depth=1, active=kind,
                                     search=f'{label} page of a QA portfolio: {intro[1]}'))

    # Each track
    for t in tracks:
        color = t.get("color", "#e8251a")
        learn = ''.join(f'<li>{esc(x)}</li>' for x in t.get('learn', []))
        who = ''.join(f'<li>{esc(x)}</li>' for x in t.get('who', []))
        about = (f'''<section class="band" aria-label="About this course">
  <div class="wrap two">
    <div><h2 class="h3">What you will be able to do</h2><ul class="ticks">{learn}</ul></div>
    <div><h2 class="h3">Who it is for</h2><ul class="ticks">{who}</ul></div>
  </div>
</section>''' if learn or who else '')
        method = ''.join(f'<li><span class="mstep">{i}</span>{esc(x)}</li>' for i, x in enumerate(t.get('method', []), 1))
        if method:
            about += (f'<section class="band tight" aria-labelledby="method-title"><div class="wrap"><h2 class="h3" id="method-title">How every topic is taught</h2>'
                      f'<p class="outline-intro">Code is never shown alone. Each topic follows the same five steps, so you understand it before you type it.</p>'
                      f'<ol class="method" id="track-method" data-testid="track-method">{method}</ol></div></section>')
        if not t['modules']:
            if not t.get('plan'):
                continue
            plan = planned_modules(t)
            n_topics = sum(len(m['topics']) for m in plan)
            body = f'''<section class="band lhero" aria-labelledby="track-title" style="--c:{color}">
  <div class="wrap">
    {crumbs([("Home", "index.html"), (label, f"{kind}/"), (t["title"], None)], 2)}
    <p class="tlevel big">{esc(t.get("level", ""))}</p>
    <h1 id="track-title" data-testid="track-title">{esc(t["title"])}</h1>
    <p class="lead">{esc(t["summary"])}</p>
    <p class="plannote" id="track-status-text" data-testid="track-status-text"><span class="pill soon">{esc(t.get("soon", "Coming soon"))}</span> The lessons are being written. The full outline below shows every part, module and topic this course will cover.</p>
    <ul class="facts-row" id="track-facts" data-testid="track-facts">
      <li><b>{len(t["plan"])}</b> parts</li><li><b>{len(plan)}</b> modules</li><li><b>{n_topics}</b> topics</li><li><b>Free</b> to read</li>
    </ul>
    <a class="btn solid" href="{plan[0]["slug"]}.html" id="track-start-link" data-testid="track-start-link">Open module 1</a>
  </div>
</section>
{about}
<section class="band panel" aria-labelledby="outline-title">
  <div class="wrap"><h2 id="outline-title" data-testid="outline-title">Course outline</h2>
  <p class="outline-intro">Each part builds on the one before it. Under every module you can see exactly which topics it teaches.</p>
  <div class="outline" id="track-outline" data-testid="track-outline">{outline_html(t, plan, live=False)}</div></div>
</section>'''
            write(f'{kind}/{t["slug"]}/index.html',
                  page(title=t['title'], desc=t['summary'], body=body, depth=2, active=kind,
                       search=f'{t["title"]}: full outline of a free course being written on a QA portfolio. {t["summary"]}'))
            write_lessons(t, plan, kind, label, planned=True)
            continue
        mods = t['modules']
        for m in mods:
            # "topics: a | b | c" in a module's front matter replaces the list taken from its headings
            override = m.get('topics') if isinstance(m.get('topics'), str) else ''
            m['topics'], m['extras'] = module_topics(m['text'])
            if override:
                m['topics'] = [x.strip() for x in override.split(' | ') if x.strip()]
        mins = sum(int(m.get('minutes', 0) or 0) for m in mods)
        n_topics = sum(len(m['topics']) for m in mods)
        body = f'''<section class="band lhero" aria-labelledby="track-title" style="--c:{color}">
  <div class="wrap">
    {crumbs([("Home", "index.html"), (label, f"{kind}/"), (t["title"], None)], 2)}
    <p class="tlevel big">{esc(t.get("level", ""))}</p>
    <h1 id="track-title" data-testid="track-title">{esc(t["title"])}</h1>
    <p class="lead">{esc(t["summary"])}</p>
    <ul class="facts-row" id="track-facts" data-testid="track-facts">
      <li><b>{len(mods)}</b> modules</li><li><b>{n_topics}</b> topics</li><li><b>about {round(mins / 60)}</b> hours of reading</li><li><b>Free</b> to read</li>
    </ul>
    <a class="btn solid" href="{mods[0]["slug"]}.html" id="track-start-link" data-testid="track-start-link">Start with module 1</a>
  </div>
</section>
{about}
<section class="band panel" aria-labelledby="outline-title">
  <div class="wrap"><h2 id="outline-title" data-testid="outline-title">Course outline</h2>
  <p class="outline-intro">Each part builds on the one before it. Under every module you can see exactly which topics it teaches; click a module to open it.</p>
  <div class="outline" id="track-outline" data-testid="track-outline">{outline_html(t, mods, live=True)}</div></div>
</section>'''
        write(f'{kind}/{t["slug"]}/index.html',
              page(title=t['title'], desc=t['summary'], body=body, depth=2, active=kind,
                   search=f'{t["title"]}: a free course on a QA portfolio. {t["summary"]}'))

        write_lessons(t, mods, kind, label)
    return tracks


def planned_lesson_md(t, m):
    """Page text for a module whose lesson is still being written: what it will teach."""
    topics = '\n'.join(f'- {x}' for x in m['topics'])
    steps = '\n'.join(f'{i}. {x}' for i, x in enumerate(t.get('method', []), 1))
    text = (f'!!! info "This lesson is being written"\n'
            f'    Here is everything Module {m["n"]} will teach. The full lesson, with the theory, a real-time example '
            f'and the code for every topic, is being written. Use **Previous** and **Next** at the bottom of the page '
            f'to move through the modules.\n\n'
            f'## Topics in this module\n\n{topics}\n')
    if steps:
        text += f'\n## How each topic will be taught\n\n{steps}\n'
    return text


def write_lessons(t, mods, kind, label, planned=False):
    """One page per module, with the module list beside it and Previous / Next at the bottom."""
    for i, m in enumerate(mods):
        html_body, toc = render_md(planned_lesson_md(t, m) if planned else m['text'])
        prev_m = mods[i - 1] if i > 0 else None
        next_m = mods[i + 1] if i + 1 < len(mods) else None
        in_lesson = ''.join(f'<li><a href="#{x["id"]}">{esc(x["name"])}</a></li>' for x in toc)
        pager = '<nav class="pager" aria-label="Previous and next module">'
        pager += (f'<a href="{prev_m["slug"]}.html" id="lesson-prev-link" data-testid="lesson-prev-link" class="prev"><span>← Previous</span><b>{esc(prev_m["title"])}</b></a>'
                  if prev_m else '<span></span>')
        pager += (f'<a href="{next_m["slug"]}.html" id="lesson-next-link" data-testid="lesson-next-link" class="next"><span>Next →</span><b>{esc(next_m["title"])}</b></a>'
                  if next_m else f'<a href="../" id="lesson-next-link" data-testid="lesson-next-link" class="next"><span>Finished →</span><b>Back to all {label.lower()}</b></a>')
        pager += '</nav>'
        body = f'''<div class="lesson wrap" style="--c:{t.get("color", "#e8251a")}">
  <aside class="side" aria-label="{esc(t["title"])} modules">
    <details class="side-box" id="lesson-modules" data-testid="lesson-modules" open>
      <summary><span>{esc(t["title"])}</span><span class="side-count">{len(mods)} modules</span></summary>
      {module_list(t, m, 2, kind, mods)}
    </details>
  </aside>
  <article class="prose" id="lesson-article" data-testid="lesson-article" data-module="{m["slug"]}">
    {crumbs([("Home", "index.html"), (label, f"{kind}/"), (t["title"], f"{kind}/{t['slug']}/"), (f"Module {m['n']}", None)], 2)}
    <p class="kicker">Module {m["n"]} of {len(mods)} · {esc(m.get("part", ""))} · {"Lesson being written" if planned else f'{m.get("minutes", "")} min read'}</p>
    <h1 id="lesson-title" data-testid="lesson-title">{esc(m["title"])}</h1>
    <p class="lesson-sum">{esc(m.get("summary", ""))}</p>
    {f'<nav class="inlesson" aria-label="In this module"><p>In this module</p><ul id="lesson-toc" data-testid="lesson-toc">{in_lesson}</ul></nav>' if in_lesson else ''}
    <div id="lesson-content" data-testid="lesson-content">
{html_body}
    </div>
    {pager}
  </article>
</div>'''
        write(f'{kind}/{t["slug"]}/{m["slug"]}.html',
              page(title=f'{m["title"]} · {t["title"]}', desc=m.get('summary', ''), body=body, depth=2, active=kind, gate=True, ask=True,
                   search=f'Module {m["n"]} of the free {t["title"]} course: {m["title"]}. {m.get("summary", "")}'))


# ---------------------------------------------------------------- notes

LOCK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'


def build_notes():
    notes = json.loads((CONTENT / 'notes.json').read_text(encoding='utf-8'))
    cards = []
    for n in notes:
        ready = n.get('status') == 'ready'
        cards.append(f'''<a class="ncard" href="{n["slug"]}.html" id="note-{n["slug"]}-card" data-testid="note-card" data-note="{n["slug"]}" data-subject="{esc(n["subject"])}" data-state="{"ready" if ready else "soon"}" style="--c:{n.get("color", "#1d2f4f")}">
  <span class="ncover"><span class="nsub">{esc(n["subject"])}</span><b>{esc(n["title"])}</b><span class="nsize">{esc(n["size"])}</span></span>
  <span class="nbody">
    <span class="nsum">{esc(n["summary"])}</span>
    <span class="nprice">{"" if ready else '<span class="pill soon">Being written</span>'}<span><b>₹{n["read_price"]}</b> read</span><span><b>₹{n["download_price"]}</b> read + download</span></span>
  </span>
</a>''')
        # detail page
        idx = ''.join(
            f'<li><b>{esc(sec["title"])}</b>{"<ol>" + "".join(f"<li>{esc(x)}</li>" for x in sec.get("items", [])) + "</ol>" if sec.get("items") else ""}</li>'
            for sec in n['index'])
        inside = ''.join(f'<li>{esc(x)}</li>' for x in n['inside'])
        status_line = ('' if ready else
                       '<p class="soonline" id="note-status-text" data-testid="note-status-text">These notes are being written. '
                       'You can already pick an option; the notes are sent when they are ready.</p>')
        body = f'''<section class="band lhero" aria-labelledby="note-title" style="--c:{n.get("color", "#1d2f4f")}">
  <div class="wrap notehead">
    {crumbs([("Home", "index.html"), ("Notes", "notes/"), (n["title"], None)], 1)}
    <div class="notegrid">
      <div class="notecover" aria-hidden="true"><span class="nsub">{esc(n["subject"])}</span><b>{esc(n["title"])}</b><span class="nsize">{esc(n["size"])}</span></div>
      <div>
        <p class="tlevel big">{esc(n["subject"])} notes · PDF</p>
        <h1 id="note-title" data-testid="note-title">{esc(n["title"])}</h1>
        <p class="lead">{esc(n["summary"])}</p>
        {status_line}
        <div class="buyrow">
          <button type="button" class="btn solid" id="note-unlock-btn" data-testid="note-unlock-btn" data-note="{n["slug"]}" aria-haspopup="dialog">{LOCK}<span>Unlock the full notes</span></button>
          <span class="from">from <b>₹{n["read_price"]}</b></span>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="band" aria-label="Index and preview">
  <div class="wrap two notes-two">
    <div>
      <h2 class="h3" id="note-index-title">Index</h2>
      <p class="muted">The index is free to read. The pages behind it unlock after payment.</p>
      <ol class="nindex" id="note-index-list" data-testid="note-index-list">{idx}</ol>
    </div>
    <div>
      <h2 class="h3">What you get</h2>
      <ul class="ticks" id="note-inside-list" data-testid="note-inside-list">{inside}</ul>
      <div class="locked" id="note-locked-panel" data-testid="note-locked-panel" data-state="locked">
        <div class="fakepage" aria-hidden="true"><i></i><i></i><i class="s"></i><i></i><i class="s"></i><i></i><i></i><i class="s"></i></div>
        <div class="lockmsg">{LOCK}<b>The full pages are locked</b><span>Unlock to read them online, or to read and download the PDF.</span>
          <button type="button" class="btn small" id="note-unlock-btn-2" data-testid="note-unlock-btn-2" data-note="{n["slug"]}" aria-haspopup="dialog">See prices</button></div>
      </div>
    </div>
  </div>
</section>
<dialog class="buy" id="note-dialog" data-testid="note-dialog" aria-labelledby="note-dialog-title" data-note="{n["slug"]}">
  <div class="dlg-head">
    <h2 id="note-dialog-title" data-testid="note-dialog-title" class="h3">Unlock “{esc(n["title"])}”</h2>
    <button type="button" class="x" id="note-dialog-close-btn" data-testid="note-dialog-close-btn" aria-label="Close">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
  </div>
  <div class="opts">
    <div class="opt" id="note-option-read" data-testid="note-option-read">
      <p class="optname">Read online</p>
      <p class="optprice">₹{n["read_price"]}</p>
      <ul><li>Read every page in your browser</li><li>Private view-only link sent to your email</li><li>No download or print</li></ul>
      <a class="btn solid paylink" id="note-pay-read-link" data-testid="note-pay-read-link" data-note="{n["slug"]}" data-option="read" href="#" target="_blank" rel="noopener">Pay ₹{n["read_price"]}</a>
    </div>
    <div class="opt best" id="note-option-download" data-testid="note-option-download">
      <p class="optname">Read + download <span class="pill live">Best value</span></p>
      <p class="optprice">₹{n["download_price"]}</p>
      <ul><li>Everything in Read online</li><li>The PDF to keep, with bookmarks</li><li>{esc(n.get("extra", "Practice files where included"))}</li></ul>
      <a class="btn solid paylink" id="note-pay-download-link" data-testid="note-pay-download-link" data-note="{n["slug"]}" data-option="download" href="#" target="_blank" rel="noopener">Pay ₹{n["download_price"]}</a>
    </div>
  </div>
  <p class="paynote" id="note-pay-note" data-testid="note-pay-note">Payments are handled by Instamojo (UPI, cards, net banking). After paying, the link or PDF is sent to your email.</p>
</dialog>'''
        write(f'notes/{n["slug"]}.html',
              page(title=f'{n["title"]} notes', desc=n['summary'], body=body, depth=1, active='notes', gate=True,
                   search=f'Paid study notes: {n["title"]} ({n["subject"]}). The index is free; the full PDF unlocks for ₹{n["read_price"]} to read or ₹{n["download_price"]} to read and download.'))

    subjects = []
    for n in notes:
        if n['subject'] not in subjects:
            subjects.append(n['subject'])
    filt = ''.join(f'<button type="button" data-testid="notes-filter-btn" data-filter="{esc(s)}" aria-pressed="false">{esc(s)}</button>' for s in subjects)
    body = f'''<section class="band lhero" aria-labelledby="notes-title">
  <div class="wrap">
    {crumbs([("Home", "index.html"), ("Notes", None)], 1)}
    <h1 id="notes-title" data-testid="notes-title">Study notes</h1>
    <p class="lead">Beginner-friendly notes for testers, written with real-time examples. Open any notes to read the index for free. Unlock to read online, or to read and download the PDF.</p>
  </div>
</section>
<section class="band" aria-label="All notes">
  <div class="wrap">
    <div class="filters notefilters" role="group" aria-label="Filter notes by subject" id="notes-filter-group" data-testid="notes-filter-group">
      <button type="button" data-testid="notes-filter-btn" data-filter="all" aria-pressed="true">All</button>{filt}
    </div>
    <p class="count" id="notes-count-text" data-testid="notes-count-text" aria-live="polite">Showing {len(notes)} of {len(notes)} notes</p>
    <div class="ngrid" id="notes-grid" data-testid="notes-grid">{"".join(cards)}</div>
  </div>
</section>'''
    write('notes/index.html', page(title='Notes', desc='Study notes for testers: index free, full PDF after payment.', body=body,
                                   depth=1, active='notes',
                                   search='Paid study notes for software testers: TypeScript, Playwright, SQL, API testing, Python, Selenium, Java. Index free; unlock to read or download.'))
    return notes


def main():
    (ROOT / 'css' / 'code.css').write_text(
        '/* Code colours (generated by tools/build.py from Pygments "github-dark") */\n'
        + HtmlFormatter(style='github-dark').get_style_defs('.hl'), encoding='utf-8')
    courses = build_track('courses', 'Courses')
    langs = build_track('languages', 'Languages')
    notes = build_notes()
    print('courses:', {c['slug']: len(c['modules']) for c in courses})
    print('languages:', {c['slug']: len(c['modules']) for c in langs})
    print('notes:', len(notes))


if __name__ == '__main__':
    main()
