/* ============================================================
   histoviz — page discussions.
   Adds a "Discussion" section to the end of every page: each atlas full
   page (#full=, #kingdom=, #topic=, #people=, #year=) and each static page
   (before its footer). Posts are kept in this browser (localStorage
   "hv-discuss") until a shared service is connected: replace STORE with an
   object offering list(key) → Promise<posts>, add(key, post) → Promise and
   remove(key, id) → Promise, and nothing else changes.
   A post: { id, author, text, t (ms since 1970) }.
   ============================================================ */
(function () {
  "use strict";
  var LS = "hv-discuss", NAME = "hv-discuss-name";
  var fa = window.HV_LANG === "fa";
  var T = fa ? {
    h: "گفت‌وگو", lead: "دیدگاه، پرسش یا سرچشمه‌ای دارید؟ اینجا بنویسید.",
    note: "یادداشت‌ها فعلاً تنها در همین مرورگر نگه داشته می‌شوند؛ گفت‌وگوی همگانی به‌زودی راه می‌افتد.",
    name: "نام شما", text: "یادداشت شما", post: "فرستادن", none: "هنوز یادداشتی نیست. نخستین نفر باشید.",
    del: "پاک کردن", guest: "مهمان", count: function (n) { return n.toLocaleString("fa-IR") + " یادداشت"; }
  } : {
    h: "Discussion", lead: "A comment, a question or a source to add? Write it here.",
    note: "Posts are kept in this browser for now; shared discussion is coming.",
    name: "Your name", text: "Your comment", post: "Post", none: "No comments yet. Be the first.",
    del: "Delete", guest: "Guest", count: function (n) { return n + (n === 1 ? " comment" : " comments"); }
  };
  var read = function () { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } };
  var STORE = {
    list: function (key) { return Promise.resolve((read()[key] || []).slice()); },
    add: function (key, p) { var all = read(); (all[key] = all[key] || []).push(p); try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {} return Promise.resolve(); },
    remove: function (key, id) { var all = read(); all[key] = (all[key] || []).filter(function (p) { return p.id !== id; }); try { localStorage.setItem(LS, JSON.stringify(all)); } catch (e) {} return Promise.resolve(); }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var me = function () { var s = null; try { s = localStorage.getItem("hv-session"); } catch (e) {} return s; };
  var when = function (t) { return new Date(t).toLocaleDateString(fa ? "fa-IR" : "en-GB", { year: "numeric", month: "long", day: "numeric" }); };

  function mount(host, key) {
    if (!host || host.querySelector(":scope > .hv-discuss")) return;
    var sec = document.createElement("section");
    sec.className = "hv-discuss no-i18n"; sec.setAttribute("aria-labelledby", "hvd-h-" + key.replace(/\W/g, ""));
    var who = me(), saved = ""; try { saved = localStorage.getItem(NAME) || ""; } catch (e) {}
    sec.innerHTML = '<h3 class="fp-h hvd-h" id="hvd-h-' + key.replace(/\W/g, "") + '">' + T.h + ' <span class="fp-hcount hvd-n"></span></h3>' +
      '<p class="hvd-lead">' + T.lead + '</p><ol class="hvd-list"></ol>' +
      '<form class="hvd-form">' +
      (who ? '' : '<label class="hvd-lab">' + T.name + '<input class="hvd-name" maxlength="60" autocomplete="nickname" value="' + esc(saved) + '"></label>') +
      '<label class="hvd-lab">' + T.text + '<textarea class="hvd-text" rows="3" maxlength="4000" required></textarea></label>' +
      '<div class="hvd-row"><button class="btn primary hvd-post" type="submit">' + T.post + '</button><small class="hvd-note">' + T.note + '</small></div></form>';
    host.appendChild(sec);
    var list = sec.querySelector(".hvd-list"), n = sec.querySelector(".hvd-n");
    function draw() {
      STORE.list(key).then(function (ps) {
        n.textContent = ps.length ? T.count(ps.length) : "";
        list.innerHTML = ps.length ? ps.map(function (p) {
          var mine = (who && p.author === who) || (!who && p.local);
          return '<li class="hvd-post-item"><div class="hvd-meta"><b>' + esc(p.author || T.guest) + '</b> · <time>' + when(p.t) + '</time>' +
            (mine ? ' <button type="button" class="hvd-del" data-id="' + esc(p.id) + '">' + T.del + '</button>' : '') + '</div>' +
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
      var nm = sec.querySelector(".hvd-name"), author = who || (nm && nm.value.trim()) || "";
      if (nm) try { localStorage.setItem(NAME, nm.value.trim()); } catch (e2) {}
      STORE.add(key, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), author: author, text: txt, t: Date.now(), local: true })
        .then(function () { ta.value = ""; draw(); });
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
      var id = new URLSearchParams(location.search).get("id");   // template pages (belief.html?id=…): one discussion per item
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
