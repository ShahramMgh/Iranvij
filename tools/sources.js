#!/usr/bin/env node
/* histoviz — the list of sources to find (js/sources-data.js), shown on sources.html.
   Reads research/sources/sources.json (maps, atlases, books, articles), the dialect
   dictionaries of research/sources/dialect-dictionaries-*.tsv (each from a published
   list, named in SRC below), and marks the books already in our library
   (research/pre-iranian-layers/data/dialect-books.csv) by the ids in HAVE.
   Usage: node tools/sources.js   (from the repository root) */
"use strict";
const fs = require("fs");
const OUT = "js/sources-data.js";
const SRC = { "dialect-dictionaries-rostambeik-2025.tsv": "rostambeik-shiraj-2025" };
/* row number in the tsv (1 = first book) → library id; "?" when the edition may differ */
const HAVE = { 171: "davani", 119: "shushtari-wordlist", 302: "bakhtiari-chaharlang", 245: "sirjan", 244: "bardsir",
  242: "gughar", 180: "qasran", 329: "mazandarani-wordlist?", 14: "azari-anarjani?" };
/* the paper's language labels, grouped: first matching word → group */
const GROUPS = [
  ["عمومی", "general", "General, several dialects", "فراگیر، چند گویش"], ["غرب ایران", "general", "General, several dialects", "فراگیر، چند گویش"],
  ["آذری", "azari", "Azari and Turkic", "آذری و ترکی"], ["ترکی", "azari", "Azari and Turkic", "آذری و ترکی"],
  ["کردی", "kurdish", "Kurdish", "کردی"], ["هورامی", "kurdish", "Kurdish", "کردی"],
  ["لکی", "laki", "Laki", "لکی"], ["لری", "lori", "Lori and Bakhtiari", "لری و بختیاری"],
  ["تالشی", "talyshi", "Talyshi", "تالشی"], ["تاتی", "tati", "Tati", "تاتی"], ["وفسی", "tati", "Tati", "تاتی"],
  ["گیلکی", "gilaki", "Gilaki", "گیلکی"], ["گیلگی", "gilaki", "Gilaki", "گیلکی"], ["گیلان", "gilaki", "Gilaki", "گیلکی"],
  ["مازندران", "mazandarani", "Mazandarani", "مازندرانی"], ["گرگان", "mazandarani", "Mazandarani", "مازندرانی"],
  ["سمنان", "semnani", "Semnani", "سمنانی"], ["طالقانی", "central", "Central and Tehran", "مرکزی و تهران"],
  ["تهرونی", "central", "Central and Tehran", "مرکزی و تهران"], ["قصرانی", "central", "Central and Tehran", "مرکزی و تهران"],
  ["قزوینی", "central", "Central and Tehran", "مرکزی و تهران"], ["قمی", "central", "Central and Tehran", "مرکزی و تهران"],
  ["راجی", "central", "Central and Tehran", "مرکزی و تهران"], ["اصفهان", "isfahan", "Isfahan", "اصفهان"],
  ["یزد", "yazd", "Yazd and the Zoroastrians", "یزد و زرتشتیان"], ["زرتشتیان", "yazd", "Yazd and the Zoroastrians", "یزد و زرتشتیان"],
  ["زردشتیان", "yazd", "Yazd and the Zoroastrians", "یزد و زرتشتیان"], ["خراسان", "khorasan", "Khorasan", "خراسان"],
  ["سیستانی", "sistani", "Sistani", "سیستانی"], ["بلوچی", "balochi", "Balochi", "بلوچی"], ["براهویی", "other", "Other languages", "زبان‌های دیگر"],
  ["پشتو", "other", "Other languages", "زبان‌های دیگر"], ["عربی", "other", "Other languages", "زبان‌های دیگر"],
  ["گرجی", "other", "Other languages", "زبان‌های دیگر"], ["سلماسی", "other", "Other languages", "زبان‌های دیگر"],
  ["سرزه", "kerman", "Kerman", "کرمان"], ["کرمان", "kerman", "Kerman", "کرمان"], ["پارس", "fars", "Fars", "پارس"],
  ["بوشهر", "bushehr", "Bushehr", "بوشهر"], ["خوزستان", "khuzestan", "Khuzestan", "خوزستان"], ["هرمزگان", "hormozgan", "Hormozgan", "هرمزگان"]
];

const j = JSON.parse(fs.readFileSync("research/sources/sources.json", "utf8"));
const lib = new Set(fs.readFileSync("research/pre-iranian-layers/data/dialect-books.csv", "utf8").split("\n").slice(1).map(l => l.split(",")[0]).filter(Boolean));
const books = [];
for (const f of Object.keys(SRC)) {
  const rows = fs.readFileSync("research/sources/" + f, "utf8").trim().split("\n").slice(1).map(l => l.split("\t"));
  rows.forEach((r, i) => {
    const [title, lang, year, author, pub] = r.map(s => (s || "").trim());
    const head = lang.split(/[\s\/،-]+/)[0], g = GROUPS.find(x => head.indexOf(x[0].split(" ")[0]) === 0);
    if (!g) throw new Error(f + " row " + (i + 1) + ": no group for «" + lang + "»");
    const b = { n: i + 1, t: title, l: lang, g: g[1], y: +year || null, a: author, p: pub, src: SRC[f] };
    const h = HAVE[i + 1];
    if (h) { const id = h.replace("?", ""); if (!lib.has(id)) throw new Error("library id not found: " + id); b.have = id; if (h.endsWith("?")) b.maybe = 1; }
    const k = [title, author, year].join("|"), twin = books.find(x => [x.t, x.a, x.y].join("|") === k);
    if (twin) { twin.dup = (twin.dup || 1) + 1; return; }
    books.push(b);
  });
}
const groups = {}; GROUPS.forEach(g => { groups[g[1]] = { en: g[2], fa: g[3] }; });
fs.writeFileSync(OUT, "/* histoviz — sources to find. Written by tools/sources.js from research/sources/; do not edit. */\n" +
  "window.HV_SOURCES = " + JSON.stringify({ items: j.items, groups, books }) + ";\n");
console.log("sources: " + j.items.length + " items, " + books.length + " dictionaries (" + books.filter(b => b.have).length + " in the library) → " + OUT);
