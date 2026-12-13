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
    bycat: ["Meanings by category", "معناها بر پایهٔ دسته"], alld: ["All dialects", "همهٔ گویش‌ها"],
    allwords: ["All %n words", "همهٔ %n واژه"], thebook: ["About the book", "دربارهٔ کتاب"],
    vcards: ["Cards", "کارت‌ها"], vtable: ["Table across dialects", "جدول در گویش‌ها"],
    tnote: ["meanings found in two or more dialects", "معناهایی که در دو گویش یا بیشتر آمده‌اند"]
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
  var LETTERS = "ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی".split(" ");
  function first(s) { var c = (s || "").trim().charAt(0); return c === "آ" ? "ا" : c; }

  function directory(D) {
    var cats = {}; D.categories.forEach(function (c) { cats[c.id] = c; });
    var P = new URLSearchParams(location.search);
    var dByName = {}; D.dialects.forEach(function (d, i) { dByName[d.id] = i; });
    var state = { cat: P.get("c") || "", dialect: P.has("d") && dByName[P.get("d")] != null ? dByName[P.get("d")] : -1,
                  letter: P.get("l") || "", q: P.get("q") || "", view: P.get("v") === "table" ? "table" : "cards", shown: 60 };
    var list = document.getElementById("gl-list"), count = document.getElementById("gl-count"), tbl = document.getElementById("gl-table");
    var forms = null, table = null;

    document.getElementById("gl-stats").innerHTML =
      '<div><b>' + num(D.meanings.length) + '</b><span>' + t("meanings") + '</span></div>' +
      '<div><b>' + num(D.meanings.reduce(function (a, m) { return a + m[4]; }, 0)) + '</b><span>' + t("forms") + '</span></div>' +
      '<div><b>' + num(D.dialects.length) + '</b><span>' + t("dialects") + '</span></div>';

    // map
    var map = baseMap("gl-map"), max = Math.max.apply(null, D.dialects.map(function (d) { return d.entries; })), marks = [];
    D.dialects.forEach(function (d, i) {
      if (d.lat == null) return;
      var m = L.circleMarker([d.lat, d.lon], { radius: 6 + 22 * Math.sqrt(d.entries / max), className: "gl-disc" + (d.precision === "approximate" ? " approx" : "") })
        .addTo(map).bindTooltip('<b>' + esc(d.id) + '</b><br>' + num(d.entries) + ' ' + t("forms") + (d.precision === "approximate" ? '<br><i>' + t("approx") + '</i>' : ""), { direction: "top" });
      m.on("click", function () { pick(i); });
      marks[i] = m;
    });
    var off = D.dialects.filter(function (d) { return d.lat == null; });
    if (off.length) document.getElementById("gl-map-note").textContent = off.map(function (d) { return d.id; }).join(", ") + ": " + t("noplace");

    // spread chart
    var hist = {}; D.meanings.forEach(function (m) { hist[m[3]] = (hist[m[3]] || 0) + 1; });
    var hk = Object.keys(hist).map(Number).sort(function (a, b) { return a - b; }), hmax = Math.max.apply(null, hk.map(function (k) { return hist[k]; }));
    document.getElementById("gl-spread").innerHTML = '<h3>' + t("spread") + '</h3>' + hk.map(function (k) {
      return '<div class="gl-bar"><span>' + num(k) + '</span><i style="--w:' + Math.max(1, Math.sqrt(hist[k] / hmax) * 100).toFixed(1) + '%"></i><b>' + num(hist[k]) + '</b></div>';
    }).join("");

    // dialect cards: book, place, shortcuts
    var top = {}; D.dialects.forEach(function (d, i) { top[i] = []; });
    D.meanings.forEach(function (m) { if (m[3] > 2) m[5].forEach(function (i) { if (top[i].length < 6) top[i].push(m); }); });
    document.getElementById("gl-dcards").innerHTML = D.dialects.map(function (d, i) {
      return '<article class="gl-dcard" id="d-' + i + '"><h3>' + esc(d.id) + '</h3>' +
        '<p class="gl-dplace">' + esc(d.place || "") + (d.precision === "approximate" ? ' · ' + t("approx") : d.lat == null ? ' · ' + t("noplace") : "") + '</p>' +
        '<p class="gl-dbook"><span lang="fa">' + esc(d.title) + '</span>' + (d.author ? ' — <span lang="fa">' + esc(d.author) + '</span>' : "") + (d.year ? ' (' + esc(d.year) + ')' : "") + '</p>' +
        '<p class="gl-dtop">' + top[i].map(function (m) { return '<a lang="fa" href="glossary-word.html?m=' + m[0] + '">' + esc(m[1]) + '</a>'; }).join("") + '</p>' +
        '<p class="gl-dlinks"><button type="button" data-d="' + i + '">' + t("allwords").replace("%n", num(d.entries)) + '</button> <a href="dialects.html#books">' + t("thebook") + '</a></p></article>';
    }).join("");
    document.getElementById("gl-dcards").addEventListener("click", function (e) { var b = e.target.closest("button[data-d]"); if (b) { pick(+b.dataset.d); document.getElementById("words").scrollIntoView(); } });

    // dialect chips in the browser
    var dc = document.getElementById("gl-dialects");
    dc.innerHTML = '<button type="button" data-d="-1">' + t("alld") + '</button>' + D.dialects.map(function (d, i) { return '<button type="button" data-d="' + i + '">' + esc(d.id) + '</button>'; }).join("");
    dc.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) pick(+b.dataset.d); });
    function pick(i) { state.dialect = state.dialect === i ? -1 : i; state.shown = 60; render(); }

    // categories
    var cc = {}; D.meanings.forEach(function (m) { cc[m[2]] = (cc[m[2]] || 0) + 1; });
    var ce = document.getElementById("gl-cats");
    ce.innerHTML = '<button type="button" data-c="">' + t("all") + '</button>' + D.categories.map(function (c) {
      return '<button type="button" data-c="' + c.id + '">' + esc(catName(c)) + ' <small>' + num(cc[c.id] || 0) + '</small></button>';
    }).join("");
    ce.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; state.cat = b.dataset.c; state.shown = 60; render(); });

    // alphabet
    var lc = {}; D.meanings.forEach(function (m) { var f = first(m[1]); lc[f] = (lc[f] || 0) + 1; });
    var ab = document.getElementById("gl-abc");
    ab.innerHTML = '<button type="button" data-l="">' + t("all") + '</button>' + LETTERS.map(function (l) {
      return '<button type="button" data-l="' + l + '"' + (lc[l] ? "" : " disabled") + '>' + l + '</button>';
    }).join("");
    ab.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; state.letter = b.dataset.l; state.shown = 60; render(); });

    // view switch
    var vs = document.getElementById("gl-view");
    vs.innerHTML = '<button type="button" data-v="cards">' + t("vcards") + '</button><button type="button" data-v="table">' + t("vtable") + '</button>';
    vs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; state.view = b.dataset.v; state.shown = 60; render(); });

    var input = document.getElementById("gl-q"); input.placeholder = t("search"); input.value = state.q;
    var timer; input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { state.q = input.value.trim(); state.shown = 60; render(); }, 150); });
    var more = document.getElementById("gl-more"); more.textContent = t("more");
    more.addEventListener("click", function () { state.shown += 120; render(); });

    function loadForms() {
      if (forms) return Promise.resolve(forms);
      var ids = {}; D.meanings.forEach(function (m) { ids[m[0].slice(0, 2)] = 1; });
      return Promise.all(Object.keys(ids).map(function (s) { return get("m/" + s + ".json"); })).then(function (all) {
        forms = {}; all.forEach(function (sh) { Object.keys(sh).forEach(function (id) { forms[id] = sh[id].forms.map(function (f) { return (f.f + " " + f.s).toLowerCase(); }).join(" | "); }); });
        return forms;
      });
    }
    function sync() {
      var u = new URLSearchParams();
      if (state.dialect >= 0) u.set("d", D.dialects[state.dialect].id);
      if (state.cat) u.set("c", state.cat); if (state.letter) u.set("l", state.letter);
      if (state.q) u.set("q", state.q); if (state.view === "table") u.set("v", "table");
      var s = u.toString(); history.replaceState(null, "", s ? "?" + s + location.hash : location.pathname + location.hash);
    }

    function render() {
      ce.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === state.cat); });
      dc.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", +b.dataset.d === state.dialect); });
      ab.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.l === state.letter); });
      vs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === state.view); });
      marks.forEach(function (m, i) { if (m && m.getElement()) m.getElement().classList.toggle("on", i === state.dialect); });
      var q = state.q.toLowerCase(), latin = /[a-zāšžčɣ?]/i.test(q);
      if (latin && !forms) loadForms().then(render);
      if (state.view === "table" && !table) { get("table.json").then(function (x) { table = x; render(); }); }
      var rows = D.meanings.filter(function (m) {
        if (state.view === "table" && m[3] < 2) return false;
        if (state.cat && m[2] !== state.cat) return false;
        if (state.dialect >= 0 && m[5].indexOf(state.dialect) < 0) return false;
        if (state.letter && first(m[1]) !== state.letter) return false;
        if (!q) return true;
        if (m[1].indexOf(state.q) >= 0) return true;
        return !!(forms && forms[m[0]] && forms[m[0]].indexOf(q) >= 0);
      });
      if (state.letter) rows = rows.slice().sort(function (a, b) { return a[1].localeCompare(b[1], "fa"); });
      var f = [];
      if (state.dialect >= 0) f.push(D.dialects[state.dialect].id);
      if (state.cat) f.push(catName(cats[state.cat]));
      if (state.letter) f.push(state.letter);
      count.innerHTML = num(rows.length) + " " + t("meanings") + (state.view === "table" ? " · " + t("tnote") : "") +
        (f.length ? ' · ' + esc(t("filter").replace("%s", f.join(", "))) + ' <button type="button" id="gl-clear">' + t("clear") + '</button>' : "");
      var cl = document.getElementById("gl-clear"); if (cl) cl.onclick = function () { state.cat = ""; state.dialect = -1; state.letter = ""; render(); };
      var page = rows.slice(0, state.shown);
      list.hidden = state.view === "table"; tbl.hidden = state.view !== "table";
      if (state.view === "table") {
        var cols = D.dialects.map(function (d, i) { return i; }).filter(function (i) { return page.some(function (m) { return m[5].indexOf(i) >= 0; }); });
        tbl.innerHTML = !table ? "" : '<table class="el-grammar-table gl-matrix"><thead><tr><th>' + t("persian") + '</th>' + cols.map(function (i) { return '<th>' + esc(D.dialects[i].id) + '</th>'; }).join("") + '</tr></thead><tbody>' +
          page.map(function (m) { var r = table[m[0]] || {}; return '<tr><th lang="fa"><a href="glossary-word.html?m=' + m[0] + '">' + esc(m[1]) + '</a></th>' + cols.map(function (i) { return '<td translate="no">' + esc(r[i] || "") + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table>';
      } else {
        list.innerHTML = rows.length ? page.map(function (m) {
          return '<li><a href="glossary-word.html?m=' + m[0] + '"><b lang="fa">' + esc(m[1]) + '</b><span>' + inN(m[3]) + '</span><i style="--n:' + m[3] + '"></i></a></li>';
        }).join("") : '<li class="gl-none">' + t("none") + '</li>';
      }
      more.hidden = rows.length <= state.shown;
      sync();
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
