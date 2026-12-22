// Lively layer: a field of brand brackets behind the hero and call-to-action, plus scroll motion.
// Everything stays visible without this script. Visitors who prefer reduced motion get a still field and no scroll effects.
(function () {
  var root = document.documentElement, motion = root.classList.contains('motion');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- bracket field: slow light drifts across it; a booking landing sends a ripple out ----
  function field(host, o) {
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    if (!ctx) return null;
    cv.className = 'field'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
    var W, H, dpr, pts = [], ripples = [], mouse = null, visible = false, raf = 0, last = 0;

    function sprite(color) {
      var s = document.createElement('canvas'), c = s.getContext('2d'); s.width = s.height = 16 * dpr;
      c.scale(dpr, dpr); c.strokeStyle = color; c.lineWidth = 2; c.lineCap = c.lineJoin = 'round';
      c.beginPath(); c.moveTo(10.5, 3.5); c.lineTo(5.5, 8); c.lineTo(10.5, 12.5); c.stroke();
      return s;
    }
    var rest, lit;
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr;
      rest = sprite(o.rest); lit = sprite(o.lit);
      var box = cv.getBoundingClientRect(), gap = W < 600 ? 32 : 38;
      // brackets sitting behind text are dimmed so the copy stays easy to read
      var quiet = [].map.call(document.querySelectorAll(o.quiet), function (el) {
        var r = el.getBoundingClientRect(); return [r.left - box.left - 14, r.top - box.top - 10, r.right - box.left + 14, r.bottom - box.top + 10];
      });
      pts = [];
      for (var y = gap / 2; y < H; y += gap) for (var x = (W % gap) / 2; x < W + gap / 2; x += gap) {
        var q = quiet.some(function (r) { return x > r[0] && x < r[2] && y > r[1] && y < r[3]; });
        pts.push(x, y, q ? 0.3 : 1);
      }
      draw(performance.now());
    }
    function draw(now) {
      var t = now / 1000;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      ripples = ripples.filter(function (r) { return now - r.t < 2600; });
      for (var i = 0; i < pts.length; i += 3) {
        var x = pts[i], y = pts[i + 1], k = pts[i + 2], push = 0, turn = 0;
        var wave = Math.sin(x * .0052 + t * .55 + Math.sin(y * .006 - t * .3) * 1.4) * Math.sin(y * .0075 - t * .38 + x * .002);
        var glow = Math.max(0, wave - .25) * .75;
        for (var j = 0; j < ripples.length; j++) {
          var r = ripples[j], age = (now - r.t) / 2600, d = Math.hypot(x - r.x, y - r.y), off = (d - age * r.reach) / 70;
          if (off > -2.5 && off < 2.5) { var hit = Math.exp(-off * off) * (1 - age); glow += hit * 1.1; push += hit * 7; }
        }
        if (mouse) {
          var dx = mouse.x - x, dy = mouse.y - y, m = Math.hypot(dx, dy);
          if (m < 190) { var near = 1 - m / 190; glow += near * .7; turn = Math.atan2(-dy, -dx) * near; }
        }
        glow = Math.min(1, glow);
        var cos = Math.cos(turn) * dpr, sin = Math.sin(turn) * dpr;
        ctx.setTransform(cos, sin, -sin, cos, (x - push) * dpr, y * dpr);
        ctx.globalAlpha = o.base * k; ctx.drawImage(rest, -8, -8, 16, 16);
        if (glow > .03) { ctx.globalAlpha = glow * o.peak * k; ctx.drawImage(lit, -8, -8, 16, 16); }
      }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (now - last < 30) return;                           // about 30 frames a second is plenty for a slow drift
      last = now; draw(now);
    }
    function run() { cancelAnimationFrame(raf); raf = 0; if (motion && visible && !document.hidden) raf = requestAnimationFrame(loop); }

    size();
    new ResizeObserver(function () { if (cv.clientWidth !== W || cv.clientHeight !== H) size(); }).observe(cv);
    if (document.fonts) document.fonts.ready.then(size);
    if (motion) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; run(); }).observe(cv);
      document.addEventListener('visibilitychange', run);
      if (fine) {
        host.addEventListener('pointermove', function (e) { var b = cv.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; });
        host.addEventListener('pointerleave', function () { mouse = null; });
      }
    }
    return function (el) {
      if (!motion || !visible) return;
      var b = cv.getBoundingClientRect(), r = el.getBoundingClientRect();
      ripples.push({ x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top, t: performance.now(), reach: Math.max(W, 700) });
    };
  }

  var hero = document.querySelector('.hero'), cta = document.querySelector('.cta');
  var heroRipple = hero && field(hero, { rest: '#F3EDE6', lit: '#F26B2A', base: .07, peak: .8, quiet: '.hero .lead,.hero .from,.hero h1 .ln>*,.points li' });
  var ctaRipple = cta && field(cta, { rest: '#1A0E06', lit: '#1A0E06', base: .08, peak: .34, quiet: '.cta h2,.cta p,.cta-mail' });
  document.addEventListener('booking', function (e) { if (heroRipple) heroRipple(e.target); });
  if (ctaRipple) {
    var book = cta.querySelector('.btn');
    book.addEventListener('pointerenter', function () { ctaRipple(book); });
    book.addEventListener('focus', function () { ctaRipple(book); });
  }

  if (!motion || !('IntersectionObserver' in window)) return;

  // ---- things that arrive once, when scrolled to ----
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      e.target.classList.remove('wait'); seen.unobserve(e.target);
      if (e.target === cta && ctaRipple) setTimeout(function () { ctaRipple(cta.querySelector('.btn')); }, 500);
    });
  }, { rootMargin: '0px 0px -14% 0px' });
  function arrive(el, kind) {
    if (el.getBoundingClientRect().top < innerHeight) return;  // already on screen: leave it alone
    el.classList.add(kind, 'wait'); seen.observe(el);
  }
  // headings rise word by word, the same move the hero headline makes
  document.querySelectorAll('main h2').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/); h.textContent = '';
    words.forEach(function (w, n) {
      var s = document.createElement('span'), inner = document.createElement('span');
      s.className = 'w'; inner.textContent = w; inner.style.setProperty('--d', n * 55 + 'ms'); s.append(inner);
      if (n) h.append(' '); h.append(s);
    });
    arrive(h, 'words');
  });
  document.querySelectorAll('.svc,.price-group,.included,.plan,.standalone').forEach(function (el) {
    el.querySelectorAll('.checks svg').forEach(function (s, n) { s.style.setProperty('--d', 250 + n * 110 + 'ms'); });
    var n = [].indexOf.call(el.parentNode.children, el); el.style.setProperty('--d', (n % 3) * 90 + 'ms');
    arrive(el, 'card-in');
  });
  document.querySelectorAll('.about-photo').forEach(function (el) { arrive(el, 'photo-in'); });
  if (cta) seen.observe(cta);

  // ---- things tied to the scroll position ----
  var header = document.querySelector('.site-header'), bar = document.createElement('i');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true'); header.append(bar);
  var steps = document.querySelector('.steps'), stage = document.querySelector('.stage');
  var browser = stage && stage.querySelector('.browser'), phone = stage && stage.querySelector('.phone-c');
  if (steps) steps.classList.add('track');
  var px = 0, py = 0, cx = 0, cy = 0, queued = false;

  function frame() {
    queued = false;
    var y = scrollY, vh = innerHeight, max = root.scrollHeight - vh;
    var rects = steps && [].map.call(steps.children, function (li) { return li.getBoundingClientRect(); });
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (rects) {
      var row = rects.filter(function (r) { return Math.abs(r.top - rects[0].top) < 4; }).length;
      // steps light up left to right along a row, then row by row
      rects.forEach(function (r, i) { steps.children[i].classList.toggle('lit', r.top < vh * (.82 - (i % row) * .11)); });
    }
    if (stage && y < vh * 1.3) {
      cx += (px - cx) * .12; cy += (py - cy) * .12;
      var s = innerWidth >= 1024 ? y : 0;                    // the phone and browser part ways as the hero leaves
      browser.style.translate = (cx * -8).toFixed(2) + 'px ' + (cy * -6 + s * .1).toFixed(2) + 'px';
      phone.style.translate = (cx * 14).toFixed(2) + 'px ' + (cy * 10 - s * .09).toFixed(2) + 'px';
      if (Math.abs(px - cx) + Math.abs(py - cy) > .01) ask();
    }
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  if (fine && hero) {
    hero.addEventListener('pointermove', function (e) { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; ask(); });
    hero.addEventListener('pointerleave', function () { px = py = 0; ask(); });
  }
  frame();
})();
