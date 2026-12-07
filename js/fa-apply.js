/* ============================================================
   histoviz — Persian content overlay.
   In Persian mode (window.HV_LANG === "fa") the files in js/fa/ define
   FA_EV, FA_DYNASTIES, FA_PEOPLES, FA_PEOPLES_INTRO, FA_PEOPLE_GROUPS,
   FA_PEOPLE_PLACES, FA_TOPICS, FA_BELIEFS, FA_TREES, FA_TOURS, FA_COIN_WALL and (lazily, with the enrichment) FA_ENRICH.
   Each mirrors the structure of the English data it translates: objects by
   key, arrays by position, strings replaced. Anything not translated stays
   English. The English title, place and caption of every entry are kept in
   v._en so that English searches still find them.
   Load after the data files and before app.js.
   ============================================================ */
(function () {
  "use strict";
  function merge(dst, src) {
    if (!dst || !src || typeof dst !== "object") return dst;
    Object.keys(src).forEach(function (k) {
      var s = src[k], d = dst[k];
      if (s == null) return;
      if (typeof s === "object" && d && typeof d === "object") merge(d, s);
      else if (typeof s === "string" && (d == null || typeof d === "string")) dst[k] = s;
    });
    return dst;
  }
  function byKey(list, map, key) {
    if (!list || !map) return;
    list.forEach(function (o) { if (map[o[key || "id"]]) merge(o, map[o[key || "id"]]); });
  }
  var on = window.HV_LANG === "fa";
  window.HVFa = {
    on: on, merge: merge, byKey: byKey,
    /* called by app.js once js/enrich.js (and js/fa/enrich.js) have loaded */
    applyEnrich: function () {
      var E = window.ENRICH, F = window.FA_ENRICH;
      if (!on || !E || !F) return;
      Object.keys(F).forEach(function (id) { if (E[id]) merge(E[id], F[id]); });
    }
  };
  if (!on) return;
  var W = window;
  if (W.EV && W.FA_EV) W.EV.forEach(function (v) {
    var f = W.FA_EV[v.id]; if (!f) return;
    v._en = [v.t, v.p, v.x].join(" ");
    merge(v, f);
  });
  byKey(W.DYNASTIES, W.FA_DYNASTIES);
  byKey(W.PEOPLES, W.FA_PEOPLES);
  byKey(W.PEOPLE_GROUPS, W.FA_PEOPLE_GROUPS, "key");
  if (W.PEOPLES_INTRO && W.FA_PEOPLES_INTRO) merge(W.PEOPLES_INTRO, W.FA_PEOPLES_INTRO);
  if (W.PEOPLE_PLACES && W.FA_PEOPLE_PLACES) merge(W.PEOPLE_PLACES, W.FA_PEOPLE_PLACES);
  if (W.COIN_WALL && W.FA_COIN_WALL) merge(W.COIN_WALL, W.FA_COIN_WALL);
  /* belief pages have their own overlay (js/fa/beliefs.js); the old theme pages they replaced must not leak in */
  byKey(W.TOPICS && W.TOPICS.filter(function (t) { return t.kind !== "belief"; }), W.FA_TOPICS);
  byKey(W.BELIEFS, W.FA_BELIEFS);
  if (W.TREES && W.FA_TREES) Object.keys(W.FA_TREES).forEach(function (k) { if (W.TREES[k]) merge(W.TREES[k], W.FA_TREES[k]); });
})();
