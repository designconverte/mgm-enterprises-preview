/* MGM Enterprises · inner pages (F4b): one physical gesture per section.
   - [data-on]: the object builds once when it scrolls in (CSS does the motion; reduced motion = built at once).
   - [data-r3]: the 3D bathroom turns with the scroll and with a drag; "Lines" becomes "Finishes" halfway (or by the toggle).
   - .cmp__tick: the visitor ticks the "Other quote" column (nothing is sent anywhere).
   - [data-chain]: "Hiring each trade yourself" ↔ "Hiring MGM Enterprises" (toggle; switches once by itself on scroll).
   - [data-vid="room-kitchen"]: inspiration video over its poster, loaded near the screen, playing only while visible
     (path relative to this script: the preview lives in a subfolder). Reduced motion, Save-Data or 2G: the poster stays.
   Everything is in the HTML in its final state first: without JS the page is complete and still. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var me = document.currentScript;
  var VIDEO = me && me.src ? new URL('../video/', me.src).href : '/assets/video/';
  var conn = navigator.connection || {};
  var noVideo = reduce || conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || '');

  function onceVisible(el, fn, margin) {
    if (reduce || !('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: margin || '0px 0px -22% 0px' });
    io.observe(el);
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* ── build-on-view objects ── */
    $$('[data-on]').forEach(function (el) {
      onceVisible(el, function () { el.classList.add('is-on'); }, el.getAttribute('data-on') || undefined);
    });

    /* ── inspiration videos (kitchen + bathroom) ── */
    if (!noVideo && 'IntersectionObserver' in window) {
      $$('[data-vid]').forEach(function (box) {
        var v = document.createElement('video');
        v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
        v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
        box.insertBefore(v, box.querySelector('span'));
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) {
              if (!v.getAttribute('src')) v.src = VIDEO + box.getAttribute('data-vid') + '-' + (box.clientWidth * Math.min(window.devicePixelRatio || 1, 2) > 700 ? 1280 : 854) + '.mp4';
              var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
            } else if (!v.paused) v.pause();
          });
        }, { threshold: 0.25, rootMargin: '120px 0px' }).observe(box);
      });
    }

    /* ── compare quotes: the visitor's own column ── */
    $$('.cmp__tick').forEach(function (b) {
      b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
    });

    /* ── the 3D bathroom ── */
    $$('[data-r3]').forEach(function (fig) {
      var view = fig.querySelector('[data-r3-view]');
      var box = fig.querySelector('[data-r3-box]');
      var btns = $$('[data-r3-mode]', fig);
      var touched = false;
      var setMode = function (m) {
        fig.classList.toggle('is-finish', m === 'finish');
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r3-mode') === m ? 'true' : 'false'); });
      };
      btns.forEach(function (b) { b.addEventListener('click', function () { touched = true; setMode(b.getAttribute('data-r3-mode')); }); });
      if (reduce) { setMode('finish'); box.style.setProperty('--ry', '-28deg'); return; }

      var scrollRy = -40, dragRy = 0, raf = 0;
      var paint = function () { raf = 0; box.style.setProperty('--ry', (scrollRy + dragRy).toFixed(2) + 'deg'); };
      var ask = function () { if (!raf) raf = requestAnimationFrame(paint); };
      var onScroll = function () {
        var r = view.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        scrollRy = -52 + p * 44;
        if (!touched) setMode(p > 0.46 ? 'finish' : 'lines');
        ask();
      };
      var live = false;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { live = es[0].isIntersecting; if (live) onScroll(); }, { rootMargin: '100px 0px' }).observe(view);
      } else live = true;
      window.addEventListener('scroll', function () { if (live) onScroll(); }, { passive: true });
      onScroll();

      /* drag to turn it (mouse and pen everywhere; touch only sideways, the page keeps scrolling: touch-action pan-y) */
      var x0 = null, d0 = 0;
      view.addEventListener('pointerdown', function (e) {
        x0 = e.clientX; d0 = dragRy; view.classList.add('is-drag');
        if (view.setPointerCapture) view.setPointerCapture(e.pointerId);
      });
      view.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        dragRy = Math.max(-60, Math.min(60, d0 + (e.clientX - x0) * 0.35));
        ask();
      });
      var end = function () { x0 = null; view.classList.remove('is-drag'); };
      view.addEventListener('pointerup', end);
      view.addEventListener('pointercancel', end);
      if (!fine) view.style.cursor = 'auto';
    });

    /* ── the company: one company vs. chasing the trades ── */
    $$('[data-chain]').forEach(function (fig) {
      var btns = $$('[data-chain-mode]', fig);
      var touched = false;
      var set = function (m) {
        fig.setAttribute('data-mode', m);
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-chain-mode') === m ? 'true' : 'false'); });
      };
      btns.forEach(function (b) { b.addEventListener('click', function () { touched = true; set(b.getAttribute('data-chain-mode')); }); });
      if (reduce) return;
      set('diy');
      onceVisible(fig, function () { setTimeout(function () { if (!touched) set('mgm'); }, 1600); }, '0px 0px -35% 0px');
    });
  });
})();
