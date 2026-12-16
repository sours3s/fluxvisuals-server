(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const style = document.createElement('style');
  style.textContent = `
    html.auth-route-booting body { opacity: 0; }
    #auth-route-overlay {
      position: fixed; inset: 0; z-index: 2147483647;
      background: #05060a; pointer-events: none; opacity: 0; visibility: hidden;
      transition: opacity 220ms cubic-bezier(.4,0,.2,1), visibility 220ms;
    }
    #auth-route-overlay.visible { visibility: visible; opacity: 1; }
    #auth-route-overlay.opening { visibility: visible; animation: authRouteIn 420ms cubic-bezier(.16,.84,.24,1) forwards; }
    @keyframes authRouteIn { from { opacity: 1 } to { opacity: 0; visibility: hidden } }
    body.auth-route-ready { animation: authPageIn 420ms cubic-bezier(.16,.84,.24,1) both; }
    @keyframes authPageIn { from { opacity: 0; transform: translateY(8px) scale(.992); filter: blur(5px) } to { opacity: 1; transform: none; filter: blur(0) } }
  `;
  document.head.appendChild(style);

  let overlay = document.getElementById('auth-route-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'auth-route-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }

  if (!reduced) {
    document.body.classList.add('auth-route-ready');
  }

  function runFadeThen(action) {
    if (reduced) { action(); return; }
    overlay.className = 'visible';
    setTimeout(action, 220);
  }

  function openAuth(path) {
    if (typeof window.fvOpenView === 'function') {
      window.fvOpenView(path);
    } else {
      runFadeThen(() => { location.href = path; });
    }
  }

  function closeAuth() {
    if (typeof window.fvCloseView === 'function') {
      window.fvCloseView();
    } else {
      runFadeThen(() => { location.href = '/'; });
    }
  }

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const raw = a.getAttribute('href');
    if (!raw) return;

    let url;
    try { url = new URL(raw, location.href); } catch (_) { return; }
    if (url.origin !== location.origin) return;

    if (url.pathname === '/login.html') {
      e.preventDefault(); e.stopImmediatePropagation(); openAuth('/login.html');
    } else if (url.pathname === '/register.html') {
      e.preventDefault(); e.stopImmediatePropagation(); openAuth('/register.html');
    } else if (url.pathname === '/account.html') {
      e.preventDefault(); e.stopImmediatePropagation(); openAuth('/account.html');
    } else if (url.pathname === '/' && (location.pathname === '/login.html' || location.pathname === '/register.html' || location.pathname === '/account.html')) {
      e.preventDefault(); e.stopImmediatePropagation(); closeAuth();
    }
  }, true);

  window.addEventListener('pageshow', () => {
    if (reduced) return;
    overlay.className = 'opening';
  });
})();
