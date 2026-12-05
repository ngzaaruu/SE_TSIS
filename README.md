# Aruzhan Nagizbekova — personal website

A static, multi-page personal website in **Kazakh, Russian and English**, built for a
Software Engineering assignment. Plain HTML5, CSS3 and vanilla JavaScript: no
frameworks, no build step, no backend, no database, no npm packages.

## Pages

| File | Content |
|---|---|
| `index.html` | Home: short intro, about me, hobbies, links to every section |
| `education.html` | KBTU (SITE, Information Systems, admitted 2024) and School-Gymnasium No. 138 |
| `subjects.html` | Completed subjects, grouped by area |
| `activities.html` | Mentoring at the “140” preparation courses + TODO card |
| `projects.html` | GitHub profile link + TODO cards for projects |
| `plans.html` | Career goal (data analyst) + TODO card |
| `contact.html` | Email, GitHub and a contact form (opens the visitor's email app) |
| `404.html` | “Page not found” page used by `.htaccess` |

## Project structure

```
.
├── .htaccess            HTTPS redirect, 404 page, charset, headers
├── index.html … 404.html
├── css/styles.css       all styles (mobile-first, CSS custom properties)
├── js/
│   ├── i18n/kk.js       Kazakh dictionary   (window.I18N.kk)
│   ├── i18n/ru.js       Russian dictionary  (window.I18N.ru)
│   ├── i18n/en.js       English dictionary  (window.I18N.en)
│   ├── i18n.js          language switching
│   ├── theme.js         light / dark mode (loaded early, no defer)
│   ├── layout.js        shared header + footer, theme toggle, ornament bands, starts i18n
│   ├── form.js          contact form validation + mailto
│   └── effects.js       scroll reveal, typing greeting, route dot, counter, flip cards, sun easter egg
├── fonts/               Montserrat variable 400–700 (Latin + Cyrillic incl. Kazakh letters), WOFF, OFL licence
├── img/                 photo.jpg, book.jpg, dish.jpg, favicon.svg
├── tools/check-i18n.js  dev-only consistency check (do not upload)
├── README.md
└── AGENTS.md
```

## Run locally

Any static server works. From the project folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk also works for every page except
`404.html`, which uses root-absolute paths (`/css/…`) because the server can
show it at any URL depth.

Check that all three dictionaries are complete (needs Node.js, no packages):

```bash
node tools/check-i18n.js
```

## Deploy to InfinityFree (FTP)

1. In the InfinityFree control panel, create the site and **install the free SSL
   certificate first** (otherwise the HTTPS redirect leads to a certificate error).
2. Connect with an FTP client (e.g. FileZilla) using the FTP details from the panel.
3. Upload everything **into `htdocs/`** — including the hidden `.htaccess` file
   (enable “show hidden files” in the FTP client). `tools/`, `README.md` and
   `AGENTS.md` are optional.
4. Delete InfinityFree's default `index2.html` / placeholder files from `htdocs/` if present.
5. Visit `http://your-domain/` → it should redirect to `https://`. Visit
   `https://your-domain/does-not-exist` → it should show the 404 page.

If the host answers with “500 Internal Server Error” after uploading `.htaccess`,
remove the `mod_headers` / `mod_expires` blocks from it first; those are optional.

## How languages work

* Every translatable element has `data-i18n="key"` (or `data-i18n-alt`,
  `data-i18n-aria-label`, `data-i18n-placeholder`). The HTML contains the
  English text, so the site is readable even without JavaScript.
* `<body data-page="contact">` tells `i18n.js` to use `meta.contact.title` and
  `meta.contact.desc` for `<title>` and `<meta name="description">`.
* The choice is saved in `localStorage` under `lang`. On the first visit the
  browser language is used if it is `kk`, `ru` or `en`, otherwise English.
* Switching only re-renders the current page, so the visitor stays where they are.

## Dark mode and cache busting

The sun/moon button switches themes; the choice is saved in `localStorage.theme`
(otherwise the system setting is used). All CSS/JS links carry `?v=3`; raise the
number on every page after changing CSS or JS so browsers fetch the new files.

## Privacy

No cookies, analytics, trackers or external requests (the font is self-hosted).
The only things stored are the language and theme choices, in the visitor's own browser.
The contact form does not send anything: it opens the visitor's email app.
No phone number, address, ID numbers or grades are published.

## What still needs your input (TODO)

Search the project for `TODO`:

* `projects.html` — three TODO project cards; replace each with a real project.
* `activities.html` — TODO card for any other real activities.
* `plans.html` — TODO card for concrete next steps.
* `education.html` — graduation year of School-Gymnasium No. 138 (optional, HTML comment).
* `index.html` — name of the favourite dish (optional, HTML comment in the hobby card).
* `subjects.html` — the flip cards show the group and “Completed” on the back; add
  short descriptions there if you want them (new `subj.*` keys in all three dictionaries).
* Cyrillic spelling of the name: “Аружан Нагизбекова” is used in the KZ and RU
  dictionaries (`site.name` and `meta.*`). Correct it there if it is spelled differently.
