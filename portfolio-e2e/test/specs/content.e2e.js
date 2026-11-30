import { browser, expect } from '@wdio/globals';
import HomePage from '../pageobjects/home.page.js';

describe('Key content', () => {
  before(async () => {
    // These tests only read the page, so one page load is enough for the whole block.
    await HomePage.open();
  });

  it('lists work experience, newest first, with one current role', async () => {
    const jobs = await HomePage.jobs;
    expect(jobs.length).toBeGreaterThan(0);

    // Exactly one "Current" badge, and it is on the first (newest) job.
    const badges = await HomePage.section('experience').$$('.pill');
    expect(badges.length).toBe(1);
    // CSS uppercases the badge, and getText() returns the rendered text ("CURRENT").
    await expect(jobs[0].$('.pill')).toHaveText('Current', { ignoreCase: true });
  });

  it('shows the featured projects', async () => {
    const titles = await HomePage.projectTitles.map((el) => el.getText());
    expect(titles).toEqual(expect.arrayContaining(['Clinical EMR Copilot', 'De-IdentifAI', 'SalesSync']));
  });

  it('has a mailto link whose address matches the visible text', async () => {
    const href = await HomePage.emailLink.getAttribute('href');
    const address = href.replace('mailto:', '');
    expect(address).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/i);
    await expect(HomePage.emailLink).toHaveText(expect.stringContaining(address));
  });

  it('gives feedback when "Copy" is clicked', async () => {
    await HomePage.copyButton.scrollIntoView();
    await HomePage.copyButton.click();

    // Headless Chrome may block clipboard access, so either outcome is valid:
    // the button says "Copied", or the fallback message tells the user what to do.
    // waitUntil polls this function until it returns true (or times out).
    await browser.waitUntil(
      async () =>
        (await HomePage.copyButton.getText()).includes('Copied') ||
        (await HomePage.copyStatus.getText()).length > 0,
      { timeoutMsg: 'Copy button gave no feedback' },
    );
  });
});
