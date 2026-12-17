#!/usr/bin/env node
/* ============================================================
   IranVij — the live part of the API: search and filters.

     node tools/api-server.js [port]        (default 8080)

   Answers the questions the ready-made files (tools/build-api.js) cannot:
     /api/v1/search?q=shush                    entries, dynasties, beliefs and peoples, any spelling
     /api/v1/entries?year=-500&category=state  entries filtered (year, from, to, era, category, dynasty,
                                               near=lat,lng with km, debated, limit, offset)
     /api/v1/year/-330                         what was going on in a year
     /api/v1/random                            one entry at random
     /api/v1/glossary/search?q=خواهر           the dialect glossary, by Persian meaning or by word (dialect, category,
                                               min = found in at least that many dialects, limit, offset)
     /api/v1/calendar/1406                     the festivals with their Gregorian dates in an Iranian year
     /api/v1/facts/today                       the fact of the day, as on the home page
     /api/v1/health
   Every answer takes ?lang=fa for Persian. No dependencies: plain Node. It reads the data from the
   repository it runs in and reloads it when a deploy changes the files. On the server it runs in the
   "iranvij-api" container behind the site's nginx (deploy/site-iranvij.conf), which serves the
   ready-made files itself and limits how often one visitor may call.
   ============================================================ */
"use strict";
const http = require("http"), fs = require("fs");
const atlas = require("./lib/atlas");
const glossary = require("./lib/glossary");
const fest = require("./lib/festivals");
const PORT = +(process.argv[2] || process.env.PORT || 8080);
const { SITE, LICENCE } = atlas;

/* ---------- data, reloaded when a deploy changes it ---------- */
let A = null, stamp = "", checked = 0, loaded = "";
const mtimes = () => atlas.sourceFiles().concat(glossary.sourceFiles()).map(f => { try { return fs.statSync(f).mtimeMs; } catch (e) { return 0; } }).join(",");
function data() {
  const now = Date.now();
  if (A && now - checked < 30000) return A;
  checked = now;
  const s = mtimes();
  if (!A || s !== stamp) {
    try { A = atlas.load(); A.glossary = glossary.load(); stamp = s; loaded = new Date().toISOString(); index(); gindex(); console.log(loaded + " data loaded"); }
    catch (e) { console.error("reload failed, keeping the previous data:", e.message); if (!A) throw e; }
  }
  return A;
}
// folded search text, per language, built once per load
let HAY = {};
function index() {
  HAY = {};
  for (const lang of ["en", "fa"]) {
    const S = A[lang], h = S.search.hay;
    HAY[lang] = {
      entries: S.entries.map(e => ({ o: e, title: h(e.title), place: h(e.place || ""), sum: h(e.summary || ""), all: h(e._full.searchText) })),
      dynasties: S.dynasties.map(d => ({ o: d, title: h(d.name), all: h([d.name, d.capital, d.years].join(" ")) })),
      beliefs: S.beliefs.map(b => ({ o: b, title: h(b.name), all: h([b.name, b.subtitle, b.summary].join(" ")) })),
      peoples: S.peoples.map(p => ({ o: p, title: h([p.name, p.nameFa].join(" ")), all: h([p.name, p.nameFa, p.language, p.family, p.branch].join(" ")) }))
    };
  }
}
// the glossary: folded meaning and forms of each meaning
let GHAY = [];
function gindex() {
  const G = A.glossary;
  GHAY = G.list.map(r => {
    const m = G.meanings.get(r.id);
    return { r, mean: glossary.fold(r.meaning), forms: m.forms.map(x => glossary.fold(x.form) + (x.script ? " " + glossary.fold(x.script) : "")) };
  });
}
// English names are found from the Persian side too, and the other way round
const enTwin = (lang, list, id) => lang === "fa" ? HAY.en[list].find(x => x.o.id === id) : HAY.fa[list].find(x => x.o.id === id);

/* ---------- helpers ---------- */
class Bad extends Error { constructor(msg, code) { super(msg); this.code = code || 400; } }
function num(v, name, lo, hi) {
  if (v == null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) throw new Bad(name + " must be a number between " + lo + " and " + hi);
  return n;
}
const km = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2);
  return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y)); };
const brief = e => atlas.entryOut(e, false);
// how far around a year counts as "then": wide in prehistory, narrow in history
const span = y => y < -10000 ? 5000 : y < -3000 ? 500 : y < 0 ? 100 : 50;

