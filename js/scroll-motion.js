/* Scroll motion layer: reveals, progress bar and light parallax. No dependencies. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('sm-js');

  // selector -> reveal offsets. alt = alternate left/right by index.
  var REVEALS = [
    ['.skill-mf p',          { x: -30 }],
    ['.about-info li',       { x: -30 }],
    ['.resume-wrap',         { alt: 60 }],
    ['.proj-card',           { y: 40, s: 0.96 }],
    ['.contact-info .box',   { y: 40, s: 0.94 }]
  ];
  var STAGGER_MS = 110, STAGGER_COLS = 3;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('sm-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  REVEALS.forEach(function (r) {
    document.querySelectorAll(r[0]).forEach(function (el, i) {
      var o = r[1], x = o.alt ? (i % 2 ? o.alt : -o.alt) : (o.x || 0);
      el.classList.add('sm-reveal');
      el.style.setProperty('--sm-x', x + 'px');
      el.style.setProperty('--sm-y', (o.y || 0) + 'px');
      el.style.setProperty('--sm-s', o.s || 1);
      el.style.setProperty('--sm-d', (i % STAGGER_COLS) * STAGGER_MS + 'ms');
      io.observe(el);
    });
  });

  // progress bar + parallax, batched in one rAF
  var bar = document.createElement('div');
  bar.className = 'sm-progress';
  document.body.appendChild(bar);
  var heroText = document.querySelector('.hero .text');
  var bigHeads = document.querySelectorAll('.heading-section h1.big');
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.pageYOffset, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (heroText && y < vh) {
      heroText.style.transform = 'translate3d(0,' + (y * 0.2) + 'px,0)';
      heroText.style.opacity = Math.max(0, 1 - y / (vh * 0.8));
    }
    bigHeads.forEach(function (h) {
      var r = h.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var d = (r.top + r.height / 2 - vh / 2) * -0.1;
      h.style.transform = 'translate3d(' + d + 'px,0,0)';
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

/* Project cards: click anywhere (or Enter/Space) opens the project's GitHub repo */
(function () {
  document.querySelectorAll('.proj-card[data-repo]').forEach(function (card) {
    var url = card.getAttribute('data-repo');
    function open() { window.open(url, '_blank', 'noopener'); }
    card.addEventListener('click', function (e) { if (e.target.closest('a')) return; open(); });
    card.addEventListener('keydown', function (e) {
      if (e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });
})();

/* Contact "Download Resume" box: the whole box (icon, title, text) opens the PDF */
(function () {
  document.querySelectorAll('.contact-info [data-href]').forEach(function (box) {
    function go() { var h = box.getAttribute('data-href'); if (/^(tel|mailto):/i.test(h)) { window.location.href = h; } else { window.open(h, '_blank', 'noopener'); } }
    box.style.cursor = 'pointer';
    box.addEventListener('click', function (e) { if (e.target.closest('a')) return; go(); });
    box.addEventListener('keydown', function (e) { if (e.target === box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } });
  });
})();

/* Hero video avatar: sound toggle, pause off-screen, respect reduced motion */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hv-scene').forEach(function (scene) {
    var v = scene.querySelector('video'), btn = scene.querySelector('.hv-sound');
    if (!v) return;
    v.muted = true;
    var play = scene.querySelector('.hv-play');
    if (play) play.addEventListener('click', function () { scene.classList.add('is-playing'); v.play().catch(function () {}); });
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    function setBtn() {
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(!v.muted));
      btn.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
      btn.firstElementChild.innerHTML = v.muted ? '&#128263;' : '&#128266;';
    }
    if (btn) btn.addEventListener('click', function () {
      v.muted = !v.muted;
      if (!v.muted) { v.currentTime = 0; v.play().catch(function () {}); }
      setBtn();
    });
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && scene.classList.contains('is-playing')) { v.play().catch(function () {}); } else { v.pause(); } });
      }, { threshold: 0.15 }).observe(scene);
    }
  });
})();

/* Mobile nav: close the open menu first, then scroll, so the target is measured with the menu closed (the template
   measured it open, never closed the menu, and overshot the section). Capture phase runs before main.js's handler. */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#ftco-nav a[href^="#"]');
    if (!a) return;
    var nav = document.getElementById('ftco-nav');
    if (!nav || !nav.classList.contains('show')) return;
    var t = document.querySelector(a.getAttribute('href'));
    if (!t || !window.jQuery) return;
    e.preventDefault(); e.stopPropagation();
    nav.classList.remove('show');
    var tog = document.querySelector('.navbar-toggler');
    if (tog) { tog.classList.add('collapsed'); tog.setAttribute('aria-expanded', 'false'); }
    var y = t.getBoundingClientRect().top + window.pageYOffset - 70;
    window.jQuery('html, body').animate({ scrollTop: y }, 500);
  }, true);
})();
