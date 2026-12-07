/* ============================================================
   histoviz — the home-page map: every atlas entry that lies on the
   plateau and its borderlands, drawn as a point in its era's colour
   (data: js/home-map.js, written by tools/home-map.js).
   The points are painted on a canvas: once per frame during the opening
   sweep (oldest first, with a running date), then left alone. Hovering
   only moves a ring and a floating card above the canvas, so nothing on
   the page reflows or repaints. Reduced motion: all points at once.
   ============================================================ */
(function () {
  "use strict";
  var M = window.HV_HOMEMAP, fig = document.getElementById("heroMap");
  if (!M || !fig || !fig.querySelector("canvas").getContext) return;
  var fa = window.HV_LANG === "fa";
  var T = window.HVi18n ? window.HVi18n.T : function (s) { return s; };
  var num = function (n) { return n.toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var date = function (r) { return fa ? (r[8] || T(r[5])) : r[5]; };
  var title = function (r) { return fa ? r[7] || r[6] : r[6]; };
  var era = function (r) { return M.E[r[4]]; };
  var eraName = function (e) { return fa ? e.fa : e.en; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var stage = fig.querySelector(".hm-stage"), cv = stage.querySelector("canvas"), ctx = cv.getContext("2d");
  var ring = stage.querySelector(".hm-ring"), tip = stage.querySelector(".hm-tip");
  var clock = stage.querySelector(".hm-clock"), cYear = clock.querySelector(".hm-year"), cEra = clock.querySelector(".hm-era");
  var P = M.P, N = P.length, born = new Float64Array(N).fill(-1);   // when each point appeared (ms), -1 = not yet
  /* many entries share one spot (Persepolis, Susa…): each one's glow is damped so a spot of n entries
     glows like n^0.3 entries — brighter, but never a white blot */
  var spot = {}, damp = new Float32Array(N);
  P.forEach(function (r) { var k = Math.round(r[1] / 4) + "," + Math.round(r[2] / 4); spot[k] = (spot[k] || 0) + 1; });
  P.forEach(function (r, i) { damp[i] = Math.pow(spot[Math.round(r[1] / 4) + "," + Math.round(r[2] / 4)], -0.7); });
  if (fa) cv.setAttribute("aria-label", "نقشهٔ برگه‌های اطلس در فلات ایران، به رنگ هر دوره");

  /* fixed texts: the colour key, the note, the replay button */
  fig.querySelector(".hm-key").innerHTML = M.E.map(function (e) {
    return '<span class="hm-chip" style="--era:' + e.c + '">' + esc(eraName(e).split(":")[0]) + '</span>';
  }).join("");
  fig.querySelector(".hm-note").textContent = fa
    ? "هر نقطه برگه‌ای از اطلس است: " + num(N) + " جایگاه و رویداد. نشانگر را روی نقطه‌ای ببرید تا نامش را ببینید؛ با کلیک برگه‌اش باز می‌شود."
    : "Each point is a page of the atlas: " + num(N) + " places and events. Point at one to see what it is; click to open its page.";
  var replay = fig.querySelector(".hm-replay");
  replay.textContent = fa ? "پخش دوباره" : "Play again";

  /* one soft glow sprite per era, added with "lighter" so crowded places brighten */
  var glow = M.E.map(function (e) {
    var s = document.createElement("canvas"), g = s.getContext("2d"), R = 64; s.width = s.height = R * 2;
    var gr = g.createRadialGradient(R, R, 0, R, R, R);
    gr.addColorStop(0, e.c + "55"); gr.addColorStop(.4, e.c + "1c"); gr.addColorStop(1, e.c + "00");
    g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2); return s;
  });

  var W = 0, H = 0, S = 1, dpr = 1;   // CSS size of the stage, map units → CSS px, device pixel ratio
  var X = function (lng) { return (lng - M.lng0) * M.cx * M.k; }, Y = function (lat) { return (M.lat1 - lat) * M.k; };
  function size() {
    var r = stage.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; S = W / M.w;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    /* graticule every 5°, labelled on the edges */
    ctx.strokeStyle = "rgba(238,242,250,.07)"; ctx.lineWidth = 1; ctx.beginPath();
    for (var lng = 40; lng <= 65; lng += 5) { var x = Math.round(X(lng) * S) + .5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (var lat = 25; lat <= 40; lat += 5) { var y = Math.round(Y(lat) * S) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    ctx.fillStyle = "rgba(174,187,218,.45)"; ctx.font = "500 10px Vazirmatn, system-ui, sans-serif"; ctx.textBaseline = "alphabetic";
    ctx.direction = "ltr"; ctx.textAlign = "center";
    for (lng = 40; lng <= 65; lng += 5) ctx.fillText(lng + "°E", X(lng) * S, H - 4);
    ctx.textAlign = "left";
    for (lat = 25; lat <= 40; lat += 5) ctx.fillText(lat + "°N", 4, Y(lat) * S - 4);
    /* the two seas */
    ctx.fillStyle = "rgba(174,187,218,.55)"; ctx.textAlign = "center"; ctx.direction = fa ? "rtl" : "ltr";
    ctx.font = (fa ? "500 12px Vazirmatn, sans-serif" : "italic 12px Literata, Georgia, serif");
    ctx.fillText(fa ? "دریای کاسپین" : "Caspian Sea", X(50.8) * S, Y(41.3) * S);
    ctx.fillText(fa ? "خلیج فارس" : "Persian Gulf", X(51.6) * S, Y(26.9) * S);
    /* glow, then points */
    var gr = 20 * S, i, r, t, k;
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < N; i++) {
      if (born[i] < 0) continue; t = Math.min(1, (now - born[i]) / 900);
      ctx.globalAlpha = t * damp[i]; r = P[i]; ctx.drawImage(glow[r[4]], r[1] * S - gr, r[2] * S - gr, gr * 2, gr * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    var dot = Math.max(2, 2.7 * S);
    for (i = 0; i < N; i++) {
      if (born[i] < 0) continue; t = Math.min(1, (now - born[i]) / 700); k = ease(t); r = P[i];
      ctx.globalAlpha = .92 * k; ctx.fillStyle = era(r).c;
      ctx.beginPath(); ctx.arc(r[1] * S, r[2] * S, dot * (1 + 1.6 * (1 - k)), 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* the opening sweep: point i appears at DUR·(i/N)^0.85, so deep time passes quickly but stays visible */
  var DUR = 6000, raf = 0, playing = false, t0 = 0, shown = 0;
  function frame(now) {
    var f = Math.min(1, (now - t0) / DUR), upto = Math.min(N, Math.ceil(N * Math.pow(f, 1 / 0.85)));
    for (; shown < upto; shown++) born[shown] = now;
    if (shown) { var r = P[shown - 1]; cYear.textContent = date(r); cEra.textContent = eraName(era(r)); cEra.style.setProperty("--era", era(r).c); }
    draw(now);
    if (f < 1 || now - born[N - 1] < 900) raf = requestAnimationFrame(frame);
    else { playing = false; fig.classList.remove("hm-playing"); fig.classList.add("hm-done"); }
  }
  function play() {
    cancelAnimationFrame(raf); hide(true); born.fill(-1); shown = 0; playing = true;
    fig.classList.add("hm-playing"); fig.classList.remove("hm-done");
    t0 = performance.now(); raf = requestAnimationFrame(frame);
  }
  function still() { born.fill(-1e9); shown = N; fig.classList.add("hm-done"); draw(performance.now()); }

  size();
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) still();
  else {
    draw(0);
    var io = "IntersectionObserver" in window && new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: .35 });
    if (io) io.observe(stage); else play();
  }
  replay.addEventListener("click", play);
  if ("ResizeObserver" in window) new ResizeObserver(function () {
    var w = stage.getBoundingClientRect().width; if (Math.abs(w - W) < 1) return;
    size(); if (!playing) draw(performance.now() + 1e4); hide(true);
  }).observe(stage);

  /* pointing: the nearest entry within reach; only the ring and the card move */
  var cur = -1, hideT = 0, lastType = "mouse";
  function nearest(ev) {
    var b = cv.getBoundingClientRect(), mx = (ev.clientX - b.left) / S, my = (ev.clientY - b.top) / S;
    var best = -1, reach = Math.max(8, 16 / S), bd = reach * reach;
    for (var i = N - 1; i >= 0; i--) {   // newest first: on a shared spot the most recent entry wins
      var dx = P[i][1] - mx, dy = P[i][2] - my, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function hide(now) {
    clearTimeout(hideT);
    var go = function () { cur = -1; ring.classList.remove("on"); tip.classList.remove("on"); cv.style.cursor = ""; };
    if (now) go(); else hideT = setTimeout(go, 280);
  }
  function point(i) {
    clearTimeout(hideT); if (i === cur) return; cur = i;
    var r = P[i], e = era(r), x = r[1] * S, y = r[2] * S;
    ring.style.setProperty("--era", e.c);
    ring.style.transform = "translate(" + x + "px," + y + "px)";
    ring.classList.add("on"); cv.style.cursor = "pointer";
    tip.style.setProperty("--era", e.c);
    tip.innerHTML = '<span class="hm-tip-d">' + esc(date(r)) + '</span><b class="hm-tip-t">' + esc(title(r)) + '</b>' +
      '<span class="hm-tip-e">' + esc(eraName(e).split(":")[0]) + '</span>';
    /* above the point, or below it near the top edge; kept inside the stage */
    var tw = tip.offsetWidth, th = tip.offsetHeight, below = y - th - 16 < 0;
    var left = Math.max(0, Math.min(W - tw, x - tw / 2)), top = below ? y + 16 : y - th - 16;
    tip.style.transform = "translate(" + left + "px," + top + "px)";
    tip.classList.add("on");
  }
  cv.addEventListener("pointerdown", function (ev) { lastType = ev.pointerType; });
  cv.addEventListener("pointermove", function (ev) {
    if (playing || ev.pointerType === "touch") return;
    var i = nearest(ev); if (i < 0) hide(); else point(i);
  });
  cv.addEventListener("pointerleave", function () { hide(); });
  cv.addEventListener("click", function (ev) {
    if (playing) return;
    var i = nearest(ev); if (i < 0) { hide(true); return; }
    /* touch: the first tap shows the card, a second tap on the same point opens it */
    if (lastType === "touch" && i !== cur) { point(i); return; }
    location.href = "explore.html#full=" + P[i][0];
  });
})();
