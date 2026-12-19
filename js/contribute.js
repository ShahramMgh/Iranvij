/* ============================================================
   histoviz — contribute.html: optional registration for contributors, and
   their own space once approved (suggest a change to an article, propose a new
   one, send files; see what became of each). Talks to tools/contrib-server.js
   at /api/v1/contrib. The personal sign-in key arrives as contribute.html#key=…;
   it is kept in this browser only (localStorage "hv-contrib-key").
   A page can link here with ?page=<discussion key>&title=…&url=… to open the
   "suggest a change" form already filled in.
   ============================================================ */
(function () {
  "use strict";
  var API = "/api/v1/contrib", KEY = "hv-contrib-key", APPLIED = "hv-contrib-applied";
  var MAX_FILE = 15 * 1024 * 1024, MAX_ALL = 20 * 1024 * 1024, MAX_FILES = 5;
  var fa = window.HV_LANG === "fa";
  var app = document.getElementById("ct-app"); if (!app) return;
  var T = fa ? {
    regH: "نام‌نویسی همکاران", regP: "چند خط دربارهٔ خودتان و آنچه می‌خواهید بیفزایید یا درست کنید بنویسید. پس از خواندن، پیوند ورود را به ایمیلتان می‌فرستیم.",
    name: "نام شما", nameH: "نامی که با آن شناخته می‌شوید", email: "ایمیل", emailH: "تنها برای پیوند ورود و پاسخ؛ هرگز نشان داده نمی‌شود",
    about: "دربارهٔ شما و آنچه می‌خواهید انجام دهید", aboutH: "برای نمونه: زبان یا گویشی که می‌دانید، کتاب‌هایی که دارید، بخش‌هایی که می‌خواهید روی‌شان کار کنید",
    langs: "زبان‌ها و گویش‌هایی که می‌دانید", areas: "زمینه‌های آشنایی (دلخواه)", link: "نشانی برگه یا نوشته‌هایتان (دلخواه)",
    consent: "می‌پذیرم که نام، ایمیل و فرستاده‌هایم، چنان که در بالا آمده، نگه داشته شوند.", send: "فرستادن نام‌نویسی",
    have: "پیوند ورود را دارید؟", haveP: "اگر پیوند در مرورگر دیگری باز شده، آن را اینجا بچسبانید.", paste: "پیوند ورود", go: "ورود",
    thanks: "سپاس! نام‌نویسی شما رسید.", thanksP: "آن را می‌خوانیم و پیوند ورود را به ایمیلتان می‌فرستیم. این کار را دستی انجام می‌دهیم، پس شاید چند روزی بکشد.",
    again: "نام‌نویسی دیگری", sending: "در حال فرستادن…", fail: "فرستادن نشد: ", off: "این بخش اکنون در دسترس نیست. کمی بعد دوباره بیازمایید.",
    bad: "این پیوند ورود دیگر روا نیست. اگر فکر می‌کنید اشتباهی شده، از راه گفت‌وگوی پایین برگه به ما بگویید.",
    hi: function (n) { return "درود، " + n; }, hiP: "هر چه بفرستید، پیش از رفتن به تارنما خوانده و با سرچشمه‌اش سنجیده می‌شود.",
    kEdit: "پیشنهاد درستی در یک نوشتار", kNew: "پیشنهاد نوشتاری تازه", kFiles: "فرستادن پرونده",
    kEditP: "جمله یا بخشی را که باید دگرگون شود و نوشتهٔ پیشنهادی خود را بیاورید.", kNewP: "نوشتاری که در تارنما نیست، با سرچشمه‌هایش.", kFilesP: "کتاب یا اسکن، تصویر، یا صدای گویشوران.",
    title: "نام نوشتار", url: "نشانی برگه (دلخواه)", orig: "نوشتهٔ کنونی (آنچه باید دگرگون شود)", text: "نوشتهٔ پیشنهادی شما", textNew: "نوشتار",
    note: "سرچشمه‌ها و چرایی", noteH: "کتاب و برگ، یا پیوند؛ بی‌سرچشمه چیزی را نمی‌توانیم بپذیریم", noteF: "این پرونده‌ها چیستند؟ از کجا آمده‌اند و پروانه‌شان چیست؟",
    files: "پرونده‌ها (دلخواه)", filesF: "پرونده‌ها", filesH: "PDF، تصویر (JPEG، PNG، WebP)، نوشتهٔ ساده، یا صدا (MP3، OGG، WAV، FLAC، M4A)؛ تا ۵ پرونده، هر یک تا ۱۵ و روی هم تا ۲۰ مگابایت",
    big: "پرونده‌ها بزرگ‌تر از اندازهٔ روا هستند.", many: "دست‌کم ۵ پرونده در هر بار.", submit: "فرستادن", cancel: "بستن",
    sent: "رسید. سپاس! پس از خواندن، وضعیتش را در فهرست زیر می‌بینید.",
    mine: "فرستاده‌های شما", none: "هنوز چیزی نفرستاده‌اید.", st: { "new": "در انتظار خواندن", accepted: "پذیرفته شد", refused: "پذیرفته نشد" },
    k: { edit: "درستی", "new": "نوشتار تازه", files: "پرونده" }, nfiles: function (n) { return n.toLocaleString("fa-IR") + " پرونده"; }, reply: "پاسخ ما",
    out: "بیرون رفتن از این مرورگر", del: "پاک کردن نام‌نویسی و همهٔ فرستاده‌هایم",
    delQ: "نام‌نویسی شما و همهٔ آنچه فرستاده‌اید برای همیشه پاک شود؟ این کار بازگشت‌پذیر نیست.", deleted: "نام‌نویسی شما و فرستاده‌هایتان پاک شد.",
    date: function (t) { return new Date(t).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" }); }
  } : {
    regH: "Register as a contributor", regP: "Write a few lines about yourself and what you would like to add or correct. Once we have read it, we send a sign-in link to your email.",
    name: "Your name", nameH: "The name you are known by", email: "Email", emailH: "Only for your sign-in link and our answers; never shown",
    about: "About you, and what you would like to do", aboutH: "For example: a language or dialect you know, books you have, parts of the site you would like to work on",
    langs: "Languages and dialects you know", areas: "Fields you know well (optional)", link: "A link to your page or work (optional)",
    consent: "I agree that my name, email and what I send are kept, as described above.", send: "Send registration",
    have: "Already have a sign-in link?", haveP: "If it opened in another browser, paste it here.", paste: "Sign-in link", go: "Sign in",
    thanks: "Thank you! Your registration has arrived.", thanksP: "We will read it and send a sign-in link to your email. This is done by hand, so it may take a few days.",
    again: "Another registration", sending: "Sending…", fail: "It could not be sent: ", off: "This is not available right now. Please try again a little later.",
    bad: "This sign-in link is no longer valid. If you think this is a mistake, tell us in the discussion at the foot of the page.",
    hi: function (n) { return "Welcome, " + n; }, hiP: "Everything you send is read, and checked against its source, before it goes on the site.",
    kEdit: "Suggest a change to an article", kNew: "Propose a new article", kFiles: "Send files",
    kEditP: "Quote the sentence or passage to change, and give your version.", kNewP: "Something the site does not cover yet, with its sources.", kFilesP: "A book or scan, pictures, or recordings of speakers.",
    title: "Article", url: "Link to the page (optional)", orig: "The text as it is now (what should change)", text: "Your version", textNew: "The article",
    note: "Sources and reason", noteH: "A book and page, or a link: we cannot take anything without a source", noteF: "What are these files? Where do they come from, and under what licence?",
    files: "Files (optional)", filesF: "Files", filesH: "PDF, pictures (JPEG, PNG, WebP), plain text, or sound (MP3, OGG, WAV, FLAC, M4A); up to 5 files, 15 MB each and 20 MB in all",
    big: "The files are larger than allowed.", many: "At most 5 files at a time.", submit: "Send", cancel: "Close",
    sent: "Received, thank you! Once we have read it, you will see what became of it in the list below.",
    mine: "What you have sent", none: "Nothing sent yet.", st: { "new": "waiting to be read", accepted: "accepted", refused: "not taken" },
    k: { edit: "change", "new": "new article", files: "files" }, nfiles: function (n) { return n + (n === 1 ? " file" : " files"); }, reply: "Our answer",
    out: "Sign out in this browser", del: "Delete my registration and everything I sent",
    delQ: "Delete your registration and everything you have sent, for good? This cannot be undone.", deleted: "Your registration and everything you sent have been deleted.",
    date: function (t) { return new Date(t).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" }); }
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var get = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var put = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  function call(method, path, data) {
    var h = {}; if (data) h["Content-Type"] = "application/json"; var k = get(KEY); if (k) h["X-Contrib-Key"] = k;
    return fetch(API + path, { method: method, headers: h, body: data ? JSON.stringify(data) : undefined, cache: "no-store" }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || ("" + r.status)); e.status = r.status; throw e; } return d; });
    });
  }
  var field = function (lab, html, help) { return '<label class="ct-f"><span>' + lab + '</span>' + html + (help ? '<small>' + help + '</small>' : '') + '</label>'; };

  /* the key from a sign-in link: keep it, and take it out of the address bar */
  function takeKey(s) { var m = /key=([A-Za-z0-9_\-]{24,})/.exec(s || ""); return m ? m[1] : ""; }
  var fromHash = takeKey(location.hash);
  if (fromHash) { put(KEY, fromHash); put(APPLIED, ""); history.replaceState(null, "", location.pathname + location.search); }

  /* ---------- not signed in ---------- */
  function register(msg) {
    if (get(APPLIED) && !msg) return thanks();
    app.innerHTML = (msg ? '<p class="ct-msg ct-warn">' + esc(msg) + '</p>' : '') +
      '<div class="ct-grid"><form class="ct-card ct-reg" novalidate><h2>' + T.regH + '</h2><p class="ct-p">' + T.regP + '</p>' +
      field(T.name, '<input name="name" maxlength="80" autocomplete="name" required>', T.nameH) +
      field(T.email, '<input name="email" type="email" maxlength="200" autocomplete="email" dir="ltr" required>', T.emailH) +
      field(T.about, '<textarea name="about" rows="5" maxlength="3000" required></textarea>', T.aboutH) +
      field(T.langs, '<input name="langs" maxlength="300">') + field(T.areas, '<input name="areas" maxlength="300">') +
      field(T.link, '<input name="link" maxlength="300" dir="ltr" inputmode="url">') +
      '<label class="ct-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<label class="ct-check"><input type="checkbox" name="consent" required> <span>' + T.consent + '</span></label>' +
      '<div class="ct-row"><button class="btn primary" type="submit">' + T.send + '</button><small class="ct-out" role="status"></small></div></form>' +
      '<form class="ct-card ct-have"><h2>' + T.have + '</h2><p class="ct-p">' + T.haveP + '</p>' +
      field(T.paste, '<input name="link" dir="ltr" autocomplete="off">') + '<div class="ct-row"><button class="btn" type="submit">' + T.go + '</button></div></form></div>';
    var f = app.querySelector(".ct-reg"), t0 = 0;
    f.addEventListener("focusin", function () { if (!t0) t0 = Date.now(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var out = f.querySelector(".ct-out"), b = f.querySelector("button"), v = function (n) { return f.elements[n].value.trim(); };
      b.disabled = true; out.textContent = T.sending;
      call("POST", "/apply", { name: v("name"), email: v("email"), about: v("about"), langs: v("langs"), areas: v("areas"), link: v("link"),
        hp: v("website"), consent: f.elements.consent.checked, ms: t0 ? Date.now() - t0 : 0 })
        .then(function () { put(APPLIED, String(Date.now())); thanks(); }, function (er) { out.textContent = er.status ? T.fail + er.message : T.off; b.disabled = false; });
    });
    app.querySelector(".ct-have").addEventListener("submit", function (e) {
      e.preventDefault(); var k = takeKey(e.target.elements.link.value) || e.target.elements.link.value.trim();
      if (k.length >= 24) { put(KEY, k); start(); }
    });
  }
  function thanks() {
    app.innerHTML = '<div class="ct-card ct-done"><h2>' + T.thanks + '</h2><p class="ct-p">' + T.thanksP + '</p>' +
      '<div class="ct-row"><button class="btn" type="button">' + T.again + '</button></div></div>';
    app.querySelector("button").onclick = function () { put(APPLIED, ""); register(); };
  }

  /* ---------- signed in ---------- */
  var q = new URLSearchParams(location.search);
  function home(me, note) {
    var it = me.items || [];
    app.innerHTML = '<div class="ct-card ct-me"><h2>' + esc(T.hi(me.name)) + '</h2><p class="ct-p">' + T.hiP + '</p>' +
      (note ? '<p class="ct-msg ct-ok">' + esc(note) + '</p>' : '') +
      '<div class="ct-kinds">' + [["edit", T.kEdit, T.kEditP], ["new", T.kNew, T.kNewP], ["files", T.kFiles, T.kFilesP]].map(function (k) {
        return '<button type="button" class="ct-kind" data-k="' + k[0] + '"><b>' + k[1] + '</b><span>' + k[2] + '</span></button>';
      }).join("") + '</div><div class="ct-form-host"></div></div>' +
      '<section class="ct-card"><h2>' + T.mine + '</h2>' + (it.length ? '<ol class="ct-list">' + it.map(function (i) {
        return '<li><div class="ct-li-h"><span class="ct-st ct-st-' + esc(i.state) + '">' + (T.st[i.state] || esc(i.state)) + '</span><b>' + esc(i.title || T.k[i.kind]) + '</b>' +
          '<small>' + T.k[i.kind] + (i.files ? " · " + T.nfiles(i.files) : "") + " · " + T.date(i.t) + '</small></div>' +
          (i.reply ? '<p class="ct-reply"><b>' + T.reply + ':</b> ' + esc(i.reply) + '</p>' : '') + '</li>';
      }).join("") + '</ol>' : '<p class="ct-p">' + T.none + '</p>') + '</section>' +
      '<div class="ct-end"><button type="button" class="ct-link" data-a="out">' + T.out + '</button><button type="button" class="ct-link ct-danger" data-a="del">' + T.del + '</button></div>';
    app.querySelectorAll(".ct-kind").forEach(function (b) { b.onclick = function () { form(b.getAttribute("data-k")); }; });
    app.querySelector('[data-a="out"]').onclick = function () { put(KEY, ""); register(); };
    app.querySelector('[data-a="del"]').onclick = function () {
      if (!window.confirm(T.delQ)) return;
      call("DELETE", "/me").then(function () { put(KEY, ""); app.innerHTML = '<p class="ct-msg ct-ok">' + T.deleted + '</p>'; }, function (er) { window.alert(T.fail + er.message); });
    };
    if (!note && (q.get("title") || q.get("url"))) form("edit", true);
  }
  function form(kind, prefill) {
    var host = app.querySelector(".ct-form-host");
    app.querySelectorAll(".ct-kind").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-k") === kind); });
    var title = prefill ? (q.get("title") || "") : "", url = prefill ? (q.get("url") || "") : "";
    host.innerHTML = '<form class="ct-send" novalidate>' +
      (kind !== "files" ? field(T.title, '<input name="title" maxlength="300" required value="' + esc(title) + '">') : '') +
      (kind === "edit" ? field(T.url, '<input name="url" maxlength="600" dir="ltr" value="' + esc(url) + '">') + field(T.orig, '<textarea name="original" rows="4" maxlength="20000"></textarea>') : '') +
      (kind !== "files" ? field(kind === "new" ? T.textNew : T.text, '<textarea name="text" rows="' + (kind === "new" ? 12 : 5) + '" required></textarea>') : '') +
      field(kind === "files" ? T.noteF : T.note, '<textarea name="note" rows="3" maxlength="6000"' + (kind === "files" ? "" : " required") + '></textarea>', kind === "files" ? "" : T.noteH) +
      field(kind === "files" ? T.filesF : T.files, '<input name="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.mp3,.ogg,.opus,.wav,.flac,.m4a">', T.filesH) +
      '<div class="ct-row"><button class="btn primary" type="submit">' + T.submit + '</button><button class="btn" type="button" data-a="x">' + T.cancel + '</button><small class="ct-out" role="status"></small></div></form>';
    var f = host.querySelector("form"), out = f.querySelector(".ct-out");
    f.querySelector('[data-a="x"]').onclick = function () { host.innerHTML = ""; app.querySelectorAll(".ct-kind").forEach(function (b) { b.classList.remove("is-on"); }); };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var fl = [].slice.call(f.elements.files.files || []), all = 0;
      if (fl.length > MAX_FILES) { out.textContent = T.many; return; }
      for (var i = 0; i < fl.length; i++) { all += fl[i].size; if (fl[i].size > MAX_FILE || all > MAX_ALL) { out.textContent = T.big; return; } }
      var b = f.querySelector('button[type="submit"]'); b.disabled = true; out.textContent = T.sending;
      var v = function (n) { return f.elements[n] ? f.elements[n].value.trim() : ""; };
      Promise.all(fl.map(read)).then(function (files) {
        return call("POST", "/items", { kind: kind, page: prefill ? (q.get("page") || "") : "", title: v("title"), url: v("url"), original: v("original"), text: v("text"), note: v("note"), files: files });
      }).then(function () { if (prefill) history.replaceState(null, "", location.pathname); q = new URLSearchParams(""); return start(T.sent); },
              function (er) { out.textContent = er.status ? T.fail + er.message : T.off; b.disabled = false; });
    });
    f.querySelector("input,textarea").focus();
  }
  function read(file) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok({ name: file.name, data: String(r.result).split(",")[1] || "" }); };
      r.onerror = no; r.readAsDataURL(file);
    });
  }

  function start(note) {
    if (!get(KEY)) return register();
    app.innerHTML = '<p class="ct-msg">…</p>';
    return call("GET", "/me").then(function (me) { home(me, note); }, function (er) {
      if (er.status === 401) { put(KEY, ""); register(T.bad); } else app.innerHTML = '<p class="ct-msg ct-warn">' + T.off + '</p>';
    });
  }
  start();
})();
