#!/usr/bin/env node
/* ============================================================
   IranVij — the open data API, as ready-made JSON files.

     node tools/build-api.js [outdir]      (default: the repository root)

   Writes api/v1/… (English) and api/v1/fa/… (Persian):
     index.json                    what is here, counts, licence, the list of endpoints
     entries.json                  every entry, short form; entries.geojson the same as map points
     entries/<id>.json             one entry with its full article, sources, related entries, pictures
     dynasties.json, dynasties/<id>.json   with their rulers
     beliefs.json, beliefs/<id>.json
     peoples.json, peoples/<id>.json
     eras.json, categories.json
     festivals.json, festivals/<id>.json, calendar.json (this Iranian year and the next, with Gregorian dates)
     facts.json, facts/<id>.json
   and the dialect glossary, once (its meanings are in Persian in both languages), under api/v1/glossary/:
     index.json, categories.json, dialects.json, dialects.geojson, dialects/<id>.json,
     meanings.json, meanings/<id>.json
   Search and filters (/api/v1/search, /api/v1/entries?year=…, /api/v1/glossary/search) are answered by tools/api-server.js.
   The server builds these files on each deploy (deploy/deploy.sh); they are not kept in git.
   The page that documents all of it is api.html.
   ============================================================ */
"use strict";
const fs = require("fs"), path = require("path");
const atlas = require("./lib/atlas");
const glossary = require("./lib/glossary");
const fest = require("./lib/festivals");
const OUT = path.resolve(process.argv[2] || atlas.ROOT);
const { SITE, LICENCE } = atlas;
const A = atlas.load();
const built = new Date().toISOString();

const ENDPOINTS = [
  ["GET /api/v1/", "This list (index.json)"],
  ["GET /api/v1/entries.json", "Every entry, short form"],
  ["GET /api/v1/entries.geojson", "Every entry as a GeoJSON point"],
  ["GET /api/v1/entries/{id}.json", "One entry with its full article, sources and pictures"],
  ["GET /api/v1/entries?year=&from=&to=&era=&category=&dynasty=&near=lat,lng&km=&debated=&limit=&offset=", "Entries filtered (live)"],
  ["GET /api/v1/search?q=", "Search entries, dynasties, beliefs and peoples in any spelling, English or Persian (live)"],
  ["GET /api/v1/year/{year}", "What was going on in a year: period, ruling dynasties, beliefs, nearby entries; BCE years are negative (live)"],
  ["GET /api/v1/random", "One entry at random, optionally ?category= (live)"],
  ["GET /api/v1/dynasties.json", "Every dynasty, with its rulers' ids"],
  ["GET /api/v1/dynasties/{id}.json", "One dynasty with its history, pictures and rulers"],
  ["GET /api/v1/beliefs.json", "Every belief, short form"],
  ["GET /api/v1/beliefs/{id}.json", "One belief in full"],
  ["GET /api/v1/peoples.json", "Every people and language, short form"],
  ["GET /api/v1/peoples/{id}.json", "One people in full, with its homeland outline"],
  ["GET /api/v1/eras.json", "The periods"],
  ["GET /api/v1/categories.json", "The categories of entries"],
  ["GET /api/v1/festivals.json", "Every festival of the Iranian year, short form"],
  ["GET /api/v1/festivals/{id}.json", "One festival in full: origins, customs, what is debated, pictures, sources, related pages"],
  ["GET /api/v1/calendar.json", "Every festival with its Gregorian date in this Iranian year and the next"],
  ["GET /api/v1/calendar/{year}", "The same for any Iranian (Solar Hijri) year, e.g. /api/v1/calendar/1406 (live)"],
  ["GET /api/v1/facts.json", "Every fact about Iran, with its sources"],
  ["GET /api/v1/facts/{id}.json", "One fact"],
  ["GET /api/v1/facts/today", "The fact of the day, as on the home page (live)"],
  ["GET /api/v1/glossary/", "The dialect glossary: counts, categories, what the reading labels mean"],
  ["GET /api/v1/glossary/dialects.json", "Every dialect, with its book and map point"],
  ["GET /api/v1/glossary/dialects.geojson", "Every dialect as a GeoJSON point"],
  ["GET /api/v1/glossary/dialects/{id}.json", "One dialect with all its words"],
  ["GET /api/v1/glossary/meanings.json", "Every meaning (in Persian), with the dialects that have a word for it"],
  ["GET /api/v1/glossary/meanings/{id}.json", "One meaning with its word in each dialect, book and page"],
  ["GET /api/v1/glossary/search?q=&dialect=&category=&min=&limit=&offset=", "Search the glossary by Persian meaning or by word, in Latin or Persian script (live)"],
  ["Persian", "Put fa/ after /api/v1/ for the ready-made files (e.g. /api/v1/fa/entries.json); add ?lang=fa to the live ones"]
].map(([path, what]) => ({ path, what }));

let files = 0;
function write(rel, data, lang, extra) {
  const meta = Object.assign({ lang, licence: LICENCE, source: SITE, docs: SITE + "/api.html", built }, extra || {});
  const body = JSON.stringify(Object.assign({ meta }, { data }));
  const p = path.join(OUT, "api", "v1", lang === "fa" && !rel.startsWith("glossary/") ? "fa" : "", rel);   // the glossary has one set of files
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, body);
  files++;
}
const pick = (o, keys) => keys.reduce((r, k) => (r[k] = o[k], r), {});

