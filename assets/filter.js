// Work filter: chips show one category at a time. Without JS, the chips stay hidden and every card shows.
(function () {
  var bar = document.querySelector('.filters');
  if (!bar) return;
  var cards = [].slice.call(document.querySelectorAll('.work-card'));
  bar.hidden = false;
  bar.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (!chip) return;
    var cat = chip.dataset.cat;
    [].forEach.call(bar.querySelectorAll('.chip'), function (c) { c.setAttribute('aria-pressed', c === chip); });
    cards.forEach(function (card) {
      var show = cat === 'All' || card.dataset.cat === cat;
      card.hidden = !show;
      if (show) { card.classList.remove('pending'); card.classList.add('seen'); }
    });
  });
})();
