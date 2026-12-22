/* Majlis al-Mawadda: the weekly family gathering guide (/mawadda).
   Renders content/mawadda/content.js in Arabic or English, keeps the three
   worksheets filled in on this device (localStorage, one record per week),
   works out the programme's start times and total, and prints in the A4
   layout of the approved PDFs. Nothing is sent to a server. */
(function () {
  'use strict';

  var C = window.MAWADDA_CONTENT;
  var UI = window.MAWADDA_UI;
  var SITE = 'https://knowthy.vercel.app';
  var STORE_KEY = 'mawadda.v1';
  var LANG_KEY = 'mawadda.lang';
  var SECTIONS = ['idea', 'before', 'programme', 'after'];

  var app = document.getElementById('app');
  var seg = {};
  C.segments.forEach(function (s) { seg[s.id] = s; });
  var page = {};
  C.pages.forEach(function (p) { page[p.id] = p; });

  var lang = pickLang();
  var canSave = storageWorks();
  var store = loadStore();
  var toastTimer = null;

  /* ---------- helpers ---------- */

  function saved(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  // ?lang= in a link, then the English address (/en/mawadda), then the last choice here, then the portal's language.
  function pickLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q !== 'ar' && q !== 'en') q = /^\/en(\/|$)/.test(location.pathname) ? 'en' : null;
    if (q) {
      try { localStorage.setItem(LANG_KEY, q); } catch (e) { /* storage blocked */ }
      return q;
    }
    var own = saved(LANG_KEY), portal = saved('sq_lang');
    if (own === 'ar' || own === 'en') return own;
    if (portal) return portal === 'ar' ? 'ar' : 'en';   // the guide has no Danish version
    return C.meta.defaultLanguage || 'ar';
  }
  function ownPath() { return lang === 'en' ? '/en/mawadda' : '/mawadda'; }
  // The portal opens in its own saved language; someone who came straight to the English guide has none yet.
  function portalHref() { return lang === 'en' && !saved('sq_lang') ? '/en' : '/'; }
  function t(o) { return o == null ? '' : (typeof o === 'string' ? o : o[lang]); }
  function u(k) { return UI[lang][k]; }
  function fmt(s, vars) { return s.replace(/\{(\w+)\}/g, function (_, k) { return vars[k]; }); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function digits(n) {
    var s = String(n);
    return lang === 'ar' ? s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }) : s;
  }
  function toInt(s) {
    s = String(s == null ? '' : s)
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); })
      .trim();
    return /^\d{1,3}$/.test(s) ? parseInt(s, 10) : null;
  }
  function short(id) { return t(UI.purposeShort[id] || seg[id].purpose); }
  function colName(cols, id) { for (var i = 0; i < cols.length; i++) if (cols[i].id === id) return cols[i][lang]; return ''; }
  function locale() { return lang === 'ar' ? 'ar-u-nu-arab' : 'en-GB'; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDay(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - (x.getDay() + 6) % 7);
    return x;
  }
  function dateLabel(d) { return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(d); }
  function toMin(hhmm) { var m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] : null; }
  function toHHMM(min) { min = ((min % 1440) + 1440) % 1440; return pad(Math.floor(min / 60)) + ':' + pad(min % 60); }
  function timeLabel(min) {
    min = ((min % 1440) + 1440) % 1440;
    return new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' })
      .format(new Date(2000, 0, 1, Math.floor(min / 60), min % 60));
  }

  /* ---------- saving (one record per week, keyed by the week's Monday) ---------- */

  function storageWorks() {
    try { localStorage.setItem('mawadda.test', '1'); localStorage.removeItem('mawadda.test'); return true; } catch (e) { return false; }
  }
  function loadStore() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = null; }
    if (!s || typeof s.weeks !== 'object' || !s.weeks) s = { weeks: {} };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.current || '')) s.current = isoDay(mondayOf(new Date()));
    return s;
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); canSave = true; } catch (e) { canSave = false; }
    showSaveState();
  }
  function rec() { return store.weeks[store.current]; }
  function getV(k) { var r = rec(); return r ? r.v[k] : undefined; }
  // The guide may be open in another tab: take in what was saved there before changing anything,
  // so the tabs add to each other. Each tab stays on the week it has open.
  function takeInOtherTabs() {
    if (!canSave) return;   // the answers are only in this tab's memory
    var s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { s = null; }
    if (s && s.weeks && typeof s.weeks === 'object') store.weeks = s.weeks;
  }
  function setV(k, val) {
    takeInOtherTabs();
    var r = rec();
    if (!r) r = store.weeks[store.current] = { v: {} };
    if (val === undefined) delete r.v[k]; else r.v[k] = val;
    r.updated = Date.now();
    saveStore();
  }
  function weekLabel(id) { return fmt(u('week'), { date: dateLabel(parseDay(id)) }); }

  /* ---------- icons ---------- */

  var ICONS = {
    share: '<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    print: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    down: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'
  };
  function icon(n) {
    if (n === 'check') {
      return '<svg class="ic-check" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/>' +
        '<path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n] + '</svg>';
  }

  /* ---------- building blocks ---------- */

  function sheetHead(p) {
    return '<header class="sheet-head">' + (p.id === 'idea' ? '' : '<p class="print-week" aria-hidden="true"></p>') + '<p class="kicker">' + esc(t(p.header)) + '</p>' +
      '<h2 class="display title" id="' + p.id + '-title">' + esc(t(p.title)) + '</h2>' +
      (p.lead ? '<p class="lead">' + esc(t(p.lead)) + '</p>' : '') + '</header>';
  }
  function label(text) { return '<h3 class="label">' + esc(text) + '</h3>'; }
  function pnum(n) { return '<div class="pnum" aria-hidden="true">' + digits(n) + '</div>'; }

  // A label for an input inside a table: visible as a caption on phones,
  // read by screen readers everywhere (with the row it belongs to).
  function cellLabel(id, col, rowName) {
    return '<label class="cell-label" for="' + id + '">' + esc(col) + '<span class="sr"> · ' + esc(rowName) + '</span></label>';
  }
  function cellInput(id, type, key, col, rowName, extra) {
    extra = extra || {};
    var attrs = ' id="' + id + '" data-k="' + key + '" autocomplete="off"';
    if (extra.def != null) attrs += ' data-def="' + esc(extra.def) + '"';
    if (extra.num) attrs += ' data-num="1" inputmode="numeric" maxlength="3"';
    return cellLabel(id, col, rowName) + '<input type="' + (extra.num ? 'text' : type) + '"' + attrs + '>';
  }
  function check(id, key, textHtml, extraClass) {
    return '<label class="check' + (extraClass ? ' ' + extraClass : '') + '" for="' + id + '">' +
      '<input type="checkbox" id="' + id + '" data-k="' + key + '"><span class="box" aria-hidden="true"></span>' +
      '<span class="check-text">' + textHtml + '</span></label>';
  }
  function cellCheck(id, key, col, rowName) {
    return check(id, key, '<span class="cell-text">' + esc(col) + '</span><span class="sr"> · ' + esc(rowName) + '</span>', 'in-cell');
  }
  function cellRadio(id, key, value, col, rowName) {
    return '<label class="check in-cell" for="' + id + '">' +
      '<input type="radio" id="' + id + '" name="' + key + '" value="' + value + '" data-k="' + key + '"><span class="box" aria-hidden="true"></span>' +
      '<span class="check-text"><span class="cell-text">' + esc(col) + '</span><span class="sr"> · ' + esc(rowName) + '</span></span></label>';
  }

  /* ---------- page parts ---------- */

  // Saved-file names stay in Latin letters: some browsers drop an Arabic name and save the file as "download".
  var PDFS = [
    { key: 'pdfAr', href: '/assets/files/mawadda-ar.pdf', name: 'Majlis-al-Mawadda-Arabic.pdf' },
    { key: 'pdfEn', href: '/assets/files/mawadda-en.pdf', name: 'Majlis-al-Mawadda-English.pdf' }
  ];
  function pdfLinks(cls) {
    return PDFS.map(function (p) {
      return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + p.href + '" download="' + esc(p.name) + '">' + icon('down') + esc(u(p.key)) + '</a>';
    }).join('');
  }

  function topBar() {
    return '<header class="topbar">' +
      '<a class="home" href="' + portalHref() + '" aria-label="' + esc(u('portal')) + '"><img src="/assets/img/logo.svg" alt="" width="30" height="30"><span class="t">' + esc(u('portal')) + '</span></a>' +
      '<div class="actions">' +
      '<button type="button" class="btn ghost" data-act="lang" lang="' + (lang === 'ar' ? 'en' : 'ar') + '">' + esc(u('switchTo')) + '</button>' +
      '<div class="dl-menu"><button type="button" class="btn ghost" data-act="dl" aria-label="' + esc(u('download')) + '" aria-expanded="false" aria-controls="dl-list">' +
      icon('down') + '<span class="t">' + esc(u('download')) + '</span><span class="t-short" aria-hidden="true">PDF</span></button>' +
      '<div class="dl-list" id="dl-list" hidden>' + pdfLinks('') + '<div class="dl-sep" role="separator"></div>' +
      '<button type="button" data-act="filled">' + icon('pen') + esc(u('filled')) + '</button></div></div>' +
      '<button type="button" class="btn ghost" data-act="share" aria-label="' + esc(u('share')) + '">' + icon('share') + '<span class="t">' + esc(u('share')) + '</span></button>' +
      '<button type="button" class="btn ghost" data-act="print" aria-label="' + esc(u('print')) + '">' + icon('print') + '<span class="t">' + esc(u('print')) + '</span></button>' +
      '</div></header>';
  }

  function cover() {
    var m = C.meta;
    return '<section class="cover" id="cover" aria-labelledby="cover-title"><div class="cover-frame">' +
      // The sermon series (meta.series) is left off, so the guide is not tied to one week of the year.
      '<div class="cover-series" aria-hidden="true"></div>' +
      '<div class="cover-photo"><span class="blk blk-taupe" aria-hidden="true"></span><span class="blk blk-khaki" aria-hidden="true"></span>' +
      '<picture><source srcset="/assets/img/mawadda/cover.webp" type="image/webp">' +
      '<img src="/assets/img/mawadda/cover.jpg" width="1024" height="1536" alt="' + esc(u('coverAlt')) + '" fetchpriority="high"></picture></div>' +
      '<div class="cover-text"><h1 id="cover-title" class="display">' +
      t(m.title).split(' ').map(function (w) { return '<span class="nw">' + esc(w) + '</span>'; }).join(' ') + '</h1>' +
      '<p class="cover-sub">' + esc(t(m.subtitle)) + '</p><span class="cover-bar" aria-hidden="true"></span>' +
      '<p class="cover-tag">' + esc(t(m.tagline)) + '</p><p class="cover-desc">' + esc(t(m.description)) + '</p></div>' +
      '</div></section>';
  }

  function tabs() {
    return '<nav class="tabs" aria-label="' + esc(u('tabsLabel')) + '"><div class="tabs-in">' +
      SECTIONS.map(function (id) { return '<a class="tab" href="#' + id + '">' + esc(u('tabs')[id]) + '</a>'; }).join('') +
      '</div></nav>';
  }

  function weekBar(compact) {
    var head = compact
      ? '<p class="week-done">' + esc(u('finished')) + '</p>'
      : '<p class="week-name">' + icon('cal') + '<strong data-week-label>' + esc(weekLabel(store.current)) + '</strong></p>' +
        '<p class="save-state" data-save-state></p>';
    return '<div class="weekbar' + (compact ? ' compact' : '') + '">' + head +
      '<div class="weekbar-actions">' +
      '<button type="button" class="btn" data-act="new-week">' + icon('plus') + esc(u('newWeek')) + '</button>' +
      '<button type="button" class="btn ghost" data-act="weeks">' + icon('list') + esc(u('previousWeeks')) + '</button>' +
      '</div></div>';
  }

  function ideaSheet() {
    var p = page.idea;
    var hl = esc(t(p.nature.highlight));
    var nature = esc(t(p.nature)).replace(hl, '<strong>' + hl + '</strong>');
    var comps = p.components.map(function (c) {
      return '<article class="comp"><h4 class="comp-title" style="--c:var(--' + c.color + ')">' + esc(t(c.title)) + '</h4><ul class="comp-list">' +
        c.items.map(function (id) {
          var s = seg[id];
          return '<li><span class="dot" style="--c:var(--' + s.color + ')"></span><span>' +
            '<span class="seg-name">' + esc(t(s.name)) + '</span><span class="seg-purpose">' + esc(t(s.purpose)) + '</span></span></li>';
        }).join('') + '</ul></article>';
    }).join('');
    var facts = '<div class="facts">' +
      '<div class="fact fact-dur"><p class="fact-label">' + esc(t(p.duration.label)) + '</p><p>' + esc(t(p.duration.value)) + '</p></div>' +
      '<div class="fact fact-atm"><p class="fact-label">' + esc(t(p.atmosphere.label)) + '</p><p>' + esc(t(p.atmosphere.value)) + '</p></div></div>';
    var keys = '<ol class="keys">' + p.keysToSuccess.items.map(function (k, i) {
      return '<li style="--c:var(--' + k.color + ')"><span class="key-n">' + digits(i + 1) + '</span><span class="key-t">' + esc(k[lang]) + '</span></li>';
    }).join('') + '</ol>';
    return '<section class="sheet" id="idea" aria-labelledby="idea-title">' + sheetHead(p) +
      '<div class="nature">' + nature + '</div>' + label(u('components')) + '<div class="comps">' + comps + '</div>' + facts +
      label(t(p.keysToSuccess.label)) + keys + pnum(2) + '</section>';
  }

  function beforeSheet() {
    var p = page.before, cols = p.rolesTable.columns;
    var fields = '<div class="fields">' + p.fields.map(function (f) {
      var id = 'b-' + f.id;
      return '<div class="field' + (f.wide ? ' wide' : '') + '"><label for="' + id + '">' + esc(t(f.label)) + '</label>' +
        '<input id="' + id + '" type="' + f.type + '" data-k="before.' + f.id + '" autocomplete="off"></div>';
    }).join('') + '</div>';
    var head = '<thead><tr>' + cols.map(function (c) { return '<th scope="col" class="c-' + c.id + '">' + esc(c[lang]) + '</th>'; }).join('') + '</tr></thead>';
    var rows = p.rolesTable.rows.map(function (id) {
      var s = seg[id], name = t(s.name), k = 'roles.' + id + '.';
      return '<tr><th scope="row" class="c-segment"><span class="seg-name">' + esc(name) + '</span></th>' +
        '<td class="c-purpose">' + esc(short(id)) + '</td>' +
        '<td class="c-owner">' + cellInput('r-' + id + '-owner', 'text', k + 'owner', colName(cols, 'owner'), name, { def: s.defaultOwner ? t(s.defaultOwner) : null }) + '</td>' +
        '<td class="c-content">' + cellInput('r-' + id + '-content', 'text', k + 'content', colName(cols, 'content'), name) + '</td>' +
        '<td class="c-ready">' + cellCheck('r-' + id + '-ready', k + 'ready', colName(cols, 'ready'), name) + '</td></tr>';
    }).join('');
    var list = p.checklist.items;
    var checklist = '<ul class="checklist" style="--rows:' + Math.ceil(list.length / 2) + '">' + list.map(function (it) {
      return '<li>' + check('prep-' + it.id, 'prep.' + it.id, esc(it[lang])) + '</li>';
    }).join('') + '</ul>';
    return '<section class="sheet" id="before" aria-labelledby="before-title">' + sheetHead(p) + weekBar(false) + fields +
      label(t(p.rolesTable.label)) + '<table class="tbl tbl-roles">' + head + '<tbody>' + rows + '</tbody></table>' +
      label(t(p.checklist.label)) + checklist + pnum(3) + '</section>';
  }

  function programmeSheet() {
    var p = page.programme, cols = p.columns;
    var bar = '<div class="sessionbar"><div class="field"><label for="p-session-start">' + esc(u('sessionStart')) + '</label>' +
      '<input id="p-session-start" type="time" data-k="before.time"></div>' +
      '<p class="session-sum"><span data-total-text></span><span data-end-text></span></p>' +
      '<p class="hint">' + esc(u('startHint')) + '</p></div>';
    var head = '<thead><tr>' + cols.map(function (c) { return '<th scope="col" class="c-' + c.id + '">' + esc(c[lang]) + '</th>'; }).join('') + '</tr></thead>';
    var rows = p.rows.map(function (r) {
      var s = seg[r.segment], name = t(s.name), k = 'prog.' + r.order + '.';
      return '<tr><td class="c-order">' + digits(r.order) + '</td>' +
        '<th scope="row" class="c-segment"><span class="seg-name">' + esc(name) + '</span></th>' +
        '<td class="c-purpose">' + esc(r.purposeOverride ? t(r.purposeOverride) : short(r.segment)) + '</td>' +
        '<td class="c-presenter"><span class="cell-text">' + esc(colName(cols, 'presenter')) + ': </span>' + esc(t(r.presenter)) + '</td>' +
        '<td class="c-minutes">' + cellInput('p-' + r.order + '-min', 'text', k + 'min', colName(cols, 'minutes'), name, { def: r.minutes, num: true }) + '</td>' +
        '<td class="c-start">' + cellInput('p-' + r.order + '-start', 'time', k + 'start', colName(cols, 'start'), name) + '</td></tr>';
    }).join('');
    var foot = '<tfoot><tr><td></td><th scope="row" colspan="3">' + esc(u('total')) + '</th><td class="c-minutes"><output data-total></output></td><td></td></tr></tfoot>';
    var rem = '<div class="reminder"><h3 class="reminder-title">' + esc(t(p.reminder.title)) + '</h3><ul>' +
      p.reminder.items.map(function (it) { return '<li>' + icon('check') + '<span>' + esc(it[lang]) + '</span></li>'; }).join('') + '</ul></div>';
    return '<section class="sheet" id="programme" aria-labelledby="programme-title">' + sheetHead(p) + bar +
      '<table class="tbl tbl-prog">' + head + '<tbody>' + rows + '</tbody>' + foot + '</table>' + rem + pnum(4) + '</section>';
  }

  function fuCount() { var n = getV('fu.n'); return Math.max(page.after.followUp.minRows, n || 0); }
  function fuRows() {
    var f = page.after.followUp, n = fuCount(), html = '';
    for (var i = 0; i < n; i++) {
      var rowName = fmt(u('row'), { n: digits(i + 1) });
      html += '<tr>' + f.columns.map(function (c) {
        return '<td class="c-' + c.id + '">' + cellInput('fu-' + i + '-' + c.id, c.input, 'fu.' + i + '.' + c.id, c[lang], rowName) + '</td>';
      }).join('') + '<td class="c-x">' + (n > f.minRows
        ? '<button type="button" class="icon-btn" data-act="del-row" data-i="' + i + '" aria-label="' + esc(u('removeRow') + ' · ' + rowName) + '">' + icon('x') + '</button>'
        : '') + '</td></tr>';
    }
    return html;
  }

  function afterSheet() {
    var p = page.after, ev = p.evaluation, fu = p.followUp;
    var evHead = '<thead><tr><th scope="col" class="c-item">' + esc(u('keyToSuccess')) + '</th>' +
      ev.scale.map(function (s) { return '<th scope="col" class="c-scale">' + esc(s[lang]) + '</th>'; }).join('') +
      '<th scope="col" class="c-note">' + esc(u('note')) + '</th></tr></thead>';
    var evRows = ev.items.map(function (it) {
      var k = 'eval.' + it.id;
      return '<tr><th scope="row" class="c-item">' + esc(it[lang]) + '</th>' +
        ev.scale.map(function (s) { return '<td class="c-scale">' + cellRadio('e-' + it.id + '-' + s.id, k, s.id, s[lang], it[lang]) + '</td>'; }).join('') +
        '<td class="c-note">' + cellInput('e-' + it.id + '-note', 'text', k + '.note', u('note'), it[lang]) + '</td></tr>';
    }).join('');
    var refl = '<div class="fields one">' + p.reflection.fields.map(function (f) {
      return '<div class="field wide"><label for="a-' + f.id + '">' + esc(f[lang]) + '</label>' +
        '<textarea id="a-' + f.id + '" rows="1" data-k="refl.' + f.id + '"></textarea></div>';
    }).join('') + '</div>';
    var fuHead = '<thead><tr>' + fu.columns.map(function (c) { return '<th scope="col" class="c-' + c.id + '">' + esc(c[lang]) + '</th>'; }).join('') +
      '<th class="c-x"><span class="sr">' + esc(u('removeRow')) + '</span></th></tr></thead>';
    var closing = p.closingChecklist;
    var closeList = '<ul class="checklist closing" style="--rows:' + Math.ceil(closing.length / 2) + '">' + closing.map(function (it) {
      return '<li>' + check('close-' + it.id, 'close.' + it.id, esc(it[lang])) + '</li>';
    }).join('') + '</ul>';
    return '<section class="sheet" id="after" aria-labelledby="after-title">' + sheetHead(p) +
      label(t(ev.label)) + '<table class="tbl tbl-eval">' + evHead + '<tbody>' + evRows + '</tbody></table>' +
      label(t(p.reflection.label)) + refl +
      label(t(fu.label)) + '<table class="tbl tbl-fu">' + fuHead + '<tbody data-fu>' + fuRows() + '</tbody></table>' +
      '<button type="button" class="btn ghost add-row" data-act="add-row">' + icon('plus') + esc(u('addRow')) + '</button>' +
      closeList + weekBar(true) + pnum(5) + '</section>';
  }

  function footer() {
    return '<footer class="foot"><h2 class="foot-title">' + esc(u('printable')) + '</h2><div class="dl">' + pdfLinks('btn') +
      '<button type="button" class="btn" data-act="filled">' + icon('pen') + esc(u('filled')) + '</button></div>' +
      '<p class="privacy">' + esc(u('savedHere')) + '</p><p class="foot-links"><a href="' + portalHref() + '"><img src="/assets/img/logo.svg" alt="" width="26" height="26">' + esc(u('portal')) + '</a></p></footer>';
  }

  function filledDialog() {
    return '<dialog class="weeks filled" id="filled" aria-labelledby="filled-title"><form method="dialog" class="weeks-in">' +
      '<h2 id="filled-title">' + esc(u('filledTitle')) + '</h2><div class="filled-text" data-filled></div>' +
      '<div class="weeks-foot"><button class="btn ghost" value="close">' + esc(u('close')) + '</button>' +
      '<button type="button" class="btn" data-act="filled-go">' + icon('print') + esc(u('continueBtn')) + '</button></div></form></dialog>';
  }

  function weeksDialog() {
    return '<dialog class="weeks" id="weeks" aria-labelledby="weeks-title"><form method="dialog" class="weeks-in">' +
      '<h2 id="weeks-title">' + esc(u('previousWeeks')) + '</h2><ul class="weeks-list" data-weeks></ul>' +
      '<div class="weeks-foot"><button class="btn ghost" value="close">' + esc(u('close')) + '</button></div></form></dialog>';
  }

  /* ---------- render and fill ---------- */

  function render() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = C.meta.direction[lang];
    document.title = u('pageTitle');
    app.innerHTML = topBar() + cover() + tabs() +
      '<main id="main">' + ideaSheet() + beforeSheet() + programmeSheet() + afterSheet() + '</main>' +
      footer() + weeksDialog() + filledDialog();
    app.querySelectorAll('[data-k]').forEach(fillOne);
    updateProgramme(null);
    app.querySelectorAll('textarea').forEach(autosize);
    showSaveState();
    onScroll();
  }

  function fillOne(el) {
    var v = getV(el.dataset.k);
    if (el.type === 'checkbox') { el.checked = !!v; return; }
    if (el.type === 'radio') { el.checked = v === el.value; return; }
    if (el.dataset.num) el.value = digits(v != null ? v : el.dataset.def);
    else if (v == null && el.dataset.def != null) el.value = el.dataset.def;
    else el.value = v == null ? '' : v;
    markEmpty(el);
  }
  function markEmpty(el) { if (el.type === 'time' || el.type === 'date') el.classList.toggle('is-empty', !el.value); }
  function autosize(el) { el.style.height = 'auto'; el.style.height = (el.scrollHeight + 2) + 'px'; }

  // Start of each row = the actual start typed for it, or the end of the row above.
  // The first row starts at the session start ("Time" on Worksheet One).
  function updateProgramme(active) {
    var clock = toMin(getV('before.time')), total = 0;
    page.programme.rows.forEach(function (r) {
      var mins = getV('prog.' + r.order + '.min');
      if (mins == null) mins = r.minutes;
      var typed = getV('prog.' + r.order + '.start');
      var auto = clock == null ? '' : toHHMM(clock);
      var el = document.getElementById('p-' + r.order + '-start');
      el.dataset.auto = auto;
      if (el !== active) el.value = typed || auto;
      el.classList.toggle('is-auto', !typed && !!auto);
      markEmpty(el);
      var start = typed ? toMin(typed) : clock;
      clock = start == null ? null : start + mins;
      total += mins;
    });
    var tot = app.querySelector('[data-total]');
    if (tot) tot.textContent = digits(total);
    var tt = app.querySelector('[data-total-text]');
    if (tt) tt.textContent = u('total') + ': ' + fmt(u('minutes'), { n: digits(total) });
    var et = app.querySelector('[data-end-text]');
    if (et) et.textContent = clock == null ? '' : fmt(u('endsAt'), { time: timeLabel(clock) });
  }

  function showSaveState() {
    var el = app.querySelector('[data-save-state]');
    if (!el) return;
    el.textContent = canSave ? u('savedHere') : u('notSaved');
    el.classList.toggle('warn', !canSave);
  }

  /* ---------- editing ---------- */

  function onEdit(e) {
    var el = e.target, k = el.dataset && el.dataset.k;
    if (!k) return;
    var val;
    if (el.type === 'checkbox') val = el.checked || undefined;
    else if (el.type === 'radio') { if (!el.checked) return; val = el.value; }
    else if (el.dataset.num) {
      var n = toInt(el.value);
      if (n == null && el.value.trim() !== '') return;          // ignore stray characters
      val = (n == null || n === +el.dataset.def) ? undefined : n;
    } else if (el.dataset.auto != null) {                       // programme start time
      val = el.value && el.value !== el.dataset.auto ? el.value : undefined;
    } else if (el.dataset.def != null) {
      val = el.value === el.dataset.def ? undefined : el.value;  // keep the default translatable
    } else {
      val = el.value === '' ? undefined : el.value;
    }
    setV(k, val);
    app.querySelectorAll('[data-k="' + k + '"]').forEach(function (o) { if (o !== el && o.type !== 'radio') fillOne(o); });
    if (el.tagName === 'TEXTAREA') autosize(el);
    markEmpty(el);
    if (k === 'before.time' || k.indexOf('prog.') === 0) updateProgramme(e.type === 'input' ? el : null);
    if (e.type === 'change' && el.dataset.num) fillOne(el);     // show the saved value in this language's digits
  }

  // Clicking a chosen Yes / Partly / No again clears it.
  function radioFrom(target) {
    if (target.matches && target.matches('input[type=radio]')) return target;
    var l = target.closest && target.closest('label');
    return l && l.control && l.control.type === 'radio' ? l.control : null;
  }

  function newWeek() {
    if (!window.confirm(u('newWeekConfirm'))) return;
    takeInOtherTabs();
    var ids = Object.keys(store.weeks).concat(store.current).sort();
    var next = parseDay(ids[ids.length - 1]);
    next.setDate(next.getDate() + 7);
    var thisWeek = mondayOf(new Date());
    store.current = isoDay(next > thisWeek ? next : thisWeek);
    saveStore();
    render();
    goTo('before');
    toast(u('newWeekDone'));
  }

  function openWeeks() {
    takeInOtherTabs();
    renderWeeks();
    var d = document.getElementById('weeks');
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function renderWeeks() {
    var ids = Object.keys(store.weeks);
    if (ids.indexOf(store.current) < 0) ids.push(store.current);
    ids.sort().reverse();
    var list = app.querySelector('[data-weeks]');
    list.innerHTML = ids.map(function (id) {
      var r = store.weeks[id], cur = id === store.current, theme = r && r.v['before.theme'];
      return '<li' + (cur ? ' class="current"' : '') + '><div class="w-info"><strong>' + esc(weekLabel(id)) + '</strong>' +
        (theme ? '<span class="w-theme">' + esc(theme) + '</span>' : '') +
        (r && r.updated ? '<span class="w-meta">' + esc(fmt(u('editedOn'), { date: dateLabel(new Date(r.updated)) })) + '</span>' : '') +
        '</div><div class="w-actions">' + (cur
          ? '<span class="pill">' + esc(u('openNow')) + '</span>'
          : '<button type="button" class="btn small" data-act="open-week" data-id="' + id + '">' + esc(u('open')) + '</button>' +
            '<button type="button" class="btn small ghost danger" data-act="del-week" data-id="' + id + '">' + esc(u('remove')) + '</button>') +
        '</div></li>';
    }).join('') + (Object.keys(store.weeks).length ? '' : '<li class="empty">' + esc(u('weeksEmpty')) + '</li>');
  }
  function closeWeeks() {
    var d = document.getElementById('weeks');
    if (d.close) d.close(); else d.removeAttribute('open');
  }

  // Scrolls to a section without putting #id in the address.
  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: 'start' });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  /* ---------- filled copy: the print layout (one A4 page per part) with this week's answers,
     saved as PDF by the browser. Answers never leave the device. ---------- */
  function hasEntries() {
    var r = rec();
    return !!r && Object.keys(r.v).some(function (k) { var v = r.v[k]; return k !== 'fu.n' && v != null && v !== '' && v !== false; });
  }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  // A one-line field cannot wrap, so a long answer would be cut off on paper.
  // For printing, each typed answer is shown as plain text that wraps, in the field's place.
  function clearPrintText() {
    app.querySelectorAll('.print-val').forEach(function (el) { el.remove(); });
    app.querySelectorAll('.has-print-val').forEach(function (el) { el.classList.remove('has-print-val'); });
  }
  function preparePrint() {
    app.querySelectorAll('textarea').forEach(autosize);
    clearPrintText();
    app.querySelectorAll('input[type="text"][data-k]').forEach(function (el) {
      if (!el.value) return;
      var s = document.createElement('span');
      s.className = 'print-val';
      s.textContent = el.value;
      el.classList.add('has-print-val');
      el.parentNode.insertBefore(s, el.nextSibling);
    });
    var filled = hasEntries();
    document.documentElement.classList.toggle('has-entries', filled);
    app.querySelectorAll('.print-week').forEach(function (el) { el.textContent = weekLabel(store.current); });
    // Browsers suggest the document title as the PDF's file name.
    document.title = filled ? t(C.meta.title) + ' - ' + weekLabel(store.current) : u('pageTitle');
  }
  function openFilled() {
    var d = document.getElementById('filled');
    // Each «quoted» menu name keeps its own direction, so Arabic and English names do not get mixed up.
    function p(s) { return '<p>' + esc(s).replace(/«([^»]+)»/g, '<bdi>«$1»</bdi>') + '</p>'; }
    d.querySelector('[data-filled]').innerHTML =
      p(hasEntries() ? fmt(u('filledWeek'), { date: dateLabel(parseDay(store.current)) }) : u('filledEmpty')) +
      p(u(isIOS() ? 'filledIos' : 'filledHow'));   // iPhone and iPad have no "Save as PDF" printer
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function printFilled() {
    var d = document.getElementById('filled');
    if (d.close) d.close(); else d.removeAttribute('open');
    setTimeout(function () { preparePrint(); window.print(); }, 60);
  }

  function setMenu(open) {
    var b = app.querySelector('[data-act="dl"]'), list = document.getElementById('dl-list');
    if (!b || !list) return;
    list.hidden = !open;
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function menuOpen() { var list = document.getElementById('dl-list'); return !!list && !list.hidden; }

  function switchLang() {
    var anchor = currentSection(), ratio = 0, el = anchor && document.getElementById(anchor);
    if (el) {
      var r = el.getBoundingClientRect();
      ratio = Math.min(1, Math.max(0, -r.top / r.height));
    }
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage blocked */ }
    plainAddress();
    render();
    if (el) {
      var n = document.getElementById(anchor), nr = n.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + nr.top + ratio * nr.height);
    }
  }

  // Keeps the address plain (/mawadda or /en/mawadda): ?lang has been read and saved, and #section has been scrolled to.
  function plainAddress() {
    var params = new URLSearchParams(location.search);
    params.delete('lang');
    var rest = params.toString(), canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.href = SITE + ownPath();   // some browsers share this one
    try { history.replaceState(null, '', ownPath() + (rest ? '?' + rest : '')); } catch (e) { /* not allowed */ }
  }

  function share() {
    var url = SITE + ownPath();
    if (navigator.share) {
      navigator.share({ title: t(C.meta.title) + ' | ' + t(C.meta.subtitle), text: t(C.meta.tagline), url: url }).catch(function () { /* cancelled */ });
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { toast(u('linkCopied')); }, function () { toast(u('copyFailed') + ' ' + url, 8000); });
    } else {
      toast(u('copyFailed') + ' ' + url, 8000);
    }
  }

  function toast(msg, ms) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2600);
  }

  /* ---------- tabs follow the scroll ---------- */

  function currentSection() {
    var bar = app.querySelector('.tabs'), line = (bar ? bar.offsetHeight : 0) + 60, cur = null;
    SECTIONS.forEach(function (id) {
      var s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top <= line) cur = id;
    });
    return cur;
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var cur = currentSection();
      app.querySelectorAll('.tab').forEach(function (a) {
        var on = a.getAttribute('href') === '#' + cur;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }

  /* ---------- events (bound once; the page re-renders inside #app) ---------- */

  app.addEventListener('input', onEdit);
  app.addEventListener('change', onEdit);
  app.addEventListener('pointerdown', function (e) {
    var r = radioFrom(e.target);
    if (r) r.dataset.was = r.checked ? '1' : '';
  });
  app.addEventListener('click', function (e) {
    var r = e.target.matches && e.target.matches('input[type=radio][data-k]') ? e.target : null;
    if (r) {
      if (r.dataset.was === '1') { r.checked = false; setV(r.dataset.k, undefined); }
      r.dataset.was = '';
      return;
    }
    var tab = e.target.closest('.tab');
    if (tab && !(e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); goTo(tab.getAttribute('href').slice(1)); return; }
    if (e.target.closest('.dl-list a')) { setMenu(false); return; }   // the download itself goes ahead
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.dataset.act;
    if (act === 'dl') setMenu(!menuOpen());
    else if (act === 'filled') { setMenu(false); openFilled(); }
    else if (act === 'filled-go') printFilled();
    else if (act === 'lang') switchLang();
    else if (act === 'share') share();
    else if (act === 'print') { preparePrint(); window.print(); }
    else if (act === 'new-week') newWeek();
    else if (act === 'weeks') openWeeks();
    else if (act === 'open-week') { takeInOtherTabs(); store.current = b.dataset.id; saveStore(); closeWeeks(); render(); goTo('before'); }
    else if (act === 'del-week') {
      if (window.confirm(u('removeConfirm'))) { takeInOtherTabs(); delete store.weeks[b.dataset.id]; saveStore(); renderWeeks(); }
    } else if (act === 'add-row') {
      setV('fu.n', fuCount() + 1);
      app.querySelector('[data-fu]').innerHTML = fuRows();
      app.querySelectorAll('[data-fu] [data-k]').forEach(fillOne);
      var inputs = app.querySelectorAll('[data-fu] tr:last-child input');
      if (inputs[0]) inputs[0].focus();
    } else if (act === 'del-row') {
      var i = +b.dataset.i, n = fuCount(), cols = page.after.followUp.columns;
      for (var j = i; j < n - 1; j++) {
        cols.forEach(function (c) { setV('fu.' + j + '.' + c.id, getV('fu.' + (j + 1) + '.' + c.id)); });
      }
      cols.forEach(function (c) { setV('fu.' + (n - 1) + '.' + c.id, undefined); });
      setV('fu.n', n - 1 > page.after.followUp.minRows ? n - 1 : undefined);
      app.querySelector('[data-fu]').innerHTML = fuRows();
      app.querySelectorAll('[data-fu] [data-k]').forEach(fillOne);
    }
  });
  document.addEventListener('click', function (e) { if (menuOpen() && !e.target.closest('.dl-menu')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); app.querySelector('[data-act="dl"]').focus(); }
  });
  // Answers typed in another tab appear here too, except in the field being edited.
  window.addEventListener('storage', function (e) {
    if (e.key !== STORE_KEY) return;
    takeInOtherTabs();
    var active = document.activeElement, body = app.querySelector('[data-fu]');
    if (body.rows.length !== fuCount()) {
      var id = body.contains(active) ? active.id : null;
      body.innerHTML = fuRows();
      if (id && document.getElementById(id)) { active = document.getElementById(id); fillOne(active); active.focus({ preventScroll: true }); }
    }
    app.querySelectorAll('[data-k]').forEach(function (el) { if (el !== active) fillOne(el); });
    updateProgramme(active);
    app.querySelectorAll('textarea').forEach(autosize);
    if (document.getElementById('weeks').open) renderWeeks();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', function () { document.title = u('pageTitle'); clearPrintText(); });

  render();
  if (location.hash && document.getElementById(location.hash.slice(1))) goTo(location.hash.slice(1));
  plainAddress();
})();
