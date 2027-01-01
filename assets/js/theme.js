/* Sets the chosen theme before the first paint. Loaded as a plain script in the head of every page. */
(function () {
  var T = { stealth: '#071a1e', light: '#ffffff', dark: '#0d1117', dimmed: '#22272e', midnight: '#000000', paper: '#faf6ee', forest: '#0d1a14', ember: '#1a1210', contrast: '#000000' }, d = document.documentElement, q = matchMedia('(prefers-color-scheme:dark)');
  function now() { try { var v = localStorage.getItem('se-theme'); return v === 'auto' || T[v] ? v : 'stealth'; } catch (e) { return 'stealth'; } }
  function put(v) { var t = v === 'auto' ? (q.matches ? 'dark' : 'light') : v, m = document.querySelector('meta[name=theme-color]'); d.setAttribute('data-theme', t); if (m) m.content = T[t]; }
  function set(v) { try { localStorage.setItem('se-theme', v); } catch (e) { /* lasts until the page is closed */ } put(v); dispatchEvent(new Event('se-theme')); }
  put(now()); q.addEventListener('change', function () { if (now() === 'auto') { put('auto'); dispatchEvent(new Event('se-theme')); } });
  addEventListener('storage', function (e) { if (e.key === 'se-theme') { put(now()); dispatchEvent(new Event('se-theme')); } });
  window.seTheme = { now: now, set: set };
})();
