// Runs in <head> before the page paints: picks the saved theme, or the system's, so the page never
// flashes the wrong colours. site.js handles the toggle button.
(() => {
  let theme = null;
  try { theme = localStorage.getItem('pofuduk-theme'); } catch { /* storage blocked */ }
  if (theme !== 'light' && theme !== 'dark') theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
})();
