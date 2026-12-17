/* histoviz — map of the languages (language-map.html): every place where a word list of an Iranian variety was recorded
   (data/lang/places.json, from ASJP and IE-CoR via tools/lang-data.py), and the places of the recordings (data/audio/index.json),
   coloured by branch of the language tree (js/lang-tree-data.js); each point leads to its variety's page. */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var T = fa ? {
    site: "یادگار ایران", title: "نقشهٔ زبان‌ها", lead: "جاهایی که فهرست واژه‌های زبان‌ها و گویش‌های ایرانی در آن‌ها گردآوری شده است، به رنگ شاخه‌ای که در درخت زبان‌ها دارند. روی هر نقطه بزنید تا به صفحهٔ آن گونه بروید.",
    branches: "شاخه‌ها", rec: "جای ضبط‌های صوتی", tree: "درخت زبان‌ها", other: "دیگر",
    src: "جای هر فهرست همان است که گردآورندگانش (ASJP و IE-CoR، پروانهٔ CC BY 4.0) نوشته‌اند؛ برخی نقطه‌ها تنها شهر یا منطقه را تقریبی نشان می‌دهند. این نقشه جای گویشوران را نشان نمی‌دهد، تنها جای فهرست‌ها را.",
    page: "صفحهٔ این گونه", foot: "بخشی از پروژهٔ اطلس یادگار ایران."
  } : {
    site: "The Iranian Heritage", title: "Map of the languages", lead: "Where the word lists of Iranian languages and dialects were recorded, coloured by their branch in the language tree. Click a point to open the page of its variety.",
    branches: "Branches", rec: "Places of the recordings", tree: "Language tree", other: "Other",
    src: "Each list is placed where its compilers (ASJP and IE-CoR, CC BY 4.0) placed it; some points only mark a town or a region roughly. The map shows where lists were made, not where all the speakers live.",
    page: "page of this variety", foot: "Part of The Iranian Heritage atlas project."
  };
  if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
  }
  document.title = T.title + " — " + T.site;
  document.getElementById("lmFoot").textContent = T.foot;
  document.getElementById("lmHero").innerHTML = '<p class="eyebrow"><a href="language-tree.html' + (fa ? "?lang=fa" : "") + '">' + T.tree + '</a></p><h1 class="el-title">' + T.title + '</h1><p class="el-lead">' + T.lead + '</p>';

  var N = window.LANG_TREE.nodes, by = {};
  N.forEach(function (n) { by[n.id] = n; });
  var up = function (n) { var p = (n.p && n.p[0]) || (n.c && n.c[0]) || (n.e && n.e[0]); return p && by[p]; };
  var TOP = { "820bdd7a": 1, "f97729a0": 1, "f9786a96": 1, "f97a4e32": 1 };   // West, East, Southeast and North Iranic
  var branch = function (id) {   // the node just below West/East/... Iranic, or the Iranic branch itself
    var n = by[id], prev = null;
    while (n) { if (TOP[n.id]) return prev && n.id === "820bdd7a" ? prev.id : n.id; prev = n; n = up(n); }
    return "other";
  };
  var COL = ["#1d8a8a", "#c47a2c", "#3b5ba9", "#b2473e", "#7a5aa6", "#4f8a3a", "#c9a227", "#2c6e8f", "#a0527a", "#6b6b6b", "#d06a2a", "#5e7d8c"];
  var nm = function (id) { var n = by[id]; return n ? (fa ? n.fa || n.en : n.en) : (fa ? T.other : T.other); };

  Promise.all([
    fetch("data/lang/places.json").then(function (r) { return r.json(); }),
    fetch("data/audio/index.json").then(function (r) { return r.ok ? r.json() : { groups: [] }; }).catch(function () { return { groups: [] }; })
  ]).then(function (a) {
    var P = a[0], A = (a[1].groups || []).filter(function (g) { return g.lat && g.lon; });
    var bs = {}; P.forEach(function (p) { var b = branch(p[2]); (bs[b] = bs[b] || []).push(p); });
    var keys = Object.keys(bs).sort(function (x, y) { return bs[y].length - bs[x].length; });
    var col = {}; keys.forEach(function (k, i) { col[k] = COL[i % COL.length]; });
    var main = document.getElementById("lmMain");
    main.innerHTML = '<div class="lm-wrap"><div class="lm-map" id="lmMap"></div><aside class="lm-side"><h2>' + T.branches + '</h2><ul class="lm-leg">' +
      keys.map(function (k) { return '<li><label><input type="checkbox" checked data-b="' + k + '"><i style="background:' + col[k] + '"></i>' + esc(nm(k)) + '<span>' + num(bs[k].length) + '</span></label></li>'; }).join("") +
      (A.length ? '<li><label><input type="checkbox" checked data-b="rec"><i style="background:#fff;box-shadow:0 0 0 2px #c9a227"></i>' + T.rec + '<span>' + num(A.length) + '</span></label></li>' : '') +
      '</ul><p class="lm-src">' + T.src + '</p></aside></div>';
    var go = function () {
      if (!window.L) return setTimeout(go, 80);
      var m = L.map("lmMap", { worldCopyJump: true }).setView([34, 56], 4);
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "Esri", maxZoom: 12 }).addTo(m);
      var layers = {};
      keys.forEach(function (k) {
        layers[k] = L.layerGroup(bs[k].map(function (p) {
          var n = by[p[2]];
          return L.circleMarker([p[0], p[1]], { radius: 6.5, color: "#fff", weight: 1.5, fillColor: col[k], fillOpacity: .92 })
            .bindTooltip('<div class="lm-tip"><b>' + esc(nm(p[2])) + '</b><span>' + esc(p[3]) + ' · ' + p[4] + '</span></div>')
            .on("click", function () { location.href = "language.html?v=" + p[2] + (fa ? "&lang=fa" : ""); });
        })).addTo(m);
      });
      if (A.length) layers.rec = L.layerGroup(A.map(function (g) {
        return L.circleMarker([g.lat, g.lon], { radius: 9, color: "#c9a227", weight: 3, fillColor: "#fff", fillOpacity: .9 })
          .bindTooltip('<div class="lm-tip"><b>♪ ' + esc(fa ? (g.label || {}).fa : (g.label || {}).en) + '</b><span>' + num(g.clips) + '</span></div>')
          .on("click", function () { location.href = "listen.html?g=" + encodeURIComponent(g.key) + (fa ? "&lang=fa" : ""); });
      })).addTo(m);
      main.querySelectorAll(".lm-leg input").forEach(function (c) { c.onchange = function () { var l = layers[c.dataset.b]; if (c.checked) l.addTo(m); else m.removeLayer(l); }; });
    };
    go();
  });
})();
