#!/usr/bin/env node
/* ============================================================
   histoviz — static article pages for search engines and link previews.

     node tools/build-pages.js [outdir]      (default: the repository root)

   Writes, from the same data the atlas uses:
     a/<id>.html, a/<id>-fa.html   one page per entry, in English and Persian, with the full
                                   article, picture and credit, sources and related entries,
                                   and a link that opens the entry in the interactive atlas
     a/index.html, a/index-fa.html every entry, by period
     sitemap.xml, robots.txt
   The atlas itself opens entries with #full=<id>, which search engines do not index;
   these pages give every entry its own address. The server builds them on each deploy
   (deploy/deploy.sh); they are not kept in git.
   ============================================================ */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const OUT = path.resolve(process.argv[2] || ROOT);
const SITE = "https://iranvij.satrap.cloud";

/* ---------- load the data the way the browser does ---------- */
const store = {};
const win = { HV: {}, HV_LANG: "en" };
const ctx = vm.createContext({
  window: win, console,
  document: { documentElement: { classList: { add() {} }, setAttribute() {} }, readyState: "complete",
    addEventListener() {}, querySelector() { return null; }, getElementById() { return null; } },
  location: { search: "", hash: "", href: "", pathname: "/" },
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = String(v); } },
  URLSearchParams, requestAnimationFrame() {}, MutationObserver: function () { this.observe = () => {}; }
});
for (const f of ["data.js", "enrich.js", "dynasties.js", "credits.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js", f), "utf8"), ctx, { filename: f });
}
const W = win, EV = W.EV, ERAS = W.ERAS, CATS = W.CATS, ENRICH = W.ENRICH || {}, CREDITS = W.IMG_CREDITS || {}, DYN = W.DYNASTIES || [];
const FA = {};
const fctx = vm.createContext({ window: FA });
for (const f of ["ev.js", "enrich.js", "dynasties.js"]) {
  const p = path.join(ROOT, "js", "fa", f);
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), fctx, { filename: "fa/" + f });
}
// Persian names of periods and categories, from the interface dictionary
const i18n = fs.readFileSync(path.join(ROOT, "js", "i18n.js"), "utf8");
const table = name => { const m = i18n.match(new RegExp("var " + name + " = (\\{[\\s\\S]*?\\});")); try { return m ? Function("return " + m[1])() : {}; } catch (e) { return {}; } };
const ERA_FA = table("ERA"), CAT_FA = table("CAT");
const eraName = (er, fa) => fa ? (ERA_FA[er.id] || er.name) : er.name;
const catName = (c, fa) => fa ? (CAT_FA[c] || CATS[c].name) : CATS[c].name;

/* ---------- helpers ---------- */
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const FAD = "۰۱۲۳۴۵۶۷۸۹";
const faNum = s => String(s).replace(/\d/g, d => FAD[d]);
const img = (file, w) => SITE + "/img/" + encodeURIComponent(file) + "?width=" + w;   // the server's picture cache (deploy/site-iranvij.conf)
const filePage = file => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(String(file).replace(/ /g, "_"));
const clip = (s, n) => { s = String(s || "").replace(/\s*\[\d+(?:,\s*\d+)*\]/g, "").replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };
function merge(dst, src) {   // the same overlay rule as js/fa-apply.js
  if (!dst || !src || typeof dst !== "object") return dst;
  Object.keys(src).forEach(k => { const s = src[k], d = dst[k]; if (s == null) return;
    if (typeof s === "object" && d && typeof d === "object") merge(d, s);
    else if (typeof s === "string" && (d == null || typeof d === "string")) dst[k] = s; });
  return dst;
}
const clone = o => JSON.parse(JSON.stringify(o));
function credit(file, fa) {
  const c = CREDITS[file] || CREDITS[String(file).replace(/ /g, "_")] || CREDITS[String(file).replace(/_/g, " ")]; if (!c) return "";
  if (!c[0]) return ' · <a href="' + esc(filePage(file)) + '" rel="noopener">' + esc(c[1] || (fa ? "ویکی‌انبار" : "Wikimedia Commons")) + "</a>";
  const who = c[0];
  const lic = c[1] ? (c[2] ? '<a href="' + esc(c[2]) + '" rel="license noopener">' + esc(c[1]) + "</a>" : esc(c[1])) : "";
  return " · " + (fa ? "عکس: " : "Photo: ") + '<a href="' + esc(filePage(file)) + '" rel="noopener">' + esc(who) + "</a>" + (lic ? " · " + lic : "");
}
function cited(text, refs) {
  const t = esc(text);
  return t.replace(/\[(\d+(?:,\s*\d+)*)\]/g, (m, list) => list.split(/,\s*/).map(n => refs && refs[+n - 1] ? '<sup><a href="#ref-' + n + '">' + n + "</a></sup>" : "").join(""));
}

