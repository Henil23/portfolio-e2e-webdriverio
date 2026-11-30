import { browser } from '@wdio/globals';

// Base class: anything every page needs. The portfolio has one page today,
// but a second page object would extend this instead of repeating open().
export default class Page {
  open(path = '/') {
    // Relative paths are resolved against baseUrl from wdio.conf.js.
    return browser.url(path);
  }
}
