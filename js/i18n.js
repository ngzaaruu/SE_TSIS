/*
 * i18n.js — language switching for KZ / RU / EN.
 *
 * Markup contract:
 *   data-i18n="key"             -> element.textContent
 *   data-i18n-alt="key"         -> alt attribute
 *   data-i18n-aria-label="key"  -> aria-label attribute
 *   data-i18n-placeholder="key" -> placeholder attribute
 *   <body data-page="home">     -> document.title = meta.home.title,
 *                                  <meta name="description"> = meta.home.desc
 *
 * Text is always written with textContent / setAttribute, never innerHTML.
 * After every switch a "site:languagechange" event is dispatched on document.
 */
(function () {
  "use strict";

  var SUPPORTED = ["kk", "ru", "en"];
  var FALLBACK = "en";
  var STORAGE_KEY = "lang";
  var current = FALLBACK;

  function dict(lang) {
    return (window.I18N && window.I18N[lang]) || {};
  }

  /* Translate a key; falls back to English, then to null. {var} placeholders are filled from vars. */
  function t(key, vars, lang) {
    var value = dict(lang || current)[key];
    if (value == null) value = dict(FALLBACK)[key];
    if (value == null) return null;
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function readSaved() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.indexOf(saved) !== -1 ? saved : null;
    } catch (e) {
      return null; /* storage blocked (private mode etc.) */
    }
  }

  function save(lang) {
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
  }

  /* First visit: browser language if it is kk / ru / en, otherwise English. */
  function detect() {
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || "").toLowerCase().split("-")[0];
      if (SUPPORTED.indexOf(code) !== -1) return code;
    }
    return FALLBACK;
  }

  function each(selector, fn) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) fn(nodes[i]);
  }

  function apply(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = FALLBACK;
    current = lang;
    document.documentElement.setAttribute("lang", lang);

    each("[data-i18n]", function (el) {
      var v = t(el.getAttribute("data-i18n"));
      if (v != null) el.textContent = v;
    });

    var attrs = ["alt", "aria-label", "placeholder"];
    attrs.forEach(function (attr) {
      each("[data-i18n-" + attr + "]", function (el) {
        var v = t(el.getAttribute("data-i18n-" + attr));
        if (v != null) el.setAttribute(attr, v);
      });
    });

    var page = document.body && document.body.getAttribute("data-page");
    if (page) {
      var title = t("meta." + page + ".title");
      var desc = t("meta." + page + ".desc");
      if (title) document.title = title;
      var meta = document.querySelector('meta[name="description"]');
      if (meta && desc) meta.setAttribute("content", desc);
    }

    each("[data-lang]", function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    var evt;
    try {
      evt = new CustomEvent("site:languagechange", { detail: { lang: lang } });
    } catch (e) {
      evt = document.createEvent("CustomEvent");
      evt.initCustomEvent("site:languagechange", false, false, { lang: lang });
    }
    document.dispatchEvent(evt);
  }

  /* Switching only re-renders the current document, so the user stays on the same page. */
  function setLanguage(lang) {
    if (SUPPORTED.indexOf(lang) === -1) return;
    save(lang);
    apply(lang);
  }

  function init() {
    apply(readSaved() || detect());
  }

  window.SiteI18n = {
    supported: SUPPORTED.slice(),
    t: t,
    apply: apply,
    set: setLanguage,
    init: init,
    current: function () { return current; }
  };
})();
