/* ============================================================
   Resume templates for software testing roles.

   Every template is ATS-safe: one column, standard section names,
   plain text contact details (no icons), no tables, text boxes,
   photos or graphics, a common font, and everything in the page
   body (nothing in headers or footers). They differ in section
   order and typography, to suit the candidate:

     Beginner     fresher (skills first or projects first), career switcher
     Experienced  classic reverse-chronological, automation/SDET, senior/lead

   Sample content is only there to show the shape: replace every
   line with your own, true details.
   ============================================================ */
window.RESUME_SECTIONS = {
  summary: 'Professional Summary',
  skills: 'Technical Skills',
  experience: 'Work Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  achievements: 'Achievements',
  languages: 'Languages',
};

const FRESHER_SAMPLE = {
  personal: { title: 'Software Test Engineer (Fresher)' },
  summary: 'Computer Science graduate trained in manual and automation testing. Wrote and executed 150+ test cases for web and API projects, logged defects in JIRA with clear steps, and automated smoke tests with Selenium WebDriver, Java and TestNG. ISTQB Foundation Level certified.',
  skills: [
    { label: 'Testing', items: 'Manual testing, Test case design, Boundary value analysis, Equivalence partitioning, Regression, Smoke and sanity testing, STLC, Defect life cycle' },
    { label: 'Automation', items: 'Selenium WebDriver, TestNG, Page Object Model, Maven' },
    { label: 'API and database', items: 'Postman, REST API testing, SQL (joins, group by)' },
    { label: 'Languages', items: 'Java (core), SQL' },
    { label: 'Tools and process', items: 'JIRA, Git, GitHub, Eclipse, Chrome DevTools, Agile / Scrum, SDLC' },
  ],
  experience: [
    { role: 'QA Intern', company: 'Company name', location: 'Hyderabad', start: 'Jan 2025', end: 'Apr 2025', current: false,
      bullets: 'Executed 120 regression test cases across 3 sprints and reported 28 defects in JIRA with steps, screenshots and logs.\nWrote 40 test cases for the login and payment modules from user stories and acceptance criteria.' },
  ],
  projects: [
    { name: 'E-commerce Website Testing', context: 'Training project · Web', tools: 'Selenium WebDriver, Java, TestNG, JIRA',
      bullets: 'Designed 85 test cases for search, cart and checkout using boundary value analysis and equivalence partitioning.\nAutomated 20 smoke tests with the Page Object Model; the suite runs in under 4 minutes.\nLogged 18 defects with severity, priority and clear reproduction steps.' },
    { name: 'REST API Testing', context: 'Personal project · API', tools: 'Postman, JSON, JavaScript',
      bullets: 'Tested 25 requests (GET, POST, PUT, DELETE) on a public practice API with status, body and response-time checks.\nUsed environment variables and collection runs to repeat the tests with different data.' },
  ],
  education: [
    { degree: 'B.Tech, Computer Science and Engineering', school: 'College name', location: 'Hyderabad', year: '2024', score: 'CGPA 7.8 / 10' },
  ],
  certifications: [
    { name: 'ISTQB Certified Tester Foundation Level (CTFL)', issuer: 'ISTQB', year: '2025' },
    { name: 'Selenium WebDriver with Java', issuer: 'Online course', year: '2025' },
  ],
  achievements: 'Top 10 of 120 teams in a college bug-bash hackathon.',
  languages: 'English, Telugu, Hindi',
};

