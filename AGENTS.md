# AGENTS.md

Guidance for anyone (human or AI agent) changing this repository.

## Scope

Static personal website of **Aruzhan Nagizbekova** (KBTU, SITE, Information Systems)
in Kazakh (`kk`), Russian (`ru`) and English (`en`), hosted on InfinityFree via FTP.

In scope: content pages, styles, translations, the contact form, `.htaccess`.
Out of scope: frameworks, build tools, npm packages, backends, databases,
server-side code (PHP etc.), analytics, cookies, third-party embeds or CDNs.

## Content rules (most important)

* **Never invent facts.** No made-up projects, achievements, numbers, dates,
  grades, employers or quotes. Only the facts already in the dictionaries are
  confirmed. Anything missing becomes a visible TODO card (`.card-todo` with a
  `todo.badge`) or an HTML `<!-- TODO: … -->` comment.
* Mentoring: describe the “140” courses result as “all of my students received
  state grants” — never name a student, never add counts.
* Privacy: never publish a phone number, home address, ID/IIN numbers, grades or GPA.
  No LinkedIn link (there is none).
* Contacts: email `naagizbekova@gmail.com`, GitHub `https://github.com/ngzaaruu`.

## Structure

```
*.html               one file per page; <body data-page="…"> is required
css/styles.css       single stylesheet, mobile-first, tokens in :root
js/i18n/{kk,ru,en}.js  dictionaries: window.I18N.<lang> = { key: "text" }
js/i18n.js           window.SiteI18n { t, set, apply, init, current }
js/theme.js          light/dark mode; loaded in <head> WITHOUT defer (no flash)
js/layout.js         builds #site-header (nav, KZ/RU/EN, theme toggle, ornament band)
                     and #site-footer, then SiteI18n.init()
js/form.js           contact form (only loaded on contact.html)
js/effects.js        scroll reveal, typing greeting, route dot, stat counter,
                     flip cards, sun easter egg (all respect reduced motion)
fonts/               self-hosted Montserrat variable subset, weights 400–700
                     (Latin + Cyrillic + Cyrillic Supplement, incl. Kazakh letters)
img/                 favicon.svg, photo.jpg (home), book.jpg + dish.jpg (hobby cards)
tools/check-i18n.js  dictionary/key checker (dev only)
.htaccess            HTTPS redirect, ErrorDocument 404, charset
```

Script order in every `<head>`: `theme.js` (no `defer`, before the stylesheet),
then with `defer`: `kk.js`, `ru.js`, `en.js`, `i18n.js`, `layout.js`, `effects.js`,
then page scripts (`form.js`).

**Cache busting:** every CSS/JS link ends in `?v=N` (currently `?v=3`). Raise N on
all pages whenever a CSS or JS file changes, so visitors do not get stale files.

## Commands

```bash
python3 -m http.server 8000     # local preview at http://localhost:8000
node tools/check-i18n.js        # must print "✓ i18n OK"
grep -rn "TODO" --include=*.html .   # list open TODOs
```

There is no build, lint or install step.

## Conventions

* **Encoding:** UTF-8 everywhere, `<meta charset="utf-8">` first in `<head>`.
* **Translations:** every visible string has a key in **all three** dictionaries
  (same key set, same order where possible). Key prefixes: `nav.*`, `meta.<page>.*`,
  `home.*`, `edu.*`, `subj.*`, `act.*`, `proj.*`, `plans.*`, `contact.*`, `form.*`,
  `err.*`, `nf.*`. The HTML keeps the English text as a no-JS fallback.
* **Attributes:** `data-i18n` → textContent, `data-i18n-alt`, `data-i18n-aria-label`,
  `data-i18n-placeholder` → attributes. Do not put HTML inside dictionary values.
* **Security:** never use `innerHTML`, `outerHTML`, `insertAdjacentHTML` or
  `document.write` with dictionary text or user input. Use `textContent`,
  `setAttribute` and `encodeURIComponent`.
* **New page:** copy an existing page, change `data-page`, add `meta.<page>.title/desc`
  to all three dictionaries, add the page to `NAV` in `js/layout.js` and to the
  `<noscript>` nav in every page.
