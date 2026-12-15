#!/usr/bin/env node
/* histoviz — the points of the home-page map (js/home-map.js).
   Reads the atlas entries (js/data.js) and their Persian titles (js/fa/ev.js)
   and writes one compact row per entry that lies in the map's frame, oldest
   first, so the home page can draw the atlas without loading data.js.
   Run from the repository root: node tools/home-map.js   (also run by tools/pre-commit) */
"use strict";
const fs = require("fs"), vm = require("vm");
const OUT = "js/home-map.js";
const W = { HV: {}, HV_LANG: "en" }, ctx = vm.createContext({ window: W });
["js/data.js", "js/fa/ev.js"].forEach(f => vm.runInContext(fs.readFileSync(f, "utf8"), ctx));

/* frame: the plateau and its borderlands; equirectangular, x scaled by cos(33°) */
const LNG0 = 37, LNG1 = 66, LAT0 = 23, LAT1 = 43, K = 20, CX = Math.cos(33 * Math.PI / 180);
const VW = Math.round((LNG1 - LNG0) * CX * K), VH = (LAT1 - LAT0) * K;
const px = lng => +((lng - LNG0) * CX * K).toFixed(1), py = lat => +((LAT1 - lat) * K).toFixed(1);

/* era colours are made for plaster; lift them for the lapis glaze */
function lift(hex) {
  let [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l0 = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360; s = Math.min(.72, s * 1.25 + .12); const l = .7;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [R, G, B] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [R, G, B].map(v => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}
const FA_ERA = vm.runInNewContext("(" + /var ERA = (\{[\s\S]*?\});/.exec(fs.readFileSync("js/i18n.js", "utf8"))[1] + ")");
/* s: the era's span as the atlas writes it; n: how many atlas entries it holds (all, not only those in the frame) */
const ERAS = W.ERAS.map(e => ({ id: e.id, start: e.start, en: e.name, fa: FA_ERA[e.id] || "", c: lift(e.color), s: e.span, n: W.EV.filter(v => v.e === e.id).length }));
const EI = Object.fromEntries(ERAS.map((e, i) => [e.id, i]));

const pts = W.EV.filter(v => v.lng > LNG0 && v.lng < LNG1 && v.lat > LAT0 && v.lat < LAT1 && v.e in EI)
  .sort((a, b) => a.y - b.y || a.id.localeCompare(b.id));
const rows = pts.map(v => [v.id, px(v.lng), py(v.lat), v.y, EI[v.e], v.d, v.t, (W.FA_EV[v.id] || {}).t || "", (W.FA_EV[v.id] || {}).d || ""]);

fs.writeFileSync(OUT, "/* histoviz — points of the home-page map. Written by tools/home-map.js from js/data.js; do not edit.\n" +
  "   P rows: [entry id, x, y, year, era index, date, title, Persian title, Persian date], oldest first. */\n" +
  "window.HV_HOMEMAP = {w:" + VW + ",h:" + VH + ",k:" + K + ",cx:" + +CX.toFixed(4) + ",lng0:" + LNG0 + ",lat1:" + LAT1 + ",total:" + W.EV.length + ",\n" +
  "E:" + JSON.stringify(ERAS) + ",\nP:[\n" + rows.map(r => JSON.stringify(r)).join(",\n") + "\n]};\n");
console.log("home-map: " + rows.length + " of " + W.EV.length + " entries in the frame → " + OUT);
