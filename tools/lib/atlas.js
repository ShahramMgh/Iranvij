/* ============================================================
   IranVij — the atlas data, loaded in Node the way the browser loads it, and shaped for the API.

     const atlas = require("./lib/atlas");
     const A = atlas.load();          // { en: {...}, fa: {...}, credits }
     A.en.entries, A.fa.dynasties …  // plain records, ready to send as JSON

   Used by tools/build-api.js (the ready-made JSON files) and tools/api-server.js (search and filters).
   The Persian side runs the site's own overlay (js/fa-apply.js) on a second copy of the data,
   so the API says exactly what the Persian pages say.
   ============================================================ */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

const ROOT = path.join(__dirname, "..", "..");
const SITE = "https://iranvij.satrap.cloud";
const LICENCE = {
  content: "CC BY-NC-SA 4.0",
  contentUrl: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
  attribution: "IranVij — The Iranian Heritage (" + SITE + ")",
  pictures: "Each picture keeps its own licence; see its credit."
};
// data files the browser loads, in order (explore.html); the Persian overlay files go in between in fa mode
const DATA = ["data.js", "enrich.js", "dynasties.js", "beliefs.js", "peoples.js", "credits.js"];
const FA_DATA = ["ev.js", "enrich.js", "dynasties.js", "beliefs.js", "peoples.js"];

function sandbox(lang) {
  const win = { HV: {}, HV_LANG: lang };
  win.window = win;
  const ctx = vm.createContext({
    window: win, console,
    document: { documentElement: { classList: { add() {} }, setAttribute() {} }, readyState: "complete",
      addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; } },
    location: { search: "", hash: "", href: "", pathname: "/", hostname: "" },
    localStorage: { getItem() { return null; }, setItem() {} },
    URLSearchParams, requestAnimationFrame() {}, MutationObserver: function () { this.observe = () => {}; }
  });
  const run = rel => { const p = path.join(ROOT, "js", rel); if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: rel }); };
  DATA.forEach(run);
  if (lang === "fa") {
    FA_DATA.forEach(f => run("fa/" + f));
    run("fa-apply.js");
    if (win.HVFa) win.HVFa.applyEnrich();
  }
  run("search.js");
  return win;
}

// Persian names of periods and categories, from the interface dictionary
function i18nTable(name) {
  const src = fs.readFileSync(path.join(ROOT, "js", "i18n.js"), "utf8");
  const m = src.match(new RegExp("var " + name + " = (\\{[\\s\\S]*?\\});"));
  try { return m ? Function("return " + m[1])() : {}; } catch (e) { return {}; }
}

const stripCites = s => String(s || "").replace(/\s*\[\d+(?:,\s*\d+)*\]/g, "").replace(/\s+/g, " ").trim();
const commonsPage = file => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(String(file).replace(/ /g, "_"));

