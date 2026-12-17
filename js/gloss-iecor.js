/* histoviz — on glossary-word.html: the same meaning in the Iranian languages of IE-CoR (data/lang/by-meaning.json, tools/meaning-iecor.py),
   when the glossary's Persian word is the Persian word IE-CoR gives for one of its 170 basic meanings. */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var NF = { "Wakhi": "وخی", "Kurdish N.: Bahdini": "کردی شمالی (بادینانی)", "Ossetic: Iron": "آسی (ایرونی)", "Ossetic: Digor": "آسی (دیگوری)", "Avestan: Younger": "اوستایی نو",
    "Khotanese": "ختنی", "Middle Persian": "پارسی میانه", "Parthian": "پارتی", "Yaghnobi": "یغنابی", "Kumzari": "کمزاری", "Bakhtiari": "بختیاری", "Mazanderani": "مازندرانی",
    "Sogdian": "سغدی", "Kurdish C.: Jafi": "کردی مرکزی (جافی)", "Balochi: Sistani": "بلوچی (سیستانی)", "Tati": "تاتی", "Lari": "لاری", "Delvari": "دلواری", "Hawrami": "هورامی",
    "Kurdish S.: Elami": "کردی جنوبی (ایلامی)", "Khwarazmian": "خوارزمی", "Raji: Barzoki": "راجی (برزکی)", "Pashto": "پشتو", "Sarikoli": "سریکلی", "Kurdish S.: Qorveh": "کردی جنوبی (قروه)",
    "Old Persian": "پارسی باستان", "Bactrian": "بلخی" };
  var ANC = { "Avestan: Younger": "avestan.html", "Middle Persian": "middle-persian.html", "Parthian": "parthian.html", "Sogdian": "sogdian.html", "Khwarazmian": "khwarezmian.html", "Khotanese": "saka.html", "Old Persian": "old-persian.html", "Bactrian": "bactrian.html" };
  var T = fa ? { h: "همین معنا در زبان‌های ایرانی", p: function (en) { return "واژهٔ پایه برای «" + esc(en) + "» در زبان‌های ایرانی کهن و امروز، از پایگاه IE-CoR. نقطهٔ فیروزه‌ای: هم‌ریشه با واژهٔ پارسی؛ نقطهٔ اُخرایی: از ریشه‌ای دیگر."; },
      anc: "کهن", src: "داده‌ها: IE-CoR (هگارتی و همکاران ۲۰۲۳، CC BY 4.0). این زبان‌ها جدا از گویش‌های واژه‌نامه‌اند.", study: "پژوهش: واژه‌های هم‌ریشه" }
    : { h: "This meaning in the Iranian languages", p: function (en) { return "The basic word for “" + esc(en) + "” in Iranian languages old and new, from IE-CoR. Turquoise dot: same origin as the Persian word; ochre dot: another origin."; },
      anc: "ancient", src: "Data: IE-CoR (Heggarty et al. 2023, CC BY 4.0). These languages are separate from the glossary's dialects.", study: "Study: shared words" };
  var tries = 0;
  (function wait() {
    var h = document.querySelector("#gw-head h1");
    if (!h) { if (tries++ < 100) setTimeout(wait, 100); return; }
    var w = h.textContent.trim().replace(/ي/g, "ی").replace(/ك/g, "ک");
    fetch("data/lang/by-meaning.json").then(function (r) { return r.json(); }).then(function (B) {
      var m = B[w]; if (!m) return;
      var s = document.createElement("section"); s.className = "gi-sec";
      s.innerHTML = '<h2>' + T.h + '</h2><p>' + T.p(m.en) + '</p><ul class="gi-list">' + m.rows.map(function (r) {
        var nm = fa ? NF[r[0]] || r[0] : r[0], u = ANC[r[0]] || (r[1] ? "language.html?v=" + r[1] : null);
        if (u && fa) u += (u.indexOf("?") < 0 ? "?" : "&") + "lang=fa";
        return '<li><span class="gi-dot ' + (r[4] ? "is-same" : "is-diff") + '"></span><b dir="auto" translate="no">' + esc(r[2]) + '</b>' + (r[3] ? '<em dir="ltr">[' + esc(r[3]) + ']</em>' : '') +
          '<span class="gi-l">' + (u ? '<a href="' + u + '">' + esc(nm) + '</a>' : esc(nm)) + (r[5] ? ' · ' + T.anc : '') + '</span></li>';
      }).join("") + '</ul><p class="gi-src">' + T.src + ' <a href="study-shared-words.html' + (fa ? "?lang=fa" : "") + '">' + T.study + '</a></p>';
      var at = document.getElementById("gw-related");
      at.parentNode.insertBefore(s, at);
    }).catch(function () {});
  })();
})();