const SWITCHER_SAMPLE = {
  personal: { title: 'Junior QA Tester' },
  summary: 'Moving into software testing after 3 years in customer support, where I reproduced and escalated product issues every day. Completed a 6-month software testing course covering manual testing, SQL, Postman and Selenium, and tested two practice applications end to end.',
  skills: [
    { label: 'Testing', items: 'Manual testing, Test cases, Test scenarios, Regression testing, Defect reporting, Exploratory testing' },
    { label: 'Tools', items: 'JIRA, Postman, Selenium WebDriver (basics), SQL, Excel' },
    { label: 'Transferable', items: 'Issue reproduction, Clear written communication, Customer focus' },
  ],
  certifications: [
    { name: 'Software Testing (Manual and Automation) course', issuer: 'Training institute', year: '2025' },
    { name: 'ISTQB Certified Tester Foundation Level (CTFL)', issuer: 'ISTQB', year: '2025' },
  ],
  projects: [
    { name: 'Hotel Booking App Testing', context: 'Course project · Web', tools: 'JIRA, SQL, Postman',
      bullets: 'Wrote 60 test cases from the requirement document and traced each one to a requirement.\nFound 14 defects, including a double-booking bug, and verified the fixes.' },
  ],
  experience: [
    { role: 'Customer Support Executive', company: 'Company name', location: 'Hyderabad', start: 'Jun 2022', end: 'Jun 2025', current: false,
      bullets: 'Reproduced 30+ customer-reported product issues a week and wrote clear steps for the engineering team.\nKept the known-issues sheet that the QA team used to plan regression tests.' },
  ],
  education: [
    { degree: 'B.Com', school: 'College name', location: 'Hyderabad', year: '2022', score: '72%' },
  ],
  achievements: '',
  languages: 'English, Telugu, Hindi',
};

const EXPERIENCED_SAMPLE = {
  personal: { title: 'QA Automation Engineer' },
  summary: 'QA Automation Engineer with 4 years of experience testing web and API applications in Agile teams. Built a Selenium, Java and TestNG framework that cut regression time from 2 days to 3 hours, and runs it in Jenkins on every build. Strong in API testing with REST Assured and Postman, SQL validation and JIRA defect tracking.',
  skills: [
    { label: 'Automation', items: 'Selenium WebDriver, Playwright, TestNG, Cucumber BDD, Page Object Model, Data-driven framework' },
    { label: 'Languages', items: 'Java, TypeScript, SQL' },
    { label: 'API testing', items: 'REST Assured, Postman, JSON schema validation, Swagger' },
    { label: 'CI/CD and tools', items: 'Jenkins, GitHub Actions, Git, Maven, Docker, Extent Reports' },
    { label: 'Testing', items: 'Functional, Regression, Smoke, Integration, Cross-browser, Database testing' },
    { label: 'Process', items: 'Agile / Scrum, JIRA, TestRail, STLC, Defect life cycle' },
  ],
  experience: [
    { role: 'QA Automation Engineer', company: 'Company name', location: 'Hyderabad', start: 'Mar 2023', end: '', current: true,
      bullets: 'Designed a hybrid Selenium WebDriver, Java and TestNG framework with the Page Object Model; regression went from 2 days to 3 hours.\nAutomated 450+ UI and API test cases and run them in Jenkins on every pull request and nightly.\nAdded REST Assured API checks before the UI suite, catching 60% of release blockers earlier.\nReduced flaky tests from 12% to 2% with explicit waits and stable locators.' },
    { role: 'Software Test Engineer', company: 'Company name', location: 'Bengaluru', start: 'Jun 2021', end: 'Feb 2023', current: false,
      bullets: 'Wrote and executed 900+ functional and regression test cases for a banking web application.\nLogged 300+ defects in JIRA and cut the reopen rate by 25% with clearer reproduction steps.\nValidated transactions with SQL queries after each UI step.' },
  ],
  projects: [
    { name: 'Retail ERP Regression Suite', context: 'Web · Retail', tools: 'Selenium, Java, TestNG, Jenkins',
      bullets: 'Automated billing, stock and incentive flows end to end across Chrome, Edge and Firefox.\nParallel runs with ThreadLocal WebDriver brought the suite from 95 to 28 minutes.' },
  ],
  education: [
    { degree: 'B.Tech, Electronics and Communication', school: 'College name', location: 'Hyderabad', year: '2021', score: '' },
  ],
  certifications: [
    { name: 'ISTQB Certified Tester Foundation Level (CTFL)', issuer: 'ISTQB', year: '2022' },
  ],
  achievements: 'Team award for zero critical production defects across 4 releases.',
  languages: '',
};

