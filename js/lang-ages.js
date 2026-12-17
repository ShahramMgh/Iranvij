/* histoviz — the Iranian languages in three ages (Old, Middle, New), on languages.html (#ages).
   From the Persian Wikipedia navbox «زبان‌های ایرانی» (after I. M. Oransky 1968), read by tools/lang-wiki.js into js/lang-wiki-data.js;
   each language leads to its page here: the ancient-language pages, or language.html for the living ones. */
(function () {
  "use strict";
  var el = document.getElementById("ages"); if (!el || !window.LANG_WIKI) return;
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var PAGE = { Q29572: "avestan.html", Q35225: "old-persian.html", Q749834: "saka.html", Q6583551: "saka.html", Q756651: "bactrian.html", Q33138: "khwarezmian.html",
    Q205979: "sogdian.html", Q36461: null };
  var byFa = {}; (function () { var nav = LANG_WIKI.nav; (function walk(gs) { gs.forEach(function (g) { (g.items || []).forEach(function f(i) { byFa[i.fa] = i; (i.kids || []).forEach(f); }); walk(g.kids || []); }); })(nav); })();
  var T = fa ? { h: "زبان‌های ایرانی در سه دوره", p: "از باستان تا امروز، بر پایهٔ رده‌بندی اورانسکی (۱۹۶۸) چنان‌که در الگوی «زبان‌های ایرانی» ویکی‌پدیای فارسی آمده است. نام‌های کج و † زبان‌هایی‌اند که دیگر گویشوری ندارند. روی هر نام بزنید تا به صفحه‌اش بروید.",
      src: "برگرفته از الگوی «زبان‌های ایرانی» ویکی‌پدیای فارسی (CC BY-SA 4.0)؛ سرچشمهٔ آن: I. M. Oransky, Old Iranian philology and Iranian linguistics, مسکو، ۱۹۶۸." }
    : { h: "The Iranian languages in three ages", p: "From antiquity to today, after Oransky's classification (1968) as given in the Persian Wikipedia navbox «زبان‌های ایرانی». Names in italics with † are languages no one speaks any more. Click a name to open its page.",
      src: "After the Persian Wikipedia navbox «زبان‌های ایرانی» (CC BY-SA 4.0), whose source is I. M. Oransky, Old Iranian philology and Iranian linguistics, Moscow, 1968." };
  var MID = { "پارتی": "parthian.html", "پارسی میانه": "middle-persian.html" };
  var href = function (i) {
    var u = MID[i.fa] || PAGE[i.q] || (i.n ? "language.html?v=" + i.n : null);
    return u ? u + (fa ? (u.indexOf("?") < 0 ? "?" : "&") + "lang=fa" : "") : null;
  };
  var name = function (i) { return fa ? i.fa : (i.l || i.en || i.fa); };
  var chip = function (i, small) {
    var u = href(i), t = esc(name(i)) + (i.x ? " †" : "");
    var a = u ? '<a class="ag-c' + (i.x ? " is-x" : "") + (small ? " is-s" : "") + '" href="' + u + '">' + t + '</a>' : '<span class="ag-c' + (i.x ? " is-x" : "") + (small ? " is-s" : "") + '">' + t + '</span>';
    var k = (i.kids || []).length ? '<span class="ag-k">' + i.kids.map(function (c) { return chip(c, true); }).join("") + '</span>' : "";
    return '<span class="ag-i">' + a + k + '</span>';
  };
  var group = function (g, d) {
    var lab = fa ? g.fa : (g.en || g.fa);
    return '<div class="ag-g ag-d' + d + '"><h4>' + esc(lab) + '</h4>' + ((g.items || []).length ? '<div class="ag-items">' + g.items.map(function (i) { return chip(i); }).join("") + '</div>' : '') +
      (g.kids || []).map(function (k) { return group(k, d + 1); }).join("") + '</div>';
  };
  el.innerHTML = '<h2>' + T.h + '</h2><p class="ag-p">' + T.p + '</p><div class="ag-cols">' + LANG_WIKI.nav.map(function (a) {
    return '<section class="ag-age"><h3>' + esc(fa ? a.fa : a.en) + '</h3>' + (a.kids || []).map(function (k) { return group(k, 0); }).join("") + '</section>';
  }).join("") + '</div><p class="ag-src">' + T.src + '</p>';
})();
