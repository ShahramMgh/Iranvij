/* IranVij — the festivals and the facts, for the API (tools/build-api.js, tools/api-server.js).
   Reads data/festivals.json (tools/festivals.py) and data/facts.json (tools/facts.py); records carry English and
   Persian side by side (x, x_fa): local(rec, lang) keeps one language. calendar(year) gives each festival's
   Gregorian date in an Iranian (Solar Hijri) year, from Node's own Persian calendar (Intl, calendar "persian"). */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const FILES = { festivals: path.join(ROOT, "data", "festivals.json"), facts: path.join(ROOT, "data", "facts.json"), eras: path.join(ROOT, "data", "eras.json") };
const read = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return []; } };
const load = () => ({ festivals: read(FILES.festivals), facts: read(FILES.facts) });
const MONTHS = ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Amordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];
const MONTHS_FA = ["فروردین", "اردیبهشت", "خرداد", "تیر", "امرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

/* one language: x_fa replaces x in Persian; the _fa fields are dropped */
function local(o, lang) {
  if (Array.isArray(o)) return o.map(x => local(x, lang));
  if (!o || typeof o !== "object") return o;
  const r = {};
  Object.keys(o).forEach(k => {
    if (/_fa$/.test(k)) return;
    const v = lang === "fa" && o[k + "_fa"] != null ? o[k + "_fa"] : o[k];
    r[k] = local(v, lang);
  });
  return r;
}

/* the Gregorian date (YYYY-MM-DD) of every day of an Iranian year */
const P = new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
const pparts = d => { const o = {}; P.formatToParts(d).forEach(x => { o[x.type] = x.value; }); return { y: parseInt(o.year, 10), m: +o.month, d: +o.day }; };
function days(year) {
  const DAY = 864e5, out = {};
  let d = new Date(Date.UTC(year + 620, 2, 10));          // 1 Farvardin falls on 20–21 March of year + 621
  while (pparts(d).y < year) d = new Date(d.getTime() + DAY);
  for (; pparts(d).y === year; d = new Date(d.getTime() + DAY)) { const p = pparts(d); out[p.m + "-" + p.d] = d.toISOString().slice(0, 10); }
  return out;
}
const thisYear = () => pparts(new Date()).y;

/* every festival (and each Gahambar) with its Gregorian date in a year */
function calendar(F, year, lang) {
  const D = days(year), rows = [];
  const len = m => { let n = 0; while (D[m + "-" + (n + 1)]) n++; return n; };
  // as in js/festivals-page.js (eve: kept on the evening of the day): Chaharshanbe Suri (day null) is the Tuesday before the last Wednesday of Esfand; "31 Esfand" becomes the year's last days
  const fix = p => {
    p = Object.assign({}, p);
    if (p.day == null && p.month === 12) { for (let d = len(12); d > 0; d--) if (new Date(D["12-" + d]).getUTCDay() === 3) { p.day = d - 1; break; } }   // the Tuesday evening
    else if (p.day > len(p.month)) p.day = Math.max(1, len(p.month) - (p.days || 1) + 1);
    return p;
  };
  F.forEach(f => {
    const own = !(f.parts && f.parts.length), parts = own ? [fix(f)] : f.parts.map(fix);
    parts.forEach(p => rows.push({
      festival: f.id, name: lang === "fa" ? (own ? f.fa : p.fa || p.name) : (own ? f.name : p.name),
      month: p.month, monthName: (lang === "fa" ? MONTHS_FA : MONTHS)[p.month - 1], day: p.day, days: p.days || 1, eve: !!f.eve,
      gregorian: D[p.month + "-" + p.day] || null, page: "https://iranvij.satrap.cloud/festival.html?id=" + f.id
    }));
  });
  // the same year in the other year counts used for Iran (data/eras.json); two numbers where that count's new year falls elsewhere
  const H = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { year: "numeric", timeZone: "UTC" });
  const years = read(FILES.eras).map(e => {
    let y = e.off ? e.off.map(o => year + o) : [parseInt(H.format(new Date(D["1-1"])), 10), parseInt(H.format(new Date(D["12-" + len(12)])), 10)];
    if (y.length === 2 && y[0] === y[1]) y = [y[0]];
    return { id: e.id, name: lang === "fa" ? e.name_fa : e.name, year: y.length === 1 ? y[0] : y, historical: !!e.historical, refs: e.refs };
  });
  return { year, calendar: "Solar Hijri (Iran's official calendar)", years, festivals: rows.sort((a, b) => a.month - b.month || a.day - b.day) };
}
/* the fact of a day: the same one the home page shows (js/home-samples.js) */
const factOfDay = (facts, date) => facts.length ? facts[(Math.floor((date || new Date()).getTime() / 864e5) * 7 + 8) % facts.length] : null;

module.exports = { load, local, calendar, thisYear, factOfDay, sourceFiles: () => Object.values(FILES) };
