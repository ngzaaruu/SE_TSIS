# Aruzhan Nagizbekova — personal website

A static, multi-page personal website in **Kazakh, Russian and English**, built for
TSIS #1 of the course *AI-Driven Software Engineering* (KBTU). Plain HTML5, CSS3 and
vanilla JavaScript: no frameworks, no build step, no backend, no database, no npm packages.

* **Live site:** https://nagizbekova.infinityfree.io (InfinityFree, HTTPS)
* **Release:** [v1.0](https://github.com/ngzaaruu/SE_TSIS/releases/tag/v1.0), with a zip of exactly the files deployed to the hosting
* **Built with:** Claude (claude.ai), model Claude Opus 5.5, used for implementation, redesign,
  testing, debugging and an agentic code review. Every fact on the site was checked by me;
  the AI prompts and complete responses are in the submission file 03_AI_Evidence.pdf.

## Pages

| File | Content |
|---|---|
| `index.html` | Home: photo, short intro, Baiterek illustration, about me, hobbies (reading, cooking) |
| `education.html` | KBTU (SITE, Information Systems, admitted 2024, year 3 of 4) and School-Gymnasium No. 138 (2024) |
| `subjects.html` | Completed subjects as flip cards, grouped by area |
| `activities.html` | Mentoring at the “140” preparation courses, bronze Elbasy Medal, hobbies |
| `projects.html` | GitHub profile and this website's repository |
| `plans.html` | Career goal (data analyst) and next steps |
| `contact.html` | Email, GitHub, a contact form (opens the visitor's email app) and the privacy statement |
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
├── docs/
│   ├── diagrams/        Mermaid source: language-switch sequence diagram, component diagram
│   ├── report/          wireframes and test evidence (W3C, PageSpeed, WAVE)
│   └── screenshots/     launch screenshots of the deployed site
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
   (enable “show hidden files” in the FTP client). Do **not** upload `tools/`, `docs/`,
   `README.md` or `AGENTS.md`: visitors do not need them (code review finding F4).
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
(otherwise the system setting is used). All CSS/JS links carry `?v=5`; raise the
number on every page after changing CSS or JS so browsers fetch the new files
(`.htaccess` caches CSS and JS for 7 days).

## Privacy

No cookies, analytics, trackers or external requests (the font is self-hosted).
The only things stored are the language and theme choices, in the visitor's own browser.
The contact form does not send anything: it opens the visitor's email app.
No phone number, address, ID numbers or grades are published.

## Testing

* `node tools/check-i18n.js` must print `✓ i18n OK` (identical keys in kk, ru and en).
* W3C Nu HTML Checker: no errors on all 8 pages (checked by file upload, because the
  hosting's anti-bot page blocks checking by URL).
* PageSpeed Insights (Lighthouse), home page: mobile 95 / 100 / 100 / 100, desktop
  99 / 100 / 100 / 100 (performance / accessibility / best practices / SEO).
* The full test plan, traceability matrix and results are in the report (01_Report.pdf).

## Known limitations

* InfinityFree shows a short JavaScript anti-bot page to new visitors and automated
  tools, so online checkers such as WAVE and link checkers cannot read the site.
* The free server sometimes answers "502 Bad Gateway" for a few seconds.
* The contact form cannot send mail from the server; it opens the visitor's email app.
* Study progress (year 3 of 4) is fixed in `education.html` and must be updated next September.

## Licences and content sources

| Item | Source | Licence |
|---|---|---|
| Site code and texts | Aruzhan Nagizbekova, written with AI assistance (Claude) | © 2026 Aruzhan Nagizbekova, coursework |
| Montserrat font (`fonts/`) | The Montserrat Project Authors | SIL Open Font License 1.1 (`fonts/OFL-Montserrat.txt`) |
| `img/photo.jpg`, `img/dish.jpg` | My own photos | © Aruzhan Nagizbekova |
| `img/book.jpg` | Cover of the book I am reading, from its publisher | Used only to identify the book |
| Illustrations, icons, `favicon.svg` | Inline SVG written in the site code | Part of the site code |

No other libraries, frameworks, CDNs or external requests are used.
