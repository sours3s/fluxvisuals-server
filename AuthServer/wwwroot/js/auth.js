(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add(location.pathname.includes('account') ? 'account-page' : 'auth-page');

  const card = document.querySelector('.auth-card');
  if (card) requestAnimationFrame(() => card.classList.add('is-ready'));

  document.querySelectorAll('.field input').forEach(input => {
    input.addEventListener('invalid', () => {
      input.closest('.field')?.classList.add('has-error');
      setTimeout(() => input.closest('.field')?.classList.remove('has-error'), 900);
    });
  });

  let viewBusy = false;
  document.querySelectorAll('.side-link[data-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (viewBusy) return;
      const target = document.getElementById('view-' + btn.dataset.view);
      if (!target || !target.hidden) return;
      viewBusy = true;
      const current = document.querySelector('.view:not([hidden])');
      const finish = () => {
        document.querySelectorAll('.view').forEach(v => v.hidden = v !== target);
        target.hidden = false;
        target.classList.remove('is-leaving','is-entering');
        target.classList.add('is-entering');
        document.querySelectorAll('.side-link[data-view]').forEach(x => x.classList.toggle('active', x === btn));
        viewBusy = false;
      };
      if (!reduced && current) {
        current.classList.add('is-leaving');
        setTimeout(finish, 160);
      } else finish();
    }, true);
  });

  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', () => {
      const submit = form.querySelector('button[type="submit"]');
      if (submit && !submit.disabled) submit.dataset.authSubmitted = 'true';
    }, { once: false });
  });
})();
