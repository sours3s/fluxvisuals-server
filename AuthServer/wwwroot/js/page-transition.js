(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function navigate(url) {
    if (reduced) { location.href = url; return; }
    if (document.startViewTransition) {
      document.startViewTransition(() => { location.href = url; });
    } else {
      document.documentElement.classList.add('page-leaving');
      setTimeout(() => { location.href = url; }, 220);
    }
  }

  document.querySelectorAll('a[href^="/"]:not([target])').forEach(link => {
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    link.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.getAttribute('href') === '/' && location.pathname === '/') return;
      e.preventDefault();
      navigate(url.href);
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventedDefault?.();
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  document.documentElement.classList.add('page-ready');
})();
