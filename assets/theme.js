/* Light/dark switch for the Core, Reference and search pages.
   With no choice stored, the page follows the device's appearance setting
   (prefers-color-scheme): dark when the device is set to dark, otherwise
   light. Light is the fallback when the browser reports no preference.
   A click on the button stores the reader's choice in localStorage under
   "craft-theme", and a stored choice wins over the device setting. If a click
   brings the page back to what the device asks for, the stored choice is
   removed, so the page follows the device again from then on.
   A small inline script in <head> applies the same rule before the page is
   drawn; this file runs the button and keeps the page in step. */
(() => {
  const KEY = 'craft-theme';
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const query = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try {
      const value = localStorage.getItem(KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch (error) { return null; }
  }
  function system() {
    return query && query.matches ? 'dark' : 'light';
  }
  function wanted() {
    return stored() || system();
  }
  function current() {
    return root.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function render() {
    const dark = current() === 'dark';
    button.textContent = dark ? 'Light mode' : 'Dark mode';
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  function apply(theme) {
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    render();
  }

  button.addEventListener('click', () => {
    const next = current() === 'dark' ? 'light' : 'dark';
    apply(next);
    try {
      if (next === system()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch (error) { /* The choice lasts for this page only. */ }
  });
  // Follow a change to the device setting (for example an automatic switch at
  // sunset) while the page is open, unless the reader has chosen a theme.
  if (query) {
    const follow = () => { if (!stored()) apply(system()); };
    if (query.addEventListener) query.addEventListener('change', follow);
    else if (query.addListener) query.addListener(follow);
  }
  // Keep other open tabs, and pages restored by the Back button, in step.
  window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) apply(wanted()); });
  window.addEventListener('pageshow', event => { if (event.persisted) apply(wanted()); });
  apply(wanted());
  button.hidden = false;
})();
