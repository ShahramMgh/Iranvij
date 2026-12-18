/* ============================================================
   histoviz — a small support button in the corner of every page, made by the site itself: it loads nothing
   from Ko-fi, GitHub or anyone else until the reader clicks one of their links.
   It appears only after the reader has read some way down a page (or after a while on short pages), opens
   a small card with why we ask and where to give, and hides for 60 days once closed (localStorage
   "hv-give-w", kept only in the reader's browser). It sits on the side opposite the back-to-top button.
   ============================================================ */
(function () {
  "use strict";
  var KEY = "hv-give-w", DAYS = 60;
  try { var t = +localStorage.getItem(KEY); if (t && Date.now() - t < DAYS * 864e5) return; } catch (e) {}
  var fa = window.HV_LANG === "fa" || document.documentElement.lang === "fa";
  var T = fa ? {
    pill: "پشتیبانی", title: "رایگان بماند", close: "بستن",
    text: "یادگار ایران رایگان است و رایگان می‌ماند: بی‌آگهی، بی‌کوکی و بی‌ردیابی. هزینه‌هایش را تاکنون سازندگانش پرداخته‌اند. اگر برایتان ارزشمند است، می‌توانید سهیم شوید؛ هیچ ناگزیری‌ای در کار نیست.",
    kofi: "یاری در Ko-fi", gh: "GitHub Sponsors", why: "چرا و چگونه", hide: "دیگر نشان نده"
  } : {
    pill: "Support", title: "Keep it free", close: "Close",
    text: "The Iranian Heritage is free and will stay free: no ads, no cookies, no tracking. Its costs have so far been paid by the people who made it. If it matters to you, you can chip in; there is no obligation.",
    kofi: "Give on Ko-fi", gh: "GitHub Sponsors", why: "Why we ask", hide: "Don’t show again"
  };
  var css = ".hv-give{position:fixed;bottom:1.25rem;left:1.25rem;z-index:2990;font-family:var(--ui,system-ui,sans-serif)}" +
    "html[dir=rtl] .hv-give{left:auto;right:1.25rem}" +
    ".hv-give-pill{display:flex;align-items:center;gap:.4rem;padding:.5rem .85rem .5rem .6rem;border:1px solid rgba(255,255,255,.18);border-radius:999px;" +
    "background:var(--glaze,#14306a);color:var(--on-glaze,#f4efe2);font:600 .82rem/1 var(--ui,system-ui,sans-serif);cursor:pointer;" +
    "box-shadow:0 4px 14px rgba(10,20,50,.25);opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}" +
    ".hv-give.on .hv-give-pill{opacity:.94;transform:none}.hv-give-pill:hover{opacity:1}" +
    ".hv-give-pill svg{color:var(--ochre,#d9a441)}" +
    ".hv-give-card{position:absolute;bottom:3.1rem;left:0;width:18.5rem;max-width:calc(100vw - 2.5rem);padding:1rem 1.1rem .9rem;border-radius:14px;" +
    "background:var(--surface2,#fffdf7);color:var(--ink,#1c2233);border:1px solid var(--rule,#ddd3bd);border-top:4px solid var(--ochre,#d9a441);box-shadow:0 10px 30px rgba(10,20,50,.25)}" +
    "html[dir=rtl] .hv-give-card{left:auto;right:0}" +
    ".hv-give-card h3{margin:0 0 .35rem;font:600 1rem/1.3 var(--ui,system-ui,sans-serif)}" +
    ".hv-give-card p{margin:0 0 .75rem;font:400 .84rem/1.55 var(--ui,system-ui,sans-serif);color:var(--muted,#5d6478)}" +
    ".hv-give-b{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem}" +
    ".hv-give-b a{flex:1 1 auto;text-align:center;padding:.5rem .7rem;border-radius:999px;font:600 .8rem/1 var(--ui,system-ui,sans-serif);text-decoration:none}" +
    ".hv-give-kofi{background:var(--ochre,#d9a441);color:#1b1404}.hv-give-gh{background:var(--glaze,#14306a);color:var(--on-glaze,#f4efe2)}" +
    ".hv-give-b a:hover{filter:brightness(1.08)}" +
    ".hv-give-f{display:flex;justify-content:space-between;gap:.5rem;font:500 .76rem/1.2 var(--ui,system-ui,sans-serif)}" +
    ".hv-give-f a,.hv-give-f button{color:var(--muted,#5d6478);background:none;border:0;padding:0;font:inherit;cursor:pointer;text-decoration:underline}" +
    ".hv-give-x{position:absolute;top:.45rem;right:.5rem;width:1.6rem;height:1.6rem;border:0;border-radius:50%;background:none;color:var(--muted,#5d6478);font-size:1.15rem;line-height:1;cursor:pointer}" +
    "html[dir=rtl] .hv-give-x{right:auto;left:.5rem}.hv-give-x:hover{background:var(--surface,#f3eee2)}" +
    "@media print{.hv-give{display:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var heart = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.6h2c.8-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  var box = document.createElement("div");
  box.className = "hv-give";
  box.innerHTML = '<button type="button" class="hv-give-pill" aria-expanded="false" aria-controls="hvGiveCard">' + heart + T.pill + '</button>' +
    '<div class="hv-give-card" id="hvGiveCard" role="dialog" aria-label="' + T.title + '" hidden>' +
    '<button type="button" class="hv-give-x" aria-label="' + T.close + '">×</button><h3>' + T.title + '</h3><p>' + T.text + '</p>' +
    '<div class="hv-give-b"><a class="hv-give-kofi" href="https://ko-fi.com/shmgh" target="_blank" rel="noopener">' + T.kofi + '</a>' +
    '<a class="hv-give-gh" href="https://github.com/sponsors/ShahramMgh" target="_blank" rel="noopener">' + T.gh + '</a></div>' +
    '<div class="hv-give-f"><a href="/index.html#support">' + T.why + '</a><button type="button" class="hv-give-hide">' + T.hide + '</button></div></div>';
  var pill = box.querySelector(".hv-give-pill"), card = box.querySelector(".hv-give-card");
  var open = function (on) { card.hidden = !on; pill.setAttribute("aria-expanded", on ? "true" : "false"); };
  pill.onclick = function () { open(card.hidden); };
  box.querySelector(".hv-give-x").onclick = function () { open(false); pill.focus(); };
  box.querySelector(".hv-give-hide").onclick = function () { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} box.remove(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !card.hidden) { open(false); pill.focus(); } });
  document.addEventListener("click", function (e) { if (!card.hidden && !box.contains(e.target)) open(false); });
  var shown = false, show = function () { if (shown) return; shown = true; document.body.appendChild(box); requestAnimationFrame(function () { box.classList.add("on"); }); };
  // only once the reader has read some way into the page, or after 40 seconds on a page too short to scroll
  var onScroll = function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h > 400 && scrollY / h > 0.45) { show(); removeEventListener("scroll", onScroll); }
  };
  addEventListener("scroll", onScroll, { passive: true });
  setTimeout(function () { if (document.documentElement.scrollHeight - innerHeight <= 400) show(); }, 40000);
})();
