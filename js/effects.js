/*
 * effects.js — small interactive effects. Every feature is optional: it only runs
 * if its markup is on the page, and the page works without JavaScript.
 *
 *  1. Scroll reveal       .fade-in elements below the fold fade in when scrolled to
 *  2. Typing greeting     [data-typing] types the current language's greeting (home)
 *  3. Route dot           .route-dot moves along #route-path, Astana -> Almaty (home)
 *  4. Stat counter        .stat ring + number count 0 -> 100% when in view (activities)
 *  5. Flip cards          .flip buttons toggle aria-pressed on click/Enter/Space (subjects)
 *  6. Sun easter egg      .sun-btn shines and releases golden confetti (home)
 *
 * With prefers-reduced-motion: reduce, nothing moves: text is shown in full,
 * counters show their final value, the route dot stays still and there is no confetti.
 * Text is only ever written with textContent.
 */
(function () {
  "use strict";

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;

  function t(key) {
    return (window.SiteI18n && window.SiteI18n.t(key)) || "";
  }

  /* Run fn once when el scrolls into view (immediately if IO is unavailable). */
  function whenVisible(el, fn) {
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.disconnect(); fn(); }
      });
    }, { threshold: 0.35 });
    io.observe(el);
  }

  /* ---------- 1. Scroll reveal ---------- */
  (function reveal() {
    if (reduce || !hasIO) return;
    var viewport = window.innerHeight || document.documentElement.clientHeight;
    var observer = new IntersectionObserver(function (entries) {
      var shown = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.style.animationDelay = (shown * 90) + "ms";   /* small stagger per batch */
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

  /* ---------- 2. Typing greeting ---------- */
  (function typing() {
    var box = document.querySelector("[data-typing]");
    if (!box) return;
    var out = box.querySelector(".typing-text");
    var key = box.getAttribute("data-typing");
    var timer = null;

    function run() {
      var text = t(key);
      if (!text) return;
      clearTimeout(timer);
      if (reduce) { out.textContent = text; box.classList.add("is-done"); return; }
      var chars = Array.from(text);           /* safe for Kazakh / any Unicode letter */
      var i = 0;
      out.textContent = "";
      box.classList.remove("is-done");
      (function step() {
        out.textContent = chars.slice(0, ++i).join("");
        if (i < chars.length) timer = setTimeout(step, 110 + Math.random() * 70);
        else box.classList.add("is-done");
      })();
    }

    run();
    document.addEventListener("site:languagechange", run);
  })();

  /* ---------- 3. Route dot: Astana -> Almaty ---------- */
  (function route() {
    var path = document.getElementById("route-path");
    var dot = document.querySelector(".route-dot");
    if (!path || !dot || !path.getTotalLength) return;
    var len = path.getTotalLength();

    function place(f) {
      var p = path.getPointAtLength(len * f);
      dot.setAttribute("cx", p.x.toFixed(1));
      dot.setAttribute("cy", p.y.toFixed(1));
    }

    if (reduce) { place(0.5); return; }

    var DURATION = 5200, PAUSE = 900, start = null;
    function frame(now) {
      if (start === null) start = now;
      var cycle = (now - start) % (DURATION + PAUSE);
      var f = Math.min(cycle / DURATION, 1);
      f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;   /* ease in-out */
      place(f);
      dot.style.opacity = cycle > DURATION ? "0" : "1";
      window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  })();

  /* ---------- 4. Stat counter ring ---------- */
  (function counters() {
    var stats = document.querySelectorAll(".stat[data-value]");
    Array.prototype.forEach.call(stats, function (stat) {
      var target = parseInt(stat.getAttribute("data-value"), 10) || 0;
      var num = stat.querySelector(".stat-num");
      var ring = stat.querySelector(".stat-ring-value");
      var circumference = 2 * Math.PI * parseFloat(ring.getAttribute("r"));
      ring.style.strokeDasharray = circumference.toFixed(2);

      function show(v) {
        num.textContent = Math.round(v) + "%";
        ring.style.strokeDashoffset = (circumference * (1 - v / 100)).toFixed(2);
      }

      if (reduce) { show(target); return; }
      show(0);
      whenVisible(stat, function () {
        var DURATION = 1800, start = null;
        function frame(now) {
          if (start === null) start = now;
          var f = Math.min((now - start) / DURATION, 1);
          show(target * (1 - Math.pow(1 - f, 3)));   /* ease-out */
          if (f < 1) window.requestAnimationFrame(frame);
        }
        window.requestAnimationFrame(frame);
      });
    });
  })();

  /* ---------- 5. Flip cards ---------- */
  (function flips() {
    var cards = document.querySelectorAll(".flip");
    Array.prototype.forEach.call(cards, function (btn) {
      /* Native <button>: click, Enter and Space all fire "click". */
      btn.addEventListener("click", function () {
        btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") === "true" ? "false" : "true");
      });
    });
  })();

  /* ---------- 6. Sun easter egg ---------- */
  (function sunEgg() {
    var sun = document.querySelector(".sun-btn");
    var stage = document.querySelector(".scene-wrap");
    if (!sun || !stage) return;
    var busy = false;
    var COLORS = ["#f3d27f", "#f8e3a3", "#e9b85c", "#fff1c4", "#dba653"];

    function burst() {
      if (reduce || !stage.animate) return;
      var s = stage.getBoundingClientRect();
      var c = sun.querySelector(".sun").getBoundingClientRect();
      var x = c.left - s.left + c.width / 2;
      var y = c.top - s.top + c.height / 2;
      for (var i = 0; i < 30; i++) {
        var bit = document.createElement("span");
        bit.className = "confetti";
        bit.setAttribute("aria-hidden", "true");
        bit.style.left = x + "px";
        bit.style.top = y + "px";
        bit.style.background = COLORS[i % COLORS.length];
        if (i % 3 === 0) bit.style.borderRadius = "50%";
        stage.appendChild(bit);
        var angle = Math.random() * Math.PI * 2;
        var dist = 50 + Math.random() * 90;
        var dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
        var anim = bit.animate([
          { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
          { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + (dy + 40) + "px)) scale(0.6) rotate(" + (Math.random() * 540 - 270) + "deg)", opacity: 0 }
        ], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        anim.onfinish = (function (node) { return function () { node.remove(); }; })(bit);
      }
    }

    function shine() {
      if (busy) return;
      busy = true;
      sun.classList.add("is-shining");
      burst();
      setTimeout(function () { sun.classList.remove("is-shining"); busy = false; }, 1400);
    }

    sun.addEventListener("click", shine);
    /* The sun is an SVG <g role="button">, so Enter / Space are handled here. */
    sun.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); shine(); }
    });
  })();
})();
