/* Merge the PDF-sources research on dynasties, peoples and beliefs (verified workflow results).
   Usage: node tools/merge-topic-sources.js <results.json> "<block comment>"
   Appends a patch block to js/dynasties.js, js/peoples.js, js/beliefs.js and their Persian files in js/fa/,
   only for items the fact-checker passed, and adds the sources read to research/sources/atlas-pdfs/SOURCES.csv.
   Proposed corrections to other fields are printed for review, not applied. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const [file, note] = process.argv.slice(2);
const unent = t => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '\\"').replace(/&#39;/g, "'");
const waves = JSON.parse(unent(fs.readFileSync(file, "utf8"))).filter(Boolean);
const KIND = {
  dynasty: { file: "dynasties.js", arr: "DYNASTIES", fa: "FA_DYNASTIES", en: ["body", "refs"], faKeys: ["body"] },
  people: { file: "peoples.js", arr: "PEOPLES", fa: "FA_PEOPLES", en: ["lead", "episodes", "refs"], faKeys: ["lead", "episodes"] },
  belief: { file: "beliefs.js", arr: "BELIEFS", fa: "FA_BELIEFS", en: ["summary", "sections", "refs"], faKeys: ["summary", "sections"] }
};
const fixFa = v => typeof v === "string" ? v.replace(/ي/g, "ی").replace(/ك/g, "ک") : Array.isArray(v) ? v.map(fixFa) :
  v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixFa(x)])) : v;
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o && o[k] != null).map(k => [k, o[k]]));
const out = {}, srcs = new Map(), used = new Map();
for (const w of waves) {
  for (const e of w.entries || []) {
    const K = KIND[e.kind];
    if (!K || e.status !== "improved" || !/^(ok|fixed)$/.test(e.verdict || "")) continue;
    const en = pick(e.en, K.en); if (!Object.keys(en).length) continue;
    if (en.refs) en.refs = en.refs.map(r => { if (typeof r !== "string") return r; const i = r.lastIndexOf(" | "); return { label: r.slice(0, i), url: r.slice(i + 3) }; });
    (out[e.kind] = out[e.kind] || { en: {}, fa: {} }).en[e.id] = en;
    const fa = fixFa(pick(e.fa, K.faKeys)); if (Object.keys(fa).length) out[e.kind].fa[e.id] = fa;
    for (const f of e.facts || []) { if (!used.has(f.sourceKey)) used.set(f.sourceKey, new Set()); used.get(f.sourceKey).add(e.kind + ":" + e.id); }
    for (const c of e.corrections || []) console.log("correction " + e.kind + " " + e.id + ": " + c);
  }
  for (const s of w.sources || []) srcs.set(s.key, s);
}
const body = obj => Object.keys(obj).map(id => " " + JSON.stringify(id) + ":" + JSON.stringify(obj[id])).join(",\n");
for (const kind of Object.keys(out)) {
  const K = KIND[kind], o = out[kind];
  fs.appendFileSync(path.join(ROOT, "js", K.file), "\n/* " + note + " */\n(function (P) {\n  Object.keys(P).forEach(function (id) { var o = (window." + K.arr +
    " || []).filter(function (x) { return x.id === id; })[0]; if (o) Object.keys(P[id]).forEach(function (k) { o[k] = P[id][k]; }); });\n})({\n" + body(o.en) + "\n});\n");
  if (Object.keys(o.fa).length) fs.appendFileSync(path.join(ROOT, "js", "fa", K.file), "\n/* " + note + " */\n(function (P) {\n  Object.keys(P).forEach(function (id) { var o = window." + K.fa +
    "[id] || (window." + K.fa + "[id] = {}); Object.keys(P[id]).forEach(function (k) { o[k] = P[id][k]; }); });\n})({\n" + body(o.fa) + "\n});\n");
  console.log(kind + ": " + Object.keys(o.en).length + " pages, " + Object.keys(o.fa).length + " Persian");
}
const csv = path.join(ROOT, "research/sources/atlas-pdfs/SOURCES.csv");
const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
const have = fs.readFileSync(csv, "utf8");
const rows = [...srcs.values()].filter(s => used.has(s.key) && have.indexOf(q(s.key)) < 0)
  .map(s => [s.key, s.url, s.title, s.author, s.year, s.kind, s.licence, s.sha256, s.pages, [...used.get(s.key)].join(" ")].map(q).join(","));
fs.writeFileSync(csv, have + rows.map(r => r + "\n").join(""));
console.log(rows.length + " new sources");
