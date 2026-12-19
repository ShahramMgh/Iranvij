/* ============================================================
   histoviz — the festivals of Iran, from window.FESTIVALS (js/festivals.js, written by tools/festivals.py
   from research/festivals/*.json, with English and Persian side by side).
   festivals.html: the calendar of the current Iranian year, month by month, with every festival on its day,
   the next festival, and one card per festival.
   festival.html?id=<id>: the page of one festival, with its day in this year's calendar, its origins,
   customs and what is debated, pictures, sources and related pages of the site.
   Dates: the browser's own Persian (Solar Hijri) calendar (Intl, calendar "persian") gives this year's
   Gregorian date of each festival and the weekday of every day.
   ============================================================ */
(function () {
  "use strict";
  var F = (window.FESTIVALS || []).slice(), ERAS = window.FESTIVAL_ERAS || [];
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var pd = function (s) { return fa ? String(s).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : String(s); };
  var tr = function (o, k) { return fa ? (o[k + "_fa"] || o[k]) : o[k]; };
  var nm = function (f) { return fa ? f.fa || f.name : f.name; };
  var img = function (file, w) { return window.hvImg ? hvImg(file, w || 900) : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + (w || 900); };
  var href = function (id) { return "festival.html?id=" + encodeURIComponent(id); };

  var MONTHS = [["Farvardin", "فروردین"], ["Ordibehesht", "اردیبهشت"], ["Khordad", "خرداد"], ["Tir", "تیر"], ["Amordad", "امرداد"], ["Shahrivar", "شهریور"],
    ["Mehr", "مهر"], ["Aban", "آبان"], ["Azar", "آذر"], ["Dey", "دی"], ["Bahman", "بهمن"], ["Esfand", "اسفند"]];
  var SEASONS = [["Spring", "بهار"], ["Summer", "تابستان"], ["Autumn", "پاییز"], ["Winter", "زمستان"]];
  var KIND = { "new-year": ["New year", "سال نو"], "season": ["Season", "فصل"], "name-day": ["Name-day feast", "جشن نام‌روز"], "fire": ["Fire", "آتش"], "water": ["Water", "آب"], "ancestors": ["Ancestors", "فروهرها"] };
  var KC = { "new-year": "#2f9e6b", "season": "#c28a1e", "name-day": "#1f5bb5", "fire": "#c8502c", "water": "#178a99", "ancestors": "#7b5ea7" };   // as css/festivals.css
  var WD = fa ? ["ش", "ی", "د", "س", "چ", "پ", "آ"] : ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];
  var L = fa ? {
    title: "جشن‌های ایران", sub: "جشن‌های کهن ایرانیان در گاه‌شمار سال، و سرچشمه‌هایشان",
    lead: "جشن‌هایی که ایرانیان از روزگاران کهن در گردش سال برپا داشته‌اند: نوروز و جشن‌های فصل، جشن‌های نام‌روز که در آن‌ها نام روز و ماه یکی است، و جشن‌های آتش و آب. برای هر جشن، کهن‌ترین گواهی را از افسانه جدا می‌کنیم و سرچشمه‌ها را می‌آوریم.",
    year: function (y) { return "گاه‌شمار سال " + pd(y) + " خورشیدی"; }, yearP: "هر جشن در روز خودش نشان داده شده است؛ تاریخ میلادی برای همین سال است. روی هر جشن بزنید تا برگه‌اش باز شود.",
    next: "جشن پیش رو", inDays: function (n) { return n === 0 ? "امروز" : n === 1 ? "فردا" : pd(n) + " روز دیگر"; }, today: "امروز",
    cards: "همهٔ جشن‌ها، به ترتیب سال", eve: "در شب", days: function (n) { return pd(n) + " روز"; },
    when: "زمان", named: "نام‌روز", facts: "در یک نگاه", refs: "سرچشمه‌ها", gallery: "تصویرها", parts: "شش گاهنبار", related: "در دیگر بخش‌های تارنما",
    atlas: "در اطلس", beliefs: "باورها", words: "ریشهٔ واژه‌ها", others: "جشن‌های دیگر", all: "همهٔ جشن‌ها", prev: "پیشین", nextF: "پسین",
    missing: "این جشن پیدا نشد.", thisYear: "امسال", method: "چگونه این برگه‌ها را بخوانیم",
    methodP: "بسیاری از داستان‌هایی که دربارهٔ آغاز جشن‌ها گفته می‌شود، افسانه یا برداشت‌های تازه‌اند. در هر برگه، کهن‌ترین گواهی نوشته‌شده را جدا می‌آوریم و افسانه را با نام گویندهٔ آن. تاریخ‌ها بر پایهٔ گاه‌شمار رسمی ایران‌اند؛ گاه‌شمارهای زرتشتی گاهی روز دیگری دارند.",
    season: "فصل", gdate: "میلادی", src: "سرچشمه‌ها",
    erasK: "همین سال در دیگر گاه‌شماری‌های ایرانی", erasMore: "دربارهٔ این گاه‌شماری‌ها",
    erasP: "سال‌شمارهایی که در ایران و جهان ایرانی به کار رفته‌اند یا هنوز به کار می‌روند، هر یک با سرآغاز، کاربرد و سرچشمه‌اش. جایی که سال نوِ آن گاه‌شماری روز دیگری است، دو سالی که امسال با آن‌ها هم‌پوشانی دارد آمده است. گاه‌شماری‌های تاریخی نشان‌دار شده‌اند.",
    eraName: "گاه‌شماری", eraYear: "امسال", eraFrom: "سرآغاز و کاربرد", eraNote: "یادداشت", hist: "تاریخی", inUse: "هنوز به کار می‌رود", histK: "تاریخی، دیگر به کار نمی‌رود"
  } : {
    title: "Festivals of Iran", sub: "The ancient celebrations of the Iranians in the calendar year, and where they come from",
    lead: "The feasts Iranians have kept through the year since ancient times: Nowruz and the seasonal feasts, the name-day feasts where the name of the day and of the month meet, and the feasts of fire and water. For each one we keep the oldest evidence apart from legend, and give the sources.",
    year: function (y) { return "The Iranian year " + y + " (Solar Hijri)"; }, yearP: "Each festival sits on its own day; the Gregorian dates are for this year. Click a festival to open its page.",
    next: "Next festival", inDays: function (n) { return n === 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days"; }, today: "today",
    cards: "All the festivals, through the year", eve: "in the evening", days: function (n) { return n + " days"; },
    when: "When", named: "Name-day of", facts: "At a glance", refs: "Sources", gallery: "Pictures", parts: "The six Gahambars", related: "Elsewhere on the site",
    atlas: "In the atlas", beliefs: "Beliefs", words: "Word origins", others: "Other festivals", all: "All the festivals", prev: "Previous", nextF: "Next",
    missing: "This festival was not found.", thisYear: "This year", method: "How to read these pages",
    methodP: "Many stories about how the festivals began are legends or modern readings. On each page we give the oldest written evidence separately, and legends with the name of whoever tells them. Dates follow Iran's official calendar; the Zoroastrian calendars sometimes put a feast on another day.",
    season: "Season", gdate: "Gregorian", src: "Sources",
    erasK: "This year in the other Iranian year counts", erasMore: "About these year counts",
    erasP: "The year counts used in Iran and the Iranian world, then and now, each with what it counts from, who uses it and its sources. Where a count’s new year falls on another day, the two years this year overlaps are given. Historical counts are marked.",
    eraName: "Year count", eraYear: "This year", eraFrom: "Counts from, and use", eraNote: "Note", hist: "historical", inUse: "still in use", histK: "historical, no longer in use"
  };

  /* ---- this Iranian year: the Gregorian date of every day ---- */
  var P = new Intl.DateTimeFormat("en-u-ca-persian", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
  var parts = function (d) { var o = {}; P.formatToParts(d).forEach(function (x) { o[x.type] = x.value; }); return { y: parseInt(o.year, 10), m: +o.month, d: +o.day }; };
  var now = new Date(), today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())), tp = parts(today);
  var DAY = 864e5, year = tp.y, cal = {};   // cal["m-d"] = Date (UTC midnight)
  (function () {
    var d = new Date(today.getTime() - ((tp.m - 1) * 31 + tp.d + 2) * DAY);
    while (parts(d).y < year) d = new Date(d.getTime() + DAY);
    for (; parts(d).y === year; d = new Date(d.getTime() + DAY)) { var p = parts(d); cal[p.m + "-" + p.d] = d; }
  })();
  var len = function (m) { var n = 0; while (cal[m + "-" + (n + 1)]) n++; return n; };
  var gfmt = new Intl.DateTimeFormat(fa ? "fa-IR-u-ca-gregory" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  var gfmtY = new Intl.DateTimeFormat(fa ? "fa-IR-u-ca-gregory" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  var wd = function (d) { return (d.getUTCDay() + 1) % 7; };   // Saturday first
  var dateOf = function (f) { return cal[f.month + "-" + f.day]; };
  var pdate = function (m, d) { return pd(d) + " " + MONTHS[m - 1][fa ? 1 : 0]; };

  /* eve: kept on the evening of the day given. Days that depend on the year: Chaharshanbe Suri (day null) is the evening
     of the Tuesday before the last Wednesday of Esfand;
     a day past the month's end (the five extra days after 30 Esfand in the Zoroastrian count, "31") becomes the year's last days */
  function fix(p) {
    if (p.day == null && p.month === 12) { for (var d = len(12); d > 0; d--) if (cal["12-" + d] && cal["12-" + d].getUTCDay() === 3) { p.day = d - 1; break; } }
    else if (p.day > len(p.month)) p.day = Math.max(1, len(p.month) - (p.days || 1) + 1);
  }
  F.forEach(function (f) { fix(f); (f.parts || []).forEach(fix); });

  /* every day a festival covers (several-day feasts and the Gahambars' parts) */
  var marks = {};
  function mark(f, m, d, n, label) {
    for (var i = 0; i < (n || 1); i++) {
      var dm = m, dd = d + i; while (dd > len(dm) && dm <= 12) { dd -= len(dm); dm++; }
      if (dm > 12) break;
      (marks[dm + "-" + dd] = marks[dm + "-" + dd] || []).push({ f: f, label: label, first: i === 0 });
    }
  }
  F.forEach(function (f) {
    if (f.parts && f.parts.length) f.parts.forEach(function (p) { mark(f, p.month, p.day, p.days, fa ? p.fa || p.name : p.name); });
    else mark(f, f.month, f.day, f.days, nm(f));
  });
  F.sort(function (a, b) { return a.month - b.month || a.day - b.day; });

  /* the next festival from today */
  function upcoming() {
    var best = null;
    F.forEach(function (f) {
      (f.parts && f.parts.length ? f.parts : [f]).forEach(function (p) {
        var d = cal[p.month + "-" + p.day]; if (!d) return;
        var n = Math.round((d - today) / DAY); if (n < 0) n += 365;
        if (!best || n < best.n) best = { f: f, p: p, n: n, d: d };
      });
    });
    return best;
  }

  function month(m, focus) {
    var n = len(m), first = cal[m + "-1"]; if (!first) return "";
    var g0 = gfmt.format(first), g1 = gfmt.format(cal[m + "-" + n]);
    var h = '<section class="fe-m fe-s' + Math.floor((m - 1) / 3) + '"><header><h3>' + MONTHS[m - 1][fa ? 1 : 0] + (fa ? '' : ' <i lang="fa">' + MONTHS[m - 1][1] + '</i>') + '</h3><span>' + g0 + ' – ' + g1 + '</span></header>' +
      '<div class="fe-grid" role="grid">' + WD.map(function (w) { return '<b class="fe-wd">' + w + '</b>'; }).join("");
    for (var i = 0; i < wd(first); i++) h += '<span class="fe-pad"></span>';
    for (var d = 1; d <= n; d++) {
      var k = m + "-" + d, mk = marks[k], isT = cal[k] && +cal[k] === +today;
      if (mk) mk = mk.slice().sort(function (a, b) { return (a.f.parts ? 1 : 0) - (b.f.parts ? 1 : 0) || (a.f.days || 1) - (b.f.days || 1); });   // the one-day feast first
      var t = mk ? mk.map(function (x) { return x.label; }).join(" · ") : "";
      var two = mk && mk.length > 1 && mk[1].f.kind !== mk[0].f.kind;
      var cls = "fe-d" + (mk ? " is-f fe-k-" + mk[0].f.kind : "") + (two ? " is-two" : "") + (isT ? " is-today" : "") + (focus && mk && mk.some(function (x) { return x.f.id === focus; }) ? " is-focus" : "");
      h += mk ? '<a class="' + cls + '"' + (two ? ' style="--fk2:' + KC[mk[1].f.kind] + '"' : '') + ' href="' + href(mk[0].f.id) + '" title="' + esc(t + " — " + gfmt.format(cal[k])) + '">' + pd(d) + '</a>' : '<span class="' + cls + '">' + pd(d) + '</span>';
    }
    h += '</div>';
    var list = F.filter(function (f) { return (f.parts || []).some(function (p) { return p.month === m; }) || (!f.parts && f.month === m); });
    list = list.map(function (f) { return [f, (f.parts || []).filter(function (p) { return p.month === m; })[0] || f]; }).sort(function (a, b) { return a[1].day - b[1].day; });
    if (list.length) h += '<ul class="fe-ml">' + list.map(function (x) {
      var f = x[0], p = x[1];
      return '<li class="fe-k-' + f.kind + '"><a href="' + href(f.id) + '"><b>' + pdate(p.month, p.day) + '</b> ' + esc(p === f ? nm(f) : (fa ? p.fa || p.name : p.name)) + '</a></li>';
    }).join("") + '</ul>';
    return h + '</section>';
  }

  /* this year in every count used for Iran (research/festivals/eras.json): a fixed offset, two years when the count's
     new year falls elsewhere in the year, and the Lunar Hijri years from the browser's own Islamic calendar */
  function eraYears(e) {
    if (e.off) return e.off.map(function (o) { return year + o; });
    var I = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { year: "numeric", timeZone: "UTC" });
    var a = parseInt(I.format(cal["1-1"]), 10), b = parseInt(I.format(cal["12-" + len(12)]), 10);
    return a === b ? [a] : [a, b];
  }
  function eras() {
    if (!ERAS.length) return "";
    // oldest first: the count that started earliest has the largest year number (the Lunar Hijri, with shorter years, still falls
    // between the Arsacid and the Yazdegerdi counts, where its starting point, 622 CE, belongs)
    var shown = ERAS.filter(function (e) { return e.id !== "sh"; }).sort(function (a, b) { return Math.max.apply(null, eraYears(b)) - Math.max.apply(null, eraYears(a)); });
    var yy = function (e) { return eraYears(e).map(pd).join("/"); };
    var chips = shown.map(function (e) {
      return '<a class="fe-era" href="#era-' + e.id + '"><b>' + yy(e) + '</b>' + esc(fa ? e.short_fa : e.short) + '</a>';
    }).join("");
    var rows = ERAS.map(function (e) {
      return '<tr id="era-' + e.id + '"><th>' + esc(fa ? e.name_fa : e.name) + (e.historical ? ' <small>' + L.hist + '</small>' : '') + '</th><td class="fe-era-y">' + yy(e) + '</td><td>' +
        esc(fa ? e.from_fa : e.from) + '<br><span class="fe-era-u">' + esc(fa ? e.use_fa : e.use) + '</span>' + (e.note ? '<details><summary>' + L.eraNote + '</summary>' + esc(fa ? e.note_fa : e.note) + '</details>' : '') +
        '</td><td class="fe-era-r">' + (e.refs || []).map(function (r, i) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" title="' + esc(r.label) + '">' + pd(i + 1) + '</a>'; }).join(" ") + '</td></tr>';
    }).join("");
    return '<div class="fe-eras"><p class="fe-eras-k">' + L.erasK + '</p><div class="fe-era-row">' + chips + '</div>' +
      '<details class="fe-eras-more"><summary>' + L.erasMore + '</summary><p class="fe-p">' + L.erasP + '</p><div class="fe-eras-t"><table><thead><tr><th>' + L.eraName + '</th><th>' + L.eraYear + '</th><th>' + L.eraFrom + '</th><th>' + L.src + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></details></div>';
  }

  function legend() {
    var used = {}; F.forEach(function (f) { used[f.kind] = 1; });
    return '<p class="fe-legend">' + Object.keys(KIND).filter(function (k) { return used[k]; }).map(function (k) { return '<span class="fe-k-' + k + '"><i></i>' + KIND[k][fa ? 1 : 0] + '</span>'; }).join("") +
      '<span class="fe-lg-today"><i></i>' + L.today + '</span></p>';
  }

  function card(f) {
    var d = dateOf(f);
    return '<a class="fe-card fe-k-' + f.kind + '" href="' + href(f.id) + '">' + (f.img ? '<span class="fe-card-img"><img src="' + esc(img(f.img.file, 600)) + '" alt="" loading="lazy"></span>' : '') +
      '<span class="fe-card-b"><span class="fe-card-d">' + pdate(f.month, f.day) + (d ? ' · ' + gfmt.format(d) : '') + '</span><b>' + esc(nm(f)) + '</b>' +
      (fa ? '' : '<i lang="fa">' + esc(f.fa) + '</i>') + '<span class="fe-card-s">' + esc(tr(f, "sub")) + '</span></span></a>';
  }

  var hero = document.getElementById("feHero"), main = document.getElementById("feMain");
  if (!hero || !main) return;
  if (fa) { document.documentElement.classList.add("fa-paged"); hero.dir = main.dir = "rtl"; }   // the page writes its own Persian

  /* ---------------- festivals.html ---------------- */
  if (document.body.classList.contains("fe-index")) {
    document.title = L.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
    var up = upcoming();
    hero.innerHTML = '<h1 class="el-title">' + L.title + '<span>' + L.sub + '</span></h1><p class="el-lead">' + L.lead + '</p>' +
      (up ? '<a class="fe-next" href="' + href(up.f.id) + '"><span>' + L.next + '</span><b>' + esc(up.p === up.f ? nm(up.f) : (fa ? up.p.fa || up.p.name : up.p.name)) + '</b><em>' + pdate(up.p.month, up.p.day) + ' · ' + gfmt.format(up.d) + ' · ' + L.inDays(up.n) + '</em></a>' : '');
    var h = '<section class="fe-year"><h2>' + L.year(year) + '</h2>' + eras() + '<p class="fe-p">' + L.yearP + '</p>' + legend();
    for (var s = 0; s < 4; s++) {
      h += '<h3 class="fe-season fe-s' + s + '">' + SEASONS[s][fa ? 1 : 0] + '</h3><div class="fe-months">';
      for (var m = s * 3 + 1; m <= s * 3 + 3; m++) h += month(m);
      h += '</div>';
    }
    h += '</section><section class="fe-all"><h2>' + L.cards + '</h2><div class="fe-cards">' + F.map(card).join("") + '</div></section>' +
      '<aside class="fe-method"><h2>' + L.method + '</h2><p>' + L.methodP + '</p></aside>';
    main.innerHTML = h;
    return;
  }

  /* ---------------- festival.html?id= ---------------- */
  var id = new URLSearchParams(location.search).get("id"), i = -1;
  F.forEach(function (f, k) { if (f.id === id) i = k; });
  var f = F[i];
  if (!f) { hero.innerHTML = '<h1 class="el-title">' + L.title + '</h1><p class="el-lead">' + L.missing + ' <a href="festivals.html">' + L.all + '</a></p>'; return; }
  document.title = nm(f) + " — " + L.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
  var d = dateOf(f);
  hero.innerHTML = '<p class="fe-crumb"><a href="festivals.html">' + L.all + '</a></p><h1 class="el-title">' + esc(nm(f)) + (fa ? '' : ' <i lang="fa" class="fe-h-fa">' + esc(f.fa) + '</i>') + '<span>' + esc(tr(f, "sub")) + '</span></h1>' +
    '<p class="fe-when"><b>' + pdate(f.month, f.day) + (f.days > 1 ? ' · ' + L.days(f.days) : '') + (f.eve ? ' · ' + L.eve : '') + '</b>' +
    (d ? '<span>' + L.thisYear + ': ' + gfmtY.format(d) + (f.eve ? (fa ? "، شب" : ", evening") : "") + '</span>' : '') +
    '<span class="fe-kind fe-k-' + f.kind + '"><i></i>' + (KIND[f.kind] || ["", ""])[fa ? 1 : 0] + '</span></p>';

  var h2 = '<div class="fe-one"><article class="fe-art">';
  if (f.img) h2 += '<figure class="fe-fig"><img src="' + esc(img(f.img.file, 1100)) + '" alt="' + esc(tr(f.img, "credit")) + '"' + (f.img.w ? ' width="' + f.img.w + '" height="' + f.img.h + '"' : '') + '><figcaption>' + esc(tr(f.img, "credit")) +
    ' · <span translate="no">' + esc(f.img.author) + ' · ' + esc(f.img.licence) + ' · <a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.img.file.replace(/ /g, "_")) + '" target="_blank" rel="noopener">Wikimedia Commons</a></span></figcaption></figure>';
  h2 += '<p class="fe-sum">' + esc(tr(f, "summary")) + '</p>';
  (fa && f.sections_fa ? f.sections_fa : f.sections || []).forEach(function (s) { h2 += '<h2>' + esc(s.h) + '</h2>' + s.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(""); });
  if (f.parts && f.parts.length) h2 += '<h2>' + L.parts + '</h2><table class="fe-parts"><tbody>' + f.parts.map(function (p) {
    var pd0 = cal[p.month + "-" + p.day];
    return '<tr><th>' + esc(fa ? p.fa || p.name : p.name) + '</th><td>' + pdate(p.month, p.day) + (p.days > 1 ? ' – ' + pdate(p.month, p.day + p.days - 1) : '') + '</td><td>' + (pd0 ? gfmt.format(pd0) : '') + '</td><td>' + esc(tr(p, "note") || "") + '</td></tr>';
  }).join("") + '</tbody></table>';
  if (f.gallery && f.gallery.length) h2 += '<h2>' + L.gallery + '</h2><div class="fe-gal">' + f.gallery.map(function (g) {
    return '<figure><a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(g.file.replace(/ /g, "_")) + '" target="_blank" rel="noopener"><img src="' + esc(img(g.file, 600)) + '" alt="' + esc(tr(g, "credit")) + '" loading="lazy"></a><figcaption>' + esc(tr(g, "credit")) + ' · <span translate="no">' + esc(g.author) + ' · ' + esc(g.licence) + '</span></figcaption></figure>';
  }).join("") + '</div>';
  if (f.refs && f.refs.length) h2 += '<h2>' + L.refs + '</h2><ol class="fe-refs">' + f.refs.map(function (r) { return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.label) + '</a></li>'; }).join("") + '</ol>';
  h2 += '</article><aside class="fe-side">';
  h2 += '<div class="fe-box">' + month(f.parts && f.parts.length ? f.parts[0].month : f.month, f.id) + '</div>';
  var facts = fa && f.facts_fa ? f.facts_fa : f.facts || [];
  var when = tr(f, "when"), named = tr(f, "named_for");
  if (facts.length || when || named) h2 += '<div class="fe-box"><h3>' + L.facts + '</h3><dl class="fe-facts">' + (when ? '<dt>' + L.when + '</dt><dd>' + esc(when) + '</dd>' : '') +
    (named ? '<dt>' + L.named + '</dt><dd>' + esc(named) + '</dd>' : '') + facts.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join("") + '</dl></div>';
  var R = f.related || {};
  if ((R.ev || []).length || (R.beliefs || []).length || (R.words || []).length) {
    h2 += '<div class="fe-box"><h3>' + L.related + '</h3>';
    if ((R.ev || []).length) h2 += '<h4>' + L.atlas + '</h4><ul class="fe-rel">' + R.ev.map(function (e) { return '<li><a href="explore.html#' + e[0] + '">' + esc(fa ? e[2] || e[1] : e[1]) + '</a></li>'; }).join("") + '</ul>';
    if ((R.beliefs || []).length) h2 += '<h4>' + L.beliefs + '</h4><ul class="fe-rel">' + R.beliefs.map(function (b) { return '<li><a href="belief.html?id=' + b[0] + '">' + esc(fa ? b[2] || b[1] : b[1]) + '</a></li>'; }).join("") + '</ul>';
    if ((R.words || []).length) h2 += '<h4>' + L.words + '</h4><p class="fe-words">' + R.words.map(function (w) { return '<a lang="fa" href="etymology-word.html?w=' + encodeURIComponent(w[0]) + '">' + esc(w[1]) + '</a>'; }).join("") + '</p>';
    h2 += '</div>';
  }
  h2 += '</aside></div>';
  var pv = F[(i + F.length - 1) % F.length], nx = F[(i + 1) % F.length];
  h2 += '<nav class="fe-pn"><a href="' + href(pv.id) + '"><span>' + L.prev + '</span>' + esc(nm(pv)) + '</a><a href="festivals.html">' + L.all + '</a><a href="' + href(nx.id) + '"><span>' + L.nextF + '</span>' + esc(nm(nx)) + '</a></nav>';
  main.innerHTML = h2;
})();