/* ---------- one entry ---------- */
const byId = new Map(EV.map(v => [v.id, v]));
const dynOf = id => DYN.find(d => (d.kingIds || []).indexOf(id) >= 0);
function entry(v0, fa) {
  const v = Object.assign(clone(v0), clone(ENRICH[v0.id] || {}));
  if (fa) { merge(v, (FA.FA_EV || {})[v.id]); merge(v, (FA.FA_ENRICH || {})[v.id]); }
  return v;
}
const T = {
  en: { site: "IranVij — The Iranian Heritage", open: "Open in the interactive atlas", refs: "Sources", related: "Related entries",
        all: "All entries", period: "Period", where: "Where", when: "When", kingdom: "Kingdom", other: "پارسی", note: "" },
  fa: { site: "یادگار ایران", open: "گشودن در اطلس میان‌کنشی", refs: "سرچشمه‌ها", related: "مدخل‌های پیوسته",
        all: "همهٔ مدخل‌ها", period: "روزگار", where: "کجا", when: "کی", kingdom: "پادشاهی", other: "English",
        note: "متن پارسی این مدخل هنوز آماده نیست؛ متن انگلیسی آمده است." }
};
function shell(o) {
  const fa = o.fa, L = fa ? T.fa : T.en;
  return '<!DOCTYPE html>\n<html lang="' + (fa ? "fa" : "en") + '" dir="' + (fa ? "rtl" : "ltr") + '">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    "<title>" + esc(o.title) + "</title>\n" +
    '<meta name="description" content="' + esc(o.desc) + '">\n' +
    '<link rel="canonical" href="' + esc(o.url) + '">\n' +
    (o.alt ? '<link rel="alternate" hreflang="en" href="' + esc(o.alt.en) + '">\n<link rel="alternate" hreflang="fa" href="' + esc(o.alt.fa) + '">\n' : "") +
    '<meta property="og:type" content="article">\n<meta property="og:site_name" content="' + esc(L.site) + '">\n' +
    '<meta property="og:title" content="' + esc(o.title) + '">\n<meta property="og:description" content="' + esc(o.desc) + '">\n' +
    '<meta property="og:url" content="' + esc(o.url) + '">\n' + (o.image ? '<meta property="og:image" content="' + esc(o.image) + '">\n<meta name="twitter:card" content="summary_large_image">\n' : "") +
    (o.ld ? '<script type="application/ld+json">' + JSON.stringify(o.ld).replace(/</g, "\\u003c") + "</script>\n" : "") +
    '\n' +
    '<link rel="stylesheet" href="/css/fonts.css?v=1">\n' +
    '<link rel="stylesheet" href="/css/article.css?v=3">\n<script src="/js/to-top.js?v=1" defer></script><script src="/js/give.js?v=2" defer></script>\n' +
    // the phone app: home-screen install, offline, bottom tab bar (same as the site's own pages)
    '<link rel="manifest" href="/manifest.json">\n<meta name="theme-color" content="#152A5E">\n<meta name="apple-mobile-web-app-capable" content="yes">\n' +
    '<meta name="apple-mobile-web-app-title" content="IranVij">\n<link rel="icon" href="/assets/app/favicon-32.png" sizes="32x32">\n<link rel="apple-touch-icon" href="/assets/app/apple-touch-icon.png">\n' +
    '<link rel="stylesheet" href="/css/app.css?v=4">\n<script src="/js/app-shell.js?v=5" defer></script>\n</head>\n<body>\n' +
    '<header class="ar-top"><a class="ar-brand" href="' + (fa ? "/?lang=fa" : "/") + '">' + esc(L.site) + "</a>" +
    '<nav><a href="' + (fa ? "/a/index-fa.html" : "/a/") + '">' + esc(L.all) + "</a>" +
    (o.other ? '<a href="' + esc(o.other) + '" lang="' + (fa ? "en" : "fa") + '">' + esc(L.other) + "</a>" : "") + "</nav></header>\n" +
    '<main class="ar">' + o.body + "</main>\n" +
    '<footer class="ar-foot"><p>' + (fa ? "متن و داده‌ها با پروانهٔ CC BY-NC-SA 4.0؛ تصویرها با پروانهٔ خودشان." : "Texts and data CC BY-NC-SA 4.0; pictures under their own licences.") +
    ' <a href="https://github.com/ShahramMgh/Iranvij.satrap">GitHub</a></p></footer>\n</body>\n</html>\n';
}
function page(v0, fa) {
  const v = entry(v0, fa), L = fa ? T.fa : T.en, id = v.id;
  const url = SITE + "/a/" + id + (fa ? "-fa" : "") + ".html", other = "/a/" + id + (fa ? "" : "-fa") + ".html";
  const er = ERAS.find(e => e.id === v.e), dyn = dynOf(id);
  const faBody = fa && ((FA.FA_ENRICH || {})[id] || {}).body;
  const pic = (v.gallery && v.gallery[0]) || (v.img && v.img[0]) || null;
  const refs = v.refs || [];
  let b = '<article><p class="ar-kicker">' + esc(er ? eraName(er, fa) : "") + (CATS[v.c] ? " · " + esc(catName(v.c, fa)) : "") + "</p>";
  b += "<h1>" + esc(v.t) + "</h1>";
  b += '<p class="ar-meta">' + esc(fa ? faNum(v.d) : v.d) + (v.p ? " · " + esc(v.p) : "") + "</p>";
  if (pic && pic.file) b += '<figure class="ar-fig"><img src="' + esc(img(pic.file, 1200)) + '" alt="' + esc(pic.alt || v.t) + '" width="1200" loading="eager">' +
    "<figcaption>" + esc(pic.credit || "") + credit(pic.file, fa) + "</figcaption></figure>";
  b += '<p class="ar-lead">' + esc(v.x) + "</p>";
  if (fa && v.body && !faBody) b += '<p class="ar-note">' + esc(L.note) + "</p>";
  if (v.body) b += '<div class="ar-body"' + (fa && !faBody ? ' lang="en" dir="ltr"' : "") + ">" + [].concat(v.body).map(p => "<p>" + cited(p, refs) + "</p>").join("") + "</div>";
  b += '<p class="ar-open"><a class="ar-btn" href="/explore.html' + (fa ? "?lang=fa" : "?lang=en") + "#full=" + id + '">' + esc(L.open) + "</a></p>";
  b += '<dl class="ar-facts"><div><dt>' + esc(L.when) + "</dt><dd>" + esc(fa ? faNum(v.d) : v.d) + "</dd></div>" +
    (v.p ? "<div><dt>" + esc(L.where) + "</dt><dd>" + esc(v.p) + "</dd></div>" : "") +
    (er ? "<div><dt>" + esc(L.period) + "</dt><dd>" + esc(eraName(er, fa)) + "</dd></div>" : "") +
    (dyn ? "<div><dt>" + esc(L.kingdom) + "</dt><dd>" + esc(fa ? (((FA.FA_DYNASTIES || {})[dyn.id] || {}).name || dyn.name) : dyn.name) + "</dd></div>" : "") + "</dl>";
  const rel = (v.related || []).map(r => byId.get(r)).filter(Boolean);
  if (rel.length) b += "<h2>" + esc(L.related) + '</h2><ul class="ar-rel">' + rel.map(r => {
    const t = fa ? (((FA.FA_EV || {})[r.id] || {}).t || r.t) : r.t;
    return '<li><a href="/a/' + r.id + (fa ? "-fa" : "") + '.html">' + esc(t) + "</a></li>"; }).join("") + "</ul>";
  if (refs.length) b += "<h2>" + esc(L.refs) + '</h2><ol class="ar-refs">' + refs.map((r, i) => '<li id="ref-' + (i + 1) + '"><a href="' + esc(r.url) + '" rel="noopener">' + esc(r.label) + "</a></li>").join("") + "</ol>";
  b += "</article>";
  const desc = clip(v.x || (v.body && v.body[0]) || v.t, 158);
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: v.t, description: desc, inLanguage: fa ? "fa" : "en", url,
    isPartOf: { "@type": "WebSite", name: L.site, url: SITE }, license: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    author: { "@type": "Person", name: "Shahram Maghami" } };
  if (pic && pic.file) ld.image = img(pic.file, 1200);
  return shell({ fa, title: v.t + " — " + L.site, desc, url, other, image: pic && pic.file ? img(pic.file, 1200) : null, ld, body: b,
    alt: { en: SITE + "/a/" + id + ".html", fa: SITE + "/a/" + id + "-fa.html" } });
}
function indexPage(fa) {
  const L = fa ? T.fa : T.en;
  let b = "<h1>" + esc(L.all) + '</h1><p class="ar-lead">' + esc(fa ? "همهٔ " + faNum(EV.length) + " مدخل اطلس، به ترتیب روزگار." : "All " + EV.length + " entries of the atlas, by period.") + "</p>";
  ERAS.forEach(er => {
    const list = EV.filter(v => v.e === er.id).sort((a, b) => a.y - b.y); if (!list.length) return;
    b += "<h2>" + esc(eraName(er, fa)) + '</h2><ul class="ar-index">' + list.map(v => {
      const t = fa ? (((FA.FA_EV || {})[v.id] || {}).t || v.t) : v.t, d = fa ? faNum((((FA.FA_EV || {})[v.id] || {}).d) || v.d) : v.d;
      return '<li><a href="/a/' + v.id + (fa ? "-fa" : "") + '.html">' + esc(t) + "</a> <span>" + esc(d) + "</span></li>"; }).join("") + "</ul>";
  });
  return shell({ fa, title: L.all + " — " + L.site, desc: fa ? "فهرست همهٔ مدخل‌های اطلس یادگار ایران." : "Every entry of IranVij, the atlas of the Iranian plateau, by period.",
    url: SITE + "/a/" + (fa ? "index-fa.html" : ""), other: fa ? "/a/" : "/a/index-fa.html", body: '<div class="ar">' + b + "</div>" });
}

