import fs from 'node:fs';
import { browser } from '@wdio/globals';

// One place to switch targets: the live site by default, or e.g. a local build.
//   BASE_URL=http://localhost:3000 npm test
const baseUrl = process.env.BASE_URL || 'https://patelhenil.com';

// Headless in CI (GitHub sets CI=true). Run `HEADED=1 npm test` to watch it locally.
const headless = process.env.CI === 'true' || !process.env.HEADED;

export const config = {
  runner: 'local',
  specs: ['./test/specs/**/*.e2e.js'],

  // Each spec file gets its own fresh browser session. Two run in parallel.
  maxInstances: 2,

  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: [
          ...(headless ? ['--headless=new'] : []),
          '--window-size=1280,900',
          '--no-sandbox', // needed inside CI containers
          '--disable-dev-shm-usage', // /dev/shm is tiny in containers
        ],
        // Optional: point at an existing Chrome instead of letting WebdriverIO download one.
        ...(process.env.CHROME_BIN ? { binary: process.env.CHROME_BIN } : {}),
      },
    },
  ],

  baseUrl,
  logLevel: 'warn',

  // How long $().waitFor*() and the expect() matchers keep retrying before failing.
  waitforTimeout: 10000,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 2,

  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 60000 },
  reporters: ['spec'],

  // Retry a failed spec file once in CI only, so a network blip doesn't fail the build.
  // Locally a failure fails immediately, so real flakiness stays visible.
  specFileRetries: process.env.CI === 'true' ? 1 : 0,

  // Save a screenshot of every failed test. CI uploads this folder as an artifact.
  afterTest: async function (test, context, { passed }) {
    if (passed) return;
    fs.mkdirSync('./screenshots', { recursive: true });
    const name = `${test.parent} ${test.title}`.replace(/[^a-z0-9]+/gi, '_');
    await browser.saveScreenshot(`./screenshots/${name}.png`);
  },
};
