(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'snowCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = 0;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = reduced ? 0 : Math.min(90, Math.max(28, Math.floor(innerWidth / 18)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      r: 0.6 + Math.random() * 2,
      vy: 0.18 + Math.random() * 0.48,
      vx: -0.12 + Math.random() * 0.24,
      a: 0.24 + Math.random() * 0.58,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of particles) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t * 0.00035 + p.phase) * 0.12;
      if (p.y > innerHeight + 8) { p.y = -8; p.x = Math.random() * innerWidth; }
      if (p.x > innerWidth + 8) p.x = -8;
      if (p.x < -8) p.x = innerWidth + 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(225,233,255,${p.a})`;
      ctx.fill();
    }
    if (!reduced) rafId = requestAnimationFrame(draw);
  }

  resize();
  if (!reduced) rafId = requestAnimationFrame(draw);
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else if (!reduced) { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(draw); }
  });

  const nav = document.querySelector('.site-nav');
  const updateNav = () => nav?.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = id && id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  const revealTargets = document.querySelectorAll('.section-head,.feature,.step,.plan,.support-card,.faq-item');
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add('reveal-visible'));

  const mock = document.querySelector('.mock');
  if (mock && !reduced && matchMedia('(pointer:fine)').matches) {
    mock.addEventListener('pointermove', e => {
      const r = mock.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      mock.style.transform = `perspective(900px) rotateY(${px * 3.2}deg) rotateX(${py * -2.6}deg) translateY(-2px)`;
    });
    mock.addEventListener('pointerleave', () => { mock.style.transform = ''; });
  }

  document.querySelectorAll('.mock-cat').forEach(btn => {
    btn.addEventListener('click', () => {
      const main = document.querySelector('.mock-main');
      main?.classList.add('is-changing');
      setTimeout(() => main?.classList.remove('is-changing'), 180);
    });
  });

  document.querySelectorAll('.mock-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const main = document.querySelector('.mock-main');
      main?.classList.add('is-changing');
      setTimeout(() => main?.classList.remove('is-changing'), 180);
    });
  });
})();
