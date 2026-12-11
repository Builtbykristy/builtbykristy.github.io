// Work decks: one stack per category. Arrows (or tapping the back sheets) bring the next site forward.
// Without JS: the front sheet shows and every site's details stay listed below it.
(function () {
  [].forEach.call(document.querySelectorAll('.deck'), function (deck) {
    var sheets = deck.querySelectorAll('.sheet'), items = deck.querySelectorAll('.deck-item');
    var n = sheets.length, active = 0, nav = deck.querySelector('.deck-nav'), pos = deck.querySelector('.pos');
    function render() {
      [].forEach.call(sheets, function (s, i) {
        var p = (i - active + n) % n, front = p === 0;
        s.dataset.pos = p;
        s.tabIndex = front ? 0 : -1;
        if (front) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        var im = s.querySelector('img'); if (im) im.alt = front ? (items[i].dataset.alt || items[i].dataset.name + ' website, desktop view') : '';
      });
      [].forEach.call(items, function (it, i) { it.hidden = i !== active; });
      if (pos) pos.textContent = (active + 1) + ' / ' + n;
    }
    function fill() { [].forEach.call(deck.querySelectorAll('img[data-src]'), function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }
    function go(d) { fill(); active = (active + d + n) % n; render(); }
    // back sheets wait until the page has finished loading, then fetch quietly
    if (document.readyState === 'complete') fill(); else addEventListener('load', function () { setTimeout(fill, 200); });
    deck.classList.add('js');
    if (nav) {
      nav.hidden = false;
      nav.addEventListener('click', function (e) { var b = e.target.closest('.deck-btn'); if (b) go(+b.dataset.dir); });
      // tapping a sheet behind the front one brings it forward instead of opening it
      deck.querySelector('.deck-stack').addEventListener('click', function (e) {
        var s = e.target.closest('.sheet'); if (!s || s.dataset.pos === '0') return;
        e.preventDefault(); go(+s.dataset.pos);
      });
    }
    render();
  });
})();
