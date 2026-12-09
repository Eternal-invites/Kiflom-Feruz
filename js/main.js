(() => {
  'use strict';

  const WEDDING_DATE = new Date(2027, 1, 13);
  const TIMING = { press: 400, cardReveal: 2200, enterSite: 3800, cleanup: 1500 };

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Envelope opening sequence ---------- */
  const opener = $('#opener');
  const main = $('#invitation');
  let opened = false;

  function openInvitation() {
    if (opened) return;
    opened = true;
    opener.classList.add('is-pressed');
    setTimeout(() => opener.classList.add('is-opening'), TIMING.press);
    setTimeout(() => opener.classList.add('is-revealed'), TIMING.press + TIMING.cardReveal);
    setTimeout(() => {
      window.scrollTo(0, 0);
      document.body.classList.remove('is-locked');
      document.body.classList.add('site-open');
      main.removeAttribute('aria-hidden');
      opener.classList.add('is-leaving');
      setTimeout(() => opener.remove(), TIMING.cleanup);
    }, TIMING.press + TIMING.enterSite);
  }
  $('#seal').addEventListener('click', openInvitation);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Countdown ---------- */
  const cd = Object.fromEntries($$('[data-cd]').map(el => [el.dataset.cd, el]));
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    const s = Math.max(0, Math.floor((WEDDING_DATE - Date.now()) / 1000));
    cd.days.textContent = Math.floor(s / 86400);
    cd.hours.textContent = pad(Math.floor(s / 3600) % 24);
    cd.minutes.textContent = pad(Math.floor(s / 60) % 60);
    cd.seconds.textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Parallax ---------- */
  const parallaxEls = $$('[data-parallax]').map(el => ({
    el, speed: parseFloat(el.dataset.parallax), section: el.closest('section'),
  }));
  let scrollQueued = false;
  function applyParallax() {
    scrollQueued = false;
    const vh = innerHeight;
    for (const p of parallaxEls) {
      const r = p.section.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const offset = (r.top + r.height / 2 - vh / 2) * -p.speed;
      p.el.style.translate = `0 ${offset.toFixed(1)}px`;
    }
  }
  if (!reducedMotion) {
    addEventListener('scroll', () => {
      if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(applyParallax); }
    }, { passive: true });
  }

  /* ---------- Floating gold particles ---------- */
  const canvas = $('#particles');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, particles = [];

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(46, Math.max(18, w * h / 26000)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 0.6 + Math.random() * 1.7,
      vy: 0.06 + Math.random() * 0.2,
      sway: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.5,
    }));
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.y -= p.vy;
      if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
      const x = p.x + Math.sin(t / 2600 + p.phase) * 14 * p.sway;
      const a = p.alpha * (0.6 + 0.4 * Math.sin(t / 900 + p.phase));
      ctx.beginPath();
      ctx.arc(x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(197,161,91,${a.toFixed(3)})`;
      ctx.shadowColor = 'rgba(233,217,187,.9)';
      ctx.shadowBlur = p.r * 4;
      ctx.fill();
    }
    if (!document.hidden) requestAnimationFrame(draw);
  }

  resize();
  addEventListener('resize', resize);
  if (!reducedMotion) {
    requestAnimationFrame(draw);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
  }
})();
