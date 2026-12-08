/* ============================================================
   histoviz — Dynasty & era BANDS on the existing timeline.
   Draws a band header INTO #tlTrack (the real timeline the app
   already renders), so eras and dynasties appear as horizontal
   bars above the event dots — the kings — and scroll with them.
   Each era group maps its year-range to its own width, so the
   bars show, in order, when every dynasty comes and goes.
   Pure add-on: watches the track and rebuilds itself; it reads
   window.ERAS / window.DYNASTIES / window.HV and changes nothing.
   ============================================================ */
(function () {
  "use strict";

  /* The band shows the MAJOR dynastic throughline so it stays legible;
     the complete list of every kingdom (and all their kings) lives in the
     left navigator panel. */
  var MAJOR = { elamite:1, median:1, achaemenid:1, seleucid:1, parthian:1, sasanian:1,
    tahirid:1, saffarid:1, samanid:1, buyid:1, ghaznavid:1, seljuk:1, khwarazmian:1,
    ilkhanate:1, timurid:1, aqqoyunlu:1, safavid:1, afsharid:1, zand:1, qajar:1, pahlavi:1 };

  var track, raf = 0, building = false, mo = null;
  var scrollEl = null, labelBands = [];

  /* keep each bar's label at the left edge of the viewport while any part of
     the bar is on screen; for a dynasty, append the ruler reigning at that
     moment ("Samanid Empire · Nuh II ibn Mansur"), updated as you scroll */
  /* the header frieze takes the ornament of the era at the centre of the timeline */
  var lastFrieze = null;
  function eraFrieze(px) {
    if (!window.HV || !HV.friezeFor || !gmGlobal.length) return;
    var id = "later";
    for (var i = 0; i < gmGlobal.length; i++) { var m = gmGlobal[i]; if (px >= m.x0 - 40 && px <= m.x0 + m.span) { id = m.id; break; } }
    var f = HV.friezeFor(id);
    if (f === lastFrieze) return; lastFrieze = f;
    if (f) document.documentElement.setAttribute("data-frieze", f); else document.documentElement.removeAttribute("data-frieze");
  }
  function positionLabels() {
    if (!scrollEl) return;
    var sl = scrollEl.scrollLeft, pad = 7;
    var vy = yearAtPx(sl + pad);
    eraFrieze(sl + scrollEl.clientWidth / 2);
    for (var i = 0; i < labelBands.length; i++) {
      var b = labelBands[i];
      if (b.rulers && b.rulers.length && vy != null) {
        var r = null;
        for (var k = 0; k < b.rulers.length; k++) { if (b.rulers[k].start <= vy) r = b.rulers[k]; else break; }
        var name = r ? r.name : null;
        if (name !== b.cur) {
          b.cur = name;
          b.span.textContent = name ? (b.base + " · " + name) : b.base;
          b.lw = b.span.offsetWidth;
        }
      }
      var maxOff = Math.max(0, b.W - b.lw - pad * 2);
      var off = Math.max(0, Math.min(sl + pad - b.L, maxOff));
      b.span.style.transform = off > 0.5 ? ("translateX(" + Math.round(off) + "px)") : "";
    }
  }

  function eraById(id) { var E = window.ERAS || []; for (var i = 0; i < E.length; i++) if (E[i].id === id) return E[i]; return null; }
  function eraColor(id) { var e = eraById(id); return (e && e.color) || "#777"; }
  function hexRgb(h) { h = (h || "").replace("#", ""); if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join(""); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function textOn(h) { try { var c = hexRgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 > 0.62 ? "#1b1b1b" : "#fff"; } catch (e) { return "#fff"; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function yr(y) { return y < 0 ? (Math.abs(y) + " BCE") : (y + " CE"); }

  /* --- "who ruled when" helpers --- */
  var gmGlobal = [], evIndex = null, rulersCache = {};
  function evById() { if (!evIndex) { evIndex = {}; (window.EV || []).forEach(function (e) { evIndex[e.id] = e; }); } return evIndex; }
  function shortName(t) { return t.replace(/\s*\([^)]*\)/g, "").split(/\s[—–-]\s/)[0].split(",")[0].trim(); }
  function isRuler(ev) {
    var t = ev.t;
    return /King|Kings|Shah|Sultan|Amir|Atabeg|Ilkhan|Khan|Queen|Regent|Emperor|Ruler|Governor|Frataraka|Founder|Beg|Mirza|Ispahbad|Sukkalmah|Malik|Caliph|Conqueror|Prince/.test(t)
      && (t.indexOf(",") >= 0 || t.indexOf("(") >= 0);   // real ruler entries are "Name, Title" or "Name (Dynasty)"
  }
  function reignStart(ev) {
    var R = window.REIGNS; if (R && R[ev.id]) return R[ev.id][0];   // exact reign accession
    var d = ev.d || "", m = d.match(/(\d{1,4})\s*[–\-]\s*(\d{1,4})\s*(BCE|BC|CE|AD)?/);
    if (m) { var s = parseInt(m[1], 10); return /BCE|BC\b/.test(d.slice(m.index)) ? -s : s; }
    return ev.y;
  }
  function rulersFor(dynId) {
    if (rulersCache[dynId]) return rulersCache[dynId];
    var dyn = (window.DYNASTIES || []).filter(function (x) { return x.id === dynId; })[0];
    if (!dyn) return (rulersCache[dynId] = []);
    var idx = evById();
    var out = (dyn.kingIds || []).map(function (id) { return idx[id]; })
      .filter(function (e) { return e && isRuler(e); })
      .map(function (e) { var R = window.REIGNS && window.REIGNS[e.id]; return { start: reignStart(e), end: R ? R[1] : null, name: shortName(e.t), id: e.id }; });
    out.sort(function (a, b) { return a.start - b.start; });
    return (rulersCache[dynId] = out);
  }
  /* The timeline spaces entries one after another, not by year, so a year's place on it is read
     from the entries themselves: each era group keeps [year, x] anchors (its start, every entry's
     dot, its end) and a year falls between the two entries around it. */
  function interp(pts, v, a, b) {          // pts sorted on index a; value at v read from index b
    if (v <= pts[0][a]) return pts[0][b];
    for (var i = 1; i < pts.length; i++) {
      var p = pts[i - 1], q = pts[i];
      if (v <= q[a]) return q[a] === p[a] ? p[b] : p[b] + (v - p[a]) / (q[a] - p[a]) * (q[b] - p[b]);
    }
    return pts[pts.length - 1][b];
  }
  function pxOfYear(m, y) { return interp(m.pts, y, 0, 1); }
  function yearAtPx(px) {
    for (var i = 0; i < gmGlobal.length; i++) { var m = gmGlobal[i]; if (px >= m.x0 && px <= m.x0 + m.span) return interp(m.pts, px, 1, 0); }
    if (!gmGlobal.length) return null;
    return px < gmGlobal[0].x0 ? gmGlobal[0].eStart : gmGlobal[gmGlobal.length - 1].eEnd;
  }
  function rulerAt(dynId, year) {
    if (year == null) return null;
    var rs = rulersFor(dynId), r = null;
    for (var k = 0; k < rs.length; k++) { if (rs[k].start <= year) r = rs[k]; else break; }
    return r;
  }

  /* --- small local popover anchored at the click (no backdrop) --- */
  var popEl = null, popBound = false;
  function ensurePop() {
    if (popEl) return;
    popEl = document.createElement("div"); popEl.className = "trb-pop"; popEl.hidden = true;
    popEl.setAttribute("role", "dialog");
    document.body.appendChild(popEl);
    popEl.addEventListener("click", function (e) { e.stopPropagation(); });   // clicks inside stay open
    if (!popBound) {
      document.addEventListener("click", closePop);                           // click anywhere else closes
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });
      if (scrollEl) scrollEl.addEventListener("scroll", closePop, { passive: true });
      popBound = true;
    }
  }
  function closePop() { if (popEl) popEl.hidden = true; }
  function openPop(html, px, py) {
    ensurePop(); popEl.innerHTML = html; popEl.hidden = false;
    var w = popEl.offsetWidth, h = popEl.offsetHeight;
    var left = Math.max(8, Math.min(px - 24, window.innerWidth - w - 8));
    var top = (py + 14 + h > window.innerHeight - 8) ? Math.max(8, py - h - 14) : py + 14;
    popEl.style.left = left + "px"; popEl.style.top = top + "px";
    var x = popEl.querySelector(".trb-pop-x"); if (x) x.onclick = closePop;
  }
  function showDynasty(dyn, year, ruler, px, py) {
    var body = (dyn.body || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var nk = (dyn.kingIds || []).length;
    var kingHtml = ruler ? '<div class="trb-pop-king"><span>Around ' + esc(yr(Math.round(year))) + '</span>' + esc(ruler.name) + '</div>' : "";
    openPop(
      '<button class="trb-pop-x" aria-label="Close">×</button>' +
      '<div class="trb-pop-tag" style="background:' + (dyn.color || "#777") + '"></div>' +
      '<div class="trb-pop-kicker">' + esc(dyn.years || "") + (dyn.capital ? " · " + esc(dyn.capital) : "") + '</div>' +
      '<h3 class="trb-pop-title">' + esc(dyn.name) + '</h3>' +
      kingHtml +
      '<div class="trb-pop-body">' + body + '</div>' +
      '<div class="trb-pop-actions">' +
        '<span class="trb-pop-count">' + nk + ' rulers &amp; events</span>' +
        (year != null ? '<button class="trb-pop-year" type="button">Snapshot of ' + esc(yr(Math.round(year))) + '</button>' : '') +
        '<button class="trb-pop-more" type="button">More info →</button>' +
      '</div>', px, py
    );
    var more = popEl.querySelector(".trb-pop-more");
    if (more) more.onclick = function () { closePop(); if (window.HV && window.HV.openKingdom) window.HV.openKingdom(dyn.id); };
    var ys = popEl.querySelector(".trb-pop-year");
    if (ys) ys.onclick = function () { closePop(); if (window.HV && window.HV.openYear) window.HV.openYear(Math.round(year)); };
  }
  function showEra(er, px, py) {
    openPop(
      '<button class="trb-pop-x" aria-label="Close">×</button>' +
      '<div class="trb-pop-tag" style="background:' + (er.color || "#777") + '"></div>' +
      '<div class="trb-pop-kicker">' + esc(er.span || "") + '</div>' +
      '<h3 class="trb-pop-title">' + esc(er.name) + '</h3>' +
      '<div class="trb-pop-body"><p>' + esc(er.sum || "") + '</p></div>' +
      '<div class="trb-pop-actions"><button class="trb-pop-more" type="button">Browse this era on the timeline →</button></div>', px, py
    );
    var more = popEl.querySelector(".trb-pop-more");
    if (more) more.onclick = function () {
      closePop();
      var g = document.getElementById("tlera-" + er.id), s = document.getElementById("tlScroll");
      if (g && s) s.scrollTo({ left: g.offsetLeft - 8, behavior: "smooth" });
    };
  }

  function dynList() {
    var out = [], DYN = window.DYNASTIES || [];
    DYN.forEach(function (d) {
      if (d.start == null || d.end == null || !MAJOR[d.id]) return;
      out.push({ name: d.name, start: d.start, end: d.end, color: d.color || eraColor(d.era), page: d.id });
    });
    return out;
  }

  function build() {
    if (!track) return;
    building = true;
    var old = track.querySelector(".tl-bandlane"); if (old) old.parentNode.removeChild(old);
    var oldW = track.querySelector(".tl-worldlane"); if (oldW) oldW.parentNode.removeChild(oldW);

    var groups = [].slice.call(track.querySelectorAll(".tl-era"));
    if (!groups.length) { track.style.removeProperty("--bandH"); building = false; return; }

    /* measure each rendered era group: its pixel x-range maps to its year-range */
    var gm = [];
    groups.forEach(function (g) {
      var er = eraById((g.id || "").replace("tlera-", "")); if (!er) return;
      var tab = g.querySelector(".tl-era-tab"), tabW = tab ? tab.offsetWidth : 48;
      var x0 = g.offsetLeft + tabW, span = Math.max(g.offsetWidth - tabW, 1), idx = evById();
      var pts = [[er.start, x0]];
      [].forEach.call(g.querySelectorAll(".tl-item"), function (it) {
        var v = idx[it.getAttribute("data-id")]; if (!v || !isFinite(v.y)) return;
        var y = Math.max(er.start, Math.min(er.end, v.y)), x = g.offsetLeft + it.offsetLeft + it.offsetWidth / 2;
        var last = pts[pts.length - 1];
        if (y < last[0]) return;                       // keep the anchors in year order
        if (y === last[0] && pts.length > 1) return;   // several entries in one year: the first one's place
        pts.push([y, Math.max(x, last[1])]);
      });
      var end = pts[pts.length - 1];
      if (er.end > end[0]) pts.push([er.end, Math.max(x0 + span, end[1])]);
      gm.push({ id: er.id, eStart: er.start, eEnd: er.end, x0: x0, span: span, pts: pts,
        color: er.color, name: er.name.split(":")[0], yrs: er.span || (yr(er.start) + " – " + yr(er.end)) });
    });
    if (!gm.length) { building = false; return; }
    gmGlobal = gm;   // for px→year lookups when scrolling

    /* cut each dynasty into a segment inside every era group it overlaps */
    var segs = [];
    dynList().forEach(function (b) {
      gm.forEach(function (m) {
        var s = Math.max(b.start, m.eStart), e = Math.min(b.end, m.eEnd);
        if (e <= s) return;
        var L = pxOfYear(m, s), R = pxOfYear(m, e);
        segs.push({ name: b.name, color: b.color, page: b.page, start: b.start, end: b.end, L: L, R: Math.max(R, L + 4) });
      });
    });
    /* left-to-right so sequential dynasties pack tightly into few rows */
    segs.sort(function (a, b) { return a.L - b.L; });

    /* greedy row-packing so overlapping dynasties stack */
    var rowsEnd = [], GAP = 6;
    segs.forEach(function (sg) { var r = 0; for (; r < rowsEnd.length; r++) { if (sg.L >= rowsEnd[r] + GAP) break; } if (r === rowsEnd.length) rowsEnd.push(0); sg.row = r; rowsEnd[r] = sg.R; });

    var eraH = 17, rowH = 18, pad = 4;
    /* cap the header so the up-side cards never slip behind it. An up-card is
       anchored 34px above centre and grows up to (50% − bandH − 40px), so its
       top clears the band by ~6px. CARD_GAP must match that 40px reserve.
       (drag the timeline taller to reveal more dynasty rows.) */
    var halfH = 0.5 * (track.clientHeight || 300), MIN_UPCARD = 34, CARD_GAP = 40;
    var Hmax = Math.max(eraH + 2 + rowH + pad, halfH - CARD_GAP - MIN_UPCARD);
    var maxRows = Math.max(1, Math.floor((Hmax - eraH - 2 - pad) / rowH));
    var usedRows = Math.min(rowsEnd.length, maxRows);
    var H = eraH + 2 + usedRows * rowH + pad;

    var html = "";
    gm.forEach(function (m) {
      html += '<div class="tl-eraband" data-era="' + esc(m.id) + '" title="' + esc(m.name + " · " + m.yrs) + '" style="left:' + m.x0 + 'px;top:0;width:' +
        Math.max(m.span - 2, 2) + 'px;height:' + (eraH - 2) + 'px;background:color-mix(in srgb,' + m.color + ' 30%, var(--surface));color:var(--ink);border-bottom:2px solid ' + m.color + '"><span>' + esc(m.name) + '</span></div>';
    });
    segs.forEach(function (sg) {
      if (sg.row >= usedRows) return;            // clipped beyond the cap (rare)
      var w = sg.R - sg.L, showL = w > 26;
      html += '<div class="tl-band" data-page="' + esc(sg.page || "") + '" title="' + esc(sg.name + " · " + yr(sg.start) + " – " + yr(sg.end)) +
        '" style="left:' + sg.L + 'px;top:' + (eraH + 2 + sg.row * rowH) + 'px;width:' + w + 'px;height:' + (rowH - 2) +
        'px;background:color-mix(in srgb,' + sg.color + ' 30%, var(--surface2));border-left-color:' + sg.color + '">' +
        (showL ? '<span>' + esc(sg.name) + '</span>' : '') + '</div>';
    });

    var lane = document.createElement("div");
    lane.className = "tl-bandlane";
    lane.style.height = H + "px";
    lane.style.width = track.scrollWidth + "px";
    lane.innerHTML = html;
    /* cache bars so their labels can follow the scroll and show the ruler */
    labelBands = [];
    [].forEach.call(lane.querySelectorAll(".tl-band, .tl-eraband"), function (el) {
      var span = el.querySelector("span"); if (!span) return;
      var dynId = el.classList.contains("tl-band") ? el.getAttribute("data-page") : null;
      labelBands.push({ span: span, L: parseFloat(el.style.left) || 0, W: parseFloat(el.style.width) || 0, lw: 0,
        base: span.textContent, cur: undefined, rulers: dynId ? rulersFor(dynId) : null });
    });
    lane.addEventListener("click", function (e) {
      var band = e.target.closest(".tl-band");
      if (band) {
        var p = band.getAttribute("data-page");
        var dyn = (window.DYNASTIES || []).filter(function (x) { return x.id === p; })[0];
        if (!dyn) return;
        e.stopPropagation();   // don't let this click bubble to the close-on-outside-click handler
        var tr = track.getBoundingClientRect();
        var y = yearAtPx(e.clientX - tr.left);
        if (y != null) y = Math.max(dyn.start, Math.min(y, dyn.end));   // keep within the dynasty's span
        showDynasty(dyn, y, rulerAt(p, y), e.clientX, e.clientY);
        return;
      }
      var eb = e.target.closest(".tl-eraband");
      if (eb) { e.stopPropagation(); var er = eraById(eb.getAttribute("data-era")); if (er) showEra(er, e.clientX, e.clientY); }
    });
    track.appendChild(lane);
    track.style.setProperty("--bandH", H + "px");
    buildWorld(gm);
    building = false;
    requestAnimationFrame(function () {
      for (var i = 0; i < labelBands.length; i++) labelBands[i].lw = labelBands[i].span.offsetWidth;
      positionLabels();
    });
  }

  /* ---- the wider world: three thin rows along the bottom of the timeline ---- */
  function worldOn() { try { return localStorage.getItem("hv-world") === "1"; } catch (e) { return false; } }
  function buildWorld(gm) {
    var W = window.WORLD || [];
    if (!worldOn() || !W.length) { track.style.removeProperty("--worldH"); return; }
    var rowH = 15, H = W.length * rowH + 6, top = track.clientHeight - H, html = "";
    W.forEach(function (row, ri) {
      row.periods.forEach(function (p) {
        gm.forEach(function (m) {
          var s = Math.max(p[1], m.eStart), e = Math.min(p[2], m.eEnd); if (e <= s) return;
          var L = pxOfYear(m, s), R = pxOfYear(m, e);
          var w = Math.max(R - L, 3);
          html += '<div class="tl-world" data-y="' + Math.round((s + e) / 2) + '" title="' + esc(row.label + ": " + p[0] + " · " + yr(p[1]) + " – " + yr(p[2])) +
            '" style="left:' + L + 'px;top:' + (3 + ri * rowH) + 'px;width:' + w + 'px;height:' + (rowH - 3) + 'px;--wc:' + row.color + '">' +
            (w > 34 ? '<span>' + esc(p[0]) + '</span>' : '') + '</div>';
        });
      });
    });
    var lane = document.createElement("div");
    lane.className = "tl-worldlane"; lane.style.top = top + "px"; lane.style.height = H + "px"; lane.style.width = track.scrollWidth + "px";
    lane.innerHTML = html;
    lane.addEventListener("click", function (e) {
      var b = e.target.closest(".tl-world"); if (!b) return; e.stopPropagation();
      var tr = track.getBoundingClientRect(), y = yearAtPx(e.clientX - tr.left);
      if (window.HV && window.HV.openYear) window.HV.openYear(Math.round(y != null ? y : +b.getAttribute("data-y")));
    });
    track.appendChild(lane);
    track.style.setProperty("--worldH", H + "px");
  }
  /* ruler of a dynasty in a given year: the last accession before it, unless a known reign has already ended */
  function rulerIn(dynId, year) {
    var r = rulerAt(dynId, year); if (!r) return null;
    if (r.end != null && year > r.end + 1) return null;
    return r;
  }
  window.HVBands = { rebuild: function () { schedule(); }, rulerIn: rulerIn };

  function schedule() { cancelAnimationFrame(raf); raf = requestAnimationFrame(build); }

  function init() {
    track = document.getElementById("tlTrack");
    if (!track || !window.ERAS) return;
    scrollEl = document.getElementById("tlScroll");
    if (scrollEl && !scrollEl._trbScroll) {
      scrollEl.addEventListener("scroll", positionLabels, { passive: true });
      scrollEl._trbScroll = true;
    }
    mo = new MutationObserver(function (muts) {
      if (building) return;
      var relevant = false;
      muts.forEach(function (m) {
        var chk = function (n) { if (n.nodeType === 1 && !(n.classList && (n.classList.contains("tl-bandlane") || n.classList.contains("tl-worldlane")))) relevant = true; };
        [].forEach.call(m.addedNodes, chk); [].forEach.call(m.removedNodes, chk);
      });
      if (relevant) schedule();
    });
    mo.observe(track, { childList: true });
    window.addEventListener("resize", schedule);
    schedule();
  }

  if (document.readyState !== "loading") init();
  else document.addEventListener("DOMContentLoaded", init);
})();
