/* USKA — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var header = $('#header'), prog = $('#progress'), toTop = $('#toTop'), heroBg = $('#heroBg'), ticking = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 10);
    prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    toTop.classList.toggle('is-visible', y > 700);
    if (heroBg && !reduce && y < window.innerHeight * 1.2) heroBg.style.transform = 'translate3d(0,' + (y * 0.2).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  var page = document.body.getAttribute('data-page');
  $$('[data-spy]').forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-spy') === page); });
  var burger = $('#burger'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('is-open'); burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  burger.addEventListener('click', function () { var o = nav.classList.toggle('is-open'); burger.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', String(o)); document.body.style.overflow = o ? 'hidden' : ''; });
  $$('.nav a').forEach(function (a) { if (!a.parentNode.classList.contains('has-sub')) a.addEventListener('click', closeMenu); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1180) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* hero slider with captions */
  var slides = $$('.hero__slide, .arch__slide, .ph__bg > div'), dotsWrap = $('#heroDots'), cap = $('#heroCap'), cur = 0, timer;
  if (slides.length > 1 && dotsWrap) {
    var dots = slides.map(function (_, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'hero__dot'; b.setAttribute('aria-label', 'Slide ' + (i + 1)); b.addEventListener('click', function () { go(i); }); dotsWrap.appendChild(b); return b; });
    var go = function (i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) { d.classList.remove('is-active'); if (k === cur) { void d.offsetWidth; d.classList.add('is-active'); } });
      if (cap) { var t = slides[cur].getAttribute('data-cap'); cap.classList.remove('is-on'); if (t) setTimeout(function () { cap.textContent = t; cap.classList.add('is-on'); }, 350); }
      clearTimeout(timer); if (!reduce) timer = setTimeout(function () { go(cur + 1); }, 6500);
    };
    go(0);
  }

  /* modal: image + YouTube */
  var lb = $('#lightbox'), host = $('#lightboxBody');
  function openModal(html) { host.innerHTML = html; if (lb.showModal) lb.showModal(); }
  lb.addEventListener('close', function () { host.innerHTML = ''; });
  document.addEventListener('click', function (e) {
    var img = e.target.closest('img[data-zoom]');
    if (img) { openModal('<img src="' + (img.currentSrc || img.src) + '" alt="">'); return; }
    var v = e.target.closest('[data-yt]');
    if (v) { openModal('<iframe src="https://www.youtube.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe>'); return; }
    var bio = e.target.closest('[data-bio]');
    if (bio) { var t = document.getElementById(bio.getAttribute('data-bio')); if (t) openModal(t.innerHTML); return; }
    if (e.target === lb || e.target.closest('[data-close]')) lb.close();
  });

  /* mobile dropdowns */
  $$('.has-sub > a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (window.innerWidth <= 1180) { e.preventDefault(); e.stopPropagation(); a.parentNode.classList.toggle('is-open'); }
    });
  });

  /* contact form -> WhatsApp */
  var form = $('#contactForm');
  if (form) {
    var st = $('#formStatus');
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { st.textContent = ''; return; }
      var v = function (n) { return form.elements[n] ? form.elements[n].value.trim() : ''; };
      var msg = 'Name: ' + v('name') + '\nMobile: ' + v('phone') + '\nEmail: ' + v('email') + '\n\n' + v('comment');
      window.location.href = 'mailto:me@rajivtambe.com?subject=' + encodeURIComponent('Enquiry from website') + '&body=' + encodeURIComponent(msg);
      st.textContent = 'Opening your email app…';
    });
  }

  /* gallery category filter */
  var cats = $$('button.cat');
  function applyCat(f) {
    cats.forEach(function (x) { x.classList.toggle('is-active', x.getAttribute('data-cat') === f); });
    $$('.pcard[data-cat]').forEach(function (c) { c.hidden = !(f === 'all' || (' ' + c.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') > -1); });
  }
  cats.forEach(function (b) {
    b.addEventListener('click', function () { applyCat(b.getAttribute('data-cat')); if (history.replaceState) history.replaceState(null, '', '#' + b.getAttribute('data-cat')); });
  });
  if (cats.length) {
    var hv = (location.hash || '').slice(1);
    if (hv && cats.some(function (c) { return c.getAttribute('data-cat') === hv; })) applyCat(hv);
    window.addEventListener('hashchange', function () { var h2 = (location.hash || '').slice(1); if (h2) applyCat(h2); });
  }

  /* counters */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; cio.unobserve(e.target);
        var el = e.target, end = parseInt(el.getAttribute('data-count'), 10), t0 = null;
        if (reduce) { el.textContent = end; return; }
        (function step(ts) { if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1600, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(performance.now());
      });
    }, { threshold: .4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* section scroll-spy for the rail */
  var secs = $$('.sec[id], .rh[id]');
  if (secs.length && 'IntersectionObserver' in window) {
    var links = $$('[data-sec]');
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-sec') === id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach(function (s) { sio.observe(s); });
  }
})();
