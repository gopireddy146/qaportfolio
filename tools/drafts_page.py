#!/usr/bin/env python3
"""Writes drafts/index.html: the Drafts folder (public: anyone can open and download).
   Run: python tools/drafts_page.py   (only needed when the header or this page's markup changes)
   The files and drafts/data/manifest.json are made by tools/drafts_build.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu_html import header

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'

html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Drafts · QA Portfolio</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Draft study notes for software testers: Playwright, TypeScript, Python, SQL and API testing. Open the PDFs or download every file.">
  <meta name="claude:search" content="Drafts folder on a QA portfolio: a file browser with folders of study notes for testers. PDFs open in a built-in reader and every PDF and zip can be downloaded.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/drafts.css">
  <script src="../js/auth.js" data-gate></script>
</head>
<body id="page-body" data-testid="page-body">
  <a href="#main-content" id="skip-link" data-testid="skip-link" class="skip">Skip to main content</a>
{header('../', on_home=False, active='drafts')}
  <main id="main-content" data-testid="main-content">

    <!-- ========== The folder ========== -->
    <div id="drafts-open-screen" data-testid="drafts-open-screen">
      <section class="band draftstop" aria-labelledby="drafts-title">
        <div class="wrap">
          <p class="eyebrow">Notes in progress</p>
          <h1 id="drafts-title" data-testid="drafts-title" tabindex="-1">Drafts</h1>
          <p class="lead">My notes folder, checked and updated. Open any PDF right here, or download any file. Every change is listed under the file it belongs to.</p>
          <div class="toprow">
            <div class="figs" id="drafts-figures" data-testid="drafts-figures"></div>
            <div class="topbtns">
              <a class="btn solid" id="drafts-download-all-btn" data-testid="drafts-download-all-btn" download hidden>{DL}<span>Download all files</span><span class="sz" id="drafts-download-all-size"></span></a>
            </div>
          </div>
        </div>
      </section>
      <section class="band browser" aria-label="Files">
        <div class="wrap">
          <nav class="crumbs" aria-label="Folder path" id="drafts-crumbs" data-testid="drafts-crumbs"></nav>
          <ul class="flist" id="drafts-file-list" data-testid="drafts-file-list" aria-live="polite"></ul>
        </div>
      </section>
      <section class="band sum" id="drafts-summary" data-testid="drafts-summary" aria-labelledby="drafts-sum-title" hidden>
        <div class="wrap">
          <h2 id="drafts-sum-title">What I checked and changed</h2>
          <p class="lead">Every note was read against its page on this site, and every practice project was run. The original files are unchanged; these are new copies with the same names and folders.</p>
          <div class="cols" id="drafts-summary-cols"></div>
        </div>
      </section>
    </div>
  </main>

  <dialog id="drafts-viewer" data-testid="drafts-pdf-viewer" class="viewer" aria-labelledby="drafts-viewer-title">
    <div class="vbar">
      <span class="t" id="drafts-viewer-title" data-testid="drafts-pdf-viewer-title"></span>
      <div class="vctl">
        <button type="button" class="vbtn" id="drafts-viewer-prev-btn" data-testid="drafts-pdf-prev-btn" aria-label="Previous page">←</button>
        <span class="pg" id="drafts-viewer-page" data-testid="drafts-pdf-page-text" aria-live="polite"></span>
        <button type="button" class="vbtn" id="drafts-viewer-next-btn" data-testid="drafts-pdf-next-btn" aria-label="Next page">→</button>
        <button type="button" class="vbtn" id="drafts-viewer-out-btn" data-testid="drafts-pdf-zoom-out-btn" aria-label="Zoom out">−</button>
        <button type="button" class="vbtn" id="drafts-viewer-in-btn" data-testid="drafts-pdf-zoom-in-btn" aria-label="Zoom in">+</button>
        <button type="button" class="vbtn" id="drafts-viewer-download-btn" data-testid="drafts-pdf-download-btn" aria-label="Download">{DL}<span class="lg">Download</span></button>
      </div>
      <button type="button" class="vbtn x" id="drafts-viewer-close-btn" data-testid="drafts-pdf-close-btn">Close</button>
    </div>
    <div class="pages" id="drafts-viewer-pages" data-testid="drafts-pdf-pages"></div>
  </dialog>
  <dialog id="drafts-zip-viewer" data-testid="drafts-zip-viewer" class="zipview" aria-labelledby="drafts-zip-title">
    <div class="zhead"><h2 id="drafts-zip-title" data-testid="drafts-zip-title"></h2>
      <button type="button" class="btn small" id="drafts-zip-close-btn" data-testid="drafts-zip-close-btn">Close</button></div>
    <ul class="ztree" id="drafts-zip-tree" data-testid="drafts-zip-tree"></ul>
  </dialog>
  <div class="dtoast" id="drafts-toast" data-testid="drafts-toast" role="status" hidden></div>

  <footer id="site-footer" data-testid="site-footer" class="band dark foot">
    <div class="wrap footrow">
      <p id="footer-copyright-text" data-testid="footer-copyright-text">© 2026 <span id="footer-name-text" data-testid="footer-name-text">QA Portfolio</span> · Drafts</p>
      <ul id="footer-links-list" data-testid="footer-links-list" class="footlinks">
        <li><a href="../index.html" id="footer-home-link" data-testid="footer-home-link">Portfolio</a></li>
        <li><a href="../notes/" id="footer-notes-link" data-testid="footer-notes-link">Notes</a></li>
      </ul>
    </div>
  </footer>

  <script src="../js/profile-data.js"></script>
  <script src="../js/menu.js"></script>
  <script src="../js/drafts.js"></script>
</body>
</html>
'''
os.makedirs(os.path.join(ROOT, 'drafts'), exist_ok=True)
open(os.path.join(ROOT, 'drafts', 'index.html'), 'w').write(html)
print('drafts/index.html written')
