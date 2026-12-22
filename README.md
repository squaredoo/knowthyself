# Know Thyself · بوابة التقييم الذاتي · Self-Assessment Portal · Selvevalueringsportalen

A static website (plain HTML, CSS and JavaScript, no build step) with nine self-assessments and an interactive Islamic will, in **Arabic, English and Danish**. Live at https://knowthy.vercel.app (Vercel). Every push to `main` deploys.

## Where things are

```
index.html, husband.html, … waseya.html, 404.html   Thin Arabic page shells (title, meta tags, scripts)
en/…, da/…                 The same shells in English and Danish (made by tools/language-pages.js, don't edit)
tools/language-pages.js    Makes en/…, da/… and sitemap.xml from the Arabic shells
assets/css/site.css        The one shared design (dark green/gold + light theme)
assets/js/core.js          Language switcher, theme, top bar, toasts, quote rendering, analytics
assets/js/quiz.js          The quiz engine used by all nine assessments
assets/js/home.js          Homepage
assets/js/waseya.js        The interactive will
assets/img/og-image.png    Social-media preview image (1200×630)
assets/fonts/              The two Arabic fonts (Noto Naskh Arabic, Amiri Quran) and their licences
content/ui.js              Shared interface text (buttons, results, tools) in ar / en / da
content/<quiz>/quiz.js     Structure of a quiz: areas, aspects, accent colour, YouTube id
content/<quiz>/ar.js       All Arabic text of that quiz
content/<quiz>/en.js       All English text
content/<quiz>/da.js       All Danish text
content/home/…, content/waseya/…   Homepage and will text
vercel.json                Clean URLs, redirects from old addresses, security headers
```

## Majlis al-Mawadda (/mawadda)

A separate bilingual (Arabic / English) guide to the weekly family gathering, with its own look taken from the approved print PDFs. It does not use `site.css` or `core.js`.

```
mawadda.html               Page shell (meta tags, scripts)
content/mawadda/content.js All guide text, page data and colours (the delivered content.json, unchanged)
content/mawadda/ui.js      Buttons, tabs and messages in ar / en, and the short purposes used in the tables
assets/js/mawadda.js       Renders the guide, saves the worksheets per week, works out the programme times
assets/css/mawadda.css     Screen, phone and A4 print styles
assets/img/mawadda/        Cover photo and the social-media preview (og.jpg)
assets/files/mawadda-*.pdf The printable guide in Arabic and English
```

Worksheet answers are kept in local storage on the device (`mawadda.v1`), one record per week; two open tabs add to each other. The English version is at `/en/mawadda` (`?lang=en` also works). Without a choice made in the guide itself, it follows the portal's language.

On the homepage it is the wide tile at the end (`cards.mawadda` in `content/home/<lang>.js`). It opens the guide in the homepage language (Danish gets English). The PDF downloads are inside the guide: in the **Download PDF** menu in its top bar, and at the bottom of the page. Add more items to that menu in `PDFS` / `topBar()` in `assets/js/mawadda.js`.

The same menu offers a **filled copy with your answers**: the guide's print layout (one A4 page per part, like the approved PDFs) with this week's answers, which the visitor saves with the browser's *Save as PDF*. It is made on the device, so answers are never sent anywhere. For printing, typed answers are shown as wrapping text so long ones are not cut off, each worksheet page carries the week, and the suggested file name is the guide's title plus the week (`preparePrint()` in `assets/js/mawadda.js`).

## Addresses and languages

Each language has its own address, so Google and link previews show the right one: `/husband` (Arabic), `/en/husband`, `/da/husband`. Someone who chose a language earlier is moved to it when they open a plain address. `?lang=da` in a link still works.

After changing a page shell, or a page's title or description (`meta` in its language files), run this and commit the result:

```
node tools/language-pages.js
```

It only needs Node, nothing to install. Other text changes don't need it.

## Editing text

Open the language file and change the text. For example, question 3 of the husband quiz is `questions[2]` in `content/husband/ar.js`, `en.js` and `da.js`. Keep the three files in the same order.

Quran verses and hadith are written as quote objects:

```js
{ ar: 'النص العربي', meaning: 'Translated meaning', src: 'Source' }
```

In Arabic only the Arabic text is shown; in English and Danish the Arabic original is kept and the meaning is shown under it. Add `noAr: true` for quotes that should only show the translation (e.g. the sheikh's own words).

## Scoring (same for every quiz)

Answers 1–5 count as 0, 25, 50, 75, 100 %. Area, aspect and overall scores are averages. Levels: ≥ 80 excellent, ≥ 60 good (the goal), ≥ 40 needs work, below 40 needs serious attention.

## Amounts in the will

Amounts can be typed the Danish way (`90.000,50`), the English way (`90,000.50`) or in Arabic digits, and the box shows how the amount was read when you leave it. A single dot before three digits (`90.000`) means ninety thousand only in Danish; in Arabic and English it is ninety, because dinars have three decimals (`parseAmount()` in `assets/js/waseya.js`).

## Privacy

Answers never leave the browser.

- While a quiz or the will is open, answers are kept in the tab's session storage, so a reload or accidental back doesn't lose them; they disappear when the tab is closed.
- "Save progress" (tools menu) stores answers in local storage on that device until deleted; the will draft is downloaded as a file. Opening a draft replaces everything in the form, and asks first if there is unsaved work.
- Fonts are served from this site, not from Google Fonts. The only outside request before consent is the YouTube preview picture on a quiz's first page.
- Google Analytics (page views only) loads only after the visitor allows statistics cookies in the banner. "Statistics settings" at the bottom of the homepage changes that choice; refusing stops it at once and removes its cookies.

## Adding a language

1. Add it to `SQ.LANGS` in `assets/js/core.js`.
2. Add a block for it in `content/ui.js`.
3. Add `<lang>.js` next to each `ar.js` and include it in the page shells.
4. Add it to `LOCALE`, `langsOf()` and the list of loaded languages in `tools/language-pages.js`, and run it.
