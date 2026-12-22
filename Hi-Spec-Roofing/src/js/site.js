/* Hi-Spec Roofing. Motion after Dean's reference video: headlines rise out of a mask, the hero photo
   opens up as you scroll, the service words slide sideways with the scroll, photos unmask into view.
   Only transform, opacity and clip-path change. The page always scrolls freely. */
(function () {
  var h = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  /* first paint: hero copy and title come in */
  $$('[data-hero-in]').forEach(function (el, i) { el.style.transitionDelay = 0.15 + i * 0.12 + 's'; });
  void document.body.offsetHeight; // start from the hidden state so the entrance still plays
  h.classList.add('go');
  $$('.hero-title, .page-title').forEach(function (el) { el.classList.add('in'); });

  /* rise, line reveals, photo unmask, counters */
  function count(el) {
    var to = Number(el.getAttribute('data-count')), suf = el.getAttribute('data-suffix') || '', t0 = performance.now();
    if (reduce) { el.textContent = to + suf; return; }
    (function step(t) { var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(e * to) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target, sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      if (el.hasAttribute('data-rise')) el.style.transitionDelay = Math.min(sib, 5) * 0.07 + 's';
      el.classList.add('in');
      $$('[data-count]', el).forEach(count);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-rise], .lines:not(.hero-title):not(.page-title), [data-reveal]').forEach(function (el) { io.observe(el); });

  /* header: solid after the top, hides on the way down */
  var head = $('#head'), lastY = 0;

  /* scroll scenes */
  var media = $$('[data-hero-media]');
  var mq = $('[data-marquee] .mq-track'), mqX = 0, mqT = performance.now();
  function frame(t) {
    var y = scrollY, vh = innerHeight;
    head.classList.toggle('solid', y > 20);
    head.classList.toggle('hide', y > 400 && y > lastY && !h.classList.contains('menu-open'));
    lastY = y;
    if (!reduce) {
      media.forEach(function (m) {
        var r = m.getBoundingClientRect(), p = clamp((vh - r.top) / (vh * 0.9));
        m.style.setProperty('--clip', (1 - p) * 10 + '%');
        m.style.setProperty('--clip-x', (1 - p) * 6 + '%');
        m.style.setProperty('--zoom', 1.18 - p * 0.18);
      });
      if (mq) {
        var dt = Math.min(64, t - mqT); mqT = t;
        var box = mq.parentElement.getBoundingClientRect();
        if (box.bottom > 0 && box.top < vh) {
          mqX -= dt * 0.04;
          var half = mq.scrollWidth / 2, off = (y * 0.35) % half;
          var x = ((mqX - off) % half + half) % half;
          mq.style.transform = 'translate3d(' + -x + 'px,0,0)';
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* menu */
  var btn = $('.menu-btn'), drawer = $('.drawer');
  if (btn) btn.addEventListener('click', function () {
    var open = h.classList.toggle('menu-open');
    btn.setAttribute('aria-expanded', open); drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.drawer a').forEach(function (a) { a.addEventListener('click', function () { h.classList.remove('menu-open'); document.body.style.overflow = ''; }); });

  /* project slider buttons */
  $$('[data-slider]').forEach(function (s) {
    var track = $('.sl-track', s);
    var step = function (d) { var c = $('.sl-card', track); track.scrollBy({ left: d * (c ? c.offsetWidth + 20 : 300), behavior: reduce ? 'auto' : 'smooth' }); };
    $('.sl-prev', s).addEventListener('click', function () { step(-1); });
    $('.sl-next', s).addEventListener('click', function () { step(1); });
  });

  /* enquiry form */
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
