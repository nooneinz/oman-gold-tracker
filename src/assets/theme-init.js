// Runs before Angular boots (external file so the CSP can stay script-src 'self'): no white flash on dark theme.
try {
  var t = localStorage.getItem('gold-theme');
  var dark = t === 'auto' ? window.matchMedia('(prefers-color-scheme: dark)').matches : t !== 'light';
  if (dark) { document.documentElement.classList.add('dark'); }
} catch (e) { document.documentElement.classList.add('dark'); }
