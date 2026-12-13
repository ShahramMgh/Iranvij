/* ============================================================
   Glossary of Iran's dialects — directory (glossary.html) and word pages (glossary-word.html?m=ID).
   Data: research/pre-iranian-layers/data/glossary/ (built by scripts/build_glossary.py).
   Comments: Remark42 when GLOSSARY_COMMENTS.host is set (self-hosted), otherwise a notice.
   ============================================================ */
(function () {
  "use strict";
  var BASE = "research/pre-iranian-layers/data/glossary/";
  var FA = window.HV_LANG === "fa";
  var T = {
    meanings: ["meanings", "معنا"], forms: ["forms", "واژه"], dialects: ["dialects", "گویش"],
    all: ["All", "همه"], search: ["Search a meaning in Persian, or a dialect form…", "جستجوی معنا به فارسی، یا واژه‌ای گویشی…"],
    shown: ["shown", "نمایش"], more: ["Show more", "بیشتر"], none: ["Nothing found. Try a shorter word.", "چیزی یافت نشد. واژهٔ کوتاه‌تری بیازمایید."],
    inN: ["in %n dialects", "در %n گویش"], in1: ["in 1 dialect", "در ۱ گویش"],
    dialect: ["Dialect", "گویش"], form: ["Form", "واژه"], script: ["In Persian script", "به خط فارسی"],
    source: ["Source", "منبع"], check: ["Reading", "خوانش"], page: ["p.", "ص"],
    image: ["read from the page image", "خوانده از تصویر صفحه"], both: ["OCR, both spellings agree", "OCR، دو نوشتار هم‌خوان"],
    ocr: ["OCR, not yet checked", "OCR، هنوز بررسی نشده"], fixed: ["OCR corrected in review, to check", "خطای OCR در بازبینی درست شد، بررسی شود"],
    doubt: ["doubtful reading", "خوانش نامطمئن"], orig: ["OCR read", "OCR خوانده بود"], noplace: ["place to check", "جای آن بررسی شود"],
    approx: ["approximate place", "جای تقریبی"], missing: ["Not recorded yet in", "هنوز ثبت نشده در"],
    notfound: ["This word is not in the glossary.", "این واژه در واژه‌نامه نیست."],
    note: ["full meaning", "معنای کامل"], persian: ["Persian", "فارسی"],
    soon: ["Comments will open here soon. Until then, send corrections by opening an issue on GitHub.", "به‌زودی می‌توانید اینجا دیدگاه بنویسید. تا آن زمان، اصلاحات را با یک issue در گیت‌هاب بفرستید."],
    filter: ["Filter: %s", "پالایه: %s"], clear: ["clear", "پاک کردن"], spread: ["How many dialects share a meaning", "یک معنا در چند گویش آمده است"],
    bycat: ["Meanings by category", "معناها بر پایهٔ دسته"]
  };
  function t(k) { return T[k][FA ? 1 : 0]; }
  function num(n) { var s = String(n); return FA ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(u) { return fetch(BASE + u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function catName(c) { return FA ? c.fa : c.en; }
  function inN(n) { return n === 1 ? t("in1") : t("inN").replace("%n", num(n)); }

  function baseMap(el, opt) {
    var map = L.map(el, Object.assign({ scrollWheelZoom: false, zoomSnap: 0.25, attributionControl: true }, opt || {}));
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 12, attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>' }).addTo(map);
    map.fitBounds([[25.0, 44.0], [39.8, 63.3]]);
    return map;
  }

  /* ---------------- directory ---------------- */
  function directory(D) {
    var cats = {}; D.categories.forEach(function (c) { cats[c.id] = c; });
    var state = { cat: "", dialect: -1, q: "", shown: 60 };
    var list = document.getElementById("gl-list"), count = document.getElementById("gl-count");
    var forms = null;   // all forms, loaded on the first query that looks like a dialect form

    document.getElementById("gl-stats").innerHTML =
      '<div><b>' + num(D.meanings.length) + '</b><span>' + t("meanings") + '</span></div>' +
      '<div><b>' + num(D.meanings.reduce(function (a, m) { return a + m[4]; }, 0)) + '</b><span>' + t("forms") + '</span></div>' +
      '<div><b>' + num(D.dialects.length) + '</b><span>' + t("dialects") + '</span></div>';

    // map: one disc per dialect, area by number of entries
    var map = baseMap("gl-map"), max = Math.max.apply(null, D.dialects.map(function (d) { return d.entries; }));
    var marks = [];
    D.dialects.forEach(function (d, i) {
      if (d.lat == null) return;
      var m = L.circleMarker([d.lat, d.lon], { radius: 6 + 22 * Math.sqrt(d.entries / max), className: "gl-disc" + (d.precision === "approximate" ? " approx" : "") })
        .addTo(map).bindTooltip('<b>' + esc(d.id) + '</b><br>' + num(d.entries) + ' ' + t("forms") + (d.precision === "approximate" ? '<br><i>' + t("approx") + '</i>' : ""), { direction: "top" });
      m.on("click", function () { state.dialect = state.dialect === i ? -1 : i; state.shown = 60; render(); });
      marks[i] = m;
    });
    var off = D.dialects.filter(function (d) { return d.lat == null; });
    if (off.length) document.getElementById("gl-map-note").textContent = off.map(function (d) { return d.id; }).join(", ") + ": " + t("noplace");

    // dialect chips (also for dialects without a map point)
    var dc = document.getElementById("gl-dialects");
    dc.innerHTML = D.dialects.map(function (d, i) { return '<button type="button" data-d="' + i + '">' + esc(d.id) + ' <small>' + num(d.entries) + '</small></button>'; }).join("");
    dc.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.d; state.dialect = state.dialect === i ? -1 : i; state.shown = 60; render(); });

    // spread chart: meanings by number of dialects
    var hist = {}; D.meanings.forEach(function (m) { hist[m[3]] = (hist[m[3]] || 0) + 1; });
    var hk = Object.keys(hist).map(Number).sort(function (a, b) { return a - b; }), hmax = Math.max.apply(null, hk.map(function (k) { return hist[k]; }));
    document.getElementById("gl-spread").innerHTML = '<h3>' + t("spread") + '</h3>' + hk.map(function (k) {
      return '<div class="gl-bar"><span>' + num(k) + '</span><i style="--w:' + Math.max(1, Math.sqrt(hist[k] / hmax) * 100).toFixed(1) + '%"></i><b>' + num(hist[k]) + '</b></div>';
    }).join("");

    // categories
    var cc = {}; D.meanings.forEach(function (m) { cc[m[2]] = (cc[m[2]] || 0) + 1; });
    var ce = document.getElementById("gl-cats");
    ce.innerHTML = '<button type="button" data-c="" class="on">' + t("all") + '</button>' + D.categories.map(function (c) {
      return '<button type="button" data-c="' + c.id + '">' + esc(catName(c)) + ' <small>' + num(cc[c.id] || 0) + '</small></button>';
    }).join("");
    ce.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; state.cat = b.dataset.c; state.shown = 60; render(); });

    var input = document.getElementById("gl-q"); input.placeholder = t("search");
    var timer; input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { state.q = input.value.trim(); state.shown = 60; render(); }, 150); });
    document.getElementById("gl-more").textContent = t("more");
    document.getElementById("gl-more").addEventListener("click", function () { state.shown += 120; render(); });

    function loadForms() {
      if (forms) return Promise.resolve(forms);
      var ids = {}; D.meanings.forEach(function (m) { ids[m[0].slice(0, 2)] = 1; });
      return Promise.all(Object.keys(ids).map(function (s) { return get("m/" + s + ".json"); })).then(function (all) {
        forms = {}; all.forEach(function (sh) { Object.keys(sh).forEach(function (id) { forms[id] = sh[id].forms.map(function (f) { return (f.f + " " + f.s).toLowerCase(); }).join(" | "); }); });
        return forms;
      });
    }

    function render() {
      ce.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === state.cat); });
      dc.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", +b.dataset.d === state.dialect); });
      marks.forEach(function (m, i) { if (m) m.getElement() && m.getElement().classList.toggle("on", i === state.dialect); });
      var q = state.q.toLowerCase(), latin = /[a-zāšžčɣ]/i.test(q);
      if (latin && !forms) { loadForms().then(render); }
      var rows = D.meanings.filter(function (m) {
        if (state.cat && m[2] !== state.cat) return false;
        if (state.dialect >= 0 && m[5].indexOf(state.dialect) < 0) return false;
        if (!q) return true;
        if (m[1].indexOf(state.q) >= 0) return true;
        return !!(forms && forms[m[0]] && forms[m[0]].indexOf(q) >= 0);
      });
      var f = [];
      if (state.dialect >= 0) f.push(D.dialects[state.dialect].id);
      if (state.cat) f.push(catName(cats[state.cat]));
      count.innerHTML = num(rows.length) + " " + t("meanings") + (f.length ? ' · ' + esc(t("filter").replace("%s", f.join(", "))) + ' <button type="button" id="gl-clear">' + t("clear") + '</button>' : "");
      var cl = document.getElementById("gl-clear"); if (cl) cl.onclick = function () { state.cat = ""; state.dialect = -1; render(); };
      list.innerHTML = rows.length ? rows.slice(0, state.shown).map(function (m) {
        return '<li><a href="glossary-word.html?m=' + m[0] + '"><b lang="fa">' + esc(m[1]) + '</b><span>' + inN(m[3]) + '</span><i style="--n:' + m[3] + '"></i></a></li>';
      }).join("") : '<li class="gl-none">' + t("none") + '</li>';
      document.getElementById("gl-more").hidden = rows.length <= state.shown;
    }
    render();
  }

  /* ---------------- word page ---------------- */
  function word(D) {
    var id = (new URLSearchParams(location.search).get("m") || "").replace(/[^0-9a-f]/g, "");
    var head = document.getElementById("gw-head");
    if (!id) { head.innerHTML = '<p>' + t("notfound") + '</p>'; return; }
    get("m/" + id.slice(0, 2) + ".json").then(function (sh) {
      var M = sh[id];
      if (!M) { head.innerHTML = '<p>' + t("notfound") + '</p>'; return; }
      var cat = D.categories.filter(function (c) { return c.id === M.cat; })[0];
      document.title = M.fa + " — " + document.title;
      var nd = {}; M.forms.forEach(function (f) { nd[f.d] = 1; });
      head.innerHTML = '<p class="gw-cat"><a href="glossary.html">' + esc(cat ? catName(cat) : "") + '</a></p>' +
        '<h1 lang="fa">' + esc(M.fa) + '</h1><p class="gw-sub">' + t("persian") + ' · ' + inN(Object.keys(nd).length) + '</p>';
      var byD = {}; D.dialects.forEach(function (d) { byD[d.id] = d; });

      // map with the forms written at each place
      var map = baseMap("gw-map"), pts = [];
      var at = {}; M.forms.forEach(function (f) { (at[f.d] = at[f.d] || []).push(f); });
      Object.keys(at).forEach(function (dn) {
        var d = byD[dn]; if (!d || d.lat == null) return;
        var txt = at[dn].map(function (f) { return esc(f.f); }).join(" / ");
        L.marker([d.lat, d.lon], { icon: L.divIcon({ className: "gw-label" + (d.precision === "approximate" ? " approx" : ""), html: '<span>' + txt + '</span><small>' + esc(dn) + '</small>', iconSize: null }) }).addTo(map);
        pts.push([d.lat, d.lon]);
      });
      if (pts.length > 1) map.fitBounds(pts, { padding: [70, 70], maxZoom: 7 });
      else if (pts.length) map.setView(pts[0], 6);

      // table, one row per form, then the dialects that lack it
      var rows = M.forms.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      document.getElementById("gw-table").innerHTML = '<thead><tr><th>' + t("dialect") + '</th><th>' + t("form") + '</th><th>' + t("script") + '</th><th>' + t("source") + '</th><th>' + t("check") + '</th></tr></thead><tbody>' +
        rows.map(function (f) {
          var d = byD[f.d] || {};
          return '<tr><td>' + esc(f.d) + '</td><td class="gw-form" translate="no">' + esc(f.f) + (f.o ? '<br><small class="gw-orig">' + t("orig") + ': ' + esc(f.o) + '</small>' : "") + '</td><td lang="fa">' + esc(f.s) + '</td><td><span lang="fa">' + esc(d.title) + '</span>' +
            (f.p || f.pp ? ', ' + t("page") + ' ' + num(f.p || f.pp) : "") + (f.n ? '<br><small>' + t("note") + ': <span lang="fa">' + esc(f.n) + '</span></small>' : "") +
            '</td><td><span class="gw-check ' + f.c + '">' + t(f.c) + '</span></td></tr>';
        }).join("") + '</tbody>';
      var miss = D.dialects.filter(function (d) { return !nd[d.id]; }).map(function (d) { return d.id; });
      document.getElementById("gw-missing").textContent = miss.length ? t("missing") + ": " + miss.join(", ") : "";
      comments(id);
    }).catch(function () { head.innerHTML = '<p>' + t("notfound") + '</p>'; });
  }

  function comments(id) {
    var C = window.GLOSSARY_COMMENTS || {}, box = document.getElementById("remark42");
    if (!C.host) { box.innerHTML = '<p class="gw-soon">' + t("soon") + '</p>'; return; }
    window.remark_config = { host: C.host, site_id: C.site || "iranvij", url: location.origin + "/glossary-word.html?m=" + id, locale: FA ? "fa" : "en", components: ["embed"], theme: "light" };
    var s = document.createElement("script"); s.src = C.host + "/web/embed.js"; s.defer = true; document.body.appendChild(s);
  }

  function start() {
    get("index.json").then(function (D) {
      if (document.getElementById("gl-list")) directory(D);
      if (document.getElementById("gw-head")) word(D);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
