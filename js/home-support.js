/* histoviz — home page: the support banner under the menu. Hidden for 60 days once closed (localStorage "hv-give"). */
(function () {
  "use strict";
  var b = document.getElementById("hvGive"); if (!b) return;
  var KEY = "hv-give", DAYS = 60;
  try { var t = +localStorage.getItem(KEY); if (t && Date.now() - t < DAYS * 864e5) return; } catch (e) {}
  b.hidden = false;
  document.getElementById("hvGiveX").onclick = function () { b.hidden = true; try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
})();
