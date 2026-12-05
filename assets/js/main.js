/* Kalbim Seramik Atölyesi — hafif etkileşimler (vanilla JS) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: kaydırma durumu */
  var header = document.querySelector('.site-header');
  var onScrollHeader = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
  onScrollHeader();

  /* Mobil menü */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  toggle.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setNav(false); toggle.focus(); } });

  /* Belirme animasyonu */
  var reveals = document.querySelectorAll('.reveal');
  document.querySelectorAll('.hero .reveal').forEach(function (el) { requestAnimationFrame(function () { el.classList.add('in'); }); });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el, i) {
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* Aktif menü bağlantısı */
  var links = document.querySelectorAll('.main-nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* Paralaks (yumuşak, yalnızca görünürken) */
  var px = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;
  function parallax() {
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var center = r.top + r.height / 2 - vh / 2;
      var f = parseFloat(el.getAttribute('data-parallax')) || 0;
      el.style.transform = 'translate3d(0,' + (center * -f).toFixed(1) + 'px,0)';
    });
    ticking = false;
  }
  var allowParallax = !reduce && window.matchMedia('(min-width: 761px)').matches;
  window.addEventListener('scroll', function () {
    onScrollHeader();
    if (allowParallax && !ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  if (allowParallax) parallax();

  /* Workshop adımları */
  var stepBtns = document.querySelectorAll('.steps button');
  var stepImgs = document.querySelectorAll('.process-media img');
  var line = document.querySelector('.steps-line span');
  var current = 0, auto;
  function setStep(n, focus) {
    current = n;
    stepBtns.forEach(function (b, i) {
      var on = i === n;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    stepImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === n); });
    if (line) line.style.width = ((n + 1) / stepBtns.length * 100) + '%';
  }
  stepBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { stopAuto(); setStep(i); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, n = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % stepBtns.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i - 1 + stepBtns.length) % stepBtns.length;
      if (k === 'Home') n = 0;
      if (k === 'End') n = stepBtns.length - 1;
      if (n !== null) { e.preventDefault(); stopAuto(); setStep(n, true); }
    });
  });
  function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }
  setStep(0);
  var process = document.querySelector('.process');
  if (!reduce && process && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !auto && process.dataset.touched !== '1') {
          auto = setInterval(function () { setStep((current + 1) % stepBtns.length); }, 4200);
        } else if (!en.isIntersecting) { stopAuto(); }
      });
    }, { threshold: 0.35 }).observe(process);
    process.addEventListener('pointerdown', function () { process.dataset.touched = '1'; stopAuto(); });
    process.addEventListener('focusin', function () { process.dataset.touched = '1'; stopAuto(); });
  }

  /* Yorum rayı */
  var rail = document.querySelector('.rev-rail');
  document.querySelectorAll('[data-rev]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = rail.querySelector('.rev');
      var step = card ? card.getBoundingClientRect().width + 18 : 320;
      rail.scrollBy({ left: step * parseInt(b.getAttribute('data-rev'), 10), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* Bugün açık mı? (İstanbul saati) */
  try {
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var get = function (t) { return (parts.find(function (p) { return p.type === t; }) || {}).value; };
    var dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    var mins = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
    var toMin = function (s) { var a = s.split(':'); return +a[0] * 60 + +a[1]; };
    var row = document.querySelector('.week li[data-day="' + dayIdx + '"]');
    var badge = document.getElementById('today-badge');
    if (row && badge) {
      row.classList.add('is-today');
      var o = row.getAttribute('data-open'), c = row.getAttribute('data-close');
      if (o && mins >= toMin(o) && mins < toMin(c)) {
        badge.textContent = 'Şu an açık · kapanış ' + c;
      } else if (o && mins < toMin(o)) {
        badge.textContent = 'Bugün açılış ' + o; badge.classList.add('is-closed');
      } else {
        badge.textContent = 'Şu an kapalı'; badge.classList.add('is-closed');
      }
      badge.hidden = false;
    }
  } catch (e) { /* sessizce geç */ }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
