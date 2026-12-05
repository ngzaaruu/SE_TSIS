#!/usr/bin/env node
/*
 * Checks that kk/ru/en dictionaries have identical keys and that every
 * data-i18n* key and meta.<page>.* key used in the HTML pages exists.
 * Usage (from the project root):  node tools/check-i18n.js
 * Developer tool only — no need to upload it to the hosting.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const lang of ["kk", "ru", "en"]) {
  vm.runInContext(fs.readFileSync(path.join(root, "js/i18n", lang + ".js"), "utf8"), sandbox);
}
const I = sandbox.window.I18N;
const langs = ["kk", "ru", "en"];
let problems = 0;

const all = new Set(langs.flatMap((l) => Object.keys(I[l])));
for (const l of langs) {
  const missing = [...all].filter((k) => !(k in I[l]));
  if (missing.length) { problems++; console.error(`[${l}] missing keys: ${missing.join(", ")}`); }
  const empty = Object.entries(I[l]).filter(([, v]) => !String(v).trim()).map(([k]) => k);
  if (empty.length) { problems++; console.error(`[${l}] empty values: ${empty.join(", ")}`); }
}

const re = /data-i18n(?:-alt|-aria-label|-placeholder)?="([^"]+)"/g;
for (const file of fs.readdirSync(root).filter((f) => f.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(root, file), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const used = new Set([...html.matchAll(re)].map((m) => m[1]));
  const page = (html.match(/data-page="([^"]+)"/) || [])[1];
  if (page) { used.add(`meta.${page}.title`); used.add(`meta.${page}.desc`); }
  else { problems++; console.error(`${file}: <body> has no data-page`); }
  const unknown = [...used].filter((k) => !(k in I.en));
  if (unknown.length) { problems++; console.error(`${file}: unknown keys: ${unknown.join(", ")}`); }
}

const layoutKeys = ["skip", "site.name", "nav.label", "menu.text", "lang.label", "theme.label", "footer.links", "footer.made", "footer.privacy",
  "nav.home", "nav.education", "nav.subjects", "nav.activities", "nav.projects", "nav.plans", "nav.contact"];
const lost = layoutKeys.filter((k) => !(k in I.en));
if (lost.length) { problems++; console.error(`layout keys missing: ${lost.join(", ")}`); }

if (problems) { console.error(`\n✗ ${problems} problem(s) found`); process.exit(1); }
console.log(`✓ i18n OK — ${all.size} keys in each of ${langs.join(", ")}`);
