/* histoviz — the directory of open data for Iranian languages on sources.html (#open-data). Data: data/opendata.json (tools/opendata.py). */
(function () {
  "use strict";
  var el = document.getElementById("open-data"); if (!el) return;
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var T = fa ? {
    h: "دادهٔ باز برای زبان‌های ایرانی", p: function (n) { return num(n) + " مجموعه‌دادهٔ باز که در جست‌وجوی خود در GitHub، Hugging Face، Kaggle، Zenodo و بایگانی‌های دانشگاهی یافتیم: واژه‌نامه، متن، گفتار، درخت‌های دستوری و ابزار. هر کدام به جای اصلی‌اش پیوند دارد؛ پروانهٔ هر یک را پیش از استفاده در همان‌جا ببینید."; },
    all: "همه", find: "جست‌وجو در نام یا گونهٔ داده…", nc: "تنها برای کار غیرتجاری", more: "بیشتر", found: function (n) { return num(n) + " مجموعه"; }, lic: "پروانه"
  } : {
    h: "Open data for Iranian languages", p: function (n) { return num(n) + " open datasets found in our search of GitHub, Hugging Face, Kaggle, Zenodo and university archives: dictionaries, texts, speech, treebanks and tools. Each links to its home; check its licence there before use."; },
    all: "All", find: "Search a name or kind of data…", nc: "non-commercial only", more: "More", found: function (n) { return num(n) + " datasets"; }, lic: "licence"
  };
  fetch("data/opendata.json").then(function (r) { return r.json(); }).then(function (D) {
    var tag = "", q = "", shown = 40, tags = Object.keys(D.tags).sort(function (a, b) { return D.tags[b][2] - D.tags[a][2]; });
    el.innerHTML = '<h2>' + T.h + '</h2><p class="od-p">' + T.p(D.rows.length) + '</p><div class="od-chips"><button type="button" data-t="" aria-pressed="true">' + T.all + ' <i>' + num(D.rows.length) + '</i></button>' +
      tags.map(function (t) { return '<button type="button" data-t="' + t + '">' + esc(D.tags[t][fa ? 1 : 0]) + ' <i>' + num(D.tags[t][2]) + '</i></button>'; }).join("") + '</div>' +
      '<input class="od-q" type="search" placeholder="' + T.find + '"><p class="od-found"></p><ul class="od-list"></ul><button class="od-more" type="button">' + T.more + '</button>';
    var list = el.querySelector(".od-list"), more = el.querySelector(".od-more");
    function draw() {
      var rows = D.rows.filter(function (r) { return (!tag || r[3].indexOf(tag) >= 0) && (!q || (r[0] + " " + r[4] + " " + r[2]).toLowerCase().indexOf(q) >= 0); });
      if (tag) rows = rows.slice().sort(function (a, b) { return a[3].length - b[3].length; });   // datasets of this language alone first, the many-language dumps last
      el.querySelector(".od-found").textContent = T.found(rows.length);
      list.innerHTML = rows.slice(0, shown).map(function (r) {
        return '<li><a href="' + esc(r[1]) + '" target="_blank" rel="noopener" dir="ltr">' + esc(r[0]) + '</a><span class="od-k">' + esc(r[4]) + '</span>' +
          '<span class="od-m">' + esc(r[2]) + (r[5] ? ' · ' + T.lic + ' ' + esc(r[5]) : '') + (r[8] ? ' · <b>' + T.nc + '</b>' : '') + (r[6] ? ' · ' + esc(r[6]) : '') + (r[7] ? ' · ' + esc(r[7]) : '') + '</span>' +
          '<span class="od-t">' + r[3].map(function (t) { return esc(D.tags[t][fa ? 1 : 0]); }).join(" · ") + '</span></li>';
      }).join("");
      more.hidden = rows.length <= shown;
    }
    el.querySelector(".od-chips").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      el.querySelectorAll(".od-chips button").forEach(function (x) { x.removeAttribute("aria-pressed"); }); b.setAttribute("aria-pressed", "true");
      tag = b.dataset.t; shown = 40; draw();
    });
    var t0; el.querySelector(".od-q").addEventListener("input", function (e) { clearTimeout(t0); t0 = setTimeout(function () { q = e.target.value.trim().toLowerCase(); shown = 40; draw(); }, 150); });
    more.onclick = function () { shown += 60; draw(); };
    draw();
  });
})();
