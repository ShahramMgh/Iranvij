/* histoviz — the data sections of language.html: basic words (IE-CoR, ASJP), example sentences (PARME) and a map of
   where the lists were recorded. Data: data/lang/<id>.json, written by tools/lang-data.py from research/sources/. */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var id = new URLSearchParams(location.search).get("v");
  if (!id || !/^[0-9a-f]{8}$/.test(id)) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var T = fa ? {
    words: "واژه‌های پایه", sents: "جمله‌های نمونه", map: "کجا گردآوری شده", list: "فهرست", meaning: "معنی", word: "واژه", say: "خوانش",
    same: "هم‌ریشه با واژهٔ فارسی", diff: "ریشه‌ای جدا از واژهٔ فارسی", loan: "وام‌واژه", filter: "جست‌وجو در معنی یا واژه…", more: "همهٔ واژه‌ها",
    less: "کمتر", moreS: "جمله‌های بیشتر", of: "از", sentsN: function (n, s) { return num(n) + " جمله از " + s + "؛ نمونه‌ای از آن‌ها:"; },
    legend: "نقطهٔ فیروزه‌ای: هم‌ریشه با واژهٔ فارسی · نقطهٔ اُخرایی: از ریشه‌ای دیگر · <i>و</i>: وام‌واژه",
    iecor: "IE-CoR (پایگاه هم‌ریشه‌های هندواروپایی، مؤسسهٔ ماکس پلانک، CC BY 4.0)", asjp: "ASJP (فهرست‌های ۴۰ واژه‌ای، CC BY 4.0) — خوانش به خط آوانگاری ساده",
    parme: "PARME (احمدی و همکاران ۲۰۲۵، پروانهٔ MIT) — جمله‌های انگلیسی که گویشوران به گویش خود برگردانده‌اند",
    mapSrc: "جای هر فهرست همان است که گردآورندگانش نوشته‌اند؛ برخی تنها نشانی تقریبی یک شهر یا منطقه‌اند.",
    county: "شهرستان", tatoeba: "Tatoeba (پروانهٔ CC BY 2.0 FR) — جمله‌هایی که کاربران با ترجمه افزوده‌اند"
  } : {
    words: "Basic words", sents: "Example sentences", map: "Where it was recorded", list: "List", meaning: "Meaning", word: "Word", say: "Pronunciation",
    same: "same origin as the Persian word", diff: "a different origin from the Persian word", loan: "loanword", filter: "Search a meaning or a word…", more: "All the words",
    less: "Fewer", moreS: "More sentences", of: "of", sentsN: function (n, s) { return num(n) + " sentences in " + s + "; a sample:"; },
    legend: "Turquoise dot: same origin as the Persian word · ochre dot: another origin · <i>L</i>: loanword",
    iecor: "IE-CoR (Indo-European Cognate Relationships, Max Planck Institute, CC BY 4.0)", asjp: "ASJP (40-word lists, CC BY 4.0) — pronunciation in a simplified phonetic spelling",
    parme: "PARME (Ahmadi et al. 2025, MIT licence) — English sentences translated by speakers into their own dialect",
    mapSrc: "Each list is placed where its compilers placed it; some points only mark a town or a region roughly.",
    county: "county", tatoeba: "Tatoeba (CC BY 2.0 FR) — sentences added by its users, with translations"
  };
  var sec = function (h, body, cls) { return '<section class="lg-sec ' + (cls || "") + '"><h2>' + h + '</h2>' + body + '</section>'; };
  var put = function (el, html, tries) {
    var e = document.getElementById(el);
    if (e) e.innerHTML = html; else if ((tries || 0) < 40) setTimeout(function () { put(el, html, (tries || 0) + 1); }, 50);
  };

  Promise.all([
    fetch("data/lang/" + id + ".json").then(function (r) { return r.ok ? r.json() : null; }),
    fetch("data/lang/meanings.json").then(function (r) { return r.ok ? r.json() : {}; })
  ]).then(function (a) {
    var d = a[0], M = a[1];
    if (!d) return;
    words(d, M); sents(d); map(d);
  }).catch(function () {});
  grammar();

  // ---------------------------------------------------------------- word order, measured in a treebank (data/study/word-order.json, tools/ud-grammar.py)
  function grammar() {
    fetch("data/study/word-order.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (W) {
      if (!W) return;
      var me = W.banks.filter(function (b) { return b.link === id; })[0]; if (!me) return;
      var G = fa ? { h: "ترتیب واژه‌ها", p: function (n, s) { return "اندازه‌گیری‌شده در " + num(s) + " جملهٔ «" + n + "» در درخت‌بانک‌های Universal Dependencies، کنار زبان‌های ایرانی دیگر. هر عدد درصد نمونه‌هاست؛ شمار نمونه‌ها در پرانتز."; },
          obj_before: "مفعول پیش از فعل", subj_before: "نهاد پیش از فعل", adp_before: "حرف اضافه پیش از اسم", adj_after: "صفت پس از اسم", poss_after: "وابستهٔ اسمی پس از اسم",
          lang: "زبان", src: "داده‌ها: درخت‌بانک‌های Universal Dependencies (CC BY-SA 4.0). نمونه‌های کمتر از ۲۰ نشان داده نشده‌اند (—)." }
        : { h: "Word order", p: function (n, s) { return "Measured in " + num(s) + " sentences of “" + n + "” in the Universal Dependencies treebanks, beside the other Iranian languages. Each figure is a percentage of the cases; the number of cases is in brackets."; },
          obj_before: "object before verb", subj_before: "subject before verb", adp_before: "adposition before noun", adj_after: "adjective after noun", poss_after: "noun modifier after noun",
          lang: "Language", src: "Data: Universal Dependencies treebanks (CC BY-SA 4.0). Fewer than 20 cases are not shown (—)." };
      var K = ["obj_before", "subj_before", "adp_before", "adj_after", "poss_after"];
      var cell = function (v) { return v[0] == null ? '<td class="wo-na">—</td>' : '<td><span class="wo-b" style="--v:' + v[0] + '%"></span>' + num(v[0]) + (fa ? "٪" : "%") + ' <i>(' + num(v[1]) + ')</i></td>'; };
      var body = '<p class="ld-lead">' + G.p(me.name, me.sentences) + '</p><div class="wo-w"><table class="wo"><thead><tr><th>' + G.lang + '</th>' + K.map(function (k) { return '<th>' + G[k] + '</th>'; }).join("") + '</tr></thead><tbody>' +
        W.banks.map(function (b) {
          var u = /\.html$/.test(b.link) ? b.link : "language.html?v=" + b.link;
          return '<tr' + (b === me ? ' class="is-me"' : '') + '><th><a href="' + u + (fa ? (u.indexOf("?") < 0 ? "?" : "&") + "lang=fa" : "") + '">' + esc(b.name) + '</a></th>' + K.map(function (k) { return cell(b.m[k]); }).join("") + '</tr>';
        }).join("") + '</tbody></table></div><p class="ld-src">' + G.src + '</p>';
      put("lgGram", sec(G.h, body));
    }).catch(function () {});
  }

  // ---------------------------------------------------------------- basic words
  function words(d, M) {
    var lists = (d.iecor || []).map(function (l) { return { k: "iecor", name: l.name, rows: l.rows, lat: l.lat, lon: l.lon }; })
      .concat((d.asjp || []).map(function (l) { return { k: "asjp", name: l.name, rows: l.rows, lat: l.lat, lon: l.lon }; }));
    if (!lists.length) return;
    var cur = 0, all = false, q = "";
    var gloss = function (c) { var m = M[c] || {}; return fa ? (m.fa || m.en || "") : (m.en || ""); };
    var sub = function (c) { var m = M[c] || {}; return fa ? m.en || "" : m.fa || ""; };
    function draw() {
      var L = lists[cur], rows = L.rows.filter(function (r) {
        if (!q) return true; var s = (gloss(r[0]) + " " + sub(r[0]) + " " + r[1] + " " + (r[2] || "")).toLowerCase(); return s.indexOf(q) >= 0;
      });
      var shown = all || q ? rows : rows.slice(0, 24), ie = L.k === "iecor";
      var pick = lists.length > 1 ? '<label class="ld-pick">' + T.list + ' <select id="ldList">' + lists.map(function (l, i) {
        return '<option value="' + i + '"' + (i === cur ? " selected" : "") + '>' + esc(l.name) + ' · ' + (l.k === "iecor" ? "IE-CoR" : "ASJP") + ' (' + num(l.rows.length) + ')</option>';
      }).join("") + '</select></label>' : '<p class="ld-one">' + esc(L.name) + ' · ' + (ie ? "IE-CoR" : "ASJP") + '</p>';
      var body = '<div class="ld-bar">' + pick + '<input id="ldQ" type="search" placeholder="' + T.filter + '" value="' + esc(q) + '"></div>' +
        '<table class="ld-words"><thead><tr><th>' + T.meaning + '</th><th>' + T.word + '</th>' + (ie ? '<th>' + T.say + '</th>' : '') + '</tr></thead><tbody>' +
        shown.map(function (r) {
          var dot = ie && r[3] != null ? '<span class="ld-dot ' + (r[3] ? "is-same" : "is-diff") + '" title="' + (r[3] ? T.same : T.diff) + '"></span>' : "";
          return '<tr><td><b>' + esc(gloss(r[0])) + '</b><i dir="auto">' + esc(sub(r[0])) + '</i></td><td dir="auto" class="ld-w">' + dot + esc(r[1]) +
            (r[4] ? ' <sup class="ld-loan" title="' + T.loan + '">' + (fa ? "و" : "L") + '</sup>' : '') + '</td>' + (ie ? '<td dir="ltr" class="ld-ipa">' + esc(r[2] ? "[" + r[2] + "]" : "") + '</td>' : '') + '</tr>';
        }).join("") + '</tbody></table>' +
        (!q && rows.length > 24 ? '<button class="ld-more" id="ldMore" type="button">' + (all ? T.less : T.more + " (" + num(rows.length) + ")") + '</button>' : '') +
        (ie ? '<p class="ld-legend">' + T.legend + '</p>' : '') + '<p class="ld-src">' + (ie ? T.iecor : T.asjp) + '</p>';
      put("lgWords", sec(T.words + ' <i>' + num(lists.reduce(function (s, l) { return s + l.rows.length; }, 0)) + '</i>', body, "ld-wsec"));
      setTimeout(function () {
        var s = document.getElementById("ldList"), i = document.getElementById("ldQ"), m = document.getElementById("ldMore");
        if (s) s.onchange = function () { cur = +s.value; all = false; draw(); };
        if (i) i.oninput = function () { q = i.value.trim().toLowerCase(); var p = i.selectionStart; draw(); var j = document.getElementById("ldQ"); j.focus(); j.setSelectionRange(p, p); };
        if (m) m.onclick = function () { all = !all; draw(); };
      }, 60);
    }
    draw();
  }

  // ---------------------------------------------------------------- sentences
  function sents(d) {
    var S = d.sentences; if (!S || !S.rows.length) return;
    var n = 8;
    function draw() {
      var body = '<p class="ld-lead">' + T.sentsN(S.n, S.src) + '</p><ol class="ld-sents">' + S.rows.slice(0, n).map(function (r) {
        return '<li><p class="ld-s" dir="auto">' + esc(r[0]) + '</p>' + (fa && r[1] ? '<p class="ld-t" dir="rtl">' + esc(r[1]) + '</p><p class="ld-t2" dir="ltr">' + esc(r[2]) + '</p>'
          : '<p class="ld-t" dir="ltr">' + esc(r[2]) + '</p>' + (r[1] ? '<p class="ld-t2" dir="rtl" lang="fa">' + esc(r[1]) + '</p>' : '')) +
          (r[3] === "Tatoeba" ? '<a class="ld-where" href="https://tatoeba.org/en/sentences/show/' + esc(r[4].slice(1)) + '" target="_blank" rel="noopener">Tatoeba ' + esc(r[4]) + '</a>' : '<span class="ld-where">' + esc([r[3], r[4]].filter(Boolean).join(" · ")) + '</span>') + '</li>';
      }).join("") + '</ol>' + (n < S.rows.length ? '<button class="ld-more" id="ldMoreS" type="button">' + T.moreS + '</button>' : '') + '<p class="ld-src">' + (S.src === "Tatoeba" ? T.tatoeba : T.parme) + '</p>';
      put("lgSents", sec(T.sents, body));
      setTimeout(function () { var b = document.getElementById("ldMoreS"); if (b) b.onclick = function () { n += 8; draw(); }; }, 60);
    }
    draw();
  }

  // ---------------------------------------------------------------- map
  function map(d) {
    var P = (d.places || []).filter(function (p) { return p[0] && p[1]; }); if (!P.length) return;
    put("lgMap", sec(T.map + ' <i>' + num(P.length) + '</i>', '<div class="ld-map" id="ldMap"></div><p class="ld-src">' + T.mapSrc + '</p>'));
    var go = function () {
      var el = document.getElementById("ldMap"); if (!el || !window.L) return setTimeout(go, 100);
      var m = L.map(el, { scrollWheelZoom: false, attributionControl: true });
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "Esri", maxZoom: 12 }).addTo(m);
      var pts = P.map(function (p) {
        return L.circleMarker([p[0], p[1]], { radius: 7, color: "#fff", weight: 2, fillColor: p[3] === "ASJP" ? "#c47a2c" : "#1d8a8a", fillOpacity: .95 })
          .bindTooltip(esc(p[2]) + " · " + p[3]).addTo(m);
      });
      var g = L.featureGroup(pts); m.fitBounds(g.getBounds().pad(.6), { maxZoom: 7 });
    };
    if (!window.L) {
      var c = document.createElement("link"); c.rel = "stylesheet"; c.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(c);
      var s = document.createElement("script"); s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; s.onload = go; document.head.appendChild(s);
    } else go();
  }
})();
