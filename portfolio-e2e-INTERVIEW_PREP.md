# WebdriverIO suite: interview prep

Not part of the repo. Read this with the code open next to it.

## How to describe it (30 seconds)

"I hadn't used WebdriverIO, so I picked it up by writing an end-to-end suite for my own
portfolio site. It's 18 tests in five spec files: navigation, key content, links, a mobile
viewport, and accessibility plus a basic load-time budget. It uses one page object, so no spec
has a raw selector. It runs headless Chrome in GitHub Actions on every push, every PR and once a
day against the live site, retries a failed spec file once in CI only, and uploads a screenshot
when something fails."

Be honest that it's a recent learning project. Mention you've used Selenium and Playwright in
coursework and Jest at Vortex. WebdriverIO sits between those two, which is a good bridge.

## Likely questions and answers

**Why page objects?**
Selectors and page actions live in one file. If the markup changes, I update one getter, not
every test. Specs then read like user steps (`goToSection('Projects')`) instead of CSS.
Trade-off: an extra layer. On a one-page site it's small, but it's the habit that scales.

**Why getters instead of storing elements in variables?**
A getter runs the lookup each time it's used, so after a re-render I never hold a stale
element reference.

**How did you choose selectors?**
Attributes that carry meaning and rarely change: `aria-label`, `aria-controls`, ids, link text.
Not styling classes like `btn-primary`, which change with a redesign. On a team I'd ask for
`data-testid` attributes for anything without a good semantic hook.

**Waits vs sleeps?**
No `pause()` anywhere. WebdriverIO's `expect` matchers retry until they pass or time out
(10 s here), `waitForDisplayed` waits for an element, and `waitUntil` polls any condition. A
sleep is either too short and flaky, or too long and slow. Example: the nav links smooth-scroll,
and `toBeDisplayedInViewport()` simply retries until the section arrives.

**How do you handle flaky tests?**
Prevent, contain, diagnose. Prevent with condition waits, stable selectors, independent tests
and no third-party calls. Contain with one retry per spec file in CI only; locally there are no
retries so flakiness stays visible. Diagnose with screenshots on failure. A test that only
passes on retry gets fixed or quarantined with a ticket, not ignored.

**Why not test the LinkedIn/GitHub links actually load?**
Those sites block or rate-limit bots (LinkedIn returns status 999), so the suite would fail for
reasons outside my control. I check the links are well-formed and use `rel="noreferrer"`. Live
checks belong in a separate scheduled link checker.

**What's `rel="noreferrer"` for?**
A link with `target="_blank"` and no `noopener`/`noreferrer` gives the new tab access to
`window.opener`, so a malicious page could redirect the original tab ("reverse tabnabbing").

**How does CI run it?**
GitHub Actions on `ubuntu-latest`: checkout, Node 22 with npm cache, `npm ci`, `npm test`.
GitHub sets `CI=true`, which my config uses to turn on headless mode and the retry. The runner
image already has Chrome; WebdriverIO downloads the matching ChromeDriver. If anything fails,
the screenshots folder is uploaded as an artifact. It also runs on a daily cron, because the
site can break without this repo changing.

**Why `npm ci` and not `npm install`?**
`npm ci` installs exactly what's in `package-lock.json` and fails if it doesn't match
`package.json`, so CI runs the same versions as my machine.

**Why `--no-sandbox` and `--disable-dev-shm-usage`?**
Inside containers Chrome often can't use its sandbox, and `/dev/shm` is small, which makes Chrome
crash on bigger pages. Both are standard CI flags.

**How do the tests stay independent?**
Each spec file runs in its own browser session (that's how the WebdriverIO runner works), and
tests that change state get a fresh page in `beforeEach`. Read-only tests share one load in
`before` to save time.

**You test production. Isn't that late?**
Yes, that's the main trade-off. The site deploys automatically from another repo, so "is the
live site OK" was the useful question. The improvement is running the same suite against each
PR's Vercel preview URL before merge. `BASE_URL` already makes that a config change.

**How does the accessibility check work?**
I inject axe-core into the page with `browser.execute(axe.source)`, run `axe.run()` in the page,
and fail on serious or critical WCAG 2 A/AA violations. I checked it works by removing an image's
`alt` attribute, which axe reports as critical `image-alt`. Automated tools catch roughly a third
of accessibility problems, so it's a floor, not an audit.

**Why didn't you use `@axe-core/webdriverio`?**
Its peer dependency didn't accept WebdriverIO v10 yet, and I didn't want `--legacy-peer-deps`.
Injecting axe directly is a few lines.

**What does the performance test measure?**
The browser's Navigation Timing API: when DOMContentLoaded and load finished. Budgets are
generous (3 s and 5 s) to catch a big regression. Real performance work would use Lighthouse CI.

**Why does the "Current" badge test use `ignoreCase`?**
CSS uppercases it, and `getText()` returns the rendered text, so it reads "CURRENT". I hit this
on the first run.

**Why does the Copy test accept two outcomes?**
Headless Chrome can block clipboard access. The site handles that with a fallback message, so
the test checks the user always gets feedback, either "Copied" or the fallback.

**WebdriverIO vs Selenium vs Playwright?**
WebdriverIO and Selenium both speak the W3C WebDriver protocol, so they drive real browsers the
same way a grid or cloud provider does. WebdriverIO adds auto-waiting matchers, a test runner,
parallelism and reporters out of the box, which raw Selenium leaves to you. Playwright uses its
own protocol, is very fast and has great tooling, but doesn't run on standard WebDriver grids.

**What would you add next?**
PR preview runs, visual regression, Firefox, TypeScript.

## Things to actually do before the interview

1. Run it yourself: `npm ci`, then `HEADED=1 npm test`, and watch it.
2. Break something on purpose (change a selector in `home.page.js`), read the failure and the
   screenshot, then fix it.
3. Add one test yourself, for example "the footer Back to top link scrolls to the top". If you
   can write that without help, you can explain the rest.
