/* ============================================================
   histoviz — sources.html: the sources we want to find, read or recreate.
   Data: js/sources-data.js (tools/sources.js, from research/sources/).
   ============================================================ */
(function () {
  "use strict";
  var S = window.HV_SOURCES; if (!S) return;
  var fa = window.HV_LANG === "fa";
    if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
    var foot = document.querySelector("body > footer"); if (foot) foot.innerHTML = 'فهرست فرهنگ‌های گویشی جدول ۱ مقالهٔ آتوسا رستم‌بیک تفرشی و مهدیه شیرج، «فرهنگ‌های گویشی ایران: تنوع و گستره»، زبان‌شناخت ۱۶/۱ (۱۴۰۴)، ۲۵۷–۳۰۴ است که از نگاره‌های برگ‌ها خوانده شد. بخشی از پروژهٔ اطلس یادگار ایران.';
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? Number(n).toLocaleString("fa-IR", { useGrouping: false }) : String(n); };
  var cnt = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  var T = fa ? {
    title: "سرچشمه‌ها", sub: "کتاب‌هایی که می‌خواهیم کم‌کم به دست آوریم",
    lead: "فهرست کار ما: هر سرچشمه‌ای که برای درخت زبان‌ها، واژه‌نامهٔ گویش‌ها و پژوهش‌های ریشه‌ها به کار می‌آید. هر کدام را که به دست آوریم یا بخوانیم، نشانش را اینجا عوض می‌کنیم. اگر یکی از این کتاب‌ها را دارید، ما را آگاه کنید.",
    st: { have: "در دست", partial: "بخشی در دست", wanted: "در جست‌وجو", recreate: "برای بازسازی" },
    kind: { map: "نقشه", atlas: "اطلس", article: "مقاله", book: "کتاب", data: "داده", list: "فهرست" },
    main: "سرچشمه‌های اصلی", dict: "فرهنگ‌های گویشی ایران", dictLead: "۳۵۹ ردیف جدول ۱ مقالهٔ رستم‌بیک تفرشی و شیرج (۱۴۰۴)، فهرست فرهنگ‌های گویشی کتابخانهٔ ملی. ردیف‌های تکراری یکی شده‌اند. سال‌ها خورشیدی‌اند، چنان‌که در جدول آمده.",
    all: "همه", only: "تنها آنچه نداریم", search: "جست‌وجوی نام کتاب، نویسنده یا گویش…", found: function (n) { return cnt(n) + " کتاب"; },
    inLib: "در کتابخانهٔ ما", maybe: "شاید ویراست دیگری در کتابخانهٔ ما", twice: "دو بار در جدول",
    books: "کتاب", have: "در دست", licence: "پروانه", open: "دیدن", none: "چیزی یافت نشد."
  } : {
    title: "Sources", sub: "The books we want to gather, little by little",
    lead: "Our working list: every source that serves the language tree, the dialect glossary and the studies of word roots. When we get or read one, its mark changes here. If you hold one of these books, tell us.",
    st: { have: "in hand", partial: "partly in hand", wanted: "wanted", recreate: "to recreate" },
    kind: { map: "map", atlas: "atlas", article: "article", book: "book", data: "data", list: "list" },
    main: "Main sources", dict: "Dialect dictionaries of Iran", dictLead: "The 359 rows of table 1 in Rostambeik Tafreshi and Shiraj (2025): the dialect dictionaries held by the National Library of Iran. Rows that appear twice are shown once. Years are in the Iranian solar calendar, as in the table (add 621 for the Common Era).",
    all: "All", only: "Only those we lack", search: "Find a title, author or dialect…", found: function (n) { return cnt(n) + " books"; },
    inLib: "in our library", maybe: "maybe another edition in our library", twice: "twice in the table",
    books: "books", have: "in hand", licence: "Licence", open: "open", none: "Nothing found."
  };

  var B = S.books, have = B.filter(function (b) { return b.have && !b.maybe; }).length;
  var hero = document.getElementById("srHero");
  document.title = T.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
  hero.innerHTML = '<h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.lead + '</p>' +
    '<div class="el-stats">' +
    '<div class="el-stat"><b>' + cnt(B.length) + '</b><span>' + T.dict + '</span></div>' +
    '<div class="el-stat"><b>' + cnt(have) + '</b><span>' + T.have + '</span></div></div>';

  var main = document.getElementById("srMain");
  var item = function (x) {
    return '<li class="sr-item sr-' + x.status + '"><div class="sr-top"><span class="sr-kind">' + (T.kind[x.kind] || x.kind) + '</span><span class="sr-st">' + T.st[x.status] + '</span></div>' +
      '<h3 dir="auto">' + esc(x.title) + '</h3><p class="sr-by" dir="auto">' + esc(x.author) + (x.year ? ' · ' + esc(x.year) : '') + (x.published ? '<br>' + esc(x.published) : '') + '</p>' +
      '<p class="sr-note">' + esc(fa ? x.note_fa : x.note_en) + '</p>' +
      (x.licence ? '<p class="sr-lic"><b>' + T.licence + ':</b> ' + esc(x.licence) + '</p>' : '') +
      (x.url ? '<p><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + T.open + ' ↗</a></p>' : '') + '</li>';
  };
  var gk = []; B.forEach(function (b) { if (gk.indexOf(b.g) < 0) gk.push(b.g); });
  gk.sort(function (a, b) { return B.filter(function (x) { return x.g === b; }).length - B.filter(function (x) { return x.g === a; }).length; });
  main.innerHTML = '<h2 class="sr-h" id="dictionaries">' + T.dict + '</h2><p class="sr-lead">' + T.dictLead + '</p>' +
    '<div class="sr-bar"><input type="search" id="srQ" placeholder="' + esc(T.search) + '" aria-label="' + esc(T.search) + '" autocomplete="off">' +
    '<label class="sr-only"><input type="checkbox" id="srOnly"> ' + T.only + '</label><span id="srFound" class="sr-found" aria-live="polite"></span></div>' +
    '<div class="sr-chips" id="srChips"><button type="button" data-g="" aria-pressed="true">' + T.all + ' <i>' + cnt(B.length) + '</i></button>' +
    gk.map(function (g) { return '<button type="button" data-g="' + g + '" aria-pressed="false">' + esc(S.groups[g][fa ? "fa" : "en"]) + ' <i>' + cnt(B.filter(function (x) { return x.g === g; }).length) + '</i></button>'; }).join("") + '</div>' +
    '<div id="srList"></div>';

  var g0 = "", list = document.getElementById("srList");
  var fold = function (s) { return String(s || "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[‌ً-ْ]/g, "").replace(/\s+/g, " ").toLowerCase(); };
  function draw() {
    var q = fold(document.getElementById("srQ").value.trim()), only = document.getElementById("srOnly").checked;
    var rows = B.filter(function (b) { return (!g0 || b.g === g0) && (!only || !b.have) && (!q || fold([b.t, b.a, b.l, b.p].join(" ")).indexOf(q) >= 0); });
    document.getElementById("srFound").textContent = T.found(rows.length);
    if (!rows.length) { list.innerHTML = '<p class="sr-none">' + T.none + '</p>'; return; }
    var by = {}; rows.forEach(function (b) { (by[b.g] = by[b.g] || []).push(b); });
    list.innerHTML = gk.filter(function (g) { return by[g]; }).map(function (g) {
      var r = by[g].slice().sort(function (a, b) { return a.l.localeCompare(b.l, "fa") || (a.y || 0) - (b.y || 0); });
      return '<section class="sr-g"><h3>' + esc(S.groups[g][fa ? "fa" : "en"]) + ' <i>' + cnt(r.length) + '</i></h3><ol class="sr-books" lang="fa" dir="rtl">' + r.map(function (b) {
        return '<li class="' + (b.have ? (b.maybe ? "sr-maybe" : "sr-have") : "") + '"><span class="sr-y">' + (b.y ? num(b.y) : "") + '</span>' +
          '<span class="sr-t"><b>' + esc(b.t) + '</b><span class="sr-a">' + esc(b.a) + (b.p ? ' — ' + esc(b.p) : '') + '</span></span>' +
          '<span class="sr-l">' + esc(b.l) + '</span>' +
          (b.have ? '<span class="sr-mark" dir="' + (fa ? "rtl" : "ltr") + '">' + (b.maybe ? T.maybe : T.inLib) + '</span>' : '') +
          (b.dup ? '<span class="sr-mark sr-dup" dir="' + (fa ? "rtl" : "ltr") + '">' + T.twice + '</span>' : '') +
          (!b.have || b.maybe ? '<button type="button" class="sr-give" data-b="' + B.indexOf(b) + '" dir="' + (fa ? "rtl" : "ltr") + '">' + (fa ? "این را دارم" : "I have this") + '</button>' : '') + '</li>';
      }).join("") + '</ol></section>';
    }).join("");
  }
  draw();
  var qt; document.getElementById("srQ").addEventListener("input", function () { clearTimeout(qt); qt = setTimeout(draw, 150); });
  document.getElementById("srOnly").addEventListener("change", draw);
  document.getElementById("srChips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-g]"); if (!b) return; g0 = b.getAttribute("data-g");
    this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); draw();
  });
  // "I have this": fill the form below with the book
  list.addEventListener("click", function (e) {
    var g = e.target.closest(".sr-give"); if (!g) return;
    var b = B[+g.getAttribute("data-b")];
    document.dispatchEvent(new CustomEvent("hv-send", { detail: { title: b.t, author: b.a, dialect: b.l, year: b.y ? String(b.y) : "", kind: "book", want: String(b.n || "") } }));
  });
})();
