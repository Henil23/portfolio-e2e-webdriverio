# portfolio-e2e-webdriverio

End-to-end tests for my portfolio, [patelhenil.com](https://patelhenil.com).

**What:** 18 automated browser tests that check the portfolio works and stays accessible on
desktop and mobile.

**Why:** to apply UI test automation to a real site I own, and catch regressions
automatically instead of clicking through the site by hand after every change.

**How:** WebdriverIO + Mocha, one page object, explicit waits instead of sleeps, a screenshot
on every failure, and a single retry in CI only. GitHub Actions runs it on headless Chrome.

## What it checks

| Spec | What it proves |
| --- | --- |
| `navigation.e2e.js` | Page title and heading; each nav link scrolls to its section; the resume PDF opens in a new tab and is actually served (HTTP 200, `application/pdf`). |
| `content.e2e.js` | Experience list exists with exactly one "Current" role on the newest job; featured projects are present; the email link matches its text; the Copy button gives feedback. |
| `links.e2e.js` | Every `href` is valid (no `http:`, no empty `#`); every `#anchor` points to a real element; every new-tab link has `rel="noreferrer"`. |
| `mobile.e2e.js` | At 390×844: desktop nav hidden, hamburger shown; menu opens, `aria-expanded` flips, menu closes after a tap; no sideways scroll. |
| `quality.e2e.js` | No serious/critical WCAG 2 A/AA violations from axe-core; page loads within a basic time budget. |

## Setup

Needs Node 20+ and Chrome.

```bash
git clone https://github.com/Henil23/portfolio-e2e-webdriverio.git
cd portfolio-e2e-webdriverio
npm ci                                   # install exact versions from package-lock.json
```

If you're starting from the downloaded files instead of the repo, the CI workflow has to be
moved into place first. GitHub only runs workflows from `.github/workflows/`:

```bash
mkdir -p .github/workflows && mv e2e.yml .github/workflows/
```

## Run it

```bash
npm test                                 # headless, against https://patelhenil.com
HEADED=1 npm test                        # watch the browser
BASE_URL=http://localhost:3000 npm test  # against a local `next dev` / `next start`
npx wdio run ./wdio.conf.js --spec test/specs/mobile.e2e.js   # one file
```

Failed tests save a screenshot to `screenshots/`.

## Layout

```
wdio.conf.js                  # runner, browser, timeouts, retries, screenshot hook
test/pageobjects/page.js      # base class: open(path)
test/pageobjects/home.page.js # every selector + user actions for the home page
test/specs/*.e2e.js           # the tests; no raw selectors in here
.github/workflows/e2e.yml     # CI: push, PR, daily schedule, manual run
```

## Walkthrough

### `wdio.conf.js`
- `baseUrl` comes from `BASE_URL`, so the same tests can hit production, a local build or a
  Vercel preview URL. `browser.url('/')` resolves against it.
- `--headless=new` in CI (GitHub sets `CI=true`), or locally unless `HEADED=1`.
  `--no-sandbox` and `--disable-dev-shm-usage` are the usual flags for Chrome inside containers.
- `maxInstances: 2`: two spec files run at once, **each in its own browser session**. That is
  why `mobile.e2e.js` can resize the window without affecting other specs.
- `waitforTimeout: 10000`: how long `waitFor*` and the `expect` matchers keep retrying.
- `specFileRetries`: 1 in CI, 0 locally. See flaky tests below.
- `afterTest`: on failure, save a screenshot. CI uploads the folder as a build artifact.

### Page objects (`test/pageobjects/`)
- `page.js` is a base class with `open()`. `home.page.js` extends it.
- Getters (`get heading()`) return a **fresh** element lookup each time they're used, so a
  re-render never leaves a test holding a stale element.
- Selectors prefer things that carry meaning and rarely change: `aria-label`, `aria-controls`,
  `id`s and link text (`a=Experience`), over styling classes.
- Actions (`goToSection`, `openMobileMenu`) hide *how* from the specs, which only say *what*.
- Exported as one instance (`new HomePage()`), the pattern WebdriverIO's own docs use.

### Specs
- `beforeEach` opens a fresh page when a test changes state (clicks, scrolls). `before` opens it
  once when tests only read the page. That's faster and still independent.
- The nav tests are **data-driven**: one table, a `for` loop, one `it()` per row.
- The resume test checks the PDF with Node's `fetch` instead of opening a viewer tab. It's
  faster and asserts what matters: the file exists and is a PDF.
- The Copy test accepts two outcomes because headless Chrome may block the clipboard. It uses
  `browser.waitUntil` to poll for either one.
- The accessibility test injects `axe-core` into the page with `browser.execute(axe.source)`,
  runs it, and fails on serious or critical issues. Minor issues are left out to avoid noise.
- The performance test reads the browser's own Navigation Timing numbers. It is a smoke
  budget (DOMContentLoaded < 3 s, load < 5 s), not a Lighthouse audit.

### CI (`.github/workflows/e2e.yml`)
Runs on push to `main`, on pull requests, daily at 12:00 UTC, and on demand with an optional
URL. Steps: checkout → Node 22 with npm cache → `npm ci` → `npm test` → upload screenshots if
anything failed. `ubuntu-latest` ships with Chrome, and WebdriverIO downloads the matching
ChromeDriver itself, so there's no Selenium Grid or Docker to manage.

## Design choices and trade-offs

- **Testing production, not a build in CI.** The site lives in a separate repo and deploys
  automatically, so the most useful question is "is the live site OK?". The daily schedule
  answers it. Trade-off: a bug is caught after deploy, not before. The fix is to also run this
  against the Vercel preview URL on each PR (`BASE_URL` already supports it).
- **Third-party links are not requested.** LinkedIn, GitHub and Strava rate-limit or block
  bots (LinkedIn answers 999), which would make the suite flaky for reasons I can't fix. The
  tests check the links are well-formed and safe instead. A separate weekly link checker would
  be the right place for live checks.
- **Asserting structure, not copy.** Tests check "one Current badge on the newest job", not the
  exact job title, so updating my resume doesn't break the suite. The three featured project
  names are the one deliberate exception.
- **axe-core injected directly**, not via `@axe-core/webdriverio`, because that package
  didn't support WebdriverIO v10 at the time. It's also only a few lines and easy to follow.
- **Mocha, plain JavaScript.** Smallest setup. TypeScript would add type-checked page objects,
  which is worth it on a bigger suite.
- **Chrome only.** Enough for a portfolio. Adding Firefox is one more entry in `capabilities`.

## Waits, not sleeps

There is no `browser.pause()` in this suite. Every check waits for a *condition*:

- `expect(el).toBeDisplayedInViewport()` and the other WebdriverIO matchers retry until they
  pass or `waitforTimeout` runs out.
- `el.waitForDisplayed()` waits for one element.
- `browser.waitUntil(fn)` polls any condition I write.

A fixed sleep is either too short (flaky on a slow CI machine) or too long (slow every time).
A condition wait finishes as soon as the page is ready.

## Flaky tests

1. **Prevent**: condition waits, stable selectors, independent tests (fresh page per test that
   changes state, fresh browser per spec file), no calls to third-party sites.
2. **Contain**: one retry per spec file in CI only. Locally there are no retries, so flakiness
   shows up while developing instead of being hidden.
3. **Diagnose**: screenshot on failure, uploaded by CI. If a test only passes on retry, that is
   a bug to fix, not a pass. The retry buys time; it isn't the fix.

## Next steps if this were a product team's suite

- Run against each PR's preview deploy before merging.
- Visual regression (`@wdio/visual-service`) for layout changes.
- More browsers via `capabilities`, or a cloud grid.
- TypeScript and a lint step.