/* ---------- write ---------- */
const dir = path.join(OUT, "a"); fs.mkdirSync(dir, { recursive: true });
let n = 0;
EV.forEach(v => { fs.writeFileSync(path.join(dir, v.id + ".html"), page(v, false)); fs.writeFileSync(path.join(dir, v.id + "-fa.html"), page(v, true)); n += 2; });
fs.writeFileSync(path.join(dir, "index.html"), indexPage(false));
fs.writeFileSync(path.join(dir, "index-fa.html"), indexPage(true));
const today = new Date().toISOString().slice(0, 10);
const BELIEF_IDS = (() => { const w = {}; new Function("window", fs.readFileSync(path.join(__dirname, "..", "js", "beliefs.js"), "utf8"))(w); return (w.BELIEFS || []).map(b => b.id); })();
const LANG_IDS = (() => { const w = {}; try { new Function("window", fs.readFileSync(path.join(__dirname, "..", "js", "lang-tree-data.js"), "utf8"))(w); } catch (e) {} return ((w.LANG_TREE || {}).nodes || []).filter(n => !/^\(/.test(n.en)).map(n => n.id); })();
const ETYM_IDS = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "research", "pre-iranian-layers", "data", "etymology", "words.json"), "utf8")).words.map(w => w.id); } catch (e) { return []; } })();
const urls = ["/", "/explore.html", "/beliefs.html", "/proto-elamite.html", "/proto-elamite-signlist.html", "/proto-elamite-tablets.html", "/elamite.html", "/languages.html", "/research.html", "/pre-iranian-layers.html", "/old-persian.html", "/avestan.html", "/parthian.html", "/middle-persian.html", "/bactrian.html", "/sogdian.html", "/khwarezmian.html", "/saka.html", "/api.html", "/a/", "/a/index-fa.html"]
  .concat(BELIEF_IDS.map(id => "/belief.html?id=" + id))
  .concat(["/etymology.html"]).concat(ETYM_IDS.map(id => "/etymology-word.html?w=" + encodeURIComponent(id)))
  .concat(["/glossary.html", "/language-tree.html", "/language-map.html", "/sources.html", "/readers.html", "/readers.html?t=skz", "/study-shared-words.html", "/listen.html"])
  .concat(LANG_IDS.map(id => "/language.html?v=" + id))
  .concat(["/festivals.html", "/facts.html", "/how.html", "/contribute.html"]).concat((() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "festivals.json"), "utf8")).map(f => "/festival.html?id=" + f.id); } catch (e) { return []; } })())
  .concat(EV.flatMap(v => ["/a/" + v.id + ".html", "/a/" + v.id + "-fa.html"]));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => "<url><loc>" + SITE + u + "</loc><lastmod>" + today + "</lastmod></url>").join("\n") + "\n</urlset>\n");
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nAllow: /\nSitemap: " + SITE + "/sitemap.xml\n");
console.log("build-pages: " + n + " entry pages, 2 index pages, sitemap.xml (" + urls.length + " URLs) → " + OUT);
