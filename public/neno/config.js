// Where the Neno demo APIs run. demo-shim.js looks at this, once per page.
//   primary: the main demo server, on its own path /neno-demos. Tried first for the demos listed in NENO_FIRST.
//   backup: the backup server, used by the demos whose NENO_FALLBACK is 'backup' when the primary does not answer within 2 seconds (it scales to zero: the first request after idle takes about 45 s, the shim waits up to 70 s and shows a note), path '' (the API is at the root of the backup host)
//   browser: the demo's own Neno program (a Linux file in /neno/run/) runs inside the page, through the service worker /neno/sw.js. No server, data stays in the browser.
// Use full addresses without a trailing slash. Nothing else needs editing.
window.NENO_HOSTS = {
  primary: 'https://delirious-starship-dissuade.ngrok-free.dev/neno-demos',
  backup: 'https://neno-snip.agreeabledesert-b2caaf68.norwayeast.azurecontainerapps.io'
};
// Per demo: the path under the primary or backup host.
window.NENO_APPS = { todo: '/todo', shortener: '/shortener', petstore: '/petstore' };
// Per demo: what is tried first ('primary' or 'browser') and what comes after the primary ('browser' or 'backup').
window.NENO_FIRST = { todo: 'primary', shortener: 'primary', petstore: 'primary', guestbook: 'browser', notes: 'browser' };
window.NENO_FALLBACK = { todo: 'browser', petstore: 'browser', shortener: 'backup', guestbook: 'browser', notes: 'browser' };
// Per demo: the path under the backup host, when it differs from NENO_APPS (Snip's backup serves /api and /go at its root).
window.NENO_BACKUP_APPS = { shortener: '' };
window.NENO_API = {};
