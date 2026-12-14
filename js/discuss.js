/* ============================================================
   histoviz — page discussions.
   Adds a "Discussion" section to the end of every page: each atlas full
   page (#full=, #kingdom=, #topic=, #people=, #year=) and each static page
   (before its footer). Posts are shared through the comments service
   (tools/comments-server.js, at /api/v1/comments). The browser keeps the
   delete token of each post it wrote (localStorage "hv-discuss-mine"), so a
   writer can delete their own posts; with the admin token saved in
   localStorage "hv-comments-admin" every post can be deleted.
   A post: { id, author, text, t (ms since 1970) }.
   ============================================================ */
(function () {
  "use strict";
  var API = "/api/v1/comments", MINE = "hv-discuss-mine", ADMIN = "hv-comments-admin", NAME = "hv-discuss-name";
  var fa = window.HV_LANG === "fa";
  var T = fa ? {
    h: "گفت‌وگو", lead: "دیدگاه، پرسش یا سرچشمه‌ای دارید؟ اینجا بنویسید.",
    note: "یادداشت‌ها برای همه دیده می‌شوند. با مهربانی بنویسید؛ یادداشت‌های بی‌ربط یا ناشایست پاک می‌شوند.",
    fail: "فرستادن نشد. کمی بعد دوباره بیازمایید.", busy: "یادداشت‌های زیادی از شما رسیده است؛ کمی بعد دوباره بیازمایید.", off: "گفت‌وگو اکنون در دسترس نیست.", sending: "در حال فرستادن…",
    name: "نام شما", text: "یادداشت شما", post: "فرستادن", none: "هنوز یادداشتی نیست. نخستین نفر باشید.",
    del: "پاک کردن", guest: "مهمان", count: function (n) { return n.toLocaleString("fa-IR") + " یادداشت"; }
  } : {
    h: "Discussion", lead: "A comment, a question or a source to add? Write it here.",
    note: "Posts are public. Please be kind; off-topic or abusive posts are removed.",
    fail: "Your post could not be sent. Please try again in a moment.", busy: "Many posts have come from you; please try again later.", off: "The discussion is not available right now.", sending: "Sending…",
    name: "Your name", text: "Your comment", post: "Post", none: "No comments yet. Be the first.",
    del: "Delete", guest: "Guest", count: function (n) { return n + (n === 1 ? " comment" : " comments"); }
  };
  var json = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } };
  var mine = function () { return json(MINE, {}); };
  var admin = function () { try { return localStorage.getItem(ADMIN) || ""; } catch (e) { return ""; } };
  var STORE = {
    list: function (key) {
      return fetch(API + "?page=" + encodeURIComponent(key), { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { return d.posts || []; });
    },
    add: function (key, p) {
      return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ page: key, author: p.author, text: p.text, hp: p.hp, ms: p.ms }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || r.status); e.status = r.status; throw e; } return d; }); })
        .then(function (d) { var m = mine(); m[d.post.id] = d.token; try { localStorage.setItem(MINE, JSON.stringify(m)); } catch (e) {} return d.post; });
    },
    remove: function (key, id) {
      var h = {}, t = mine()[id], a = admin();
      if (t) h["X-Delete-Token"] = t; if (a) h.Authorization = "Bearer " + a;
      return fetch(API + "/" + encodeURIComponent(id), { method: "DELETE", headers: h }).then(function (r) {
        if (r.ok || r.status === 404) { var m = mine(); delete m[id]; try { localStorage.setItem(MINE, JSON.stringify(m)); } catch (e) {} }
      });
    }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var when = function (t) { return new Date(t).toLocaleDateString(fa ? "fa-IR" : "en-GB", { year: "numeric", month: "long", day: "numeric" }); };

  function mount(host, key) {
    if (!host || host.querySelector(":scope > .hv-discuss")) return;
    var sec = document.createElement("section");
    sec.className = "hv-discuss no-i18n"; sec.setAttribute("aria-labelledby", "hvd-h-" + key.replace(/\W/g, ""));
    var saved = "", t0 = 0; try { saved = localStorage.getItem(NAME) || ""; } catch (e) {}
    sec.innerHTML = '<h3 class="fp-h hvd-h" id="hvd-h-' + key.replace(/\W/g, "") + '">' + T.h + ' <span class="fp-hcount hvd-n"></span></h3>' +
      '<p class="hvd-lead">' + T.lead + '</p><ol class="hvd-list"></ol>' +
      '<form class="hvd-form">' +
      '<label class="hvd-lab">' + T.name + '<input class="hvd-name" maxlength="60" autocomplete="nickname" value="' + esc(saved) + '"></label>' +
      '<label class="hvd-hp" aria-hidden="true">Website<input class="hvd-site" tabindex="-1" autocomplete="off"></label>' +
      '<label class="hvd-lab">' + T.text + '<textarea class="hvd-text" rows="3" maxlength="4000" required></textarea></label>' +
      '<div class="hvd-row"><button class="btn primary hvd-post" type="submit">' + T.post + '</button><small class="hvd-note" aria-live="polite">' + T.note + '</small></div></form>';
    host.appendChild(sec);
    var list = sec.querySelector(".hvd-list"), n = sec.querySelector(".hvd-n");
    sec.querySelector(".hvd-form").addEventListener("focusin", function () { if (!t0) t0 = Date.now(); });
    function draw() {
      STORE.list(key).catch(function () { n.textContent = ""; list.innerHTML = '<li class="hvd-empty">' + T.off + '</li>'; return null; }).then(function (ps) {
        if (!ps) return;
        var my = mine(), adm = !!admin();
        n.textContent = ps.length ? T.count(ps.length) : "";
        list.innerHTML = ps.length ? ps.map(function (p) {
          var own = adm || !!my[p.id];
          return '<li class="hvd-post-item"><div class="hvd-meta"><b>' + esc(p.author || T.guest) + '</b> · <time>' + when(p.t) + '</time>' +
            (own ? ' <button type="button" class="hvd-del" data-id="' + esc(p.id) + '">' + T.del + '</button>' : '') + '</div>' +
            '<p class="hvd-body" dir="auto">' + esc(p.text).replace(/\n/g, "<br>") + '</p></li>';
        }).join("") : '<li class="hvd-empty">' + T.none + '</li>';
      });
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest(".hvd-del"); if (b) STORE.remove(key, b.getAttribute("data-id")).then(draw);
    });
    sec.querySelector(".hvd-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var ta = sec.querySelector(".hvd-text"), txt = ta.value.trim(); if (!txt) return;
      var nm = sec.querySelector(".hvd-name"), author = (nm && nm.value.trim()) || "";
      var btn = sec.querySelector(".hvd-post"), note = sec.querySelector(".hvd-note");
      if (nm) try { localStorage.setItem(NAME, author); } catch (e2) {}
      btn.disabled = true; note.textContent = T.sending;
      STORE.add(key, { author: author, text: txt, hp: sec.querySelector(".hvd-site").value, ms: t0 ? Date.now() - t0 : 0 })
        .then(function () { ta.value = ""; note.textContent = T.note; draw(); },
              function (er) { note.textContent = er.status === 429 ? T.busy : T.fail; })
        .then(function () { btn.disabled = false; });
    });
    draw();
  }

  /* atlas full pages: the page key is the hash that opened the page */
  function pageKey() {
    var m = /(full|kingdom|topic|people|year)=([^&]+)/.exec(location.hash || "");
    return m ? m[1] + ":" + decodeURIComponent(m[2]) : null;
  }
  function scan() {
    var doc = document.querySelector("#fullpage .fp-doc"), k = pageKey();
    if (doc && k) mount(doc, k);
  }
  var fp = document.getElementById("fullpage");
  if (fp) { new MutationObserver(scan).observe(fp, { childList: true }); scan(); }
  else {
    /* static pages: one discussion per page, placed before the footer */
    var go = function () {
      var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html?$/, "") || "index";
      var qp = new URLSearchParams(location.search), id = qp.get("id") || qp.get("w") || qp.get("root");   // template pages (belief.html?id=…, etymology-word.html?w=…): one discussion per item
      if (id) page += ":" + id;
      var foot = document.querySelector("body > footer");
      var wrap = document.createElement("div"); wrap.className = "wrap hvd-wrap";
      if (foot) foot.parentNode.insertBefore(wrap, foot); else document.body.appendChild(wrap);
      mount(wrap, "page:" + page);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
  window.HVDiscuss = { mount: mount, setStore: function (s) { STORE = s; } };
})();
