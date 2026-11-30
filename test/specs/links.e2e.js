import { browser, expect } from '@wdio/globals';
import HomePage from '../pageobjects/home.page.js';

describe('Links', () => {
  before(async () => {
    await HomePage.open();
  });

  it('every link has a usable href', async () => {
    const hrefs = await HomePage.allLinks.map((a) => a.getAttribute('href'));
    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of hrefs) {
      // Allowed: in-page anchors, site paths, mailto, and https. No http:, no empty, no "#".
      expect(href).toMatch(/^(#.+|\/.+|mailto:.+|https:\/\/.+)$/);
    }
  });

  it('every in-page anchor points at an element that exists', async () => {
    const hrefs = await HomePage.allLinks.map((a) => a.getAttribute('href'));
    const ids = [...new Set(hrefs.filter((h) => h.startsWith('#')).map((h) => h.slice(1)))];

    for (const id of ids) {
      // A plain `expect` here, not a matcher, so the failure message names the broken id.
      const exists = await browser.execute((x) => document.getElementById(x) !== null, id);
      expect({ id, exists }).toEqual({ id, exists: true });
    }
  });

  it('links that open a new tab use rel="noreferrer"', async () => {
    // Without noopener/noreferrer the new tab can reach window.opener
    // and redirect this page ("reverse tabnabbing").
    const links = await HomePage.newTabLinks;
    expect(links.length).toBeGreaterThan(0);

    for (const link of links) {
      await expect(link).toHaveAttribute('rel', expect.stringMatching(/noreferrer|noopener/));
    }
  });
});
