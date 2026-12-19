/* ============================================================
   The sample portfolio: what visitors see before anyone logs in.
   Everything here is made up (no real person's name, email or
   photo). After logging in, a person starts from this sample and
   edits it into their own portfolio.
   ============================================================ */
window.PROFILE = {
  "name": "Your Name",
  "role": "QA automation engineer",
  "summary": "I design test automation frameworks for web and API applications with Selenium, Java, TestNG and REST Assured, run them in Jenkins on every build, and report defects the team can act on the same day.",
  "photo": "img/sample-portrait.svg",
  "photoAlt": "Sample profile picture",
  "location": "Your city, Country",
  "email": "you@example.com",
  "phone": "",
  "linkedin": "",
  "github": "",
  "keySkills": ["Selenium", "Java", "TestNG", "Playwright", "REST Assured", "Jenkins"],
  "openTo": ["QA automation engineer", "SDET", "Automation test lead", "API test engineer"],
  "about": {
    "title": "I turn manual regression packs into stable automated suites",
    "text": "I started in manual testing, writing test cases and logging defects, and moved into automation once I saw how much time the team lost to repeated regression runs. Today I build frameworks that are easy to read, easy to extend, and quick to tell you exactly what broke and where.",
    "testingTypes": ["Functional", "Regression", "Smoke & sanity", "API", "Cross-browser", "Data-driven", "End-to-end", "Database (SQL)"]
  },
  "skills": [
    { "group": "UI automation", "items": ["Selenium WebDriver", "Playwright", "Cypress", "Appium", "Selenium Grid"] },
    { "group": "Languages", "items": ["Java", "JavaScript", "TypeScript", "Python", "SQL", "Gherkin"] },
    { "group": "Frameworks & patterns", "items": ["TestNG", "JUnit", "Cucumber BDD", "Page Object Model", "Data-driven", "Hybrid framework"] },
    { "group": "API testing", "items": ["Postman", "REST Assured", "JSON schema validation", "Swagger / OpenAPI"] },
    { "group": "CI/CD & build", "items": ["Jenkins", "GitHub Actions", "Git", "Maven", "Docker"] },
    { "group": "Reporting & process", "items": ["Extent Reports", "Allure", "JIRA", "TestRail", "Agile / Scrum", "STLC & defect life cycle"] }
  ],
  "experience": [
    {
      "title": "Senior QA automation engineer",
      "company": "Product company · E-commerce platform",
      "from": "2023",
      "to": "",
      "current": true,
      "points": [
        "Designed a hybrid framework with Selenium WebDriver, Java, TestNG and the Page Object Model.",
        "Added REST Assured API tests that run before the UI suite so broken endpoints fail fast.",
        "Set up nightly Jenkins runs on Selenium Grid with Extent reports sent to the team channel.",
        "Review automation pull requests and coach manual testers on writing their first scripts."
      ]
    },
    {
      "title": "QA automation engineer",
      "company": "IT services · Banking client",
      "from": "2021",
      "to": "2023",
      "current": false,
      "points": [
        "Automated customer onboarding and fund-transfer journeys with Cucumber BDD and Selenium.",
        "Built data-driven tests reading Excel and JSON test data with Apache POI and Jackson.",
        "Validated transactions in the database with SQL queries after each UI step."
      ]
    },
    {
      "title": "QA engineer",
      "company": "Software startup · SaaS product",
      "from": "2019",
      "to": "2021",
      "current": false,
      "points": [
        "Wrote and executed functional, regression and smoke test cases for each sprint.",
        "Logged and tracked defects in JIRA through the full defect life cycle.",
        "Automated the first smoke suite, which became the base of the team's regression pack."
      ]
    }
  ],
  "projects": [
    {
      "name": "E-commerce regression suite",
      "type": "Web UI",
      "summary": "Search, cart, checkout and account flows automated end to end and run in parallel across Chrome, Firefox and Edge.",
      "tools": ["Selenium", "Java", "TestNG", "POM"],
      "goal": "Replace a two-day manual regression with an overnight automated run.",
      "did": ["Product search with filters and sorting", "Add to cart, update quantity, remove item", "Guest and logged-in checkout with test cards", "Account sign-up, login and password reset"],
      "how": ["Page Object Model with a BasePage holding explicit-wait helpers", "ThreadLocal WebDriver for parallel runs from testng.xml", "Screenshots on failure attached to Extent reports"]
    },
    {
      "name": "Banking REST API suite",
      "type": "API",
      "summary": "Account, payee and transfer endpoints covered with positive, negative and authorisation checks plus schema validation.",
      "tools": ["REST Assured", "TestNG", "JSON schema"],
      "goal": "Catch API breakages before the UI suite even starts.",
      "did": ["OAuth token generation and reuse across requests", "CRUD on accounts and payees, chained requests for transfers", "Status codes, headers, response time and JSON schema checks", "Negative tests: missing fields, wrong types, expired tokens"],
      "how": ["RequestSpecification builders per environment", "POJO serialisation with Jackson", "TestNG data providers for boundary values"]
    },
    {
      "name": "BDD acceptance tests",
      "type": "Web UI",
      "summary": "Business-readable Gherkin features that product owners review, backed by step definitions on Selenium.",
      "tools": ["Cucumber", "Gherkin", "Selenium"],
      "goal": "Let product owners read and review acceptance tests in plain language.",
      "did": ["Feature files for onboarding, login and transfers", "Scenario outlines with example tables", "Tags for smoke, regression and work in progress"],
      "how": ["Step definitions calling page objects, no logic in steps", "Hooks for driver setup, teardown and screenshots", "Cucumber HTML reports published in CI"]
    },
    {
      "name": "Android app smoke pack",
      "type": "Mobile",
      "summary": "Login, home feed and profile checks on Android emulators, run before every release build is shared.",
      "tools": ["Appium", "Java", "TestNG"],
      "goal": "A fast go/no-go check before each Android build is shared with testers.",
      "did": ["Login and logout", "Home feed loading and pull to refresh", "Profile edit and save"],
      "how": ["Appium UiAutomator2 driver on Android emulators", "Accessibility ids agreed with developers as locators", "Shared page-object structure with the web suite"]
    },
    {
      "name": "Nightly test pipeline",
      "type": "CI/CD",
      "summary": "Jenkins and GitHub Actions jobs that spin up Selenium Grid in Docker, run the suites and publish reports.",
      "tools": ["Jenkins", "GitHub Actions", "Docker"],
      "goal": "Every build tested automatically, with results where the team already looks.",
      "did": ["Pull request job running smoke tests", "Nightly job running full regression across browsers", "Selenium Grid in Docker Compose"],
      "how": ["Jenkinsfile and GitHub Actions workflow with Maven profiles", "Parameterised browser and environment", "Reports archived as build artifacts"]
    }
  ]
};
