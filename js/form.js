/*
 * form.js — contact form validation and mailto hand-off.
 *
 * - Validation messages come from the i18n dictionaries (err.* keys) and are
 *   re-rendered when the language changes.
 * - User input is only ever read from .value and written with textContent or
 *   encodeURIComponent. It is never inserted as HTML.
 * - On a valid submit the visitor's email app opens with subject and body
 *   filled in; nothing is sent to or stored on the website.
 */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var TO = "naagizbekova@gmail.com";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var LIMITS = { name: [2, 80], message: [10, 1500] };

  var fields = {
    name: form.querySelector("#cf-name"),
    email: form.querySelector("#cf-email"),
    message: form.querySelector("#cf-message")
  };
  var summary = document.getElementById("cf-summary");
  var status = document.getElementById("cf-status");

  /* Current error key for each field (null = valid), so messages can be re-translated. */
  var errors = { name: null, email: null, message: null };
  var summaryVisible = false;
  var successVisible = false;

  function t(key, vars) {
    return (window.SiteI18n && window.SiteI18n.t(key, vars)) || key;
  }

  function validate(name) {
    var value = fields[name].value.trim();
    if (!value) return "err." + name + ".required";
    if (name === "email") return EMAIL_RE.test(value) ? null : "err.email.invalid";
    var lim = LIMITS[name];
    if (value.length < lim[0] || value.length > lim[1]) return "err." + name + ".length";
    return null;
  }

  function render() {
    Object.keys(fields).forEach(function (name) {
      var input = fields[name];
      var msg = document.getElementById("cf-" + name + "-error");
      if (errors[name]) {
        input.setAttribute("aria-invalid", "true");
        msg.textContent = t(errors[name]);
        msg.hidden = false;
      } else {
        input.removeAttribute("aria-invalid");
        msg.textContent = "";
        msg.hidden = true;
      }
    });
    summary.textContent = summaryVisible ? t("form.summary") : "";
    summary.hidden = !summaryVisible;
    status.textContent = successVisible ? t("form.success") : "";
  }

  /* Re-check a field when the user leaves it, but only once it has been flagged,
     so people are not scolded while still typing for the first time. */
  Object.keys(fields).forEach(function (name) {
    fields[name].addEventListener("blur", function () {
      if (errors[name] !== null || fields[name].getAttribute("data-touched") === "true") {
        errors[name] = validate(name);
        if (!errors.name && !errors.email && !errors.message) summaryVisible = false;
        render();
      }
    });
    fields[name].addEventListener("input", function () {
      successVisible = false;
      if (errors[name]) {
        errors[name] = validate(name);
        if (!errors.name && !errors.email && !errors.message) summaryVisible = false;
        render();
      }
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstInvalid = null;
    Object.keys(fields).forEach(function (name) {
      fields[name].setAttribute("data-touched", "true");
      errors[name] = validate(name);
      if (errors[name] && !firstInvalid) firstInvalid = fields[name];
    });

    if (firstInvalid) {
      summaryVisible = true;
      successVisible = false;
      render();
      firstInvalid.focus();
      return;
    }

    summaryVisible = false;
    var name = fields.name.value.trim();
    var email = fields.email.value.trim();
    var message = fields.message.value.trim();

    var subject = t("mail.subject", { name: name });
    var bodyText = message + "\n\n— " + t("mail.from") + ": " + name + " <" + email + ">";
    var href = "mailto:" + TO +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(bodyText);

    successVisible = true;
    render();
    window.location.href = href;
  });

  document.addEventListener("site:languagechange", render);
})();
