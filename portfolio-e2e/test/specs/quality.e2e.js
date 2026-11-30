import { browser, expect } from '@wdio/globals';
import axe from 'axe-core';
import HomePage from '../pageobjects/home.page.js';

describe('Accessibility and performance smoke checks', () => {
  before(async () => {
    await HomePage.open();
  });

  it('has no serious or critical accessibility violations (axe-core)', async () => {
    // Inject the axe-core library into the page, run it there, and return the result.
    await browser.execute(axe.source);
    // execute() waits for a returned Promise, so axe.run's result comes straight back.
    const results = await browser.execute(() =>
      window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }),
    );

    // Keep the assertion readable: just the rule id, impact and how many elements failed.
    const blocking = results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact))
      .map((v) => `${v.impact}: ${v.id} (${v.nodes.length} element(s))`);

    expect(blocking).toEqual([]);
  });

  it('loads within a basic time budget', async () => {
    // Navigation Timing API: numbers the browser recorded for this page load.
    const timing = await browser.execute(() => {
      const [nav] = performance.getEntriesByType('navigation');
      return { domContentLoaded: nav.domContentLoadedEventEnd, load: nav.loadEventEnd };
    });

    // Generous budgets: this catches a big regression, it is not a Lighthouse audit.
    expect(timing.domContentLoaded).toBeLessThan(3000);
    expect(timing.load).toBeLessThan(5000);
  });
});
