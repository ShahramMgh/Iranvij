/* ============================================================
   histoviz — home page: word of the day from the dialect glossary.
   Reads research/pre-iranian-layers/data/glossary/wotd.json (written by
   scripts/build_glossary.py): the same 200 words, in the same order, as the
   glossary home, so both show the same word on the same day.
   Each entry: [meaning id, Persian word, category en, category fa, dialects, [[dialect, form], ...]]
   ============================================================ */
(function () {
  "use strict";
  var el = document.getElementById("hvWord"); if (!el) return;
  var fa = window.HV_LANG === "fa";
  // the glottal stop ʔ is shown as ʼ, as on the glossary pages
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/ʔ/g, "ʼ"); };
  var num = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  var T = fa ? { k: "واژهٔ روز", in: function (n) { return "در " + num(n) + " گویش"; }, open: "همهٔ گویش‌ها برای این واژه", more: "واژهٔ فردا، فردا", sec: "واژه‌نامهٔ گویش‌ها" }
             : { k: "Word of the day", in: function (n) { return "in " + num(n) + " dialects"; }, open: "All dialects for this word", more: "A new word tomorrow", sec: "Dialect glossary" };
  fetch("research/pre-iranian-layers/data/glossary/wotd.json").then(function (r) { return r.json(); }).then(function (W) {
    if (!W.length) return;
    var w = W[Math.floor(Date.now() / 864e5) % W.length];
    var url = "glossary-word.html?m=" + w[0];
    el.innerHTML = '<p class="hv-word-k">' + T.k + '</p>' +
      '<h3 class="hv-word-fa" lang="fa"><a href="' + url + '">' + esc(w[1]) + '</a></h3>' +
      '<p class="hv-word-sub">' + esc(fa ? w[3] : w[2]) + ' · ' + T.in(w[4]) + '</p>' +
      '<ul class="hv-word-forms">' + w[5].slice(0, 8).map(function (x) {
        return '<li><b translate="no" dir="auto">' + esc(x[1]) + '</b><a href="glossary-dialect.html?d=' + encodeURIComponent(x[0]) + '">' + esc(x[0]) + '</a></li>';
      }).join("") + '</ul>' +
      '<p class="hd-s-foot"><a class="hd-s-go" href="' + url + '">' + T.open + (fa ? " ←" : " →") + '</a><a class="hd-s-sec" href="glossary.html">' + T.sec + '</a></p>';
    el.hidden = false;
  }).catch(function () {});
})();
