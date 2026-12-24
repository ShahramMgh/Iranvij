/* Add new atlas entries written from scholarly documents (verified workflow results).
   Usage: node tools/merge-new-entries.js <results.json> "<block comment>"
   Takes entries with status "new" that the fact-checker passed, gives them the next free ids, inserts them
   into window.EV in js/data.js, and appends their article (js/enrich.js), Persian titles and summaries
   (js/fa/ev.js) and Persian article (js/fa/enrich.js); adds the sources to research/sources/atlas-pdfs/SOURCES.csv. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const [file, note] = process.argv.slice(2);
const unent = t => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '\\"').replace(/&#39;/g, "'");
const waves = JSON.parse(unent(fs.readFileSync(file, "utf8"))).filter(Boolean);
const dataFile = path.join(ROOT, "js/data.js"), src = fs.readFileSync(dataFile, "utf8");
const win = {}; win.window = win; vm.runInNewContext(src, win);
const ERAS = Object.fromEntries(win.ERAS.map(e => [e.id, e])), ids = new Set(win.EV.map(e => e.id).concat(Object.keys(win.EV_ALIAS || {})));
const titles = new Set(win.EV.map(e => e.t.toLowerCase()));
let next = Math.max(...[...ids].map(i => +i.slice(1))) + 1;
const fa = s => typeof s === "string" ? s.replace(/ي/g, "ی").replace(/ك/g, "ک") : Array.isArray(s) ? s.map(fa) : s;
const lines = [], en = {}, faEv = {}, faEn = {}, srcs = new Map(), used = new Map(), skipped = [];
for (const w of waves) {
  for (const s of w.sources || []) srcs.set(s.key, s);
  for (const e of w.entries || []) {
    const v = e.ev || {};
    if (e.status !== "new" || !/^(ok|fixed)$/.test(e.verdict || "")) { skipped.push(e.name + " (" + e.status + (e.coveredBy ? " " + e.coveredBy : "") + ", " + (e.verdict || "-") + ")"); continue; }
    const why = !ERAS[v.e] ? "era " + v.e : !win.CATS[v.c] ? "category " + v.c : typeof v.y !== "number" ? "no year" :
      v.y < ERAS[v.e].start - 1 || v.y > ERAS[v.e].end + 1 ? "year " + v.y + " outside era " + v.e : !(v.lat && v.lng) ? "no pin" :
      titles.has(String(v.t).toLowerCase()) ? "title already used" : !(e.body_en || []).length ? "no article" : "";
    if (why) { skipped.push(e.name + " (" + why + ")"); continue; }
    const id = "e" + String(next++).padStart(3, "0"); ids.add(id); titles.add(String(v.t).toLowerCase());
    const o = { id, e: v.e, y: v.y, lat: +(+v.lat).toFixed(2), lng: +(+v.lng).toFixed(2), d: v.d, t: v.t, p: v.p, x: v.x, c: v.c };
    if (v.db) o.db = 1;
    lines.push(" {" + Object.entries(o).map(([k, x]) => k + ":" + JSON.stringify(x)).join(",") + "}");
    en[id] = { body: e.body_en, refs: e.refs || [], related: (e.related || []).filter(r => ids.has(r) || win.EV.some(x => x.id === r)) };
    if (e.fa) faEv[id] = fa(Object.fromEntries(["t", "p", "x", "d"].filter(k => e.fa[k]).map(k => [k, e.fa[k]])));
    if ((e.body_fa || []).length === e.body_en.length) faEn[id] = { body: fa(e.body_fa) };
    for (const f of e.facts || []) { if (!used.has(f.sourceKey)) used.set(f.sourceKey, new Set()); used.get(f.sourceKey).add(id); }
  }
}
if (lines.length) {
  const start = src.indexOf("window.EV = ["), end = src.indexOf("\n];", start);
  fs.writeFileSync(dataFile, src.slice(0, end) + ",\n/* " + note + " */\n" + lines.join(",\n") + src.slice(end));
  const block = (name, obj) => "\n/* " + note + " */\n(function (P) {\n  Object.keys(P).forEach(function (id) { var o = window." + name + "[id] || (window." + name +
    "[id] = {}); Object.keys(P[id]).forEach(function (k) { o[k] = P[id][k]; }); });\n})({\n" + Object.keys(obj).map(id => " " + JSON.stringify(id) + ":" + JSON.stringify(obj[id])).join(",\n") + "\n});\n";
  fs.appendFileSync(path.join(ROOT, "js/enrich.js"), block("ENRICH", en));
  if (Object.keys(faEv).length) fs.appendFileSync(path.join(ROOT, "js/fa/ev.js"), block("FA_EV", faEv));
  if (Object.keys(faEn).length) fs.appendFileSync(path.join(ROOT, "js/fa/enrich.js"), block("FA_ENRICH", faEn));
}
const csv = path.join(ROOT, "research/sources/atlas-pdfs/SOURCES.csv"), q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
const have = fs.readFileSync(csv, "utf8");
const rows = [...srcs.values()].filter(s => used.has(s.key) && have.indexOf(q(s.key)) < 0)
  .map(s => [s.key, s.url, s.title, s.author, s.year, s.kind, s.licence, s.sha256, s.pages, [...used.get(s.key)].join(" ")].map(q).join(","));
fs.writeFileSync(csv, have + rows.map(r => r + "\n").join(""));
console.log(lines.length + " new entries (" + (lines.length ? lines[0].slice(6, 10) + "…" + lines[lines.length - 1].slice(6, 10) : "-") + "), " +
  Object.keys(faEv).length + " Persian, " + rows.length + " new sources");
skipped.forEach(s => console.log("skipped: " + s));
