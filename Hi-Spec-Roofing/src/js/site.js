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
  // page change: two white halves come in from the top-right and bottom-left corners. Each carries half of
  // the logo, so the logo is whole when they meet. On the new page the logo fades and the halves part.
  var pt = $('#pt');
  function arrive() {
    var opened = false, open = function () {
      if (opened) return; opened = true;
      h.classList.add('pt-fade');
      setTimeout(function () { h.classList.add('pt-open'); setTimeout(go, 250); }, reduce ? 0 : 380);
      setTimeout(function () { h.classList.remove('pt-arrive', 'pt-fade', 'pt-open'); }, reduce ? 50 : 1500);
    };
    var imgs = $$('main img').filter(function (i) { var r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).slice(0, 4);
    Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; })).then(function () { setTimeout(open, 120); });
    setTimeout(open, 1800); // never hold the page
  }
  if (h.classList.contains('pt-arrive')) arrive();
  else if (h.classList.contains('ld-done')) go();
  else {
    store('hs-seen', '1');
    // the logo draws in first, then the counter runs
    setTimeout(function () {
      counter($('.ld-count', loader), function () { heroReady(function () { h.classList.add('ld-hide'); setTimeout(lift, reduce ? 0 : 320); }); });
    }, reduce ? 0 : 950);
  }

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
    if (reduce || !pt) return;
    e.preventDefault();
    store('hs-nav', '1');
    h.classList.add('pt-shut');
    setTimeout(function () { location.href = href; }, 700);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { h.classList.remove('pt-shut', 'pt-arrive', 'pt-fade', 'pt-open'); h.classList.add('ld-done', 'go'); } });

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
  var head = $('#head');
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
  /* service words and project photos slide sideways on their own. Their own clock runs only while one
     of them is on screen, and widths are measured once (and again on resize), never inside the frame. */
  function loop(track, speed, scrollLinked) {
    var o = { track: track, x: 0, speed: speed, paused: false, scroll: scrollLinked, box: track.parentElement, on: false, half: 0 };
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
  $$('[data-carousel] .cr-track').forEach(function (t) { loop(t, 0.07, false); });
  function measure() { loops.forEach(function (o) { o.half = o.track.scrollWidth / 2; }); }
  measure(); addEventListener('load', measure); addEventListener('resize', measure);
  var running = false, lt = 0;
  function tick(t) {
    var dt = lt ? Math.min(50, t - lt) : 16; lt = t;
    var any = false, y = scrollY;
    for (var i = 0; i < loops.length; i++) {
      var o = loops[i]; if (!o.on || !o.half) continue; any = true;
      if (!o.paused) o.x += dt * o.speed;
      var x = o.scroll ? o.x + y * 0.3 : o.x;
      x = ((x % o.half) + o.half) % o.half;
      o.track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
    }
    if (any) requestAnimationFrame(tick); else { running = false; lt = 0; }
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { loops.forEach(function (o) { if (o.box === en.target) o.on = en.isIntersecting; }); });
      if (!running && loops.some(function (o) { return o.on; })) { running = true; requestAnimationFrame(tick); }
    }, { rootMargin: '60px 0px' });
    loops.forEach(function (o) { lio.observe(o.box); });
  }

  /* scroll: the header and the hero leaving (after KC Kitchens). Work only happens when the page moves. */
  var first = hero && hero.nextElementSibling, scene = hero && $('.hero-scene', hero), ticking = false;
  function frame() {
    ticking = false;
    var y = scrollY, vh = innerHeight, hh = head.offsetHeight;
    // header: see-through over the photo, white once the next section reaches it; clear over the top of other pages
    var solid = first ? first.getBoundingClientRect().top <= hh + 1 : y > 30;
    if (solid !== head.classList.contains('solid')) head.classList.toggle('solid', solid);
    if (reduce || !first || !h.classList.contains('go')) return;
    var ft = first.getBoundingClientRect().top;
    if (ft < -40) { if (!hero.hidden2) { hero.style.visibility = 'hidden'; hero.hidden2 = true; } return; }
    if (hero.hidden2) { hero.style.visibility = ''; hero.hidden2 = false; }
    // the next section slides up over the photo with a rounded top that flattens as it arrives
    var dock = clamp(1 - (ft - hh) / (vh * 0.35));
    first.style.setProperty('--r-now', (28 * (1 - dock)).toFixed(1) + 'px');
    var p = clamp((vh - ft) / (vh * 0.9));
    // HI-SPEC sinks behind the roof, ROOFING and the words drift down and fade, the photo leans in
    if (heroBack) heroBack.style.translate = '0 ' + (p * 26).toFixed(1) + '%';
    if (heroContent) { heroContent.style.translate = '0 ' + (p * 70).toFixed(1) + 'px'; heroContent.style.opacity = (1 - p * 1.4).toFixed(3); }
    if (scene) scene.style.scale = (1 + p * 0.07).toFixed(4);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();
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
