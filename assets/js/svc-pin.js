/* MGM Enterprises · option cards pinned on the phone (factory rule: option cards never hide behind a sideways swipe).
   Mobile (< 1024 px): the section pins and the cards slide sideways with the vertical scroll, with a counter and a bar.
   Home: "What we remodel" ([data-section="services"] [data-sheets]). Inner pages: any [data-rail-sec] with a [data-rail] row.
   Without GSAP/ScrollTrigger or with reduced motion it stays the native swipe row (or the stacked cards). */
(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    var gsap = window.gsap;
    var ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ST);

    var pairs = [];
    var home = document.querySelector('[data-section="services"]');
    if (home && home.querySelector('[data-sheets]')) pairs.push([home, home.querySelector('[data-sheets]')]);
    Array.prototype.forEach.call(document.querySelectorAll('[data-rail-sec]'), function (sec) {
      var row = sec.querySelector('[data-rail]');
      if (row) pairs.push([sec, row]);
    });
    if (!pairs.length) return;

    pairs.forEach(function (pair) {
      var sec = pair[0], row = pair[1];
      var cards = row.children.length;
      var prog = document.createElement('div');
      prog.className = 'svc__progress';
      prog.setAttribute('aria-hidden', 'true');
      prog.innerHTML = '<span data-svc-count>1 / ' + cards + '</span><span class="svc__bar"><i></i></span>';
      row.insertAdjacentElement('afterend', prog);
      var bar = prog.querySelector('i');
      var count = prog.querySelector('[data-svc-count]');

      gsap.matchMedia().add('(max-width: 1023px)', function () {
        sec.classList.add('is-pinned');
        var distance = function () {
          var wrap = row.parentElement;
          var cs = getComputedStyle(wrap);
          var inner = wrap.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
          return Math.max(0, row.scrollWidth - inner);
        };
        var tween = gsap.to(row, {
          x: function () { return -distance(); },
          ease: 'none',
          scrollTrigger: {
            trigger: sec,
            start: 'top top',
            end: function () { return '+=' + Math.round(distance() * 1.15); },
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: function (self) {
              bar.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')';
              count.textContent = Math.min(cards, 1 + Math.round(self.progress * (cards - 1))) + ' / ' + cards;
            }
          }
        });
        /* a card reached by keyboard comes into view */
        var onFocus = function (e) {
          var card = e.target.closest && e.target.closest('[data-rail] > *');
          if (!card || !tween.scrollTrigger) return;
          var i = Array.prototype.indexOf.call(row.children, card);
          var st = tween.scrollTrigger;
          window.scrollTo(0, st.start + (st.end - st.start) * (cards > 1 ? i / (cards - 1) : 0));
        };
        row.addEventListener('focusin', onFocus);
        return function () {
          sec.classList.remove('is-pinned');
          row.removeEventListener('focusin', onFocus);
          tween.scrollTrigger && tween.scrollTrigger.kill();
          tween.kill();
          gsap.set(row, { clearProps: 'transform' });
        };
      });
    });
    ST.sort();
    ST.refresh();
  });
})();