function shape(W, lang, credits) {
  const fa = lang === "fa";
  const ERA_FA = fa ? i18nTable("ERA") : {}, CAT_FA = fa ? i18nTable("CAT") : {};
  const ENRICH = W.ENRICH || {}, DYN = W.DYNASTIES || [];
  const sfx = fa ? "-fa" : "", q = fa ? "?lang=fa" : "?lang=en";

  function picture(im) {
    if (!im || !im.file) return null;
    const c = credits[im.file] || credits[String(im.file).replace(/ /g, "_")] || credits[String(im.file).replace(/_/g, " ")] || [];
    return {
      file: im.file,
      url: SITE + "/img/" + encodeURIComponent(im.file) + "?width=1200",
      thumb: SITE + "/img/" + encodeURIComponent(im.file) + "?width=400",
      caption: im.cap || im.credit || im.alt || null,
      author: c[0] || null, licence: c[1] || null, licenceUrl: c[2] || null,
      source: commonsPage(im.file)
    };
  }
  const firstImg = e => e && (Array.isArray(e.img) ? e.img[0] : e.img);

  const eras = (W.ERAS || []).map(er => ({
    id: er.id, name: fa ? (ERA_FA[er.id] || er.name) : er.name, span: er.span, start: er.start, end: er.end,
    color: er.color, summary: er.sum || null
  }));
  const categories = Object.keys(W.CATS || {}).map(id => ({ id, name: fa ? (CAT_FA[id] || W.CATS[id].name) : W.CATS[id].name, color: W.CATS[id].color }));
  const eraById = new Map(eras.map(e => [e.id, e])), catById = new Map(categories.map(c => [c.id, c]));
  const dynOf = new Map(); DYN.forEach(d => (d.kingIds || []).forEach(id => { if (!dynOf.has(id)) dynOf.set(id, d); }));

  const entries = (W.EV || []).map(v => {
    const e = ENRICH[v.id] || {}, d = dynOf.get(v.id);
    return {
      id: v.id, title: v.t, date: v.d, year: v.y, dateDebated: !!v.nd, debated: !!v.db,
      place: v.p || null, lat: v.lat, lng: v.lng, origin: v.origin || null,
      era: v.e, eraName: (eraById.get(v.e) || {}).name || null,
      category: v.c, categoryName: (catById.get(v.c) || {}).name || null,
      unesco: v.un || null,
      dynasty: d ? d.id : null,
      summary: v.x || null,
      picture: picture(firstImg(e)),
      atlas: SITE + "/explore.html" + q + "#full=" + v.id,
      page: SITE + "/a/" + v.id + sfx + ".html",
      // the full article, for /entries/<id>
      _full: {
        article: (e.body || []).slice(),
        sources: (e.refs || []).map(r => ({ label: r.label, url: r.url })),
        related: (e.related || []).filter(id => typeof id === "string"),
        gallery: (e.gallery || []).map(picture).filter(Boolean),
        searchText: [v.t, v.p, v.x, v._en, stripCites((e.body || []).join(" "))].join(" ")
      }
    };
  });

  const dynasties = DYN.map(d => ({
    id: d.id, name: d.name, group: d.group || null, era: d.era, years: d.years, start: d.start, end: d.end,
    capital: d.capital || null, color: d.color,
    rulers: (d.kingIds || []).slice(),
    picture: picture(d.pic) || null,
    map: d.map ? picture(typeof d.map === "string" ? { file: d.map } : d.map) : null,
    coins: (d.coins || []).map(c => picture(typeof c === "string" ? { file: c } : c)).filter(Boolean),
    history: (d.body || []).slice(),
    wikipedia: d.url || null,
    atlas: SITE + "/explore.html" + q + "#kingdom=" + d.id
  }));

  const beliefs = (W.BELIEFS || []).slice().sort((a, b) => a.order - b.order).map(b => ({
    id: b.id, name: b.name, subtitle: b.sub || null, span: b.span || null, from: b.from, to: b.to == null ? null : b.to,
    living: b.to == null, startUncertain: !!b.fuzzy, color: b.color || null,
    summary: b.summary || null, facts: (b.facts || []).map(f => ({ label: f[0], value: f[1] })),
    sections: (b.sections || []).map(s => ({ heading: s.h, paragraphs: (s.p || []).slice() })),
    picture: picture(b.img), gallery: (b.gallery || []).map(picture).filter(Boolean),
    sources: (b.refs || []).map(r => ({ label: r.label, url: r.url })),
    entries: (b.ev || []).slice(),
    page: SITE + "/belief.html?id=" + encodeURIComponent(b.id) + "&" + q.slice(1),
    atlas: SITE + "/explore.html" + q + "#topic=" + b.id
  }));

  const peoples = (W.PEOPLES || []).map(p => ({
    id: p.id, name: p.name, nameFa: p.nameFa || null, family: p.family || null, branch: p.branch || null,
    status: p.status || null, language: p.lang || null, languageStatus: p.langStatus || null,
    span: p.span || null, since: p.since, color: p.color || null,
    homeland: p.region || null, labelAt: p.labelAt || null,
    summary: p.lead || null,
    history: (p.episodes || []).map(e => ({ heading: e.t, paragraphs: (e.b || []).slice() })),
    picture: picture(p.img),
    sources: (p.refs || []).map(r => ({ label: r.label, url: r.url })),
    related: (p.related || []).slice(),
    atlas: SITE + "/explore.html" + q + "#people=" + p.id
  }));

  return { lang, eras, categories, entries, dynasties, beliefs, peoples, search: W.HVSearch };
}

function load() {
  const en = sandbox("en"), fa = sandbox("fa");
  const credits = en.IMG_CREDITS || {};
  return { en: shape(en, "en", credits), fa: shape(fa, "fa", credits), credits };
}

// an entry as the API sends it: short (lists) or full (one entry)
function entryOut(e, full) {
  const o = Object.assign({}, e); delete o._full;
  if (full) Object.assign(o, { article: e._full.article, sources: e._full.sources, related: e._full.related, gallery: e._full.gallery });
  return o;
}

// every source file the data comes from, to notice when a deploy changed them
const sourceFiles = () => DATA.map(f => path.join(ROOT, "js", f)).concat(FA_DATA.map(f => path.join(ROOT, "js", "fa", f)), [path.join(ROOT, "js", "fa-apply.js"), path.join(ROOT, "js", "search.js")]);

module.exports = { load, entryOut, sourceFiles, stripCites, SITE, LICENCE, ROOT };
