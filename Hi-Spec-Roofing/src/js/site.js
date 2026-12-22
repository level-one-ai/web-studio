/* Hi-Spec Roofing. Motion after Dean's reference video: a loading screen that lifts away, the hero
   words come in over the photo, headlines rise out of a mask, photos unmask into view, the service
   words and the project photos slide sideways on their own. Only transform, opacity and clip-path
   change. The page always scrolls freely. */
(function () {
  var h = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var store = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };

  /* ---------- loading screen (first visit) and the sheet between pages ---------- */
  var loader = $('#loader');
  function go() { void document.body.offsetHeight; h.classList.add('go'); $$('.page-title').forEach(function (el) { el.classList.add('in'); }); }
  function lift() {
    h.classList.add('ld-lift');
    setTimeout(go, reduce ? 0 : 280);
    setTimeout(function () { h.classList.add('ld-done'); h.classList.remove('ld-lift', 'ld-hide', 'ld-cover', 'no-loader'); }, reduce ? 300 : 1300);
  }
  function counter(el, done) {
    var bar = $('.ld-bar', loader), t0 = performance.now(), MIN = reduce ? 200 : 1900, loaded = document.readyState === 'complete', n = 0;
    if (!loaded) addEventListener('load', function () { loaded = true; });
    setTimeout(function () { loaded = true; }, 4500); // never hold the page longer than this
    (function step(t) {
      var target = Math.max(1, Math.round(Math.min(1, (t - t0) / MIN) * 100));
      if (!loaded) target = Math.min(target, 90);
      if (n < target) n += Math.max(1, Math.round((target - n) / 6));
      if (n > 100) n = 100;
      el.textContent = ('00' + n).slice(-3);
      bar.style.setProperty('--p', n / 100);
      if (n < 100) requestAnimationFrame(step); else setTimeout(done, 300);
    })(t0);
  }
  function heroReady(cb) {
    var i = $('.hero img');
    if (!i || !i.decode) return cb();
    var called = false, fin = function () { if (!called) { called = true; cb(); } };
    i.decode().then(fin, fin); setTimeout(fin, 1200);
  }
  if (h.classList.contains('ld-done')) go();
  else if (h.classList.contains('no-loader')) requestAnimationFrame(function () { requestAnimationFrame(lift); });
  else {
    store('hs-seen', '1');
    counter($('.ld-count', loader), function () { heroReady(function () { h.classList.add('ld-hide'); setTimeout(lift, reduce ? 0 : 320); }); });
  }

  // page changes: the black sheet rises over the page, the next page opens from under it
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var href = a.getAttribute('href'), m = href.match(/^([\w-]+\.html)?(#[\w-]+)?$/);
    if (!m || (!m[1] && !m[2])) return;
    var here = location.pathname.split('/').pop() || 'index.html';
    if (!m[1] || m[1] === here) { // same page: glide to the section
      var t = m[2] && $(m[2]);
      if (t) { e.preventDefault(); closeMenu(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
      return;
    }
    if (reduce) return;
    e.preventDefault();
    store('hs-nav', '1');
    h.classList.add('no-loader', 'ld-drop');
    h.classList.remove('ld-done');
    requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.remove('ld-drop'); h.classList.add('ld-cover'); }); });
    setTimeout(function () { location.href = href; }, 720);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { h.classList.remove('ld-cover', 'ld-drop', 'no-loader'); h.classList.add('ld-done', 'go'); } });

  /* ---------- rise, line reveals, photo unmask, counters ---------- */
  function count(el) {
    var to = Number(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', t0 = performance.now();
    if (reduce) { el.textContent = to + suf; return; }
    (function step(t) { var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(e * to) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      if (el.hasAttribute('data-rise')) el.style.transitionDelay = Math.min(sib, 5) * 0.06 + 's';
      el.classList.add('in');
      $$('[data-count]', el).forEach(count);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise], .lines:not(.page-title), [data-reveal]').forEach(function (el) { io.observe(el); });

  /* ---------- menu ---------- */
  var btn = $('.menu-btn'), drawer = $('.drawer');
  function closeMenu() { h.classList.remove('menu-open'); if (btn) btn.setAttribute('aria-expanded', 'false'); if (drawer) drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  if (btn) btn.addEventListener('click', function () {
    var open = h.classList.toggle('menu-open');
    btn.setAttribute('aria-expanded', open); drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  /* ---------- things that move: header, hero, service words, carousels ---------- */
  var head = $('#head'), lastY = scrollY;
  var hero = $('[data-hero]'), heroBg = hero && $('.hero-bg', hero), heroFg = hero && $('.hero-fg', hero), heroBack = hero && $('.hero-back', hero), heroContent = hero && $('.hero-front', hero);
  var loops = [];
  var hb = hero && $('.hb', hero), heroPic = hero && $('.hero-pic', hero);
  function placeHiSpec() {
    if (!hb || !heroPic || !heroPic.naturalWidth) return;
    var W = hero.clientWidth, H = hero.clientHeight, iw = heroPic.naturalWidth, ih = heroPic.naturalHeight;
    var tall = matchMedia('(max-aspect-ratio: 1/1)').matches;
    var ridge = Number(hero.getAttribute(tall ? 'data-ridge-p' : 'data-ridge-w'));
    var s = Math.max(W / iw, H / ih), oy = (H - ih * s) * (tall ? .42 : 0);
    var ridgeY = oy + ridge * ih * s;
    hb.style.fontSize = '100px';
    var fs = 100 * (W * (tall ? .92 : .62)) / hb.getBoundingClientRect().width;
    var hide = tall ? (W < 700 ? .14 : .3) : .2, headH = head.offsetHeight + 6, cap = fs * .72, top = ridgeY - cap * (1 - hide) - fs * .1;
    if (top < headH) { fs = fs * Math.max(.55, (ridgeY - headH) / (cap * (1 - hide) + fs * .1)); cap = fs * .72; top = ridgeY - cap * (1 - hide) - fs * .1; }
    hb.style.fontSize = fs + 'px';
    hb.parentElement.style.top = top + 'px';
  }
  if (heroPic) { if (heroPic.complete) placeHiSpec(); heroPic.addEventListener('load', placeHiSpec); addEventListener('resize', placeHiSpec); if (document.fonts) document.fonts.ready.then(placeHiSpec); }
  function loop(track, speed, scrollLinked) {
    var o = { track: track, x: 0, speed: speed, paused: false, scroll: scrollLinked, box: track.parentElement };
    var box = o.box;
    if (!scrollLinked) {
      box.addEventListener('mouseenter', function () { o.paused = true; });
      box.addEventListener('mouseleave', function () { o.paused = false; });
      // a finger can drag it, then it carries on by itself
      var sx = 0, sp = 0, drag = false;
      box.addEventListener('touchstart', function (e) { drag = true; o.paused = true; sx = e.touches[0].clientX; sp = o.x; }, { passive: true });
      box.addEventListener('touchmove', function (e) { if (drag) o.x = sp + (sx - e.touches[0].clientX); }, { passive: true });
      box.addEventListener('touchend', function () { drag = false; o.paused = false; });
    }
    loops.push(o);
  }
  var mq = $('[data-marquee] .mq-track'); if (mq) loop(mq, 0.045, true);
  $$('[data-carousel] .cr-track').forEach(function (t) { loop(t, 0.05, false); });

  var t0 = performance.now();
  function frame(t) {
    var dt = Math.min(64, t - t0); t0 = t;
    var y = scrollY, vh = innerHeight;
    head.classList.toggle('solid', y > 30);
    lastY = y;
    if (!reduce) {
      if (hero && h.classList.contains('go')) {
        var p = clamp(y / (hero.offsetHeight || vh));
        // depth: the photo drifts, HI-SPEC sinks down behind the roof
        if (heroBg) heroBg.style.transform = 'translate3d(0,' + p * 6 + '%,0)';
        if (heroBack) heroBack.style.transform = 'translate3d(0,' + p * 30 + '%,0)';
        if (heroFg) heroFg.style.transform = 'translate3d(0,' + p * 6 + '%,0)';
        if (heroContent) { heroContent.style.transform = 'translate3d(0,' + p * -12 + '%,0)'; heroContent.style.opacity = 1 - p * 1.2; }
      }
      loops.forEach(function (o) {
        var r = o.box.getBoundingClientRect();
        if (r.bottom < -50 || r.top > vh + 50) return;
        if (!o.paused) o.x += dt * o.speed * (o.scroll ? 1 : 1.4);
        var half = o.track.scrollWidth / 2; if (!half) return;
        var x = o.scroll ? o.x + y * 0.3 : o.x;
        x = ((x % half) + half) % half;
        o.track.style.transform = 'translate3d(' + -x + 'px,0,0)';
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if (reduce) $$('[data-carousel]').forEach(function (c) { c.style.overflowX = 'auto'; });

  /* ---------- enquiry form ---------- */
  var form = $('form.form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var url = form.getAttribute('data-endpoint');
    var data = Object.fromEntries(new FormData(form).entries());
    var done = function () { form.classList.add('sent'); $$('input, select, textarea, button', form).forEach(function (x) { x.disabled = true; }); };
    if (!url) return done(); // preview: the form is not connected yet
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(done, done);
  });
})();
