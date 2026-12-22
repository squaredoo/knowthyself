/* Makes the English and Danish page shells (en/…, da/…) and sitemap.xml.

     node tools/language-pages.js

   Run it after changing a page shell (husband.html, …), a page title or description
   (`meta` in content/<page>/<lang>.js), or after adding a page or a language.
   The Arabic shells in the main folder are the originals: each copy differs only in its
   language, title, description and address. The files are committed; Vercel builds nothing. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://knowthy.vercel.app';
const LOCALE = { ar: 'ar_AR', en: 'en_GB', da: 'da_DK' };
const PAGES = ['index', 'husband', 'father', 'wife', 'mother', 'taghaaful', 'major', 'goals', 'marital', 'afterlife', 'waseya', 'mawadda'];
const langsOf = (page) => page === 'mawadda' ? ['ar', 'en'] : ['ar', 'en', 'da'];   // the guide has no Danish version

const file = (f) => path.join(ROOT, f);
const read = (f) => fs.readFileSync(file(f), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const address = (page, lang) => SITE + ((lang === 'ar' ? '' : '/' + lang) + (page === 'index' ? '' : '/' + page) || '/');

/* ---------- the texts, from the content files the site itself uses ---------- */
const texts = {};
const box = { window: {}, SQ: { register: (key, lang, data) => { (texts[key] = texts[key] || {})[lang] = data; } } };
vm.createContext(box);
const load = (f) => vm.runInContext(read(f), box, { filename: f });
load('content/ui.js');
load('content/mawadda/content.js');
load('content/mawadda/ui.js');
PAGES.filter((p) => p !== 'mawadda').forEach((p) => ['en', 'da'].forEach((l) => load('content/' + (p === 'index' ? 'home' : p) + '/' + l + '.js')));

function meta(page, lang) {
  if (page !== 'mawadda') {
    const m = texts[page === 'index' ? 'home' : page][lang].meta;
    return { title: m.title, desc: m.desc, social: m.desc };
  }
  const m = box.window.MAWADDA_CONTENT.meta, u = box.window.MAWADDA_UI[lang];
  return { title: u.pageTitle, desc: u.pageDesc, social: m.tagline[lang] + '. ' + m.description[lang] + '.' };
}

/* ---------- shells ---------- */
/** Replaces exactly one match, so a changed shell is noticed instead of half translated. */
function swap(html, page, re, to) {
  if ((html.match(new RegExp(re.source, re.flags + 'g')) || []).length !== 1) throw new Error(page + '.html: expected one ' + re);
  return html.replace(re, () => to);
}
/** Tells search engines about the other languages. core.js reads these links too. */
function withAlternates(html, page) {
  const links = langsOf(page).map((l) => [l, l]).concat([['x-default', 'ar']])
    .map(([code, l]) => '  <link rel="alternate" hreflang="' + code + '" href="' + address(page, l) + '">\n').join('');
  html = html.replace(/ *<link rel="alternate" hreflang=.*\n/g, '');
  const canonical = '  <link rel="canonical" href="' + address(page, 'ar') + '">\n';
  if (html.split(canonical).length !== 2) throw new Error(page + '.html: canonical link not found');
  return html.replace(canonical, () => canonical + links);
}
function translate(html, page, lang) {
  const m = meta(page, lang), url = address(page, lang);
  if (!m.title || !m.desc) throw new Error(page + ' has no title or description in ' + lang);
  const tag = (attr, name, to) => { html = swap(html, page, new RegExp('<meta ' + attr + '="' + name + '" content="[^"]*">'), '<meta ' + attr + '="' + name + '" content="' + esc(to) + '">'); };
  html = swap(html, page, /<html lang="ar" dir="rtl">/, '<html lang="' + lang + '" dir="ltr">');
  html = swap(html, page, /<title>[^<]*<\/title>/, '<title>' + esc(m.title) + '</title>');
  html = swap(html, page, /<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + url + '">');
  tag('name', 'description', m.desc);
  tag('property', 'og:site_name', texts.ui[lang].siteName);
  tag('property', 'og:title', m.title);
  tag('property', 'og:description', m.social);
  tag('property', 'og:url', url);
  tag('name', 'twitter:title', m.title);
  tag('name', 'twitter:description', m.social);
  html = html.replace(/ *<meta property="og:locale(:alternate)?" content="[^"]*">\n/g, '');
  html = html.replace(/( *<meta property="og:site_name".*\n)/, (line) => line + '  <meta property="og:locale" content="' + LOCALE[lang] + '">\n' +
    langsOf(page).filter((l) => l !== lang).map((l) => '  <meta property="og:locale:alternate" content="' + LOCALE[l] + '">\n').join(''));
  html = html.replace(/ *<script type="application\/ld\+json">.*\n/, '');          // describes the whole site: only on the main homepage
  if (page === 'mawadda') html = html.replace('amiri-arabic-400-normal', 'caladea-latin-400-normal').replace('tajawal-arabic-800', 'tajawal-latin-800');
  return html;
}

/* ---------- sitemap ---------- */
const old = fs.existsSync(file('sitemap.xml')) ? read('sitemap.xml') : '';
/** The date is kept from the Arabic page's entry; change it there when a page's text changes, then run this again. */
const lastmod = (page) => (old.match(new RegExp('<loc>' + address(page, 'ar').replace(/\./g, '\\.') + '</loc><lastmod>([\\d-]+)<')) || [])[1] || new Date().toISOString().slice(0, 10);
let map = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';

let count = 0;
PAGES.forEach((page) => {
  const ar = withAlternates(read(page + '.html'), page);
  fs.writeFileSync(file(page + '.html'), ar);
  langsOf(page).forEach((lang) => {
    if (lang !== 'ar') {
      fs.mkdirSync(file(lang), { recursive: true });
      fs.writeFileSync(file(lang + '/' + page + '.html'), translate(ar, page, lang));
      count++;
    }
    map += '  <url><loc>' + address(page, lang) + '</loc><lastmod>' + lastmod(page) + '</lastmod><changefreq>monthly</changefreq><priority>' + (page === 'index' ? '1.0' : '0.8') + '</priority>\n' +
      langsOf(page).map((l) => '    <xhtml:link rel="alternate" hreflang="' + l + '" href="' + address(page, l) + '"/>\n').join('') + '  </url>\n';
  });
});
fs.writeFileSync(file('sitemap.xml'), map + '</urlset>\n');
console.log('Wrote ' + count + ' pages and sitemap.xml');
