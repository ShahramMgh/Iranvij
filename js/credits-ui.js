/* histoviz — picture credits in captions.
 * hvCredit(file) returns " · Photo: <author> · <licence>" (HTML, links to the Commons file page and the
 * licence) for a Commons file listed in js/credits.js, or "" when the file is unknown. Captions append it
 * after their own text, so every picture names its author and licence, as CC BY and BY-SA require. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  window.hvCredit = function (file) {
    var C = window.IMG_CREDITS, c = file && C && (C[file] || C[String(file).replace(/ /g, "_")] || C[String(file).replace(/_/g, " ")]);
    if (!c) return "";
    var fa = window.HV_LANG === "fa";
    var page = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(String(file).replace(/ /g, "_"));
    var who = c[0] ? esc(c[0]) : (fa ? "ویکی‌انبار" : "Wikimedia Commons");
    var lic = c[1] ? (c[2] ? '<a href="' + esc(c[2]) + '" target="_blank" rel="license noopener">' + esc(c[1]) + "</a>" : esc(c[1])) : "";
    return ' <span class="hv-cr">· ' + (fa ? "عکس: " : "Photo: ") +
      '<a href="' + esc(page) + '" target="_blank" rel="noopener">' + who + "</a>" + (lic ? " · " + lic : "") + "</span>";
  };
})();
