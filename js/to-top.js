/* ============================================================
   IranVij — "back to top" button, on every page.
   Appears once the page (or a scrolling panel, such as the atlas full pages)
   has been scrolled down, and brings it back to the top when clicked.
   Self-contained: it adds its own style. Loaded with defer.
   ============================================================ */
(function () {
  "use strict";
  if (window.HVToTop) return;
  var fa = window.HV_LANG === "fa" || document.documentElement.lang === "fa";
  var label = fa ? "بازگشت به بالای برگه" : "Back to top";
  var SHOW = 500;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent =
    ".hv-top{position:fixed;bottom:1.25rem;right:1.25rem;z-index:3000;width:2.75rem;height:2.75rem;border-radius:50%;" +
    "border:1px solid var(--glaze-line,rgba(255,255,255,.25));background:var(--lapis,#1E3A8A);color:#fff;cursor:pointer;" +
    "display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.25);opacity:0;visibility:hidden;transform:translateY(8px);" +
    "transition:opacity .2s ease,transform .2s ease,visibility .2s;padding:0}" +
    ".hv-top.on{opacity:.92;visibility:visible;transform:none}" +
    ".hv-top:hover{opacity:1;background:var(--gold,#B8862E)}" +
    ".hv-top:focus-visible{outline:2px solid var(--gold,#B8862E);outline-offset:3px;opacity:1}" +
    "html[dir=rtl] .hv-top{right:auto;left:1.25rem}" +
    "@media print{.hv-top{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.hv-top{transition:none}}";
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "hv-top";
  btn.setAttribute("aria-label", label); btn.title = label;
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* the element that was scrolled last: the page itself, or a scrolling panel */
  var target = null;
  var top = function (el) { return el ? el.scrollTop : (window.pageYOffset || document.documentElement.scrollTop || 0); };
  function update() { btn.classList.toggle("on", top(target) > SHOW); }
  document.addEventListener("scroll", function (e) {
    var el = e.target;
    target = (el === document || el === document.documentElement || el === document.body) ? null : el;
    if (target && !target.isConnected) target = null;
    update();
  }, { capture: true, passive: true });

  btn.addEventListener("click", function () {
    var how = { top: 0, behavior: reduce ? "instant" : "smooth" };
    if (target && target.isConnected) target.scrollTo(how); else window.scrollTo(how);
    /* keyboard users land at the start of the page */
    var first = document.querySelector("header a, a, button");
    if (first && document.activeElement === btn) first.focus({ preventScroll: true });
  });

  function mount() { document.body.appendChild(btn); update(); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.HVToTop = btn;
})();
