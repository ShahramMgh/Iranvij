/* histoviz — picture credits in captions.
 * hvCredit(file) returns " · Photo: <author> · <licence>" (HTML, links to the Commons file page and the
 * licence) for a Commons file listed in js/credits.js, or "" when the file is unknown. Captions append it
 * after their own text, so every picture names its author and licence, as CC BY and BY-SA require. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* Picture URLs. On the live site pictures come through the server's cache (/img/, deploy/site-iranvij.conf);
     anywhere else, and whenever the cache fails, straight from Wikimedia Commons. */
  var COMMONS = "https://commons.wikimedia.org/wiki/Special:FilePath/";
  var cached = /(^|\.)iranvij\.satrap\.cloud$/.test(location.hostname);
  window.hvImg = function (file, w) { return (cached ? "/img/" : COMMONS) + encodeURIComponent(file) + "?width=" + (w || 800); };
  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && !t.dataset.hvFb && /\/img\//.test(t.getAttribute("src") || "")) {
      t.dataset.hvFb = "1"; t.src = t.getAttribute("src").replace(/^.*?\/img\//, COMMONS);
    }
  }, true);

  window.hvCredit = function (file) {
    var C = window.IMG_CREDITS, c = file && C && (C[file] || C[String(file).replace(/ /g, "_")] || C[String(file).replace(/_/g, " ")]);
    if (!c) return "";
    var fa = window.HV_LANG === "fa";
    var page = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(String(file).replace(/ /g, "_"));
    if (!c[0]) return ' <span class="hv-cr">· <a href="' + esc(page) + '" target="_blank" rel="noopener">' + esc(c[1] || (fa ? "ویکی‌انبار" : "Wikimedia Commons")) + "</a></span>";   // no author recorded: the licence, linked to the file page
    var who = esc(c[0]);
    var lic = c[1] ? (c[2] ? '<a href="' + esc(c[2]) + '" target="_blank" rel="license noopener">' + esc(c[1]) + "</a>" : esc(c[1])) : "";
    return ' <span class="hv-cr">· ' + (fa ? "عکس: " : "Photo: ") +
      '<a href="' + esc(page) + '" target="_blank" rel="noopener">' + who + "</a>" + (lic ? " · " + lic : "") + "</span>";
  };
})();