for (const lang of ["en", "fa"]) {
  const S = A[lang];
  const byId = new Map(S.entries.map(e => [e.id, e]));
  const brief = id => { const e = byId.get(id); return e ? { id, title: e.title, date: e.date, year: e.year } : { id }; };
  const counts = { entries: S.entries.length, dynasties: S.dynasties.length, beliefs: S.beliefs.length, peoples: S.peoples.length, eras: S.eras.length, categories: S.categories.length,
    festivals: fest.load().festivals.length, facts: fest.load().facts.length };

  write("index.json", { name: "IranVij — The Iranian Heritage", version: "v1", counts, endpoints: ENDPOINTS }, lang);
  write("eras.json", S.eras, lang, { count: S.eras.length });
  write("categories.json", S.categories, lang, { count: S.categories.length });

  const short = S.entries.map(e => atlas.entryOut(e, false));
  write("entries.json", short, lang, { count: short.length });
  write("entries.geojson", {
    type: "FeatureCollection",
    features: short.map(e => ({ type: "Feature", id: e.id, geometry: { type: "Point", coordinates: [e.lng, e.lat] },
      properties: pick(e, ["id", "title", "date", "year", "place", "era", "eraName", "category", "categoryName", "dynasty", "debated", "page"]) }))
  }, lang, { count: short.length });
  S.entries.forEach(e => {
    const o = atlas.entryOut(e, true);
    o.related = o.related.map(brief);
    write("entries/" + e.id + ".json", o, lang);
  });

  write("dynasties.json", S.dynasties.map(d => Object.assign(pick(d, ["id", "name", "group", "era", "years", "start", "end", "capital", "color", "rulers", "atlas"]),
    { picture: d.picture || d.map || d.coins[0] || null })), lang, { count: S.dynasties.length });
  S.dynasties.forEach(d => write("dynasties/" + d.id + ".json", Object.assign({}, d, { rulers: d.rulers.map(brief) }), lang));

  write("beliefs.json", S.beliefs.map(b => pick(b, ["id", "name", "subtitle", "span", "from", "to", "living", "startUncertain", "color", "summary", "picture", "page"])), lang, { count: S.beliefs.length });
  S.beliefs.forEach(b => write("beliefs/" + b.id + ".json", Object.assign({}, b, { entries: b.entries.map(brief) }), lang));

  write("peoples.json", S.peoples.map(p => pick(p, ["id", "name", "nameFa", "family", "branch", "status", "language", "languageStatus", "span", "since", "color", "labelAt", "summary", "picture", "atlas"])), lang, { count: S.peoples.length });
  S.peoples.forEach(p => write("peoples/" + p.id + ".json", p, lang));

  /* festivals, their calendar, and the facts */
  const FX = fest.load(), FL = fest.local(FX.festivals, lang), FA = fest.local(FX.facts, lang);
  write("festivals.json", FL.map(f => Object.assign(pick(f, ["id", "name", "fa", "sub", "month", "day", "days", "eve", "greg", "kind", "named_for", "summary"]),
    { picture: f.img || null, page: SITE + "/festival.html?id=" + f.id })), lang, { count: FL.length });
  FL.forEach(f => write("festivals/" + f.id + ".json", Object.assign({}, f, { page: SITE + "/festival.html?id=" + f.id }), lang));
  const y = fest.thisYear();
  write("calendar.json", [fest.calendar(FX.festivals, y, lang), fest.calendar(FX.festivals, y + 1, lang)], lang);
  write("facts.json", FA.map(f => Object.assign({}, f, { page: SITE + "/facts.html#" + f.id })), lang, { count: FA.length });
  FA.forEach(f => write("facts/" + f.id + ".json", Object.assign({}, f, { page: SITE + "/facts.html#" + f.id }), lang));
}
/* ---------- the dialect glossary: one set of files, the same in both languages ---------- */
const G = glossary.load();
const GNOTE = "Meanings are in Persian. Words are as printed in the book named in each record; cite the book and page. " +
  "What the reading labels mean: /api/v1/glossary/";
const gw = (rel, data, extra) => write("glossary/" + rel, data, "fa", Object.assign({ note: GNOTE }, extra || {}));
write("glossary/index.json", { name: "IranVij dialect glossary", counts: G.counts, categories: G.categories, readings: G.readings,
  endpoints: ENDPOINTS.filter(e => /glossary/.test(e.path)) }, "fa");
gw("categories.json", G.categories, { count: G.categories.length });
const dShort = d => pick(d, ["id", "name", "book", "place", "lat", "lng", "precision", "geonames", "group", "wordCount", "checked", "page"]);
gw("dialects.json", G.dialects.map(dShort), { count: G.dialects.length });
gw("dialects.geojson", { type: "FeatureCollection", features: G.dialects.filter(d => d.lat != null).map(d => ({ type: "Feature", id: d.id,
  geometry: { type: "Point", coordinates: [d.lng, d.lat] }, properties: pick(d, ["id", "name", "place", "precision", "group", "wordCount", "page"]) })) },
  { count: G.dialects.length });
G.dialects.forEach(d => gw("dialects/" + d.id + ".json", Object.assign({}, d, { words: G.words.get(d.id) }), { count: d.wordCount }));
gw("meanings.json", G.list, { count: G.list.length });
G.meanings.forEach(m => gw("meanings/" + m.id + ".json", m));

console.log("api: " + files + " files in " + path.join(OUT, "api", "v1"));
