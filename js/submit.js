/* ============================================================
   histoviz — the "send us a source" form (sources.html#send).
   Posts to tools/submit-server.js at /api/v1/submit. The checks here only
   spare the sender a wasted upload; the server makes the real ones, and
   every file waits there until a person has looked at it.
   ============================================================ */
(function () {
  "use strict";
  var box = document.getElementById("send"); if (!box) return;
  var fa = window.HV_LANG === "fa", t0 = Date.now();
  var MAX_FILE = 15 * 1024 * 1024, MAX_ALL = 20 * 1024 * 1024, OK = /\.(pdf|jpe?g|png|webp|txt)$/i;
  var T = fa ? {
    h: "سرچشمه‌ای دارید؟ برای ما بفرستید",
    lead: "کتاب، واژه‌نامه، فهرست واژه، یادداشت‌های خودتان یا عکس برگ‌ها: هر چه دربارهٔ زبان‌ها و گویش‌های ایران دارید. پیش از آنکه چیزی به اطلس راه یابد، یک نفر آن را می‌خواند و با سرچشمه می‌سنجد؛ آنچه فرستاده می‌شود هرگز خودبه‌خود در تارنما دیده نمی‌شود.",
    kind: "این چیست؟", kinds: { book: "کتاب یا واژه‌نامهٔ چاپی", wordlist: "فهرست واژه", "recording-notes": "یادداشت از گویشوران", article: "مقاله یا پایان‌نامه", map: "نقشه", other: "چیز دیگر" },
    title: "نام کتاب یا یک نام کوتاه برای آن", dialect: "دربارهٔ کدام زبان یا گویش؟", author: "نویسنده یا گردآورنده", year: "سال چاپ",
    origin: "از کجا آمده است؟", originPh: "برای نمونه: کتاب چاپ‌شده‌ای که دارم؛ از پدربزرگم در روستای …؛ یادداشت‌های خودم",
    files: "پرونده‌ها", filesNote: "PDF، عکس (JPEG، PNG، WebP) یا متن ساده؛ تا ۳ پرونده، هر یک تا ۱۵ و روی هم تا ۲۰ مگابایت.", drop: "پرونده‌ها را اینجا رها کنید یا برای گزینش کلیک کنید",
    text: "یا واژه‌ها را همین‌جا بنویسید", textPh: "هر واژه در یک سطر: واژه = معنی (و اگر می‌دانید، تلفظ)",
    note: "یادداشت برای ما", name: "نام شما (اگر می‌خواهید در سپاس‌نامه بیاید)", contact: "راه تماس (اختیاری، دیده نمی‌شود)",
    rights: "این را خودم نوشته یا گرد آورده‌ام، یا برگ‌هایی از کتابی چاپ‌شده است که می‌خواهید فقط برای پژوهش بخوانید. می‌دانم که از کتاب‌های چاپی تنها واژه‌ها با نام سرچشمه منتشر می‌شوند، نه متن کتاب.",
    send: "فرستادن", sending: "در حال فرستادن…", done: "رسید. سپاس! شمارهٔ پیگیری: ", again: "فرستادن سرچشمهٔ دیگر",
    eType: "این گونه پرونده پذیرفته نمی‌شود: ", eBig: "این پرونده از ۱۵ مگابایت بزرگ‌تر است: ", eAll: "پرونده‌ها روی هم از ۲۰ مگابایت بیشترند.", eMany: "دست‌کم ۳ پرونده.",
    eNeed: "یک پرونده بگذارید یا واژه‌ها را بنویسید.", eFail: "فرستادن نشد: ", remove: "برداشتن", prefill: "برای این کتاب: "
  } : {
    h: "Have a source? Send it to us",
    lead: "A book, a dictionary, a word list, your own notes or photos of pages: anything about the languages and dialects of Iran. Before anything reaches the atlas, a person reads it and checks it against its source; nothing you send is ever shown on the site by itself.",
    kind: "What is it?", kinds: { book: "a printed book or dictionary", wordlist: "a word list", "recording-notes": "notes from speakers", article: "an article or thesis", map: "a map", other: "something else" },
    title: "Title of the book, or a short name for it", dialect: "Which language or dialect is it about?", author: "Author or collector", year: "Year printed",
    origin: "Where does it come from?", originPh: "e.g. a printed book I own; from my grandfather in the village of …; my own notes",
    files: "Files", filesNote: "PDF, photos (JPEG, PNG, WebP) or plain text; up to 3 files, 15 MB each and 20 MB in all.", drop: "Drop the files here, or click to choose",
    text: "Or write the words here", textPh: "one word a line: word = meaning (and the pronunciation if you know it)",
    note: "A note for us", name: "Your name (if you would like to be thanked)", contact: "How to reach you (optional, never shown)",
    rights: "I wrote or gathered this myself, or these are pages of a printed book that you will read for research only. I understand that from printed books only the words are published, with the name of the source, never the text of the book.",
    send: "Send", sending: "Sending…", done: "Received. Thank you! Reference: ", again: "Send another source",
    eType: "This kind of file is not accepted: ", eBig: "This file is larger than 15 MB: ", eAll: "The files come to more than 20 MB.", eMany: "At most 3 files.",
    eNeed: "Attach a file or write the words.", eFail: "Could not send: ", remove: "remove", prefill: "For this book: "
  };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var mb = function (n) { return (n / 1048576).toFixed(1) + " MB"; };
  var fld = function (id, label, input) { return '<label class="sb-f" for="' + id + '"><span>' + label + '</span>' + input + '</label>'; };

  box.innerHTML = '<h2 class="sr-h">' + T.h + '</h2><p class="sr-lead">' + T.lead + '</p>' +
    '<form class="sb-form" novalidate>' +
    '<p class="sb-pre" hidden></p>' +
    '<div class="sb-row">' + fld("sbKind", T.kind, '<select id="sbKind" name="kind">' + Object.keys(T.kinds).map(function (k) { return '<option value="' + k + '">' + T.kinds[k] + '</option>'; }).join("") + '</select>') +
      fld("sbDialect", T.dialect + ' *', '<input id="sbDialect" name="dialect" required maxlength="160" dir="auto">') + '</div>' +
    fld("sbTitle", T.title + ' *', '<input id="sbTitle" name="title" required maxlength="300" dir="auto">') +
    '<div class="sb-row">' + fld("sbAuthor", T.author, '<input id="sbAuthor" name="author" maxlength="200" dir="auto">') +
      fld("sbYear", T.year, '<input id="sbYear" name="year" maxlength="20" inputmode="numeric" dir="auto">') + '</div>' +
    fld("sbOrigin", T.origin, '<input id="sbOrigin" name="origin" maxlength="600" dir="auto" placeholder="' + esc(T.originPh) + '">') +
    '<div class="sb-f"><span>' + T.files + '</span><div class="sb-drop" tabindex="0" role="button">' + T.drop + '<small>' + T.filesNote + '</small></div>' +
      '<input type="file" id="sbFiles" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,application/pdf,image/jpeg,image/png,image/webp,text/plain" hidden><ul class="sb-list"></ul></div>' +
    fld("sbText", T.text, '<textarea id="sbText" name="text" rows="5" dir="auto" placeholder="' + esc(T.textPh) + '"></textarea>') +
    fld("sbNote", T.note, '<textarea id="sbNote" name="note" rows="2" maxlength="3000" dir="auto"></textarea>') +
    '<div class="sb-row">' + fld("sbName", T.name, '<input id="sbName" name="name" maxlength="80" dir="auto" autocomplete="name">') +
      fld("sbContact", T.contact, '<input id="sbContact" name="contact" maxlength="160" dir="auto">') + '</div>' +
    '<label class="sb-hp" aria-hidden="true">Website <input name="website" tabindex="-1" autocomplete="off"></label>' +
    '<label class="sb-ok"><input type="checkbox" id="sbRights"> <span>' + T.rights + '</span></label>' +
    '<p class="sb-err" role="alert" hidden></p>' +
    '<p><button class="cta primary" type="submit">' + T.send + '</button></p></form>' +
    '<div class="sb-done" hidden></div>';

  var form = box.querySelector("form"), drop = box.querySelector(".sb-drop"), input = box.querySelector("#sbFiles"), ul = box.querySelector(".sb-list"), err = box.querySelector(".sb-err"), files = [], want = "";
  var say = function (m) { err.textContent = m || ""; err.hidden = !m; };
  function add(list) {
    say("");
    Array.prototype.forEach.call(list, function (f) {
      if (!OK.test(f.name)) return say(T.eType + f.name);
      if (f.size > MAX_FILE) return say(T.eBig + f.name);
      if (files.length >= 3) return say(T.eMany);
      if (files.reduce(function (s, x) { return s + x.size; }, 0) + f.size > MAX_ALL) return say(T.eAll);
      files.push(f);
    });
    ul.innerHTML = files.map(function (f, i) { return '<li><span dir="auto">' + esc(f.name) + '</span> <i>' + mb(f.size) + '</i> <button type="button" data-i="' + i + '">' + T.remove + '</button></li>'; }).join("");
  }
  drop.addEventListener("click", function () { input.click(); });
  drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
  input.addEventListener("change", function () { add(input.files); input.value = ""; });
  ["dragenter", "dragover"].forEach(function (k) { drop.addEventListener(k, function (e) { e.preventDefault(); drop.classList.add("on"); }); });
  ["dragleave", "drop"].forEach(function (k) { drop.addEventListener(k, function (e) { e.preventDefault(); drop.classList.remove("on"); }); });
  drop.addEventListener("drop", function (e) { add(e.dataTransfer.files); });
  ul.addEventListener("click", function (e) { var b = e.target.closest("[data-i]"); if (b) { files.splice(+b.getAttribute("data-i"), 1); add([]); } });

  document.addEventListener("hv-send", function (e) {
    var d = e.detail || {};
    ["title", "author", "dialect", "year"].forEach(function (k) { form.elements[k].value = d[k] || ""; });
    form.elements.kind.value = d.kind || "book"; want = d.want || "";
    var pre = box.querySelector(".sb-pre"); pre.textContent = T.prefill + (d.title || ""); pre.hidden = false;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  var b64 = function (f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = no; r.readAsDataURL(f); }); };
  form.addEventListener("submit", function (e) {
    e.preventDefault(); say("");
    var el = form.elements, btn = form.querySelector("button[type=submit]");
    if (el.dialect.value.trim().length < 2) { el.dialect.focus(); return say(T.dialect); }
    if (el.title.value.trim().length < 3) { el.title.focus(); return say(T.title); }
    if (!files.length && el.text.value.trim().length < 20 && el.note.value.trim().length < 20) return say(T.eNeed);
    if (!box.querySelector("#sbRights").checked) return say(T.rights);
    btn.disabled = true; btn.textContent = T.sending;
    Promise.all(files.map(function (f) { return b64(f).then(function (d) { return { name: f.name, data: d }; }); })).then(function (fs) {
      return fetch("/api/v1/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        kind: el.kind.value, title: el.title.value, dialect: el.dialect.value, author: el.author.value, year: el.year.value, origin: el.origin.value,
        text: el.text.value, note: el.note.value, name: el.name.value, contact: el.contact.value, want: want,
        rights: box.querySelector("#sbRights").checked, hp: el.website.value, ms: Date.now() - t0, files: fs }) });
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); })
      .then(function (j) {
        form.hidden = true; var d = box.querySelector(".sb-done"); d.hidden = false;
        d.innerHTML = '<p>' + T.done + '<b dir="ltr">' + esc(j.id) + '</b></p><p><button type="button" class="cta ghost">' + T.again + '</button></p>';
        d.querySelector("button").onclick = function () { form.reset(); files = []; add([]); want = ""; box.querySelector(".sb-pre").hidden = true; form.hidden = false; d.hidden = true; t0 = Date.now(); };
      })
      .catch(function (x) { say(T.eFail + x.message); })
      .then(function () { btn.disabled = false; btn.textContent = T.send; });
  });
})();
// sources.html#send: the list above is drawn after the page loads, so go to the form once it is there
if (location.hash === "#send") setTimeout(function () { var s = document.getElementById("send"); if (s) s.scrollIntoView(); }, 400);
