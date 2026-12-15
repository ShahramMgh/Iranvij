/* ============================================================
   histoviz — home page: the era ribbon under the hero and the
   pictures of the "ways in" tiles.
   Eras come from js/home-map.js (written by tools/home-map.js from
   js/data.js): name, span, colour and number of atlas entries.
   Each era opens the atlas filtered to it (explore.html?f=era:<id>).
   Pictures: <img data-commons="<Commons file>" data-w="<width>"> gets
   its src from hvImg (js/credits-ui.js), so the live site serves it
   from its own cache.
   ============================================================ */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  /* the spans of js/data.js, in Persian */
  var SPAN_FA = {
    pal: "حدود ۱۰۰٬۰۰۰ تا ۲۰٬۰۰۰ سال پیش", epi: "حدود ۲۰٬۰۰۰ تا ۱۱٬۷۰۰ سال پیش",
    neo: "حدود ۹۷۰۰ تا ۵۰۰۰ پ.م.", chal: "حدود ۵۰۰۰ تا ۳۲۰۰ پ.م.", bronze: "حدود ۳۲۰۰ تا ۱۰۰۰ پ.م.",
    iron: "حدود ۱۰۰۰ تا ۵۵۰ پ.م.", ach: "۵۵۰ تا ۳۳۰ پ.م.", hel: "۳۳۰ تا حدود ۱۴۰ پ.م. در باختر ایران",
    par: "حدود ۲۴۷ پ.م. تا ۲۲۴ م.", sas: "۲۲۴ تا ۶۵۱ م.", later: "از ۶۵۱ م. تا امروز"
  };

  function eras(el) {
    var M = window.HV_HOMEMAP; if (!el || !M || !M.E) return;
    var max = Math.max.apply(null, M.E.map(function (e) { return e.n || 0; })) || 1;
    el.innerHTML = M.E.map(function (e) {
      var name = (fa ? e.fa : e.en).split(":")[0];
      var span = fa ? SPAN_FA[e.id] || "" : e.s || "";
      var w = Math.max(.06, Math.sqrt((e.n || 0) / max));   // square root, so the small eras stay visible
      return '<li style="--era:' + esc(e.c) + ';--w:' + w.toFixed(3) + '"><a href="explore.html?f=era:' + esc(e.id) + '"' +
        (fa ? '' : ' title="' + esc(e.en) + '"') + '>' +
        '<b class="hv-era-n">' + esc(name) + '</b>' +
        '<span class="hv-era-s">' + esc(span) + '</span>' +
        '<span class="hv-era-bar" aria-hidden="true"></span>' +
        '<span class="hv-era-c">' + (fa ? num(e.n) + " برگه" : num(e.n) + (e.n === 1 ? " entry" : " entries")) + '</span>' +
        '</a></li>';
    }).join("");
  }

  function pictures() {
    document.querySelectorAll("img[data-commons]").forEach(function (img) {
      var f = img.getAttribute("data-commons"), w = +img.getAttribute("data-w") || 800;
      img.src = window.hvImg ? window.hvImg(f, w) : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(f) + "?width=" + w;
      img.addEventListener("load", function () { img.classList.add("on"); }, { once: true });
      if (img.complete && img.naturalWidth) img.classList.add("on");
    });
  }

  var go = function () { eras(document.getElementById("hvEras")); pictures(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
