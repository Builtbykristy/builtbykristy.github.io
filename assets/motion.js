// Draft C motion: hero stage cycles through real work and a booking lands; work shots unveil on scroll.
// Content is visible without this script. Motion classes only apply when <html> has .motion.
(function () {
  var root = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(document.querySelectorAll('.deck'));
  var data = [].map.call(document.querySelectorAll('.deck-item:not([data-no-hero])'), function (c) { return { name: c.dataset.name, ping: c.dataset.ping }; });

  // ---- hero stage ----
  var stage = document.querySelector('.stage');
  if (stage && data.length > 1) {
    var sets = [stage.querySelectorAll('.view img'), stage.querySelectorAll('.screen img')];
    var ping = stage.querySelector('.ping'), pingText = stage.querySelector('.ping-text'), cap = stage.querySelector('.cap-name');
    var i = 0, timer = null, visible = true, DWELL = reduced ? 6000 : 4400;

    function load(n) { sets.forEach(function (imgs) { var im = imgs[n]; if (im && im.dataset.src && !im.getAttribute('src')) im.src = im.dataset.src; }); }
    function show(on) { ping.classList.toggle('show', on); if (on) ping.dispatchEvent(new Event('booking', { bubbles: true })); }
    function swap() {
      var next = (i + 1) % data.length;
      load(next); load((next + 1) % data.length);             // fetch only the shot coming up, not all of them at once
      if (!sets[0][next].getAttribute('src') || !sets[0][next].complete || !sets[1][next].complete) { schedule(); return; }
      show(false);
      sets.forEach(function (imgs) {
        var oldImg = imgs[i], newImg = imgs[next];
        newImg.classList.add('on', 'in');
        setTimeout(function () { oldImg.classList.remove('on'); newImg.classList.remove('in'); }, 1000);
      });
      setTimeout(function () { pingText.textContent = data[next].ping; cap.textContent = data[next].name; }, 300);
      setTimeout(function () { show(true); }, reduced ? 700 : 1100);
      i = next;
      schedule();
    }
    function schedule() { clearTimeout(timer); if (visible && !document.hidden) timer = setTimeout(swap, DWELL); }

    setTimeout(function () { show(true); }, reduced ? 0 : 1300);
    addEventListener('load', function () { load(1); });       // after the page has loaded, line up the second shot
    schedule();
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? schedule() : clearTimeout(timer); }).observe(stage);
    document.addEventListener('visibilitychange', schedule);
  }

  // ---- work screenshots unveil once, as if the page is loading ----
  if (root.classList.contains('motion') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var c = e.target;
        c.classList.add('seen');
        requestAnimationFrame(function () { c.classList.remove('pending'); });
        io.unobserve(c);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    cards.forEach(function (c, n) {
      if (c.getBoundingClientRect().top > innerHeight) { c.classList.add('pending'); c.querySelector('.deck-stack').style.transitionDelay = (n % 3) * 90 + 'ms'; io.observe(c); }
    });
  }
  // ---- tool cards rise in one after another, logos pop ----
  var tools = document.querySelector('.tool-grid');
  if (tools && root.classList.contains('motion') && 'IntersectionObserver' in window && tools.getBoundingClientRect().top > innerHeight * 0.85) {
    [].forEach.call(tools.children, function (li, n) { li.style.setProperty('--d', n * 70 + 'ms'); });
    tools.classList.add('pending');
    var tio = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      tools.classList.add('seen'); tools.classList.remove('pending'); tio.disconnect();
    }, { rootMargin: '0px 0px -15% 0px' });
    tio.observe(tools);
  }
})();