/* ---------- endpoints ---------- */
function search(S, lang, p) {
  const q = String(p.get("q") || "").trim();
  if (!q) throw new Bad("give a search with ?q=");
  if (q.length > 100) throw new Bad("the search is too long (100 characters at most)");
  const limit = num(p.get("limit"), "limit", 1, 100) || 20;
  const terms = S.search.prep(q), test = S.search.test;
  const scored = (list, name) => HAY[lang][name].map(x => {
    const tw = enTwin(lang, name, x.o.id);
    const s = test(x.title, terms) ? 3 : x.place && test(x.place, terms) ? 2 : (x.sum && test(x.sum, terms)) ? 1.5 : test(x.all, terms) ? 1
      : tw && test(tw.title, terms) ? 2.5 : tw && test(tw.all, terms) ? 0.8 : 0;
    return { x, s };
  }).filter(r => r.s > 0).sort((a, b) => b.s - a.s);
  const ent = scored(S.entries, "entries");
  return {
    data: {
      entries: ent.slice(0, limit).map(r => brief(r.x.o)),
      dynasties: scored(S.dynasties, "dynasties").slice(0, 10).map(r => ({ id: r.x.o.id, name: r.x.o.name, years: r.x.o.years, atlas: r.x.o.atlas })),
      beliefs: scored(S.beliefs, "beliefs").slice(0, 10).map(r => ({ id: r.x.o.id, name: r.x.o.name, span: r.x.o.span, page: r.x.o.page })),
      peoples: scored(S.peoples, "peoples").slice(0, 10).map(r => ({ id: r.x.o.id, name: r.x.o.name, language: r.x.o.language, atlas: r.x.o.atlas }))
    },
    meta: { query: q, count: ent.length }
  };
}

function entries(S, p) {
  const year = num(p.get("year"), "year", -200000, 2100), from = num(p.get("from"), "from", -200000, 2100), to = num(p.get("to"), "to", -200000, 2100);
  const limit = num(p.get("limit"), "limit", 1, 1000) || 100, offset = num(p.get("offset"), "offset", 0, 100000) || 0;
  const era = p.get("era"), cat = p.get("category"), dyn = p.get("dynasty"), deb = p.get("debated");
  let near = null, radius = num(p.get("km"), "km", 1, 5000) || 100;
  if (p.get("near")) {
    const m = String(p.get("near")).split(",").map(Number);
    if (m.length !== 2 || !m.every(Number.isFinite) || Math.abs(m[0]) > 90 || Math.abs(m[1]) > 180) throw new Bad("near must be lat,lng, e.g. near=32.19,48.25");
    near = m;
  }
  const check = (v, list, name) => { if (v && !list.some(x => x.id === v)) throw new Bad("unknown " + name + " '" + v + "'; see /api/v1/" + name.replace(/y$/, "ie") + "s.json"); };
  check(era, S.eras, "era"); check(cat, S.categories, "category"); check(dyn, S.dynasties, "dynasty");
  let r = S.entries.filter(e =>
    (year == null || Math.abs(e.year - year) <= span(year)) &&
    (from == null || e.year >= from) && (to == null || e.year <= to) &&
    (!era || e.era === era) && (!cat || e.category === cat) && (!dyn || e.dynasty === dyn) &&
    (deb == null || (deb === "true" || deb === "1") === e.debated));
  if (near) r = r.map(e => ({ e, d: km(near[0], near[1], e.lat, e.lng) })).filter(x => x.d <= radius).sort((a, b) => a.d - b.d)
    .map(x => Object.assign(brief(x.e), { distanceKm: Math.round(x.d * 10) / 10 }));
  else r = r.slice().sort((a, b) => year != null ? Math.abs(a.year - year) - Math.abs(b.year - year) : a.year - b.year).map(brief);
  return { data: r.slice(offset, offset + limit), meta: { count: r.length, limit, offset } };
}

function year(S, y) {
  const n = num(y, "year", -200000, 2100);
  if (n == null) throw new Bad("give a year, e.g. /api/v1/year/-330 for 330 BCE");
  const w = span(n);
  const near = S.entries.filter(e => Math.abs(e.year - n) <= w).sort((a, b) => Math.abs(a.year - n) - Math.abs(b.year - n));
  return {
    data: {
      year: n,
      era: S.eras.find(e => n >= e.start && n < e.end) || null,
      dynasties: S.dynasties.filter(d => n >= d.start && n <= d.end).map(d => ({ id: d.id, name: d.name, years: d.years, capital: d.capital, atlas: d.atlas })),
      beliefs: S.beliefs.filter(b => n >= b.from && (b.to == null || n <= b.to)).map(b => ({ id: b.id, name: b.name, span: b.span, page: b.page })),
      entries: near.slice(0, 30).map(brief)
    },
    meta: { window: "±" + w + " years", count: near.length }
  };
}

function random(S, p) {
  const cat = p.get("category");
  const list = cat ? S.entries.filter(e => e.category === cat) : S.entries;
  if (!list.length) throw new Bad("unknown category '" + cat + "'; see /api/v1/categories.json");
  return { data: atlas.entryOut(list[Math.floor(Math.random() * list.length)], true) };
}

