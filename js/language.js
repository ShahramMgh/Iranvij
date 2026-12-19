/* ============================================================
   histoviz — language.html?v=ID: one page for each language, dialect
   group and dialect of the family tree (js/lang-tree-data.js).
   Adds what Wikidata gives (js/lang-wiki-data.js: Wikipedia articles,
   ISO 639-3, Glottolog, speakers), our own description when one has been
   written (js/lang-notes.js), and the glossary dialects that belong to it
   (research/sources/glossary-tree.tsv).
   ============================================================ */
(function () {
  "use strict";
  var D = window.LANG_TREE; if (!D) return;
  var Wk = (window.LANG_WIKI || {}).w || {}, NOTES = window.LANG_NOTES || {};
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? Number(n).toLocaleString("fa-IR") : Number(n).toLocaleString("en-GB"); };
  var yr = function (n) { return fa ? Number(n).toLocaleString("fa-IR", { useGrouping: false }) : String(n); };
  var T = fa ? {
    site: "یادگار ایران", tree: "درخت زبان‌های ایران", type: { "language family": "خانوادهٔ زبانی", "language": "زبان", "dialect group": "گروه گویشی", "dialect": "گویش", "": "گونهٔ زبانی" },
    where: "جای آن در درخت", inside: "درون آن", related: "پیوندهای دیگر", names: "نام‌های دیگر", about: "دربارهٔ آن", gloss: "در واژه‌نامهٔ ما",
    read: "سرچشمه‌ها و خواندنی‌ها", con: "پیوند همسایگی با", eth: "پیوند قومی با", also: "نیز از تبار", varieties: "گونه", speakers: "گویشور",
    sp: function (n, y) { return "نزدیک به " + num(n) + " گویشور" + (y ? " (" + yr(y) + ")" : ""); }, spSrc: "به گفتهٔ ویکی‌داده",
    pending: "شرح این گونه هنوز نوشته نشده است. تا آن زمان، سرچشمه‌های زیر را ببینید.",
    lead: function (t, p, top) { return t + (p ? " از شاخهٔ <b>" + p + "</b>" : "") + (top && top !== p ? "، در خانوادهٔ " + top : "") + "."; },
    extinct: "از میان رفته", outside: "بیرون از ایران", atlas: "اطلس زبان‌های ایران: رده‌بندی", wpFa: "ویکی‌پدیای فارسی", wpEn: "ویکی‌پدیای انگلیسی",
    notFound: "این گونه در درخت نیست.", back: "بازگشت به درخت", prev: "پیشین", next: "پسین", open: "دیدن واژه‌ها",
    from: "برگرفته از", wpNote: "ویکی‌پدیا", srcNote: "سرچشمه‌ها"
  } : {
    site: "The Iranian Heritage", tree: "Family tree of Iran's languages", type: { "language family": "language family", "language": "language", "dialect group": "dialect group", "dialect": "dialect", "": "variety" },
    where: "Where it sits", inside: "Inside it", related: "Other links", names: "Other names", about: "About it", gloss: "In our glossary",
    read: "Sources and further reading", con: "linked by contact to", eth: "linked by ethnicity to", also: "also descends from", varieties: "varieties", speakers: "speakers",
    sp: function (n, y) { return "about " + num(n) + " speakers" + (y ? " (" + y + ")" : ""); }, spSrc: "according to Wikidata",
    pending: "Our description of this variety is still to be written. Until then, see the sources below.",
    lead: function (t, p, top) { return "A " + t + (p ? " of the <b>" + p + "</b> branch" : "") + (top && top !== p ? ", in the " + top + " family" : "") + "."; },
    extinct: "extinct", outside: "spoken outside Iran", atlas: "Atlas of the Languages of Iran: classification", wpFa: "Persian Wikipedia", wpEn: "English Wikipedia",
    notFound: "This variety is not in the tree.", back: "Back to the tree", prev: "previous", next: "next", open: "see the words",
    from: "drawn from", wpNote: "Wikipedia", srcNote: "Sources"
  };

  var N = D.nodes, by = {}, kids = {};
  N.forEach(function (n) { by[n.id] = n; kids[n.id] = []; });
  N.forEach(function (n) { var up = (n.p && n.p[0]) || (n.c && n.c[0]) || (n.e && n.e[0]); if (up && by[up]) { n.up = up; kids[up].push(n.id); } });
  var desc = function (id) { return kids[id].reduce(function (s, k) { return s + 1 + desc(k); }, 0); };
  var name = function (n) {
    if (/^\(many varieties\)$/i.test(n.en)) return fa ? "(گونه‌های بسیار)" : n.en;
    if (/^\(other varieties\)$/i.test(n.en)) return fa ? "(گونه‌های دیگر)" : n.en;
    if (fa && !n.fa && n.en === "Kartvelian") return "کارتولی";
    return fa ? (n.fa || n.en) : n.en;
  };
  var other = function (n) { if (/^\(/.test(n.en)) return ""; return fa ? (n.fa ? n.en : "") : n.fa; };
  var href = function (id) { return "language.html?v=" + encodeURIComponent(id) + (fa ? "&lang=fa" : ""); };
  var link = function (id) { var m = by[id]; return m ? '<a href="' + href(id) + '">' + esc(name(m)) + '</a>' : ""; };

  if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
    var foot = document.querySelector("body > footer");
    if (foot) foot.innerHTML = 'جای هر گونه در درخت از «اطلس زبان‌های ایران» (اریک انبی، مرتضی طاهری اردلی و همکاران، دانشگاه کارلتون) است؛ شمار گویشوران و کدها از ویکی‌داده. بخشی از پروژهٔ اطلس یادگار ایران.';
  }

  var id = new URLSearchParams(location.search).get("v"), n = by[id];
  var hero = document.getElementById("lgHero"), main = document.getElementById("lgMain");
  if (!n) {
    hero.innerHTML = '<h1 class="el-title">' + esc(T.tree) + '</h1><p class="el-lead">' + T.notFound + ' <a href="language-tree.html' + (fa ? '?lang=fa' : '') + '">' + T.back + '</a></p>';
    return;
  }
  var w = Wk[id] || {}, note = NOTES[id], path = [], x = by[n.up];
  while (x) { path.unshift(x.id); x = by[x.up]; }
  var top = path.length ? by[path[0]] : null, parent = n.up ? by[n.up] : null, o = other(n), size = desc(id);
  document.title = name(n) + " — " + T.tree + " — " + T.site;

  hero.innerHTML = '<p class="eyebrow"><a href="language-tree.html' + (fa ? '?lang=fa' : '') + '">' + T.tree + '</a></p>' +
    '<h1 class="el-title">' + esc(name(n)) + (o ? '<span ' + (fa ? 'dir="ltr"' : 'lang="fa" dir="rtl"') + '>' + esc(o) + '</span>' : '') + '</h1>' +
    '<p class="el-lead">' + T.lead(T.type[n.type || ""], parent ? esc(name(parent)) : "", top ? esc(name(top)) : "") +
      (n.x ? ' <span class="lg-tag">† ' + T.extinct + '</span>' : '') + (n.out ? ' <span class="lg-tag">' + T.outside + '</span>' : '') + '</p>' +
    '<div class="el-stats">' +
      (size ? '<div class="el-stat"><b>' + num(size) + '</b><span>' + T.varieties + '</span></div>' : '') +
      (w.sp ? '<div class="el-stat"><b>' + num(w.sp[0]) + '</b><span>' + T.speakers + (w.sp[1] ? ' · ' + yr(w.sp[1]) : '') + '</span></div>' : '') +
      (w.iso || n.iso ? '<div class="el-stat"><b dir="ltr">' + esc(w.iso || n.iso) + '</b><span>ISO 639-3</span></div>' : '') +
    '</div>';

  var sec = function (h, body, cls) { return body ? '<section class="lg-sec ' + (cls || "") + '"><h2>' + h + '</h2>' + body + '</section>' : ""; };
  var crumbs = '<ol class="lg-path">' + path.map(function (p) { return '<li>' + link(p) + '</li>'; }).join("") + '<li aria-current="page"><b>' + esc(name(n)) + '</b></li></ol>';
  var inside = kids[id].length ? '<ul class="lg-kids">' + kids[id].map(function (k) {
    var m = by[k], s = desc(k);
    return '<li><a href="' + href(k) + '"><b>' + esc(name(m)) + '</b>' + (other(m) ? '<i>' + esc(other(m)) + '</i>' : '') + '<span>' + T.type[m.type || ""] + (s ? ' · ' + num(s) : '') + '</span></a></li>';
  }).join("") + '</ul>' : "";
  var rel = [];
  (n.p || []).slice(1).forEach(function (q) { rel.push('<li class="lg-r-g">' + T.also + ' ' + link(q) + '</li>'); });
  (n.c || []).forEach(function (q) { rel.push('<li class="lg-r-c">' + T.con + ' ' + link(q) + '</li>'); });
  (n.e || []).forEach(function (q) { rel.push('<li class="lg-r-e">' + T.eth + ' ' + link(q) + '</li>'); });
  N.forEach(function (m) {
    if ((m.c || []).indexOf(id) >= 0 && m.up !== id) rel.push('<li class="lg-r-c">' + link(m.id) + ' — ' + T.con + ' ' + esc(name(n)) + '</li>');
    if ((m.e || []).indexOf(id) >= 0 && m.up !== id) rel.push('<li class="lg-r-e">' + link(m.id) + ' — ' + T.eth + ' ' + esc(name(n)) + '</li>');
  });
  var names = (n.alt || []).concat(n.altFa || []);
  var about = note ? '<div class="lg-prose">' + (fa ? note.fa : note.en) + '</div>' + (note.src ? '<p class="lg-src">' + T.srcNote + ': ' + note.src.map(esc).join(" · ") + '</p>' : '')
    : '<p class="lg-pending">' + T.pending + '</p>';
  var reads = [];
  reads.push('<li><a href="https://iranatlas.net/index.html?module=module.classification" target="_blank" rel="noopener">' + T.atlas + '</a></li>');
  if (w.fa) reads.push('<li><a href="https://fa.wikipedia.org/wiki/' + encodeURIComponent(w.fa.replace(/ /g, "_")) + '" target="_blank" rel="noopener" lang="fa">' + T.wpFa + ': ' + esc(w.fa) + '</a></li>');
  if (w.en) reads.push('<li><a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(w.en.replace(/ /g, "_")) + '" target="_blank" rel="noopener" lang="en">' + T.wpEn + ': ' + esc(w.en) + '</a></li>');
  if (w.gl || n.glotto) reads.push('<li><a href="https://glottolog.org/resource/languoid/id/' + esc(w.gl || n.glotto) + '" target="_blank" rel="noopener">Glottolog ' + esc(w.gl || n.glotto) + '</a></li>');
  if (w.iso || n.iso) reads.push('<li><a href="https://iso639-3.sil.org/code/' + esc(w.iso || n.iso) + '" target="_blank" rel="noopener">ISO 639-3 ' + esc(w.iso || n.iso) + '</a></li>');
  if (w.q) reads.push('<li><a href="https://www.wikidata.org/wiki/' + esc(w.q) + '" target="_blank" rel="noopener">Wikidata ' + esc(w.q) + '</a>' + (w.sp ? ' <span class="lg-muted">(' + T.sp(w.sp[0], w.sp[1]) + ', ' + T.spSrc + ')</span>' : '') + '</li>');

  var sib = parent ? kids[parent.id] : [], at = sib.indexOf(id);
  var pn = sib.length > 1 ? '<nav class="lg-pn">' + (at > 0 ? '<a href="' + href(sib[at - 1]) + '">' + (fa ? '→ ' : '← ') + T.prev + ': ' + esc(name(by[sib[at - 1]])) + '</a>' : '<span></span>') +
    (at < sib.length - 1 ? '<a href="' + href(sib[at + 1]) + '">' + T.next + ': ' + esc(name(by[sib[at + 1]])) + (fa ? ' ←' : ' →') + '</a>' : '') + '</nav>' : "";

  main.innerHTML = '<div class="lg-grid"><div class="lg-col">' +
    sec(T.where, crumbs) + sec(T.about, about, "lg-about") + sec(T.inside + (size ? ' <i>' + num(kids[id].length) + '</i>' : ''), inside) +
    '<div id="lgListen"></div><div id="lgWords"></div><div id="lgSents"></div><div id="lgGram"></div><div id="lgGloss"></div>' + '</div><aside class="lg-side">' + '<div id="lgMap"></div>' +
    sec(T.names, names.length ? '<p class="lg-names">' + names.map(function (s) { return '<span dir="auto">' + esc(s) + '</span>'; }).join("") + '</p>' : "") +
    sec(T.related, rel.length ? '<ul class="lg-rel">' + rel.join("") + '</ul>' : "") +
    sec(T.read, '<ul class="lg-read">' + reads.join("") + '</ul>') + '</aside></div>' + pn;

  // recordings of this variety (js/listen.js)
  if (window.HV_LISTEN_MINI) window.HV_LISTEN_MINI(document.getElementById("lgListen"), id, fa ? "بشنوید" : "Listen");

  // glossary dialects placed under this variety or one of its branches
  fetch("research/sources/glossary-tree.tsv").then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) {
    var inMe = {}; (function down(i) { inMe[i] = 1; kids[i].forEach(down); })(id);
    var rows = t.trim().split("\n").slice(1).map(function (l) { return l.split("\t"); }).filter(function (r) { return inMe[r[1]]; });
    if (!rows.length) return;
    document.getElementById("lgGloss").innerHTML = sec(T.gloss, '<ul class="lg-gloss">' + rows.map(function (r) {
      return '<li><a href="glossary-dialect.html?d=' + encodeURIComponent(r[0]) + (fa ? '&lang=fa' : '') + '"><b>' + esc(r[0]) + '</b><span>' + T.open + ' →</span></a></li>';
    }).join("") + '</ul>');
  }).catch(function () {});
})();
