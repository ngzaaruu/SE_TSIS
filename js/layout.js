/*
 * layout.js — renders the shared header (name, navigation, KZ/RU/EN switcher,
 * dark mode toggle, mobile menu button, ornament band) and footer, then starts i18n.
 *
 * Each page provides:
 *   <body data-page="home" [data-root="/"]>
 *   <header id="site-header" class="site-header"> (noscript fallback inside) </header>
 *   <footer id="site-footer" class="site-footer"></footer>
 *
 * data-root is a link prefix. It is "/" on 404.html because the server can show
 * that page for any URL depth; on normal pages it is empty (relative links), so the
 * site also works when opened from disk.
 *
 * All markup below is constant (no user input), so building it with DOM methods is safe.
 */
(function () {
  "use strict";

  var body = document.body;
  var root = body.getAttribute("data-root") || "";
  var page = body.getAttribute("data-page") || "";

  var NAV = [
    { id: "home", href: "index.html" },
    { id: "education", href: "education.html" },
    { id: "subjects", href: "subjects.html" },
    { id: "activities", href: "activities.html" },
    { id: "projects", href: "projects.html" },
    { id: "plans", href: "plans.html" },
    { id: "contact", href: "contact.html" }
  ];

  var LANGS = [
    { code: "kk", short: "KZ", name: "Қазақша" },
    { code: "ru", short: "RU", name: "Русский" },
    { code: "en", short: "EN", name: "English" }
  ];

  var EMAIL = "naagizbekova@gmail.com";
  var GITHUB = "https://github.com/ngzaaruu";

  /* Small DOM helper: el("a", {href: "#", "data-i18n": "x"}, [children or text]) */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "className") node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  /* SVG helper (inline SVG needs the SVG namespace). */
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    (children || []).forEach(function (c) { node.appendChild(c); });
    return node;
  }

  /* Kazakh ornament (oyu-ornek): a repeating band of "qoshqar muiiz" (ram's horn)
     motifs as inline SVG. Decorative only, so hidden from assistive technology.
     Colour comes from CSS (.oyu-stroke), so it follows light / dark mode. */
  function ornamentBand(id, extraClass) {
    var motif = [
      "M24 22 V14",
      "M24 14 C24 8 18 5 14 7 C10 9 11 14 15 14 C17.5 14 18 11 16 10",
      "M24 14 C24 8 30 5 34 7 C38 9 37 14 33 14 C30.5 14 30 11 32 10",
      "M0 10 L4 14 L0 18",
      "M48 10 L44 14 L48 18"
    ].map(function (d) { return svgEl("path", { d: d }); });
    var pattern = svgEl("pattern", { id: id, width: "48", height: "24", patternUnits: "userSpaceOnUse" }, [
      svgEl("g", { "class": "oyu-stroke" }, motif)
    ]);
    return svgEl("svg", { "class": "oyu-band " + (extraClass || ""), "aria-hidden": "true", focusable: "false" }, [
      svgEl("defs", null, [pattern]),
      svgEl("rect", { width: "100%", height: "24", fill: "url(#" + id + ")" })
    ]);
  }

  /* Sun / moon icons for the theme toggle. */
  function themeIcons() {
    var rays = [];
    for (var a = 0; a < 360; a += 45) {
      var r = a * Math.PI / 180;
      rays.push(svgEl("line", {
        x1: (12 + Math.cos(r) * 7.5).toFixed(2), y1: (12 + Math.sin(r) * 7.5).toFixed(2),
        x2: (12 + Math.cos(r) * 10).toFixed(2), y2: (12 + Math.sin(r) * 10).toFixed(2)
      }));
    }
    var sun = svgEl("svg", { "class": "icon icon-sun", viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" },
      [svgEl("circle", { cx: "12", cy: "12", r: "4.5" })].concat(rays));
    var moon = svgEl("svg", { "class": "icon icon-moon", viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" }, [
      svgEl("path", { d: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" })
    ]);
    return [sun, moon];
  }

  function buildHeader() {
    var header = document.getElementById("site-header");
    if (!header) return;
    header.textContent = ""; /* drop the <noscript> fallback */

    var inner = el("div", { className: "container header-inner" });

    var brand = el("a", { className: "brand", href: root + "index.html", "data-i18n": "site.name" }, "Aruzhan Nagizbekova");

    /* Language switcher: visible KZ/RU/EN plus the language's own name for screen readers. */
    var langGroup = el("div", { className: "lang-switch", role: "group", "data-i18n-aria-label": "lang.label", "aria-label": "Choose language" });
    LANGS.forEach(function (l) {
      var btn = el("button", { type: "button", className: "lang-btn", "data-lang": l.code, "aria-pressed": "false" }, [
        el("span", null, l.short),
        el("span", { className: "visually-hidden", lang: l.code }, " — " + l.name)
      ]);
      btn.addEventListener("click", function () { window.SiteI18n.set(l.code); });
      langGroup.appendChild(btn);
    });

    var toggle = el("button", { type: "button", className: "menu-toggle", "aria-expanded": "false", "aria-controls": "site-nav" }, [
      el("span", { className: "menu-icon", "aria-hidden": "true" }),
      el("span", { className: "menu-text", "data-i18n": "menu.text" }, "Menu")
    ]);

    /* Dark mode toggle (sun / moon). The name is in a visually hidden span, so it is translated. */
    var themeBtn = el("button", { type: "button", className: "theme-toggle", "data-theme-toggle": "",
      "aria-pressed": window.SiteTheme && window.SiteTheme.current() === "dark" ? "true" : "false" },
      themeIcons().concat([el("span", { className: "visually-hidden", "data-i18n": "theme.label" }, "Dark mode")]));
    themeBtn.addEventListener("click", function () { if (window.SiteTheme) window.SiteTheme.toggle(); });

    var tools = el("div", { className: "header-tools" }, [langGroup, themeBtn, toggle]);

    var list = el("ul", { className: "nav-list" });
    NAV.forEach(function (item) {
      var attrs = { href: root + item.href, "data-i18n": "nav." + item.id };
      if (item.id === page) attrs["aria-current"] = "page";
      list.appendChild(el("li", null, el("a", attrs, item.id)));
    });
    var nav = el("nav", { id: "site-nav", className: "site-nav", "data-i18n-aria-label": "nav.label", "aria-label": "Main navigation" }, list);

    inner.appendChild(brand);
    inner.appendChild(tools);
    inner.appendChild(nav);
    header.appendChild(inner);
    header.appendChild(ornamentBand("oyu-header", "oyu-band-header"));

    /* Mobile menu behaviour */
    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      header.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if ((e.key === "Escape" || e.key === "Esc") && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    /* Close the menu if the viewport grows past the mobile breakpoint. */
    if (window.matchMedia) {
      var mq = window.matchMedia("(min-width: 48em)");
      var onChange = function () { if (mq.matches) setOpen(false); };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  function buildFooter() {
    var footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.textContent = "";

    var year = String(new Date().getFullYear());

    var links = el("ul", { className: "footer-links", "aria-labelledby": "footer-links-title" }, [
      el("li", null, el("a", { href: "mailto:" + EMAIL }, EMAIL)),
      el("li", null, el("a", { href: GITHUB, target: "_blank", rel: "noopener noreferrer" }, [
        "github.com/ngzaaruu",
        el("span", { className: "visually-hidden", "data-i18n": "a11y.newtab" }, " (opens in a new tab)")
      ])),
      el("li", null, el("a", { href: root + "contact.html#privacy", "data-i18n": "footer.privacy.link" }, "Privacy"))
    ]);

    var inner = el("div", { className: "container footer-inner" }, [
      el("div", null, [
        el("p", { className: "footer-name" }, ["© " + year + " ", el("span", { "data-i18n": "site.name" }, "Aruzhan Nagizbekova")]),
        el("p", { className: "footer-note", "data-i18n": "footer.made" }, ""),
        el("p", { className: "footer-note", "data-i18n": "footer.privacy" }, "")
      ]),
      el("div", null, [
        el("h2", { className: "footer-title", id: "footer-links-title", "data-i18n": "footer.links" }, "Links"),
        links
      ])
    ]);
    footer.appendChild(ornamentBand("oyu-footer", "oyu-band-footer"));
    footer.appendChild(inner);
  }

  buildHeader();
  buildFooter();
  if (window.SiteI18n) window.SiteI18n.init();
})();
