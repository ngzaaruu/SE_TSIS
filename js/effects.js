/*
 * effects.js — fade-in on scroll.
 *
 * Every .fade-in element already fades in on page load (pure CSS), so content is
 * visible without JavaScript. This script only delays the fade for elements that
 * start below the fold: it adds .reveal-wait (hidden, animation paused) and removes
 * it when the element scrolls into view, which restarts the CSS animation.
 *
 * Does nothing when the visitor prefers reduced motion or the browser lacks
 * IntersectionObserver.
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var viewport = window.innerHeight || document.documentElement.clientHeight;

  var observer = new IntersectionObserver(function (entries) {
    var shown = 0;
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      /* Small stagger for elements that arrive together (e.g. one row of cards). */
      el.style.animationDelay = (shown * 90) + "ms";
      el.classList.remove("reveal-wait");
      observer.unobserve(el);
      shown++;
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });

  var items = document.querySelectorAll(".fade-in");
  for (var i = 0; i < items.length; i++) {
    if (items[i].getBoundingClientRect().top > viewport * 0.94) {
      items[i].classList.add("reveal-wait");
      observer.observe(items[i]);
    }
  }
})();
