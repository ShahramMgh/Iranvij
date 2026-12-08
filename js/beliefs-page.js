/* ============================================================
   histoviz — beliefs.html: the beliefs of Iran on one page.
   Draws the time chart (when each belief is attested, on a scale that
   compresses deep prehistory) and one section per belief, from
   window.BELIEFS (js/beliefs.js; Persian from js/fa/beliefs.js via
   js/fa-apply.js). The same records make the atlas topic pages
   (explore.html#topic=<id>).
   ============================================================ */
(function () {
  "use strict";
  var B = (window.BELIEFS || []).slice().sort(function (a, b) { return a.order - b.order; });
  var fa = window.HV_LANG === "fa";
  var NOW = 2026;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  var img = function (file, w) { return window.hvImg ? hvImg(file, w || 900) : "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + (w || 900); };
  var L = fa ? {
    note: "به‌زودی هر یک از این باورها صفحه‌ای جداگانه خواهد داشت، برای بررسی ژرف ریشه‌ها و تاریخ آن.",
    title: "باورهای ایران", sub: "از آیین‌های پیش از تاریخ تا کیش‌هایی که در ایرانِ روزگار نو زاده شدند",
    lead: "آنچه مردمان این سرزمین پرستیدند و باور داشتند، تا آنجا که سنگ‌نبشته‌ها، کتاب‌ها و یافته‌های باستان‌شناسی نشان می‌دهند. برای هر باور، نخست می‌گوییم آن را از کجا می‌شناسیم، و جداگانه می‌گوییم چه چیزهایی هنوز جای گفت‌وگوست. از اسلام، دین بیشتر ایرانیان امروز، تنها کوتاه یاد شده است: این صفحه بیشتر به باورهایی می‌پردازد که تاریخ در سایه‌شان گذاشته است.",
    chart: "باورها در گذر زمان", chartNote: "هر نوار روزگاری را نشان می‌دهد که آن باور در سرچشمه‌ها دیده می‌شود؛ آغاز نوارهای کم‌رنگ ناروشن است. مقیاس زمان در پیش از تاریخ فشرده شده است.",
    today: "امروز", conquest: "گشوده شدن ایران به دست عرب‌ها، ۶۵۱ م.", open: "این باور در اطلس", refs: "سرچشمه‌ها", contents: "در این صفحه",
    method: "چگونه این صفحه را بخوانیم", methodP: "یافتهٔ باستان‌شناسی یک چیز است و برداشت از آن چیز دیگر. جایی که دانشمندان هم‌داستان نیستند، دیدگاه‌ها را با نام می‌آوریم. شمار پیروان را تنها با سرچشمه و سال آن می‌نویسیم.",
    living: "زنده", bce: "پ.م.", ce: "م."
  } : {
    note: "Coming: each of these beliefs will get its own page, for an in-depth study of its roots and history.",
    title: "Beliefs of Iran", sub: "From prehistoric ritual to the faiths born in modern Iran",
    lead: "What the people of this land worshipped and believed, as far as inscriptions, texts and archaeology let us see. For each belief we first say what we know it from, and then, separately, what is still debated. Islam, the faith of most Iranians today, is given only briefly: the page dwells on the beliefs that history has left in the shadow.",
    chart: "Beliefs through time", chartNote: "Each bar spans the time a belief is attested in the sources; faded starts mean the beginning is unclear. The time scale is compressed in prehistory.",
    today: "today", conquest: "Arab conquest of Iran, 651 CE", open: "This belief in the atlas", refs: "Sources", contents: "On this page",
    method: "How to read this page", methodP: "A find is one thing, its interpretation another. Where scholars disagree we name the views. Numbers of followers are given only with their source and year.",
    living: "living", bce: "BCE", ce: "CE"
  };

  /* time scale: three linear pieces, prehistory squeezed */
  var KNOTS = [[-12000, 0], [-3500, .16], [651, .68], [NOW, 1]];
  function tx(y) {
    y = Math.max(KNOTS[0][0], Math.min(NOW, y));
    for (var i = 1; i < KNOTS.length; i++) if (y <= KNOTS[i][0]) {
      var a = KNOTS[i - 1], b = KNOTS[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]);
    }
    return 1;
  }
  var yr = function (y) { return y < 0 ? num(-y) + " " + L.bce : y === NOW ? L.today : num(y) + (y < 1000 ? " " + L.ce : ""); };

  /* the small box shown on hover or keyboard focus: dates and a one-line description */
  function tip(b) {
    var line = b.tip || b.sub;
    return '<span class="bl-tip" dir="' + (fa ? "rtl" : "ltr") + '" role="tooltip">' +
      '<b>' + esc(b.span) + '</b>' + (line ? '<span>' + esc(line) + '</span>' : '') + '</span>';
  }

  function chart() {
    var ticks = [-10000, -5000, -3000, -1000, 1, 651, 1000, 1500, NOW];
    var h = '<div class="bl-axis" aria-hidden="true">' + ticks.map(function (y) {
      return '<span style="--x:' + (tx(y) * 100).toFixed(2) + '%">' + yr(y) + '</span>';
    }).join("") + '</div>';
    h += '<div class="bl-mark" style="--x:' + (tx(651) * 100).toFixed(2) + '%" title="' + esc(L.conquest) + '"></div>';
    h += '<ol class="bl-bars">' + B.map(function (b) {
      var x0 = tx(b.from), x1 = tx(b.to == null ? NOW : b.to);
      return '<li><a href="#' + esc(b.id) + '" class="bl-bar' + (b.fuzzy ? ' fuzzy' : '') + (b.to == null ? ' alive' : '') + '" style="--x0:' +
        (x0 * 100).toFixed(2) + '%;--w:' + (Math.max(.012, x1 - x0) * 100).toFixed(2) + '%;--c:' + esc(b.color || "#7A4E1E") + '">' +
        '<span class="bl-bar-l">' + esc(b.name) + '</span>' + tip(b) + '</a></li>';
    }).join("") + '</ol>';
    return h;
  }

  function cite(text, refs) {
    return esc(text).replace(/\[(\d+(?:,\s*\d+)*)\]/g, function (m, list) {
      return list.split(/,\s*/).map(function (n) {
        var r = refs && refs[+n - 1];
        return r ? '<sup class="cite"><a href="#' + '" data-ref="' + n + '" title="' + esc(r.label) + '">' + n + '</a></sup>' : "";
      }).join("");
    });
  }
  function faith(b, i) {
    var refs = b.refs || [];
    var h = '<article class="bl-faith" id="' + esc(b.id) + '" style="--c:' + esc(b.color || "#7A4E1E") + '">';
    h += '<header class="bl-head"><span class="bl-n">' + num(i + 1) + '</span><div><h2 class="section-title bl-h">' + esc(b.name) + '</h2>' +
      '<p class="bl-span">' + esc(b.span || "") + (b.to == null ? ' <span class="bl-alive">' + L.living + '</span>' : '') + '</p>' +
      (b.sub ? '<p class="bl-sub">' + esc(b.sub) + '</p>' : '') + '</div></header>';
    if (b.img && b.img.file) h += '<figure class="bl-fig"><img loading="lazy" src="' + esc(img(b.img.file, 900)) + '" alt="' + esc(b.img.credit || b.name) + '">' +
      '<figcaption>' + esc(b.img.credit || "") + ' · Wikimedia Commons' + (window.hvCredit ? hvCredit(b.img.file) : "") + '</figcaption></figure>';
    if (b.summary) h += '<p class="bl-lead">' + cite(b.summary, refs) + '</p>';
    if (b.facts && b.facts.length) h += '<dl class="bl-facts">' + b.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join("") + '</dl>';
    (b.sections || []).forEach(function (s) {
      h += '<h3 class="bl-sh">' + esc(s.h) + '</h3>' + (s.p || []).map(function (p) { return '<p>' + cite(p, refs) + '</p>'; }).join("");
    });
    if (b.gallery && b.gallery.length) h += '<div class="bl-gallery">' + b.gallery.map(function (g) {
      return '<figure><img loading="lazy" src="' + esc(img(g.file, 600)) + '" alt="' + esc(g.credit || "") + '"><figcaption>' + esc(g.credit || "") + (window.hvCredit ? hvCredit(g.file) : "") + '</figcaption></figure>';
    }).join("") + '</div>';
    if (refs.length) h += '<details class="bl-refs"><summary>' + L.refs + ' (' + num(refs.length) + ')</summary><ol>' + refs.map(function (r, k) {
      return '<li id="' + esc(b.id) + '-ref-' + (k + 1) + '"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.label) + '</a></li>';
    }).join("") + '</ol></details>';
    h += '<p class="bl-open"><a class="cta ghost" href="explore.html#topic=' + esc(b.id) + '">' + L.open + '</a></p>';
    return h + '</article>';
  }

  function go() {
    document.title = L.title + " — " + (fa ? "یادگار ایران" : "The Iranian Heritage");
    var hero = document.getElementById("blHero");
    if (hero) hero.innerHTML = '<p class="bl-note">' + L.note + '</p><h1 class="el-title">' + L.title + '<span>' + L.sub + '</span></h1><p class="el-lead">' + L.lead + '</p>' +
      '<figure class="bl-chart"><figcaption><b>' + L.chart + '</b> ' + L.chartNote + '</figcaption>' + chart() + '</figure>';
    /* keep the hover box near the pointer along long bars, and inside the chart */
    var bars = hero && hero.querySelector(".bl-bars");
    if (bars) {
      var place = function (bar, px) {
        var t = bar.querySelector(".bl-tip"); if (!t) return;
        var c = bars.getBoundingClientRect(), r = bar.getBoundingClientRect(), w = t.offsetWidth;
        var x = Math.max(c.left, Math.min(c.right - w, px - w / 2));
        t.style.left = (x - r.left) + "px";
      };
      bars.addEventListener("pointermove", function (e) { var a = e.target.closest(".bl-bar"); if (a) place(a, e.clientX); });
      bars.addEventListener("focusin", function (e) { var a = e.target.closest(".bl-bar"); if (a) { var r = a.getBoundingClientRect(); place(a, r.left + r.width / 2); } });
    }
    var list = document.getElementById("blList"); if (!list) return;
    list.innerHTML = '<aside class="bl-method"><h2>' + L.method + '</h2><p>' + L.methodP + '</p></aside>' + B.map(faith).join("");
    list.addEventListener("click", function (e) {
      var a = e.target.closest("[data-ref]"); if (!a) return;
      e.preventDefault();
      var art = a.closest(".bl-faith"), det = art.querySelector(".bl-refs"), li = art.querySelector("#" + art.id + "-ref-" + a.dataset.ref);
      if (det) det.open = true;
      if (li) { li.scrollIntoView({ behavior: "smooth", block: "center" }); li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); }
    });
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
