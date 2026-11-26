(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Intro
  const intro = $('#intro');
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    intro.classList.add('done');
    document.body.classList.add('ready');
    playTerminal();
  };
  setTimeout(start, 2600);
  intro.addEventListener('click', start);
  addEventListener('keydown', start, { once: true });

  // Scroll progress
  const bar = $('#progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Reveal on scroll
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      revealer.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => {
    const siblings = $$(':scope > .reveal', el.parentElement);
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 80}ms`;
    revealer.observe(el);
  });

  // Active nav link
  const links = $$('.nav a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('active', a.dataset.section === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => spy.observe(document.getElementById(a.dataset.section)));

  // Terminal lines
  function playTerminal() {
    $$('#terminal .t-line').forEach((line, i) => {
      setTimeout(() => line.classList.add('show'), 500 + i * 520);
    });
  }

  // 3D robot (Spline scene), loaded only when the hero device is near the viewport
  const device = $('#device');
  const robot = $('#robot');
  const robotWatch = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    robotWatch.disconnect();
    try {
      const { Application } = await import('https://unpkg.com/@splinetool/runtime@1.12.36/build/runtime.js');
      const app = new Application($('#robotCanvas'));
      await app.load('https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode');
      robot.classList.add('loaded');
    } catch {
      device.classList.add('no-robot');
    }
  }, { rootMargin: '400px' });
  robotWatch.observe(device);

  // Counters
  const fmt = (n) => n.toLocaleString('en-US');
  const counter = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      counter.unobserve(e.target);
      const to = Number(e.target.dataset.to);
      if (reduced) return;
      const t0 = performance.now();
      const dur = 1500;
      const tick = (now) => {
        const p = Math.min((now - t0) / dur, 1);
        e.target.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      setTimeout(() => { e.target.textContent = fmt(to); }, dur + 300);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach((el) => {
    if (!reduced) el.textContent = '0';
    counter.observe(el);
  });

  // Copy email
  const copy = $('#copyEmail');
  copy.addEventListener('click', async () => {
    const email = copy.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = 'Copied!';
    } catch {
      copy.textContent = email;
    }
    setTimeout(() => { copy.textContent = 'Copy Email'; }, 2200);
  });

  $('#year').textContent = new Date().getFullYear();
})();
