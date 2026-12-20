// Runs before Angular boots (external file so the CSP can stay script-src 'self'): no white flash on dark theme.
try { if (localStorage.getItem('gold-theme') !== 'light') { document.documentElement.classList.add('dark'); } } catch (e) { document.documentElement.classList.add('dark'); }
