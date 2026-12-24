/* Show where atlas entries appear on the site: node tools/where.js e910 e911 …
   Prints each entry (EN + FA title, place, date), its era, the sidebar section and dynasty it is listed under,
   the dynasties whose span covers its year, and its neighbours in date order. */
"use strict";
const path = require("path"), R = f => require(path.join(__dirname, "..", f));
global.window = {}; ["js/data.js", "js/dynasties.js", "js/fa/ev.js"].forEach(R);
const W = window, EV = W.EV, FA = W.FA_EV || {}, ERA = Object.fromEntries(W.ERAS.map(e => [e.id, e]));
const sorted = EV.slice().sort((a, b) => a.y - b.y), D = W.DYNASTIES || [];
for (const id of process.argv.slice(2)) {
  const v = EV.find(x => x.id === id); if (!v) { console.log(id + ": not found"); continue; }
  const i = sorted.indexOf(v), f = FA[id] || {};
  const section = v.c === "resistance" && v.y >= 640 && v.y <= 900 ? "Resistance to the Caliphate (8th–9th c.)" :
    ["pal", "epi", "neo", "chal"].includes(v.e) ? "Pre-Elam" : v.e === "later" ? "later-dynasty sections by year" : "period " + ERA[v.e].name;
  console.log(JSON.stringify({ id, era: v.e + " (" + ERA[v.e].start + "…" + ERA[v.e].end + ")", y: v.y, d: v.d, t: v.t, p: v.p, lat: v.lat, lng: v.lng, c: v.c, x: v.x,
    fa: f, section, listedUnder: D.filter(d => (d.kingIds || []).includes(id)).map(d => d.id),
    spanCovers: D.filter(d => v.y >= d.start && v.y <= d.end).map(d => d.id),
    before: sorted.slice(Math.max(0, i - 2), i).map(x => x.y + " " + x.t), after: sorted.slice(i + 1, i + 3).map(x => x.y + " " + x.t) }));
}
