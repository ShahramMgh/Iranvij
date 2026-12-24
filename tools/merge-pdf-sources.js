/* Merge a wave of the PDF-sources research (verified workflow results) into the atlas.
   Usage: node tools/merge-pdf-sources.js <results.json> "<block comment>"
   Appends one patch block to js/enrich.js (body, refs) and js/fa/enrich.js (body), only for entries the
   fact-checker passed (verdict ok or fixed), and adds the sources read to research/sources/atlas-pdfs/SOURCES.csv.
   Proposed corrections to dates, places and summaries are printed for review, not applied. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const [file, note] = process.argv.slice(2);
const unent = t => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '\\"').replace(/&#39;/g, "'");
const waves = JSON.parse(unent(fs.readFileSync(file, "utf8"))).filter(Boolean);
const en = {}, fa = {}, srcs = new Map(), used = new Map();
for (const w of waves) {
  for (const e of w.entries || []) {
    if (e.status !== "improved" || !/^(ok|fixed)$/.test(e.verdict || "") || !(e.body_en || []).length) continue;
    en[e.id] = { body: e.body_en, refs: e.refs };
    if ((e.body_fa || []).length === e.body_en.length) fa[e.id] = { body: e.body_fa.map(s => s.replace(/ي/g, "ی").replace(/ك/g, "ک")) };
    for (const f of e.facts || []) { if (!used.has(f.sourceKey)) used.set(f.sourceKey, new Set()); used.get(f.sourceKey).add(e.id); }
    for (const c of e.corrections || []) console.log("correction " + e.id + ": " + c);
  }
  for (const s of w.sources || []) srcs.set(s.key, s);
}
const block = (name, obj) => "\n/* " + note + " */\n(function (P) {\n  Object.keys(P).forEach(function (id) { var o = window." + name +
  "[id] || (window." + name + "[id] = {}); Object.keys(P[id]).forEach(function (k) { o[k] = P[id][k]; }); });\n})({\n" +
  Object.keys(obj).map(id => " " + JSON.stringify(id) + ":" + JSON.stringify(obj[id])).join(",\n") + "\n});\n";
if (Object.keys(en).length) fs.appendFileSync(path.join(ROOT, "js/enrich.js"), block("ENRICH", en));
if (Object.keys(fa).length) fs.appendFileSync(path.join(ROOT, "js/fa/enrich.js"), block("FA_ENRICH", fa));
const csv = path.join(ROOT, "research/sources/atlas-pdfs/SOURCES.csv");
fs.mkdirSync(path.dirname(csv), { recursive: true });
const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
const have = fs.existsSync(csv) ? fs.readFileSync(csv, "utf8") : "key,url,title,author,year,kind,licence,sha256,pages,entries\n";
const rows = [...srcs.values()].filter(s => used.has(s.key) && have.indexOf(q(s.key)) < 0)
  .map(s => [s.key, s.url, s.title, s.author, s.year, s.kind, s.licence, s.sha256, s.pages, [...used.get(s.key)].join(" ")].map(q).join(","));
fs.writeFileSync(csv, have + rows.map(r => r + "\n").join(""));
console.log(Object.keys(en).length + " articles, " + Object.keys(fa).length + " Persian, " + rows.length + " new sources");
