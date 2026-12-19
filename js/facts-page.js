/* histoviz — facts about Iran (facts.html): short, sourced facts, filtered by topic, each with its sources and a page of
   the site to read more. Reads data/facts.json (tools/facts.py from research/facts/facts.json); facts.html#<id> opens one.
   The home page shows one a day (js/home-samples.js). */
(function () {
  "use strict";
  var hero = document.getElementById("fcHero"), main = document.getElementById("fcMain"); if (!hero || !main) return;
  var fa = window.HV_LANG === "fa";
  if (fa) { document.documentElement.classList.add("fa-paged"); hero.dir = main.dir = "rtl"; }   // the page writes its own Persian
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var pd = function (s) { return fa ? String(s).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : String(s); };
  var tr = function (o, k) { return fa ? (o[k + "_fa"] || o[k]) : o[k]; };
  var img = function (file, w) { return window.hvImg ? hvImg(file, w || 700) : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + (w || 700); };
  var TOP = { science: ["Science", "دانش"], calendar: ["Calendar", "گاه‌شماری"], faith: ["Faith", "باور"], engineering: ["Engineering", "ساخت و آب"], archaeology: ["Archaeology", "باستان‌شناسی"],
    empire: ["Kingdoms", "پادشاهی‌ها"], language: ["Language", "زبان"], literature: ["Literature", "ادب"], art: ["Art", "هنر"], nature: ["Nature", "سرزمین"], heritage: ["World heritage", "میراث جهانی"], festival: ["Festivals", "جشن‌ها"] };
  var PAGE = { "explore.html": ["The atlas", "اطلس"], "beliefs.html": ["Beliefs of Iran", "باورهای ایران"], "festivals.html": ["Festivals of Iran", "جشن‌های ایران"], "languages.html": ["Languages of Iran", "زبان‌های ایران"],
    "old-persian.html": ["Old Persian", "پارسی باستان"], "avestan.html": ["Avestan", "اوستایی"], "middle-persian.html": ["Middle Persian", "پارسی میانه"], "parthian.html": ["Parthian", "پارتی"], "elamite.html": ["Elamite", "ایلامی"],
    "proto-elamite.html": ["Proto-Elamite", "ایلامی آغازین"], "glossary.html": ["Dialect glossary", "واژه‌نامهٔ گویش‌ها"], "etymology.html": ["Word origins", "ریشهٔ واژه‌ها"], "language-tree.html": ["Language tree", "درخت زبان‌ها"],
    "readers.html": ["Inscription readers", "خوانش سنگ‌نبشته‌ها"], "listen.html": ["Listen", "بشنوید"], "research.html": ["Research", "پژوهش"] };
  var L = fa ? { title: "دانستنی‌های ایران", sub: "نکته‌هایی کوتاه دربارهٔ ایران، هر یک با سرچشمه",
      lead: "دربارهٔ ایران بسیار گفته می‌شود و همه‌اش درست نیست. این‌ها نکته‌هایی‌اند که سرچشمه‌ها پشتیبانی‌شان می‌کنند؛ جایی که گفتهٔ رایج گزافه است، آنچه را سرچشمه‌ها می‌گویند آورده‌ایم و نشانش داده‌ایم. هر روز یکی از آن‌ها در خانهٔ تارنما می‌آید.",
      all: "همه", n: function (n) { return pd(n) + " دانستنی"; }, more: "بیشتر بخوانید", src: "سرچشمه", careful: "بازنوشته از گفته‌ای رایج", today: "دانستنی امروز", search: "جست‌وجو در دانستنی‌ها…" }
    : { title: "Facts about Iran", sub: "Short facts about Iran, each with its source",
      lead: "Much is said about Iran, and not all of it is true. These are facts the sources support; where a popular claim goes too far, we give what the sources say and mark it. One of them appears on the home page each day.",
      all: "All", n: function (n) { return n + " facts"; }, more: "Read more", src: "Sources", careful: "Corrected from a popular claim", today: "Fact of the day", search: "Search the facts…" };
  document.title = L.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
  hero.innerHTML = '<h1 class="el-title">' + L.title + '<span>' + L.sub + '</span></h1><p class="el-lead">' + L.lead + '</p>';
  fetch("data/facts.json").then(function (r) { return r.json(); }).then(function (D) {
    var day = Math.floor(Date.now() / 864e5), todayF = D[(day * 7 + 8) % D.length];
    var topics = Object.keys(TOP).filter(function (t) { return D.some(function (f) { return f.topic === t; }); });
    var card = function (f) {
      var pg = PAGE[f.link];
      return '<article class="fc-card fc-t-' + f.topic + '" id="' + esc(f.id) + '" data-t="' + f.topic + '">' +
        (f.img ? '<figure><img src="' + esc(img(f.img.file, 640)) + '" alt="" loading="lazy"><figcaption translate="no">' + esc(f.img.author) + ' · ' + esc(f.img.licence) + ' · Wikimedia Commons</figcaption></figure>' : '') +
        '<div class="fc-b"><p class="fc-k">' + TOP[f.topic][fa ? 1 : 0] + (f.careful ? ' · <span class="fc-care" title="' + esc(tr(f, "note")) + '">' + L.careful + '</span>' : '') + '</p>' +
        '<h3>' + esc(tr(f, "title")) + '</h3><p>' + esc(tr(f, "text")) + '</p>' +
        '<p class="fc-foot">' + (pg ? '<a class="fc-more" href="' + f.link + '">' + L.more + ': ' + pg[fa ? 1 : 0] + (fa ? " ←" : " →") + '</a>' : '') +
        '<span class="fc-src">' + L.src + ': ' + (f.refs || []).map(function (r, i) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" title="' + esc(r.label) + '">' + pd(i + 1) + '</a>'; }).join(" ") + '</span></p></div></article>';
    };
    main.innerHTML = '<section class="fc-today"><p class="fc-k">' + L.today + '</p>' + card(todayF) + '</section>' +
      '<div class="fc-bar"><input type="search" id="fcQ" placeholder="' + L.search + '"><div class="fc-chips"><button type="button" class="on" data-t="">' + L.all + ' <i>' + pd(D.length) + '</i></button>' +
      topics.map(function (t) { return '<button type="button" data-t="' + t + '">' + TOP[t][fa ? 1 : 0] + ' <i>' + pd(D.filter(function (f) { return f.topic === t; }).length) + '</i></button>'; }).join("") + '</div></div>' +
      '<div class="fc-grid" id="fcGrid">' + D.map(card).join("") + '</div>';
    var t0 = "", q0 = "", grid = document.getElementById("fcGrid");
    var apply = function () { grid.querySelectorAll(".fc-card").forEach(function (c) { c.hidden = (t0 && c.dataset.t !== t0) || (q0 && c.textContent.toLowerCase().indexOf(q0) < 0); }); };
    main.querySelectorAll(".fc-chips button").forEach(function (b) { b.onclick = function () { main.querySelectorAll(".fc-chips button").forEach(function (x) { x.classList.toggle("on", x === b); }); t0 = b.dataset.t; apply(); }; });
    document.getElementById("fcQ").oninput = function (e) { q0 = e.target.value.trim().toLowerCase(); apply(); };
    if (location.hash) { var el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.closest("#fcGrid")) { el.classList.add("is-hl"); el.scrollIntoView({ block: "center" }); } }
  });
})();
