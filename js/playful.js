(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* footer year */
  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* theme switch */
  (function () {
    var r = document.documentElement, b = $('#paletteSwitch'), l = $('#paletteLabel');
    function sync() { var t = r.getAttribute('data-palette') === 'teal'; l.textContent = t ? 'Teal' : 'Blue'; b.setAttribute('aria-pressed', t); }
    b.addEventListener('click', function () {
      var t = r.getAttribute('data-palette') === 'teal';
      if (t) r.removeAttribute('data-palette'); else r.setAttribute('data-palette', 'teal');
      try { localStorage.setItem('palette', t ? 'blue' : 'teal'); } catch (e) {}
      sync();
    });
    sync();
  })();

  /* nav: mobile menu + active section */
  var nav = $('#nav'), menuBtn = $('#menuBtn');
  function setMenu(open) { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('#navLinks a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  var links = $$('#navLinks a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function markActive() {
    var y = window.scrollY + window.innerHeight * 0.35, cur = 0;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('is-active', i === cur); });
  }
  window.addEventListener('scroll', markActive, { passive: true }); markActive();

  /* hero name: split into letters so each one can stretch on hover */
  var h1 = $('#name');
  if (h1) {
    var n = 0;
    $$('.line', h1).forEach(function (line) {
      var t = line.textContent; line.textContent = '';
      Array.prototype.forEach.call(t, function (c) {
        var s = document.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--i', n++); s.textContent = c; line.appendChild(s);
      });
    });
  }

  /* bug squashing */
  var bugs = $$('.bug'), count = 0, cEl = $('#squashCount'), tEl = $('#squashTotal'), box = $('#squash');
  tEl.textContent = bugs.length;
  function render() {
    cEl.textContent = count;
    var old = $('.again', box); if (old) old.remove();
    if (count === bugs.length) {
      box.firstElementChild.innerHTML = 'All clear. That is the job.';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'again'; b.textContent = 'Release more';
      b.addEventListener('click', reset); box.appendChild(b);
    }
  }
  function reset() {
    count = 0; bugs.forEach(function (x) { x.classList.remove('splat'); x.hidden = false; });
    box.firstElementChild.innerHTML = 'Bugs squashed <b id="squashCount">0</b> of <b id="squashTotal">' + bugs.length + '</b>';
    cEl = $('#squashCount'); tEl = $('#squashTotal'); render();
  }
  bugs.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.classList.contains('splat')) return;
      b.classList.add('splat'); count++; render();
    });
  });

  /* avatar intro video */
  var art = $('#heroArt'), vid = $('#hvVideo'), play = $('#hvPlay'), snd = $('#hvSound');
  function setPlaying(on) {
    art.classList.toggle('playing', on);
    play.textContent = on ? 'Pause intro' : 'Watch intro';
    play.setAttribute('aria-label', on ? 'Pause animated intro' : 'Play animated intro');
    snd.hidden = !on;
  }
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

  /* count-up for the two stat stickers */
  var nums = $$('[data-count]');
  function run(el) {
    var end = +el.getAttribute('data-count'), t0 = null;
    if (reduce) { el.textContent = end; return; }
    el.textContent = 0;
    (function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1200, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, { threshold: .6 });
    nums.forEach(function (n) { io.observe(n); });
  }
})();
