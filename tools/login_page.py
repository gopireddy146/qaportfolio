#!/usr/bin/env python3
"""Writes login/index.html: the owner's Log in page, and the panel to change the login.
   Run: python tools/login_page.py   (only needed when the header or this page's markup changes)
   The check values live in data/login.json (tools/make_login.py, or the panel on the page)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu_html import header

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EYE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'


def pw_field(prefix, label, auto, hint=''):
    hint_html = f'<p class="hint" id="{prefix}-hint">{hint}</p>' if hint else ''
    described = f'{prefix}-error' + (f' {prefix}-hint' if hint else '')
    return f'''<div class="field">
              <label for="{prefix}-input" id="{prefix}-label">{label}</label>
              <div class="pwbox">
                <input type="password" id="{prefix}-input" data-testid="{prefix}-input" name="{prefix}" autocomplete="{auto}"
                       spellcheck="false" autocapitalize="none" aria-describedby="{described}" aria-invalid="false">
                <button type="button" class="pwshow" id="{prefix}-show-btn" data-testid="{prefix}-show-btn" aria-controls="{prefix}-input" aria-pressed="false">{EYE}<span>Show</span></button>
              </div>
              {hint_html}
              <p class="error" id="{prefix}-error" data-testid="{prefix}-error"></p>
            </div>'''


html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Log in · Gopi Reddy</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Owner login for Gopi Reddy's QA portfolio. Visitors don't need to log in.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/login.css">
</head>
<body id="page-body" data-testid="page-body">
  <a href="#main-content" id="skip-link" data-testid="skip-link" class="skip">Skip to main content</a>
{header('../', on_home=False, active='login')}
  <main id="main-content" data-testid="main-content">
    <section class="band loginband" aria-labelledby="login-title">
      <div class="wrap loginwrap">

        <!-- ========== Log in ========== -->
        <div id="login-screen" data-testid="login-screen">
          <p class="eyebrow">Owner only</p>
          <h1 id="login-title" data-testid="login-title" tabindex="-1">Log in</h1>
          <p class="lead">Log in to edit this portfolio. Visitors don’t need to log in: every page is open to read.</p>

          <form id="login-form" data-testid="login-form" class="card form loginform" novalidate aria-labelledby="login-title">
            <div class="alert" id="login-alert" data-testid="login-alert" role="alert" hidden></div>
            <div class="field">
              <label for="login-username-input" id="login-username-label">Username</label>
              <input type="text" id="login-username-input" data-testid="login-username-input" name="username" autocomplete="username"
                     inputmode="email" spellcheck="false" autocapitalize="none" aria-describedby="login-username-error" aria-invalid="false">
              <p class="error" id="login-username-error" data-testid="login-username-error"></p>
            </div>
            {pw_field('login-password', 'Password', 'current-password')}
            <label class="check" for="login-keep-checkbox"><input type="checkbox" id="login-keep-checkbox" data-testid="login-keep-checkbox" name="keep"> Keep me logged in on this device for 30 days</label>
            <div class="actions">
              <button type="submit" id="login-submit-btn" data-testid="login-submit-btn" class="btn solid full">Log in</button>
            </div>
          </form>
          <p class="loginfoot"><a href="#change" id="login-change-link" data-testid="login-change-link">Forgot the password, or want to change it?</a></p>
        </div>

        <!-- ========== Already logged in ========== -->
        <div id="login-done-screen" data-testid="login-done-screen" hidden>
          <p class="eyebrow">Owner only</p>
          <h1 id="login-done-title" data-testid="login-done-title" tabindex="-1">You’re logged in</h1>
          <p class="lead">On this device you can edit the portfolio. Visitors still see the site as usual.</p>
          <div class="donebtns">
            <a href="../index.html#edit" id="login-edit-link" data-testid="login-edit-link" class="btn solid">Go to Edit portfolio</a>
            <a href="../index.html" id="login-home-link" data-testid="login-home-link" class="btn small">Go to the portfolio</a>
            <button type="button" id="login-logout-btn" data-testid="login-logout-btn" class="btn small" data-logout>Log out</button>
          </div>
          <p class="loginfoot"><a href="#change" id="login-done-change-link" data-testid="login-done-change-link">Change the username or password</a></p>
        </div>

        <!-- ========== Change the login ========== -->
        <div id="change-screen" data-testid="change-screen" hidden>
          <p class="eyebrow">Owner only</p>
          <h1 id="change-title" data-testid="change-title" tabindex="-1">Change the username or password</h1>
          <p class="lead">Your GitHub token proves it’s you, so this works even if you forgot the password. The new login is saved to the site’s repository and starts working in about a minute.</p>

          <form id="change-form" data-testid="change-form" class="card form loginform" novalidate aria-labelledby="change-title">
            <div class="alert" id="change-alert" data-testid="change-alert" role="alert" hidden></div>
            <div class="field">
              <label for="change-username-input" id="change-username-label">New username</label>
              <input type="text" id="change-username-input" data-testid="change-username-input" name="newUsername" autocomplete="username"
                     inputmode="email" spellcheck="false" autocapitalize="none" aria-describedby="change-username-error change-username-hint" aria-invalid="false">
              <p class="hint" id="change-username-hint">Your email works well. Capital letters don’t matter.</p>
              <p class="error" id="change-username-error" data-testid="change-username-error"></p>
            </div>
            {pw_field('change-password', 'New password', 'new-password', 'At least 8 characters. Use one you don’t use anywhere else: this site is public.')}
            {pw_field('change-confirm', 'Type the new password again', 'new-password')}
            {pw_field('change-token', 'GitHub access token', 'off', 'The same token you use for Publish in Edit portfolio.')}
            <p class="hint" id="change-repo-text" data-testid="change-repo-text"></p>
            <div class="actions">
              <button type="submit" id="change-submit-btn" data-testid="change-submit-btn" class="btn solid full">Save the new login</button>
            </div>
          </form>
          <p class="loginfoot"><a href="#" id="change-back-link" data-testid="change-back-link">Back</a></p>
        </div>

      </div>
    </section>
  </main>
  <footer id="site-footer" data-testid="site-footer" class="band dark foot">
    <div class="wrap footrow">
      <p id="footer-copyright-text" data-testid="footer-copyright-text">© 2026 <span id="footer-name-text" data-testid="footer-name-text">Gopi Reddy</span> · Log in</p>
      <ul id="footer-links-list" data-testid="footer-links-list" class="footlinks">
        <li><a href="../index.html" id="footer-home-link" data-testid="footer-home-link">Portfolio</a></li>
      </ul>
    </div>
  </footer>
  <script src="../js/profile-data.js"></script>
  <script src="../js/menu.js"></script>
  <script src="../js/login.js"></script>
</body>
</html>
'''
os.makedirs(os.path.join(ROOT, 'login'), exist_ok=True)
open(os.path.join(ROOT, 'login', 'index.html'), 'w').write(html)
print('login/index.html written')
