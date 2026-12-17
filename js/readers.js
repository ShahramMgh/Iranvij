/* histoviz — inscription readers (readers.html).
   ?t=op&q=<ARIo id>: an Old Persian royal inscription, word by word (data/readers/op-*.json, from ARIo, CC0).
   ?t=skz: the trilingual inscription of Shapur I at the Kaʿba-ye Zardosht, Greek, Parthian and Middle Persian line by line,
   with the words the editors aligned lit together (data/readers/skz.json, Zenodo 15050878, CC BY 4.0).
   Data built by tools/readers-data.py. */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var qs = new URLSearchParams(location.search), tab = qs.get("t") === "skz" ? "skz" : "op", Q = qs.get("q") || "Q007134";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var href = function (t, q) { return "readers.html?t=" + t + (q ? "&q=" + q : "") + (fa ? "&lang=fa" : ""); };
  var KF = { "Ariaramnes": "آریارمنه", "Arsames": "آرشام", "Cyrus II": "کوروش دوم", "Darius I": "داریوش یکم", "Xerxes I": "خشایارشا", "Artaxerxes I": "اردشیر یکم",
    "Darius II": "داریوش دوم", "Artaxerxes II": "اردشیر دوم", "Artaxerxes III": "اردشیر سوم", "Artaxerxes II or III": "اردشیر دوم یا سوم" };
  var PF = { "Persepolis": "تخت جمشید", "Susa": "شوش", "Persia": "پارس", "Ecbatana": "هگمتانه", "Bisutun": "بیستون", "Naqsh-I Rustam": "نقش رستم", "Suez": "سوئز",
    "Pasargadae": "پاسارگاد", "Daskyleion": "داسکیلیون", "Elvend": "الوند", "Babylon": "بابل", "Gherla (Romania)": "گرلا (رومانی)", "El-Khargeh": "الخارجه",
    "Bost": "بست", "Faqous": "فاقوس", "Tushpa": "توشپا (وان)", "Uruk": "اوروک", "Unknown": "نامعلوم" };
  var K = function (k) { return fa ? KF[k] || k : k; }, P = function (p) { return fa ? PF[p] || p : p; };
  var NAMES = { RN: 1, PN: 1, GN: 1, DN: 1, EN: 1, SN: 1, MN: 1, WN: 1, LN: 1, ON: 1 };
  var T = fa ? {
    site: "یادگار ایران", title: "خواندن سنگ‌نبشته‌ها", lead: "سنگ‌نبشته‌های پارسی باستان شاهان هخامنشی را واژه به واژه بخوانید، و سنگ‌نبشتهٔ سه‌زبانهٔ شاپور یکم در کعبهٔ زرتشت را به یونانی، پارتی و پارسی میانه، رو در روی هم.",
    op: "پارسی باستان", opS: "سنگ‌نبشته‌های هخامنشی", skz: "شاپور در کعبهٔ زرتشت", skzS: "یونانی · پارتی · پارسی میانه",
    texts: "سنگ‌نبشته‌ها", words: "واژه", lines: "سطر", find: "جست‌وجو در سنگ‌نبشته‌ها…", show: "نمایش", norm: "خوانش", tr: "نویسه‌گردانی", gloss: "معنی",
    hint: "روی هر واژه بزنید تا همهٔ جاهایی که در این سنگ‌نبشته آمده روشن شود. نام‌ها به رنگ زرین‌اند.", occ: function (w, n) { return "«" + w + "» " + num(n) + " بار در این سنگ‌نبشته آمده است."; },
    ario: "این سنگ‌نبشته در ARIo", srcOp: "متن، نویسه‌گردانی و معنی هر واژه از ARIo (Achaemenid Royal Inscriptions online، Oracc، پروانهٔ CC0)، چنان‌که ویراستاران آن خوانده‌اند. معنی‌ها انگلیسی‌اند و ترجمهٔ کامل نیستند.",
    skzLead: "شاپور یکم ساسانی (۲۴۰ تا ۲۷۰ میلادی) گزارش کارهای خود را به سه زبان بر دیوار کعبهٔ زرتشت در نقش رستم نوشت. واژه‌هایی که ویراستاران این داده هم‌تراز کرده‌اند، با بردن نشانگر یا زدن روی آن‌ها در هر سه زبان با هم روشن می‌شوند.",
    gr: "یونانی", pa: "پارتی", mp: "پارسی میانه", paT: "نویسه‌گردانی پارتی", line: "سطر", srcSkz: "متن‌ها و هم‌ترازی واژه‌ها از داده‌های «ŠKZ word-level alignment and named entities» (زنودو 15050878، پروانهٔ CC BY 4.0). شمارهٔ سطرها از متن یونانی است.",
    all: "همه", foot: "بخشی از پروژهٔ اطلس یادگار ایران. سرچشمهٔ هر متن زیر آن آمده است."
  } : {
    site: "The Iranian Heritage", title: "Inscription readers", lead: "Read the Old Persian inscriptions of the Achaemenid kings word by word, and the trilingual inscription of Shapur I at the Kaʿba-ye Zardosht in Greek, Parthian and Middle Persian side by side.",
    op: "Old Persian", opS: "Achaemenid inscriptions", skz: "Shapur at the Kaʿba-ye Zardosht", skzS: "Greek · Parthian · Middle Persian",
    texts: "Inscriptions", words: "words", lines: "lines", find: "Search the inscriptions…", show: "Show", norm: "reading", tr: "transliteration", gloss: "meaning",
    hint: "Click a word to light up every place it occurs in this inscription. Names are in gold.", occ: function (w, n) { return "«" + w + "» occurs " + num(n) + (n === 1 ? " time" : " times") + " in this inscription."; },
    ario: "This inscription in ARIo", srcOp: "Text, transliteration and the meaning of each word from ARIo (Achaemenid Royal Inscriptions online, Oracc, CC0), as its editors read them. The meanings are glosses, not a full translation.",
    skzLead: "Shapur I (r. 240–270 CE) had an account of his deeds carved in three languages on the Kaʿba-ye Zardosht at Naqsh-e Rostam. The words the editors of this dataset aligned light up together in all three languages when you point at or tap them.",
    gr: "Greek", pa: "Parthian", mp: "Middle Persian", paT: "Parthian transliteration", line: "Line", srcSkz: "Texts and word alignments from “ŠKZ word-level alignment and named entities” (Zenodo 15050878, CC BY 4.0). Line numbers follow the Greek text.",
    all: "All", foot: "Part of The Iranian Heritage atlas project. The source of each text is given under it."
  };
  if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
  }
  document.title = T.title + " — " + T.site;
  var hero = document.getElementById("rdHero"), main = document.getElementById("rdMain");
  document.getElementById("rdFoot").textContent = T.foot;
  hero.innerHTML = '<p class="eyebrow"><a href="languages.html' + (fa ? "?lang=fa" : "") + '">' + (fa ? "زبان‌های کهن" : "Ancient languages") + '</a></p><h1 class="el-title">' + T.title + '</h1><p class="el-lead">' + T.lead + '</p>' +
    '<nav class="rd-tabs">' + [["op", T.op, T.opS], ["skz", T.skz, T.skzS]].map(function (t) {
      return '<a href="' + href(t[0]) + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '><b>' + t[1] + '</b><span>' + t[2] + '</span></a>';
    }).join("") + '</nav>';

  if (tab === "op") opReader(); else skzReader();

  // ---------------------------------------------------------------- Old Persian
  function opReader() {
    fetch("data/readers/op-index.json").then(function (r) { return r.json(); }).then(function (I) {
      var texts = I.texts, groups = [], seen = {};
      texts.forEach(function (t) { if (!seen[t.king]) { seen[t.king] = []; groups.push(t.king); } seen[t.king].push(t); });
      if (!texts.some(function (t) { return t.q === Q; })) Q = texts[0].q;
      main.innerHTML = '<div class="rd-grid"><aside class="rd-side"><input class="rd-find" id="rdFind" type="search" placeholder="' + T.find + '"><div id="rdList">' +
        groups.map(function (g) {
          return '<details class="rd-king"' + (seen[g].some(function (t) { return t.q === Q; }) ? " open" : "") + '><summary>' + esc(K(g)) + ' <i>' + num(seen[g].length) + '</i></summary><ul>' +
            seen[g].map(function (t) {
              return '<li><a href="' + href("op", t.q) + '" data-q="' + t.q + '"' + (t.q === Q ? ' aria-current="page"' : '') + '><b dir="ltr">' + esc(t.code) + '</b><span>' + esc(P(t.place)) + ' · ' + num(t.words) + ' ' + T.words + '</span></a></li>';
            }).join("") + '</ul></details>';
        }).join("") + '</div></aside><article class="rd-text" id="rdText"></article></div>';
      var f = document.getElementById("rdFind");
      f.oninput = function () {
        var v = f.value.trim().toLowerCase();
        document.querySelectorAll(".rd-king").forEach(function (d) {
          var any = 0;
          d.querySelectorAll("li").forEach(function (li) { var hit = !v || li.textContent.toLowerCase().indexOf(v) >= 0; li.hidden = !hit; any += hit; });
          d.hidden = !any; if (v) d.open = true;
        });
      };
      document.getElementById("rdList").addEventListener("click", function (e) {
        var a = e.target.closest("a[data-q]"); if (!a) return; e.preventDefault();
        Q = a.dataset.q; history.replaceState(null, "", href("op", Q));
        document.querySelectorAll("#rdList a[aria-current]").forEach(function (x) { x.removeAttribute("aria-current"); }); a.setAttribute("aria-current", "page");
        load(); if (innerWidth < 900) document.getElementById("rdText").scrollIntoView({ behavior: "smooth" });
      });
      load();
    });
    var mode = "norm";
    function load() {
      fetch("data/readers/op-" + Q + ".json").then(function (r) { return r.json(); }).then(draw);
    }
    function draw(d) {
      var el = document.getElementById("rdText");
      var body = d.lines.map(function (l) {
        return '<div class="rd-line"><span class="rd-n" dir="ltr">' + esc(l.n.replace(/^Persian\s*/, "")) + '</span><p>' + l.w.map(function (w) {
          return '<span class="rd-w' + (NAMES[w[3]] ? " is-name" : "") + '" data-k="' + esc(w[1]) + '" title="' + esc(w[0]) + '"><b dir="ltr">' + esc(mode === "norm" ? w[1] : w[0]) + '</b><i dir="ltr">' + esc(w[2]) + '</i></span>';
        }).join("") + '</p></div>';
      }).join("");
      el.innerHTML = '<header class="rd-head"><h2>' + esc(K(d.king)) + ' <span dir="ltr">' + esc(d.code) + '</span></h2><p>' + esc(P(d.place)) + ' · ' + num(d.lines.length) + ' ' + T.lines + ' · ' + num(d.words) + ' ' + T.words +
        ' · <a href="' + d.url + '" target="_blank" rel="noopener">' + T.ario + '</a></p>' +
        '<div class="rd-mode">' + T.show + ': <button type="button" data-m="norm"' + (mode === "norm" ? ' aria-pressed="true"' : '') + '>' + T.norm + '</button><button type="button" data-m="tr"' + (mode === "tr" ? ' aria-pressed="true"' : '') + '>' + T.tr + '</button></div>' +
        '<p class="rd-hint" id="rdHint">' + T.hint + '</p></header><div class="rd-body" dir="ltr">' + body + '</div><p class="rd-src">' + T.srcOp + '</p>';
      el.querySelectorAll(".rd-mode button").forEach(function (b) { b.onclick = function () { mode = b.dataset.m; draw(d); }; });
      el.querySelector(".rd-body").addEventListener("click", function (e) {
        var w = e.target.closest(".rd-w"); if (!w) return;
        var k = w.dataset.k, on = !w.classList.contains("is-on");
        el.querySelectorAll(".rd-w.is-on").forEach(function (x) { x.classList.remove("is-on"); });
        var n = 0; if (on) el.querySelectorAll(".rd-w").forEach(function (x) { if (x.dataset.k === k) { x.classList.add("is-on"); n++; } });
        document.getElementById("rdHint").textContent = on ? T.occ(k, n) : T.hint;
      });
    }
  }

  // ---------------------------------------------------------------- Shapur, ŠKZ
  function skzReader() {
    fetch("data/readers/skz.json").then(function (r) { return r.json(); }).then(function (D) {
      var mark = function (text, terms, col) {
        // wrap each aligned term (first free occurrence) in a span carrying its pair number
        var spans = [];
        terms.forEach(function (t, k) {
          var s = t[col]; if (!s) return;
          var from = 0, i;
          while ((i = text.indexOf(s, from)) >= 0) {
            var clash = spans.some(function (x) { return i < x[1] && i + s.length > x[0]; });
            if (!clash) { spans.push([i, i + s.length, k]); break; }
            from = i + 1;
          }
        });
        spans.sort(function (a, b) { return a[0] - b[0]; });
        var out = "", at = 0;
        spans.forEach(function (x) { out += esc(text.slice(at, x[0])) + '<span class="rd-a" data-a="' + x[2] + '">' + esc(text.slice(x[0], x[1])) + '</span>'; at = x[1]; });
        return out + esc(text.slice(at));
      };
      main.innerHTML = '<p class="rd-skzlead">' + T.skzLead + '</p><div class="rd-skz-h" dir="ltr"><span></span><b>' + T.gr + '</b><b>' + T.pa + '</b><b>' + T.mp + '</b></div>' +
        D.lines.map(function (l) {
          return '<section class="rd-skz" data-l="' + l.n + '" dir="ltr"><span class="rd-n">' + T.line + ' ' + num(l.n) + '</span>' +
            '<p lang="grc">' + mark(l.gr, l.al, 0) + '</p><p><span>' + mark(l.pa, l.al, 1) + '</span>' + (l.paT ? '<small title="' + T.paT + '">' + esc(l.paT) + '</small>' : '') + '</p><p>' + mark(l.mp, l.al, 2) + '</p></section>';
        }).join("") + '<p class="rd-src">' + T.srcSkz + '</p>';
      var lit = function (sec, a) {
        main.querySelectorAll(".rd-a.is-on").forEach(function (x) { x.classList.remove("is-on"); });
        if (sec && a != null) sec.querySelectorAll('.rd-a[data-a="' + a + '"]').forEach(function (x) { x.classList.add("is-on"); });
      };
      main.addEventListener("mouseover", function (e) { var a = e.target.closest(".rd-a"); lit(a && a.closest(".rd-skz"), a && a.dataset.a); });
      main.addEventListener("click", function (e) { var a = e.target.closest(".rd-a"); lit(a && a.closest(".rd-skz"), a && a.dataset.a); });
    });
  }
})();
