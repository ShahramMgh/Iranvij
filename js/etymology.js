/* ============================================================
   IranVij — Word origins (etymology.html, etymology-word.html?w=<id>).
   Data: research/pre-iranian-layers/data/etymology/{index,words}.json, built by
   research/pre-iranian-layers/scripts/build_etymology.py from Ali Nourai's derivation
   charts («مسیر اشتقاق لغات فارسی»), in brief form, each chart cited to its page.
   etymology.html: search, the stages, the roots, every word by letter; ?root=<root> lists
   the words of one root. etymology-word.html?w=<id>: the chart of one word, redrawn from
   the book's layout, with the words of the same root and the sources.
   ============================================================ */
(function () {
  "use strict";
  var BASE = "research/pre-iranian-layers/data/etymology/";
  var fa = window.HV_LANG === "fa";
  var qs = new URLSearchParams(location.search), lang = qs.get("lang");
  // the glottal stop ʔ is shown as ʼ (the data keeps ʔ)
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }).replace(/ʔ/g, "ʼ"); };
  var num = function (n) { return fa ? Number(n).toLocaleString("fa-IR") : Number(n).toLocaleString("en-GB"); };
  var withLang = function (u) { return lang ? u + (u.indexOf("?") < 0 ? "?" : "&") + "lang=" + lang : u; };
  var wordHref = function (id) { return withLang("etymology-word.html?w=" + encodeURIComponent(id)); };
  var rootHref = function (r) { return withLang("etymology.html?root=" + encodeURIComponent(r)); };

  var T = fa ? {
    site: "یادگار ایران", title: "ریشهٔ واژه‌ها", sub: "واژه‌های فارسی از کجا آمده‌اند، گام به گام",
    lead: "برای هر واژه، راهی که از ریشهٔ هندواروپایی، از راه زبان‌های ایرانی باستان و میانه، به فارسی امروز رسیده است، با خویشاوندانش در زبان‌های دیگر. هر نمودار برگرفته از کتاب «مسیر اشتقاق لغات فارسی» نوشتهٔ علی نورائی است و هر گام سرچشمه‌ای را که او آورده نشان می‌دهد.",
    words: "واژه", roots: "ریشهٔ هندواروپایی", langs: "زبان", withSk: "با خوانش دوم (شکیبی)", search: "واژه‌ای را بجویید، به فارسی یا به حروف لاتین…",
    stagesH: "گام‌های راه یک واژه", stagesP: "رنگ هر جعبه نشان می‌دهد که آن گام در کدام دوره است:",
    g: ["ریشهٔ بازسازی‌شده", "ایرانی باستان و هندی", "ایرانی میانه", "فارسی", "زبان‌های دیگر"],
    gP: ["ریشه‌ای که زبان‌شناسان از سنجش زبان‌های هندواروپایی بازسازی کرده‌اند؛ در هیچ نوشته‌ای نیامده است.", "اوستایی، پارسی باستان، سانسکریت.", "پهلوی، پارتی، سغدی، ختنی.", "فارسی نو.", "عربی، یونانی، لاتین و دیگر زبان‌هایی که واژه از آن‌ها گذشته یا خویشاوندش در آن‌هاست."],
    rootsH: "ریشه‌هایی که بیشترین واژه را ساخته‌اند", rootsP: "هر ریشهٔ هندواروپایی و واژه‌های فارسی که در این کتاب از آن آمده‌اند.",
    browseH: "همهٔ واژه‌ها", browseP: "بر پایهٔ حرف نخست.", all: "همه",
    found: function (n) { return num(n) + " واژه"; }, none: "واژه‌ای پیدا نشد.", more: "بیشتر",
    rootH: "ریشهٔ", rootP: function (n) { return num(n) + " واژهٔ فارسی در این کتاب از این ریشه آمده است."; }, backAll: "همهٔ واژه‌ها",
    aboutH: "دربارهٔ این بخش", aboutP: [
      "نمودارها از کتاب «مسیر اشتقاق لغات فارسی» نوشتهٔ علی نورائی برگرفته و به شیوهٔ این اطلس دوباره کشیده شده‌اند، به کوتاهی: واژه، معنایش، گام‌ها با شکل‌ها و معناهایشان، و نشانهٔ سرچشمه‌ای که نویسنده برای هر گام آورده است. یادداشت‌ها و شعرهای کتاب آورده نشده‌اند؛ برای آن‌ها به خود کتاب بنگرید.",
      "برای بسیاری از واژه‌ها، خوانش دومی هم آمده است، از «شناسنامهٔ واژگان پارسی» نوشتهٔ جامی گیلانی شکیبی (جلد ۱، A تا I)، باز به کوتاهی و با سرچشمه‌هایش، تا جایی که دو کتاب یکی‌اند یا از هم جدا می‌شوند دیده شود. این دو خوانش به یاری نوشتار لاتین واژه‌ها به هم پیوند داده شده‌اند، نه به دست؛ اگر پیوندی نادرست دیدید، در گفت‌وگوی همان برگ بنویسید.",
      "ریشه‌شناسی دانشی است که بسیاری از پاسخ‌هایش هنوز جای گفت‌وگوست. این نمودارها خوانش یک نویسنده از سرچشمه‌هایی است که نام برده، نه سخن پایانی. ریشه‌های هندواروپایی بازسازی‌اند و در هیچ نوشته‌ای دیده نشده‌اند."],
    srcH: "سرچشمه‌هایی که در نمودارها نام برده شده‌اند",
    cog: "هم‌ریشه با", meaning: "معنا", sameRoot: "واژه‌های دیگر از همین ریشه", fromRoot: "از ریشهٔ",
    cite: function (p) { return "نمودار برگرفته از علی نورائی، «مسیر اشتقاق لغات فارسی»" + (p ? "، ص " + num(p) : "") + ". نشانه‌های زیر هر جعبه سرچشمه‌هایی است که او آورده است."; },
    caution: "این خوانش یک نویسنده است؛ برخی ریشه‌ها هنوز جای گفت‌وگوست.",
    prev: "پیشین", next: "پسین", missing: "این واژه پیدا نشد.", seeAlso: "نیز بنگرید", loading: "در حال بارگذاری…",
    chartLabel: "نمودار راه این واژه", path: "راه واژه",
    noFa: "واژهٔ فارسی از این راه شناخته نیست",
    skH: "خوانش دوم: شکیبی", skP: function (p) { return "همین واژه در «شناسنامهٔ واژگان پارسی» (A Concise Etymologic Dictionary of the Persian Language، جلد ۱) نوشتهٔ جامی گیلانی شکیبی، ص " + num(p) + "، به کوتاهی: شکل‌ها، زبان‌ها و سرچشمه‌هایی که او آورده است. یادداشت‌های خود نویسنده آورده نشده‌اند. نوشتار لاتین او به حروف این اطلس برگردانده شده است (w او = š)."; },
    same: "همان شکلی که نورائی آورده", diff: "شکلی دیگر از آنچه نورائی آورده", dialects: "گویش‌ها", skSrc: "سرچشمه‌هایی که شکیبی نام برده",
    agree: function (a, n) { return "در " + num(a) + " زبان از " + num(n) + " زبانی که هر دو کتاب شکلی آورده‌اند، شکل‌ها یکی‌اند."; },
    dlH: "این معنا در گویش‌ها", dlP: function (n) { return "آنچه " + num(n) + " گویش برای همین معنا می‌گویند، از واژه‌نامهٔ گویش‌های این اطلس. بیشترشان همین واژه‌اند، برخی واژه‌ای دیگر:"; }, dlAll: "همهٔ گویش‌ها در واژه‌نامه",
    report: "خطایی در خوانش این نمودار دیدید؟ در گفت‌وگوی پایین همین برگ بنویسید.", reportBtn: "گزارش خطا",
    todayH: "واژهٔ امروز", engShow: function (n) { return "دیدن هر " + num(n) + " واژهٔ انگلیسی (جست‌وجوی بالا هم واژه‌های انگلیسی را می‌یابد)"; }, engH: "خویشاوندان انگلیسی", engP: "واژه‌های انگلیسی که نویسنده هم‌ریشهٔ یک واژهٔ فارسی دانسته است. برای هر یک، واژهٔ فارسی را ببینید.",
    outH: "واژه‌هایی که از فارسی سفر کردند", outP: "نمودارهایی که راه واژه را پس از فارسی، در زبانی دیگر دنبال می‌کنند.",
    outGive: "فارسی به زبان‌های دیگر داد", outBack: "رفتند و بازگشتند", outBackP: "واژه‌ای فارسی به زبانی دیگر، بیشتر عربی، رفت و در شکلی تازه به فارسی بازگشت.",
    byLang: "واژه‌هایی که از این زبان گذشته‌اند:", anyLang: "همهٔ زبان‌ها",
    noieH: "واژه‌هایی که این کتاب ریشهٔ هندواروپایی برایشان نمی‌آورد", noieP: "بیشترشان وام‌واژه‌اند از اکدی، آرامی، سانسکریت و زبان‌های دیگر. آن‌هایی که نمودارشان از یک زبان ایرانی آغاز می‌شود و پیش‌تر نمی‌رود، برای پژوهش لایه‌های پیش از ایرانی جالب‌اند؛ این تنها یک نشانه است، نه دلیل.", noieIr: "آغاز از زبانی ایرانی", noieOther: "آغاز از زبانی دیگر", preLink: "پژوهش لایه‌های پیش از ایرانی",
    treeH: "درخت این ریشه", treeP: "از ریشه، از راه نخستین گام ایرانی یا هندی، به واژه‌های فارسی.", subNote: "جعبه‌های خط‌چین راه‌های خویشاوندی‌اند که نویسنده واژهٔ فارسی‌ای برایشان نیافته است (؟)."
  } : {
    site: "The Iranian Heritage", title: "Word origins", sub: "Where Persian words come from, step by step",
    lead: "For each word, the way it came from an Indo-European root, through the Old and Middle Iranian languages, to the Persian of today, with its relatives in other languages. Every chart is taken from Ali Nourai’s An Etymological Dictionary of the Persian Language (مسیر اشتقاق لغات فارسی), and every step shows the source he cites.",
    words: "words", roots: "Indo-European roots", langs: "languages", withSk: "with a second reading (Shakibi)", search: "Look up a word, in Persian or in Latin letters…",
    stagesH: "The steps of a word’s way", stagesP: "The colour of each box shows the period of that step:",
    g: ["Reconstructed root", "Old Iranian and Indic", "Middle Iranian", "Persian", "Other languages"],
    gP: ["A root that linguists rebuild by comparing the Indo-European languages; it is not found in any text.", "Avestan, Old Persian, Sanskrit.", "Pahlavi, Parthian, Sogdian, Khotanese.", "New Persian.", "Arabic, Greek, Latin and the other languages a word passed through, or where its relatives are."],
    rootsH: "The roots behind the most words", rootsP: "Each Indo-European root, and the Persian words this book derives from it.",
    browseH: "Every word", browseP: "By first letter.", all: "All",
    found: function (n) { return num(n) + (n === 1 ? " word" : " words"); }, none: "No word found.", more: "More",
    rootH: "The root", rootP: function (n) { return num(n) + (n === 1 ? " Persian word comes" : " Persian words come") + " from this root in this book."; }, backAll: "All the words",
    aboutH: "About this section", aboutP: [
      "The charts are taken from Ali Nourai’s An Etymological Dictionary of the Persian Language (مسیر اشتقاق لغات فارسی) and redrawn in the style of this atlas, in brief: the word, its meaning, the steps with their forms and meanings, and the code of the source the author gives for each step. The book’s notes and verses are left out; see the book itself for them.",
      "Many words also have a second reading, from Jami Gilani Shakibi’s A Concise Etymologic Dictionary of the Persian Language (vol. 1, A–I), again in brief and with its sources, so you can see where the two books agree and where they part. The two readings are paired by the Latin spelling of the words, not by hand; if a pairing looks wrong, say so in the discussion on that page.",
      "Etymology is a field where many answers are still debated. These charts are one author’s reading of the sources he names, not the last word. Indo-European roots are reconstructions, not found in any text."],
    srcH: "Sources named in the charts",
    cog: "Cognate with", meaning: "Meaning", sameRoot: "Other words from the same root", fromRoot: "From the root",
    cite: function (p) { return "Chart after Ali Nourai, An Etymological Dictionary of the Persian Language (مسیر اشتقاق لغات فارسی)" + (p ? ", p. " + p : "") + ". The codes under each box are the sources he cites."; },
    caution: "This is one author’s reading; some roots are still debated.",
    prev: "Previous", next: "Next", missing: "This word was not found.", seeAlso: "See also", loading: "Loading…",
    chartLabel: "Chart of the way of this word", path: "The way of the word",
    noFa: "No Persian word is known from this path",
    skH: "A second reading: Shakibi", skP: function (p) { return "The same word in Jami Gilani Shakibi’s A Concise Etymologic Dictionary of the Persian Language (شناسنامهٔ واژگان پارسی), vol. 1, p. " + p + ", in brief: the forms, languages and sources he gives. His own comments are left out. His Latin spelling is shown in this atlas’s letters (his w = š)."; },
    same: "The same form as in Nourai", diff: "A different form from Nourai’s", dialects: "Dialects", skSrc: "Sources Shakibi names",
    agree: function (a, n) { return "In " + num(a) + " of the " + num(n) + (n === 1 ? " language" : " languages") + " where both books give a form, the forms agree."; },
    dlH: "This meaning in the dialects", dlP: function (n) { return "What " + num(n) + (n === 1 ? " dialect says" : " dialects say") + " for the same meaning, from this atlas’s dialect glossary. Most are this word, some another:"; }, dlAll: "All dialects in the glossary",
    report: "Seen a mistake in the reading of this chart? Write it in the discussion at the bottom of this page.", reportBtn: "Report a mistake",
    todayH: "Word of the day", engShow: function (n) { return "Show all " + num(n) + " English words (the search above finds English words too)"; }, engH: "English relatives", engP: "English words the author gives as cognate with a Persian word. Each leads to the Persian word.",
    outH: "Words that travelled from Persian", outP: "Charts that follow a word on, after Persian, into another language.",
    outGive: "Given to other languages", outBack: "Gone and come back", outBackP: "A Persian word went into another language, most often Arabic, and came back into Persian in a new form.",
    byLang: "Words that passed through:", anyLang: "Any language",
    noieH: "Words this book gives no Indo-European root", noieP: "Most are loanwords, from Akkadian, Aramaic, Sanskrit and other languages. Those whose chart starts in an Iranian language and goes no further back are of interest to the research on pre-Iranian layers; that is only a hint, not proof.", noieIr: "Starting in an Iranian language", noieOther: "Starting in another language", preLink: "Pre-Iranian layers research",
    treeH: "The tree of this root", treeP: "From the root, through the first Iranian or Indic step, to the Persian words.", subNote: "Dashed boxes are related paths for which the author found no Persian word (?)."
  };
  var LANG_FA = { "Indo-European": "هندواروپایی", "Avestan": "اوستایی", "Old Persian": "پارسی باستان", "Avestan / Old Persian": "اوستایی / پارسی باستان",
    "Avestan / Old Iranian": "اوستایی / ایرانی باستان", "Avestan / Sanskrit": "اوستایی / سانسکریت", "Old Iranian": "ایرانی باستان", "Iranian": "ایرانی",
    "Pahlavi": "پهلوی", "Parthian": "پارتی", "Sogdian": "سغدی", "Indo-Scythian": "سکایی (ختنی)", "Persian": "فارسی", "Sanskrit": "سانسکریت", "Pali": "پالی",
    "Arabic": "عربی", "Greek": "یونانی", "Latin": "لاتین", "M. Latin": "لاتین میانه", "French": "فرانسوی", "Akkadian": "اکدی", "Aramaic": "آرامی",
    "Akkadian / Aramaic": "اکدی / آرامی", "English": "انگلیسی", "Turkish": "ترکی", "Italian": "ایتالیایی", "Hebrew": "عبری", "Egyptian": "مصری",
    "Syriac": "سریانی", "Russian": "روسی", "Chinese": "چینی", "Spanish": "اسپانیایی", "Sumerian": "سومری", "Hindustani": "هندوستانی",
    "Semitic": "سامی", "Baluchi": "بلوچی", "Kurdish": "کردی", "Armenian": "ارمنی", "Khotanese": "ختنی", "German": "آلمانی", "Ossetic": "آسی", "Pashto": "پشتو", "Hindi": "هندی", "Prakrit": "پراکریت", "Portuguese": "پرتغالی", "Mongolian": "مغولی", "Ethiopian": "حبشی", "Medit": "مدیترانه‌ای" };
  var L = function (s) { return fa ? (LANG_FA[s] || s) : s; };
  var PAGE = { "Avestan": "avestan.html", "Old Persian": "old-persian.html", "Avestan / Old Persian": "old-persian.html", "Pahlavi": "middle-persian.html",
    "Parthian": "parthian.html", "Sogdian": "sogdian.html", "Indo-Scythian": "saka.html", "Elamite": "elamite.html" };
  var langLink = function (s, cls) { return PAGE[s] ? '<a class="' + cls + '" href="' + withLang(PAGE[s]) + '">' + esc(L(s)) + '</a>' : '<span class="' + cls + '">' + esc(L(s)) + '</span>'; };
  var IRAN = { "Avestan": 1, "Old Persian": 1, "Avestan / Old Persian": 1, "Avestan / Old Iranian": 1, "Old Iranian": 1, "Iranian": 1, "Pahlavi": 1, "Parthian": 1, "Sogdian": 1, "Indo-Scythian": 1, "Persian": 1 };

  /* search: Arabic and Persian letter forms, vowel marks, Latin accents folded */
  function fold(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ًͯ-ٰٟ]/g, "")
      .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/[‌‍]/g, "")
      .replace(/[۰-۹]/g, "").toLowerCase().trim();
  }
  var ALPHA = "ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی".split(" ");
  var first = function (w) { var c = fold(w.head).charAt(0); return c; };
  var sortFa = function (a, b) { return fold(a.head).localeCompare(fold(b.head), "fa") || a.head.localeCompare(b.head, "fa"); };

  /* the way of a word: from its last Persian box back to its first step, by the first arrow in */
  function path(w) {
    var by = {}; w.boxes.forEach(function (b) { by[b.id] = b; });
    var ins = {}; w.edges.forEach(function (e) { (ins[e[1]] = ins[e[1]] || []).push(e[0]); });
    var end = w.boxes.filter(function (b) { return b.lang === "Persian"; }).pop() || w.boxes[w.boxes.length - 1];
    var out = [], cur = end, seen = {};
    while (cur && !seen[cur.id]) { seen[cur.id] = 1; out.unshift(cur); var p = ins[cur.id]; cur = p ? by[p[0]] : null; }
    return out.filter(function (b, i) { return !i || b.lang !== out[i - 1].lang; });
  }
  function mini(w) {
    return '<span class="et-way" aria-label="' + esc(T.path) + '">' + path(w).map(function (b) {
      return langLink(b.lang, "et-chip g" + b.group);
    }).join('<span class="et-to" aria-hidden="true">' + (fa ? "←" : "→") + '</span>') + '</span>';
  }

  function load(both) {
    var w = fetch(BASE + "words.json").then(function (r) { return r.json(); });
    var i = both ? fetch(BASE + "index.json").then(function (r) { return r.json(); }) : Promise.resolve(null);
    return Promise.all([w, i]);
  }

  /* ---------------- the chart of one word ---------------- */
  function cluster(vals, gap) {
    var u = vals.slice().sort(function (a, b) { return a - b; }), out = [], cur = null;
    u.forEach(function (v) { if (cur === null || v - cur > gap) out.push(v); cur = v; });
    return function (v) { var k = 0; out.forEach(function (o, i) { if (v >= o - 0.01) k = i; }); return k; };
  }
  function srcLinks(s, SRC) {
    return esc(s).replace(/\b([A-Z]{3})\b/g, function (m, c) {
      return SRC && SRC[c] ? '<a href="#src-' + c + '" title="' + esc(SRC[c]) + '">' + c + '</a>' : c;
    });
  }
  function box(b, SRC) {
    var parts = (b.fa || "").split(/\s*\|\s*/).filter(Boolean), h = "";
    var q = !parts.length && b.forms.length <= 1 && (!b.forms.length || /^\?+$/.test(b.forms[0].t));
    if (q && b.lang === "Persian") {
      h = '<p class="et-q" title="' + esc(T.noFa) + '">?<span>' + esc(T.noFa) + '</span></p>';
    } else if (b.lang === "Persian" && b.forms.length) {
      h = b.forms.map(function (f, k) {
        return '<p class="et-f">' + (parts[k] ? '<b class="et-faw" lang="fa" dir="rtl">' + esc(parts[k]) + '</b> ' : '') +
          '<i lang="und-Latn" dir="ltr">' + esc(f.t) + '</i>' + (f.g ? ' <span class="et-g" lang="en" dir="ltr">' + esc(f.g) + '</span>' : '') + '</p>';
      }).join("") + parts.slice(b.forms.length).map(function (p) { return '<p class="et-f"><b class="et-faw" lang="fa" dir="rtl">' + esc(p) + '</b></p>'; }).join("");
    } else {
      h = b.forms.map(function (f) {
        return '<p class="et-f"><i lang="und-Latn" dir="ltr">' + esc(f.t) + '</i>' + (f.g ? ' <span class="et-g" lang="en" dir="ltr">' + esc(f.g) + '</span>' : '') + '</p>';
      }).join("") + (parts.length ? '<p class="et-fa" lang="fa" dir="rtl">' + parts.map(esc).join("، ") + '</p>' : '');
    }
    return '<div class="et-box g' + b.group + (b.sub ? ' et-sub' : '') + '" data-id="' + b.id + '">' + langLink(b.lang, "et-lang") + h +
      (b.src ? '<p class="et-src" dir="ltr">' + srcLinks(b.src, SRC) + '</p>' : '') + '</div>';
  }
  function chart(w, SRC) {
    var row = cluster(w.boxes.map(function (b) { return b.y + (b.sub ? 2000 : 0); }), 6);
    /* columns: a box's step along its chain (the longest way back to a first box), so chains line up */
    var rank = {}, ins = {};
    w.edges.forEach(function (e) { (ins[e[1]] = ins[e[1]] || []).push(e[0]); });
    var depth = function (id, s) { if (rank[id] != null) return rank[id]; if (s > 20) return 0; var p = ins[id] || []; var d = p.length ? 1 + Math.max.apply(null, p.map(function (x) { return depth(x, s + 1); })) : 0; return (rank[id] = d); };
    /* a box with no arrow in sits just before the box it leads to, not at the start of the chart */
    var outs = {}; w.edges.forEach(function (e) { (outs[e[0]] = outs[e[0]] || []).push(e[1]); });
    var colOf = {};
    w.boxes.forEach(function (b) { colOf[b.id] = depth(b.id, 0); });
    for (var it = 0; it < 4; it++) w.boxes.forEach(function (b) {
      if (!(ins[b.id] || []).length && outs[b.id]) colOf[b.id] = Math.max(colOf[b.id], Math.min.apply(null, outs[b.id].map(function (t) { return colOf[t]; })) - 1);
    });
    var col = function (x, b) { return colOf[b.id]; };
    var nc = 0; w.boxes.forEach(function (b) { nc = Math.max(nc, colOf[b.id] + 1); });
    var order = w.boxes.slice().sort(function (a, b) { return (a.sub || 0) - (b.sub || 0) || colOf[a.id] - colOf[b.id] || a.y - b.y; });
    var pos = {}; order.forEach(function (b, k) { pos[b.id] = k; });
    return '<div class="et-chart" role="img" aria-label="' + esc(T.chartLabel) + '" style="--nc:' + nc + '">' +
      '<svg class="et-arrows" aria-hidden="true"><defs><marker id="et-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs></svg>' +
      w.boxes.map(function (b) {
        return box(b, SRC).replace('class="et-box', 'style="grid-column:' + (col(b.x, b) + 1) + ';grid-row:' + (row(b.y + (b.sub ? 2000 : 0)) + 1) + ';--k:' + pos[b.id] + '" class="et-box');
      }).join("") + '</div>';
  }
  function arrows(el, w) {
    var svg = el.querySelector(".et-arrows"); if (!svg) return;
    var C = el.getBoundingClientRect();
    svg.setAttribute("width", C.width); svg.setAttribute("height", C.height);
    svg.querySelectorAll("path.et-a").forEach(function (p) { p.remove(); });
    var R = function (id) { var b = el.querySelector('.et-box[data-id="' + id + '"]'); if (!b) return null; var r = b.getBoundingClientRect(); return { l: r.left - C.left, r: r.right - C.left, t: r.top - C.top, b: r.bottom - C.top, h: r.height, w: r.width }; };
    var rtl = getComputedStyle(el).direction === "rtl";
    w.edges.forEach(function (e) {
      var a = R(e[0]), b = R(e[1]); if (!a || !b) return;
      var d, y1, y2;
      var horiz = rtl ? b.r <= a.l + 2 : b.l >= a.r - 2;
      if (horiz) {
        y1 = a.t + Math.min(a.h / 2, 16); y2 = b.t + Math.min(b.h / 2, 16);
        var x1 = rtl ? a.l : a.r, x2 = rtl ? b.r + 2 : b.l - 2, mid = rtl ? x2 + 8 : x2 - 8;
        d = Math.abs(y1 - y2) < 2 ? "M" + x1 + "," + y1 + " H" + x2 : "M" + x1 + "," + y1 + " H" + mid + " V" + y2 + " H" + x2;
      } else {
        var xa = a.l + Math.min(a.w / 2, 26), xb = b.l + Math.min(b.w / 2, 26);
        if (rtl) { xa = a.r - Math.min(a.w / 2, 26); xb = b.r - Math.min(b.w / 2, 26); }
        var top = b.t > a.t;
        d = "M" + xa + "," + (top ? a.b : a.t) + " V" + ((top ? b.t : b.b) + (top ? -9 : 9)) + " H" + xb + " V" + (top ? b.t - 2 : b.b + 2);
      }
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d); p.setAttribute("class", "et-a"); p.setAttribute("marker-end", "url(#et-head)");
      svg.appendChild(p);
    });
  }

  /* Shakibi's reading of the same word, in brief */
  function skPanel(w, I) {
    var S = (I && I.sk_sources) || {}, sk = w.sk, cmp = sk.forms.filter(function (f) { return f.same != null; });
    var agree = cmp.filter(function (f) { return f.same; }).length;
    var grp = { "Indo-European": 0, "Avestan": 1, "Old Persian": 1, "Sanskrit": 1, "Pahlavi": 2, "Parthian": 2, "Sogdian": 2, "Khotanese": 2, "Persian": 3, "Dialects": 3, "Kurdish": 3, "Baluchi": 3 };
    return '<section class="et-sec et-sk"><h2 class="et-h2">' + T.skH + '</h2><p class="et-tp">' + esc(T.skP(sk.page)) + '</p>' +
      (sk.gloss ? '<p class="et-mean2"><span>' + T.meaning + ':</span> <b dir="ltr">' + esc(sk.gloss) + '</b></p>' : '') +
      (cmp.length ? '<p class="et-agree">' + T.agree(agree, cmp.length) + '</p>' : '') +
      '<ul class="et-skl">' + (function () {
        var out = [], dl = null;
        sk.forms.forEach(function (f) {
          if (f.lang !== "Dialects") { out.push(f); return; }
          if (!dl) { dl = { lang: "Dialects", parts: [] }; out.push(dl); }
          dl.parts.push(f);
        });
        return out;
      })().map(function (f) {
        if (f.parts) return '<li class="et-skdl">' + '<span class="et-chip g3">' + T.dialects + '</span> ' + f.parts.map(function (p) {
          return '<span><i dir="ltr">' + esc(p.t) + '</i> <span class="et-skd" dir="ltr">' + esc(p.d || "") + '</span></span>'; }).join('<span class="et-sep" aria-hidden="true"> · </span>') + '</li>';
        var g = grp[f.lang] != null ? grp[f.lang] : 4;
        var mark = f.same === true ? '<span class="et-same" title="' + esc(T.same) + '" aria-label="' + esc(T.same) + '">=</span>' :
          f.same === false ? '<span class="et-diff" title="' + esc(T.diff) + '" aria-label="' + esc(T.diff) + '">≠</span>' : '';
        return '<li>' + langLink(f.lang === "Dialects" ? "Dialects" : f.lang, "et-chip g" + g).replace(">Dialects<", ">" + T.dialects + "<") +
          (f.d ? ' <span class="et-skd">' + esc(f.d) + '</span>' : '') + ' <i dir="ltr">' + esc(f.t) + '</i>' + (f.g ? ' <span class="et-g" dir="ltr">' + esc(f.g) + '</span>' : '') + mark + '</li>';
      }).join("") + '</ul>' +
      (sk.src.length ? '<p class="et-src2"><b>' + T.skSrc + ':</b> ' + sk.src.map(function (c) { return S[c] ? '<abbr title="' + esc(S[c]) + '">' + esc(c) + '</abbr>' : esc(c); }).join(", ") + '</p>' : '') + '</section>';
  }

  /* ---------------- etymology-word.html ---------------- */
  function wordPage(W, I) {
    var id = qs.get("w"), words = W.words, w = null;
    words.forEach(function (x) { if (x.id === id) w = x; });
    var hero = document.getElementById("etHero"), main = document.getElementById("etMain");
    if (!w) {
      hero.innerHTML = '<h1 class="el-title">' + T.title + '</h1><p class="el-lead">' + T.missing + ' <a href="' + withLang("etymology.html") + '">' + T.backAll + '</a></p>';
      return;
    }
    var SRC = I ? I.sources : {};
    document.title = w.head + " — " + T.title + " — " + T.site;
    var sorted = words.slice().sort(sortFa), k = sorted.indexOf(w), pv = sorted[k - 1], nx = sorted[k + 1];
    hero.innerHTML = '<p class="eyebrow"><a href="' + withLang("etymology.html") + '">' + T.title + '</a></p>' +
      '<h1 class="el-title et-head"><span lang="fa" dir="rtl">' + esc(w.head) + '</span>' + (w.tr ? '<i lang="und-Latn" dir="ltr">' + esc(w.tr) + '</i>' : '') + '</h1>' +
      (w.fa ? '<p class="et-mean"><span>' + T.meaning + ':</span> <b lang="fa" dir="rtl">' + esc(w.fa) + '</b></p>' : '') +
      (w.cog ? '<p class="et-mean"><span>' + T.cog + ':</span> <b lang="en" dir="ltr">' + esc(w.cog) + '</b></p>' : '') +
      '<p class="et-hway">' + mini(w) + '</p>';
    var roots = [];
    w.boxes.forEach(function (b) { if (b.group === 0 && b.forms[0]) roots.push(b.forms[0].t); });
    var rel = "";
    if (I) roots.forEach(function (r) {
      var e = null; I.roots.forEach(function (x) { if (x.root === r) e = x; });
      var others = e ? e.words.filter(function (x) { return x !== w.id; }) : [];
      if (others.length) rel += '<h3 class="et-rh">' + T.fromRoot + ' <a href="' + rootHref(r) + '"><i dir="ltr">' + esc(r) + '</i></a></h3><p class="et-rel">' +
        others.map(function (x) { var o = null; words.forEach(function (y) { if (y.id === x) o = y; }); return o ? '<a href="' + wordHref(o.id) + '" lang="fa">' + esc(o.head) + '</a>' : ""; }).join("") + '</p>';
    });
    var see = (W.xrefs || []).filter(function (x) { return x.see === w.head || x.head === w.head; });
    var used = {}; w.boxes.forEach(function (b) { (b.src.match(/\b[A-Z]{3}\b/g) || []).forEach(function (c) { if (SRC[c]) used[c] = 1; }); });
    main.innerHTML = '<div class="et-chartwrap">' + chart(w, SRC) + '</div>' +
      (w.boxes.some(function (b) { return b.sub; }) ? '<p class="et-subnote">' + T.subNote + '</p>' : '') +
      '<p class="et-cite">' + esc(T.cite(w.page)) + ' <span class="et-caution">' + T.caution + '</span></p>' +
      '<p class="et-report">' + T.report + ' <button type="button" class="et-rbtn">' + T.reportBtn + '</button></p>' +
      (see.length ? '<p class="et-see"><b>' + T.seeAlso + ':</b> ' + see.map(function (x) { return '<span lang="fa">' + esc(x.head === w.head ? x.see : x.head) + '</span>'; }).join("، ") + '</p>' : '') +
      (w.sk ? skPanel(w, I) : '') +
      (w.dl ? '<section class="et-sec"><h2 class="et-h2">' + T.dlH + '</h2><p>' + T.dlP(w.dl.n) + '</p><ul class="et-dl">' + w.dl.f.map(function (f) {
        return '<li><span>' + esc(f[0]) + '</span>' + (f[2] ? '<b lang="fa" dir="rtl">' + esc(f[2]) + '</b>' : '') + (f[1] ? '<i dir="ltr">' + esc(f[1]) + '</i>' : '') + '</li>';
      }).join("") + '</ul><p><a href="' + withLang("glossary-word.html?m=" + encodeURIComponent(w.dl.m)) + '">' + T.dlAll + (fa ? ' ←' : ' →') + '</a></p></section>' : '') +
      (rel ? '<section class="et-sec"><h2 class="et-h2">' + T.sameRoot + '</h2>' + rel + '</section>' : '') +
      (Object.keys(used).length ? '<section class="et-sec"><h2 class="et-h2">' + T.srcH + '</h2><dl class="et-bib">' + Object.keys(used).sort().map(function (c) {
        return '<div id="src-' + c + '"><dt>' + c + '</dt><dd dir="ltr">' + esc(SRC[c]) + '</dd></div>'; }).join("") + '</dl></section>' : '') +
      '<nav class="bl-pn et-pn">' + (pv ? '<a class="bl-pv" href="' + wordHref(pv.id) + '"><span>' + T.prev + '</span><b lang="fa">' + esc(pv.head) + '</b></a>' : '<span></span>') +
      (nx ? '<a class="bl-nx" href="' + wordHref(nx.id) + '"><span>' + T.next + '</span><b lang="fa">' + esc(nx.head) + '</b></a>' : '<span></span>') + '</nav>';
    main.querySelector(".et-rbtn").addEventListener("click", function () {
      var d = document.querySelector(".hv-discuss"); if (!d) return;
      d.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      var t = d.querySelector("textarea"); if (t) { if (!t.value) t.value = (fa ? "خطا در نمودار «" : "Mistake in the chart of «") + w.head + "»: "; t.focus({ preventScroll: true }); }
    });
    var el = main.querySelector(".et-chart");
    var draw = function () { arrows(el, w); };
    draw(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    window.addEventListener("resize", function () { clearTimeout(draw.t); draw.t = setTimeout(draw, 120); });
  }

  /* the tree of one root: root → first step after it → Persian words */
  function tree(root, list) {
    var groups = [], key = {};
    list.forEach(function (w) {
      var by = {}; w.boxes.forEach(function (b) { by[b.id] = b; });
      var rb = w.boxes.filter(function (b) { return b.group === 0 && b.forms[0] && b.forms[0].t === root; })[0];
      var nx = null;
      if (rb) w.edges.forEach(function (e) { if (!nx && e[0] === rb.id && by[e[1]]) nx = by[e[1]]; });
      var k = nx ? nx.lang + "|" + (nx.forms[0] ? nx.forms[0].t : "") : "|";
      if (!(k in key)) { key[k] = groups.length; groups.push({ b: nx, ws: [] }); }
      groups[key[k]].ws.push(w);
    });
    groups.sort(function (a, b) { return b.ws.length - a.ws.length; });
    return '<div class="et-tree" role="group" aria-label="' + esc(T.treeH) + '"><p class="et-tp">' + T.treeP + '</p><div class="et-tw"><div class="et-troot"><span class="et-lang">' + esc(L("Indo-European")) + '</span><i dir="ltr">' + esc(root) + '</i></div><ul class="et-tbr">' +
      groups.map(function (g) {
        return '<li><div class="et-tstep g' + (g.b ? g.b.group : 4) + '">' + (g.b ? '<span class="et-lang">' + esc(L(g.b.lang)) + '</span><i dir="ltr">' + esc(g.b.forms[0] ? g.b.forms[0].t : "") + '</i>' : '<span class="et-lang">—</span>') + '</div>' +
          '<p class="et-twords">' + g.ws.map(function (w) { return '<a href="' + wordHref(w.id) + '" lang="fa">' + esc(w.head) + '</a>'; }).join("") + '</p></li>';
      }).join("") + '</ul></div></div>';
  }

  /* ---------------- etymology.html ---------------- */
  function hub(W, I) {
    var words = W.words.slice().sort(sortFa), hero = document.getElementById("etHero"), main = document.getElementById("etMain");
    var root = qs.get("root");
    document.title = (root ? root + " — " : "") + T.title + " — " + T.site;
    hero.innerHTML = '<h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.lead + '</p>' +
      '<div class="el-stats"><div class="el-stat"><b>' + num(I.counts.words) + '</b><span>' + T.words + '</span></div>' +
      '<div class="el-stat"><b>' + num(I.counts.roots) + '</b><span>' + T.roots + '</span></div>' +
      '<div class="el-stat"><b>' + num(I.counts.languages) + '</b><span>' + T.langs + '</span></div>' +
      '<div class="el-stat"><b>' + num(words.filter(function (w) { return w.sk; }).length) + '</b><span>' + T.withSk + '</span></div></div>' +
      '<div class="et-search"><input type="search" id="etQ" placeholder="' + esc(T.search) + '" aria-label="' + esc(T.search) + '" autocomplete="off"></div>';
    var good = words.filter(function (w) { return w.boxes.length >= 4 && (w.cog || w.fa) && !/[۰-۹]/.test(w.head); });
    var day = Math.floor(Date.now() / 864e5), wd = good[(day * 7919) % good.length];
    if (wd && !root) hero.innerHTML += '<a class="et-today" href="' + wordHref(wd.id) + '"><span>' + T.todayH + '</span><b lang="fa" dir="rtl">' + esc(wd.head) + '</b>' +
      (wd.tr ? '<i dir="ltr">' + esc(wd.tr) + '</i>' : '') + (wd.fa ? '<em lang="fa" dir="rtl">' + esc(wd.fa) + '</em>' : '') + (wd.cog ? '<em dir="ltr">' + (fa ? "هم‌ریشه با " : "cognate with ") + esc(wd.cog) + '</em>' : '') + mini(wd).replace(/<a /g, "<span ").replace(/<\/a>/g, "</span>") + '</a>';
    var item = function (w) {
      return '<li><a href="' + wordHref(w.id) + '"><b lang="fa" dir="rtl">' + esc(w.head) + '</b>' + (w.tr ? ' <i dir="ltr">' + esc(w.tr) + '</i>' : '') +
        (w.fa ? ' <span class="et-lm" lang="fa">' + esc(w.fa) + '</span>' : '') + '</a>' + mini(w) + '</li>';
    };
    var h = "";
    if (root) {
      var e = null; I.roots.forEach(function (x) { if (x.root === root) e = x; });
      var list = e ? words.filter(function (w) { return e.words.indexOf(w.id) >= 0; }) : [];
      hero.innerHTML = '<p class="eyebrow"><a href="' + withLang("etymology.html") + '">' + T.title + '</a></p><h1 class="el-title et-rooth">' + T.rootH + ' <i dir="ltr">' + esc(root) + '</i></h1><p class="el-lead">' + T.rootP(list.length) + '</p>';
      main.innerHTML = '<section class="et-sec"><h2 class="et-h2">' + T.treeH + '</h2>' + tree(root, list) + '<ul class="et-list">' + list.map(item).join("") + '</ul><p class="et-back"><a href="' + withLang("etymology.html") + '">' + T.backAll + '</a></p></section>';
      return;
    }
    h += '<section class="et-sec" id="et-results" hidden><ul class="et-list" id="etRes"></ul></section>';
    h += '<section class="et-sec"><h2 class="et-h2">' + T.stagesH + '</h2><p>' + T.stagesP + '</p><ul class="et-legend">' +
      T.g.map(function (g, k) { return '<li><span class="et-chip g' + k + '">' + g + '</span> ' + T.gP[k] + '</li>'; }).join("") + '</ul></section>';
    h += '<section class="et-sec"><h2 class="et-h2">' + T.rootsH + '</h2><p>' + T.rootsP + '</p><div class="et-roots">' +
      I.roots.slice(0, 24).map(function (r) {
        var ws = words.filter(function (w) { return r.words.indexOf(w.id) >= 0; });
        return '<a class="et-root" href="' + rootHref(r.root) + '"><i dir="ltr">' + esc(r.root) + '</i><span>' + T.found(r.words.length) + '</span><b lang="fa">' + ws.slice(0, 6).map(function (w) { return esc(w.head); }).join("، ") + '</b></a>';
      }).join("") + '</div></section>';
    var byId = {}; words.forEach(function (w) { byId[w.id] = w; });
    var link = function (id) { var w = byId[id]; return w ? '<a href="' + wordHref(w.id) + '" lang="fa">' + esc(w.head) + '</a>' : ""; };
    h += '<section class="et-sec"><h2 class="et-h2">' + T.engH + '</h2><p>' + T.engP + '</p><details class="bl-refs et-engd"><summary>' + T.engShow(I.english.length) + '</summary><div class="et-eng" dir="ltr">' +
      I.english.map(function (e) { return '<p><i>' + esc(e[0]) + '</i> ' + e[1].map(link).join(" ") + '</p>'; }).join("") + '</div></details></section>';
    var outList = function (os) { return '<ul class="et-out">' + os.map(function (o) { var w = byId[o.w]; return w ? '<li><a href="' + wordHref(w.id) + '"><b lang="fa">' + esc(w.head) + '</b></a><span class="et-to">' + (fa ? "←" : "→") + '</span><span class="et-chip g4">' + esc(L(o.lang)) + '</span> <i dir="ltr">' + esc(o.t) + '</i>' + (o.g ? ' <span class="et-g" dir="ltr">' + esc(o.g) + '</span>' : '') + '</li>' : ''; }).join("") + '</ul>'; };
    h += '<section class="et-sec"><h2 class="et-h2">' + T.outH + '</h2><p>' + T.outP + '</p><h3 class="et-rh">' + T.outGive + '</h3>' + outList(I.out.filter(function (o) { return !o.back; })) +
      '<h3 class="et-rh">' + T.outBack + '</h3><p class="et-tp">' + T.outBackP + '</p>' + outList(I.out.filter(function (o) { return o.back; })) + '</section>';
    h += '<section class="et-sec" id="et-browse"><h2 class="et-h2">' + T.browseH + '</h2><p>' + T.browseP + '</p><div class="gl-chips et-abc" lang="fa">' +
      '<button type="button" data-l="" aria-pressed="true">' + T.all + '</button>' + ALPHA.map(function (a) { return '<button type="button" data-l="' + a + '" aria-pressed="false">' + a + '</button>'; }).join("") +
      '</div><p class="et-bl">' + T.byLang + '</p><div class="et-abc et-langs"><button type="button" data-g="" aria-pressed="true">' + T.anyLang + '</button>' +
      I.languages.filter(function (l) { return l[0] !== "Persian" && l[0] !== "Indo-European" && l[1] >= 9; }).map(function (l) { return '<button type="button" data-g="' + esc(l[0]) + '" aria-pressed="false">' + esc(L(l[0])) + ' <small>' + num(l[1]) + '</small></button>'; }).join("") +
      '</div><p class="gl-count" id="etCount" aria-live="polite"></p><ul class="et-list" id="etList"></ul><button type="button" class="gl-more" id="etMore" hidden>' + T.more + '</button></section>';
    var ir = [], ot = [];
    I.noie.forEach(function (id) { var w = byId[id]; if (w) (IRAN[w.boxes[0].lang] ? ir : ot).push(w); });
    var nl = function (ws) { return '<p class="et-rel">' + ws.map(function (w) { return '<a href="' + wordHref(w.id) + '" lang="fa" title="' + esc(L(w.boxes[0].lang)) + '">' + esc(w.head) + '</a>'; }).join("") + '</p>'; };
    h += '<section class="et-sec"><h2 class="et-h2">' + T.noieH + '</h2><p>' + T.noieP + ' <a href="' + withLang("pre-iranian-layers.html") + '">' + T.preLink + '</a></p>' +
      '<h3 class="et-rh">' + T.noieIr + ' (' + num(ir.length) + ')</h3>' + nl(ir) + '<h3 class="et-rh">' + T.noieOther + ' (' + num(ot.length) + ')</h3>' + nl(ot) + '</section>';
    h += '<section class="et-sec"><h2 class="et-h2">' + T.aboutH + '</h2>' + T.aboutP.map(function (p) { return '<p>' + p + '</p>'; }).join("") +
      '<details class="bl-refs"><summary>' + T.srcH + ' (' + num(Object.keys(I.sources).length) + ')</summary><dl class="et-bib">' +
      Object.keys(I.sources).map(function (c) { return '<div id="src-' + c + '"><dt>' + c + '</dt><dd dir="ltr">' + esc(I.sources[c]) + '</dd></div>'; }).join("") + '</dl></details></section>';
    main.innerHTML = h;

    var letter = "", lng = "", shown = 120, listEl = document.getElementById("etList"), more = document.getElementById("etMore"), count = document.getElementById("etCount");
    function browse() {
      var ws = letter ? words.filter(function (w) { return first(w) === letter || (letter === "ا" && first(w) === "آ"); }) : words;
      if (lng) ws = ws.filter(function (w) { return w.boxes.some(function (b) { return b.lang === lng; }); });
      count.textContent = T.found(ws.length);
      listEl.innerHTML = ws.slice(0, shown).map(item).join("");
      more.hidden = ws.length <= shown;
    }
    main.querySelectorAll(".et-abc").forEach(function (row) {
      row.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.g != null) lng = b.dataset.g; else letter = b.dataset.l;
        shown = 120;
        row.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        browse();
      });
    });
    more.addEventListener("click", function () { shown += 240; browse(); });
    browse();

    var hay = words.map(function (w) {
      return fold([w.head, w.tr, w.fa, w.cog].concat(w.boxes.map(function (b) { return b.forms.map(function (f) { return f.t + " " + f.g; }).join(" ") + " " + b.fa; })).join(" "));
    });
    var q = document.getElementById("etQ"), res = document.getElementById("et-results"), resList = document.getElementById("etRes");
    q.addEventListener("input", function () {
      var v = fold(q.value);
      if (v.length < 2) { res.hidden = true; return; }
      var head = [], rest = [];
      words.forEach(function (w, k) {
        if (fold(w.head).indexOf(v) === 0 || fold(w.tr).indexOf(v) === 0) head.push(w);
        else if (hay[k].indexOf(v) >= 0) rest.push(w);
      });
      var all = head.concat(rest);
      res.hidden = false;
      resList.innerHTML = all.length ? all.slice(0, 60).map(item).join("") : '<li class="et-none">' + T.none + '</li>';
    });
  }

  function navFa() {
    if (!fa) return;
    var N = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (N[t]) a.textContent = N[t]; });
    var f = document.querySelector("body > footer"); if (f) f.textContent = "نمودارها برگرفته از علی نورائی، «مسیر اشتقاق لغات فارسی»، و خوانش‌های دوم از جامی گیلانی شکیبی، «شناسنامهٔ واژگان پارسی»، جلد ۱؛ هر دو به کوتاهی و هر یک با شمارهٔ برگش. بخشی از پروژهٔ اطلس یادگار ایران.";
  }
  function go() {
    navFa();
    var isWord = !!document.getElementById("etWord");
    var hero = document.getElementById("etHero"); if (hero) hero.innerHTML = '<p class="el-lead">' + T.loading + '</p>';
    load(true).then(function (d) { (isWord ? wordPage : hub)(d[0], d[1]); }).catch(function () {
      if (hero) hero.innerHTML = '<h1 class="el-title">' + T.title + '</h1><p class="el-lead">' + T.missing + '</p>';
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
