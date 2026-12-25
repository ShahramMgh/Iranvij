#!/usr/bin/env node
/* ============================================================
   histoviz — data-integrity checks.
   Loads the data files the way the browser does and checks that they agree
   with each other: ids, links, dates, references, trees, tours, the world
   strip and the Persian names.

     node tools/check-data.js            offline checks
     node tools/check-data.js --images   also asks Wikimedia Commons that
                                         every image file exists (network)
     node tools/check-data.js --credits  refreshes js/credits.js (authors and licences)

   Exit code 1 if any error is found; warnings do not fail the run.
   ============================================================ */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const FILES = ["data.js", "enrich.js", "dynasties.js", "peoples.js", "beliefs.js", "topics.js", "trees.js", "world.js", "tours.js", "coins.js", "i18n.js"];

/* ---------- load ---------- */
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
for (const f of FILES) {
  const src = fs.readFileSync(path.join(ROOT, "js", f), "utf8");
  try { vm.runInContext(src, ctx, { filename: f }); }
  catch (e) { console.error("✗ cannot load js/" + f + ": " + e.message); process.exit(1); }
}
const W = win;
const EV = W.EV, ERAS = W.ERAS, CATS = W.CATS, REIGNS = W.REIGNS || {}, ENRICH = W.ENRICH || {};
const DYN = W.DYNASTIES || [], TOPICS = W.TOPICS || [], KINDS = W.TOPIC_KINDS || [], TREES = W.TREES || {};
const TOURS = W.TOURS || [], WORLD = W.WORLD || [], PEOPLES = W.PEOPLES || [], PGROUPS = W.PEOPLE_GROUPS || [];

/* ---------- report ---------- */
const errors = [], warns = [];
const err = (area, msg) => errors.push("[" + area + "] " + msg);
const warn = (area, msg) => warns.push("[" + area + "] " + msg);

const byId = new Map(), eraById = new Map(ERAS.map(e => [e.id, e]));
const isNum = n => typeof n === "number" && isFinite(n);

/* ---------- events ---------- */
EV.forEach((v, i) => {
  const at = v.id || ("#" + i);
  if (!v.id) err("events", "entry " + i + " has no id");
  else if (byId.has(v.id)) err("events", "duplicate id " + v.id + " (" + byId.get(v.id).t + " / " + v.t + ")");
  else byId.set(v.id, v);
  if (!v.t || !String(v.t).trim()) err("events", at + " has no title");
  if (!eraById.has(v.e)) err("events", at + " has unknown era '" + v.e + "'");
  if (!CATS[v.c]) err("events", at + " has unknown category '" + v.c + "'");
  if (!isNum(v.y)) err("events", at + " has no numeric year");
  if (!isNum(v.lat) || !isNum(v.lng)) err("events", at + " has no coordinates");
  else if (Math.abs(v.lat) > 90 || Math.abs(v.lng) > 180) err("events", at + " has impossible coordinates " + v.lat + "," + v.lng);
  if (!v.d) warn("events", at + " (" + v.t + ") has no display date");
  const er = eraById.get(v.e);
  if (er && isNum(v.y) && v.c !== "museum" && v.c !== "diaspora" && ((v.y < er.start - 300 && er !== ERAS[0]) || v.y > er.end + 300))
    warn("events", at + " (" + v.t + ", " + v.y + ") lies well outside its era " + er.id + " (" + er.start + "…" + er.end + ")");
});

/* ---------- reigns ---------- */
Object.keys(REIGNS).forEach(id => {
  const r = REIGNS[id];
  if (!byId.has(id)) err("reigns", "reign for unknown entry " + id);
  if (!Array.isArray(r) || r.length !== 2 || !isNum(r[0]) || !isNum(r[1])) err("reigns", id + " is not [start, end]");
  else if (r[0] > r[1]) err("reigns", id + " ends before it starts: " + r.join(" → "));
});