* **CSS:** mobile-first; breakpoints `48em` (nav expands), `72em` (one-row header).
  Use the custom properties in `:root`; keep text contrast ≥ 4.5:1 and UI
  borders/focus ≥ 3:1. No new colours without checking contrast.
* **Motion:** light only — `.fade-in` (load + scroll reveal, `style="--i:N"` for
  stagger), hover lifts on buttons/cards/chips, slow floating pastel shapes, and the
  CSS animations inside the inline SVG illustrations, the typing greeting,
  route dot, stat ring, flip cards and confetti, and the (Baiterek scene on the home
  page, KBTU building and study-progress slider on the education page). Use CSS
  animations, not SMIL `<animate>`, so the `prefers-reduced-motion: reduce` block
  at the end of `styles.css` can switch everything off.
* **Dark mode:** `html[data-theme="dark"]` overrides the colour tokens in
  `styles.css`. Saved in `localStorage.theme` only after the visitor clicks the
  toggle; otherwise it follows `prefers-color-scheme`. Every colour change must
  keep text ≥ 4.5:1 in BOTH themes (the token comments list the checked ratios).
* **Ornament (oyu-ornek):** header/footer bands are inline SVG built in
  `layout.js`; card corners use the same motif as a CSS SVG mask (`.card::before`)
  with opacity 0.5 light / 0.18 dark so text that overlaps it stays ≥ 4.5:1.
* **Keyboard:** every interactive effect must work without a mouse — flip cards
  are `<button aria-pressed>`, the sun is `<g role="button" tabindex="0">` with
  Enter/Space, the theme toggle is a `<button aria-pressed>`.
* **Illustrations:** inline SVG only, coloured through classes in `styles.css`
  using the palette tokens; each has `role="img"` and a translated
  `data-i18n-aria-label`.
* **Study progress:** hard-coded as year 3 of 4 in `education.html`; update the
  classes, `--progress` and the `edu.progress.*` texts when the year changes.
* **Links:** relative paths on normal pages; root-absolute (`/…`) only in `404.html`
  (via `data-root="/"`).

## Acceptance criteria

1. All 8 pages load with no console errors over `http://localhost`.
2. `node tools/check-i18n.js` passes (identical key sets in kk/ru/en, no unknown keys).
3. Switching KZ/RU/EN updates text, `alt`, `aria-label`, `placeholder`,
   `document.title`, meta description and `<html lang>`, keeps the same URL, and is
   remembered after reload (`localStorage.lang`). First visit uses the browser
   language if it is kk/ru/en, otherwise English.
4. No horizontal scrolling at any width from 360 px to 1920 px, in all three languages.
5. Below 768 px the nav is hidden behind the menu button (`aria-expanded` toggles,
   Esc closes and returns focus); at 768 px and above the nav is always visible.
6. Accessibility (WCAG 2.1 AA): one `<h1>` per page; `header`/`nav`/`main`/`footer`
   landmarks; skip link is the first Tab stop; visible focus on every control;
   `aria-current="page"` on the active nav link; all images have alt text;
   contrast ≥ 4.5:1 for text.
7. Contact form: empty/invalid fields show messages in the current language,
   `aria-invalid` is set, focus moves to the first invalid field; messages
   re-translate on language switch; a valid submit opens `mailto:` with encoded
   subject and body; input is never rendered as HTML.
8a. Theme toggle (sun/moon) switches light/dark, is saved in `localStorage.theme`,
   and works with Enter/Space; text contrast ≥ 4.5:1 in both themes.
8b. Flip cards flip on hover, keyboard focus and click/Enter/Space; the sun
   button shines (+ confetti unless reduced motion) on click/Enter/Space.
8. Kazakh letters (ә ғ қ ң ө ұ ү һ і) render in the self-hosted Montserrat font
   (no Google Fonts or other external requests).
9. No cookies, analytics, external requests, phone, address, ID numbers or grades.
10. On InfinityFree: HTTP redirects to HTTPS; an unknown URL shows `404.html`.
11. No invented content; every unknown fact is a clearly marked TODO.