const LEAD_SAMPLE = {
  ...EXPERIENCED_SAMPLE,
  personal: { title: 'Senior QA Engineer / Test Lead' },
  summary: 'Test lead with 8 years in quality engineering for retail and banking products. Lead a team of 6 testers, own the test strategy from requirements to release, and built the automation that now covers 80% of regression. Comfortable with stakeholders, estimates and release sign-off.',
  achievements: 'Raised regression automation coverage from 15% to 80% in 18 months.\nCut escaped production defects by 45% by adding risk-based testing and API checks.\nHired and mentored 6 testers; 3 moved into automation roles.\nIntroduced test metrics (coverage, defect leakage, flaky rate) reviewed every sprint.',
  experience: [
    { role: 'Test Lead', company: 'Company name', location: 'Hyderabad', start: 'Apr 2021', end: '', current: true,
      bullets: 'Lead 6 testers across 3 Scrum teams; plan, estimate and sign off every release.\nDefined the test strategy and automation roadmap with engineering managers.\nBuilt a Playwright and TypeScript suite with 600+ tests running in GitHub Actions.' },
    { role: 'Senior Software Test Engineer', company: 'Company name', location: 'Bengaluru', start: 'Jul 2017', end: 'Mar 2021', current: false,
      bullets: 'Automated 500+ regression tests with Selenium, Java and TestNG.\nSet up nightly Jenkins pipelines with reports sent to the team channel.' },
  ],
};

window.RESUME_TEMPLATES = [
  {
    id: 'fresher-skills', name: 'Fresher · Skills first', level: 'beginner',
    bestFor: 'Freshers with a testing course, internship or training. Skills and projects come before education.',
    style: { font: 'arial', heading: 'rule', accent: '#1f3a5f', align: 'left' },
    sections: ['summary', 'skills', 'projects', 'experience', 'education', 'certifications', 'achievements', 'languages'],
    labels: { experience: 'Internship', projects: 'Academic and Training Projects' },
    required: ['summary', 'skills', 'projects', 'education'],
    pages: 1, sample: FRESHER_SAMPLE,
  },
  {
    id: 'fresher-projects', name: 'Fresher · Projects first', level: 'beginner',
    bestFor: 'Freshers whose strongest proof is hands-on testing projects: test cases, Selenium and Postman practice.',
    style: { font: 'calibri', heading: 'caps', accent: '#111111', align: 'center' },
    sections: ['summary', 'projects', 'skills', 'education', 'certifications', 'experience', 'achievements', 'languages'],
    labels: { experience: 'Internship', projects: 'Testing Projects' },
    required: ['summary', 'projects', 'skills', 'education'],
    pages: 1, sample: FRESHER_SAMPLE,
  },
  {
    id: 'fresher-navy', name: 'Fresher · Navy lines', level: 'beginner',
    bestFor: 'Freshers who like a clean, formal look: the same navy-lines design as Experienced · Navy lines, with skills and projects first, then internship and education. One page.',
    style: { font: 'calibri', size: 10, nameFont: 'arial', upperName: true, nameColor: '#17365d', heading: 'divider', headColor: '#000000',
      accent: '#17365d', text: '#28303a', contactColor: '#5b6573', align: 'center', justify: true, skills: 'table' },
    sections: ['summary', 'skills', 'projects', 'experience', 'education', 'certifications', 'achievements', 'languages'],
    labels: { summary: 'Summary', skills: 'Skills', projects: 'Academic and Training Projects', experience: 'Internship' },
    required: ['summary', 'skills', 'projects', 'education'],
    pages: 1, sample: FRESHER_SAMPLE,
  },
  {
    id: 'career-switch', name: 'Career switcher', level: 'beginner',
    bestFor: 'Moving into testing from another job or a non-IT degree: training and projects first, earlier work after.',
    style: { font: 'georgia', heading: 'bar', accent: '#1e4d3a', align: 'left' },
    sections: ['summary', 'skills', 'certifications', 'projects', 'experience', 'education', 'languages'],
    labels: { certifications: 'Training and Certifications', experience: 'Previous Experience' },
    required: ['summary', 'skills', 'certifications', 'education'],
    pages: 1, sample: SWITCHER_SAMPLE,
  },
  {
    id: 'experienced-classic', name: 'Experienced · Classic', level: 'experienced',
    bestFor: '1 to 5 years in manual or automation testing. Reverse-chronological work history, the order recruiters scan fastest.',
    style: { font: 'arial', heading: 'rule', accent: '#1f3a5f', align: 'left' },
    sections: ['summary', 'skills', 'experience', 'projects', 'certifications', 'education', 'achievements', 'languages'],
    labels: {},
    required: ['summary', 'skills', 'experience', 'education'],
    pages: 2, sample: EXPERIENCED_SAMPLE,
  },
  {
    id: 'experienced-navy', name: 'Experienced · Navy lines', level: 'experienced',
    bestFor: '1 to 3 years. A centred navy name, a thin line between sections, justified text and skills in a neat two-column list.',
    style: { font: 'calibri', size: 10, nameFont: 'arial', upperName: true, nameColor: '#17365d', heading: 'divider', headColor: '#000000',
      accent: '#17365d', text: '#28303a', contactColor: '#5b6573', align: 'center', justify: true, skills: 'table' },
    sections: ['summary', 'experience', 'skills', 'education', 'projects', 'certifications', 'achievements', 'languages'],
    labels: { summary: 'Summary', experience: 'Professional Experience', skills: 'Skills' },
    required: ['summary', 'skills', 'experience', 'education'],
    pages: 2, sample: EXPERIENCED_SAMPLE,
  },
  {
    id: 'experienced-sdet', name: 'Automation / SDET', level: 'experienced',
    bestFor: 'Automation engineers and SDETs: tools first, then framework work with measurable results.',
    style: { font: 'calibri', heading: 'bar', accent: '#7a1712', align: 'left' },
    sections: ['summary', 'skills', 'experience', 'projects', 'certifications', 'education', 'achievements'],
    labels: { projects: 'Key Projects' },
    required: ['summary', 'skills', 'experience', 'education'],
    pages: 2, sample: EXPERIENCED_SAMPLE,
  },
  {
    id: 'experienced-lead', name: 'Senior / Test lead', level: 'experienced',
    bestFor: '5+ years, leading testers or owning the test strategy: key achievements first, then experience.',
    style: { font: 'times', heading: 'caps', accent: '#111111', align: 'center' },
    sections: ['summary', 'achievements', 'experience', 'skills', 'certifications', 'education', 'languages'],
    labels: { achievements: 'Key Achievements', skills: 'Core Skills' },
    required: ['summary', 'achievements', 'experience', 'skills', 'education'],
    pages: 2, sample: LEAD_SAMPLE,
  },
];

