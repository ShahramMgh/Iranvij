/* histoviz — older forms of Persian words from Wiktionary's etymologies (data/etym/wikt-*.json, built by tools/wikt-etym.py).
   etymology-word.html: a "third reading" under Nourai's chart, when Wiktionary has the word.
   etymology.html: look up any Persian word, and how many words are native or borrowed. */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var LF = { "Proto-Indo-European": "هندواروپایی آغازین", "Proto-Indo-Iranian": "هندوایرانی آغازین", "Proto-Iranian": "ایرانی آغازین", "Avestan": "اوستایی",
    "Old Persian": "پارسی باستان", "Middle Persian": "پارسی میانه", "Parthian": "پارتی", "Classical Persian": "پارسی دری کهن", "Sogdian": "سغدی", "Bactrian": "بلخی",
    "Median": "مادی", "Arabic": "عربی", "French": "فرانسوی", "English": "انگلیسی", "Russian": "روسی", "Turkish": "ترکی", "Ottoman Turkish": "ترکی عثمانی",
    "Proto-Turkic": "ترکی آغازین", "Old Turkic": "ترکی باستان", "Middle Mongolian": "مغولی میانه", "Classical Mongolian": "مغولی کلاسیک", "Mongolian": "مغولی",
    "Ancient Greek": "یونانی باستان", "Greek": "یونانی", "Latin": "لاتین", "Sanskrit": "سنسکریت", "Hindi": "هندی", "Urdu": "اردو", "Classical Syriac": "سریانی",
    "Aramaic": "آرامی", "Akkadian": "اکدی", "Hebrew": "عبری", "Biblical Hebrew": "عبری کهن", "Italian": "ایتالیایی", "German": "آلمانی", "Spanish": "اسپانیایی",
    "Portuguese": "پرتغالی", "Dutch": "هلندی", "Chinese": "چینی", "Middle Chinese": "چینی میانه", "Azerbaijani": "آذربایجانی", "Chagatai": "جغتایی",
    "Old Armenian": "ارمنی کهن", "Armenian": "ارمنی", "Georgian": "گرجی", "Proto-Semitic": "سامی آغازین", "Kurdish": "کردی", "Pashto": "پشتو",
    "Proto-Indo-Aryan": "هندوآریایی آغازین", "Uzbek": "ازبکی", "Turkmen": "ترکمنی", "Polish": "لهستانی", "Japanese": "ژاپنی", "Old French": "فرانسوی کهن",
    "Proto-Italic": "ایتالیک آغازین", "Proto-Hellenic": "یونانی آغازین", "Proto-Germanic": "ژرمنی آغازین", "Middle English": "انگلیسی میانه", "Old English": "انگلیسی کهن" };
  var PAGE = { "Avestan": "avestan.html", "Old Persian": "old-persian.html", "Middle Persian": "middle-persian.html", "Parthian": "parthian.html", "Sogdian": "sogdian.html", "Bactrian": "bactrian.html" };
  var L = function (s) { return fa ? (LF[s] || s) : s; };
  var T = fa ? {
    h: "خوانش سوم: ویکی‌واژه", p: "شکل‌های کهن‌تر همین واژه، از قدیم به امروز، چنان‌که ویکی‌واژهٔ انگلیسی آورده است:", bor: "وام", der: "برگرفته",
    src: "از ویکی‌واژه (en.wiktionary.org، پروانهٔ CC BY-SA 4.0)؛ تنها رشتهٔ شکل‌ها آورده شده است، توضیح کامل در", entry: "مدخل ویکی‌واژه",
    look: "هر واژهٔ پارسی: شکل‌های کهن‌ترش", lookP: function (n) { return "برای " + num(n) + " واژهٔ پارسی، ویکی‌واژه زنجیرهٔ شکل‌های کهن‌تر را آورده است، از هندواروپایی آغازین تا پارسی میانه، یا زبانی که واژه از آن وام گرفته شده است. واژه‌ای بنویسید:"; },
    ph: "مانند: برادر، آتش، کتاب", none: "ویکی‌واژه برای این واژه ریشه‌ای نیاورده است.", native: "ایرانی", from: "وام از",
    mix: "این واژه‌ها از کجا آمده‌اند", mixP: "تنها واژه‌هایی شمرده شده‌اند که ویکی‌واژه ریشه‌شان را آورده است؛ این شمار نشان‌دهندهٔ کل واژگان پارسی نیست.", now: "پارسی امروز"
  } : {
    h: "A third reading: Wiktionary", p: "The older forms of the same word, from the oldest to today, as English Wiktionary gives them:", bor: "borrowed", der: "derived",
    src: "From Wiktionary (en.wiktionary.org, CC BY-SA 4.0); only the chain of forms is shown, the full explanation is in the", entry: "Wiktionary entry",
    look: "Any Persian word: its older forms", lookP: function (n) { return "For " + num(n) + " Persian words Wiktionary gives the chain of older forms, from Proto-Indo-European to Middle Persian, or the language the word was borrowed from. Type a word:"; },
    ph: "e.g. برادر، آتش، کتاب", none: "Wiktionary gives no origin for this word.", native: "Iranian", from: "borrowed from",
    mix: "Where these words come from", mixP: "Only the words whose origin Wiktionary gives are counted; this is not a measure of the Persian vocabulary as a whole.", now: "Persian today"
  };
  var cache = {};
  function get(w) {
    var k = w.charCodeAt(0);
    if (!cache[k]) cache[k] = fetch("data/etym/wikt-" + k + ".json").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return cache[k].then(function (b) { return b[w] || b[w.replace(/ی/g, "ي").replace(/ک/g, "ك")] || null; });
  }
  function chain(w, e) {
    return '<ol class="ew-chain">' + e.c.map(function (c) {
      var lang = PAGE[c[0]] ? '<a href="' + PAGE[c[0]] + (fa ? "?lang=fa" : "") + '">' + esc(L(c[0])) + '</a>' : esc(L(c[0]));
      var iran = /Iranian|Avestan|Persian|Parthian|Sogdian|Bactrian|Median|Indo-European|Indo-Iranian/.test(c[0]);
      return '<li class="' + (iran ? "is-ir" : "is-loan") + '"><span class="ew-l">' + lang + (c[3] ? ' <i>' + (c[3] === "bor" ? T.bor : T.der) + '</i>' : '') + '</span>' +
        (c[1] ? '<b dir="auto">' + esc(c[1]) + '</b>' : '') + (c[2] ? '<em dir="ltr">' + esc(c[2]) + '</em>' : '') + '</li>';
    }).join("") + '<li class="is-now"><span class="ew-l">' + T.now + '</span><b lang="fa" dir="rtl">' + esc(w) + '</b></li></ol>' +
      '<p class="ew-src">' + T.src + ' <a href="https://en.wiktionary.org/wiki/' + encodeURIComponent(w) + '#Persian" target="_blank" rel="noopener">' + T.entry + '</a>.</p>';
  }

  // ---------------------------------------------------------------- word page
  if (/etymology-word\.html/.test(location.pathname)) {
    var tries = 0;
    (function wait() {
      var h = document.querySelector("h1.et-head span[lang=fa]");
      if (!h) { if (tries++ < 80) setTimeout(wait, 100); return; }
      var w = h.textContent.trim();
      get(w).then(function (e) {
        if (!e) return;
        var s = document.createElement("section"); s.className = "et-sec ew-sec";
        s.innerHTML = '<h2 class="et-h2">' + T.h + '</h2><p>' + T.p + '</p>' + chain(w, e);
        var after = document.querySelector(".et-sk") || document.querySelector("#etMain .et-sec");
        if (after) after.parentNode.insertBefore(s, after.nextSibling); else document.getElementById("etMain").appendChild(s);
      });
    })();
    return;
  }

  // ---------------------------------------------------------------- index page: look up any word
  if (new URLSearchParams(location.search).get("root")) return;
  fetch("data/etym/wikt-index.json").then(function (r) { return r.json(); }).then(function (I) {
    var tries = 0;
    (function wait() {
      var main = document.getElementById("etMain"), first = main && main.querySelector(".et-sec:not([hidden])");
      if (!first) { if (tries++ < 80) setTimeout(wait, 100); return; }
      var tot = I.origin.reduce(function (s, o) { return s + o[1]; }, 0);
      var bars = I.origin.slice(0, 8).map(function (o) {
        var nat = o[0] === "native";
        return '<li class="' + (nat ? "is-ir" : "") + '"><span>' + (nat ? T.native : T.from + " " + esc(L(o[0]))) + '</span><i style="width:' + (100 * o[1] / I.origin[0][1]).toFixed(1) + '%"></i><b>' + num(o[1]) + '</b></li>';
      }).join("");
      var s = document.createElement("section"); s.className = "et-sec ew-sec";
      s.innerHTML = '<h2 class="et-h2">' + T.look + '</h2><p>' + T.lookP(I.words) + '</p>' +
        '<form class="ew-form" onsubmit="return false"><input id="ewQ" type="search" lang="fa" dir="rtl" placeholder="' + T.ph + '" autocomplete="off"></form><div id="ewOut"></div>' +
        '<h3 class="et-rh">' + T.mix + '</h3><ul class="ew-bars">' + bars + '</ul>';
      first.parentNode.insertBefore(s, first);
      var q = document.getElementById("ewQ"), out = document.getElementById("ewOut"), t;
      q.oninput = function () {
        clearTimeout(t); var w = q.value.trim().replace(/ي/g, "ی").replace(/ك/g, "ک");
        if (!w) { out.innerHTML = ""; return; }
        t = setTimeout(function () { get(w).then(function (e) { out.innerHTML = e ? chain(w, e) : '<p class="ew-none">' + T.none + '</p>'; }); }, 250);
      };
    })();
  }).catch(function () {});
})();
