/* IranVij on phones: a bottom tab bar on every page, a "More" sheet with every section,
   the atlas's navigator and timeline as swipe-up sheets, offline support and "Install app".
   The tab bar and sheets show only on narrow screens (css/app.css). */
(function () {
"use strict";
var fa = window.HV_LANG === "fa", T = function (en, f) { return fa ? f : en; };
var doc = document.documentElement, page = location.pathname.split("/").pop() || "index.html";
var isApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
if (isApp) doc.classList.add("is-app");

if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol))
  addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
var installEvt = null;
addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; });

var I = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h5v-5.5h3v5.5h5V10"/>',
  atlas: '<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5z"/><path d="M9 4v13M15 6.5v13"/>',
  lang: '<path d="M4 5h9M8.5 3v2c0 4-2 7-5 8.5"/><path d="M6 9c1 2 3 3.5 5.5 4.5"/><path d="m12 21 4.5-10 4.5 10M13.6 17.5h5.8"/>',
  belief: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="4.5"/>',
  more: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
  map: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  periods: '<path d="M4 6h16M4 12h11M4 18h7"/>',
  time: '<path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="14" cy="12" r="2"/><path d="M7 6v4M14 14v4M19 7v3"/>',
  spiral: '<path d="M4 7h14a2.5 2.5 0 0 1 0 5H6a2.5 2.5 0 0 0 0 5h14"/>'
};
var svg = function (k) { return '<span class="m-ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg></span>"; };
var LANG_PAGES = /^(languages|language|language-tree|language-map|dialects|glossary|glossary-word|glossary-dialect|listen|etymology|etymology-word|study-shared-words|old-persian|avestan|parthian|middle-persian|bactrian|sogdian|khwarezmian|saka|elamite|proto-elamite|proto-elamite-signlist|proto-elamite-tablets|pre-iranian-layers|readers)\.html$/;
var SECTIONS = [
  ["index.html", "Home", "خانه"], ["explore.html", "Atlas", "اطلس"], ["languages.html", "Languages of Iran", "زبان‌های ایران"],
  ["language-tree.html", "Language tree", "درخت زبان‌ها"], ["language-map.html", "Map of the languages", "نقشهٔ زبان‌ها"],
  ["dialects.html", "Dialects", "گویش‌ها"], ["glossary.html", "Dialect glossary", "واژه‌نامهٔ گویش‌ها"], ["listen.html", "Listen", "بشنوید"],
  ["etymology.html", "Word origins", "ریشهٔ واژه‌ها"], ["beliefs.html", "Beliefs of Iran", "باورهای ایران"], ["festivals.html", "Festivals", "جشن‌ها"],
  ["facts.html", "Facts about Iran", "دانستنی‌ها"], ["proto-elamite.html", "The oldest writing", "کهن‌ترین نوشتار"], ["readers.html", "Inscription readers", "نبشته‌خوان‌ها"],
  ["pre-iranian-layers.html", "Before the Iranian languages", "پیش از زبان‌های ایرانی"], ["research.html", "Research", "پژوهش"],
  ["sources.html", "Our sources", "منابع ما"], ["contribute.html", "Contribute", "همکاری"], ["how.html", "How this site works", "این تارنما چگونه کار می‌کند"], ["api.html", "Open data API", "API داده‌های باز"]
];

function build() {
  if (document.querySelector(".m-tabbar")) return;
  var atlas = document.body.classList.contains("dash");
  var bar = document.createElement("nav");
  bar.className = "m-tabbar no-i18n"; bar.setAttribute("aria-label", T("App navigation", "پیمایش"));
  var tab = function (k, label, href, on, act) {
    return (href ? '<a class="m-tab" href="' + href + '"' : '<button type="button" class="m-tab" data-act="' + act + '"') +
      (on ? ' aria-current="page"' : "") + ">" + svg(k) + "<span>" + label + "</span>" + (href ? "</a>" : "</button>");
  };
  bar.innerHTML = atlas
    ? tab("map", T("Map", "نقشه"), "", true, "map") + tab("periods", T("Periods", "دوره‌ها"), "", false, "left") +
      tab("time", T("Timeline", "گاه‌شمار"), "", false, "tl") + tab("spiral", T("Map of Time", "نقشهٔ زمان"), "", false, "mot") +
      tab("more", T("More", "بیشتر"), "", false, "more")
    : tab("home", T("Home", "خانه"), "index.html", page === "index.html") + tab("atlas", T("Atlas", "اطلس"), "explore.html", false) +
      tab("lang", T("Languages", "زبان‌ها"), "languages.html", LANG_PAGES.test(page)) +
      tab("belief", T("Beliefs", "باورها"), "beliefs.html", /^belief/.test(page)) + tab("more", T("More", "بیشتر"), "", false, "more");
  document.body.appendChild(bar);
  document.body.classList.add("has-tabbar");
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var a = b.getAttribute("data-act");
    if (a === "more") return openMore();
    if (a === "mot") { var m = document.getElementById("btnFullView"); if (m) m.click(); return; }
    sheet(a === "map" || document.body.classList.contains(a === "left" ? "m-left" : "m-tl") ? null : a);
  });
  if (atlas) setupAtlas(bar);
}