/* Testing keywords recruiters and ATS searches use. Each: shown name, then the spellings that count. */
window.RESUME_KEYWORDS = [
  ['Manual testing', 'manual testing', 'manual tester'], ['Automation testing', 'automation testing', 'test automation', 'automated testing'],
  ['Selenium', 'selenium', 'webdriver'], ['Playwright', 'playwright'], ['Cypress', 'cypress'], ['Appium', 'appium'],
  ['TestNG', 'testng'], ['JUnit', 'junit'], ['Cucumber', 'cucumber'], ['BDD', 'bdd', 'behavior driven', 'behaviour driven'], ['Gherkin', 'gherkin'],
  ['Page Object Model', 'page object', 'pom'], ['Data-driven', 'data-driven', 'data driven'], ['Hybrid framework', 'hybrid framework'], ['Framework design', 'framework'],
  ['Java', 'java'], ['Python', 'python'], ['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['C#', 'c#'], ['SQL', 'sql', 'mysql', 'oracle', 'postgresql'],
  ['API testing', 'api testing', 'api automation', 'rest api', 'restful', 'web services'], ['Postman', 'postman'], ['REST Assured', 'rest assured', 'restassured'],
  ['SoapUI', 'soapui', 'soap ui'], ['Swagger', 'swagger', 'openapi'], ['JSON', 'json'], ['XML', 'xml'], ['GraphQL', 'graphql'], ['Microservices', 'microservices'],
  ['Performance testing', 'performance testing', 'load testing', 'stress testing'], ['JMeter', 'jmeter'], ['LoadRunner', 'loadrunner'], ['Gatling', 'gatling'],
  ['Jenkins', 'jenkins'], ['GitHub Actions', 'github actions'], ['Azure DevOps', 'azure devops'], ['CI/CD', 'ci/cd', 'ci cd', 'continuous integration'],
  ['Git', 'git', 'github', 'gitlab', 'bitbucket'], ['Maven', 'maven'], ['Gradle', 'gradle'], ['Docker', 'docker'], ['Kubernetes', 'kubernetes'], ['AWS', 'aws'],
  ['JIRA', 'jira'], ['TestRail', 'testrail'], ['Zephyr', 'zephyr'], ['qTest', 'qtest'], ['ALM', 'hp alm', 'alm', 'quality center'], ['Bugzilla', 'bugzilla'],
  ['Agile', 'agile'], ['Scrum', 'scrum'], ['Kanban', 'kanban'], ['SDLC', 'sdlc'], ['STLC', 'stlc'], ['Defect life cycle', 'defect life cycle', 'bug life cycle', 'defect lifecycle'],
  ['Test plan', 'test plan'], ['Test strategy', 'test strategy'], ['Test cases', 'test case', 'test cases'], ['Test scenarios', 'test scenario', 'test scenarios'],
  ['Test estimation', 'estimation', 'test estimation'], ['Traceability matrix', 'traceability', 'rtm'], ['Requirement analysis', 'requirement analysis', 'requirements analysis'],
  ['Regression testing', 'regression'], ['Smoke testing', 'smoke'], ['Sanity testing', 'sanity'], ['Functional testing', 'functional testing'],
  ['Integration testing', 'integration testing'], ['System testing', 'system testing'], ['UAT', 'uat', 'user acceptance'], ['End-to-end testing', 'end-to-end', 'end to end', 'e2e'],
  ['Cross-browser testing', 'cross-browser', 'cross browser'], ['Mobile testing', 'mobile testing', 'android', 'ios'], ['Database testing', 'database testing', 'db testing'],
  ['ETL testing', 'etl'], ['Security testing', 'security testing', 'owasp'], ['Accessibility testing', 'accessibility', 'wcag'], ['Usability testing', 'usability'],
  ['Exploratory testing', 'exploratory'], ['Black-box testing', 'black box', 'black-box'], ['White-box testing', 'white box', 'white-box'],
  ['Boundary value analysis', 'boundary value'], ['Equivalence partitioning', 'equivalence partitioning', 'equivalence class'],
  ['Risk-based testing', 'risk-based', 'risk based'], ['Root cause analysis', 'root cause'], ['Shift-left', 'shift-left', 'shift left'],
  ['Extent Reports', 'extent report'], ['Allure', 'allure'], ['Linux', 'linux', 'unix'], ['Excel', 'excel'], ['ERP', 'erp'], ['Salesforce', 'salesforce'], ['SAP', 'sap'],
  ['ISTQB', 'istqb'], ['Communication', 'communication'], ['Stakeholder management', 'stakeholder'], ['Mentoring', 'mentor', 'mentoring', 'coaching'],
  ['Team leadership', 'lead a team', 'team lead', 'leading a team', 'led a team'],
];

/* Words that open strong bullet points */
window.RESUME_ACTION_VERBS = ['achieved', 'added', 'analysed', 'analyzed', 'automated', 'built', 'cut', 'created', 'decreased', 'defined', 'delivered', 'designed',
  'developed', 'documented', 'drove', 'enabled', 'executed', 'found', 'grew', 'guided', 'hired', 'identified', 'implemented', 'improved', 'increased', 'integrated',
  'introduced', 'kept', 'launched', 'lead', 'led', 'logged', 'maintained', 'managed', 'mentored', 'migrated', 'optimised', 'optimized', 'organised', 'organized',
  'owned', 'performed', 'planned', 'prepared', 'prioritised', 'prioritized', 'raised', 'reduced', 'refactored', 'reported', 'reproduced', 'resolved', 'retested',
  'reviewed', 'ran', 'scaled', 'set', 'shipped', 'simplified', 'standardised', 'standardized', 'streamlined', 'supported', 'tested', 'trained', 'traced', 'updated',
  'used', 'validated', 'verified', 'wrote', 'coached', 'collaborated', 'configured', 'converted', 'covered', 'debugged', 'deployed', 'detected', 'established',
  'estimated', 'expanded', 'facilitated', 'finished', 'handled', 'helped', 'investigated', 'measured', 'monitored', 'parallelised', 'parallelized', 'presented',
  'produced', 'recorded', 'replaced', 'shortened', 'signed', 'spearheaded', 'triaged', 'upgraded'];

/* Phrases recruiters say they dislike */
window.RESUME_CLICHES = ['hard worker', 'hard-working', 'hardworking', 'team player', 'work independently', 'go-getter', 'think outside the box',
  'results-driven', 'self-starter', 'synergy', 'dynamic individual', 'best of breed', 'go-to person', 'detail oriented person', 'quick learner'];
