"""Shared markup for the AI tools: the Speak (voice typing) row and the sparkle icon."""
MIC = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
SPARK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" fill="currentColor"/></svg>'


def mic_row(prefix, target):
    return f'''<div class="microw">
            <button type="button" class="micbtn" id="{prefix}-mic-btn" data-testid="{prefix}-mic-btn" aria-pressed="false" aria-controls="{target}">{MIC}<span>Speak</span></button>
            <select id="{prefix}-lang-select" data-testid="{prefix}-lang-select" aria-label="Language you speak in">
              <option value="en-IN">English</option><option value="te-IN">తెలుగు (Telugu)</option><option value="hi-IN">हिन्दी (Hindi)</option>
            </select>
            <p class="micnote" id="{prefix}-mic-status" data-testid="{prefix}-mic-status" role="status" aria-live="polite"></p>
          </div>'''


def page(*, title, desc, active, body, scripts, gate=False, robots='noindex'):
    """A whole page in a folder one level down (studyplan/, intro/), with the site header and footer."""
    from menu_html import header
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · QA Portfolio</title>
  <meta name="description" content="{desc}">
  <meta name="robots" content="{robots}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/aitools.css">
  <script src="../js/auth.js"{' data-gate' if gate else ''}></script>
</head>
<body id="page-body" data-testid="page-body" class="aipage">
  <a href="#main-content" id="skip-link" data-testid="skip-link" class="skip">Skip to main content</a>
{header('../', on_home=False, active=active)}
  <main id="main-content" data-testid="main-content">
{body}
  </main>
  <footer id="site-footer" data-testid="site-footer" class="band dark foot">
    <div class="wrap footrow">
      <p id="footer-copyright-text" data-testid="footer-copyright-text">© 2026 <span id="footer-name-text" data-testid="footer-name-text">QA Portfolio</span> · {title}</p>
      <ul id="footer-links-list" data-testid="footer-links-list" class="footlinks">
        <li><a href="../index.html" id="footer-home-link" data-testid="footer-home-link">Portfolio</a></li>
        <li><a href="../resume/" id="footer-resume-link" data-testid="footer-resume-link">Resume builder</a></li>
      </ul>
    </div>
  </footer>
  <script src="../js/profile-data.js"></script>
  <script src="../js/menu.js"></script>
  <script src="../js/voice.js"></script>
{scripts}
</body>
</html>
'''
