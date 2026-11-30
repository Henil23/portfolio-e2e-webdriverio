import { browser, expect } from '@wdio/globals';
import HomePage from '../pageobjects/home.page.js';

describe('Navigation', () => {
  beforeEach(async () => {
    await HomePage.open();
  });

  it('loads the home page with the right title', async () => {
    await expect(browser).toHaveTitle(expect.stringContaining('Henil Patel'));
    await expect(HomePage.heading).toHaveText(expect.stringContaining('Henil Patel'));
  });

  // Data-driven: one test per nav link, generated from this table.
  const sections = [
    { label: 'Experience', id: 'experience' },
    { label: 'Projects', id: 'projects' },
    { label: 'About', id: 'about' },
    { label: 'Contact', id: 'contact' },
  ];

  for (const { label, id } of sections) {
    it(`"${label}" scrolls to the #${id} section`, async () => {
      await HomePage.goToSection(label);

      // No sleep: both matchers retry until they pass or waitforTimeout runs out.
      // That covers the smooth-scroll animation without guessing how long it takes.
      await expect(browser).toHaveUrl(expect.stringContaining(`#${id}`));
      await expect(HomePage.section(id)).toBeDisplayedInViewport();
    });
  }

  it('opens the resume PDF in a new tab, and the PDF is served', async () => {
    await expect(HomePage.resumeLink).toHaveAttribute('target', '_blank');

    // Check the file itself with a plain HTTP request instead of opening a PDF viewer.
    // getProperty('href') gives the absolute URL, unlike getAttribute('href').
    const url = await HomePage.resumeLink.getProperty('href');
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/pdf');
  });
});
