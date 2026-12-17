/* histoviz — study: shared basic words among the Iranian languages (study-shared-words.html).
   Data: data/study/shared-words.json, computed by tools/study-cognates.py from IE-CoR (CC BY 4.0). */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n, d) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB", { maximumFractionDigits: d || 0 }); };
  var NF = { "Persian: Tehran": "پارسی (تهران)", "Wakhi": "وخی", "Vedic: Early": "سنسکریت ودایی", "Kurdish N.: Bahdini": "کردی شمالی (بادینانی)", "Ossetic: Iron": "آسی (ایرونی)",
    "Ossetic: Digor": "آسی (دیگوری)", "Avestan: Younger": "اوستایی نو", "Khotanese": "ختنی", "Middle Persian": "پارسی میانه", "Parthian": "پارتی", "Yaghnobi": "یغنابی",
    "Kumzari": "کمزاری", "Bakhtiari": "بختیاری", "Mazanderani": "مازندرانی", "Sogdian": "سغدی", "Kurdish C.: Jafi": "کردی مرکزی (جافی)", "Balochi: Sistani": "بلوچی (سیستانی)",
    "Tati": "تاتی", "Lari": "لاری", "Delvari": "دلواری", "Hawrami": "هورامی", "Kurdish S.: Elami": "کردی جنوبی (ایلامی)", "Khwarazmian": "خوارزمی", "Raji: Barzoki": "راجی (برزکی)",
    "Pashto": "پشتو", "Sarikoli": "سریکلی", "Kurdish S.: Qorveh": "کردی جنوبی (قروه)" };
  var ANC = { "Avestan: Younger": "avestan.html", "Middle Persian": "middle-persian.html", "Parthian": "parthian.html", "Sogdian": "sogdian.html", "Khwarazmian": "khwarezmian.html", "Khotanese": "saka.html" };
  var nm = function (l) { return fa ? NF[l.name] || l.name : l.name; };
  var page = function (l) { var u = ANC[l.name] || (l.tree ? "language.html?v=" + l.tree : null); return u ? u + (fa ? (u.indexOf("?") < 0 ? "?" : "&") + "lang=fa" : "") : null; };
  var T = fa ? {
    site: "یادگار ایران", title: "واژه‌های هم‌ریشه", sub: "زبان‌های ایرانی چه اندازه به هم نزدیک‌اند؟",
    lead: "پژوهشی از داده‌های IE-CoR: برای ۱۷۰ معنای پایه (آب، چشم، رفتن، بزرگ…)، دو زبان در چند درصد از معناها واژه‌ای از یک ریشه به کار می‌برند؟ این یکی از روشن‌ترین اندازه‌ها برای نزدیکی دو زبان است.",
    cmp: "سنجش با", sharesH: function (n) { return "واژه‌های هم‌ریشه با " + n; }, pct: "درصد معناهای پایه با واژهٔ هم‌ریشه", anc: "زبان کهن", ved: "برای سنجش",
    matH: "همهٔ زبان‌ها با هم", matP: "هر خانه درصد معناهای هم‌ریشه میان دو زبان است؛ هرچه پررنگ‌تر، نزدیک‌تر. زبان‌ها به ترتیب نزدیکی به زبانی که بالا برگزیده‌اید چیده شده‌اند. روی هر خانه بروید تا عدد را ببینید.",
    findH: "آنچه دیده می‌شود", find: [
      "گویش‌های جنوب غربی (بختیاری، دلواری، لاری) بیش از هر زبان دیگری با پارسی هم‌ریشه‌اند، حتی بیش از پارسی میانه، که نیای پارسی است. دلیل احتمالی: در بیش از هزار سالی که پارسی میانه را از پارسی جدا می‌کند، برخی واژه‌های پایه جای خود را به واژه‌های تازه داده‌اند، و گویش‌های امروزی همسایه بسیاری از همین جایگزینی‌ها را با پارسی شریک‌اند.",
      "زبان‌های شمال غربی (تاتی، مازندرانی، کردی، هورامی، بلوچی) در میانهٔ جدول‌اند: نزدیک به نیمی تا دو سوم واژه‌های پایه‌شان با پارسی هم‌ریشه است.",
      "زبان‌های ایرانی شرقی (پشتو، وخی، سریکلی، آسی، یغنابی) از پارسی دورترند؛ برخی از آن‌ها کمتر از سنسکریت ودایی با پارسی هم‌ریشه‌اند، که از شاخهٔ هندی است."],
    howH: "روش و هشدارها", how: [
      "داده: IE-CoR (پیوندهای هم‌ریشگی هندواروپایی، هگارتی و همکاران ۲۰۲۳، مؤسسهٔ ماکس پلانک)، که برای هر زبان واژهٔ پایهٔ هر معنا را آورده و واژه‌های هم‌ریشه را در یک «مجموعهٔ هم‌ریشه» گذاشته است.",
      "برای هر دو زبان، تنها معناهایی شمرده شده‌اند که هر دو برایشان واژه دارند؛ اگر یکی از واژه‌های یک زبان با یکی از واژه‌های دیگری هم‌ریشه باشد، آن معنا «هم‌ریشه» به شمار آمده است.",
      "وام‌واژه‌ها چنان‌که IE-CoR آن‌ها را آورده شمرده شده‌اند؛ پس دو زبانی که هر دو واژه‌ای را از عربی یا پارسی وام گرفته‌اند، در آن معنا هم‌ریشه به شمار می‌آیند. این اندازه، نزدیکی واژگان پایه است، نه تبار.",
      "زبان‌هایی که کمتر از ۶۰ معنا دارند (پارسی باستان، بلخی) کنار گذاشته شده‌اند. هر زبان تنها با یک گونه آمده است؛ گویش‌های دیگر همان زبان ممکن است کمی جدا باشند."],
    src: "داده‌ها: IE-CoR، پروانهٔ CC BY 4.0. شمارش: ابزار tools/study-cognates.py در مخزن این اطلس.", foot: "بخشی از پروژهٔ اطلس یادگار ایران."
  } : {
    site: "The Iranian Heritage", title: "Shared words", sub: "How close are the Iranian languages?",
    lead: "A study from the IE-CoR data: for 170 basic meanings (water, eye, go, big…), in what share of the meanings do two languages use words of the same origin? It is one of the clearest measures of how close two languages are.",
    cmp: "Compare with", sharesH: function (n) { return "Words of the same origin as in " + n; }, pct: "share of basic meanings with a word of the same origin", anc: "ancient", ved: "for comparison",
    matH: "All the languages together", matP: "Each cell is the share of meanings with words of the same origin between two languages; the darker, the closer. The languages are ordered by closeness to the one chosen above. Point at a cell to see its number.",
    findH: "What it shows", find: [
      "The southwestern dialects (Bakhtiari, Delvari, Lari) share more words with Persian than any other language, more even than Middle Persian, Persian's own ancestor. A likely reason: in the more than thousand years between Middle Persian and Persian some basic words were replaced by new ones, and today's neighbouring dialects share many of those replacements with Persian.",
      "The northwestern languages (Tati, Mazandarani, Kurdish, Hawrami, Balochi) sit in the middle: roughly half to two thirds of their basic words share their origin with Persian.",
      "The East Iranian languages (Pashto, Wakhi, Sarikoli, Ossetic, Yaghnobi) are further from Persian; some share fewer words with it than Vedic Sanskrit does, which belongs to the Indic branch."],
    howH: "Method and caveats", how: [
      "Data: IE-CoR (Indo-European Cognate Relationships, Heggarty et al. 2023, Max Planck Institute), which gives for each language the basic word for each meaning and puts words of the same origin in one cognate set.",
      "For each pair of languages only the meanings both have a word for are counted; a meaning counts as shared when any word of one language is in the same cognate set as any word of the other.",
      "Loanwords are counted as IE-CoR codes them, so two languages that both borrowed a word from Arabic or Persian count as sharing it. This measures closeness of basic vocabulary, not descent.",
      "Languages with fewer than 60 meanings (Old Persian, Bactrian) are left out. Each language is represented by one variety; its other dialects may differ a little."],
    src: "Data: IE-CoR, CC BY 4.0. Counting: tools/study-cognates.py in this atlas's repository.", foot: "Part of The Iranian Heritage atlas project."
  };
  if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
  }
  document.title = T.title + " — " + T.site;
  document.getElementById("stFoot").textContent = T.foot;
  document.getElementById("stHero").innerHTML = '<p class="eyebrow"><a href="research.html' + (fa ? "?lang=fa" : "") + '">' + (fa ? "پژوهش‌ها" : "Research") + '</a></p><h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.lead + '</p>';

  fetch("data/study/shared-words.json").then(function (r) { return r.json(); }).then(function (D) {
    var L = D.langs, M = D.m, sel = D.persian, main = document.getElementById("stMain");
    main.innerHTML = '<section class="st-sec"><div class="st-bar"><label>' + T.cmp + ' <select id="stSel">' + L.map(function (l, i) { return '<option value="' + i + '"' + (i === sel ? " selected" : "") + '>' + esc(nm(l)) + '</option>'; }).join("") +
      '</select></label></div><h2 id="stH"></h2><p class="st-unit">' + T.pct + '</p><ol class="st-rank" id="stRank"></ol></section>' +
      '<section class="st-sec"><h2>' + T.findH + '</h2>' + T.find.map(function (p) { return '<p>' + p + '</p>'; }).join("") + '</section>' +
      '<section class="st-sec"><h2>' + T.matH + '</h2><p>' + T.matP + '</p><div class="st-mat-w"><table class="st-mat" id="stMat"></table></div></section>' +
      '<section class="st-sec"><h2>' + T.howH + '</h2><ul>' + T.how.map(function (p) { return '<li>' + p + '</li>'; }).join("") + '</ul><p class="st-src">' + T.src + '</p></section>';
    var lab = function (l) { var u = page(l); return u ? '<a href="' + u + '">' + esc(nm(l)) + '</a>' : esc(nm(l)); };
    var tag = function (l) { return l.name === "Vedic: Early" ? ' <i>' + T.ved + '</i>' : l.historical || ANC[l.name] ? ' <i>' + T.anc + '</i>' : ''; };
    function draw() {
      var order = L.map(function (l, i) { return i; }).filter(function (i) { return i !== sel && M[sel][i] != null; }).sort(function (a, b) { return M[sel][b] - M[sel][a]; });
      document.getElementById("stH").textContent = T.sharesH(nm(L[sel]));
      document.getElementById("stRank").innerHTML = order.map(function (i) {
        var v = M[sel][i];
        return '<li class="' + (L[i].name === "Vedic: Early" ? "is-ref" : ANC[L[i].name] ? "is-anc" : "") + '"><span class="st-l">' + lab(L[i]) + tag(L[i]) + '</span><span class="st-t"><i style="width:' + v + '%"></i></span><b>' + num(v, 1) + (fa ? "٪" : "%") + '</b></li>';
      }).join("");
      var ord = [sel].concat(order);
      document.getElementById("stMat").innerHTML = '<thead><tr><th></th>' + ord.map(function (i) { return '<th><span>' + esc(nm(L[i])) + '</span></th>'; }).join("") + '</tr></thead><tbody>' +
        ord.map(function (a) {
          return '<tr><th>' + esc(nm(L[a])) + '</th>' + ord.map(function (b) {
            var v = M[a][b]; if (v == null) return '<td class="st-na"></td>';
            var t = Math.max(0, Math.min(1, (v - 10) / 80));
            return '<td title="' + esc(nm(L[a])) + ' · ' + esc(nm(L[b])) + ': ' + num(v, 1) + '%" style="background:color-mix(in srgb,var(--turq) ' + Math.round(t * 100) + '%,var(--surface2))' + (t > .62 ? ';color:#fff' : '') + '">' + (a === b ? "" : num(v)) + '</td>';
          }).join("") + '</tr>';
        }).join("") + '</tbody>';
    }
    document.getElementById("stSel").onchange = function (e) { sel = +e.target.value; draw(); };
    draw();
  });
})();
