/* ============================================================
   histoviz — Persian text for the static reference pages
   (elamite.html, proto-elamite*.html).
   js/fa/pages.js defines FA_PAGES = { page: { "English text": "Persian HTML" } },
   page being the file name without .html. A block (p, li, h1–h6, td, th,
   figcaption, dt, dd, caption, summary, button, label, option) holding no
   other block is looked up by its text, whitespace collapsed, and its HTML
   replaced; any other text node is looked up by its own text. Text that has
   no Persian stays English. i18n.js calls HVFaPages() before translating the
   interface.
   ============================================================ */
(function () {
  "use strict";
  var BLOCK = "p,li,h1,h2,h3,h4,h5,h6,td,th,figcaption,dt,dd,caption,summary,button,label,option";
  var SKIP = "script,style,pre,code,svg,noscript,textarea,[translate=no],body [lang]:not([lang=en])";
  var norm = function (s) { return s.replace(/\s+/g, " ").trim(); };
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html?$/, "") || "index";
  window.HVFaPages = function (root) {
    var M = window.HV_LANG === "fa" && window.FA_PAGES && window.FA_PAGES[page];
    if (!M) return false;
    document.documentElement.classList.add("fa-paged");
    root = root || document.body;
    root.querySelectorAll(BLOCK).forEach(function (el) {
      if (el.hasAttribute("data-fa") || el.querySelector(BLOCK) || el.closest(SKIP)) return;
      var fa = M[norm(el.textContent)];
      if (!fa && el.querySelector("code,pre,script,svg")) {   // keys were taken without code fragments
        var c = el.cloneNode(true); c.querySelectorAll("code,pre,script,svg").forEach(function (x) { x.remove(); });
        fa = M[norm(c.textContent)];
      }
      if (fa) { el.innerHTML = fa; el.setAttribute("data-fa", ""); }
    });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) todo.push(n);
    todo.forEach(function (t) {
      var k = norm(t.nodeValue); if (!k) return;
      var p = t.parentElement; if (!p || p.closest(SKIP)) return;
      if (/^[~≈§+\-–−.,%×\s\d]+$/.test(k) && /\d/.test(k)) {   // figures alone: Persian digits
        t.nodeValue = t.nodeValue.replace(/(\d),(?=\d{3})/g, "$1٬").replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
        return;
      }
      if (!/[A-Za-z]{2}/.test(k) || p.closest("[data-fa]")) return;
      var fa = M[k]; if (!fa) return;
      var lead = /^\s/.test(t.nodeValue) ? " " : "", tail = /\s$/.test(t.nodeValue) ? " " : "";
      var tmp = document.createElement("span"); tmp.innerHTML = fa;
      t.nodeValue = lead + tmp.textContent + tail;
    });
    var tt = M[norm(document.title)]; if (tt) { var d = document.createElement("span"); d.innerHTML = tt; document.title = d.textContent; }
    return true;
  };
})();
