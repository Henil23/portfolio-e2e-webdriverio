import { browser, expect } from '@wdio/globals';
import HomePage from '../pageobjects/home.page.js';

// The CSS switches to the hamburger menu at max-width: 640px.
const PHONE = { width: 390, height: 844 }; // iPhone 12-15 size

describe('Mobile layout', () => {
  before(async () => {
    // This spec file runs in its own browser session, so resizing here
    // cannot leak into the desktop specs.
    await browser.setWindowSize(PHONE.width, PHONE.height);
  });

  beforeEach(async () => {
    await HomePage.open();
  });

  it('hides the desktop nav and shows the menu button', async () => {
    await expect(HomePage.desktopNav).not.toBeDisplayed();
    await expect(HomePage.menuButton).toBeDisplayed();
    await expect(HomePage.menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the menu, then closes it after a link is tapped', async () => {
    await HomePage.openMobileMenu();
    await expect(HomePage.menuButton).toHaveAttribute('aria-expanded', 'true');

    await HomePage.mobileNavLink('Projects').click();

    await expect(HomePage.mobileNav).not.toBeExisting();
    await expect(browser).toHaveUrl(expect.stringContaining('#projects'));
  });

  it('does not scroll sideways', async () => {
    const overflow = await browser.execute(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
