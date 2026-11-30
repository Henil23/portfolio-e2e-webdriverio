import { $, $$ } from '@wdio/globals';
import Page from './page.js';

// Every selector for the home page lives here, and nowhere in the specs.
// If the markup changes, this is the only file to update.
class HomePage extends Page {
  // Header and navigation
  get desktopNav() {
    return $('nav[aria-label="Main navigation"]');
  }
  get menuButton() {
    return $('button[aria-controls="mobile-navigation"]');
  }
  get mobileNav() {
    return $('#mobile-navigation');
  }
  get resumeLink() {
    return this.desktopNav.$('a*=Resume');
  }
  navLink(label) {
    return this.desktopNav.$(`a=${label}`);
  }
  mobileNavLink(label) {
    return this.mobileNav.$(`a=${label}`);
  }

  // Content
  get heading() {
    return $('h1');
  }
  section(id) {
    return $(`#${id}`);
  }
  get jobs() {
    return $$('#experience .job');
  }
  get projectTitles() {
    return $$('#projects .card h3');
  }
  get emailLink() {
    return $('a[href^="mailto:"]');
  }
  get copyButton() {
    return $('.copy-button');
  }
  get copyStatus() {
    return $('.copy-status');
  }

  // Links
  get allLinks() {
    return $$('a[href]');
  }
  get newTabLinks() {
    return $$('a[target="_blank"]');
  }

  // Actions: specs say what the user does, the page object knows how.
  async goToSection(label) {
    await this.navLink(label).click();
  }

  async openMobileMenu() {
    await this.menuButton.click();
    await this.mobileNav.waitForDisplayed();
  }
}

export default new HomePage();
