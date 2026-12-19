/* histoviz — listen.html: the recordings of Iranian languages, cleaned (tools/clean-audio.py), with their transcripts.
   listen.html: every collection and village/dialect; listen.html?g=<coll>--<group>: the player for one group, ?c=<clip id> to start at a clip.
   Data: data/audio/index.json and data/audio/<key>.json; audio files under audio/<coll>/<group>/<id>.mp3.
   window.HV_LISTEN_MINI(el, treeId) draws a small player on language pages; with a group key and a day it plays that group,
   starting at the day's clip (the home page's "voice of the day"). */
(function () {
  "use strict";
  var fa = window.HV_LANG === "fa";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var num = function (n, d) { return Number(n).toLocaleString(fa ? "fa-IR" : "en-GB", { maximumFractionDigits: d || 0 }); };
  var clock = function (s) { s = Math.max(0, Math.round(s || 0)); var m = Math.floor(s / 60), x = s % 60; var t = m + ":" + (x < 10 ? "0" : "") + x; return fa ? t.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : t; };
  var lab = function (o) { return o ? (fa ? o.fa || o.en : o.en || o.fa) || "" : ""; };
  var COLL = fa ? { wowa: "داستان‌های روستا (WOWA)", dolma: "جمله‌های خوانده (DOLMA)", hawrami: "گفتار هورامی", zazaki: "گفتار زازاکی (Genç)", cordi: "گفت‌وگوی کردی (CORDI)" }
    : { wowa: "Village stories (WOWA)", dolma: "Read sentences (DOLMA)", hawrami: "Hawrami speech", zazaki: "Zazaki speech (Genç)", cordi: "Kurdish dialogue (CORDI)" };
  var CD = fa ? { wowa: "روستاییان زندگی و افسانه‌های خود را به گویش خود بازمی‌گویند؛ پژوهشگران دانشگاه بامبرگ ضبط و واژه به واژه ترجمه کرده‌اند.",
      dolma: "گویشوران بومی جمله‌هایی را به گویش خود می‌خوانند؛ هر جمله با ترجمهٔ انگلیسی.", hawrami: "جمله‌هایی که گویشوران هورامی خوانده‌اند.",
      zazaki: "جمله‌های زازاکی که گویشوران خوانده و دیگران بازبینی کرده‌اند.", cordi: "گفت‌وگوهای فیلم‌ها و مجموعه‌های کردی، به گویش شهرها." }
    : { wowa: "Villagers tell their lives and folk tales in their own dialect, recorded and translated word by word by researchers at the University of Bamberg.",
      dolma: "Native speakers read sentences in their own dialect, each with an English translation.", hawrami: "Sentences read by Hawrami speakers.",
      zazaki: "Zazaki sentences read by speakers and checked by others.", cordi: "Dialogue from Kurdish films and series, by city dialect." };
  var T = fa ? {
    site: "یادگار ایران", title: "بشنوید", sub: "صدای زبان‌ها و گویش‌های ایرانی",
    lead: "ضبط‌هایی از زبان‌ها و گویش‌های ایرانی، با متن و ترجمه. صدای همهمه (هوم برق) و نویز پس‌زمینه با نرمی کاسته شده و بلندی صداها یکسان شده است؛ ضبط اصلی دست‌نخورده در سرچشمه‌اش هست.",
    clips: "ضبط", min: "دقیقه", groups: "گروه", all: "همه", back: "همهٔ ضبط‌ها", play: "پخش", pause: "درنگ", prev: "پیشین", next: "پسین", speed: "سرعت",
    dl: "بارگیری", text: "متن", trans: "ترجمه", ipa: "آوانگاری", story: "جمله‌هایی از داستان، با ترجمه", full: "همهٔ متن داستان", lang: "صفحهٔ این زبان", list: "فهرست ضبط‌ها",
    capped: "تنها بهترین ضبط‌های این گروه آورده شده‌اند.", src: "سرچشمه", lic: "پروانه", hum: function (h) { return "هوم " + num(h) + " هرتز کاسته شد"; },
    snr: function (a, b) { return "نسبت صدا به نویز: " + num(a, 1) + " ← " + num(b, 1) + " دسی‌بل"; }, keys: "کلیدها: فاصله برای پخش و درنگ، ← و → برای جابه‌جایی، N و P برای ضبط بعد و قبل.",
    none: "ضبط‌ها هنوز آماده نیستند.", find: "جست‌وجو در متن‌ها…", listen: "بشنوید", more: "همهٔ ضبط‌های این گونه", all: "همهٔ گویش‌ها برای شنیدن", foot: "بخشی از پروژهٔ اطلس یادگار ایران. هر ضبط با پروانهٔ سرچشمه‌اش (CC BY، CC BY-SA یا CC0) آمده است."
  } : {
    site: "The Iranian Heritage", title: "Listen", sub: "Voices of the Iranian languages and dialects",
    lead: "Recordings of Iranian languages and dialects, with their transcripts and translations. Mains hum and background noise have been gently reduced and the loudness evened out; the original recordings are unchanged at their sources.",
    clips: "recordings", min: "minutes", groups: "groups", all: "All", back: "All recordings", play: "Play", pause: "Pause", prev: "Previous", next: "Next", speed: "Speed",
    dl: "Download", text: "Text", trans: "Translation", ipa: "IPA", story: "Sentences of the story, with translations", full: "The whole transcript", lang: "Page of this language", list: "Recordings",
    capped: "Only the best recordings of this group are given.", src: "Source", lic: "Licence", hum: function (h) { return h + " Hz hum removed"; },
    snr: function (a, b) { return "signal to noise " + num(a, 1) + " → " + num(b, 1) + " dB"; }, keys: "Keys: space to play and pause, ← and → to seek, N and P for the next and previous recording.",
    none: "The recordings are not ready yet.", find: "Search the transcripts…", listen: "Listen", more: "All recordings of this variety", all: "Listen to all the dialects", foot: "Part of The Iranian Heritage atlas project. Each recording is given under its source's licence (CC BY, CC BY-SA or CC0)."
  };
  var withLang = function (u) { return fa ? u + (u.indexOf("?") < 0 ? "?" : "&") + "lang=fa" : u; };

  // ---------------------------------------------------------------- the player (shared by the page and the mini player)
  function Player(box, clips, opts) {
    opts = opts || {};
    var a = new Audio(), i = 0, cv, ctx, raf, rate = 1;
    a.preload = "metadata";
    box.innerHTML = '<div class="ls-pl">' +
      '<button class="ls-play" type="button" aria-label="' + T.play + '"><svg viewBox="0 0 24 24" width="26" height="26"><path class="ls-i-play" d="M8 5v14l11-7z"/><path class="ls-i-pause" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button>' +
      '<div class="ls-wave"><canvas></canvas><div class="ls-time"><span class="ls-cur">0:00</span><span class="ls-dur">0:00</span></div></div>' +
      '<div class="ls-ctl"><button type="button" class="ls-prev" aria-label="' + T.prev + '">' + (fa ? "⏭" : "⏮") + '</button><button type="button" class="ls-next" aria-label="' + T.next + '">' + (fa ? "⏮" : "⏭") + '</button>' +
      '<button type="button" class="ls-rate" title="' + T.speed + '">1×</button>' + (opts.mini ? '' : '<a class="ls-dl" download>' + T.dl + '</a>') + '</div></div>' +
      '<div class="ls-tx" aria-live="polite"></div>';
    var $ = function (s) { return box.querySelector(s); };
    cv = $("canvas"); ctx = cv.getContext("2d");
    var css = getComputedStyle(document.documentElement);
    var C1 = (css.getPropertyValue("--turq") || "#1d8a8a").trim(), C0 = (css.getPropertyValue("--rule") || "#ccc").trim(), C2 = (css.getPropertyValue("--gold") || "#c9a227").trim();
    function size() { var r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); draw(); }
    function draw() {
      var c = clips[i], p = (c && c.peaks) || [], W = cv.width, H = cv.height, n = p.length || 1, bw = W / n, prog = a.duration ? a.currentTime / a.duration : 0;
      ctx.clearRect(0, 0, W, H);
      for (var k = 0; k < n; k++) {
        var v = Math.max(.04, p[k] || 0), h = v * H * .92, x = fa ? W - (k + 1) * bw : k * bw;
        ctx.fillStyle = (k + .5) / n <= prog ? C1 : C0;
        ctx.fillRect(x + bw * .18, (H - h) / 2, Math.max(1, bw * .64), h);
      }
      var px = fa ? W - prog * W : prog * W; ctx.fillStyle = C2; ctx.fillRect(px - 1, 0, 2, H);
    }
    function tick() { draw(); $(".ls-cur").textContent = clock(a.currentTime); raf = requestAnimationFrame(tick); }
    function text(c) {
      var h = '';
      var long = c.segments && c.segments.length && (c.text || "").length > 400;
      if (c.text && !long) h += '<p class="ls-t" dir="auto">' + esc(c.text) + '</p>';
      if (c.trans && !long) h += '<p class="ls-tr" dir="auto"><b>' + (c.ipa === c.trans ? T.ipa : T.trans) + '</b> ' + esc(c.trans) + '</p>';
      if (c.ipa && c.ipa !== c.trans) h += '<p class="ls-tr" dir="ltr"><b>' + T.ipa + '</b> ' + esc(c.ipa) + '</p>';
      if (c.segments && c.segments.length) h += '<details class="ls-seg"' + (opts.mini ? '' : ' open') + '><summary>' + T.story + ' (' + num(c.segments.length) + ')</summary><ol>' +
        c.segments.map(function (s) { return '<li><p dir="auto">' + esc(s.text) + '</p>' + (s.trans ? '<p class="ls-tr" dir="ltr">' + esc(s.trans) + '</p>' : '') + '</li>'; }).join("") + '</ol></details>';
      if (long) h += '<details class="ls-seg"><summary>' + T.full + '</summary><p class="ls-full" dir="auto">' + esc(c.text) + '</p></details>';
      var meta = [c.speaker, c.gender].filter(Boolean).join(" · ");
      var q = [];
      if (c.hum_hz) q.push(T.hum(c.hum_hz));
      if (c.snr_before != null && c.snr_after != null) q.push(T.snr(c.snr_before, c.snr_after));
      if (meta || q.length) h += '<p class="ls-meta">' + esc(meta) + (meta && q.length ? ' · ' : '') + q.join(" · ") + '</p>';
      return h;
    }
    function load(k, play) {
      if (!clips.length) return;
      i = (k + clips.length) % clips.length; var c = clips[i];
      a.src = c.src; a.playbackRate = rate;
      $(".ls-dur").textContent = clock(c.dur); $(".ls-cur").textContent = clock(0);
      $(".ls-tx").innerHTML = text(c);
      var dl = $(".ls-dl"); if (dl) { dl.href = c.src; dl.setAttribute("download", c.src.split("/").pop()); }
      draw(); if (opts.onChange) opts.onChange(i, c);
      if (play) a.play().catch(function () {});
    }
    a.addEventListener("play", function () { box.classList.add("is-playing"); $(".ls-play").setAttribute("aria-label", T.pause); cancelAnimationFrame(raf); tick(); });
    a.addEventListener("pause", function () { box.classList.remove("is-playing"); $(".ls-play").setAttribute("aria-label", T.play); cancelAnimationFrame(raf); draw(); });
    a.addEventListener("loadedmetadata", function () { $(".ls-dur").textContent = clock(a.duration); });
    a.addEventListener("ended", function () { if (i < clips.length - 1) load(i + 1, true); });
    $(".ls-play").onclick = function () { if (a.paused) a.play().catch(function () {}); else a.pause(); };
    $(".ls-prev").onclick = function () { load(i - 1, !a.paused); };
    $(".ls-next").onclick = function () { load(i + 1, !a.paused); };
    $(".ls-rate").onclick = function () { rate = rate === 1 ? 1.25 : rate === 1.25 ? .75 : 1; a.playbackRate = rate; this.textContent = (fa ? num(rate, 2) : rate) + "×"; };
    cv.addEventListener("click", function (e) {
      var r = cv.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (fa) f = 1 - f;
      var go = function () { a.currentTime = f * a.duration; draw(); };
      if (a.duration) go(); else { a.addEventListener("loadedmetadata", go, { once: true }); a.load(); }
    });
    addEventListener("resize", size);
    setTimeout(size, 30);
    load(opts.start || 0, false);
    return {
      load: load, audio: a, index: function () { return i; },
      key: function (e) {
        if (e.target.closest("input,select,textarea")) return;
        if (e.code === "Space") { e.preventDefault(); $(".ls-play").click(); }
        else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { if (a.duration) a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + ((e.key === "ArrowRight") !== fa ? 5 : -5))); }
        else if (e.key === "n" || e.key === "N") load(i + 1, true);
        else if (e.key === "p" || e.key === "P") load(i - 1, true);
      }
    };
  }

  // ---------------------------------------------------------------- mini player on language pages
  window.HV_LISTEN_MINI = function (el, treeId, heading, key, day) {
    fetch("data/audio/index.json").then(function (r) { return r.ok ? r.json() : { groups: [] }; }).then(function (I) {
      var gs = (I.groups || []).filter(function (g) { return key ? g.key === key : g.tree_id === treeId; });
      if (!gs.length) return;
      var g = gs.sort(function (x, y) { return y.clips - x.clips; })[0];
      return fetch("data/audio/" + g.key + ".json").then(function (r) { return r.json(); }).then(function (G) {
        var a = G.clips, o = day ? day % a.length : 0, clips = a.slice(o).concat(a.slice(0, o)).slice(0, 12);
        if (typeof heading === "function") heading = heading(lab(g.label));
        el.innerHTML = '<section class="lg-sec ls-mini"><h2>' + (heading || T.listen) + ' <i>' + num(gs.reduce(function (s, x) { return s + x.clips; }, 0)) + '</i></h2><div class="ls-box"></div>' +
          '<p class="ls-credit">' + esc(lab(g.label)) + (g.place ? ' · ' + esc(lab(g.place)) : '') + ' · ' + esc(g.credit || "") + '</p><p class="hd-s-foot"><a class="ls-more hd-s-go" href="' + withLang("listen.html?g=" + encodeURIComponent(g.key)) + '">' + T.more + (fa ? " ←" : " →") + '</a>' +
          '<a class="hd-s-sec" href="' + withLang("listen.html") + '">' + T.all + '</a></p></section>';
        Player(el.querySelector(".ls-box"), clips, { mini: true });
        el.hidden = false;
      });
    }).catch(function () {});
  };
  if (!document.getElementById("lsMain")) return;

  // ---------------------------------------------------------------- the page
  if (fa) {
    var NAV = { "Home": "خانه", "Atlas": "اطلس", "Glossary": "واژه‌نامه", "Languages": "زبان‌ها", "Word origins": "ریشهٔ واژه‌ها", "Language tree": "درخت زبان‌ها", "Sources": "سرچشمه‌ها" };
    document.querySelectorAll(".masthead-nav a").forEach(function (a) { var t = a.textContent.trim(); if (NAV[t]) a.textContent = NAV[t]; });
  }
  var qs = new URLSearchParams(location.search), gk = qs.get("g"), main = document.getElementById("lsMain"), hero = document.getElementById("lsHero");
  document.getElementById("lsFoot").textContent = T.foot;
  document.title = T.title + " — " + T.site;
  fetch("data/audio/index.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (I) {
    var G = I.groups || [];
    var g = gk && G.filter(function (x) { return x.key === gk; })[0];
    if (g) one(g); else all(G);
  }).catch(function () {
    hero.innerHTML = '<h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.none + '</p>';
  });

  function all(G) {
    var tc = G.reduce(function (s, g) { return s + g.clips; }, 0), tm = G.reduce(function (s, g) { return s + (g.minutes || 0); }, 0);
    hero.innerHTML = '<h1 class="el-title">' + T.title + '<span>' + T.sub + '</span></h1><p class="el-lead">' + T.lead + '</p>' +
      '<div class="el-stats"><div class="el-stat"><b>' + num(tc) + '</b><span>' + T.clips + '</span></div><div class="el-stat"><b>' + num(tm) + '</b><span>' + T.min + '</span></div><div class="el-stat"><b>' + num(G.length) + '</b><span>' + T.groups + '</span></div></div>';
    var colls = []; G.forEach(function (g) { if (colls.indexOf(g.coll) < 0) colls.push(g.coll); });
    var order = ["wowa", "dolma", "hawrami", "zazaki", "cordi"]; colls.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    main.innerHTML = colls.map(function (c) {
      var gs = G.filter(function (g) { return g.coll === c; }).sort(function (a, b) { return lab(a.label).localeCompare(lab(b.label), fa ? "fa" : "en"); });
      return '<section class="ls-coll"><h2>' + esc(COLL[c] || c) + '</h2><p>' + esc(CD[c] || "") + '</p><div class="ls-cards">' + gs.map(function (g) {
        return '<a class="ls-card" href="' + withLang("listen.html?g=" + encodeURIComponent(g.key)) + '"><span class="ls-ic" aria-hidden="true">♪</span><b>' + esc(lab(g.label)) + '</b>' +
          (g.place ? '<i>' + esc(lab(g.place)) + '</i>' : '') + '<span class="ls-n">' + num(g.clips) + ' ' + T.clips + ' · ' + num(g.minutes || 0, 1) + ' ' + T.min + '</span></a>';
      }).join("") + '</div></section>';
    }).join("");
  }

  function one(g) {
    hero.innerHTML = '<p class="eyebrow"><a href="' + withLang("listen.html") + '">' + T.title + '</a> · ' + esc(COLL[g.coll] || g.coll) + '</p><h1 class="el-title">' + esc(lab(g.label)) +
      (g.place ? '<span>' + esc(lab(g.place)) + '</span>' : '') + '</h1><p class="el-lead">' + esc(CD[g.coll] || "") + '</p>' +
      '<div class="el-stats"><div class="el-stat"><b>' + num(g.clips) + '</b><span>' + T.clips + '</span></div><div class="el-stat"><b>' + num(g.minutes || 0, 1) + '</b><span>' + T.min + '</span></div></div>';
    document.title = lab(g.label) + " — " + T.title + " — " + T.site;
    fetch("data/audio/" + g.key + ".json").then(function (r) { return r.json(); }).then(function (D) {
      var clips = D.clips, start = Math.max(0, clips.map(function (c) { return c.id; }).indexOf(qs.get("c")));
      main.innerHTML = '<div class="ls-grid"><div class="ls-main-col"><div class="ls-box ls-big"></div><p class="ls-keys">' + T.keys + '</p></div>' +
        '<aside class="ls-side"><h2>' + T.list + ' <i>' + num(clips.length) + '</i></h2>' + (clips.length > 8 ? '<input class="ls-find" type="search" placeholder="' + T.find + '">' : '') +
        '<ol class="ls-list">' + clips.map(function (c, k) {
          return '<li><button type="button" data-k="' + k + '"><span class="ls-k">' + num(k + 1) + '</span><span class="ls-s" dir="auto">' + esc((c.text || c.id).slice(0, 90)) + '</span><span class="ls-d">' + clock(c.dur) + '</span></button></li>';
        }).join("") + '</ol></aside></div>' +
        '<section class="ls-about"><p>' + (g.capped ? T.capped + ' ' : '') + '<b>' + T.src + ':</b> ' + (g.source_url ? '<a href="' + esc(g.source_url) + '" target="_blank" rel="noopener">' + esc(g.credit || g.source_url) + '</a>' : esc(g.credit || "")) +
        ' · <b>' + T.lic + ':</b> ' + esc(g.licence || "") + (g.tree_id ? ' · <a href="' + withLang("language.html?v=" + g.tree_id) + '">' + T.lang + (fa ? " ←" : " →") + '</a>' : '') + '</p></section>';
      var list = main.querySelectorAll(".ls-list button");
      var P = Player(main.querySelector(".ls-box"), clips, {
        start: start, onChange: function (k, c) {
          list.forEach(function (b) { b.parentNode.classList.toggle("is-on", +b.dataset.k === k); });
          var on = list[k]; if (on && on.scrollIntoViewIfNeeded) on.scrollIntoViewIfNeeded(false);
          history.replaceState(null, "", withLang("listen.html?g=" + encodeURIComponent(g.key) + "&c=" + encodeURIComponent(c.id)));
        }
      });
      main.querySelector(".ls-list").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) P.load(+b.dataset.k, true); });
      var f = main.querySelector(".ls-find");
      if (f) f.oninput = function () { var v = f.value.trim().toLowerCase(); list.forEach(function (b) { var c = clips[+b.dataset.k]; b.parentNode.hidden = v && ((c.text || "") + " " + (c.trans || "")).toLowerCase().indexOf(v) < 0; }); };
      addEventListener("keydown", P.key);
    });
  }
})();
