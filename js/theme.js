/*
 * theme.js — light / dark mode.
 *
 * Loaded in <head> WITHOUT defer so the theme is set before the first paint
 * (no white flash in dark mode). It only touches <html>, never the body.
 *
 *   <html data-theme="light|dark">
 *   localStorage "theme" = "light" | "dark"   (saved only after the visitor clicks)
 *   No saved choice -> follows the system setting (prefers-color-scheme), live.
 *
 * The toggle button itself is built by layout.js and calls SiteTheme.toggle().
 */
(function () {
  "use strict";

  var KEY = "theme";
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function saved() {
    try {
      var v = window.localStorage.getItem(KEY);
      return v === "dark" || v === "light" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function system() {
    return media && media.matches ? "dark" : "light";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);

    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", theme);
    var color = document.querySelector('meta[name="theme-color"]');
    if (color) color.setAttribute("content", theme === "dark" ? "#17151f" : "#6a4ea0");

    var buttons = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    }
  }

  function current() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function set(theme) {
    try { window.localStorage.setItem(KEY, theme); } catch (e) { /* storage blocked */ }
    apply(theme);
  }

  apply(saved() || system());

  /* Follow system changes until the visitor makes an explicit choice. */
  if (media) {
    var onChange = function () { if (!saved()) apply(system()); };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  window.SiteTheme = {
    current: current,
    set: set,
    apply: apply,
    toggle: function () { set(current() === "dark" ? "light" : "dark"); }
  };
})();
