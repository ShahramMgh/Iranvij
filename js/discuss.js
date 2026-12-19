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
  var API = "/api/v1/comments", MINE = "hv-discuss-mine", ADMIN = "hv-comments-admin", NAME = "hv-discuss-name", HELD = "hv-discuss-held", FLAGGED = "hv-discuss-flagged";
  var fa = window.HV_LANG === "fa";
  var T = fa ? {
    h: "گفت‌وگو", lead: "دیدگاه، پرسش یا سرچشمه‌ای دارید؟ اینجا بنویسید.",
    note: "یادداشت‌ها برای همه دیده می‌شوند. با مهربانی بنویسید؛ یادداشت‌های بی‌ربط یا ناشایست پاک می‌شوند.",
    fail: "فرستادن نشد. کمی بعد دوباره بیازمایید.", busy: "یادداشت‌های زیادی از شما رسیده است؛ کمی بعد دوباره بیازمایید.", off: "گفت‌وگو اکنون در دسترس نیست.", sending: "در حال فرستادن…",
    name: "نام شما", text: "یادداشت شما", post: "فرستادن", none: "هنوز یادداشتی نیست. نخستین نفر باشید.",
    del: "پاک کردن", guest: "مهمان", count: function (n) { return n.toLocaleString("fa-IR") + " یادداشت"; },
    held: "یادداشت شما رسید و پس از نگاه گرداننده نشان داده می‌شود.", heldTag: "در انتظار بررسی",
    spam: "این یادداشت مانند آگهی به نظر می‌رسد و فرستاده نشد. اگر آگهی نیست، آن را بی‌پیوند بنویسید.",
    flag: "گزارش", flagT: "گزارش یادداشت ناشایست یا آگهی", flagged: "گزارش شد، سپاس",
    edit: "می‌خواهید چیزی در این برگه را درست کنید یا بیفزایید؟", editA: "پیشنهاد دگرگونی ←"
  } : {
    h: "Discussion", lead: "A comment, a question or a source to add? Write it here.",
    note: "Posts are public. Please be kind; off-topic or abusive posts are removed.",
    fail: "Your post could not be sent. Please try again in a moment.", busy: "Many posts have come from you; please try again later.", off: "The discussion is not available right now.", sending: "Sending…",
    name: "Your name", text: "Your comment", post: "Post", none: "No comments yet. Be the first.",
    del: "Delete", guest: "Guest", count: function (n) { return n + (n === 1 ? " comment" : " comments"); },
    held: "Your comment has arrived and will appear once a moderator has looked at it.", heldTag: "waiting for review",
    spam: "This looks like advertising, so it was not posted. If it is not, please write it without links.",
    flag: "Report", flagT: "Report an abusive post or advertising", flagged: "Reported, thank you",
    edit: "Want to correct or add to this page?", editA: "Suggest a change →"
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
        .then(function (d) {
          var m = mine(); m[d.post.id] = d.token; try { localStorage.setItem(MINE, JSON.stringify(m)); } catch (e) {}
          if (d.post.st === "held") { var h = json(HELD, {}); h[d.post.id] = d.post; try { localStorage.setItem(HELD, JSON.stringify(h)); } catch (e) {} }
          return d.post;
        });
    },
    flag: function (id) {
      return fetch(API + "/" + encodeURIComponent(id) + "/flag", { method: "POST" }).then(function () {
        var f = json(FLAGGED, {}); f[id] = Date.now(); try { localStorage.setItem(FLAGGED, JSON.stringify(f)); } catch (e) {}
      });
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
      '<div class="hvd-row"><button class="btn primary hvd-post" type="submit">' + T.post + '</button><small class="hvd-note" aria-live="polite">' + T.note + '</small></div></form>' +
      '<p class="hvd-edit">' + T.edit + ' <a class="hvd-edit-a" href="#">' + T.editA + '</a></p>';
    host.appendChild(sec);
    var list = sec.querySelector(".hvd-list"), n = sec.querySelector(".hvd-n");
    /* the "suggest a change" link: opens contribute.html with this page already named */
    sec.querySelector(".hvd-edit-a").addEventListener("click", function (e) {
      e.preventDefault();
      var h1 = document.querySelector("#fullpage .fp-doc h1, #fullpage .fp-doc h2, main h1, header h1"), ttl = (h1 && (h1.innerText || "").trim().split("\n")[0].trim()) || document.title.split(" — ")[0];
      var qs = "page=" + encodeURIComponent(key) + "&title=" + encodeURIComponent(ttl.slice(0, 200)) + "&url=" + encodeURIComponent(location.pathname + location.search + location.hash);
      location.href = "contribute.html?" + qs + (fa ? "&lang=fa" : "");
    });
    sec.querySelector(".hvd-form").addEventListener("focusin", function () { if (!t0) t0 = Date.now(); });
    function draw() {
      STORE.list(key).catch(function () { n.textContent = ""; list.innerHTML = '<li class="hvd-empty">' + T.off + '</li>'; return null; }).then(function (ps) {
        if (!ps) return;
        var my = mine(), adm = !!admin(), fl = json(FLAGGED, {});
        /* the writer's own posts that wait for the moderator: shown to them only, until they appear or a month has passed */
        var held = json(HELD, {}), shownIds = {}, waiting = [];
        ps.forEach(function (p) { shownIds[p.id] = 1; });
        Object.keys(held).forEach(function (id) {
          var h = held[id];
          if (shownIds[id] || !my[id] || Date.now() - h.t > 30 * 864e5) delete held[id]; else if (h.page === key) waiting.push(h);
        });
        try { localStorage.setItem(HELD, JSON.stringify(held)); } catch (e) {}
        n.textContent = ps.length ? T.count(ps.length) : "";
        var all = ps.concat(waiting.map(function (h) { h.wait = 1; return h; }));
        list.innerHTML = all.length ? all.map(function (p) {
          var own = adm || !!my[p.id];
          return '<li class="hvd-post-item' + (p.wait ? ' hvd-waiting' : '') + '"><div class="hvd-meta"><b>' + esc(p.author || T.guest) + '</b> · <time>' + when(p.t) + '</time>' +
            (p.wait ? ' <span class="hvd-tag">' + T.heldTag + '</span>' : '') +
            (own ? ' <button type="button" class="hvd-del" data-id="' + esc(p.id) + '">' + T.del + '</button>' :
              fl[p.id] ? ' <span class="hvd-flagged">' + T.flagged + '</span>' : ' <button type="button" class="hvd-flag" data-id="' + esc(p.id) + '" title="' + T.flagT + '">' + T.flag + '</button>') + '</div>' +
            '<p class="hvd-body" dir="auto">' + esc(p.text).replace(/\n/g, "<br>") + '</p></li>';
        }).join("") : '<li class="hvd-empty">' + T.none + '</li>';
      });
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest(".hvd-del"); if (b) STORE.remove(key, b.getAttribute("data-id")).then(draw);
      var f = e.target.closest(".hvd-flag"); if (f && STORE.flag) { f.disabled = true; STORE.flag(f.getAttribute("data-id")).then(draw, function () { f.disabled = false; }); }
    });
    sec.querySelector(".hvd-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var ta = sec.querySelector(".hvd-text"), txt = ta.value.trim(); if (!txt) return;
      var nm = sec.querySelector(".hvd-name"), author = (nm && nm.value.trim()) || "";
      var btn = sec.querySelector(".hvd-post"), note = sec.querySelector(".hvd-note");
      if (nm) try { localStorage.setItem(NAME, author); } catch (e2) {}
      btn.disabled = true; note.textContent = T.sending;
      STORE.add(key, { author: author, text: txt, hp: sec.querySelector(".hvd-site").value, ms: t0 ? Date.now() - t0 : 0 })
        .then(function (p) { ta.value = ""; note.textContent = p && p.st === "held" ? T.held : T.note; draw(); },
              function (er) { note.textContent = er.status === 429 ? T.busy : er.status === 422 ? T.spam : T.fail; })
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
