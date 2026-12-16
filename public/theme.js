/* uftakt — light / dark appearance, shared by every page.
 * Loaded in <head> before the CSS (nuxt.config), so the page never flashes in the wrong colours.
 *
 *   uftakt.theme    { [email]: 'system' | 'light' | 'dark' }  — the choice is saved per account
 *   uftakt.account  the signed-in email, mirrored from Supabase by plugins/theme.client.js
 *                   (this script runs before Supabase is loaded)
 *
 * Signed out, or no choice yet → follow the device (prefers-color-scheme).
 * The result lands on <html data-ui="graphit"> (dark) or <html data-ui="hell"> (light);
 * all colours in styles.css / pages.css hang off that attribute.
 * Pages can listen for the 'uftakt:theme' event (detail = 'graphit' | 'hell').
 *
 * Preview / testing: add ?ui=light or ?ui=dark to any page's address to force that
 * look, whatever the device or account says. It sticks for this browser tab
 * (sessionStorage) while you click around; ?ui=system ends it.
 */
(function () {
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const read = (k) => { try { return JSON.parse(localStorage.getItem('uftakt.' + k)); } catch (e) { return null; } };
  const account = () => { const a = read('account'); return a ? String(a).toLowerCase() : null; };

  // ?ui=light | dark | system — a preview override for this tab (see above)
  const PREVIEW = 'uftakt.uiPreview';
  const asked = new URLSearchParams(location.search).get('ui');
  try {
    if (asked === 'light' || asked === 'dark') sessionStorage.setItem(PREVIEW, asked);
    else if (asked === 'system') sessionStorage.removeItem(PREVIEW);
  } catch (e) { /* storage blocked */ }
  const preview = () => { try { return sessionStorage.getItem(PREVIEW); } catch (e) { return null; } };

  function choice() {
    const who = account();
    if (!who) return 'system';
    const c = (read('theme') || {})[who];
    return c === 'light' || c === 'dark' ? c : 'system';
  }

  function apply() {
    const c = preview() || choice();
    const ui = c === 'dark' || (c === 'system' && dark.matches) ? 'graphit' : 'hell';
    if (root.dataset.ui === ui) return;
    root.dataset.ui = ui;
    tint();
    dispatchEvent(new CustomEvent('uftakt:theme', { detail: ui }));
  }

  // the installed app's title bar takes the page background
  function tint() {
    const meta = document.querySelector('meta[name="theme-color"]');
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (meta && bg) meta.content = bg;
  }

  function set(c) {
    const who = account();
    if (!who) return;                      // signed out: nothing to save, the device decides
    const all = read('theme') || {};
    all[who] = c;
    try { localStorage.setItem('uftakt.theme', JSON.stringify(all)); } catch (e) { /* storage blocked */ }
    apply();
  }

  // the signed-in account (plugins/theme.client.js) → its saved appearance
  function setAccount(email) {
    try {
      if (email) localStorage.setItem('uftakt.account', JSON.stringify(String(email).toLowerCase()));
      else localStorage.removeItem('uftakt.account');
    } catch (e) { /* storage blocked */ }
    apply();
  }

  apply();
  dark.addEventListener('change', apply);                     // device switches light/dark
  addEventListener('focus', apply);                           // …and as a fallback when you come back
  document.addEventListener('visibilitychange', apply);
  addEventListener('storage', (e) => {                        // another tab signs in/out or changes it
    if (e.key === 'uftakt.theme' || e.key === 'uftakt.account') apply();
  });

  addEventListener('DOMContentLoaded', tint);                // the CSS is in by now

  window.uftaktTheme = { get: choice, set, apply, setAccount, signedIn: () => !!account() };
})();
