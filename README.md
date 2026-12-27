# Gopi Reddy — Automation Test Engineer Portfolio

Personal portfolio of **Gopi Reddy**, automation test engineer (SDET).
The home page is a short brief (name, role, summary, key skills, selected projects). Everything else opens from the **Menu**: about, skills, experience, projects, contact, a **resume builder**, courses, languages, notes, media and links. All the portfolio content can be **edited on the site** and **published** to the live site.

The site is also built as a **practice target for test automation**: every element has a stable `id` and `data-testid`, so you can point Selenium or Playwright at it and write real tests.

- **Live site:** https://gopireddy146.github.io/qaportfolio/ (after GitHub Pages is turned on, see [Deploy](#deploy-to-github-pages))
- **Email:** gopireddy1426@gmail.com
- **GitHub:** https://github.com/gopireddy146

---

## Contents

1. [What's on the site](#whats-on-the-site)
2. [Home page and menu](#home-page-and-menu)
3. [Editing your portfolio](#editing-your-portfolio)
4. [Log in](#log-in)
5. [Resume builder](#resume-builder)
6. [AI helpers: resume, study plan, Tell me about yourself, Ask AI, mock interview](#ai-helpers-resume-study-plan-tell-me-about-yourself-ask-ai-mock-interview)
7. [Tech stack](#tech-stack)
8. [Project structure](#project-structure)
9. [Run it locally](#run-it-locally)
10. [Deploy to GitHub Pages](#deploy-to-github-pages)
11. [Testing site and live site](#testing-site-and-live-site)
12. [Courses, Languages and Notes](#courses-languages-and-notes)
13. [Selling the notes with Instamojo](#selling-the-notes-with-instamojo)
14. [Drafts](#drafts)
15. [Links: Find me online](#links-find-me-online)
16. [Media: photos and videos](#media-photos-and-videos)
17. [Contact form: how messages reach me](#contact-form-how-messages-reach-me)
18. [Form rules (validation)](#form-rules-validation)
19. [Testing guide: locators and sample tests](#testing-guide-locators-and-sample-tests)
20. [Test scenarios to practise](#test-scenarios-to-practise)
21. [Customising the content](#customising-the-content)
22. [Accessibility and browser support](#accessibility-and-browser-support)
23. [Author](#author)

---

## What's on the site

| Section | What it shows |
|---|---|
| **Home** (the brief) | Photo, name, role, a short description, key skills, **Contact me** and **View my projects**, and the first three projects |
| **About** (`#about`) | About text, testing I cover, roles I'm open to |
| **Skills** (`#skills`) | Skill groups (UI automation, languages, API testing, CI/CD…) |
| **Experience** (`#experience`) | Jobs, newest first, with what I did in each |
| **Projects** (`#projects`) | My projects: only the ones added with **Edit portfolio → Add project** (no made-up samples, no type filters), a count and a details pop-up. With none, the home page hides its project row |
| **Drafts** (`drafts/`) | A folder of draft notes: open the PDFs on the page or download every file |
| **Resume builder** (`resume/`) | ATS-friendly testing resume templates for freshers and experienced testers, a resume check, job-description match and PDF download |
| **Edit portfolio** (`#edit`) | Change every detail above and publish it to the live site |
| **Links** (`#links`) | "Find me online": my profile links (LinkedIn, GitHub, YouTube, Facebook…). Clicking a link opens a pop-up with **Open link** and **Copy link**. An **Add link** button adds more |
| **Media** (`#media`) | Photos and videos in a grid with All / Photos / Videos filters. Clicking one opens a full-screen viewer: previous and next (buttons, arrow keys, swipe, scroll wheel, thumbnail strip), **Download** in the original quality, **Share**, **Full screen**, **Edit**, **Delete**, and for videos the site's own player with a ⋮ menu (Download, Playback speed, Mini player). An **Add media** button adds files in full quality |
| **Contact** (`#contact`) | Contact details and a contact form that emails the message to me |
| **Courses** (`courses/`) | Free courses from zero to job-ready. **Manual Testing: Beginner to Advanced** is live (22 modules); **Selenium with Java** and **Playwright with TypeScript** are being written |
| **Languages** (`languages/`) | Java, TypeScript, JavaScript and Python taught for testers (being written) |
| **Notes** (`notes/`) | Study notes for sale: the index of each is free to read; the full notes unlock for a "Read online" or "Read + download" price |

Each menu item opens its own page (view); nothing else is on screen until you open it. Other features: back-to-top button, light and dark themes (follows the device setting).


## Home page and menu

The home page is only the brief: **photo, name, role, short description, key skills**, the **Contact me** and **View my projects** buttons, and the first three projects with **See all projects**.

Everything else is in the **Menu** (top right on every page, also on the course, notes and resume pages). It opens a side panel:

| Group | Items |
|---|---|
| Portfolio | Home, About, Skills, Experience, Projects, Contact |
| Career | Resume builder |
| Learn | Courses, Languages, Notes |
| More | Media, Links |
| | Edit portfolio |

Each item opens one page at a time; the address shows it (`#about`, `#skills` …), so the browser's Back button and shared links work. The current page is marked in the menu (`aria-current="page"`). A tap outside the panel, ✕, Esc or choosing an item closes it. On a computer the header also has a **Contact me** button.

---

## Editing your portfolio

**Edit portfolio needs a login.** Everyone sees **Edit portfolio** (in the Menu and as a button on the home page); pressing it without logging in opens the Log in page, and after logging in you land on Edit portfolio. Typing `#edit` without logging in opens the Log in page. Details: [Log in](#log-in).

Open **Menu → Edit portfolio**.

**Your details** (one form): photo, name, role, short description (home page), key skills, email, phone, location, LinkedIn, GitHub, about heading and text, testing you cover, roles you're open to. **Save changes** turns on only when something changed and every field is valid (name of at least 2 letters, a valid email, a phone with 7 to 15 digits, web addresses that start with `https://`, added for you if missing). **Undo edits in this form** puts the saved values back. **Change photo** takes a JPG, PNG or WebP photo; it is resized to at most 1200 px for the page. **Use the published photo** undoes it.

**Skills, experience and projects:** switch on **Show edit buttons on the pages**, then open the page from the menu (or the *Edit skills / experience / projects* links). An "Editing is on" bar shows at the top.

| Page | What you can do |
|---|---|
| Skills | Add a skill to a group (several at once with commas; blank and duplicates are refused), delete a skill with × (**Undo** in the message at the bottom), **Add a skill group**, rename a group (pencil), delete a group (bin, press twice) |
| Experience | **Add a job** (title, company, from, to or *I work here now*, points one per line), **Edit**, **Delete** (press twice). Jobs are sorted newest first |
| Projects | **Add a project** (name, type, short description, tools, goal, what you tested, how), **Edit**, **Delete** (press twice). New projects go first, so they show on the home page |

Every change shows at once everywhere (home page, menu pages, header and footer name, page titles) **in this browser**, and is kept after a reload.

### Publish: show the changes to everyone

The **Publish** box says whether you have unpublished changes.

- **Publish to the live site** saves `js/profile-data.js` (and a new photo as `img/profile-<date>.jpg`) to your GitHub repository through the GitHub API. GitHub Pages updates the live site about a minute later.
- It needs a **fine-grained personal access token** that can only write to this repository. Under *GitHub connection*:
  1. Open GitHub → **Settings → Developer settings → Fine-grained tokens → Generate new token**.
  2. **Repository access:** *Only select repositories* → `qaportfolio`.
  3. **Permissions → Repository permissions → Contents: Read and write**. Generate it and paste it into **Access token**.
  4. Repository (`gopireddy146/qaportfolio`) and branch (`main`) are filled in for you.
- The token stays in this browser only: for this tab, or on this device if you tick **Remember the token on this device**. **Forget the token** removes it. Never put the token in a file, a commit or a message.
- Clear messages for a wrong or expired token (401), a token without write access (403), a wrong repository or branch (404), and network problems.
- **Download the data file** is the manual way: it downloads `profile-data.js` (and the new photo). Upload them on GitHub into `js/` and `img/` and commit.
- **Discard my changes** (press twice) goes back to what is published.

Visitors never see your unpublished changes. Anyone can open Edit portfolio, but their changes stay in their own browser: only someone with a token for the repository can publish.

You can also edit `js/profile-data.js` directly on GitHub; the site reads it on every visit.

---

## Log in

**Anyone can read the site without logging in.** The home page opens as usual, with a **Log in** button beside **Menu**. Visitors see a **sample portfolio** ("Your Name", you@example.com, a sample picture): no real person's name, email, phone or photo is shown.

**Doing anything needs a login.** These send a visitor to the Log in page, which says why at the top (for example *Please log in to edit your portfolio. You’ll come straight back after logging in.*), and back to the same place after logging in:

| Needs a login | Open to everyone |
|---|---|
| Course lessons (Start learning, module pages) | Home, About, Skills, Experience, Projects |
| Notes pages and Drafts | Course list and each course's outline |
| Edit portfolio, Add media, Add link | Languages, Notes list |
| Typing in the contact form | Resume builder templates (to look at) |
| Create a resume, choosing a template | Media and Links (to look at) |

A page is locked with `data-gate` on its `js/auth.js` script tag (built by `tools/build.py` for lessons and notes pages, and `tools/drafts_page.py`). An action is locked with `data-needs-login` on the button, link or form; the value, when given, is the page to come back to.

### The Log in page

No site header or menu: the **QA Portfolio** name on top, an animated 3D character on one side (above the form on a phone) and the form on the other, with **Log in** and **Sign up** tabs.

**The character** (`js/login-character.js`, made with Three.js in `login/lib/`):
- Idle, it looks at the pointer and blinks.
- Typing a name, username or email, it turns to the form and its eyes follow the text cursor.
- In any password box it closes its eyes and looks away. Pressing **Show** never lets it peek: its eyes stay closed and it covers them with its hands. Leaving the password box opens its eyes.
- Fields say what they are with `data-character="watch"` or `data-character="secret"`. The stage element `login-character` carries `data-mode` (idle, watch, secret, cover) and `data-eyes` (open, closed) for tests.

**Log in**

| What you type | What the page says |
|---|---|
| Nothing | *Enter your username or email and your password.* (each empty box is marked) |
| A username or email no account uses | *The username is wrong: no account uses it.* (or *The email is wrong…*). Box: *Please enter a valid username or email.* |
| Right username, wrong password | *The password is wrong.* Box: *Please enter the correct password.* |
| Both right | Back to the page that asked for the login, or your portfolio's home page. |

- **Keep me logged in for 30 days:** ticked, the login stays 30 days; not ticked, it ends when the browser closes.
- **Log out:** beside Menu, in the Menu, or on the Log in page.
- **Testing and live sites have separate logins,** even in the same browser.

**Sign up** asks for full name, email, username, confirm username, password and confirm password, and checks each one (username: 3 to 20 letters, numbers, dots or underscores, starting with a letter; password: at least 8 characters with a letter and a number). A taken username or an email already in use is marked on its box. Signing up doesn't log you in: it switches to the Log in tab with *Your account is ready… Log in with your username and password.* and your username filled in.

**Log in** takes the username or the email. An unknown username or email marks the username box (*The username is wrong: no account uses it.*); a wrong password marks the password box (*The password is wrong.*).

**Forgot password?** emails a link. The link opens the Log in page with a pop-up to type the new password twice. **Forgot username?** asks for the email and password of the account, then a new username (typed twice); the portfolio link changes to the new username.

### Accounts and each person's portfolio (Firebase)

Accounts are **Firebase Authentication** (email and password, free) and a **Cloud Firestore** database, project `qaportfolio-ef957`, on the free Spark plan. `js/firebase-config.js` holds the web config (it only names the project, so it is public on purpose); `js/accounts.js` has everything the pages ask of Firebase. `lib/firebase.js` is the Firebase SDK bundled into one file (rebuild: `esbuild tools/firebase-entry.js --bundle --format=esm --minify`).

| In Firestore | Holds | Who can read / write |
|---|---|---|
| `usernames/{username}` | `uid`, `email` | anyone can look one up (to log in with it); you can claim a free one and give up your own |
| `emails/{email}` | `uid` | anyone can look one up (to tell "no account" from "wrong password") |
| `users/{uid}` | name, username, email | only that person |
| `portfolios/{uid}` | `profile`, `username`, `updatedAt` | anyone can read (the share link); only that person can write |

The rules are in `firestore.rules`. **They must be pasted into Firebase console → Firestore → Rules → Publish** (until then sign-up says the database isn't ready).

**Which portfolio the home page shows:**
- **Visitors:** the sample portfolio (`js/profile-data.js`), read-only.
- **`?u=username`** (a person's share link): that person's saved portfolio, read-only. Its contact form works without logging in and sends to the email in their details (FormSubmit asks that person to confirm their email the first time).
- **Logged in:** your own portfolio. A new account starts from the sample with your name and email. Edits show at once and are kept in this browser; **Save to my account** saves them, and everyone with your link sees them. Edit portfolio shows **Your portfolio link** with Copy and Open.

Media and links added with **Add media** / **Add link** are still kept only in the browser that added them.

**Mobile number login** (SMS code) comes later: SMS needs a billing card on the Firebase account.

**What the login protects.** It decides who sees the editing tools and the locked pages, and the Firestore rules decide who can change which portfolio. It is not a lock on the site's files: GitHub Pages serves every file to anyone who knows its address.

**Tests** use the Firebase sign-in emulator (`firebase emulators:start --only auth --project qaportfolio-ef957`) and a stand-in database with the same rules, so they never touch the real project.

### Locators

| Element | `data-testid` |
|---|---|
| Header: Log in / Log out | `nav-login-btn`, `nav-logout-btn-head` |
| Menu: Log in / Edit portfolio / Log out | `nav-login-link`, `nav-edit-link`, `nav-logout-btn` |
| Home page: Edit portfolio button | `hero-edit-portfolio-link` (hidden on someone else's shared portfolio) |
| Tabs | `auth-login-tab`, `auth-signup-tab`, `auth-login-panel`, `auth-signup-panel` |
| Log in | `login-form`, `login-username-input`, `login-password-input`, `login-password-show-btn`, `login-keep-checkbox`, `login-submit-btn`, `login-alert`, `login-username-error`, `login-password-error` |
| Sign up | `signup-form`, `signup-name-input`, `signup-email-input`, `signup-username-input`, `signup-confirm-username-input`, `signup-password-input`, `signup-confirm-password-input`, `signup-submit-btn`, `signup-alert` (each input has a matching `-error`) |
| Forgot pop-ups | `login-forgot-username-btn`, `login-forgot-password-btn`, `forgot-username-dialog`, `forgot-username-email-input`, `forgot-username-password-input`, `forgot-username-new-input`, `forgot-username-confirm-input`, `forgot-password-dialog`, `forgot-password-email-input`, `forgot-password-send-btn`, `forgot-password-new-input`, `forgot-password-confirm-input`, `forgot-password-save-btn` (each pop-up has an `-alert`) |
| Character | `login-character` (`data-mode`, `data-eyes`), `login-character-canvas`, `login-character-caption` |
| Logged-in screen | `login-done-screen`, `login-edit-link`, `login-logout-btn` |
| Your portfolio link (Edit portfolio) | `my-link-card`, `my-link-input`, `my-link-copy-btn`, `my-link-open-link`, `my-link-status` |
| Shared-link notice | `portfolio-notice` |

---

## Resume builder

**Menu → Resume builder** (`resume/`). Resumes are saved in your browser; download a PDF to keep or send one.

### How the templates were designed

They follow what recruiters and applicant tracking systems (ATS) look for:

- **One column, standard headings, no tables, text boxes, photos, icons or graphics.** Parsers read text in order, and columns and tables can scramble it ([Jobscan](https://www.jobscan.co/blog/resume-tables-columns-ats/)).
- **Nothing in page headers or footers**; the contact line is plain text in the page body.
- **A common font** (Arial, Calibri, Georgia, Times New Roman) at 10.5 pt, one font per resume.
- **The first look is short.** Recruiters spent about 7.4 seconds on the first scan in the [Ladders eye-tracking study](https://www.hrdive.com/news/eye-tracking-study-shows-recruiters-look-at-resumes-for-74-seconds/541582/), mostly on titles, companies, dates and education, so those are easy to find.
- **Length:** one page for freshers, at most two for experienced testers.

| Template | For | Section order |
|---|---|---|
| Fresher · Skills first | Beginner: course, internship or training | Summary, Skills, Projects, Internship, Education, Certifications, Achievements, Languages |
| Fresher · Projects first | Beginner: hands-on testing projects | Summary, Projects, Skills, Education, Certifications, Internship, Achievements, Languages |
| Fresher · Navy lines | Beginner who wants the formal navy-lines look (same design as Experienced · Navy lines), one page | Summary, Skills, Academic and training projects, Internship, Education, Certifications, Achievements, Languages |
| Career switcher | Beginner: moving into testing from another job | Summary, Skills, Training and certifications, Projects, Previous experience, Education, Languages |
| Experienced · Classic | 1 to 5 years | Summary, Skills, Experience, Projects, Certifications, Education, Achievements, Languages |
| Experienced · Navy lines | 1 to 3 years: centred navy name in capitals, a thin line between sections, black headings, justified text, skills as a two-column list (label : tools), bold dates on the right (Calibri body, Arial name) | Summary, Professional experience, Skills, Education, Projects, Certifications, Achievements, Languages |
| Automation / SDET | Automation engineers | Summary, Technical skills, Experience, Key projects, Certifications, Education, Achievements |
| Senior / Test lead | 5+ years, leading testers | Summary, Key achievements, Experience, Core skills, Certifications, Education, Languages |

### Using it

1. **Create a resume** → filter **All / Beginner (fresher) / Experienced** → **Use this template**. Your name, email, phone, location and links come from your portfolio; the rest is **sample content to replace**.
2. Fill in the form: personal details, summary, skills, experience, projects, education, certifications, achievements, languages. Required sections are marked. Add, remove (press twice) and move items up and down.
3. **Preview** shows the A4 resume as it will print, with a dashed line where each page starts and "about N pages".
4. **Check** scores the resume (out of 100) and lists what to fix: contact details, a professional email, the job title, LinkedIn, summary length (25 to 90 words), at least 8 skills, testing keywords, projects/education/certification for freshers, dates and points for each job, numbers in your points, points that start with a verb, overlong points, clichés, length, and sample text left in.
5. **Match a job description:** paste a job post to see which of its testing skills your resume mentions and which are missing. Add a missing skill only if you really have it.
6. **Side by side:** on a computer the form and the A4 preview are always side by side. On a phone or tablet the editor starts in **Side by side** (preview on top on a phone, next to the form on a tablet), and the preview jumps to the part you are typing in and marks it for a moment. **Edit**, **Preview** and **Check** still show one at a time.
7. **Download** opens a small menu: **PDF** or **Word (.docx)**. **Word** downloads an editable A4 Word file in the template's font, accent colour and heading style (bullets, right-aligned dates, items kept together), made in the browser with the docx library (`lib/docx/`, loaded only when pressed); it opens in Word and Google Docs. **PDF** downloads an A4 PDF file straight away (made in the browser with pdfmake, `js/pdf.js`, loaded only when pressed). It follows the template's font (Helvetica or Times), accent colour, heading style and alignment, keeps each item on one page, holds real text (ATS can read it) and is named after your name and title. If the PDF maker can't load, the print window opens instead (choose **Save as PDF**).
8. **Copy as text** copies a plain-text version for job-portal forms. **Fill from my portfolio** (press twice) replaces details, summary, skills, experience and projects with your portfolio's.
9. **My resumes:** open, **Duplicate** and **Delete** (press twice); rename a resume in the editor. Switching the template keeps everything you typed.
10. **Make it with AI** (needs a login): see [AI helpers](#ai-helpers-resume-study-plan-tell-me-about-yourself-ask-ai-mock-interview).

---

## AI helpers: resume, study plan, Tell me about yourself, Ask AI, mock interview

Three tools use Google's Gemini through **Firebase AI Logic** (Gemini Developer API), which is free on the Spark plan with no billing account. Every tool takes typing or **Speak** (voice typing in English, Telugu, Hindi or Tamil; Chrome and Edge, also on Android). The AI writes in English and is told never to invent facts: only what the person gave.

| Tool | Where | What it does |
|---|---|---|
| **Make it with AI** | Resume builder, editor (login) | **Answer questions** one at a time (name, fresher or experienced, job wanted, phone, email, city, education, skills, projects, work, courses, anything else; Back and Skip), or **Type or say it all** in one box. The AI sends back two versions side by side: **As you gave it** (your words sorted into the resume) and **Written up by AI**. **Use this one** fills the open resume; change anything after. Tips list facts worth adding. |
| **Study plan** | Menu → Learn → Study plan (`studyplan/`, login) | Say or type what you want to learn; pick time a day, how long, days a week, level and Excel or PDF. You get phases (each with "You're done when …") and a day-by-day table: **revise** (yesterday's topic and an older one) · **learn** · **task** · **Done** tick, with the last day of each week a review day. Time splits 1/6 revise, 1/2 learn, 1/3 task (1 hour = 10 / 30 / 20 min). Ticks and the last plan stay in this browser. **Download Excel** (sheets "Day by day" and "Phases") or **Download PDF** (a PDF file straight away: phases, then a table per week, review days shaded, ticks shown as Yes). If you asked for Excel or PDF, that file downloads on its own and its button comes first. |
| **Ask AI** | Every lesson page (login) | A button in the corner opens a panel beside the lesson (a sheet from the bottom on phones). Ask in English, Telugu, Hindi or Tamil; **Answer in** picks the language, or *The language I ask in*. Technical words stay in English. Select words in the lesson and the button becomes **Ask AI about this**; **Explain** on each code example explains that code line by line. Quick questions: Explain simply, Real-life example, Quiz me. Follow-ups keep the conversation; **Listen** reads an answer aloud in its language; **New chat** clears it. |
| **Mock interview** | Menu → Career (`interview/`, login) | Pick the subject (manual testing, Selenium with Java, Playwright with TypeScript, API testing, SQL, Python, Agile and JIRA, HR questions, or a mixed QA interview), level, 5/8/10 questions and the feedback language. Questions come one at a time (Listen, type or Speak, Skip); an unfinished interview can be carried on after a reload. Then marks out of 10 per answer (skipped = 0), what was good and missing, a better answer, a score out of 100 and how it compares with the last interview on the same subject. **Practise my weak topics** starts a new interview on them. **My progress**: a chart of scores, every interview with its change, and every topic across all interviews (strong 7+, okay 5–7, weak below 5). Saved in this browser per account. |
| **From a job post** | Resume builder → Make it with AI → third tab (login) | Paste the job description or upload it (PDF or screenshot go to the AI as they are; Word .docx and text are read in the browser). Pick fresher or experienced (starts from the open template). The AI makes a starting resume for that job: its skills and tools in its own words, a summary and points that match it. Name, email, phone and every **[ … ]** are placeholders; **Use this draft** fills the resume and puts the job post in the job-match box, and the resume check keeps saying “Replace the sample text” until none are left. |
| **Job match with AI** | Resume builder → Check → Match a job description (login) | **Check with AI** reads the whole job post and the resume: a match score, skills the resume shows, skills it lacks (tick only the ones you really know, then **Add ticked skills**), a summary for this job written only from facts in the resume (**Use this summary**) and what else to change. |
| **Tell me about yourself** | Menu → Career (`intro/`) | Open to read: pick **Fresher** or **Experienced** for the order to say things in (6 steps, an example line for each), a whole sample answer and tips. **Make yours with AI** (login): your details by voice or text, and the job (optional) → two answers, **Short** (about 45–60 s) and **Detailed** (about 90 s), side by side. **Use this one** puts it in a box to edit, **Copy** or **Read it aloud**; it stays in this browser. |

### Switch the AI on (once)

1. [Firebase console](https://console.firebase.google.com/) → project **qaportfolio-ef957** → search **AI Logic** → **Get started**.
2. Choose **Gemini Developer API** → **Enable** / **Continue**, and pick the existing web app (no new config to paste).
3. **App Check** (required: since November 2026 Firebase AI Logic refuses requests without it, with error 401 "Firebase App Check token is invalid"):
   - Google Cloud console, project **qaportfolio-ef957** → search **reCAPTCHA** → enable the API if asked → **Create key**: platform **Web**, domain `gopireddy146.github.io` (never `localhost`), leave **Use checkbox challenge** off → copy the key ID.
   - Firebase console → **Security → App Check → Apps** → the qaportfolio web app → **reCAPTCHA Enterprise** → paste the key → **Save**. Spark plan: no billing needed.
   - Put the key in `RECAPTCHA_KEY` in `js/firebase-config.js` (it is public on purpose). `js/ai.js` then starts App Check with `ReCaptchaEnterpriseProvider` before any AI call; on `localhost` it stays off.

Until it is on, the tools say "The AI helper isn't switched on yet. Please try again later." Other messages cover App Check not set up (401), the free limit, a busy model (5xx, the next model is tried), no internet, and a blocked answer; codes are shown in brackets, e.g. (Error 401).

`js/ai.js` tries models in order (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-flash-latest`, `gemini-2.5-flash`), skips one this project can't use, and remembers the one that worked for the session. Answers are JSON that follows a schema, so the pages never have to guess at free text. A long study plan is made in steps (first the phases, then the days of each phase) so it never comes back cut short.

### Locators

| Element | `data-testid` |
|---|---|
| Resume: Download menu, PDF, Word | `resume-download-btn`, `resume-download-menu`, `resume-pdf-btn`, `resume-word-btn` |
| Resume: open the AI helper / dialog | `resume-ai-btn` / `resume-ai-dialog` |
| Tabs | `resume-ai-ask-tab`, `resume-ai-text-tab` |
| Question, its number, answer box | `resume-ai-question`, `resume-ai-step`, `resume-ai-answer-input` |
| Back, Skip, Next / Make my resume | `resume-ai-back-btn`, `resume-ai-skip-btn`, `resume-ai-next-btn` |
| Type it all, Make | `resume-ai-text-input`, `resume-ai-text-btn` |
| The two versions, Use this one | `resume-ai-mine-preview`, `resume-ai-better-preview`, `resume-ai-use-mine-btn`, `resume-ai-use-better-btn` |
| Message, busy, tips | `resume-ai-alert`, `resume-ai-busy`, `resume-ai-tips` |
| Speak, language, its status (any tool) | `<prefix>-mic-btn`, `<prefix>-lang-select`, `<prefix>-mic-status` with prefix `resume-ai-ask`, `resume-ai-text`, `plan`, `intro` |
| Study plan: request, error, settings | `plan-goal-input`, `plan-goal-error`, `plan-time-select`, `plan-weeks-select`, `plan-days-select`, `plan-level-select`, `plan-format-select` |
| Make my plan, message, busy | `plan-make-btn`, `plan-alert`, `plan-busy` |
| The plan | `plan-result`, `plan-result-title`, `plan-meta`, `plan-phases-table`, `plan-day-<n>-row`, `plan-day-<n>-done-checkbox`, `plan-status` |
| Downloads, new plan | `plan-excel-btn`, `plan-pdf-btn`, `plan-new-btn` |
| Ask AI | `ask-ai-fab`, `ask-ai-panel`, `ask-ai-answer-lang-select`, `ask-ai-input`, `ask-ai-send-btn`, `ask-ai-thread`, `ask-ai-question`, `ask-ai-answer`, `ask-ai-listen-btn`, `ask-ai-context`, `ask-ai-simple-chip`, `ask-ai-example-chip`, `ask-ai-quiz-chip`, `ask-ai-new-btn`, `ask-ai-close-btn`, `ask-ai-alert`, `code-explain-btn` |
| Mock interview: setup | `iv-subject-select`, `iv-level-select`, `iv-count-select`, `iv-feedback-lang-select`, `iv-start-btn`, `iv-resume-btn`, `iv-focus-note`, `iv-alert` |
| Mock interview: questions | `iv-progress`, `iv-q-topic`, `iv-question`, `iv-listen-btn`, `iv-answer-input`, `iv-skip-btn`, `iv-next-btn`, `iv-quit-btn`, `iv-run-alert` |
| Mock interview: report and progress | `iv-score`, `iv-verdict`, `iv-compare`, `iv-strong-list`, `iv-weak-list`, `iv-answer-<n>`, `iv-again-btn`, `iv-weak-btn`, `iv-chart`, `iv-history-row`, `iv-history-open-btn`, `iv-topic-row`, `iv-clear-btn` |
| Job match with AI | `resume-jd-ai-btn`, `resume-jd-ai-score`, `resume-jd-ai-have`, `resume-jd-ai-skill-<n>-checkbox`, `resume-jd-ai-add-btn`, `resume-jd-ai-summary`, `resume-jd-ai-use-summary-btn`, `resume-jd-ai-tips`, `resume-jd-ai-status` |
| Intro: level | `intro-fresher-radio`, `intro-experienced-radio`, `intro-fresher-panel`, `intro-experienced-panel` |
| Steps, sample | `intro-fresher-step-<n>`, `intro-experienced-step-<n>`, `intro-fresher-sample-text`, `intro-experienced-sample-text` |
| Details, job, Make 2 answers | `intro-details-input`, `intro-details-error`, `intro-role-input`, `intro-make-btn` |
| The two answers | `intro-option-1-card`, `intro-option-1-title`, `intro-option-1-time`, `intro-option-1-text`, `intro-option-1-use-btn` (and `-2-`) |
| Your answer | `intro-final-input`, `intro-final-count`, `intro-copy-btn`, `intro-read-btn`, `intro-final-status` |

To test without calling Google, mock `**/firebasevertexai.googleapis.com/**:generateContent` and answer by the first line of the prompt (`TASK: resume`, `TASK: plan-outline`, `TASK: plan-days`, `TASK: intro`, `TASK: ask`, `TASK: interview-questions`, `TASK: interview-grade`, `TASK: jd-match`) with `{"candidates":[{"content":{"parts":[{"text":"<the JSON>"}],"role":"model"},"finishReason":"STOP"}]}`. Speech recognition can be replaced with a small fake class in an init script.

---

## Tech stack

- **HTML, CSS and plain JavaScript**: no framework, no build step, no npm packages
- **Fonts:** Inter and Inter Tight from Google Fonts
- **Contact form delivery:** [FormSubmit](https://formsubmit.co), a free form-to-email service (no account, no server code)
- **Courses and lessons:** written in Markdown, turned into static pages by `tools/build.py` (Python, with the `markdown` and `pygments` packages)
- **Notes payments:** [Instamojo](https://www.instamojo.com) payment links
- **Media added in the browser:** kept in IndexedDB (the browser's own storage), as the original file
- **Editing and publishing:** edits kept in localStorage; publishing uses the [GitHub REST API](https://docs.github.com/en/rest/repos/contents) with a fine-grained token
- **Resumes:** saved in localStorage; PDF through the browser's own print to PDF
- **Hosting:** GitHub Pages (free)

---

## Project structure

```
qaportfolio/
├── index.html                 The portfolio: the brief home page and every menu page (views)
├── resume/index.html          The resume builder (with Make it with AI)
├── studyplan/index.html       Study plan: AI day-by-day plan, Excel and PDF
├── intro/index.html           Tell me about yourself: order, samples, two AI answers
├── interview/index.html       Mock interview: questions, marks, progress by topic
├── login/index.html           Log in and Sign up, with the 3D character
├── login/lib/                 Three.js, used by the character (MIT licence)
├── lib/firebase.js            The Firebase SDK (sign-in and database), bundled into one file
├── lib/firebase-ai.js         The Firebase AI Logic SDK (Gemini), bundled into one file
├── lib/xlsx.mini.min.js       SheetJS, writes the study plan's Excel file (Apache 2.0)
├── lib/pdfmake/               pdfmake 0.3 with the Helvetica and Times fonts: resume and study plan PDFs (MIT)
├── lib/docx/                  docx (the parts used), bundled: the resume as a Word file (MIT)
├── firestore.rules            Who can read and write what in the accounts database
├── drafts/
│   ├── index.html             Drafts: the folder browser
│   ├── notes/, notes.zip      The draft notes, same folders and names (made by tools/drafts_build.py)
│   ├── data/manifest.json     The list of files and what changed
│   └── lib/                   PDF.js, the PDF reader used by Drafts
├── courses/                   Built pages: course list, each course, each module   (generated)
├── languages/                 Built pages: language list                           (generated)
├── notes/                     Built pages: notes list and one page per notes       (generated)
├── content/                   The source you edit
│   ├── courses.json           Course list: title, summary, what you learn, who it's for
│   ├── courses/manual-testing/01-…md … 22-…md   One Markdown file per module
│   ├── languages.json         Language list
│   └── notes.json             Notes: prices, index, what's inside, status
├── tools/
│   ├── build.py               Turns content/ into the courses/, languages/ and notes/ pages
│   ├── menu_html.py           The header and Menu used by every page
│   ├── resume_page.py         Writes resume/index.html
│   ├── drafts_page.py         Writes drafts/index.html
│   ├── login_page.py          Writes login/index.html
│   ├── firebase-entry.js      What lib/firebase.js is bundled from
│   ├── firebase-ai-entry.js   What lib/firebase-ai.js is bundled from
│   ├── studyplan_page.py      Writes studyplan/index.html
│   ├── intro_page.py          Writes intro/index.html
│   ├── interview_page.py      Writes interview/index.html
│   ├── ai_html.py             Shared markup for the AI pages: Speak row, page shell, Ask AI panel
│   └── drafts_build.py        Copies a notes folder into drafts/
├── css/
│   ├── style.css              Portfolio styles, light/dark theme, responsive layout
│   ├── learn.css              Courses, lessons and notes styles
│   ├── resume.css             Resume builder and the printed resume
│   ├── drafts.css             Drafts
│   ├── login.css              Log in
│   ├── aitools.css            The AI helpers: dialog, two-up choices, study plan table
│   └── code.css               Code colours                                         (generated)
├── js/
│   ├── profile-data.js        Your portfolio content: name, role, photo, skills, experience, projects …
│   ├── portfolio.js           Home page, menu pages, editing; shows the sample, a shared portfolio or your own
│   ├── auth.js                The login state and what needs a login (in every page's <head>)
│   ├── menu.js                The Menu panel (every page)
│   ├── firebase-config.js     The Firebase web config (public on purpose), shared by accounts and AI
│   ├── accounts.js            Accounts: sign up, log in, forgot password/username, each person's portfolio (Firebase)
│   ├── ai.js                  The AI helper: askJSON(task, prompt, schema), model fallback, plain error messages
│   ├── voice.js               Speak: voice typing into a text box
│   ├── pdf.js                 Direct PDF and Word downloads (loads pdfmake or docx when needed)
│   ├── resume-ai.js           Resume: Make it with AI
│   ├── studyplan.js           Study plan
│   ├── intro.js               Tell me about yourself
│   ├── interview.js           Mock interview
│   ├── askai.js               Ask AI on lesson pages
│   ├── login.js               Log in, Sign up and the Forgot pop-ups
│   ├── login-character.js     The 3D character on the Log in page
│   ├── main.js                Links section, contact form, back-to-top
│   ├── contact-settings.js    Contact form delivery: Web3Forms access key
│   ├── resume-templates.js    Resume templates, sample content, testing keywords
│   ├── resume.js              Resume builder
│   ├── drafts.js              Drafts: folders, PDF reader, downloads
│   ├── learn.js               Courses and notes: copy buttons, filters, unlock pop-up
│   ├── payment-links.js       Instamojo links for each notes (edit this to start selling)
│   ├── links.js               The links shown to everyone in "Find me online"
│   ├── media.js               Media: grid, viewer, download, share, full screen, mini player, Add media
│   └── media-items.js         The photos and videos shown to everyone in Media
├── media/                     Photo and video files shown to everyone (listed in js/media-items.js)
├── img/
│   ├── sample-portrait.svg    The sample person's picture (home page and Media)
│   └── profile-<date>.jpg     A photo published from Edit portfolio
└── README.md
```

Files marked *generated* are made by `tools/build.py`. Edit `content/`, then build.

---

## Run it locally

Option 1: open `index.html` in a browser.

Option 2 (recommended, behaves like the live site): start a small local server in the project folder.

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

```bash
# Node.js
npx serve .
```

---

## Deploy to GitHub Pages

1. The repository must be **public** (GitHub Pages is free only for public repositories).
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main` and folder `/ (root)`. Click **Save**.
4. After a minute or two the site is live at **https://gopireddy146.github.io/qaportfolio/**.
5. Every new push to `main` updates the live site automatically.

---

## Testing site and live site

Changes are made and checked on a **testing site** first. The **live site** changes only when the owner says "make it live".

| | Repo | Address |
|---|---|---|
| Testing site | `gopireddy146/testingportfolio` | https://gopireddy146.github.io/testingportfolio/ |
| Live site | `gopireddy146/qaportfolio` | https://gopireddy146.github.io/qaportfolio/ (later www.qaportfolio.com) |

Both repos hold **the same code**. On the testing address only (a path starting with `/testingportfolio/`), `js/menu.js` shows a yellow strip ("Testing site: changes here are not live yet"), adds "[Testing]" to the tab title, and asks search engines not to list the page. The live site never shows it.

How a change goes live:

```bash
git remote add testing https://github.com/gopireddy146/testingportfolio.git   # once
git remote add live    https://github.com/gopireddy146/qaportfolio.git        # once

git push testing main      # 1. every change: check it on the testing site
git push live main         # 2. only after "make it live": the same version goes live
```

To switch on the testing site once: in `testingportfolio`, **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.

## Courses, Languages and Notes

### What's live

| Section | Status |
|---|---|
| Manual Testing: Beginner to Advanced | **Live**: 22 modules in 5 parts, about 11 hours of reading |
| Selenium with Java: Zero to Framework | Being written. Its page already shows the **full outline**: 5 parts, 22 modules and every topic |
| Playwright with TypeScript: Zero to Senior | Being written. Its page already shows the **full outline**: 5 parts, 21 modules and every topic |
| Languages: Java, TypeScript, JavaScript, Python | Being written |
| Notes | 8 notes ready to sell, 4 being written |

No course is locked behind another. Each one stands on its own, so a learner can start with Manual Testing, Selenium or Playwright, whichever they need.

### The Manual Testing course

| Part | Modules |
|---|---|
| 1 · Foundations | Before you start (tool setup with download buttons) · What is testing · SDLC · STLC · 7 principles and key terms |
| 2 · Requirements and test design | Requirements, user stories, RTM · Test levels · Functional testing types · Non-functional testing · Test design techniques · Test scenarios and test cases |
| 3 · Planning, execution and defects | Test plan and estimation · Test data and environments · Defect life cycle, severity and priority · Bug reports · Execution, daily status and summary report |
| 4 · Testing in real projects | Agile and Scrum · Web and mobile testing · API testing with Postman · Database testing with SQL |
| 5 · Career | Capstone project (story to sign-off) · Interview preparation |

Every module has: plain-English explanations, real-time examples from real projects (mostly a jewellery billing ERP, plus shopping and banking apps), tables, worked examples, a practice task and interview questions with model answers. Tool setup comes **before** the topics, with download buttons to the official sites. Screenshots and screen recordings use **Scrnli** (Chrome extension and Windows app), set up in Module 1.

### The course outline

Each course page shows a detailed outline so a beginner knows what is coming:

- **Every part** has a short plain-English description of what it teaches, with its number of modules and topics.
- **Every module** lists the topics inside it under *Topics you will learn*. They come from the module's `##` headings (numbering like "1." is removed). *Practice task*, *Interview questions* and *Checklist* are shown on one line as *Also in this module*.
- When the headings are too short to explain a module, add a `topics:` line to its front matter, with topics separated by ` | `. It replaces the list from the headings. Modules 3, 8, 12, 16, 18 and 22 (interview preparation) use this.

On the **Courses** page, each card lists its modules by name. Each name opens that module's page. The first 5 are shown; the rest open with the **+N more** button. The chip uses the module's `short:` name from its front matter, or the part of the title before a colon.

**Coding courses teach theory first, never code alone.** Selenium with Java, Playwright with TypeScript and the Languages follow the same five steps for every topic: (1) the theory in plain words, (2) a real-time example, (3) the code explained line by line, (4) the output and common mistakes, (5) a practice task and interview questions. These steps are listed in `"method"` in `content/courses.json` and shown on the course page.

Part descriptions live in `content/courses.json` under `"parts"`. A course that is still being written gets its outline page from `"plan"`: a list of parts, each with `modules` (`title`, `summary`, `topics`). Its catalogue card then says *See the full outline →*, and every planned module gets its own page listing the topics it will teach, with **Previous** and **Next** at the bottom, so learners can move through the course before the lessons are written. When the first lesson file of that course is added, the real lessons replace the plan automatically.

### Add or change a lesson

1. Edit or add a Markdown file in `content/courses/<course>/`. Files are shown in name order (`01-…`, `02-…`).
2. Start the file with:

   ```markdown
   ---
   title: Module title
   short: Short name for the course card (optional)
   summary: One line shown in the course outline
   part: Part 2 · Requirements and test design
   minutes: 25
   topics: First topic | Second topic | Third topic
   ---
   ```

   The `topics:` line is optional (see *The course outline* above).

3. Extras you can use in the text:

   | Write | You get |
   |---|---|
   | `!!! example "Real-time example"` then indented text | A red example box (also `tip`, `warning`, `info`, `interview`) |
   | `[Download Postman](https://www.postman.com/downloads/){.dl}` | A download button |
   | ` ```sql ` … ` ``` ` | A code block with colours and a Copy button |
   | `- [x] item` | A ticked checklist item |

4. Build and check:

   ```bash
   pip install markdown pygments
   python tools/build.py
   python -m http.server 8000      # open http://localhost:8000/courses/
   ```

5. Commit the changed `content/` files **and** the built pages, then push.

### Notes pages

`content/notes.json` holds each notes' title, subject, prices (`read_price`, `download_price`), the free **index**, "what you get", and `status` (`ready` or `soon`). Only the index and description are on the site. **The full notes are never put in this repository**, because everything here is public.

---

## Selling the notes with Instamojo

GitHub Pages can't take payments or hide pages, so Instamojo takes the payment and delivers the notes.

**For each notes, create two Instamojo products:**

| Product | Price | What Instamojo delivers after payment |
|---|---|---|
| "<Notes name> – Read online" | The `read_price` (e.g. ₹90) | A **view-only Google Drive link** to the PDF |
| "<Notes name> – Read + download" | The `download_price` (e.g. ₹160) | The **PDF file** (plus practice files) |

**Make the read-only link:** upload the PDF to Google Drive → Share → *Anyone with the link: Viewer* → Settings (gear) → untick *"Viewers and commenters can see the option to download, print, and copy"*. Put this link in the "Read online" product's delivery message.

**Connect the buttons:** open `js/payment-links.js` (you can edit it on GitHub in the browser) and paste each product's link:

```js
'sql-for-testers': { read: 'https://imjo.in/AbC123', download: 'https://imjo.in/XyZ789' },
```

Commit. No rebuild is needed. Until a link is filled in, its button says *"Payment link coming soon"* and the pop-up offers buying by email.

To change a price, edit `content/notes.json`, run `python tools/build.py`, update the Instamojo product price to match, and push.

> A view-only link can still be shared by a buyer. Watermarking the PDFs with your name and site helps discourage sharing.

---

## Drafts

**Menu → More → Drafts** opens a folder of draft notes. It opens straight away, with no password. It shows the same folders as the notes folder: PDFs open in a reader on the page, and every PDF and zip downloads, one by one or all at once (**Download all files**). Under each file, *What changed* lists what was added or corrected.

Everything in `drafts/` is public: anyone with the link, or anyone browsing this repo on GitHub, can open and download it.

**To change the files**, keep the notes folder somewhere outside `drafts/`, then from the repo root:

```bash
pip install pypdf          # optional: shows the number of pages of each PDF
python tools/drafts_build.py --notes "/path/to/notes"
git add drafts && git commit -m "Update drafts" && git push
```

It copies the folder into `drafts/<folder name>/` with the same folders and file names, makes `drafts/<folder name>.zip` for **Download all files**, and writes the list to `drafts/data/manifest.json`. The optional `--info file.json` adds the *What changed* notes. The page itself is generated by `python tools/drafts_page.py`; its script is `js/drafts.js`, and the PDF reader is PDF.js in `drafts/lib/`.

| Locator | Element |
|---|---|
| `drafts-folder-link` (+ `data-folder`) | A folder |
| `drafts-crumb-link` | Drafts / notes, in the folder path |
| `drafts-file-row` (+ `data-file`) | A file; inside it `drafts-file-open-btn`, `drafts-file-inside-btn`, `drafts-file-download-btn` |
| `drafts-file-details` / `drafts-file-jump-btn` | What changed / open the PDF at the new pages |
| `drafts-download-all-btn` | Download all files |
| `drafts-pdf-viewer` | The PDF reader (`drafts-pdf-prev-btn`, `drafts-pdf-next-btn`, `drafts-pdf-page-text`, `drafts-pdf-close-btn`) |
| `drafts-zip-viewer` | What's inside a zip |

## Links: Find me online

The **Links** section shows my profiles as cards. Each card shows a coloured initial, the name and the site.

**Clicking a card never opens the link directly.** It opens a pop-up with:

- the full URL,
- **Open link**: opens it in a new tab,
- **Copy link**: copies it to the clipboard (if the browser blocks copying, the URL is selected so it can be copied with Ctrl+C),
- **Remove this link**: only for links added in this browser.

### Add link

The **Add link** button opens a form with two fields:

| Field | Rules |
|---|---|
| **Name of the link** | Required, up to 40 characters, e.g. `LinkedIn` |
| **URL** | Required; must be a web address (`https://` is added if left out); no spaces; no `javascript:` or other non-web links; not already in the list |

Links added with this button are saved **in that browser only** (localStorage), marked "Added in this browser". A website on GitHub Pages has no server, so it can't save a visitor's input for everyone.

### Show a link to every visitor

Add it to `js/links.js` (you can edit it on GitHub in the browser), then commit. No rebuild needed:

```js
window.SITE_LINKS = [
  { name: 'GitHub',   url: 'https://github.com/gopireddy146' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/your-name' },
  { name: 'YouTube',  url: 'https://www.youtube.com/@your-channel' },
  { name: 'Facebook', url: 'https://www.facebook.com/your-page' },
];
```

### Locators

| Element | id / data-testid |
|---|---|
| Add link button | `links-add-btn` |
| Link card | `link-card` with `data-link` (e.g. `github`), `data-site`, `data-source` (`site` or `browser`) |
| Pop-up | `link-dialog`; title `link-dialog-title`; URL `link-dialog-url` |
| Open / Copy / Remove | `link-dialog-open-link`, `link-dialog-copy-btn` (`data-state` idle/copied/selected), `link-dialog-remove-btn` |
| Add link form | `add-link-dialog`, `add-link-name-input`, `add-link-url-input`, `add-link-name-error`, `add-link-url-error`, `add-link-save-btn`, `add-link-cancel-btn` |

---

## Media: photos and videos

The **Media** section shows photos and videos as cards. Each card has a badge with its quality: megapixels for photos (e.g. `12 MP`), resolution and length for videos (e.g. `1080p · 0:05`, `4K · 2:10`). The **All / Photos / Videos** buttons filter the grid and show a count.

### The viewer

Clicking a card opens it on a full-screen dark viewer, sized to fit the screen without cropping. The top bar shows the title and the details: position (`2 of 5`), width × height, quality, length and file size.

| Action | How |
|---|---|
| Previous / next | **‹ ›** buttons, **← →** keys, swipe left or right (on photos **and** videos; the picture follows your finger, and a short drag springs back), drag with the mouse, mouse wheel or trackpad, or a tap on the thumbnail strip at the bottom. It wraps round from the last item to the first |
| **Download** | Downloads the **original file**, byte for byte, with its own name. Nothing is re-encoded, so a 4K video downloads as 4K |
| **Share** | On phones (and browsers that have a system share menu) it opens the device's own share sheet, which lists every app installed that can take it: WhatsApp, Telegram, Gmail, Instagram, Nearby Share/AirDrop and so on. The photo file itself is shared, with its link. Where the browser has no share sheet, a panel shows **WhatsApp, Telegram, Facebook, X, LinkedIn, Email** and **Copy link** |
| **Full screen** (maximise) | Fills the whole screen; press again or **Esc** to come back. Arrow keys still move between items |
| **Mini player** (minimise) | Videos only, in browsers that support picture-in-picture. The video keeps playing in a small floating window while the visitor scrolls the page. The small window's "back to tab" button opens it in the viewer again, still playing; its ✕ stops it |
| **Edit** | Opens the Edit pop-up (below) for this photo or video |
| **Delete** | For every item. The first press turns the button red and asks again; the second press deletes |
| Close | **✕** or **Esc** (Esc first closes an open menu or share list) |

### The video player

Videos use the site's own controls instead of the phone's built-in ones, so they behave the same on every phone and computer:

- **Big ▶ button** in the middle, and a bottom bar with **play/pause**, **mute**, the time (`0:03 / 0:05`), a red **seek bar**, and **⋮**.
- **Tap the video** to play or pause. While a video plays, the controls fade out after a few seconds; on a phone the first tap only brings them back, the next tap pauses.
- **⋮ menu:** **Download** (original file), **Playback speed** (0.25× to 2×), **Mini player**. A tap **anywhere outside the menu closes it**, and that tap does nothing else (it doesn't pause or play the video). Esc also closes it.
- Keys: **Space** or **K** play/pause, **M** mute, **F** full screen, **← →** on the seek bar jump 5 seconds.

### Edit

**Edit** opens a pop-up showing the current file (picture, name, type, size and resolution) with:

| Part | What it does |
|---|---|
| **Title** | Required. Spaces only are not allowed ("Enter a title.") |
| **Change the photo or video** | Optional. Choose a new file to put in its place, in full quality. Same rules as Add media; a wrong file shows the reason, and **Keep the current file** undoes the choice |
| **Save changes** | Turns on only when something has changed and the title is valid |
| **Delete** | Press twice to delete this item |
| **+ Add more photos or videos** | Closes Edit and opens Add media |

**Published items** (from `js/media-items.js`) can be edited and deleted too, but only **in this browser**: other visitors still see the original, and the card says "Changed in this browser". **Restore the original** (in Edit) undoes the changes. A deleted published item leaves a line under the grid, "1 item of the site is deleted in this browser", with **Show them again**. To change or remove a published item for everyone, edit `js/media-items.js`.

Every item shown to everyone has its own link, for example `…/qaportfolio/#media-sample-portrait`. Opening that link opens the viewer on that item.

### Add media

**Add media** opens a pop-up to choose one or many files (or drop them on the box):

- **Photos:** JPEG, PNG, WebP, GIF, AVIF. **Videos:** MP4, WebM, MOV (MOV only if the browser can play it).
- Up to **500 MB per file**. Files that aren't photos or videos, are too large or can't be played are listed with the reason and skipped.
- With one file, an optional **Title** field appears; otherwise the file name is used.
- **Quality is never reduced.** The file is stored exactly as chosen, so the viewer and Download give the full resolution. Only the small grid picture is a reduced copy (640 px wide), so the grid stays fast.
- If the browser doesn't have enough free space, it says how much is needed and how much is free.

Media added this way is saved **in that browser only** (IndexedDB) and marked "Added in this browser". It survives reloads but other visitors don't see it, because a GitHub Pages site has no server to upload to. These items can't be shared as a link either (they have no web address), so Share sends the file itself where the browser allows it, and otherwise says to download it and share the file.

### Show a photo or video to every visitor

1. Put the file in the `media/` folder of the repository (on GitHub: **Add file → Upload files**).
2. Add a line to `js/media-items.js`, then commit. No rebuild needed:

```js
window.SITE_MEDIA = [
  { type: 'image', title: 'Sample profile picture', src: 'img/sample-portrait.svg', width: 698, height: 554, size: 891 },
  { type: 'image', title: 'Team outing', src: 'media/team-outing.jpg', width: 4000, height: 3000 },
  { type: 'video', title: 'Framework demo', src: 'media/framework-demo.mp4', thumb: 'media/framework-demo.jpg',
    width: 1920, height: 1080, duration: 95 },
];
```

`src` is the full-quality file (what Download gives); `thumb` is an optional smaller picture for the grid (for videos, a still frame). `width`, `height`, `duration` (seconds) and `size` (bytes) are optional; they fill in the badges and the details line.

Size limits: GitHub warns above 50 MB and refuses files above **100 MB**, and a GitHub Pages site should stay under 1 GB in total. For longer videos, export MP4 (H.264 + AAC, which plays everywhere) at a sensible bitrate, or post them on YouTube and add the link in **Links**.

### Locators

| Element | id / data-testid |
|---|---|
| Add media button | `media-add-btn` |
| Filters | `media-filter-btn` with `data-filter` (`all`, `image`, `video`) and `aria-pressed` |
| Media card | `media-card` with `data-media` (id), `data-type` (`image`/`video`), `data-source` (`site`/`browser`); published items also have id `media-<id>-card` |
| Viewer | `media-viewer`; full-screen box `media-viewer-box`; title `media-viewer-title`; details `media-viewer-meta`; status `media-viewer-status` |
| Shown item | `media-image` or `media-video` inside `media-frame` |
| Viewer buttons | `media-prev-btn`, `media-next-btn`, `media-download-link`, `media-share-btn`, `media-pip-btn`, `media-fullscreen-btn` (`data-state` on/off), `media-edit-btn`, `media-delete-btn` (`data-state` idle/confirm), `media-viewer-close-btn` |
| Video player | `media-player` (`data-state` paused/playing/ended; class `idle` when the controls are hidden), `media-big-play-btn`, `media-controls`, `media-play-btn`, `media-mute-btn`, `media-time-text`, `media-seek-input` (0 to 1000), `media-more-btn` (`aria-expanded`) |
| ⋮ menu | `media-more-menu`; `media-menu-download-link`, `media-menu-speed-btn`, `media-menu-pip-btn`; speeds `media-speed-option` with `data-speed` and `aria-checked`; `media-menu-back-btn` |
| Edit pop-up | `edit-media-dialog`, `edit-media-thumb`, `edit-media-file-name`, `edit-media-file-meta`, `edit-media-title-input`, `edit-media-title-error`, `edit-media-file-input`, `edit-media-new-file` (`data-state` ok/error), `edit-media-new-file-text`, `edit-media-keep-btn`, `edit-media-site-note`, `edit-media-reset-btn`, `edit-media-error`, `edit-media-save-btn`, `edit-media-cancel-btn`, `edit-media-delete-btn` (`data-state` idle/confirm), `edit-media-add-btn`, `edit-media-close-btn` |
| Deleted published items | `media-hidden-text`, `media-hidden-count-text`, `media-restore-btn` |
| Thumbnail strip | `media-strip`; buttons `media-strip-btn` with `data-media` |
| Share panel | `media-share-panel`; app links `media-share-site-link` with `data-site` (`whatsapp`, `telegram`, `facebook`, `x`, `linkedin`, `email`); `media-copy-link-btn` |
| Add media form | `add-media-dialog`, `add-media-file-input`, `add-media-file-item` (one per chosen file), `add-media-title-input`, `add-media-error`, `add-media-progress`, `add-media-save-btn`, `add-media-cancel-btn` |

Upload in a test with Selenium `sendKeys(path)` on `add-media-file-input`, or Playwright `setInputFiles()`.

---

## Contact form: how messages reach me

When a visitor presses **Send message**:

1. The form checks every field (see [Form rules](#form-rules-validation)).
2. The message is sent to **FormSubmit**, which emails it to **gopireddy1426@gmail.com**.
3. The email contains all the details in a table: name, subject, preferred reply, email or phone and best time to call, and the message.
4. The email's **Reply-To** is the visitor's address, so pressing **Reply** in Gmail answers them directly.
5. A pop-up says **Message sent successfully** (*"Thanks, \<name\>! Your message has reached my inbox."*), and the form clears. **OK** closes it.

**Send never leaves the page and never opens an email app** (Gmail or any other).

### Recommended: Web3Forms (no activation link)

1. Open [web3forms.com](https://web3forms.com), enter **gopireddy1426@gmail.com** and press **Create Access Key**.
2. The access key arrives by email. Put it in `js/contact-settings.js` (`web3formsKey: '…'`) and commit. **Now empty on purpose:** a Web3Forms key sends every message to the key owner's inbox, and each portfolio's messages should reach its own person. With the key empty, the form sends to the email in the portfolio (FormSubmit), so the sample portfolio's messages go to you@example.com, which reaches no one.
3. From then on the form sends through Web3Forms (250 free messages a month). The key is meant to be public: it only lets people send you messages.

With no key in `js/contact-settings.js`, the form uses FormSubmit, below.

### FormSubmit: one-time activation

FormSubmit needs the receiving address to be confirmed once:

1. Open the live site and send yourself one test message.
2. FormSubmit emails **gopireddy1426@gmail.com** an **Activate Form** link. Click it.
3. From then on, every message is delivered to the inbox.

### If a message can't be sent

The visitor stays on the page, everything they typed is kept, **Send** is ready again, and a message under the form says why:

| Cause | Message |
|---|---|
| No internet, or the mail service can't be reached | *Your message couldn't be sent. Check your internet connection and press Send again.* |
| The mail service takes more than 20 seconds | *The mail service is taking too long to answer. Please press Send again in a minute.* |
| FormSubmit not activated yet, or a wrong Web3Forms key | *Your message couldn't be sent yet: this contact form is still being switched on. Please try again a little later.* |
| Any other refusal | *Your message couldn't be sent right now. Please press Send again in a minute.* |

It only says "sent" when FormSubmit confirms it.

### Change the receiving email

The form sends to the address shown in the contact details, which comes from `js/profile-data.js`:

```js
"email": "gopireddy1426@gmail.com",      // js/profile-data.js
```

Or change **Email** in **Menu → Edit portfolio** and publish. Then repeat the one-time activation for the new address.

---

## Form rules (validation)

**Send message stays visible but disabled until every required field is filled in correctly.** A hint under it says *"Fill in every field marked \* to enable Send message."* **Clear** empties the form and disables Send again.

| Field | Rule |
|---|---|
| **Full name** \* | 2 to 60 characters |
| **Subject** \* | Choose one: Job opportunity, Freelance project, Framework review, Something else |
| **Preferred reply** \* | Email or Phone call. Each choice shows its own fields |
| **Email** \* (reply by email) | Valid format like `name@company.com`, up to 100 characters |
| **Country** \* (phone) | Searchable list: type a country name, code (IN) or dial code (91) |
| **Mobile number** \* (phone) | Digits 0–9 only, length set by the country (below) |
| **Preferred date** \* (phone) | Wheel picker; today up to 90 days ahead |
| **Preferred time** \* (phone) | From and To, each as hour, minutes (5-minute steps) and AM/PM |
| **Message** \* | Any text up to 500 characters; cannot be blank or only spaces |

### Mobile number

- Letters, spaces, `+`, `-`, `.` and other symbols are blocked as you type.
- You cannot type more digits than the selected country allows (India: 10).
- Pasting `+91 98765 43210` or `098765 43210` is cleaned to `9876543210`.
- Changing the country trims the number to the new length.
- For the countries below, a number starting with `0` shows *"Leave out the leading 0."*
- The `maxlength`, `data-min-digits` and `data-max-digits` attributes update with the country, so tests can assert them.

| Digits | Countries |
|---|---|
| 8 | Singapore, Qatar, Kuwait, Oman, Bahrain, Hong Kong |
| 9 | Australia, UAE, Saudi Arabia, Sri Lanka, France, Spain, Netherlands, Ireland, South Africa, Kenya, Thailand, Vietnam |
| 10 | India, United States, Canada (and every +1 country), United Kingdom, Pakistan, Bangladesh, Nepal, Japan, Mexico, Nigeria, Philippines, Russia, Kazakhstan, Türkiye, Egypt |
| 11 | China, Brazil |
| 9–10 | Italy, Malaysia, South Korea |
| 10–11 | Germany |
| 8–10 | New Zealand |
| 9–12 | Indonesia |
| 6–14 | Any other country, or no country chosen yet |

### Preferred date (wheel picker)

- Click the date field to open a **Day · Month · Year** wheel picker.
- Pick by dragging a wheel with the mouse, scrolling, clicking a row, or the keyboard (↑ ↓, Page Up/Down, Home, End, Enter to select, Esc to close).
- Only dates from **today to 90 days ahead** can be chosen. Other rows are faded (`aria-disabled="true"`); scrolling onto one springs back to the nearest allowed date.
- **Select** is light grey until you hover it, then turns red.
- The field shows `dd-mm-yyyy`; the hidden field `callDate` holds `yyyy-mm-dd`.

### Preferred time

- Times are in the visitor's own time zone (shown under the fields).
- The end time must be at least **15 minutes** after the start.
- If the date is today, the start must be later than now.
- Options that can't work are greyed out: past times for today, end times too close to the start, and starts after 11:40 PM.

---

## Testing guide: locators and sample tests

### Locator rules used on every element

1. **Unique element:** `id` and `data-testid` are the same value, e.g. `contact-submit-btn`.
2. **Repeated element:** shared `data-testid` plus a key, e.g. `data-testid="project-card"` with `data-project="bdd"`.
3. **Naming pattern:** `section-name-type`, e.g. `contact-email-input`, `nav-projects-link`.
   Types: `link, btn, input, select, textarea, radio, error, card, title, text, list, tab, panel, dialog, status`.
4. **Form fields:** `id` + `name` + a label + `aria-describedby` pointing at the field's `…-error` element.
5. **State is readable:** `aria-expanded`, `aria-pressed`, `aria-selected`, `aria-invalid`, `aria-disabled`, `data-state`, `disabled`, `hidden`.
6. **CSS classes are for styling only.** Never use them as locators.

Locator priority I follow: **id → data-testid → name → short CSS → XPath (last resort)**.

### Key locators

| Element | id / data-testid | Notes |
|---|---|---|
| Menu button | `nav-menu-toggle-btn` | `aria-expanded` true/false; opens `site-menu-dialog` |
| Menu link (Projects) | `nav-projects-link` | `data-view`; `aria-current="page"` on the open page; also `nav-home-link`, `nav-resume-link`, `nav-edit-link` … |
| Menu close | `site-menu-close-btn` | |
| A page (view) | `section[data-view="projects"]` | only the open one is not `hidden` |
| Home: name, role, description | `hero-name-title`, `hero-role-value`, `hero-summary-text` | key skills: `hero-stack-item` |
| Home project card | `home-project-card` | `data-project` |
| Project card (any) | `project-card` | `data-project`, `data-category` |
| Project count | `projects-count-text` | e.g. "Showing 5 of 5 projects" |
| Project details button | `project-details-btn` | opens `project-dialog` |
| Edit mode switch | `edit-mode-checkbox` | bar: `edit-mode-bar`, `edit-mode-off-btn` |
| Skills editing | `skill-add-input`, `skill-add-btn`, `skill-add-error`, `skill-delete-btn`, `skills-add-group-btn`, `skill-group-rename-btn`, `skill-group-delete-btn` | `data-group`, `data-skill`, `data-state` |
| Job / project editing | `experience-add-btn`, `experience-edit-btn`, `experience-delete-btn`, `job-dialog` (`job-title-input` …); `projects-add-btn`, `project-edit-btn`, `project-delete-btn`, `project-edit-dialog` (`project-name-input` …) | delete buttons: `data-state` idle/confirm |
| Profile form | `profile-form`, `profile-name-input` … `profile-open-to-input`, `profile-photo-input`, `profile-save-btn`, `profile-undo-btn`, `profile-status` | errors: `profile-<field>-error` |
| Publish | `publish-card` (`data-state` clean/dirty/waiting), `publish-btn`, `publish-download-btn`, `publish-discard-btn`, `publish-status`, `github-repo-input`, `github-branch-input`, `github-token-input`, `github-remember-checkbox` | |
| Undo message | `edit-toast`, `edit-toast-text`, `edit-toast-undo-btn` | |
| Resume builder | `resume-new-link`, `resume-filter-btn` (`data-filter`), `resume-template-card` (`data-template`, `data-level`), `resume-template-use-btn`, `resume-card`, `resume-open-link`, `resume-duplicate-btn`, `resume-delete-btn` | |
| Resume editor | `resume-name-input`, `resume-template-select`, `resume-fill-btn`, `resume-copy-btn`, `resume-pdf-btn`, `resume-pane-btn` (`data-pane`), form fields `rf-personal-name`, `rf-summary`, `rf-experience-0-role` …, `rf-add-experience-btn`, `rf-remove-btn`, `rf-up-btn`, `rf-down-btn` | |
| Resume preview and check | `resume-paper`, `resume-pages-text` (`data-pages`), `resume-score-text`, `resume-check-item` (`data-check`, `data-state` pass/fail), `resume-jd-input`, `resume-match-text` (`data-percent`), `resume-match-found-item`, `resume-match-missing-item` | |
| Full name | `contact-name-input` | error: `contact-name-error` |
| Subject | `contact-subject-select` | values: `job`, `freelance`, `framework`, `other` |
| Reply by email / phone | `contact-reply-email-radio`, `contact-reply-phone-radio` | |
| Email | `contact-email-input` | inside `contact-email-panel` |
| Country button | `contact-country-btn` | `data-value` = ISO code |
| Country search | `contact-country-search-input` | |
| Country option | `contact-country-option` | `data-code="IN"`, `data-dial="+91"` |
| Dial code | `contact-dial-code-text` | e.g. `+91` |
| Mobile number | `contact-phone-input` | `maxlength`, `data-max-digits` |
| Date field | `contact-call-date-btn` | `data-value` = `yyyy-mm-dd` |
| Date wheels | `contact-date-day-wheel`, `contact-date-month-wheel`, `contact-date-year-wheel` | |
| Date wheel row | `contact-date-day-option` (month, year alike) | `data-value`, `aria-selected`, `aria-disabled` |
| Date Select button | `contact-date-select-btn` | |
| Chosen date (hidden) | `contact-call-date-input` | `name="callDate"` |
| From / To time | `contact-time-from-hour-select`, `…-minute-select`, `…-period-select` (and `to`) | |
| Message | `contact-message-textarea` | counter: `contact-message-count-text` |
| Send button | `contact-submit-btn` | `disabled` until valid; `data-state` enabled/disabled/sending |
| Send hint | `contact-submit-hint` | hidden when Send is enabled |
| Clear button | `contact-reset-btn` | |
| Form status | `contact-status` | `data-state`: `sending`, `success` (sent), `error` (not sent, or fields to fix) |
| Sent pop-up | `contact-sent-dialog` | `contact-sent-title` ("Message sent successfully"), `contact-sent-text`, `contact-sent-ok-btn` |

### Sample test: Selenium (Java, TestNG style page object)

```java
public class ContactPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    public ContactPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public ContactPage fillBasics(String name, String topic, String text) {
        driver.findElement(By.id("contact-name-input")).sendKeys(name);
        new Select(driver.findElement(By.id("contact-subject-select"))).selectByVisibleText(topic);
        driver.findElement(By.id("contact-message-textarea")).sendKeys(text);
        return this;
    }

    public ContactPage replyByPhone(String search, String isoCode, String mobile) {
        driver.findElement(By.id("contact-reply-phone-radio")).click();
        wait.until(ExpectedConditions.elementToBeClickable(By.id("contact-country-btn"))).click();
        driver.findElement(By.id("contact-country-search-input")).sendKeys(search);
        By option = By.cssSelector("[data-testid='contact-country-option'][data-code='" + isoCode + "']");
        wait.until(ExpectedConditions.elementToBeClickable(option)).click();
        driver.findElement(By.id("contact-phone-input")).sendKeys(mobile);
        return this;
    }

    public ContactPage callOn(LocalDate date) {
        driver.findElement(By.id("contact-call-date-btn")).click();
        pick("year", date.getYear());
        pick("month", date.getMonthValue());
        pick("day", date.getDayOfMonth());
        driver.findElement(By.id("contact-date-select-btn")).click();
        return this;
    }

    private void pick(String wheel, int value) {
        By row = By.cssSelector("[data-testid='contact-date-" + wheel + "-option'][data-value='" + value + "']");
        wait.until(ExpectedConditions.elementToBeClickable(row)).click();
        wait.until(ExpectedConditions.attributeToBe(row, "aria-selected", "true"));
    }

    public ContactPage between(String fromH, String fromM, String fromP, String toH, String toM, String toP) {
        select("from", fromH, fromM, fromP);
        select("to", toH, toM, toP);
        return this;
    }

    private void select(String part, String h, String m, String p) {
        new Select(driver.findElement(By.id("contact-time-" + part + "-hour-select"))).selectByValue(h);
        new Select(driver.findElement(By.id("contact-time-" + part + "-minute-select"))).selectByValue(m);
        new Select(driver.findElement(By.id("contact-time-" + part + "-period-select"))).selectByValue(p);
    }

    public String submit() {
        wait.until(ExpectedConditions.elementToBeClickable(By.id("contact-submit-btn"))).click();
        By status = By.id("contact-status");
        wait.until(d -> !d.findElement(status).getAttribute("data-state").matches("idle|sending"));
        return driver.findElement(status).getText();
    }
}

// new ContactPage(driver)
//     .fillBasics("Test User", "Job opportunity", "Hello, I would like to talk about a QA role.")
//     .replyByPhone("ind", "IN", "9876543210")
//     .callOn(LocalDate.now().plusDays(1))
//     .between("10", "00", "AM", "11", "30", "AM")
//     .submit();
```

### Sample test: Playwright (TypeScript)

```ts
import { test, expect } from '@playwright/test';

test('Send stays disabled until the form is complete', async ({ page }) => {
  await page.goto('/#contact');
  const send = page.getByTestId('contact-submit-btn');
  await expect(send).toBeDisabled();

  await page.getByTestId('contact-name-input').fill('Test User');
  await page.getByTestId('contact-subject-select').selectOption('job');
  await page.getByTestId('contact-reply-email-radio').check();
  await page.getByTestId('contact-email-input').fill('test.user@example.com');
  await page.getByTestId('contact-message-textarea').fill('Hello!');
  await expect(send).toBeEnabled();
});

test('mobile number follows the country length', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByTestId('contact-reply-phone-radio').check();
  await page.getByTestId('contact-country-btn').click();
  await page.getByTestId('contact-country-search-input').fill('ind');
  await page.locator('[data-testid="contact-country-option"][data-code="IN"]').click();

  const phone = page.getByTestId('contact-phone-input');
  await expect(phone).toHaveAttribute('maxlength', '10');
  await phone.pressSequentially('98a7.6-5 43210999');
  await expect(phone).toHaveValue('9876543210');
});

test('pick tomorrow in the date wheel', async ({ page }) => {
  const day = new Date();
  day.setDate(day.getDate() + 1);
  const iso = day.toLocaleDateString('en-CA');                 // yyyy-mm-dd

  await page.goto('/#contact');
  await page.getByTestId('contact-reply-phone-radio').check();
  await page.getByTestId('contact-call-date-btn').click();
  await page.locator(`[data-testid="contact-date-year-option"][data-value="${day.getFullYear()}"]`).click();
  await page.locator(`[data-testid="contact-date-month-option"][data-value="${day.getMonth() + 1}"]`).click();
  await page.locator(`[data-testid="contact-date-day-option"][data-value="${day.getDate()}"]`).click();
  await page.getByTestId('contact-date-select-btn').click();
  await expect(page.getByTestId('contact-call-date-input')).toHaveValue(iso);
});
```

> Tip: in tests, stop real emails being sent by intercepting FormSubmit, e.g. in Playwright
> `await page.route('**/formsubmit.co/**', r => r.fulfill({ json: { success: 'true' }, headers: { 'Access-Control-Allow-Origin': '*' } }));`

---

## Test scenarios to practise

**Contact form**
- Send is disabled on load and enabled only when every visible required field is valid
- Name with 1 character, 2 characters, 60 characters
- Invalid emails: `abc`, `abc@`, `abc@mail`, `@mail.com`
- Message of only spaces is rejected; leading spaces are removed
- Message counter updates and stops at 500
- Switching Email ↔ Phone call shows the right fields and re-checks Send
- Clear empties every field and disables Send
- A sent message shows the **Message sent successfully** pop-up and clears the form; OK closes it
- When sending fails (mock FormSubmit with `route.abort()`, a `"needs Activation"` answer, or a 500), the right error shows, the fields keep their text, Send is ready again, and no email app opens

**Mobile number**
- Letters, `.`, `-`, `+` and spaces are blocked
- India allows exactly 10 digits; Singapore 8; Indonesia 9 to 12
- Paste `+91 98765 43210` → `9876543210`
- Change country from India to Singapore → number trimmed to 8 digits
- Leading `0` shows the "Leave out the leading 0" message

**Date and time**
- Past dates and dates more than 90 days ahead are faded and cannot be chosen
- Drag, scroll, click and keyboard all change the selected row
- Esc closes the picker without changing the date
- For today, past start times are greyed out
- End time less than 15 minutes after start is not allowed

**Links**
- Clicking a link card opens the pop-up and does **not** navigate
- Copy link puts the exact URL on the clipboard
- Add link: blank name, blank URL, `linkedin`, `javascript:alert(1)`, a URL with spaces and a duplicate are all rejected with the right message
- `www.linkedin.com/in/x` is saved as `https://www.linkedin.com/in/x`
- Added links survive a page reload; Remove deletes only browser-added links

**Media**
- Add a JPEG, a PNG, an MP4 and a `.txt` together: the text file is listed as "Not a photo or video" and the button reads "Add 3 files"
- A 4000 × 3000 photo shows the `12 MP` badge; a 1920 × 1080 video shows `1080p` and its length
- Downloaded file has the same name and the same SHA-256 hash as the original (no quality loss)
- ‹ on the first item goes to the last; › on the last goes to the first; ← → keys, swipe and wheel all move
- Swipe left/right works on a video as well as a photo; an up-down swipe or a short drag does not move
- Tap the video: plays; tap again: pauses. While playing, the controls hide; on a phone the first tap only shows them
- Open ⋮, then tap the video: the menu closes and the video does **not** start or stop
- Playback speed 1.5× sets the speed and closes the menu; ⋮ then shows "1.5×"
- Full screen turns on and off and the viewer stays open; Esc in the viewer closes it
- Share with a share sheet receives the file; without one, the panel shows the app links and Copy link copies the item's URL; a tap outside closes the list
- Delete asks for a second press; deleting the last item shows the one before it
- Edit: blank or spaces-only title is refused; Save stays off until something changes; a `.txt` as the new file is refused; a new photo replaces the old one and Download gives the new file
- Edit a published item: "Changed in this browser" appears; Restore the original brings it back
- Delete a published item: it disappears, the "deleted in this browser" line appears, its `#media-…` link no longer opens it; Show them again brings it back
- Added, edited and deleted items stay that way after a reload
- Opening `#media-sample-portrait` opens the viewer on that photo

**Home page and menu**
- The home page shows only the brief; About, Skills … are hidden until opened from the Menu
- Each menu item opens only its page, updates the address and title, marks the item, and closes the menu; Back returns to the previous page
- An unknown address (`#nope`) shows the home page; Contact me opens the contact page
- Project filters show the right cards and count; the details pop-up closes with ✕, Esc and backdrop click

**Editing and publishing**
- Save is off until something changes; blank name, `gopi@` and a 5-digit phone show the right errors
- A saved name shows on the home page, header, footer and page title; another browser still shows the published name
- Skills: blank and duplicate skills are refused; Undo brings back a deleted skill; a group needs a unique name
- Jobs: required fields; an end before the start is refused; *I work here now* turns off **To**; the current job goes first
- A new project appears first, also on the home page, whatever filter was on
- Publish without a token opens the GitHub settings; 401 and 403 show their messages (mock the API with `page.route('https://api.github.com/**', …)`)
- A successful publish sends two PUTs (photo, then `js/profile-data.js` with the file's `sha`) with `Authorization: Bearer …`, and the token is not kept unless *Remember* is ticked
- Discard (press twice) goes back to the published content

**Resume builder**
- Filters: All 6, Beginner 3, Experienced 3
- Typing updates the preview; phone, email and URL are checked when you leave the field
- `coolboy123@gmail.com` fails the email check; `gopireddy1426@gmail.com` passes
- The preview's page count equals the downloaded PDF's (`pdfinfo`), and the PDF text is extractable (`pdftotext`) with no menu or buttons in it
- A job description with Selenium, Jenkins and Kubernetes shows which are found and which are missing, with the right percentage
- Switching the template keeps the details and changes the section order
- Duplicate, Delete (press twice), rename and reload all keep the list right

---

## Customising the content

Everything on the portfolio pages (name, role, description, photo, skills, experience, projects, contact details) is edited on the site: **Menu → Edit portfolio**, then **Publish** (see [Editing your portfolio](#editing-your-portfolio)). The data lives in `js/profile-data.js`.

Still to replace:

- **Experience** and **projects** that came with the site are samples: replace them with your own on the site
- Your **LinkedIn** URL (Edit portfolio → LinkedIn URL)
- The **index of each existing notes** in `content/notes.json`: currently a section-level outline; replace it with the exact topic list from each PDF

The header and Menu for every page are in `tools/menu_html.py`; after changing them, run `python tools/build.py` and `python tools/resume_page.py` (the portfolio page's header is the same markup).

Colours, fonts and spacing are set at the top of `css/style.css` (`:root` variables).

---

## Accessibility and browser support

- Every field has a label and an error message linked with `aria-describedby`
- Full keyboard support, including the country list, the date wheels and the media viewer (← → to move, Esc to close)
- Visible focus outlines; animations are turned off for people who prefer reduced motion
- Light and dark themes follow the device setting
- Works in current Chrome, Edge, Firefox and Safari, on desktop and mobile

---

## Author

**Gopi Reddy**, Automation Test Engineer · SDET
Email: gopireddy1426@gmail.com
GitHub: https://github.com/gopireddy146

© 2026 Gopi Reddy
