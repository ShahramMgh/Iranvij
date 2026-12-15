/* ============================================================
   Glossary of Iran's dialects
     glossary.html                  home: search, word of the day, themes, dialects, browse
     glossary-dialect.html?d=NAME   one dialect: where it is spoken, its book, its words
     glossary-word.html?m=ID        one meaning across the dialects
   Data: research/pre-iranian-layers/data/glossary/ (scripts/build_glossary.py).
   Comments: Remark42 when GLOSSARY_COMMENTS.host is set (self-hosted), otherwise a notice.
   ============================================================ */
(function () {
  "use strict";
  var BASE = "research/pre-iranian-layers/data/glossary/";
  var FA = window.HV_LANG === "fa";
  var T = {
    meanings: ["meanings", "معنا"], words: ["words", "واژه"], dialects: ["dialects", "گویش"],
    all: ["All", "همه"], search: ["Type a word: مادر, آب, نان … or a dialect form like dey", "واژه‌ای بنویسید: مادر، آب، نان … یا شکلی گویشی مانند dey"],
    dsearch: ["Find a word in this dialect", "واژه‌ای را در این گویش بیابید"],
    more: ["Show more", "بیشتر"], none: ["Nothing found. Try a shorter word, or browse by letter.", "چیزی یافت نشد. واژهٔ کوتاه‌تری بیازمایید، یا بر پایهٔ حرف بگردید."],
    inN: ["in %n dialects", "در %n گویش"], in1: ["in 1 dialect", "در ۱ گویش"],
    dialect: ["Dialect", "گویش"], form: ["Word", "واژه"], script: ["In Persian script", "به خط فارسی"],
    source: ["Source", "منبع"], check: ["Reading", "خوانش"], page: ["p.", "ص"],
    image: ["read from the page image", "خوانده از تصویر صفحه"], both: ["OCR, both spellings agree", "OCR، دو نوشتار هم‌خوان"],
    ocr: ["OCR, not yet checked", "OCR، هنوز بررسی نشده"], fixed: ["corrected in review", "در بازبینی درست شد"],
    doubt: ["doubtful reading", "خوانش نامطمئن"], orig: ["first read as", "نخست خوانده شده بود"],
    missing: ["Not recorded yet in", "هنوز ثبت نشده در"], notfound: ["This word is not in the glossary.", "این واژه در واژه‌نامه نیست."],
    dnotfound: ["This dialect is not in the glossary.", "این گویش در واژه‌نامه نیست."],
    note: ["full meaning", "معنای کامل"], persian: ["Persian", "فارسی"],
    soon: ["Comments will open here soon. Until then, send corrections by opening an issue on GitHub.", "به‌زودی می‌توانید اینجا دیدگاه بنویسید. تا آن زمان، اصلاحات را با یک issue در گیت‌هاب بفرستید."],
    filter: ["Filter: %s", "پالایه: %s"], clear: ["clear", "پاک کردن"],
    alld: ["All dialects", "همهٔ گویش‌ها"], vcards: ["Cards", "کارت‌ها"], vtable: ["Table across dialects", "جدول در گویش‌ها"],
    tnote: ["meanings found in two or more dialects", "معناهایی که در دو گویش یا بیشتر آمده‌اند"],
    open: ["Open the word", "گشودن واژه"], wotd: ["Word of the day", "واژهٔ روز"],
    spokenSrc: ["Places named by Wikipedia", "جاهایی که ویکی‌پدیا نام می‌برد"],
    book: ["Recorded in", "ثبت‌شده در"], aboutbook: ["About the book", "دربارهٔ کتاب"], people: ["Speakers in the atlas", "گویشوران در اطلس"],
    checked: ["checked", "بررسی‌شده"], shared: ["shared with other dialects", "مشترک با گویش‌های دیگر"],
    close: ["Most shared meanings with", "بیشترین معنای مشترک با"],
    closeNote: ["Counted by meanings both books record: a sign of overlap between the two books, not a measure of kinship.", "بر پایهٔ معناهایی که هر دو کتاب ثبت کرده‌اند: نشانهٔ هم‌پوشانی دو کتاب، نه سنجهٔ خویشاوندی."],
    related: ["Related meanings", "معناهای پیوسته"], same: ["dialects share this meaning", "گویش این معنا را دارند"],
    glossary: ["Glossary", "واژه‌نامه"], thedialects: ["Dialects", "گویش‌ها"]
  };
  function t(k) { return T[k][FA ? 1 : 0]; }
  function num(n) { var s = String(n); return FA ? s.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : s.replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  // the glottal stop ʔ is shown as ʼ (the data keeps ʔ)
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/ʔ/g, "ʼ"); }
  var cache = {};
  function get(u) { return cache[u] || (cache[u] = fetch(BASE + u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); })); }
  function catName(c) { return c ? (FA ? c.fa : c.en) : ""; }
  function inN(n) { return n === 1 ? t("in1") : t("inN").replace("%n", num(n)); }
  function wordUrl(id) { return "glossary-word.html?m=" + id; }
  function dialUrl(name) { return "glossary-dialect.html?d=" + encodeURIComponent(name); }
  var COLORS = ["#2f5d9e", "#c0612b", "#2a8a7a", "#8a3d8f", "#b38a1f", "#3d7a2f", "#a33a4a", "#4f6fbf", "#6b5a3a", "#1f7f9e", "#9e4f1f", "#5a3d9e", "#2f8a4f", "#b04a7a", "#4a7f7f", "#7f6a1f", "#3a5f7f", "#8f3d3d", "#3d8f6a"];
  function col(i) { return i < COLORS.length ? COLORS[i] : "hsl(" + Math.round((i * 137.5) % 360) + ",45%,40%)"; }
  // search normalisation: Arabic letters as Persian, no vowel marks, Latin without diacritics
  function fold(s) {
    return String(s || "").toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ً-ْٰ‌‎‏]/g, "")
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ː:]/g, "").replace(/[ʔʼ']/g, "?");
  }
  var LETTERS = "ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی".split(" ");
  function first(s) { var c = (s || "").trim().charAt(0); return c === "آ" ? "ا" : c; }
  function abc(el, has, onPick) {
    el.innerHTML = '<button type="button" data-l="">' + t("all") + '</button>' + LETTERS.map(function (l) { return '<button type="button" data-l="' + l + '"' + (has[l] ? "" : " disabled") + '>' + l + '</button>'; }).join("");
    el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) onPick(b.dataset.l); });
  }

  function baseMap(el) {
    var map = L.map(el, { scrollWheelZoom: false, zoomSnap: 0.25 });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 12, attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>' }).addTo(map);
    map.fitBounds([[26.5, 45.5], [36.5, 59.5]]);
    return map;
  }
  function areaLayer(map, d, color, labels) {
    (d.area || []).forEach(function (p) {
      L.circleMarker([p[0], p[1]], { radius: 4, color: color, weight: 1, fillColor: color, fillOpacity: .35 }).addTo(map)
        .bindTooltip(esc(p[2]), { direction: "top", permanent: !!labels, className: "gl-placetip" });
    });
  }

  /* ---------- live search: any .gl-search box ---------- */
  function liveSearch(box, D) {
    var input = box.querySelector("input"), out = box.querySelector(".gl-suggest"), list = null, sel = -1, items = [];
    var nd = {}; D.meanings.forEach(function (m) { nd[m[0]] = m[3]; });
    input.placeholder = t("search");
    function load() { return list ? Promise.resolve(list) : get("search.json").then(function (x) { list = x.map(function (r) { return [r[0], r[1], fold(r[1]), fold(r[2]), r[2]]; }); return list; }); }
    function run() {
      var q = fold(input.value.trim());
      if (!q) { out.hidden = true; return; }
      load().then(function (all) {
        if (fold(input.value.trim()) !== q) return;
        var sc = [];
        for (var i = 0; i < all.length; i++) {
          var r = all[i], s = -1;
          if (r[2] === q) s = 0; else if (r[2].indexOf(q) === 0) s = 1; else if ((" " + r[2]).indexOf(" " + q) >= 0) s = 2; else if (r[2].indexOf(q) >= 0) s = 3;
          else if ((" " + r[3]).indexOf(" " + q) >= 0) s = 4; else if (q.length > 2 && r[3].indexOf(q) >= 0) s = 5;
          if (s >= 0) sc.push([s, -(nd[r[0]] || 1), r[1].length, r]);
        }
        sc.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
        items = sc.slice(0, 8).map(function (x) { return x[3]; }); sel = items.length ? 0 : -1;
        out.innerHTML = items.length ? items.map(function (r, k) {
          return '<a role="option" href="' + wordUrl(r[0]) + '"' + (k === 0 ? ' class="on"' : "") + '><b lang="fa">' + esc(r[1]) + '</b><span translate="no">' +
            esc(r[4].split(" ").slice(0, 5).join(" · ")) + '</span><small>' + inN(nd[r[0]] || 1) + '</small></a>';
        }).join("") : '<p class="gl-suggest-none">' + t("none") + '</p>';
        out.hidden = false;
      });
    }
    var timer;
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(run, 80); });
    input.addEventListener("focus", function () { load(); if (input.value) run(); });
    input.addEventListener("keydown", function (e) {
      var a = out.querySelectorAll("a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!a.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length; a.forEach(function (x, k) { x.classList.toggle("on", k === sel); }); }
      else if (e.key === "Enter") { e.preventDefault(); if (items[sel]) location.href = wordUrl(items[sel][0]); }
      else if (e.key === "Escape") out.hidden = true;
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) out.hidden = true; });
    box.querySelectorAll("[data-try]").forEach(function (b) { b.addEventListener("click", function () { input.value = b.dataset.try; input.focus(); run(); }); });
  }

  /* ---------- home ---------- */
  function home(D) {
    var cats = {}; D.categories.forEach(function (c) { cats[c.id] = c; });
    document.getElementById("gl-stats").innerHTML = '<div><b>' + num(D.meanings.length) + '</b><span>' + t("meanings") + '</span></div><div><b>' +
      num(D.meanings.reduce(function (a, m) { return a + m[4]; }, 0)) + '</b><span>' + t("words") + '</span></div><div><b>' + num(D.dialects.length) + '</b><span>' + t("dialects") + '</span></div>';

    // word of the day: one of the 200 most shared meanings, changing daily
    var top = D.meanings.filter(function (m) { return m[3] >= 3; }).slice(0, 200);
    var w = top[Math.floor(Date.now() / 864e5) % top.length];
    get("table.json").then(function (tb) {
      var r = tb[w[0]] || {};
      document.getElementById("gl-wotd").innerHTML = '<p class="gl-kicker">' + t("wotd") + '</p><h2 lang="fa"><a href="' + wordUrl(w[0]) + '">' + esc(w[1]) + '</a></h2>' +
        '<p class="gl-wotd-sub">' + esc(catName(cats[w[2]])) + ' · ' + inN(w[3]) + '</p><ul class="gl-wotd-forms">' + Object.keys(r).map(function (i) {
          return '<li style="--c:' + col(+i) + '"><b translate="no">' + esc(r[i]) + '</b><a href="' + dialUrl(D.dialects[i].id) + '">' + esc(D.dialects[i].id) + '</a></li>';
        }).join("") + '</ul><a class="gl-btn" href="' + wordUrl(w[0]) + '">' + t("open") + '</a>';
    });

    // themes: the most shared meanings of each category
    document.getElementById("gl-themes").innerHTML = ["people", "body", "animals", "plants", "nature", "home", "food", "time"].map(function (c) {
      return '<article class="gl-theme"><h3><a href="?c=' + c + '#browse">' + esc(catName(cats[c])) + '</a></h3><p>' +
        D.meanings.filter(function (m) { return m[2] === c; }).slice(0, 6).map(function (m) { return '<a lang="fa" href="' + wordUrl(m[0]) + '">' + esc(m[1]) + '</a>'; }).join("") + '</p></article>';
    }).join("");

    // map and dialect cards
    var map = baseMap("gl-map"), max = Math.max.apply(null, D.dialects.map(function (d) { return d.entries; }));
    D.dialects.forEach(function (d, i) {
      if (d.lat == null) return;
      areaLayer(map, d, col(i));
      L.circleMarker([d.lat, d.lon], { radius: 6 + 18 * Math.sqrt(d.entries / max), color: "#fff", weight: 1.5, fillColor: col(i), fillOpacity: .85, className: "gl-disc" })
        .addTo(map).bindTooltip('<b>' + esc(d.id) + '</b><br>' + num(d.entries) + ' ' + t("words"), { direction: "top" })
        .on("click", function () { location.href = dialUrl(d.id); });
    });
    document.getElementById("gl-dcards").innerHTML = D.dialects.map(function (d, i) {
      return '<a class="gl-dcard" href="' + dialUrl(d.id) + '" style="--c:' + col(i) + '"><b>' + esc(d.id) + '</b><span>' + esc(d.group || d.place || "") + '</span><small>' + num(d.entries) + ' ' + t("words") + ' · ' + esc(d.place || "") + '</small></a>';
    }).join("");
    browse(D, cats);
  }

  /* ---------- browse everything (home) ---------- */
  function browse(D, cats) {
    var P = new URLSearchParams(location.search), dByName = {};
    D.dialects.forEach(function (d, i) { dByName[d.id] = i; });
    var st = { cat: P.get("c") || "", dialect: P.has("d") && dByName[P.get("d")] != null ? dByName[P.get("d")] : -1, letter: P.get("l") || "", view: P.get("v") === "table" ? "table" : "cards", shown: 60 };
    var list = document.getElementById("gl-list"), count = document.getElementById("gl-count"), tbl = document.getElementById("gl-table"), more = document.getElementById("gl-more"), table = null;
    var lc = {}, cc = {}; D.meanings.forEach(function (m) { lc[first(m[1])] = 1; cc[m[2]] = (cc[m[2]] || 0) + 1; });
    var ab = document.getElementById("gl-abc"), ce = document.getElementById("gl-cats"), dc = document.getElementById("gl-dialects"), vs = document.getElementById("gl-view");
    abc(ab, lc, function (l) { st.letter = l; st.shown = 60; render(); });
    function chips(el, html, key, isNum) {
      el.innerHTML = html;
      el.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; st[key] = isNum ? +b.dataset.v : b.dataset.v; st.shown = 60; render(); });
    }
    chips(ce, '<button type="button" data-v="">' + t("all") + '</button>' + D.categories.map(function (c) { return '<button type="button" data-v="' + c.id + '">' + esc(catName(c)) + ' <small>' + num(cc[c.id] || 0) + '</small></button>'; }).join(""), "cat");
    chips(dc, '<button type="button" data-v="-1">' + t("alld") + '</button>' + D.dialects.map(function (d, i) { return '<button type="button" data-v="' + i + '">' + esc(d.id) + '</button>'; }).join(""), "dialect", true);
    chips(vs, '<button type="button" data-v="cards">' + t("vcards") + '</button><button type="button" data-v="table">' + t("vtable") + '</button>', "view");
    more.textContent = t("more"); more.addEventListener("click", function () { st.shown += 120; render(); });
    function sync() {
      var u = new URLSearchParams();
      if (st.dialect >= 0) u.set("d", D.dialects[st.dialect].id);
      if (st.cat) u.set("c", st.cat); if (st.letter) u.set("l", st.letter); if (st.view === "table") u.set("v", "table");
      var s = u.toString(); history.replaceState(null, "", (s ? "?" + s : location.pathname) + location.hash);
    }
    function render() {
      ab.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.l === st.letter); });
      ce.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === st.cat); });
      dc.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", +b.dataset.v === st.dialect); });
      vs.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === st.view); });
      if (st.view === "table" && !table) get("table.json").then(function (x) { table = x; render(); });
      var rows = D.meanings.filter(function (m) {
        return !(st.view === "table" && m[3] < 2) && !(st.cat && m[2] !== st.cat) && !(st.dialect >= 0 && m[5].indexOf(st.dialect) < 0) && !(st.letter && first(m[1]) !== st.letter);
      });
      if (st.letter) rows = rows.slice().sort(function (a, b) { return a[1].localeCompare(b[1], "fa"); });
      var f = []; if (st.dialect >= 0) f.push(D.dialects[st.dialect].id); if (st.cat) f.push(catName(cats[st.cat])); if (st.letter) f.push(st.letter);
      count.innerHTML = num(rows.length) + " " + t("meanings") + (st.view === "table" ? " · " + t("tnote") : "") + (f.length ? ' · ' + esc(t("filter").replace("%s", f.join(", "))) + ' <button type="button" id="gl-clear">' + t("clear") + '</button>' : "");
      var cl = document.getElementById("gl-clear"); if (cl) cl.onclick = function () { st.cat = ""; st.dialect = -1; st.letter = ""; render(); };
      var pg = rows.slice(0, st.shown);
      list.hidden = st.view === "table"; tbl.hidden = st.view !== "table";
      if (st.view === "table") {
        var cols = D.dialects.map(function (d, i) { return i; }).filter(function (i) { return pg.some(function (m) { return m[5].indexOf(i) >= 0; }); });
        tbl.innerHTML = !table ? "" : '<table class="el-grammar-table gl-matrix"><thead><tr><th>' + t("persian") + '</th>' + cols.map(function (i) { return '<th><a href="' + dialUrl(D.dialects[i].id) + '">' + esc(D.dialects[i].id) + '</a></th>'; }).join("") + '</tr></thead><tbody>' +
          pg.map(function (m) { var r = table[m[0]] || {}; return '<tr><th lang="fa"><a href="' + wordUrl(m[0]) + '">' + esc(m[1]) + '</a></th>' + cols.map(function (i) { return '<td translate="no">' + esc(r[i] || "") + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table>';
      } else {
        list.innerHTML = rows.length ? pg.map(function (m) { return '<li><a href="' + wordUrl(m[0]) + '"><b lang="fa">' + esc(m[1]) + '</b><span>' + inN(m[3]) + '</span><i style="--n:' + m[3] + '"></i></a></li>'; }).join("") : '<li class="gl-none">' + t("none") + '</li>';
      }
      more.hidden = rows.length <= st.shown;
      sync();
    }
    render();
  }

  /* ---------- dialect page ---------- */
  function dialectPage(D) {
    var name = new URLSearchParams(location.search).get("d"), n = -1;
    D.dialects.forEach(function (d, i) { if (d.id === name) n = i; });
    var head = document.getElementById("gd-head");
    if (n < 0) { head.innerHTML = '<h1>' + t("dnotfound") + '</h1><p><a href="glossary.html">' + t("glossary") + '</a></p>'; return; }
    var d = D.dialects[n], c = col(n);
    document.title = d.id + " — " + document.title;
    document.documentElement.style.setProperty("--dc", c);
    var sharedN = D.meanings.filter(function (m) { return m[3] > 1 && m[5].indexOf(n) >= 0; }).length;
    head.innerHTML = '<nav class="gl-crumbs"><a href="glossary.html">' + t("glossary") + '</a> › <a href="glossary.html#dialects">' + t("thedialects") + '</a></nav>' +
      '<h1>' + esc(d.id) + '</h1><p class="gd-group">' + esc(d.group || "") + (d.place ? (d.group ? " · " : "") + esc(d.place) : "") + '</p>' +
      '<div class="gl-stats"><div><b>' + num(d.entries) + '</b><span>' + t("words") + '</span></div><div><b>' + num(Math.round(100 * d.checked / Math.max(1, d.entries))) + '%</b><span>' + t("checked") + '</span></div><div><b>' + num(sharedN) + '</b><span>' + t("shared") + '</span></div></div>';

    var map = baseMap("gd-map"), pts = [];
    areaLayer(map, d, c, (d.area || []).length <= 8);
    (d.area || []).forEach(function (p) { pts.push([p[0], p[1]]); });
    if (d.lat != null) { L.circleMarker([d.lat, d.lon], { radius: 9, color: "#fff", weight: 2, fillColor: c, fillOpacity: .9 }).addTo(map).bindTooltip(esc(d.place), { direction: "top" }); pts.push([d.lat, d.lon]); }
    if (pts.length > 1) map.fitBounds(pts, { padding: [50, 50], maxZoom: 8 }); else if (pts.length) map.setView(pts[0], 8);
    document.getElementById("gd-mapnote").innerHTML = t("spokenSrc") + (d.area_scope ? ': ' + esc(d.area_scope) : "") + (d.area_source ? ' (<a href="' + esc(d.area_source) + '" target="_blank" rel="noopener">Wikipedia</a>)' : "") + '.';

    var ppl = (d.people || "").split(";").filter(Boolean), close = Object.keys(d.shared || {}).sort(function (a, b) { return d.shared[b] - d.shared[a]; }).slice(0, 5), cmax = close.length ? d.shared[close[0]] : 1;
    document.getElementById("gd-about").innerHTML =
      '<div><h3>' + t("book") + '</h3><p lang="fa" class="gd-book">' + esc(d.title) + '</p><p class="gd-meta" lang="fa">' + esc(d.author) + (d.year ? ' · ' + esc(d.year) : "") + '</p><p><a href="dialects.html#books">' + t("aboutbook") + '</a></p>' +
      (ppl.length ? '<h3>' + t("people") + '</h3><p>' + ppl.map(function (p) { return '<a class="gl-btn ghost" href="explore.html#people=' + p + '">' + esc(p.charAt(0).toUpperCase() + p.slice(1)) + '</a>'; }).join(" ") + '</p>' : "") + '</div>' +
      '<div><h3>' + t("close") + '</h3>' + close.map(function (j) {
        return '<a class="gd-close" href="' + dialUrl(D.dialects[j].id) + '"><span>' + esc(D.dialects[j].id) + '</span><i style="--w:' + (100 * d.shared[j] / cmax).toFixed(0) + '%;--c:' + col(+j) + '"></i><b>' + num(d.shared[j]) + '</b></a>';
      }).join("") + '<p class="gl-small">' + t("closeNote") + '</p></div>';

    get("d/" + n + ".json").then(function (rows) {
      var st = { q: "", letter: "", shown: 80 }, nd = {};
      D.meanings.forEach(function (m) { nd[m[0]] = m[3]; });
      var input = document.getElementById("gd-q"), list = document.getElementById("gd-list"), more = document.getElementById("gd-more"), cnt = document.getElementById("gd-count");
      input.placeholder = t("dsearch"); more.textContent = t("more");
      var lc = {}; rows.forEach(function (r) { lc[first(r[1])] = 1; });
      var ab = document.getElementById("gd-abc");
      abc(ab, lc, function (l) { st.letter = l; st.shown = 80; draw(); });
      var timer; input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { st.q = fold(input.value.trim()); st.shown = 80; draw(); }, 100); });
      more.addEventListener("click", function () { st.shown += 200; draw(); });
      function draw() {
        ab.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.l === st.letter); });
        var r = rows.filter(function (x) { return (!st.letter || first(x[1]) === st.letter) && (!st.q || fold(x[1]).indexOf(st.q) >= 0 || fold(x[2]).indexOf(st.q) >= 0); });
        cnt.textContent = num(r.length) + " " + t("words");
        list.innerHTML = r.length ? r.slice(0, st.shown).map(function (x) {
          return '<li><a href="' + wordUrl(x[0]) + '"><b translate="no">' + esc(x[2]) + '</b><span lang="fa">' + esc(x[1]) + '</span>' +
            (nd[x[0]] > 1 ? '<em title="' + num(nd[x[0]]) + ' ' + t("same") + '">' + num(nd[x[0]]) + '</em>' : "") + '<i class="dot ' + x[3] + '" title="' + t(x[3]) + '"></i></a></li>';
        }).join("") : '<li class="gl-none">' + t("none") + '</li>';
        more.hidden = r.length <= st.shown;
      }
      draw();
    });
  }

  /* ---------- word page ---------- */
  function word(D) {
    var id = (new URLSearchParams(location.search).get("m") || "").replace(/[^0-9a-f]/g, "");
    var head = document.getElementById("gw-head");
    var fail = function () { head.innerHTML = '<h1>' + t("notfound") + '</h1><p><a href="glossary.html">' + t("glossary") + '</a></p>'; };
    if (!id) return fail();
    get("m/" + id.slice(0, 2) + ".json").then(function (sh) {
      var M = sh[id]; if (!M) return fail();
      var cat = D.categories.filter(function (c) { return c.id === M.cat; })[0];
      document.title = M.fa + " — " + document.title;
      var byD = {}; D.dialects.forEach(function (d, i) { byD[d.id] = d; d._i = i; });
      var at = {}; M.forms.forEach(function (f) { (at[f.d] = at[f.d] || []).push(f); });
      var names = Object.keys(at);
      head.innerHTML = '<nav class="gl-crumbs"><a href="glossary.html">' + t("glossary") + '</a> › <a href="glossary.html?c=' + M.cat + '#browse">' + esc(catName(cat)) + '</a></nav>' +
        '<h1 lang="fa">' + esc(M.fa) + '</h1><p class="gw-sub">' + t("persian") + ' · ' + inN(names.length) + '</p>' +
        '<ul class="gw-strip">' + names.map(function (dn) {
          return '<li style="--c:' + col(byD[dn] ? byD[dn]._i : 0) + '"><b translate="no">' + esc(at[dn].map(function (f) { return f.f; }).join(" / ")) + '</b><a href="' + dialUrl(dn) + '">' + esc(dn) + '</a></li>';
        }).join("") + '</ul>';

      var map = baseMap("gw-map"), pts = [];
      names.forEach(function (dn) {
        var d = byD[dn]; if (!d || d.lat == null) return;
        var c = col(d._i);
        areaLayer(map, d, c);
        L.marker([d.lat, d.lon], { icon: L.divIcon({ className: "gw-label", html: '<span style="--c:' + c + '">' + at[dn].map(function (f) { return esc(f.f); }).join(" / ") + '</span><small>' + esc(dn) + '</small>', iconSize: null }) })
          .addTo(map).on("click", function () { location.href = dialUrl(dn); });
        pts.push([d.lat, d.lon]);
      });
      if (pts.length > 1) map.fitBounds(pts, { padding: [70, 70], maxZoom: 7 }); else if (pts.length) map.setView(pts[0], 6);

      var rows = M.forms.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      document.getElementById("gw-table").innerHTML = '<thead><tr><th>' + t("dialect") + '</th><th>' + t("form") + '</th><th>' + t("script") + '</th><th>' + t("source") + '</th><th>' + t("check") + '</th></tr></thead><tbody>' +
        rows.map(function (f) {
          var d = byD[f.d] || {};
          return '<tr><td><a href="' + dialUrl(f.d) + '">' + esc(f.d) + '</a></td><td class="gw-form" translate="no">' + esc(f.f) + (f.o ? '<br><small class="gw-orig">' + t("orig") + ': ' + esc(f.o) + '</small>' : "") + '</td><td lang="fa">' + esc(f.s) +
            '</td><td><span lang="fa">' + esc(d.title) + '</span>' + (f.p || f.pp ? ', ' + t("page") + ' ' + num(f.p || f.pp) : "") + (f.n ? '<br><small>' + t("note") + ': <span lang="fa">' + esc(f.n) + '</span></small>' : "") +
            '</td><td><span class="gw-check ' + f.c + '">' + t(f.c) + '</span></td></tr>';
        }).join("") + '</tbody>';
      var miss = D.dialects.filter(function (d) { return !at[d.id]; });
      document.getElementById("gw-missing").innerHTML = miss.length ? t("missing") + ": " + miss.map(function (d) { return '<a href="' + dialUrl(d.id) + '">' + esc(d.id) + '</a>'; }).join(", ") : "";
      var rel = D.meanings.filter(function (m) { return m[2] === M.cat && m[0] !== id && m[3] > 1; }).slice(0, 16);
      document.getElementById("gw-related").innerHTML = rel.length ? '<h2>' + t("related") + '</h2><p class="gl-relchips">' + rel.map(function (m) { return '<a lang="fa" href="' + wordUrl(m[0]) + '">' + esc(m[1]) + ' <small>' + num(m[3]) + '</small></a>'; }).join("") + '</p>' : "";
      comments(id);
    }).catch(fail);
  }

  function comments(id) {
    var C = window.GLOSSARY_COMMENTS || {}, box = document.getElementById("remark42");
    if (!box) return;
    if (!C.host) { box.innerHTML = '<p class="gw-soon">' + t("soon") + '</p>'; return; }
    window.remark_config = { host: C.host, site_id: C.site || "iranvij", url: location.origin + "/glossary-word.html?m=" + id, locale: FA ? "fa" : "en", components: ["embed"], theme: "light" };
    var s = document.createElement("script"); s.src = C.host + "/web/embed.js"; s.defer = true; document.body.appendChild(s);
  }

  function start() {
    get("index.json").then(function (D) {
      document.querySelectorAll(".gl-search").forEach(function (b) { liveSearch(b, D); });
      if (document.getElementById("gl-themes")) home(D);
      if (document.getElementById("gd-head")) dialectPage(D);
      if (document.getElementById("gw-head")) word(D);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
