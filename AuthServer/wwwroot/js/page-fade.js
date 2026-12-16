(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fadeTo(callback) {
    if (reduced) { callback(); return; }
    const root = document.documentElement;
    root.animate([
      { opacity: 1, filter: 'blur(0)', transform: 'translateY(0) scale(1)' },
      { opacity: 0, filter: 'blur(5px)', transform: 'translateY(-5px) scale(.992)' }
    ], { duration: 220, easing: 'ease-out', fill: 'forwards' });
    setTimeout(callback, 220);
  }

  function bindAuthLinks() {
    document.querySelectorAll('a[href="/login.html"],a[href="/register.html"],a[href="/account.html"]').forEach(link => {
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const href = link.getAttribute('href');
        fadeTo(() => {
          if (typeof fvOpenView === 'function') {
            fvOpenView(href);
          } else {
            location.href = href;
          }
        });
      }, true);
    });
  }

  bindAuthLinks();

  window.addEventListener('pageshow', () => {
    const root = document.documentElement;
    if (reduced) return;
    root.animate([
      { opacity: 0, filter: 'blur(6px)', transform: 'translateY(8px) scale(.992)' },
      { opacity: 1, filter: 'blur(0)', transform: 'translateY(0) scale(1)' }
    ], { duration: 420, easing: 'cubic-bezier(.16,.84,.24,1)' });
  });

  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', () => {
      const btn = form.querySelector('button[type="submit"]');
      if (btn && !btn.disabled) {
        btn.style.transition = 'opacity .18s, transform .18s';
        btn.style.opacity = '.72';
      }
    });
  });
})();
