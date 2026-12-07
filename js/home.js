/* ============================================================
   histoviz — home page: News (js/news.js) and Latest updates (js/updates.js).
   Fills #hvNews and #hvUpdates. Updates are grouped by day; each day shows
   its counts and the first few pages, with the rest behind "Show all".
   ============================================================ */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return fa ? n.toLocaleString("fa-IR") : n.toLocaleString("en-GB"); };
  var day = function (d) { return new Date(d + "T12:00:00").toLocaleDateString(fa ? "fa-IR" : "en-GB", { year: "numeric", month: "long", day: "numeric" }); };
  var K = fa ? { added: "افزوده", edited: "ویرایش", verified: "سنجیده و درست‌شده", translated: "برگردان فارسی" }
             : { added: "added", edited: "edited", verified: "checked and corrected", translated: "translated" };
  var SUM = fa ? function (k, n) { return num(n) + " برگه " + { added: "افزوده شد", edited: "ویرایش شد", verified: "سنجیده و درست شد", translated: "به فارسی برگردانده شد" }[k]; }
               : function (k, n) { return num(n) + (n === 1 ? " page " : " pages ") + K[k]; };
  var SHOW = 6;

  function news(el) {
    var N = window.NEWS || []; if (!el || !N.length) return;
    el.innerHTML = N.map(function (x) {
      return '<article class="hv-news-item"><time datetime="' + esc(x.d) + '">' + day(x.d) + '</time>' +
        '<h3>' + esc(fa ? x.tf || x.t : x.t) + '</h3><p>' + esc(fa ? x.bf || x.b : x.b) + '</p></article>';
    }).join("");
  }
  function updates(el) {
    var U = window.UPDATES || []; if (!el || !U.length) return;
    var days = [], by = {};
    U.forEach(function (o) { if (!by[o.d]) { by[o.d] = []; days.push(o.d); } by[o.d].push(o); });
    el.innerHTML = days.slice(0, 8).map(function (d) {
      var list = by[d], count = {};
      list.forEach(function (o) { count[o.k] = (count[o.k] || 0) + (o.c || 1); });
      var items = list.filter(function (o) { return o.ref; });
      var li = function (o, i) {
        return '<li' + (i >= SHOW ? ' hidden' : '') + '><span class="hvu-k hvu-' + esc(o.k) + '">' + esc(K[o.k] || o.k) + '</span> ' +
          '<a href="explore.html#' + esc(o.ref) + '">' + esc(fa ? o.tf || o.t : o.t) + '</a>' +
          ((fa ? o.nf : o.n) ? ' <span class="hvu-n">— ' + esc(fa ? o.nf : o.n) + '</span>' : '') + '</li>';
      };
      return '<section class="hvu-day"><h3><time datetime="' + esc(d) + '">' + day(d) + '</time></h3>' +
        '<p class="hvu-sum">' + Object.keys(count).map(function (k) { return SUM(k, count[k]); }).join(fa ? "، " : " · ") + '</p>' +
        (items.length ? '<ul class="hvu-list">' + items.map(li).join("") + '</ul>' : '') +
        (items.length > SHOW ? '<button type="button" class="hvu-more">' + (fa ? "نمایش همه (" + num(items.length) + ")" : "Show all " + num(items.length)) + '</button>' : '') +
        '</section>';
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest(".hvu-more"); if (!b) return;
      b.previousElementSibling.querySelectorAll("li[hidden]").forEach(function (li) { li.hidden = false; });
      b.remove();
    });
  }
  var go = function () { news(document.getElementById("hvNews")); updates(document.getElementById("hvUpdates")); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
