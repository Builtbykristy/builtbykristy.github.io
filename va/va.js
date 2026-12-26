// Motion for the VA page. Without this script, or with reduced motion on, everything is simply visible.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion') || !('IntersectionObserver' in window)) return;
  var all = function (q) { return [].slice.call(document.querySelectorAll(q)); };

  // ---- things that arrive once, when scrolled to ----
  function show(el) {
    el.classList.remove('wait', 'pending');
    if (el.matches('.tool-grid')) el.classList.add('seen');
    seen.unobserve(el);
  }
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      show(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  function arrive(el, kind, delay) {
    if (el.getBoundingClientRect().top < innerHeight) return;   // already on screen: leave it alone
    if (delay) el.style.setProperty('--d', delay + 'ms');
    el.classList.add(kind, kind === 'tool-grid' ? 'pending' : 'wait'); seen.observe(el);
  }
  all('main h2').forEach(function (h) {                          // headings rise word by word
    var words = h.textContent.trim().split(/\s+/); h.textContent = '';
    words.forEach(function (w, n) {
      var s = document.createElement('span'), inner = document.createElement('span');
      s.className = 'w'; inner.textContent = w; inner.style.setProperty('--d', n * 55 + 'ms');
      s.append(inner); if (n) h.append(' '); h.append(s);
    });
    arrive(h, 'words');
  });
  all('.task-grid li').forEach(function (el, n) { arrive(el, 'card-in', (n % 2) * 90); });
  all('.ai-facts>div').forEach(function (el, n) { arrive(el, 'card-in', n * 90); });
  all('.three>*').forEach(function (el, n) { arrive(el, 'card-in', (n % 3) * 90); });
  all('.tool-grid').forEach(function (g) {
    [].forEach.call(g.children, function (li, n) { li.style.setProperty('--d', n * 35 + 'ms'); });
    arrive(g, 'tool-grid');
  });

  // ---- things tied to the scroll position: the inbox sorts itself, then the call gets booked ----
  var bar = document.createElement('i'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.querySelector('.site-header').append(bar);
  var mail = document.querySelector('.mail'), slots = document.querySelector('.slots');
  var rows = [].slice.call(mail.children), taken = slots.querySelector('.taken');
  var photo = document.querySelector('.va-photo'), queued = false;
  mail.classList.add('live'); slots.classList.add('live');

  function through(el) {                                         // 0 as it enters the screen, 1 near the top
    var r = el.getBoundingClientRect(), vh = innerHeight;
    return (vh * .88 - r.top) / (vh * .55);
  }
  function frame() {
    queued = false;
    all('main .wait, main .pending').forEach(function (el) {       // fast scrolling can skip the observer: catch up
      if (el.getBoundingClientRect().top < innerHeight * .88) show(el);
    });
    var y = scrollY, max = root.scrollHeight - innerHeight, m = through(mail), s = through(slots);
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    rows.forEach(function (li, i) { li.classList.toggle('sorted', m > .22 + i * .2); });
    taken.classList.toggle('booked', s > .5);
    if (y < innerHeight) photo.style.translate = '0 ' + (innerWidth >= 1024 ? y * .08 : 0).toFixed(1) + 'px';
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  frame();
})();
