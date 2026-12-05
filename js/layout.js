/*
 * layout.js — renders the shared header (name, navigation, KZ/RU/EN switcher,
 * mobile menu button) and footer, then starts i18n.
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

    var tools = el("div", { className: "header-tools" }, [langGroup, toggle]);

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
      el("li", null, el("a", { href: GITHUB }, "github.com/ngzaaruu"))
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
    footer.appendChild(inner);
  }

  buildHeader();
  buildFooter();
  if (window.SiteI18n) window.SiteI18n.init();
})();
