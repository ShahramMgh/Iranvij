/* ============================================================
   IranVij — the language series: every language page, in time order.
   Fills each <nav class="lg-series" data-series></nav> with one link per page,
   in English or Persian, and marks the page being read. Used by languages.html
   and by every language page. Add a page here and it appears everywhere.
   ============================================================ */
(function () {
  "use strict";
  var PAGES = [
    ["proto-elamite", "Proto-Elamite", "پیش‌ایلامی", "c. 3200–2900 BCE · undeciphered", "حدود ۳۲۰۰ تا ۲۹۰۰ پ.م. · خوانده‌نشده"],
    ["elamite", "Elamite", "ایلامی", "c. 2400–330 BCE · cuneiform and Linear Elamite", "حدود ۲۴۰۰ تا ۳۳۰ پ.م. · میخی و ایلامی خطی"],
    ["old-persian", "Old Persian", "پارسی باستان", "6th–4th century BCE · Achaemenid cuneiform", "سده‌های ششم تا چهارم پ.م. · میخی هخامنشی"],
    ["avestan", "Avestan", "اوستایی", "the language of the Avesta · written down in Sasanian times", "زبان اوستا · نوشته‌شده در روزگار ساسانیان"],
    ["parthian", "Parthian", "پارتی", "the Arsacids, and Mani's hymns after them", "اشکانیان، و پس از آنان سرودهای مانوی"],
    ["middle-persian", "Middle Persian", "پارسی میانه", "Pahlavi · Sasanian Iran and after", "پهلوی · ایران ساسانی و پس از آن"],
    ["bactrian", "Bactrian", "بلخی", "Kushan and after · Greek letters", "کوشانیان و پس از آن · به الفبای یونانی"],
    ["sogdian", "Sogdian", "سغدی", "Samarkand and the Silk Road", "سمرقند و راه ابریشم"],
    ["khwarezmian", "Khwarezmian", "خوارزمی", "the lower Oxus · until the Mongol age", "پایین‌دست جیحون · تا روزگار مغول"],
    ["saka", "Saka (Khotanese)", "سکایی (ختنی)", "Khotan and Tumshuq · Brahmi script", "ختن و تومشوق · خط براهمی"]
  ];
  var fa = window.HV_LANG === "fa";
  var here = (location.pathname.split("/").pop() || "").replace(/\.html?$/, "");
  function fill(nav) {
    nav.setAttribute("aria-label", fa ? "زبان‌های ایران" : "Languages of Iran");
    nav.innerHTML = PAGES.map(function (p) {
      var cur = p[0] === here ? ' aria-current="page"' : "";
      return '<a href="' + p[0] + '.html"' + cur + ' data-fa=""><b>' + (fa ? p[2] : p[1]) + "</b><span>" + (fa ? p[4] : p[3]) + "</span></a>";
    }).join("");
  }
  function run() { document.querySelectorAll("nav.lg-series[data-series]").forEach(fill); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  window.HVLangSeries = PAGES;
})();
