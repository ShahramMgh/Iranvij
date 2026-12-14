/* ============================================================
   IranVij — the dialect glossary, read for the open data API
   (tools/build-api.js writes its files, tools/api-server.js searches it).

   Reads what research/pre-iranian-layers/scripts/build_glossary.py made:
     data/glossary/index.json   dialects, categories, meanings
     data/glossary/m/XX.json    the forms of each meaning
   Meanings are in Persian, as the books give them; forms are as each book prints them,
   with the book and page. Dialects get a stable id made from their name (taleshi-khoshabar).
   ============================================================ */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const DIR = path.join(ROOT, "research", "pre-iranian-layers", "data", "glossary");
const SITE = "https://iranvij.satrap.cloud";

const READINGS = {
  image: "read from the page image of the book",
  both: "read by OCR; the Latin and Persian-script spellings agree",
  ocr: "read by OCR only, not checked",
  fixed: "an OCR misreading corrected on review; the OCR reading is kept as ocrForm",
  doubt: "the review could not tell whether the OCR reading is right"
};

const slug = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// the same folding as the glossary page (js/glossary.js): spelling marks and Arabic letter shapes do not count
const fold = s => String(s || "").toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ً-ْٰ‌‎‏]/g, "")
  .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ː:]/g, "").replace(/ʔ/g, "?");

const sourceFiles = () => [path.join(DIR, "index.json")];

function load() {
  const I = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8"));
  const cats = I.categories;
  const catName = new Map(cats.map(c => [c.id, c]));
  const dialects = I.dialects.map(d => ({
    id: slug(d.id), name: d.id,
    book: { id: d.book, title: d.title, author: d.author, year: d.year },
    place: d.place || null, lat: d.lat ?? null, lng: d.lon ?? null, precision: d.precision || null, geonames: d.geonames || null,
    group: d.group || null, note: d.note || null, area: (d.area || []).map(a => ({ lat: a[0], lng: a[1], name: a[2] })),
    wordCount: d.entries, checked: d.checked,
    page: SITE + "/glossary-dialect.html?d=" + encodeURIComponent(d.id)
  }));
  const byName = new Map(dialects.map(d => [d.name, d]));
  // shared meanings with each other dialect, by id
  I.dialects.forEach((d, n) => {
    dialects[n].shared = Object.entries(d.shared || {}).map(([k, c]) => ({ dialect: dialects[+k].id, meanings: c }));
  });

  const meanings = new Map();
  for (const f of fs.readdirSync(path.join(DIR, "m"))) {
    if (!/\.json$/.test(f)) continue;
    const sh = JSON.parse(fs.readFileSync(path.join(DIR, "m", f), "utf8"));
    for (const [id, m] of Object.entries(sh)) {
      meanings.set(id, {
        id, meaning: m.fa, category: m.cat,
        forms: m.forms.map(x => {
          const d = byName.get(x.d);
          const o = { dialect: d ? d.id : slug(x.d), dialectName: x.d, form: x.f, script: x.s || null,
            book: x.b, printedPage: x.p || null, reading: x.c };
          if (x.o) o.ocrForm = x.o;
          if (x.n) o.fullMeaning = x.n;
          return o;
        })
      });
    }
  }
  // the order of the glossary: meanings found in most dialects first
  const list = I.meanings.map(r => {
    const m = meanings.get(r[0]);
    const o = { id: r[0], meaning: r[1], category: r[2], dialectCount: r[3], formCount: r[4],
      dialects: r[5].map(n => dialects[n].id), page: SITE + "/glossary-word.html?m=" + r[0] };
    if (m) { m.dialectCount = r[3]; m.formCount = r[4]; m.page = o.page; m.categoryName = catName.get(r[2]) || null; }
    return o;
  });
  // words of each dialect
  const words = new Map(dialects.map(d => [d.id, []]));
  for (const r of list) for (const x of meanings.get(r.id).forms) {
    const w = words.get(x.dialect); if (!w) continue;
    const o = { meaning: r.id, meaningText: r.meaning, category: r.category, form: x.form, script: x.script, printedPage: x.printedPage, reading: x.reading };
    if (x.ocrForm) o.ocrForm = x.ocrForm;
    w.push(o);
  }
  for (const w of words.values()) w.sort((a, b) => a.meaningText.localeCompare(b.meaningText, "fa"));
  return {
    dialects, categories: cats, readings: READINGS, list, meanings, words,
    counts: { dialects: dialects.length, meanings: list.length, forms: list.reduce((s, r) => s + r.formCount, 0),
      sharedMeanings: list.filter(r => r.dialectCount > 1).length }
  };
}

module.exports = { load, fold, slug, sourceFiles, READINGS };
