/* ============================================================
   histoviz — the home-page map: every atlas entry that lies on the
   plateau and its borderlands, drawn as a point in its era's colour
   (data: js/home-map.js, written by tools/home-map.js).
   On load the points appear oldest first while a counter runs through
   the dates; afterwards, pointing at the map names the nearest entry and
   a click opens its page. Reduced motion: all points at once.
   ============================================================ */
(function () {
  "use strict";
  var M = window.HV_HOMEMAP, fig = document.getElementById("heroMap");
  if (!M || !fig) return;
  var fa = window.HV_LANG === "fa", NS = "http://www.w3.org/2000/svg";
  var T = window.HVi18n ? window.HVi18n.T : function (s) { return s; };
  var num = function (n) { return n.toLocaleString(fa ? "fa-IR" : "en-GB"); };
  var date = function (r) { return fa ? (r[8] || T(r[5])) : r[5]; };
  var title = function (r) { return fa ? r[7] || r[6] : r[6]; };
  var el = function (tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); return e; };

  var svg = fig.querySelector("svg");
  svg.setAttribute("viewBox", "0 0 " + M.w + " " + M.h);
  if (fa) svg.setAttribute("aria-label", "نقشهٔ برگه‌های اطلس در فلات ایران، به رنگ هر دوره");
  var X = function (lng) { return (lng - M.lng0) * M.cx * M.k; }, Y = function (lat) { return (M.lat1 - lat) * M.k; };

  /* graticule every 5°, and the two seas, so the cloud of points reads as a map */
  var g = el("g", { "class": "hm-grid" });
  for (var lng = 40; lng <= 65; lng += 5) g.appendChild(el("line", { x1: X(lng), x2: X(lng), y1: 0, y2: M.h }));
  for (var lat = 25; lat <= 40; lat += 5) g.appendChild(el("line", { x1: 0, x2: M.w, y1: Y(lat), y2: Y(lat) }));
  svg.appendChild(g);
  [[fa ? "دریای کاسپین" : "Caspian Sea", 50.8, 41.2], [fa ? "خلیج فارس" : "Persian Gulf", 51.6, 26.9]].forEach(function (s) {
    var t = el("text", { "class": "hm-sea", x: X(s[1]), y: Y(s[2]), "text-anchor": "middle" }); t.textContent = s[0]; svg.appendChild(t);
  });

  /* under each point a wide, faint halo: where entries crowd (Susa, Persepolis, Isfahan) the glaze glows */
  var glow = el("g", { "class": "hm-glow" }), dots = el("g", { "class": "hm-dots" }), P = M.P, N = P.length, nodes = new Array(N), halos = new Array(N);
  P.forEach(function (r, i) {
    var h = el("circle", { cx: r[1], cy: r[2], r: 11, fill: M.E[r[4]].c });
    var c = el("circle", { cx: r[1], cy: r[2], r: 2.9, fill: M.E[r[4]].c });
    halos[i] = h; nodes[i] = c; glow.appendChild(h); dots.appendChild(c);
  });
  svg.appendChild(glow); svg.appendChild(dots);
  var ring = el("circle", { "class": "hm-ring", r: 6, cx: -20, cy: -20 });
  svg.appendChild(ring);

  var cap = fig.querySelector(".hm-cap"), yEl = cap.querySelector(".hm-year"), eEl = cap.querySelector(".hm-era"), tEl = cap.querySelector(".hm-title");
  var note = fig.querySelector(".hm-note"), replay = fig.querySelector(".hm-replay");
  note.textContent = fa
    ? "هر نقطه برگه‌ای از اطلس است: " + num(N) + " جایگاه و رویداد، از کهن‌ترین تا تازه‌ترین. نشانگر را روی نقشه ببرید تا نامش را ببینید و برای گشودنش کلیک کنید."
    : "Each point is a page of the atlas: " + num(N) + " places and events, oldest first. Point at the map to see what is there; click to open it.";
  replay.textContent = fa ? "پخش دوباره" : "Play again";

  /* at rest the caption is the key to the colours */
  function legend() {
    cap.classList.add("hm-key"); yEl.textContent = ""; eEl.textContent = ""; eEl.style.removeProperty("--era");
    tEl.innerHTML = M.E.map(function (e) {
      return '<span class="hm-chip" style="--era:' + e.c + '">' + (fa ? e.fa : e.en).split(":")[0] + '</span>';
    }).join("");
  }
  function show(r, era) {
    cap.classList.remove("hm-key");
    yEl.textContent = date(r);
    eEl.textContent = fa ? M.E[r[4]].fa : M.E[r[4]].en;
    eEl.style.setProperty("--era", M.E[r[4]].c);
    tEl.textContent = era ? "" : title(r);
  }

  /* the opening sweep: point i appears at DUR·(i/N)^0.85, so deep time passes quickly but stays visible */
  var DUR = 6000, raf = 0, playing = false;
  function play() {
    cancelAnimationFrame(raf); playing = true; fig.classList.add("hm-playing"); fig.classList.remove("hm-done");
    nodes.forEach(function (c, i) { c.classList.remove("on"); halos[i].classList.remove("on"); });
    var t0 = performance.now(), shown = 0;
    (function step(now) {
      var f = Math.min(1, (now - t0) / DUR), upto = Math.min(N, Math.ceil(N * Math.pow(f, 1 / 0.85)));
      for (; shown < upto; shown++) { nodes[shown].classList.add("on"); halos[shown].classList.add("on"); }
      if (shown) show(P[shown - 1], true);
      if (f < 1) raf = requestAnimationFrame(step); else { playing = false; fig.classList.remove("hm-playing"); fig.classList.add("hm-done"); legend(); }
    })(t0);
  }
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) { nodes.forEach(function (c, i) { c.classList.add("on"); halos[i].classList.add("on"); }); fig.classList.add("hm-done"); legend(); }
  else {
    /* start when the map is on screen (it is on load, except on small screens) */
    var io = "IntersectionObserver" in window && new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); play(); }
    }, { threshold: .35 });
    if (io) io.observe(fig); else play();
  }
  replay.addEventListener("click", play);

  /* pointing: the nearest entry within reach, in map units */
  var cur = -1;
  function nearest(ev) {
    var m = svg.getScreenCTM(); if (!m) return -1;
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(m.inverse());
    var best = -1, bd = 14 * 14;
    for (var i = N - 1; i >= 0; i--) {   // newest first: on a shared spot the most recent entry wins
      var dx = P[i][1] - p.x, dy = P[i][2] - p.y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  svg.addEventListener("pointermove", function (ev) {
    if (playing) return;
    var i = nearest(ev); if (i === cur) return; cur = i;
    if (i < 0) { ring.setAttribute("cx", -20); svg.style.cursor = ""; legend(); return; }
    ring.setAttribute("cx", P[i][1]); ring.setAttribute("cy", P[i][2]); ring.style.stroke = M.E[P[i][4]].c;
    svg.style.cursor = "pointer"; show(P[i]);
  });
  svg.addEventListener("pointerleave", function () { cur = -1; ring.setAttribute("cx", -20); if (!playing) legend(); });
  svg.addEventListener("click", function (ev) {
    var i = playing ? -1 : nearest(ev); if (i >= 0) location.href = "explore.html#full=" + P[i][0];
  });
})();
