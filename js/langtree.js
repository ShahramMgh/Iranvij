/* ============================================================
   histoviz — language-tree.html: the family tree of Iran's languages.
   Data: js/lang-tree-data.js (tools/lang-tree.js, from the Atlas of the
   Languages of Iran). Two views of one tree:
     Tree — a nested list, folded to the main branches, with search;
     Web  — a radial chart of the whole family, with the contact and
            ethnic links drawn across it.
   A variety with no parent by descent hangs under its contact or ethnic
   parent and says so; one with two parents sits under the first and
   names the second.
   ============================================================ */
(function () {
  "use strict";
  var D = window.LANG_TREE; if (!D) return;
  var fa = window.HV_LANG === "fa";
    if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
    var foot = document.querySelector("body > footer"); if (foot) foot.innerHTML = 'رده‌بندی بر پایهٔ «اطلس زبان‌های ایران» (ویراستهٔ اریک انبی، مرتضی طاهری اردلی و همکاران، دانشگاه کارلتون) است: رده‌بندی کاری و تارنمای پیوندهای زبانی آن، <a href="https://iranatlas.net/index.html?module=module.classification" target="_blank" rel="noopener">iranatlas.net</a>. بخشی از پروژهٔ اطلس یادگار ایران.';
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  var T = fa ? {
    title: "درخت زبان‌های ایران", sub: "همهٔ زبان‌ها و گویش‌های ایران، خانواده به خانواده",
    lead: "هر زبان و گویش ایران در جای خود در خانواده‌اش. پیوندها سه گونه‌اند: <b>تبار</b> (از کدام زبان آمده)، <b>همسایگی</b> (همانندی از راه هم‌نشینی با زبان‌های همسایه) و <b>قومی</b> (گویشوران خود را از کدام گروه می‌دانند). این درخت بر پایهٔ رده‌بندی کاری «اطلس زبان‌های ایران» است و به‌تدریج با سرچشمه‌های خود ما و گویش‌های واژه‌نامه کامل می‌شود.",
    families: "خانوادهٔ زبانی", languages: "زبان", groups: "گروه گویشی", dialects: "گویش",
    tree: "درخت", web: "تارنما", search: "جست‌وجوی زبان یا گویش، به فارسی یا لاتین…", open: "گشودن همه", close: "بستن همه",
    type: { "language family": "خانواده", "language": "زبان", "dialect group": "گروه گویشی", "dialect": "گویش", "": "" },
    many: "(گونه‌های بسیار)", other: "(گونه‌های دیگر)", extinct: "از میان رفته", outside: "بیرون از ایران",
    also: "نیز زیرِ", byC: "پیوند همسایگی با", byE: "پیوند قومی با", cOf: "همسایگی:", eOf: "قومی:",
    unplaced: "هنوز جای‌گذاری نشده", none: "چیزی یافت نشد.", found: function (n) { return num(n) + " یافته"; },
    gen: "تبار", con: "همسایگی", eth: "قومی", glotto: "گلوتولوگ", names: "نام‌های دیگر", in: "در",
    webHint: "روی هر شاخه کلیک کنید تا باز یا بسته شود؛ عدد کنار نام، شمار گونه‌های درون آن است. با چرخ موشواره بزرگ و کوچک کنید و با کشیدن جابه‌جا شوید.",
    src: "سرچشمه: رده‌بندی کاری و تارنمای پیوندهای زبانی «اطلس زبان‌های ایران» (اریک انبی، دانشگاه کارلتون)",
    fetched: "برداشته‌شده در", reset: "بازگشت"
  } : {
    title: "Family tree of Iran's languages", sub: "Every language and dialect of Iran, family by family",
    lead: "Each language and dialect of Iran in its place in its family. Links are of three kinds: <b>descent</b> (which language it comes from), <b>contact</b> (likeness gained from living beside other languages) and <b>ethnic</b> (which group its speakers count themselves part of). The tree follows the working classification of the Atlas of the Languages of Iran, and will be completed step by step with our own sources and the dialects of the glossary.",
    families: "language families", languages: "languages", groups: "dialect groups", dialects: "dialects",
    tree: "Tree", web: "Web", search: "Find a language or dialect, in Latin or Persian letters…", open: "Open all", close: "Close all",
    type: { "language family": "family", "language": "language", "dialect group": "dialect group", "dialect": "dialect", "": "" },
    many: "(many varieties)", other: "(other varieties)", extinct: "extinct", outside: "outside Iran",
    also: "also under", byC: "linked by contact to", byE: "linked by ethnicity to", cOf: "contact:", eOf: "ethnic:",
    unplaced: "Not yet placed", none: "Nothing found.", found: function (n) { return num(n) + " found"; },
    gen: "descent", con: "contact", eth: "ethnic", glotto: "Glottolog", names: "Other names", in: "in",
    webHint: "Click a branch to open or close it; the number beside a name counts the varieties inside. Zoom with the wheel or a pinch, drag to move.",
    src: "Source: working classification and language relation web of the Atlas of the Languages of Iran (Erik Anonby, Carleton University)",
    fetched: "fetched", reset: "Reset"
  };

  /* ---------- the tree ---------- */
  var N = D.nodes, by = {}, kids = {}, roots = [];
  N.forEach(function (n) { by[n.id] = n; kids[n.id] = []; });
  N.forEach(function (n) {
    var up = (n.p && n.p[0]) || (n.c && n.c[0]) || (n.e && n.e[0]);
    if (up && by[up]) { n.up = up; n.via = n.p ? "" : n.c ? "c" : "e"; kids[up].push(n.id); }
  });
  // guard against loops made by contact / ethnic attachments
  N.forEach(function (n) { var seen = {}, x = n; while (x && x.up) { if (seen[x.id]) { kids[x.up] = kids[x.up].filter(function (k) { return k !== x.id; }); x.up = null; break; } seen[x.id] = 1; x = by[x.up]; } });
  var UNPLACED = { id: "_none", en: T.unplaced, fa: T.unplaced, type: "", virtual: 1 };
  by._none = UNPLACED; kids._none = [];
  N.forEach(function (n) { if (!n.up) { if (kids[n.id].length) roots.push(n.id); else { n.up = "_none"; kids._none.push(n.id); } } });
  if (kids._none.length) roots.push("_none");
  var ORDER = ["Indo-European", "Turkic", "Semitic", "Kartvelian", "Dravidian", "sign language"];
  roots.sort(function (a, b) { var i = ORDER.indexOf(by[a].en), j = ORDER.indexOf(by[b].en); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });

  var desc = {};
  (function count(ids) { ids.forEach(function (id) { count(kids[id]); desc[id] = kids[id].reduce(function (s, k) { return s + 1 + desc[k]; }, 0); }); })(roots);
  var depth = {};
  (function walk(ids, d) { ids.forEach(function (id) { depth[id] = d; walk(kids[id], d + 1); }); })(roots, 0);

  /* colours: one per branch of the family, read from the first two levels */
  var HUE = { "Iranic": "#1f4fa8", "Indic": "#b0602a", "Armenian": "#8a3f6e", "Turkic": "#2f8a6a", "Semitic": "#a8842a", "Kartvelian": "#6b5aa8", "Dravidian": "#9a4a3a", "sign language": "#4a7a8c" };
  var branch = {};
  function colourOf(id) {
    if (branch[id]) return branch[id];
    var x = by[id], c = "#6b7489";
    while (x) { if (HUE[x.en]) { c = HUE[x.en]; break; } x = by[x.up]; }
    return (branch[id] = c);
  }

  var name = function (n) {
    if (/^\(many varieties\)$/i.test(n.en)) return T.many;
    if (/^\(other varieties\)$/i.test(n.en)) return T.other;
    if (fa && !n.fa && n.en === "Kartvelian") return "کارتولی";
    return fa ? (n.fa || n.en) : n.en;
  };
  var other = function (n) { if (/^\(/.test(n.en)) return ""; return fa ? (n.fa ? n.en : "") : n.fa; };
  var placeholder = function (n) { return /^\(/.test(n.en); };

  /* ---------- hero ---------- */
  var cnt = function (t) { return N.filter(function (n) { return n.type === t; }).length; };
  var hero = document.getElementById("ltHero");
  document.title = T.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
  hero.innerHTML = '<p class="eyebrow"><a href="languages.html">' + (fa ? "زبان‌های ایران" : "Languages of Iran") + '</a></p>' +
    '<h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.lead + '</p><p class="el-lead"><a href="language-map.html' + (fa ? '?lang=fa' : '') + '">' + (fa ? "نقشهٔ زبان‌ها: جای فهرست‌های واژه ←" : "Map of the languages: where the word lists were recorded →") + '</a></p>' +
    '<div class="el-stats">' + [["language family", T.families], ["language", T.languages], ["dialect group", T.groups], ["dialect", T.dialects]].map(function (x) {
      return '<div class="el-stat"><b>' + num(cnt(x[0])) + '</b><span>' + x[1] + '</span></div>'; }).join("") + '</div>';

  /* ---------- tools ---------- */
  var main = document.getElementById("ltMain");
  main.innerHTML =
    '<div class="lt-bar">' +
      '<div class="seg lt-views" role="tablist"><button type="button" data-v="tree" aria-pressed="true">' + T.tree + '</button><button type="button" data-v="web" aria-pressed="false">' + T.web + '</button></div>' +
      '<input type="search" class="lt-q" id="ltQ" placeholder="' + esc(T.search) + '" aria-label="' + esc(T.search) + '" autocomplete="off">' +
      '<span class="lt-found" id="ltFound" aria-live="polite"></span>' +
      '<span class="lt-acts"><button type="button" class="lt-btn" data-a="open">' + T.open + '</button><button type="button" class="lt-btn" data-a="close">' + T.close + '</button></span>' +
    '</div>' +
    '<p class="lt-key"><span class="lt-k lt-k-g">' + T.gen + '</span><span class="lt-k lt-k-c">' + T.con + '</span><span class="lt-k lt-k-e">' + T.eth + '</span>' +
      Object.keys(HUE).filter(function (k) { return N.some(function (n) { return n.en === k; }); }).map(function (k) {
        var n = N.filter(function (x) { return x.en === k; })[0];
        return '<span class="lt-sw" style="--c:' + HUE[k] + '">' + esc(name(n)) + '</span>'; }).join("") + '</p>' +
    '<div class="lt-tree" id="ltTree" role="tree"></div>' +
    '<div class="lt-web" id="ltWeb" hidden><p class="lt-hint">' + T.webHint + '</p><div class="lt-stage"><svg id="ltSvg" role="img" aria-label="' + esc(T.title) + '"></svg>' +
      '<button type="button" class="lt-btn lt-reset" id="ltReset">' + T.reset + '</button><div class="lt-tip" id="ltTip" hidden></div></div><div class="lt-info" id="ltInfo" hidden></div></div>' +
    '<p class="lt-src">' + T.src + ': <a href="https://iranatlas.net/index.html?module=module.classification" target="_blank" rel="noopener">iranatlas.net</a> · ' + T.fetched + ' ' + esc(fa ? new Date(D.fetched + "T12:00:00").toLocaleDateString("fa-IR") : D.fetched) + '</p>';

  /* ---------- tree view ---------- */
  var open = {};
  roots.forEach(function (r) { open[r] = true; kids[r].forEach(function (k) { open[k] = true; kids[k].forEach(function (g) { if (by[g].en === "Iranic") open[g] = true; }); }); });
  var tags = function (n) {
    var h = "";
    if (n.x) h += '<span class="lt-tag lt-tag-x">† ' + T.extinct + '</span>';
    if (n.out) h += '<span class="lt-tag">' + T.outside + '</span>';
    if (n.via) h += '<span class="lt-tag lt-tag-' + n.via + '">' + (n.via === "c" ? T.byC : T.byE) + ' ' + jump(n.up) + '</span>';
    if (n.p && n.p.length > 1) n.p.slice(1).forEach(function (q) { h += '<span class="lt-tag">' + T.also + ' ' + jump(q) + '</span>'; });
    (n.c || []).forEach(function (q) { if (!(n.via === "c" && q === n.up)) h += '<span class="lt-tag lt-tag-c">' + T.cOf + ' ' + jump(q) + '</span>'; });
    (n.e || []).forEach(function (q) { if (!(n.via === "e" && q === n.up)) h += '<span class="lt-tag lt-tag-e">' + T.eOf + ' ' + jump(q) + '</span>'; });
    return h;
  };
  function jump(id) { var m = by[id]; return m ? '<a href="#v=' + esc(id) + '" data-j="' + esc(id) + '">' + esc(name(m)) + '</a>' : ""; }
  function row(id, match) {
    var n = by[id], ks = kids[id], isOpen = !!open[id], c = colourOf(id), o = other(n);
    if (match && !match[id]) return "";
    var label = (placeholder(n) ? '<span class="lt-n lt-n-ph">' + mark(name(n), match) + '</span>' : '<a class="lt-n" href="language.html?v=' + encodeURIComponent(id) + (fa ? '&lang=fa' : '') + '">' + mark(name(n), match) + '</a>') +
      (o ? '<span class="lt-o" ' + (fa ? 'dir="ltr"' : 'lang="fa" dir="rtl"') + '>' + mark(o, match) + '</span>' : '') +
      (n.type && T.type[n.type] ? '<span class="lt-ty lt-ty-' + n.type.replace(/\s/g, "-") + '">' + T.type[n.type] + '</span>' : '') +
      (ks.length ? '<span class="lt-cn">' + num(desc[id]) + '</span>' : '') + tags(n);
    return '<li role="treeitem" id="lt-' + esc(id) + '" style="--c:' + c + '"' + (ks.length ? ' aria-expanded="' + isOpen + '"' : '') + '>' +
      '<div class="lt-row">' + (ks.length ? '<button type="button" class="lt-tg" data-t="' + esc(id) + '" aria-label="' + esc(name(n)) + '"></button>' : '<span class="lt-dot"></span>') + label + '</div>' +
      (ks.length && (isOpen || match) ? '<ul role="group">' + ks.map(function (k) { return row(k, match); }).join("") + '</ul>' : '') + '</li>';
  }
  var qre = null;
  function mark(s, match) { s = esc(s); return match && qre ? s.replace(qre, "<mark>$&</mark>") : s; }
  var tree = document.getElementById("ltTree");
  function fold(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ʼʻ’'‘\-]/g, "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/‌/g, "").toLowerCase(); }
  function drawTree() {
    var q = fold(document.getElementById("ltQ").value.trim()), match = null, hits = 0;
    if (q.length >= 2) {
      match = {}; qre = new RegExp(document.getElementById("ltQ").value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      N.forEach(function (n) {
        var hay = fold([n.en, n.fa].concat(n.alt || [], n.altFa || []).join(" "));
        if (hay.indexOf(q) >= 0 && !placeholder(n)) { hits++; var x = n; while (x) { match[x.id] = 1; x = by[x.up]; } }
      });
      document.getElementById("ltFound").textContent = hits ? T.found(hits) : T.none;
    } else { qre = null; document.getElementById("ltFound").textContent = ""; }
    tree.innerHTML = '<ul class="lt-root">' + roots.map(function (r) { return row(r, match); }).join("") + '</ul>';
  }
  drawTree();
  var qT; document.getElementById("ltQ").addEventListener("input", function () { clearTimeout(qT); qT = setTimeout(function () { drawTree(); if (web.hidden === false) webSearch(); }, 160); });
  tree.addEventListener("click", function (e) {
    var t = e.target.closest(".lt-tg"); if (t) { var id = t.getAttribute("data-t"); open[id] = !open[id]; drawTree(); var el = document.getElementById("lt-" + id); if (el) el.querySelector(".lt-tg").focus(); return; }
    var j = e.target.closest("[data-j]"); if (j) { e.preventDefault(); reveal(j.getAttribute("data-j")); }
  });
  function reveal(id) {
    var x = by[id]; while (x && x.up) { open[x.up] = true; x = by[x.up]; }
    document.getElementById("ltQ").value = ""; drawTree(); setView("tree");
    var el = document.getElementById("lt-" + id); if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" }); el.classList.add("lt-flash"); setTimeout(function () { el.classList.remove("lt-flash"); }, 1600);
  }
  main.querySelector(".lt-acts").addEventListener("click", function (e) {
    var a = e.target.closest("[data-a]"); if (!a) return;
    if (a.getAttribute("data-a") === "open") N.forEach(function (n) { if (kids[n.id].length) open[n.id] = true; });
    else { open = {}; roots.forEach(function (r) { open[r] = true; }); }
    drawTree();
    if (built) { if (a.getAttribute("data-a") === "open") N.forEach(function (n) { if (kids[n.id].length) wopen[n.id] = 1; }); else wdefault(); render(); }
  });

  /* ---------- web view: a radial chart whose branches open and close ---------- */
  var web = document.getElementById("ltWeb"), svg = document.getElementById("ltSvg"), tip = document.getElementById("ltTip"), info = document.getElementById("ltInfo");
  var built = false, view = null, NS = "http://www.w3.org/2000/svg", R = 640, DUR = 480;
  var TOP = roots.filter(function (r) { return r !== "_none"; });
  var rootOf = function (id) { var x = by[id]; while (x.up && x.up !== "_none") x = by[x.up]; return x.id; };
  var wopen = {};
  function wdefault() { wopen = {}; TOP.forEach(function (r) { wopen[r] = 1; }); N.forEach(function (n) { if (n.en === "Indo-Iranic" || n.en === "Iranic") wopen[n.id] = 1; }); }
  wdefault();
  var layer = {}, els = {}, pos = {}, anim = 0, ring = 0;
  var xy = function (p) { return [Math.sin(p.a) * p.r, -Math.cos(p.a) * p.r]; };
  var f1 = function (v) { return v.toFixed(1); };
  function layout() {
    var leaves = [], nodes = [];
    (function walk(ids) { ids.forEach(function (id) { nodes.push(id); if (kids[id].length && wopen[id]) walk(kids[id]); else leaves.push(id); }); })(TOP);
    var maxD = 0; nodes.forEach(function (id) { if (depth[id] > maxD) maxD = depth[id]; });
    ring = R / (maxD + 1.3);
    // a closed branch takes more room than a single variety, so it can show its name and size
    var wt = function (id) { return kids[id].length && !wopen[id] ? 1.6 + Math.log(1 + desc[id]) * .5 : 1; };
    var gap = .035, tot = leaves.reduce(function (t, id) { return t + wt(id); }, 0), unit = (Math.PI * 2 - gap * TOP.length) / tot, a = 0, last = null, Q = {};
    leaves.forEach(function (id) { var r = rootOf(id); if (last && r !== last) a += gap; last = r; var w = wt(id) * unit; Q[id] = { a: a + w / 2, s: w }; a += w; });
    (function place(ids) { ids.forEach(function (id) {
      if (kids[id].length && wopen[id]) { place(kids[id]); var s = kids[id].map(function (k) { return Q[k].a; }); var lo = Math.min.apply(null, s), hi = Math.max.apply(null, s); Q[id] = { a: (lo + hi) / 2, s: hi - lo + Q[kids[id][0]].s }; }
      Q[id].r = (depth[id] + 1) * ring;
    }); })(TOP);
    return Q;
  }
  function shown(id, Q) { var x = by[id]; while (x) { if (Q[x.id]) return x.id; x = by[x.up]; } return null; }
  function el(tag, cls, parent) { var e = document.createElementNS(NS, tag); if (cls) e.setAttribute("class", cls); parent.appendChild(e); return e; }
  function make(id) {
    var n = by[id], c = colourOf(id), o = { };
    if (n.up && n.up !== "_none") { o.l = el("path", "lt-l" + (n.via ? " lt-l-" + n.via : ""), layer.l); o.l.style.setProperty("--c", c); o.l.setAttribute("data-id", id); }
    o.c = el("circle", "lt-c", layer.n); o.c.style.setProperty("--c", c); o.c.setAttribute("data-id", id);
    o.t = el("text", "lt-t", layer.t); o.t.setAttribute("data-id", id);
    return (els[id] = o);
  }
  function paint(id, p, pp) {
    var o = els[id], n = by[id], P0 = xy(p);
    o.c.setAttribute("cx", f1(P0[0])); o.c.setAttribute("cy", f1(P0[1]));
    if (o.l && pp) {
      var rm = (pp.r + p.r) / 2, A = xy({ a: pp.a, r: rm }), B = xy({ a: p.a, r: rm }), S = xy(pp), d = Math.abs(p.a - pp.a);
      o.l.setAttribute("d", "M" + f1(S[0]) + "," + f1(S[1]) + "L" + f1(A[0]) + "," + f1(A[1]) + (d > 1e-4 ? "A" + f1(rm) + "," + f1(rm) + " 0 " + (d > Math.PI ? 1 : 0) + " " + (p.a > pp.a ? 1 : 0) + " " + f1(B[0]) + "," + f1(B[1]) : "") + "L" + f1(P0[0]) + "," + f1(P0[1]));
    }
    if (o.t.getAttribute("data-k") === "out") {
      var deg = p.a * 180 / Math.PI - 90, flip = p.a > Math.PI, L = xy({ a: p.a, r: p.r + 7 });
      o.t.setAttribute("x", f1(L[0])); o.t.setAttribute("y", f1(L[1])); o.t.setAttribute("text-anchor", flip ? "end" : "start");
      o.t.setAttribute("transform", "rotate(" + f1(flip ? deg + 180 : deg) + " " + f1(L[0]) + " " + f1(L[1]) + ")");
    } else { o.t.setAttribute("x", f1(P0[0])); o.t.setAttribute("y", f1(P0[1])); o.t.removeAttribute("transform"); }
  }
  function render(instant) {
    var Q = layout(), from = {}, to = {}, gone = [], fresh = {};
    Object.keys(Q).forEach(function (id) {
      var isNew = !els[id]; if (isNew) make(id);
      var n = by[id], o = els[id], open = kids[id].length && wopen[id], closed = kids[id].length && !wopen[id];
      var r = depth[id] === 0 ? 6 : closed ? 4.6 : open ? 3.4 : 2.4;
      o.c.setAttribute("r", r); o.c.style.setProperty("--r", r);
      o.c.setAttribute("class", "lt-c" + (open ? " lt-c-in" : "") + (closed ? " lt-c-closed" : "") + (n.x ? " lt-c-x" : ""));
      o.t.setAttribute("data-k", open ? "in" : "out");
      o.t.setAttribute("class", "lt-t" + (open ? " lt-t-in" : "") + (closed ? " lt-t-closed" : ""));
      o.t.textContent = placeholder(n) ? "" : name(n) + (closed ? "  " + num(desc[id]) : "");
      if (!open) o.t.style.setProperty("--fs", Math.min(30, Q[id].s * (Q[id].r + 8) * .8).toFixed(2));
      o.t.setAttribute("dy", open ? "-.75em" : ".32em");
      if (open) o.t.setAttribute("text-anchor", "middle");
            var a = isNew ? (pos[shown(n.up, pos)] || Q[id]) : pos[id];
      from[id] = { a: a.a, r: a.r }; to[id] = Q[id];
      if (isNew) { fresh[id] = 1; [o.c, o.t, o.l].forEach(function (e) { if (e) e.style.opacity = 0; }); }
    });
    Object.keys(els).forEach(function (id) { if (!Q[id]) { gone.push(id); from[id] = pos[id]; var s = shown(id, Q); to[id] = { a: Q[s].a, r: Q[s].r }; } });
    layer.x.style.opacity = 0;
    var t0 = performance.now(), dur = instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : DUR;
    cancelAnimationFrame(anim);
    (function step(now) {
      var k = dur ? Math.min(1, (now - t0) / dur) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      Object.keys(from).forEach(function (id) {
        var f = from[id], g = to[id]; if (!f || !g) return;
        pos[id] = { a: f.a + (g.a - f.a) * e, r: f.r + (g.r - f.r) * e };
      });
      Object.keys(from).forEach(function (id) {
        if (!els[id]) return; var n = by[id];
        paint(id, pos[id], n.up ? pos[n.up] || pos[shown(n.up, pos)] : null);
        var op = gone.indexOf(id) >= 0 ? 1 - e : fresh[id] ? e : null;
        if (op !== null) [els[id].c, els[id].t, els[id].l].forEach(function (x) { if (x) x.style.opacity = op; });
      });
      if (k < 1) anim = requestAnimationFrame(step);
      else {
        gone.forEach(function (id) { var o = els[id]; [o.c, o.t, o.l].forEach(function (x) { if (x) x.remove(); }); delete els[id]; delete pos[id]; });
        Object.keys(els).forEach(function (id) { [els[id].c, els[id].t, els[id].l].forEach(function (x) { if (x) x.style.opacity = ""; }); });
        crossLinks(Q); fitView(); if (selId) select(selId, true);
      }
    })(t0);
  }
  // the links that are not the tree: second parents, contact and ethnic links, drawn as curves through the middle
  function crossLinks(Q) {
    var h = "";
    N.forEach(function (n) {
      if (!Q[n.id]) return;
      var extra = [];
      (n.p || []).slice(1).forEach(function (q) { extra.push([q, "g"]); });
      (n.c || []).forEach(function (q) { if (!(n.via === "c" && q === n.up)) extra.push([q, "c"]); });
      (n.e || []).forEach(function (q) { if (!(n.via === "e" && q === n.up)) extra.push([q, "e"]); });
      extra.forEach(function (x) {
        if (!Q[x[0]]) return;
        var S = xy(Q[x[0]]), E = xy(Q[n.id]);
        h += '<path class="lt-x lt-x-' + x[1] + '" data-a="' + x[0] + '" data-b="' + n.id + '" d="M' + f1(S[0]) + ',' + f1(S[1]) + 'Q' + f1((S[0] + E[0]) * .25) + ',' + f1((S[1] + E[1]) * .25) + ' ' + f1(E[0]) + ',' + f1(E[1]) + '"/>';
      });
    });
    layer.x.innerHTML = h; layer.x.style.opacity = "";
  }
  // a name inside the circle is shown only where its branch has room for it
  function fitLabels() {
    var px = view.w / (svg.clientWidth || 700), fs = 12 * px;
    Object.keys(els).forEach(function (id) {
      var t = els[id].t, p = pos[id]; if (!t || !p || t.getAttribute("data-k") !== "in") return;
      var w = (t.textContent.length * .56 + 1) * fs, room = Math.max(layoutSpan(id) * Math.max(p.r, ring), 0);
      t.style.display = w <= room ? "" : "none";
    });
  }
  // after each opening or closing, the view glides to frame what is shown
  var vAnim = 0;
  function fitView() {
    var b; try { b = layer.n.parentNode.getBBox(); } catch (e) { return fitLabels(); }
    var m = Math.max(b.width, b.height) * .06 + 30, w = Math.max(b.width, b.height) + 2 * m;
    w = Math.max(w, 420);
    var to = { x: b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - w / 2, w: w, h: w }, from = { x: view.x, y: view.y, w: view.w, h: view.h }, t0 = performance.now();
    home = { x: to.x, y: to.y, w: to.w, h: to.h };
    cancelAnimationFrame(vAnim);
    (function st(now) {
      var k = Math.min(1, (now - t0) / 360), e = 1 - Math.pow(1 - k, 3);
      view = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e }; setVB();
      if (k < 1) vAnim = requestAnimationFrame(st); else fitLabels();
    })(t0);
  }
  function layoutSpan(id) { var ks = kids[id].filter(function (k) { return pos[k]; }); if (!ks.length) return 0; var a = ks.map(function (k) { return pos[k].a; }); return Math.max.apply(null, a) - Math.min.apply(null, a) + 2 * Math.PI / 400; }
  function buildWeb() {
    built = true;
    var g = el("g", "", svg); layer.l = el("g", "lt-ls", g); layer.x = el("g", "lt-xs", g); layer.n = el("g", "lt-ns", g); layer.t = el("g", "lt-ts", g);
    var c = el("circle", "lt-c lt-c-core", layer.n); c.setAttribute("r", 7); c.style.setProperty("--r", 7); c.setAttribute("cx", 0); c.setAttribute("cy", 0);
    var E = R + 230; view = { x: -E, y: -E, w: 2 * E, h: 2 * E }; home = { x: view.x, y: view.y, w: view.w, h: view.h }; setVB();
    TOP.forEach(function (r) { pos[r] = { a: 0, r: 0 }; });
    render();
  }
  function toggle(id) { if (!kids[id].length) return; if (wopen[id]) { delete wopen[id]; } else wopen[id] = 1; render(); }
  function openTo(id) { var x = by[by[id].up]; var ch = false; while (x && x.id !== "_none") { if (!wopen[x.id]) { wopen[x.id] = 1; ch = true; } x = by[x.up]; } return ch; }
  var selId = null;
  var home = null;
  function setVB() { var k = view.w / home.w; svg.setAttribute("viewBox", view.x + " " + view.y + " " + view.w + " " + view.h); svg.style.setProperty("--k", k.toFixed(4)); svg.style.setProperty("--px", (view.w / (svg.clientWidth || 700)).toFixed(4)); svg.classList.toggle("lt-near", k < .55); if (built && !fitT) fitT = requestAnimationFrame(function () { fitT = 0; fitLabels(); }); }
  var fitT = 0;
  // zoom and pan
  svg.addEventListener("wheel", function (e) {
    e.preventDefault(); var r = svg.getBoundingClientRect(), k = Math.exp(e.deltaY * .0015);
    var mx = view.x + (e.clientX - r.left) / r.width * view.w, my = view.y + (e.clientY - r.top) / r.height * view.h;
    var w = Math.min(2 * (R + 230), Math.max(140, view.w * k)), h = w * view.h / view.w;
    view = { x: mx - (mx - view.x) * w / view.w, y: my - (my - view.y) * h / view.h, w: w, h: h }; setVB();
  }, { passive: false });
  var drag = null, moved = false, pts = {};
  svg.addEventListener("pointerdown", function (e) { pts[e.pointerId] = [e.clientX, e.clientY]; drag = { x: e.clientX, y: e.clientY, v: { x: view.x, y: view.y, w: view.w, h: view.h }, d: pinch() }; moved = false; svg.setPointerCapture(e.pointerId); });
  function pinch() { var k = Object.keys(pts); if (k.length < 2) return 0; var a = pts[k[0]], b = pts[k[1]]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  svg.addEventListener("pointermove", function (e) {
    if (!drag) return hover(e); pts[e.pointerId] = [e.clientX, e.clientY];
    var r = svg.getBoundingClientRect();
    if (drag.d && pinch()) { var w = Math.min(2 * (R + 230), Math.max(140, drag.v.w * drag.d / pinch())); var cx = drag.v.x + drag.v.w / 2, cy = drag.v.y + drag.v.h / 2; view = { x: cx - w / 2, y: cy - w / 2, w: w, h: w }; setVB(); moved = true; return; }
    var dx = (e.clientX - drag.x) / r.width * view.w, dy = (e.clientY - drag.y) / r.height * view.h;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) moved = true;
    view = { x: drag.v.x - dx, y: drag.v.y - dy, w: view.w, h: view.h }; setVB();
  });
  var end = function (e) { delete pts[e.pointerId]; if (!Object.keys(pts).length) drag = null; };
  svg.addEventListener("pointerup", function (e) { var wasMoved = moved; end(e); if (!wasMoved) { var t = e.target.closest("[data-id]"); var id = t ? t.getAttribute("data-id") : null; if (id && kids[id].length && t.tagName !== "path") toggle(id); select(id); } });
  svg.addEventListener("pointercancel", end);
  svg.addEventListener("pointerleave", function () { tip.hidden = true; });
  document.getElementById("ltReset").addEventListener("click", function () { view = { x: home.x, y: home.y, w: home.w, h: home.h }; setVB(); select(null); wdefault(); render(); });
  function hover(e) {
    var t = e.target.closest("[data-id]"); if (!t) { tip.hidden = true; return; }
    var n = by[t.getAttribute("data-id")], st = svg.parentNode.getBoundingClientRect(), o = other(n);
    tip.innerHTML = '<b>' + esc(name(n)) + '</b>' + (o ? '<span>' + esc(o) + '</span>' : '') + (n.type ? '<em>' + T.type[n.type] + '</em>' : '');
    tip.style.left = (e.clientX - st.left + 14) + "px"; tip.style.top = (e.clientY - st.top + 12) + "px"; tip.hidden = false;
  }
  function select(id, quiet) {
    selId = id || null;
    if (id && by[id] && !quiet && built && openTo(id)) { render(); return; }
    svg.classList.toggle("lt-sel", !!id);
    svg.querySelectorAll(".on").forEach(function (x) { x.classList.remove("on"); });
    if (!id || !by[id]) { info.hidden = true; return; }
    var on = {}, x = by[id]; while (x) { on[x.id] = 1; x = by[x.up]; }
    (function down(i) { on[i] = 1; kids[i].forEach(down); })(id);
    svg.querySelectorAll("[data-id]").forEach(function (el) { if (on[el.getAttribute("data-id")]) el.classList.add("on"); });
    svg.querySelectorAll(".lt-x").forEach(function (el) { if (on[el.getAttribute("data-a")] || on[el.getAttribute("data-b")]) el.classList.add("on"); });
    var n = by[id], o = other(n), path = [], y = by[n.up];
    while (y && y.id !== "_none") { path.unshift(name(y)); y = by[y.up]; }
    var rel = function (ids, label, cls) { return ids && ids.length ? '<p class="lt-i-rel ' + cls + '"><b>' + label + '</b> ' + ids.map(jump).join(fa ? "، " : ", ") + '</p>' : ""; };
    info.innerHTML = '<h3>' + esc(name(n)) + (o ? ' <span>' + esc(o) + '</span>' : '') + '</h3>' +
      '<p class="lt-i-path">' + path.map(esc).join(' <i>›</i> ') + '</p>' +
      (n.type ? '<p class="lt-i-ty">' + T.type[n.type] + (kids[id].length ? ' · ' + num(desc[id]) + ' ' + (fa ? "گونه" : desc[id] === 1 ? "variety" : "varieties") : '') + (n.x ? ' · † ' + T.extinct : '') + (n.out ? ' · ' + T.outside : '') + '</p>' : '') +
      rel(n.p, T.gen, "lt-k-g") + rel(n.c, T.con, "lt-k-c") + rel(n.e, T.eth, "lt-k-e") +
      ((n.alt || n.altFa) ? '<p class="lt-i-alt"><b>' + T.names + '</b> ' + esc((n.alt || []).concat(n.altFa || []).join(" · ")) + '</p>' : '') +
      (n.glotto ? '<p><a href="https://glottolog.org/resource/languoid/id/' + esc(n.glotto) + '" target="_blank" rel="noopener">' + T.glotto + ' ' + esc(n.glotto) + '</a></p>' : '') +
      '<p class="lt-i-page"><a class="cta primary" href="language.html?v=' + encodeURIComponent(id) + (fa ? '&lang=fa' : '') + '">' + (fa ? "برگهٔ " + esc(name(n)) + " ←" : "Open the page of " + esc(name(n)) + " →") + '</a></p>';
    info.hidden = false;
  }
  info.addEventListener("click", function (e) { var j = e.target.closest("[data-j]"); if (j) { e.preventDefault(); select(j.getAttribute("data-j")); } });
  function webSearch() {
    var q = fold(document.getElementById("ltQ").value.trim());
    svg.querySelectorAll(".hit").forEach(function (x) { x.classList.remove("hit"); });
    svg.classList.toggle("lt-q-on", q.length >= 2);
    if (q.length < 2) return;
    var hits = N.filter(function (n) { return fold([n.en, n.fa].concat(n.alt || [], n.altFa || []).join(" ")).indexOf(q) >= 0; });
    if (hits.length && hits.length <= 40 && hits.map(function (n) { return openTo(n.id); }).some(Boolean)) { render(); setTimeout(webSearch, DUR + 40); return; }
    hits.forEach(function (n) { svg.querySelectorAll('[data-id="' + n.id + '"]').forEach(function (el) { el.classList.add("hit"); }); });
  }

  /* ---------- switching views ---------- */
  var seg = main.querySelector(".lt-views");
  function setView(v) {
    seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === v)); });
    tree.hidden = v !== "tree"; web.hidden = v !== "web";
    if (v === "web") { if (!built) buildWeb(); webSearch(); }
    try { history.replaceState(null, "", v === "web" ? "#web" : location.pathname + location.search); } catch (e) {}
  }
  seg.addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (b) setView(b.getAttribute("data-v")); });
  var h = location.hash.slice(1);
  if (h === "web") setView("web");
  else if (/^v=/.test(h) && by[h.slice(2)]) reveal(h.slice(2));
})();
