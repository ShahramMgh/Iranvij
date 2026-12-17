/* histoviz — home page: "Today", one sample from each part of the site, changing every day.
   Reads data/home-samples.json (tools/home-samples.py) and the home map's entries (js/home-map.js).
   The word of the day (js/home-word.js) and the voice of the day (js/home-voice.js) fill their own cards. */
(function () {
  "use strict";
  var box = document.getElementById("hvToday"); if (!box) return;
  var fa = window.HV_LANG === "fa", day = Math.floor(Date.now() / 864e5);
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n, d) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB", { maximumFractionDigits: d || 0 }); };
  var pick = function (a, salt) { return a && a.length ? a[(day * 7 + salt) % a.length] : null; };
  var go = fa ? " ←" : " →";
  var LANG = { "Indo-European": "هندواروپایی", "Avestan": "اوستایی", "Old Persian": "پارسی باستان", "Avestan / Old Persian": "اوستایی / پارسی باستان",
    "Avestan / Sanskrit": "اوستایی / سنسکریت", "Pahlavi": "پهلوی", "Persian": "پارسی", "Sanskrit": "سنسکریت", "Sogdian": "سغدی", "Iranian": "ایرانی", "Old Iranian": "ایرانی باستان" };
  var KING = { "Ariaramnes": "آریارمنه", "Arsames": "آرشام", "Artaxerxes I": "اردشیر یکم", "Artaxerxes II": "اردشیر دوم", "Darius I": "داریوش یکم", "Xerxes I": "خشایارشا" };
  var PLACE = { "Bisutun": "بیستون", "Ecbatana": "هگمتانه", "Elvend": "الوند", "Naqsh-I Rustam": "نقش رستم", "Persepolis": "تخت جمشید", "Persia": "پارس", "Suez": "سوئز", "Susa": "شوش" };
  var T = fa ? { atlas: "از اطلس", atlasGo: "رفتن به اطلس", lang: "زبان روز", langGo: "برگهٔ این زبان", langAll: "درخت زبان‌ها", etym: "ریشهٔ روز", etymGo: "راه کامل این واژه",
      ins: "از سنگ‌نبشته‌ها", insGo: "خواندن همهٔ سنگ‌نبشته", bel: "باوری از ایران", belGo: "خواندن دربارهٔ این باور", sh: "واژه‌های هم‌ریشه", shGo: "سنجش همهٔ زبان‌ها",
      shTxt: function (n, p) { return n + " و پارسی در <b>" + num(p) + "٪</b> از معناهای پایه واژه‌ای هم‌ریشه دارند."; }, old: "زبان کهن" }
    : { atlas: "From the atlas", atlasGo: "Open in the atlas", lang: "Language of the day", langGo: "This language’s page", langAll: "Language tree", etym: "Word origin of the day", etymGo: "The whole path of this word",
      ins: "From the inscriptions", insGo: "Read the whole inscription", bel: "A belief of Iran", belGo: "Read about this belief", sh: "Shared words", shGo: "Compare all the languages",
      shTxt: function (n, p) { return n + " and Persian use words of the same origin for <b>" + num(p, 1) + "%</b> of basic meanings."; }, old: "ancient language" };
  // each card: its sample, a link to it, and a link to the section it comes from
  var card = function (cls, k, body, href, more, sec) {
    return '<article class="hd-card hd-s ' + cls + '"><p class="hd-s-k">' + k + '</p>' + body + '<p class="hd-s-foot"><a class="hd-s-go" href="' + href + '">' + more + go + '</a>' +
      '<a class="hd-s-sec" href="' + sec[0] + '">' + sec[1] + '</a></p></article>';
  };
  var SEC = fa ? { atlas: ["explore.html", "اطلس"], lang: ["language-tree.html", "درخت زبان‌ها"], etym: ["etymology.html", "ریشهٔ واژه‌ها"], ins: ["readers.html", "همهٔ سنگ‌نبشته‌ها"],
      bel: ["beliefs.html", "باورهای ایران"], sh: ["research.html", "پژوهش‌ها"] }
    : { atlas: ["explore.html", "The atlas"], lang: ["language-tree.html", "Language tree"], etym: ["etymology.html", "Word origins"], ins: ["readers.html", "All inscriptions"],
      bel: ["beliefs.html", "Beliefs of Iran"], sh: ["research.html", "Research"] };
  // an English date in Persian when the entry has no Persian date: c. → حدود, BCE → پ.م., CE → م., Persian digits
  var faDate = function (d) { return String(d || "").replace(/\bc\.\s*/g, "حدود ").replace(/\bBCE\b/g, "پ.م.").replace(/\bCE\b/g, "م.").replace(/(\d),(?=\d{3})/g, "$1٬").replace(/\d/g, function (x) { return "۰۱۲۳۴۵۶۷۸۹"[x]; }); };
  var name = function (o) { return fa ? o.fa || o.en : o.en; };
  fetch("data/home-samples.json").then(function (r) { return r.json(); }).then(function (S) {
    var h = "";
    var img = function (file, credit) { return file && window.hvImg ? '<figure class="hd-s-img"><img src="' + esc(window.hvImg(file, 640)) + '" alt="" loading="lazy"><figcaption>' + esc(credit) + '</figcaption></figure>' : ""; };
    // the atlas: an entry of the day, with its picture
    var e = pick(S.atlas, 1);
    if (e) h += card("hd-s-atlas", T.atlas, img(e.img, e.credit) + '<h3><a href="explore.html#' + esc(e.id) + '">' + esc(fa ? e.tf || e.t : e.t) + '</a></h3>' +
      '<p class="hd-s-sub">' + esc(fa ? e.df || faDate(e.d) : e.d) + '</p><p class="hd-s-x">' + esc(fa ? e.xf || e.x : e.x) + '</p>', "explore.html#" + esc(e.id), T.atlasGo, SEC.atlas);
    // a language and a few of its basic words
    var l = pick(S.langs, 2);
    if (l) h += card("hd-s-lang", T.lang, '<h3><a href="language.html?v=' + l.id + '">' + esc(name(l)) + '</a></h3><dl class="hd-s-words">' +
      l.words.map(function (w) { return '<div><dt>' + esc(fa ? w[2] : w[0]) + '</dt><dd dir="auto">' + esc(w[1]) + '</dd></div>'; }).join("") + '</dl>', "language.html?v=" + l.id, T.langGo, SEC.lang);
    // a word and its path
    var w = pick(S.etym, 3);
    if (w) h += card("hd-s-etym", T.etym, '<h3 lang="fa"><a href="etymology-word.html?w=' + encodeURIComponent(w.id) + '">' + esc(w.head) + '</a> <span dir="ltr">' + esc(w.tr) + '</span></h3><ol class="hd-s-chain">' +
      w.steps.map(function (s) { return '<li><span>' + esc(fa ? LANG[s[0]] || s[0] : s[0]) + '</span><b dir="ltr">' + esc(s[1]) + '</b></li>'; }).join("") + '</ol>', "etymology-word.html?w=" + encodeURIComponent(w.id), T.etymGo, SEC.etym);
    // an Old Persian inscription, its opening words
    var q = pick(S.ins, 4);
    if (q) h += card("hd-s-ins", T.ins, '<h3><a href="readers.html?t=op&amp;q=' + q.q + '">' + esc(fa ? (KING[q.king] || q.king) + "، " + (PLACE[q.place] || q.place) : q.king + ", " + q.place) + '</a></h3>' +
      '<p class="hd-s-op" dir="ltr">' + q.w.map(function (x) { return fa ? '<span>' + esc(x[0]) + '</span>' : '<span>' + esc(x[0]) + '<small>' + esc(x[1]) + '</small></span>'; }).join("") + '</p>', "readers.html?t=op&amp;q=" + q.q, T.insGo, SEC.ins);
    // a belief
    var b = pick(S.beliefs, 5);
    if (b) h += card("hd-s-bel", T.bel, img(b.img, b.credit) + '<h3><a href="belief.html?id=' + b.id + '">' + esc(fa ? b.fa || b.en : b.en) + '</a></h3><p class="hd-s-sub">' + esc(fa ? b.span_fa || b.span : b.span) + '</p>' +
      '<p class="hd-s-x">' + esc(fa ? b.sub_fa || b.sub : b.sub) + '</p>', "belief.html?id=" + b.id, T.belGo, SEC.bel);
    // shared words with Persian
    var s = pick(S.shared, 6);
    if (s) h += card("hd-s-sh", T.sh, '<p class="hd-s-big"><a href="language.html?v=' + s.id + '">' + esc(name(s)) + '</a>' + (s.old ? ' <small>(' + T.old + ')</small>' : '') + '</p><p>' + T.shTxt(esc(name(s)), s.pct) + '</p>' +
      '<span class="hd-s-bar"><i style="width:' + s.pct + '%"></i></span>', "study-shared-words.html", T.shGo, SEC.sh);
    box.insertAdjacentHTML("beforeend", h);
  }).catch(function () {});

  // the fact of the day (the same as on facts.html), first among the cards
  var TF = fa ? { k: "دانستنی روز", go: "بیشتر بخوانید", sec: ["facts.html", "همهٔ دانستنی‌ها"], src: "سرچشمه" } : { k: "Fact of the day", go: "Read more", sec: ["facts.html", "All the facts"], src: "Sources" };
  fetch("data/facts.json").then(function (r) { return r.json(); }).then(function (D) {
    var f = pick(D, 8); if (!f) return;
    var src = (f.refs || []).map(function (r, i) { return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener" title="' + esc(r.label) + '">' + (fa ? "۱۲۳"[i] : i + 1) + '</a>'; }).join(" ");
    box.insertAdjacentHTML("afterbegin", card("hd-s-fact", TF.k, (f.img ? img2(f.img.file, f.img.author + " · " + f.img.licence) : "") + '<h4>' + esc(fa ? f.title_fa : f.title) + '</h4><p>' + esc(fa ? f.text_fa : f.text) + '</p>' +
      '<p class="hd-s-src">' + TF.src + ': ' + src + '</p>', "facts.html#" + encodeURIComponent(f.id), TF.go, TF.sec));
  }).catch(function () {});
  var img2 = function (file, credit) { return file && window.hvImg ? '<figure class="hd-s-img"><img src="' + esc(window.hvImg(file, 640)) + '" alt="" loading="lazy"><figcaption>' + esc(credit) + '</figcaption></figure>' : ""; };

  // the next festival, from today, in this year's Iranian calendar
  var TE = fa ? { k: "جشن پیش رو", go: "برگهٔ این جشن", sec: ["festivals.html", "گاه‌شمار جشن‌ها"], today: "امروز", tom: "فردا", inD: function (n) { return n + " روز دیگر"; } }
    : { k: "Next festival", go: "About this festival", sec: ["festivals.html", "Calendar of festivals"], today: "today", tom: "tomorrow", inD: function (n) { return "in " + n + " days"; } };
  var MON = fa ? ["فروردین", "اردیبهشت", "خرداد", "تیر", "امرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"]
    : ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Amordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];
  fetch("data/festivals.json").then(function (r) { return r.json(); }).then(function (F) {
    var P = new Intl.DateTimeFormat("en-u-ca-persian", { month: "numeric", day: "numeric", timeZone: "UTC" });
    var t = new Date(), d0 = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()), at = {};
    for (var i = 0; i < 370; i++) { var d = new Date(d0 + i * 864e5), o = {}; P.formatToParts(d).forEach(function (x) { o[x.type] = x.value; }); var k = +o.month + "-" + +o.day; if (!(k in at)) at[k] = [i, d]; }
    var best = null, wed = 0;   // Chaharshanbe Suri (day null): the Tuesday evening before the last Wednesday of Esfand; "31 Esfand": the last day of the year
    for (var e = 30; e > 0 && !wed; e--) if (at["12-" + e] && at["12-" + e][1].getUTCDay() === 3) wed = e - 1;
    var esf = at["12-30"] ? 30 : 29;
    F.forEach(function (f) { (f.parts && f.parts.length ? f.parts : [f]).forEach(function (p) {
      var day = p.day == null && p.month === 12 ? wed : p.month === 12 && p.day > esf ? Math.max(1, esf - (p.days || 1) + 1) : p.day;
      var a = at[p.month + "-" + day]; if (a && (!best || a[0] < best.n)) best = { f: f, p: p, day: day, n: a[0], d: a[1] }; }); });
    if (!best) return;
    var f = best.f, p = best.p, nm = p === f ? (fa ? f.fa : f.name) : (fa ? p.fa || p.name : p.name);
    var g = new Intl.DateTimeFormat(fa ? "fa-IR-u-ca-gregory" : "en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(best.d);
    var when = best.n === 0 ? TE.today : best.n === 1 ? TE.tom : TE.inD(num(best.n));
    var html = card("hd-s-fest", TE.k, (f.img ? img2(f.img.file, f.img.author + " · " + f.img.licence) : "") + '<p class="hd-s-big"><a href="festival.html?id=' + f.id + '">' + esc(nm) + '</a></p>' +
      '<p class="hd-s-sub">' + num(best.day) + " " + MON[p.month - 1] + " · " + g + " · " + when + '</p><p class="hd-s-x">' + esc(fa ? f.sub_fa || f.sub : f.sub) + '</p>', "festival.html?id=" + f.id, TE.go, TE.sec);
    var fact = box.querySelector(".hd-s-fact");
    if (fact) fact.insertAdjacentHTML("afterend", html); else box.insertAdjacentHTML("afterbegin", html);
  }).catch(function () {});
})();