// the dialect glossary: meanings first (exact, then at the start, then as a word, then anywhere), then words
function gsearch(p) {
  const G = A.glossary;
  const raw = String(p.get("q") || "").trim();
  if (!raw) throw new Bad("give a search with ?q=, a Persian meaning (خواهر) or a word (xuar)");
  if (raw.length > 100) throw new Bad("the search is too long (100 characters at most)");
  const q = glossary.fold(raw);
  const limit = num(p.get("limit"), "limit", 1, 200) || 20, offset = num(p.get("offset"), "offset", 0, 100000) || 0;
  const min = num(p.get("min"), "min", 1, G.dialects.length) || 1;
  const dia = p.get("dialect"), cat = p.get("category");
  if (dia && !G.dialects.some(d => d.id === dia)) throw new Bad("unknown dialect '" + dia + "'; see /api/v1/glossary/dialects.json");
  if (cat && !G.categories.some(c => c.id === cat)) throw new Bad("unknown category '" + cat + "'; see /api/v1/glossary/categories.json");
  const hits = [];
  for (const h of GHAY) {
    const r = h.r;
    if (r.dialectCount < min || (cat && r.category !== cat) || (dia && !r.dialects.includes(dia))) continue;
    let s = -1;
    if (h.mean === q) s = 0; else if (h.mean.startsWith(q)) s = 1; else if ((" " + h.mean).includes(" " + q)) s = 2; else if (h.mean.includes(q)) s = 3;
    else if (h.forms.some(f => (" " + f).includes(" " + q))) s = 4; else if (q.length > 2 && h.forms.some(f => f.includes(q))) s = 5;
    if (s >= 0) hits.push([s, r]);
  }
  hits.sort((a, b) => a[0] - b[0] || b[1].dialectCount - a[1].dialectCount || a[1].meaning.length - b[1].meaning.length);
  const data = hits.slice(offset, offset + limit).map(([s, r]) => {
    const m = G.meanings.get(r.id);
    const forms = dia ? m.forms.filter(x => x.dialect === dia) : m.forms;
    return { id: r.id, meaning: r.meaning, category: r.category, dialectCount: r.dialectCount, formCount: r.formCount,
      matched: s < 4 ? "meaning" : "word", forms, page: r.page };
  });
  return { data, meta: { query: raw, count: hits.length, limit, offset, note: "Meanings are in Persian. Words are as printed in the book named in each record; cite the book and page." } };
}

/* ---------- server ---------- */
function send(res, code, body, cache) {
  const s = JSON.stringify(body);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": cache ? "public, max-age=" + cache : "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(s);
}
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x"), p = u.searchParams;
  if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET", "Access-Control-Max-Age": "86400" }); return res.end(); }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "only GET" });
  const lang = p.get("lang") === "fa" ? "fa" : "en";
  const meta = { lang, licence: LICENCE, source: SITE, docs: SITE + "/api.html" };
  try {
    const S = data()[lang];
    const path = u.pathname.replace(/\/+$/, "");
    let out, cache = 300;
    if (path === "/api/v1/health") out = { data: { ok: true, loaded, entries: S.entries.length, glossaryMeanings: data().glossary.list.length } }, cache = 0;
    else if (path === "/api/v1/search") out = search(S, lang, p);
    else if (path === "/api/v1/entries") out = entries(S, p);
    else if (/^\/api\/v1\/year\/-?\d+$/.test(path)) out = year(S, path.split("/").pop());
    else if (path === "/api/v1/random") out = random(S, p), cache = 0;
    else if (path === "/api/v1/glossary/search") out = gsearch(p);
    else if (/^\/api\/v1\/calendar\/\d{3,4}$/.test(path)) {
      const y = +path.split("/").pop();
      if (y < 1300 || y > 1500) throw new Bad("year: an Iranian (Solar Hijri) year from 1300 to 1500", 400);
      out = { data: fest.calendar(fest.load().festivals, y, lang) }; cache = 86400;
    }
    else if (path === "/api/v1/facts/today") { const F = fest.load().facts, f = fest.factOfDay(F); out = { data: f ? Object.assign(fest.local(f, lang), { page: SITE + "/facts.html#" + f.id }) : null }; cache = 600; }
    else if (path === "/api/v1/glossary") { const G = data().glossary;   // nginx has no file for the bare folder
      out = { data: { name: "IranVij dialect glossary", counts: G.counts, categories: G.categories, readings: G.readings } }; }
    else throw new Bad("no such endpoint; see " + SITE + "/api.html", 404);
    send(res, 200, { meta: Object.assign(meta, out.meta || {}), data: out.data }, cache);
  } catch (e) {
    if (!(e instanceof Bad)) console.error(new Date().toISOString(), req.url, e.stack);
    send(res, e.code || 500, { error: e instanceof Bad ? e.message : "something went wrong on the server", docs: meta.docs });
  }
});
data();
server.listen(PORT, () => console.log("IranVij API on port " + PORT));
for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => server.close(() => process.exit(0)));
