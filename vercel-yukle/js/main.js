/* TOZKUR Zemin Mühendislik — main.js (bağımlılıksız) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktop = () => matchMedia('(min-width: 901px)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  document.body.classList.add('is-loading');

  /* ---------- preloader: videoları beklemez, en fazla ~1.2 sn ---------- */
  const pre = $('#preloader'), bar = $('.preloader__bar span'), preDepth = $('#preDepth');
  let p = 0;
  const tick = setInterval(() => {
    p = Math.min(p + Math.random() * 18, 92);
    bar.style.width = p + '%'; preDepth.textContent = (p * 0.3).toFixed(1);
  }, 90);
  const finish = () => {
    clearInterval(tick); bar.style.width = '100%'; preDepth.textContent = '30.0';
    setTimeout(() => {
      pre.classList.add('done');
      document.body.classList.remove('is-loading');
      document.documentElement.classList.add('ready');
      document.body.classList.add('ready');
      setTimeout(() => pre.remove(), 1300);
    }, 250);
  };
  const started = performance.now();
  const go = () => setTimeout(finish, Math.max(0, 900 - (performance.now() - started)));
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  setTimeout(() => { if (!document.body.classList.contains('ready')) finish(); }, 2200);

  /* ---------- lazy video: görününce yükle & oynat, çıkınca durdur ---------- */
  const videos = $$('video[data-src]');
  const loadVideo = v => {
    if (v.dataset.loaded) return;
    v.src = v.dataset.src; v.dataset.loaded = '1';
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
  };
  if (!reduced) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) {
          loadVideo(v);
          const pr = v.play(); if (pr) pr.catch(() => {});
        } else if (v.dataset.loaded) v.pause();
      });
    }, { rootMargin: '200px 0px' });
    videos.forEach(v => vio.observe(v));
  }
  // Sekme arka plandayken videoları durdur
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) videos.forEach(v => v.pause());
  });

  /* ---------- reveal ---------- */
  const rio = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('[data-reveal], .step').forEach(el => rio.observe(el));

  /* ---------- header + mobile menu ---------- */
  const header = $('#header'), burger = $('#burger'), mmenu = $('#mmenu');
  const toggleMenu = open => {
    burger.classList.toggle('open', open); mmenu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggleMenu(!mmenu.classList.contains('open')));
  $$('a', mmenu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  // aktif menü
  const navLinks = $$('.nav a');
  const sio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => sio.observe(s));

  /* ---------- scroll-driven efektler (tek rAF döngüsü) ---------- */
  const gauge = $('.gauge'), gFill = $('#gaugeFill'), gDrill = $('#gaugeDrill'), gVal = $('#gaugeVal');
  const wa = $('.wa');
  const pillars = $$('.pillar[data-speed]');
  const parallax = $$('[data-parallax]');
  const field = $('#saha'), rail = $('#fieldRail'), fBar = $('#fieldBar');
  const steps = $('#steps'), sFill = $('#stepsFill');
  const band = $('#band'), bandVid = $('#band video');
  let lastY = 0, ticking = false;

  const sizeField = () => {
    if (!isDesktop()) { field.style.removeProperty('--field-h'); return; }
    const dist = rail.scrollWidth - innerWidth;
    field.style.setProperty('--field-h', (innerHeight + Math.max(dist, 0)) + 'px');
  };

  const onScroll = () => {
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    // header
    header.classList.toggle('scrolled', y > 30);
    header.classList.toggle('hide', y > lastY && y > 500 && !mmenu.classList.contains('open'));
    lastY = y;
    // derinlik göstergesi
    const prog = max > 0 ? y / max : 0;
    gauge.classList.toggle('show', y > vh * 0.4);
    gFill.style.height = prog * 100 + '%';
    gDrill.style.top = prog * 100 + '%';
    gVal.textContent = '−' + (prog * 30).toFixed(1);
    wa.classList.toggle('show', y > vh * 0.6);

    if (!reduced && isDesktop()) {
      // hero sütun parallax
      if (y < vh * 1.2) pillars.forEach(el => el.style.transform = `translate3d(0,${y * el.dataset.speed}px,0)`);
      parallax.forEach(el => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate3d(0,${(r.top + r.height / 2 - vh / 2) * -el.dataset.parallax}px,0)`;
      });
      // yatay galeri
      const fr = field.getBoundingClientRect();
      const dist = rail.scrollWidth - innerWidth;
      const fp = Math.min(Math.max(-fr.top / (fr.height - vh), 0), 1);
      rail.style.transform = `translate3d(${-dist * fp}px,0,0)`;
      fBar.style.transform = `scaleX(${fp})`;
      // band parallax
      const br = band.getBoundingClientRect();
      if (br.bottom > 0 && br.top < vh) bandVid.style.transform = `translate3d(0,${(br.top) * -0.12}px,0)`;
    }
    // süreç çizgisi
    const sr = steps.getBoundingClientRect();
    const sp = Math.min(Math.max((vh * 0.6 - sr.top) / sr.height, 0), 1);
    sFill.style.height = sp * 100 + '%';
    ticking = false;
  };
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', () => { sizeField(); requestTick(); });
  addEventListener('load', () => { sizeField(); requestTick(); });
  sizeField(); onScroll();

  // mobil galeri ilerleme çubuğu
  rail.addEventListener('scroll', () => {
    if (isDesktop()) return;
    const m = rail.scrollWidth - rail.clientWidth;
    fBar.style.transform = `scaleX(${m > 0 ? rail.scrollLeft / m : 0})`;
  }, { passive: true });

  /* ---------- kartvizit 3D tilt ---------- */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach(card => {
      const inner = $('.bcard__inner', card);
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inner.style.setProperty('--ry', (x - 0.5) * 14 + 'deg');
        inner.style.setProperty('--rx', (0.5 - y) * 12 + 'deg');
        inner.style.setProperty('--mx', x * 100 + '%');
        inner.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('mouseleave', () => { inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- özel imleç ---------- */
  const cursor = $('#cursor');
  if (fine && !reduced) {
    let mx = 0, my = 0, x = 0, y = 0;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; cursor.style.opacity = 1; }, { passive: true });
    document.addEventListener('mouseleave', () => cursor.style.opacity = 0);
    const loop = () => { x += (mx - x) * 0.2; y += (my - y) * 0.2; cursor.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; requestAnimationFrame(loop); };
    loop();
    $$('a, button, .reel, [data-tilt]').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
    });
  }


  /* ---------- form → WhatsApp ---------- */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const msg = `Merhaba TOZKUR,\n\nAd Soyad: ${d.get('ad')}\nTelefon: ${d.get('tel')}\nHizmet: ${d.get('hizmet')}\n\n${d.get('mesaj') || ''}`;
    window.open('https://wa.me/905344154201?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  $('#year').textContent = new Date().getFullYear();
})();