/* ---------- atlas: navigator and timeline as bottom sheets ---------- */
function sheet(which) {
  var B = document.body;
  B.classList.toggle("m-left", which === "left"); B.classList.toggle("m-tl", which === "tl");
  var on = which === "left" ? "left" : which === "tl" ? "tl" : "map";
  document.querySelectorAll(".m-tabbar [data-act]").forEach(function (t) {
    t.removeAttribute("aria-current"); if (t.getAttribute("data-act") === on) t.setAttribute("aria-current", "page");
  });
  if (which === "tl") setTimeout(function () { dispatchEvent(new Event("resize")); }, 340);   // the timeline lays itself out on resize
}
function setupAtlas() {
  var top = document.querySelector(".dash-top");
  var fit = function () { if (top) doc.style.setProperty("--m-top", top.getBoundingClientRect().bottom + "px"); };
  fit(); addEventListener("resize", fit); setTimeout(fit, 600);
  [".dash-left", ".dash-bottom"].forEach(function (sel) {
    var s = document.querySelector(sel); if (!s) return;
    var g = document.createElement("div"); g.className = "m-grab"; g.setAttribute("aria-hidden", "true"); s.insertBefore(g, s.firstChild);
    var y0 = null;
    s.addEventListener("touchstart", function (e) { if (e.target === g || e.target.closest(".leftnav-head,.tl-head,.m-grab")) y0 = e.touches[0].clientY; }, { passive: true });
    s.addEventListener("touchmove", function (e) { if (y0 !== null) { var d = Math.max(0, e.touches[0].clientY - y0); s.style.transform = "translateY(" + d + "px)"; s.style.transition = "none"; } }, { passive: true });
    s.addEventListener("touchend", function (e) {
      if (y0 === null) return; var d = e.changedTouches[0].clientY - y0; y0 = null; s.style.transform = ""; s.style.transition = "";
      if (d > 70) sheet(null);
    });
  });
  /* choosing a period, dynasty or king filters the map: show the map */
  var tree = document.getElementById("navTree");
  if (tree) tree.addEventListener("click", function (e) {
    if (narrow() && e.target.closest(".tlabel") && !e.target.closest(".tcaret")) setTimeout(function () { sheet(null); }, 120);
  });
}
function narrow() { return matchMedia("(max-width:760px)").matches; }

/* ---------- "More": every section, language, install ---------- */
function openMore() {
  var old = document.querySelector(".m-more"); if (old) { old.remove(); return; }
  var w = document.createElement("div"); w.className = "m-more no-i18n"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  w.innerHTML = '<div class="m-more-bg"></div><div class="m-more-sheet"><div class="m-grab"></div>' +
    '<div class="m-more-head"><b>' + T("The Iranian Heritage", "یادگار ایران") + '</b><button type="button" class="m-more-x" aria-label="' + T("Close", "بستن") + '">×</button></div>' +
    '<div class="m-more-actions"><button type="button" class="m-chip" data-lang>' + (fa ? "English" : "پارسی") + "</button>" +
    (isApp ? "" : '<button type="button" class="m-chip m-install">' + T("Install the app", "نصب برنامه") + "</button>") + "</div>" +
    '<p class="m-ios" hidden>' + T("On iPhone: tap the Share button, then “Add to Home Screen”.", "در آیفون: دکمهٔ «اشتراک‌گذاری» را بزنید و سپس «افزودن به صفحهٔ اصلی» را.") + "</p>" +
    '<ul class="m-links">' + SECTIONS.map(function (s) {
      return '<li><a href="' + s[0] + '"' + (s[0] === page ? ' aria-current="page"' : "") + ">" + (fa ? s[2] : s[1]) + "</a></li>";
    }).join("") + "</ul></div>";
  document.body.appendChild(w);
  requestAnimationFrame(function () { w.classList.add("show"); });
  var close = function () { w.classList.remove("show"); setTimeout(function () { w.remove(); }, 260); };
  w.querySelector(".m-more-bg").onclick = close; w.querySelector(".m-more-x").onclick = close;
  w.querySelector("[data-lang]").onclick = function () {
    try { localStorage.setItem("hv-lang", fa ? "en" : "fa"); } catch (e) {}
    var u = new URL(location.href); u.searchParams.delete("lang"); location.replace(u.toString());
  };
  var inst = w.querySelector(".m-install");
  if (inst) inst.onclick = function () {
    if (installEvt) { installEvt.prompt(); installEvt = null; close(); }
    else w.querySelector(".m-ios").hidden = false;   // iPhone (and browsers without the prompt): show how
  };
  if (ios && inst && !installEvt) inst.textContent = T("Add to Home Screen", "افزودن به صفحهٔ اصلی");
}
document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var m = document.querySelector(".m-more"); if (m) m.remove(); } });

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
