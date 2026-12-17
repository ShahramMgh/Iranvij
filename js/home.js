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

  // the timeline of updates (js/timeline-data.js, written by tools/timeline.js from main's history)
  function timeline(el) {
    var L = window.TIMELINE || []; if (!el || !L.length) return;
    var SHOWN = 6, mon = function (d) { return new Date(d + "T12:00:00").toLocaleDateString(fa ? "fa-IR" : "en-GB", { month: "short" }); },
      dd = function (d) { return new Date(d + "T12:00:00").toLocaleDateString(fa ? "fa-IR" : "en-GB", { day: "numeric" }); },
      yy = function (d) { return new Date(d + "T12:00:00").toLocaleDateString(fa ? "fa-IR" : "en-GB", { year: "numeric" }); };
    var lang = fa ? ' lang="fa"' : '';
    el.innerHTML = '<ol class="hv-tl-list">' + L.map(function (r, i) {
      var t = fa && r.tf ? r.tf : r.t, b = fa && r.bf ? r.bf : r.b, en = fa && !r.tf;
      var body = b ? '<p>' + esc(b) + '</p>' : r.i && r.i.length ? '<ul' + (en ? ' lang="en" dir="ltr"' : '') + '>' + r.i.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") +
        (r.more ? '<li class="hv-tl-more">' + (fa ? "و " + num(r.more) + " دگرگونی دیگر" : "and " + num(r.more) + " more") + '</li>' : '') + '</ul>' : '';
      var links = (r.p || []).map(function (p) { return '<a href="' + esc(p.u) + (fa ? (p.u.indexOf("?") < 0 ? "?lang=fa" : "&lang=fa") : "") + '">' + esc(fa && p.tf ? p.tf : p.t) + '</a>'; }).join("");
      return '<li class="hv-tl-row' + (i === 0 ? ' hv-tl-new' : '') + '"' + (i >= SHOWN ? ' hidden' : '') + '>' +
        '<time class="hv-tl-date" datetime="' + esc(r.d) + '"><b>' + dd(r.d) + '</b><span>' + mon(r.d) + '</span><i>' + yy(r.d) + '</i></time>' +
        '<span class="hv-tl-dot" aria-hidden="true"></span>' +
        '<div class="hv-tl-body"><h3' + (en ? ' lang="en" dir="ltr"' : lang) + '>' + esc(t) + '</h3>' + body +
        (links ? '<p class="hv-tl-links"><span>' + (fa ? "ببینید:" : "See:") + '</span>' + links + '</p>' : '') + '</div></li>';
    }).join("") + '</ol>' +
      (L.length > SHOWN ? '<p class="hv-tl-all"><button type="button" class="cta ghost">' + (fa ? "همهٔ " + num(L.length) + " دگرگونی" : "All " + num(L.length) + " updates") + '</button></p>' : '');
    var btn = el.querySelector(".hv-tl-all button");
    if (btn) btn.addEventListener("click", function () { el.querySelectorAll(".hv-tl-row[hidden]").forEach(function (x) { x.hidden = false; }); btn.parentNode.remove(); });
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
  var go = function () { timeline(document.getElementById("hvTimeline")); updates(document.getElementById("hvUpdates")); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