/* links: web addresses, or pages of this site (the file must exist, and its #anchor too) */
const pageIds = {};
function checkUrl(url, where, area) {
  if (/^https?:\/\//.test(url)) return;
  const m = /^([\w.-]+\.html)(?:#([\w-]+))?$/.exec(url);
  if (!m) { err(area, where + " has a bad url: " + url); return; }
  const file = path.join(ROOT, m[1]);
  if (!fs.existsSync(file)) { err(area, where + " links to a missing page: " + m[1]); return; }
  if (m[2]) {
    if (!pageIds[m[1]]) pageIds[m[1]] = new Set((fs.readFileSync(file, "utf8").match(/\bid="([^"]+)"/g) || []).map(x => x.slice(4, -1)));
    if (!pageIds[m[1]].has(m[2])) err(area, where + " links to #" + m[2] + ", which " + m[1] + " does not have");
  }
}

/* ---------- enrichment ---------- */
const images = new Map();   // file -> where it is used
const noteImg = (im, where) => {
  if (!im || typeof im !== "object") { err("images", where + ": empty image entry"); return; }
  if (!im.file && !im.src) err("images", where + ": image without file or src");
  if (im.file) { if (!images.has(im.file)) images.set(im.file, where); }
};
Object.keys(ENRICH).forEach(id => {
  const x = ENRICH[id];
  if (!byId.has(id)) err("enrich", "enrichment for unknown entry " + id);
  (x.related || []).forEach(r => { if (!byId.has(r)) err("enrich", id + " links to unknown entry " + r); if (r === id) warn("enrich", id + " is related to itself"); });
  (x.refs || []).forEach((r, i) => {
    if (!r || !r.url || !r.label) err("enrich", id + " reference " + (i + 1) + " lacks url or label");
    else checkUrl(r.url, id + " reference " + (i + 1), "enrich");
  });
  [].concat(x.img || [], x.gallery || []).forEach(im => noteImg(im, id));
});

/* ---------- dynasties ---------- */
const dynIds = new Set();
DYN.forEach(d => {
  if (dynIds.has(d.id)) err("dynasties", "duplicate dynasty " + d.id); dynIds.add(d.id);
  if (!eraById.has(d.era)) err("dynasties", d.id + " has unknown era '" + d.era + "'");
  if (!isNum(d.start) || !isNum(d.end) || d.start > d.end) err("dynasties", d.id + " has bad years " + d.start + " → " + d.end);
  (d.kingIds || []).forEach(k => { if (!byId.has(k)) err("dynasties", d.id + " lists unknown entry " + k); });
  if (!(d.kingIds || []).length) warn("dynasties", d.id + " has no rulers matched");
  if (d.url && !/^https?:\/\//.test(d.url)) err("dynasties", d.id + " has a bad url");
  (d.refs || []).forEach((r, i) => { if (!r || !r.url || !/^https?:\/\//.test(r.url) || !r.label) err("dynasties", d.id + " reference " + (i + 1) + " is incomplete"); });
  if (d.map) noteImg({ file: d.map }, "dynasty " + d.id + " map");
  (d.coins || []).forEach(c => noteImg({ file: c }, "dynasty " + d.id + " coins"));
  if (d.pic) noteImg(d.pic, "dynasty " + d.id + " picture");
});

/* ---------- extra coins ---------- */
Object.entries(W.COIN_WALL || {}).forEach(([id, list]) => {
  if (!dynIds.has(id)) err("coins", "unknown dynasty " + id);
  const seenC = new Set(((DYN.find(d => d.id === id) || {}).coins || []).map(f => f.replace(/_/g, " ")));
  (list || []).forEach((c, i) => {
    if (!Array.isArray(c) || typeof c[0] !== "string" || !c[0]) { err("coins", id + " coin " + (i + 1) + " is not [file, label]"); return; }
    const k = c[0].replace(/_/g, " ");
    if (seenC.has(k)) warn("coins", id + " repeats " + c[0]); seenC.add(k);
    if (!c[1]) warn("coins", id + " coin " + c[0] + " has no label");
    noteImg({ file: c[0] }, "coin wall " + id);
  });
});

/* ---------- topics ---------- */
const kindKeys = new Set(KINDS.map(k => k.key)), topicIds = new Set();
TOPICS.forEach(t => {
  if (topicIds.has(t.id)) err("topics", "duplicate topic " + t.id); topicIds.add(t.id);
  if (!kindKeys.has(t.kind)) err("topics", t.id + " has unknown kind '" + t.kind + "'");
  (t.ev || []).forEach(e => { if (!byId.has(e)) err("topics", t.id + " lists unknown entry " + e); });
  if (t.kw) { try { new RegExp(t.kw, "i"); } catch (e) { err("topics", t.id + " keyword pattern does not compile: " + e.message); } }
  if (t.lat != null && (!isNum(t.lat) || !isNum(t.lng))) err("topics", t.id + " has bad coordinates");
  const nRefs = (t.refs || []).length;
  (t.refs || []).forEach((r, i) => { if (!r || !r.url || !/^https?:\/\//.test(r.url) || !r.label) err("topics", t.id + " reference " + (i + 1) + " is incomplete"); });
  if (t.kind === "belief") {   // js/beliefs.js
    if (!isNum(t.from) || (t.to != null && !isNum(t.to)) || (t.to != null && t.to < t.from)) err("beliefs", t.id + " needs numeric from/to years");
    if (!isNum(t.order)) err("beliefs", t.id + " has no order");
    if (!(t.sections || []).length) err("beliefs", t.id + " has no sections");
    (t.sections || []).forEach((s, i) => { if (!s.h || !(s.p || []).length) err("beliefs", t.id + " section " + (i + 1) + " needs a heading and text");
      (s.p || []).forEach(p => { if (!/\[\d/.test(p)) warn("beliefs", t.id + " section '" + s.h + "' has a paragraph without a source marker"); }); });
  }
  [].concat(t.body || [], t.summary || [], ...(t.sections || []).map(s => s.p || [])).forEach((p, i) => {
    (String(p).match(/\[(\d+(?:,\s*\d+)*)\]/g) || []).forEach(m => m.replace(/[\[\]]/g, "").split(/,\s*/).forEach(n => {
      if (+n < 1 || +n > nRefs) err("topics", t.id + " paragraph " + (i + 1) + " cites [" + n + "] but has " + nRefs + " references");
    }));
  });
  if (t.img) noteImg(typeof t.img === "string" ? { file: t.img } : t.img, "topic " + t.id);
  (t.gallery || []).forEach(im => noteImg(im, "topic " + t.id));
});

/* ---------- family trees ---------- */
Object.keys(TREES).forEach(k => {
  if (!dynIds.has(k)) err("trees", "tree '" + k + "' matches no dynasty");
  const seen = new Set();
  (function walk(n, depth) {
    if (!n || !n.n) { err("trees", k + ": node without a name"); return; }
    if (n.id && !byId.has(n.id)) err("trees", k + ": " + n.n + " links to unknown entry " + n.id);
    if (n.m && n.m.id && !byId.has(n.m.id)) err("trees", k + ": spouse of " + n.n + " links to unknown entry " + n.m.id);
    if (n.id && n.k) { if (seen.has(n.id)) warn("trees", k + ": " + n.n + " (" + n.id + ") appears twice as a ruler"); seen.add(n.id); }
    if (depth > 60) { err("trees", k + ": tree deeper than 60 levels, a loop?"); return; }
    (n.c || []).forEach(c => walk(c, depth + 1));
  })(TREES[k].root, 0);
});

/* ---------- tours ---------- */
const tourIds = new Set();
TOURS.forEach(t => {
  if (tourIds.has(t.id)) err("tours", "duplicate tour " + t.id); tourIds.add(t.id);
  if (!/^[a-z]+$/.test(t.id)) err("tours", t.id + ": tour ids must be lower-case letters (used in #tour=)");
  (t.steps || []).forEach((s, i) => {
    if (!byId.has(s.ev)) err("tours", t.id + " stop " + (i + 1) + " points to unknown entry " + s.ev);
    if (!s.text || s.text.length < 20) warn("tours", t.id + " stop " + (i + 1) + " has little or no narration");
  });
  if ((t.steps || []).length < 3) warn("tours", t.id + " has fewer than 3 stops");
});

/* ---------- world strip ---------- */
WORLD.forEach(row => {
  let prev = null;
  row.periods.forEach(p => {
    const [n, s, e] = p;
    if (!isNum(s) || !isNum(e) || s >= e) err("world", row.key + ": " + n + " has bad years " + s + " → " + e);
    if (prev && s < prev[2]) err("world", row.key + ": " + n + " overlaps " + prev[0]);
    if (prev && s > prev[2] + 2) warn("world", row.key + ": gap of " + (s - prev[2]) + " years between " + prev[0] + " and " + n);
    prev = p;
  });
});

/* ---------- peoples ---------- */
const peopleIds = new Set(PEOPLES.map(p => p.id));
PGROUPS.forEach(g => (g.ids || []).forEach(id => { if (!peopleIds.has(id)) err("peoples", "group '" + g.key + "' lists unknown people " + id); }));
PEOPLES.forEach(p => {
  (p.related || []).forEach(r => {
    const m = /^(dyn|ppl|ev|topic):(.+)$/.exec(r), kind = m ? m[1] : "", id = m ? m[2] : r;
    const ok = kind === "dyn" ? dynIds.has(id) : kind === "ppl" ? peopleIds.has(id) : kind === "ev" ? byId.has(id) : kind === "topic" ? topicIds.has(id) : (peopleIds.has(id) || byId.has(id));
    if (!ok) err("peoples", p.id + " is related to unknown " + (kind || "id") + " " + id);
  });
  (p.refs || []).forEach((r, i) => { if (!r || !r.url || !r.label) err("peoples", p.id + " reference " + (i + 1) + " is incomplete"); else checkUrl(r.url, p.id + " reference " + (i + 1), "peoples"); });
  [].concat(p.img || []).forEach(im => noteImg(typeof im === "string" ? { file: im } : im, "people " + p.id));
});

/* ---------- Persian interface ---------- */
if (W.HVi18n) {
  ctx.window.HV_LANG = "fa";
  const src = fs.readFileSync(path.join(ROOT, "js", "i18n.js"), "utf8");
  const fa = s => { const m = new RegExp('(?:^|[,{\\s])' + s + ':"([^"]+)"').exec(src); return m && m[1]; };
  ERAS.forEach(e => { if (!fa(e.id)) warn("persian", "era " + e.id + " has no Persian name"); });
  DYN.forEach(d => { if (!fa(d.id)) warn("persian", "dynasty " + d.id + " (" + d.name + ") has no Persian name"); });
  Object.keys(CATS).forEach(c => { if (!fa(c)) warn("persian", "category " + c + " has no Persian name"); });
  WORLD.forEach(r => r.periods.forEach(p => { if (src.indexOf('"' + p[0] + '":') < 0) warn("persian", "world period '" + p[0] + "' has no Persian name"); }));
  TOURS.forEach(t => { if (!t.fa) warn("persian", "tour " + t.id + " has no Persian title"); });
}

/* ---------- images on Commons (optional, network) ---------- */
async function checkImages() {
  const files = [...images.keys()];
  let missing = 0;
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50);
    const url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&titles=" +
      encodeURIComponent(batch.map(f => "File:" + f).join("|"));
    let data = null;
    for (let tries = 0; tries < 6 && !data; tries++) {
      try {
        const r = await fetch(url, { headers: { "User-Agent": "histoviz-data-check/1.0" } });
        if (r.ok) data = await r.json();
      } catch (e) { /* network hiccup: retry */ }
      if (!data) await new Promise(res => setTimeout(res, 4000 * (tries + 1)));   // rate limit: back off
    }
    if (!data) { err("images", "Commons did not answer for files " + (i + 1) + "–" + (i + batch.length)); continue; }
    const norm = {}; (data.query.normalized || []).forEach(n => norm[n.to] = n.from);
    (data.query.pages || []).forEach(p => {
      if (p.missing) { missing++; const f = (norm[p.title] || p.title).replace(/^File:/, ""); err("images", "missing on Commons: " + f + " (used by " + (images.get(f) || "?") + ")"); }
    });
    process.stdout.write("\r  images checked: " + Math.min(i + 50, files.length) + " / " + files.length);
    await new Promise(res => setTimeout(res, 1000));
  }
  process.stdout.write("\n");
  return missing;
}

/* ---------- picture credits from Commons (optional, network) ----------
   node tools/check-data.js --credits   writes js/credits.js: author and licence of every
   image file, as Commons records them, for the captions (CC BY / BY-SA require them). */
async function fetchCredits() {
  const out = path.join(ROOT, "js", "credits.js");
  const old = {};
  try { const m = fs.readFileSync(out, "utf8").match(/window\.IMG_CREDITS = (\{[\s\S]*\});/); if (m) Object.assign(old, JSON.parse(m[1])); } catch (e) {}
  const clean = h => String(h || "").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim();
  const files = [...images.keys()].filter(f => !old[f]);
  const res = Object.assign({}, old);
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50);
    const body = new URLSearchParams({ action: "query", format: "json", formatversion: "2", prop: "imageinfo", iiprop: "extmetadata",
      iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|AttributionRequired", titles: batch.map(f => "File:" + f).join("|") });
    let data = null;
    for (let tries = 0; tries < 6 && !data; tries++) {
      try { const r = await fetch("https://commons.wikimedia.org/w/api.php", { method: "POST", body, headers: { "User-Agent": "histoviz-data-check/1.0" } }); if (r.ok) data = await r.json(); } catch (e) {}
      if (!data) await new Promise(r => setTimeout(r, 5000 * (tries + 1)));
    }
    if (!data) { err("images", "Commons did not answer for credits " + (i + 1) + "–" + (i + batch.length)); continue; }
    const norm = {}; (data.query.normalized || []).forEach(n => norm[n.to] = n.from);
    (data.query.pages || []).forEach(p => {
      const f = (norm[p.title] || p.title).replace(/^File:/, "");
      const m = p.imageinfo && p.imageinfo[0] && p.imageinfo[0].extmetadata; if (!m) return;
      let a = clean(m.Artist && m.Artist.value); if (/^(unspecified|unknown)$/i.test(a)) a = ""; if (a.length > 70) a = a.slice(0, 67).replace(/\s+\S*$/, "") + "…";
      const l = clean(m.LicenseShortName && m.LicenseShortName.value), u = (m.LicenseUrl && m.LicenseUrl.value) || "";
      res[f] = [a, l, u.replace(/^http:/, "https:")];
    });
    process.stdout.write("\r  credits: " + Math.min(i + 50, files.length) + " / " + files.length);
    await new Promise(r => setTimeout(r, 1500));
  }
  process.stdout.write("\n");
  const keep = {}; [...images.keys()].sort().forEach(f => { if (res[f]) keep[f] = res[f]; });
  fs.writeFileSync(out, "/* histoviz — author and licence of each picture, from Wikimedia Commons: file → [author, licence, licence URL].\n" +
    " * Generated by `node tools/check-data.js --credits`; do not edit by hand. Shown in captions by js/credits-ui.js. */\n" +
    "window.IMG_CREDITS = " + JSON.stringify(keep, null, 0).replace(/\],"/g, '],\n"') + ";\n");
  console.log("  wrote js/credits.js (" + Object.keys(keep).length + " files)");
}

/* ---------- Persian overlay (js/fa/*.js) ---------- */
let faCount = 0;
(function () {
  const dir = path.join(ROOT, "js", "fa"); if (!fs.existsSync(dir)) return;
  const fw = {}; const fctx = vm.createContext({ window: fw });
  fs.readdirSync(dir).filter(f => f.endsWith(".js")).forEach(f => {
    try { vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), fctx, { filename: "fa/" + f }); }
    catch (e) { err("persian", "cannot load js/fa/" + f + ": " + e.message); }
  });
  // every translated item must mirror an English one: same keys, arrays no longer than the English
  const mirror = (en, fa, at) => {
    if (fa == null) return;
    if (typeof fa === "string") { faCount++; if (typeof en !== "string") err("persian", at + " has no English counterpart");
      else if (/[يك]/.test(fa)) warn("persian", at + " uses Arabic ي/ك"); return; }
    if (Array.isArray(fa)) { if (!Array.isArray(en)) { err("persian", at + " is an array, the English is not"); return; }
      if (fa.length > en.length) err("persian", at + " has " + fa.length + " items, the English " + en.length);
      fa.forEach((x, i) => mirror(en[i], x, at + "[" + i + "]")); return; }
    if (!en || typeof en !== "object") { err("persian", at + " has no English counterpart"); return; }
    Object.keys(fa).forEach(k => mirror(en[k], fa[k], at + "." + k));
  };
  const byIdOf = (list, key) => Object.fromEntries((list || []).map(o => [o[key || "id"], o]));
  const pairs = [["FA_EV", byIdOf(EV)], ["FA_ENRICH", ENRICH], ["FA_DYNASTIES", byIdOf(DYN)], ["FA_PEOPLES", byIdOf(PEOPLES)],
    ["FA_PEOPLE_GROUPS", byIdOf(PGROUPS, "key")], ["FA_PEOPLES_INTRO", W.PEOPLES_INTRO], ["FA_PEOPLE_PLACES", W.PEOPLE_PLACES],
    ["FA_TOPICS", byIdOf(TOPICS.filter(t => t.kind !== "belief"))], ["FA_BELIEFS", byIdOf(W.BELIEFS)], ["FA_TREES", TREES], ["FA_TOURS", byIdOf(TOURS)], ["FA_COIN_WALL", W.COIN_WALL]];
  pairs.forEach(([name, en]) => { if (fw[name]) mirror(en, fw[name], name); });
  const missing = EV.filter(v => !(fw.FA_EV || {})[v.id]).map(v => v.id);
  if (fw.FA_EV && missing.length) warn("persian", missing.length + " entries have no Persian title yet: " + missing.slice(0, 8).join(", "));
  const noBody = Object.keys(ENRICH).filter(id => ENRICH[id].body && !((fw.FA_ENRICH || {})[id] || {}).body);
  if (fw.FA_ENRICH && noBody.length) warn("persian", noBody.length + " articles have no Persian text yet: " + noBody.slice(0, 8).join(", "));
})();

(async () => {
  console.log("histoviz data check — " + EV.length + " entries, " + Object.keys(ENRICH).length + " enriched, " +
    DYN.length + " dynasties, " + TOPICS.length + " topic pages, " + Object.keys(TREES).length + " trees, " +
    TOURS.length + " tours, " + images.size + " image files, " + faCount + " Persian strings");
  if (!process.argv.includes("--credits")) {
    const cw = {}; try { vm.runInContext(fs.readFileSync(path.join(ROOT, "js", "credits.js"), "utf8"), vm.createContext({ window: cw })); } catch (e) {}
    const nocr = [...images.keys()].filter(f => !(cw.IMG_CREDITS || {})[f]);
    if (nocr.length) warn("images", nocr.length + " picture(s) have no author/licence yet; run node tools/check-data.js --credits: " + nocr.slice(0, 5).join(", "));
  }
  if (process.argv.includes("--images")) await checkImages();
  if (process.argv.includes("--credits")) await fetchCredits();
  const show = (list, mark, limit) => { list.slice(0, limit).forEach(l => console.log("  " + mark + " " + l)); if (list.length > limit) console.log("  … and " + (list.length - limit) + " more"); };
  if (warns.length) { console.log("\nWarnings (" + warns.length + "):"); show(warns, "!", process.argv.includes("--all") ? 1e9 : 40); }
  if (errors.length) { console.log("\nErrors (" + errors.length + "):"); show(errors, "✗", 1e9); }
  console.log("\n" + (errors.length ? "✗ " + errors.length + " error(s)" : "✓ no errors") + ", " + warns.length + " warning(s)");
  process.exit(errors.length ? 1 : 0);
})();
