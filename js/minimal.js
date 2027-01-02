(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* footer year */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* nav: border on scroll, mobile menu, active section */
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('#navLinks a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  var links = $$('#navLinks a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    var y = window.scrollY + window.innerHeight * 0.35, cur = -1;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  var items = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { ro.observe(el); });
  }

  /* avatar intro video */
  var art = $('#heroArt'), vid = $('#hvVideo'), play = $('#hvPlay'), snd = $('#hvSound');
  if (art && vid && play && snd) {
    var setPlaying = function (on) {
      art.classList.toggle('playing', on);
      play.innerHTML = on ? '&#10073;&#10073; Pause' : '&#9654; Watch intro';
      play.setAttribute('aria-label', on ? 'Pause animated intro' : 'Play animated intro');
      snd.hidden = !on;
    };
    play.addEventListener('click', function () {
      if (art.classList.contains('playing')) { vid.pause(); setPlaying(false); return; }
      var p = vid.play(); setPlaying(true);
      if (p && p.catch) p.catch(function () { setPlaying(false); });
    });
    snd.addEventListener('click', function () {
      vid.muted = !vid.muted;
      snd.textContent = vid.muted ? 'Sound on' : 'Sound off';
      snd.setAttribute('aria-pressed', !vid.muted);
      snd.setAttribute('aria-label', vid.muted ? 'Turn sound on' : 'Turn sound off');
    });
  }

  /* count-up for the stats row */
  var nums = $$('[data-count]');
  function run(el) {
    var end = +el.getAttribute('data-count'), t0 = null;
    if (reduce) { el.textContent = end; return; }
    el.textContent = 0;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }
})();
