#!/usr/bin/env python3
"""Writes login/index.html: Log in and Sign up, with the 3D character beside the form.
   Run: python tools/login_page.py   (only needed when this page's markup changes)

   The page has no site header or menu: just the QA Portfolio name at the top.
   js/login.js runs the forms, js/login-character.js the character (Three.js in login/lib/).
   The owner's check values live in data/login.json (tools/make_login.py, or the
   "change with your GitHub token" panel on the page). Accounts for everyone else
   (sign-up, forgot username / password) need the accounts service: see README."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from menu_html import LOGO

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EYE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
BACK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def text_field(prefix, label, auto, *, kind='text', inputmode='', hint='', watch=True, maxlength=''):
    hint_html = f'\n              <p class="hint" id="{prefix}-hint">{hint}</p>' if hint else ''
    described = f'{prefix}-error' + (f' {prefix}-hint' if hint else '')
    im = f' inputmode="{inputmode}"' if inputmode else ''
    ml = f' maxlength="{maxlength}"' if maxlength else ''
    ch = ' data-character="watch"' if watch else ''
    return f'''<div class="field">
              <label for="{prefix}-input" id="{prefix}-label">{label}</label>
              <input type="{kind}" id="{prefix}-input" data-testid="{prefix}-input" name="{prefix}" autocomplete="{auto}"{im}{ml}
                     spellcheck="false" autocapitalize="none" aria-describedby="{described}" aria-invalid="false"{ch}>{hint_html}
              <p class="error" id="{prefix}-error" data-testid="{prefix}-error"></p>
            </div>'''


def pw_field(prefix, label, auto, hint=''):
    hint_html = f'\n              <p class="hint" id="{prefix}-hint">{hint}</p>' if hint else ''
    described = f'{prefix}-error' + (f' {prefix}-hint' if hint else '')
    return f'''<div class="field">
              <label for="{prefix}-input" id="{prefix}-label">{label}</label>
              <div class="pwbox">
                <input type="password" id="{prefix}-input" data-testid="{prefix}-input" name="{prefix}" autocomplete="{auto}"
                       spellcheck="false" autocapitalize="none" aria-describedby="{described}" aria-invalid="false" data-character="secret">
                <button type="button" class="pwshow" id="{prefix}-show-btn" data-testid="{prefix}-show-btn" aria-controls="{prefix}-input" aria-pressed="false">{EYE}<span>Show</span></button>
              </div>{hint_html}
              <p class="error" id="{prefix}-error" data-testid="{prefix}-error"></p>
            </div>'''


def alert(prefix):
    return f'<div class="alert" id="{prefix}-alert" data-testid="{prefix}-alert" role="alert" hidden></div>'


html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Log in · QA Portfolio</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Log in or sign up to QA Portfolio to make and edit your own testing portfolio.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/login.css">
  <script src="../js/auth.js"></script>
</head>
<body id="page-body" data-testid="page-body" class="authpage">
  <a href="#auth-panel" id="skip-link" data-testid="skip-link" class="skip">Skip to the form</a>

  <header class="authtop" id="auth-top" data-testid="auth-top">
    <a href="../index.html" class="authbrand" id="auth-brand-link" data-testid="auth-brand-link" aria-label="QA Portfolio home">
      {LOGO}<span id="auth-brand-text" data-testid="auth-brand-text">QA Portfolio</span>
    </a>
    <a href="../index.html" class="authback" id="auth-back-link" data-testid="auth-back-link">{BACK}<span class="long">Back to the portfolio</span><span class="short">Back</span></a>
  </header>

  <main class="authmain" id="main-content" data-testid="main-content">

    <!-- ========== The character ========== -->
    <section class="authstage" id="login-character" data-testid="login-character" data-mode="idle" aria-label="Animated character">
      <canvas id="login-character-canvas" data-testid="login-character-canvas" aria-hidden="true"></canvas>
      <p class="stagecap" id="login-character-caption" data-testid="login-character-caption" aria-hidden="true">Hi! Log in or sign up.</p>
    </section>

    <!-- ========== The forms ========== -->
    <section class="authpanel" id="auth-panel" data-testid="auth-panel" tabindex="-1">

      <div id="login-screen" data-testid="login-screen">
        <div class="authtabs" role="tablist" aria-label="Log in or sign up" id="auth-tabs" data-testid="auth-tabs">
          <button type="button" role="tab" id="auth-login-tab" data-testid="auth-login-tab" aria-selected="true" aria-controls="auth-login-panel">Log in</button>
          <button type="button" role="tab" id="auth-signup-tab" data-testid="auth-signup-tab" aria-selected="false" aria-controls="auth-signup-panel" tabindex="-1">Sign up</button>
        </div>

        <!-- Log in -->
        <div role="tabpanel" id="auth-login-panel" data-testid="auth-login-panel" aria-labelledby="auth-login-tab">
          <h1 id="login-title" data-testid="login-title" tabindex="-1">Log in</h1>
          <p class="authlead">Welcome back. Log in with your username or email.</p>
          <form id="login-form" data-testid="login-form" class="authform" novalidate aria-labelledby="login-title">
            {alert('login')}
            {text_field('login-username', 'Username or email', 'username', inputmode='email')}
            {pw_field('login-password', 'Password', 'current-password')}
            <div class="authrow">
              <label class="check" for="login-keep-checkbox"><input type="checkbox" id="login-keep-checkbox" data-testid="login-keep-checkbox" name="keep"> Keep me logged in for 30 days</label>
            </div>
            <div class="forgotrow">
              <button type="button" class="textlink" id="login-forgot-username-btn" data-testid="login-forgot-username-btn" aria-haspopup="dialog" aria-controls="forgot-username-dialog">Forgot username?</button>
              <button type="button" class="textlink" id="login-forgot-password-btn" data-testid="login-forgot-password-btn" aria-haspopup="dialog" aria-controls="forgot-password-dialog">Forgot password?</button>
            </div>
            <button type="submit" id="login-submit-btn" data-testid="login-submit-btn" class="btn solid full">Log in</button>
          </form>
          <p class="authswitch">New here? <button type="button" class="textlink" id="login-to-signup-btn" data-testid="login-to-signup-btn">Create an account</button></p>
        </div>

        <!-- Sign up -->
        <div role="tabpanel" id="auth-signup-panel" data-testid="auth-signup-panel" aria-labelledby="auth-signup-tab" hidden>
          <h2 id="signup-title" data-testid="signup-title" class="authh" tabindex="-1">Create your account</h2>
          <p class="authlead">Sign up to make your own portfolio. It starts with sample details that you change to yours.</p>
          <form id="signup-form" data-testid="signup-form" class="authform" novalidate aria-labelledby="signup-title">
            {alert('signup')}
            {text_field('signup-name', 'Full name', 'name', maxlength='60')}
            {text_field('signup-email', 'Email', 'email', kind='email', inputmode='email', hint='We send a link here if you forget your username or password.')}
            {text_field('signup-username', 'Username', 'username', maxlength='20', hint='3 to 20 letters, numbers, dots or underscores. Starts with a letter.')}
            {text_field('signup-confirm-username', 'Confirm username', 'off', maxlength='20')}
            {pw_field('signup-password', 'Password', 'new-password', 'At least 8 characters, with a letter and a number.')}
            {pw_field('signup-confirm-password', 'Confirm password', 'new-password')}
            <button type="submit" id="signup-submit-btn" data-testid="signup-submit-btn" class="btn solid full">Sign up</button>
          </form>
          <p class="authswitch">Already have an account? <button type="button" class="textlink" id="signup-to-login-btn" data-testid="signup-to-login-btn">Log in</button></p>
        </div>
      </div>

      <!-- Already logged in -->
      <div id="login-done-screen" data-testid="login-done-screen" hidden>
        <h1 id="login-done-title" data-testid="login-done-title" tabindex="-1">You’re logged in</h1>
        <p class="authlead">On this device you can edit the portfolio, open the notes and start the courses.</p>
        <div class="donebtns">
          <a href="../index.html#edit" id="login-edit-link" data-testid="login-edit-link" class="btn solid">Go to Edit portfolio</a>
          <a href="../index.html" id="login-home-link" data-testid="login-home-link" class="btn small">Go to the portfolio</a>
          <button type="button" id="login-logout-btn" data-testid="login-logout-btn" class="btn small" data-logout>Log out</button>
        </div>
      </div>

      <!-- Site owner: change the login with the GitHub token -->
      <div id="change-screen" data-testid="change-screen" hidden>
        <h1 id="change-title" data-testid="change-title" tabindex="-1">Change the owner’s login</h1>
        <p class="authlead">For the site owner. Your GitHub token proves it’s you, so this works even if you forgot the password. The new login is saved to the site’s repository and works about a minute later.</p>
        <form id="change-form" data-testid="change-form" class="authform" novalidate aria-labelledby="change-title">
          {alert('change')}
          {text_field('change-username', 'New username', 'username', inputmode='email', hint='Your email works well. Capital letters don’t matter.')}
          {pw_field('change-password', 'New password', 'new-password', 'At least 8 characters. Use one you don’t use anywhere else: this site is public.')}
          {pw_field('change-confirm', 'Type the new password again', 'new-password')}
          {pw_field('change-token', 'GitHub access token', 'off', 'The same token you use for Publish in Edit portfolio.')}
          <p class="hint" id="change-repo-text" data-testid="change-repo-text"></p>
          <button type="submit" id="change-submit-btn" data-testid="change-submit-btn" class="btn solid full">Save the new login</button>
        </form>
        <p class="authswitch"><a href="#" id="change-back-link" data-testid="change-back-link">Back to Log in</a></p>
      </div>

      <p class="ownerlink" id="login-owner-row"><a href="#change" id="login-change-link" data-testid="login-change-link">Site owner? Change the login with your GitHub token</a></p>
    </section>
  </main>

  <!-- ========== Forgot username ========== -->
  <dialog id="forgot-username-dialog" data-testid="forgot-username-dialog" class="authdialog" aria-labelledby="forgot-username-title">
    <form method="dialog" class="dialoghead"><h2 id="forgot-username-title" data-testid="forgot-username-title">Forgot your username?</h2>
      <button class="x" id="forgot-username-close-btn" data-testid="forgot-username-close-btn" aria-label="Close">×</button></form>
    <form id="forgot-username-form" data-testid="forgot-username-form" class="authform" novalidate data-step="email">
      {alert('forgot-username')}
      <div data-step-panel="email">
        <p class="authlead">Enter the email you signed up with. We’ll send you a link; open it and you can choose a new username.</p>
        {text_field('forgot-username-email', 'Email', 'email', kind='email', inputmode='email')}
        <button type="submit" id="forgot-username-send-btn" data-testid="forgot-username-send-btn" class="btn solid full">Send the link</button>
      </div>
      <div data-step-panel="new" hidden>
        <p class="authlead">Choose a new username. You’ll log in with it from now on.</p>
        {text_field('forgot-username-new', 'New username', 'username', maxlength='20', hint='3 to 20 letters, numbers, dots or underscores. Starts with a letter.')}
        {text_field('forgot-username-confirm', 'Confirm new username', 'off', maxlength='20')}
        <button type="submit" id="forgot-username-save-btn" data-testid="forgot-username-save-btn" class="btn solid full">Save the new username</button>
      </div>
    </form>
  </dialog>

  <!-- ========== Forgot password ========== -->
  <dialog id="forgot-password-dialog" data-testid="forgot-password-dialog" class="authdialog" aria-labelledby="forgot-password-title">
    <form method="dialog" class="dialoghead"><h2 id="forgot-password-title" data-testid="forgot-password-title">Forgot your password?</h2>
      <button class="x" id="forgot-password-close-btn" data-testid="forgot-password-close-btn" aria-label="Close">×</button></form>
    <form id="forgot-password-form" data-testid="forgot-password-form" class="authform" novalidate data-step="email">
      {alert('forgot-password')}
      <div data-step-panel="email">
        <p class="authlead">Enter your username or email. We’ll send a link to your email; open it and you can set a new password.</p>
        {text_field('forgot-password-email', 'Username or email', 'username', inputmode='email')}
        <button type="submit" id="forgot-password-send-btn" data-testid="forgot-password-send-btn" class="btn solid full">Send the link</button>
      </div>
      <div data-step-panel="new" hidden>
        <p class="authlead">Set a new password. You’ll log in with it from now on.</p>
        {pw_field('forgot-password-new', 'New password', 'new-password', 'At least 8 characters, with a letter and a number.')}
        {pw_field('forgot-password-confirm', 'Confirm new password', 'new-password')}
        <button type="submit" id="forgot-password-save-btn" data-testid="forgot-password-save-btn" class="btn solid full">Save the new password</button>
      </div>
    </form>
  </dialog>

  <script src="../js/menu.js"></script>
  <script src="../js/login.js"></script>
  <script type="module" src="../js/login-character.js"></script>
</body>
</html>
'''
os.makedirs(os.path.join(ROOT, 'login'), exist_ok=True)
open(os.path.join(ROOT, 'login', 'index.html'), 'w').write(html)
print('login/index.html written')
