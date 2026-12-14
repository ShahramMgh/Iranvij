/* IranVij — research data tables.
   <div class="rs-data" data-src="path/to/file.csv" data-filters="col1,col2" data-link="url" data-link-on="col"
        data-cols='{"col":"Label",...}' data-hide="col"></div>
   Loads a CSV, shows it as a table with a text search, a select per filter column,
   sortable headers, a row count and a download link. Labels and filter values are
   looked up in FA_PAGES[page] in Persian mode; the data itself is shown as published. */
(function () {
  "use strict";
  var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html?$/, "");
  function fa(s) {
    var M = window.HV_LANG === "fa" && window.FA_PAGES && window.FA_PAGES[page];
    if (!M || !M[s]) return s;
    var d = document.createElement("span"); d.innerHTML = M[s]; return d.textContent;
  }
  function parseCSV(t) {
    var rows = [], row = [], f = "", q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && t[i + 1] === "\n") i++;
        row.push(f); f = ""; if (row.length > 1 || row[0] !== "") rows.push(row); row = [];
      } else f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  function histogram(vals, label) {
    var bins = [[1, 1, "1"], [2, 2, "2"], [3, 5, "3–5"], [6, 10, "6–10"], [11, 20, "11–20"], [21, 1e9, "21+"]];
    var counts = bins.map(function (b) { return vals.filter(function (v) { return v >= b[0] && v <= b[1]; }).length; });
    var zero = vals.filter(function (v) { return v === 0; }).length;
    var max = Math.max.apply(null, counts), W = 520, H = 150, bw = W / bins.length;
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + (H + 40)); svg.setAttribute("class", "rs-hist");
    svg.setAttribute("role", "img");
    var fig = el("figure", { "class": "rs-hist-fig" });
    var digits = function (x) { x = String(x); return window.HV_LANG === "fa" ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : x; };
    svg.setAttribute("aria-label", fa(label) + ": " + bins.map(function (b, i) { return b[2] + " → " + counts[i]; }).join(", "));
    counts.forEach(function (c, i) {
      var h = max ? Math.round(c / max * H) : 0, x = i * bw + 8;
      var r = document.createElementNS(ns, "rect");
      r.setAttribute("x", x); r.setAttribute("y", H - h + 18); r.setAttribute("width", bw - 16); r.setAttribute("height", h);
      r.setAttribute("rx", 2); svg.appendChild(r);
      var t = document.createElementNS(ns, "text"); t.setAttribute("x", x + (bw - 16) / 2); t.setAttribute("y", H - h + 12);
      t.setAttribute("text-anchor", "middle"); t.textContent = digits(c); svg.appendChild(t);
      var l = document.createElementNS(ns, "text"); l.setAttribute("x", x + (bw - 16) / 2); l.setAttribute("y", H + 34);
      l.setAttribute("text-anchor", "middle"); l.setAttribute("class", "ax"); l.textContent = digits(bins[i][2]); svg.appendChild(l);
    });
    fig.appendChild(svg);
    fig.appendChild(el("figcaption", null, fa(label) + (zero ? " (" + digits(zero) + " " + fa("with none readable") + ")" : "")));
    return fig;
  }
  function build(box) {
    var src = box.getAttribute("data-src");
    var labels = JSON.parse(box.getAttribute("data-cols") || "{}");
    var filters = (box.getAttribute("data-filters") || "").split(",").filter(Boolean);
    var linkCol = box.getAttribute("data-link") || "", linkOn = box.getAttribute("data-link-on") || "";
    var hide = (box.getAttribute("data-hide") || "").split(",").filter(Boolean);
    fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (txt) {
      var all = parseCSV(txt), head = all.shift();
      var idx = {}; head.forEach(function (h, i) { idx[h] = i; });
      var shown = head.filter(function (h) { return hide.indexOf(h) < 0 && h !== linkCol; });
      var state = { q: "", f: {}, sort: null, dir: 1, page: 1, size: +(box.getAttribute("data-page-size") || 25) };
      var longCols = (box.getAttribute("data-long") || "").split(",").filter(Boolean);
      var digits = function (x) { x = String(x); return window.HV_LANG === "fa" ? x.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : x; };

      var bar = el("div", { "class": "rs-data-bar" });
      var search = el("input", { type: "search", placeholder: fa("Search the table"), "aria-label": fa("Search the table") });
      bar.appendChild(search);
      filters.forEach(function (col) {
        var vals = {}; all.forEach(function (r) { vals[r[idx[col]]] = (vals[r[idx[col]]] || 0) + 1; });
        var sel = el("select", { "aria-label": fa(labels[col] || col) });
        sel.appendChild(el("option", { value: "" }, fa(labels[col] || col) + ": " + fa("all")));
        Object.keys(vals).sort().forEach(function (v) { sel.appendChild(el("option", { value: v }, fa(v) + " (" + vals[v] + ")")); });
        sel.addEventListener("change", function () { state.f[col] = sel.value; state.page = 1; draw(); });
        bar.appendChild(sel);
      });
      var count = el("span", { "class": "rs-data-count", "aria-live": "polite" });
      var dl = el("a", { href: src, download: "" }, fa("Download CSV"));
      bar.appendChild(count); bar.appendChild(dl);

      var wrap = el("div", { "class": "rs-table-wrap" });
      var table = el("table", { "class": "el-grammar-table rs-data-table" });
      var thead = el("thead"), tr = el("tr");
      shown.forEach(function (h) {
        var th = el("th", { scope: "col" });
        var b = el("button", { type: "button" }, fa(labels[h] || h));
        b.addEventListener("click", function () {
          state.dir = state.sort === h ? -state.dir : 1; state.sort = h; state.page = 1; draw();
        });
        th.appendChild(b); tr.appendChild(th);
      });
      thead.appendChild(tr); table.appendChild(thead);
      var tbody = el("tbody"); table.appendChild(tbody); wrap.appendChild(table);
      box.textContent = "";
      var hcol = box.getAttribute("data-hist");
      if (hcol && idx[hcol] != null) box.appendChild(histogram(all.map(function (r) { return +r[idx[hcol]] || 0; }), box.getAttribute("data-hist-label") || labels[hcol] || hcol));
      var pager = el("nav", { "class": "rs-pager", "aria-label": fa("Table pages") });
      box.appendChild(bar); box.appendChild(wrap); box.appendChild(pager);
      search.addEventListener("input", function () { state.q = search.value.toLowerCase(); state.page = 1; draw(); });

      function pageList(cur, n) {   // 1 … 4 5 [6] 7 8 … 20
        var out = [], i;
        for (i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - cur) <= 2) out.push(i);
        var res = []; out.forEach(function (x, k) { if (k && x - out[k - 1] > 1) res.push(0); res.push(x); });
        return res;
      }
      function drawPager(total) {
        pager.textContent = "";
        var n = state.size ? Math.max(1, Math.ceil(total / state.size)) : 1;
        if (state.page > n) state.page = n;
        function btn(label, page, opts) {
          var b = el("button", { type: "button", "class": "rs-page" + (opts && opts.cur ? " cur" : "") }, label);
          if (opts && opts.cur) b.setAttribute("aria-current", "page");
          if (opts && opts.aria) b.setAttribute("aria-label", opts.aria);
          if (page < 1 || page > n || (opts && opts.cur)) b.disabled = true;
          b.addEventListener("click", function () { state.page = page; draw(); wrap.scrollIntoView({ block: "nearest" }); });
          return b;
        }
        var fa_ = window.HV_LANG === "fa";
        var list = el("div", { "class": "rs-pages" });
        list.appendChild(btn(fa_ ? "›" : "‹", state.page - 1, { aria: fa("Previous page") }));
        pageList(state.page, n).forEach(function (x) {
          list.appendChild(x ? btn(digits(x), x, { cur: x === state.page, aria: fa("Page") + " " + x }) : el("span", { "class": "rs-gap" }, "…"));
        });
        list.appendChild(btn(fa_ ? "‹" : "›", state.page + 1, { aria: fa("Next page") }));
        var from = total ? (state.page - 1) * (state.size || total) + 1 : 0, to = state.size ? Math.min(total, state.page * state.size) : total;
        var info = el("span", { "class": "rs-page-info" }, digits(from) + "–" + digits(to) + " " + fa("of") + " " + digits(total));
        var sizeSel = el("select", { "aria-label": fa("Rows per page") });
        [25, 50, 100, 0].forEach(function (k) {
          var o = el("option", { value: k }, k ? digits(k) + " " + fa("per page") : fa("all rows"));
          if (k === state.size) o.selected = true; sizeSel.appendChild(o);
        });
        sizeSel.addEventListener("change", function () { state.size = +sizeSel.value; state.page = 1; draw(); });
        pager.appendChild(info); if (n > 1) pager.appendChild(list); pager.appendChild(sizeSel);
      }
      function longCell(td, v) {   // "a; b; c; …" lists longer than 6 items: show 6, then a button for the rest
        var sep = v.indexOf(" | ") >= 0 ? " | " : "; ", items = v.split(sep);
        if (items.length <= 6) { td.textContent = v; return; }
        var head = el("span", null, items.slice(0, 6).join(sep));
        var more = el("button", { type: "button", "class": "rs-more" }, "+" + digits(items.length - 6));
        more.setAttribute("aria-label", fa("Show all") + " (" + items.length + ")");
        more.addEventListener("click", function () { td.textContent = v; });
        td.appendChild(head); td.appendChild(document.createTextNode(" ")); td.appendChild(more);
      }

      function draw() {
        var rows = all.filter(function (r) {
          for (var c in state.f) if (state.f[c] && r[idx[c]] !== state.f[c]) return false;
          return !state.q || r.join(" ").toLowerCase().indexOf(state.q) >= 0;
        });
        if (state.sort) {
          var k = idx[state.sort];
          rows.sort(function (a, b) { return a[k].localeCompare(b[k], undefined, { numeric: true }) * state.dir; });
        }
        thead.querySelectorAll("th").forEach(function (th, i) {
          th.setAttribute("aria-sort", shown[i] === state.sort ? (state.dir > 0 ? "ascending" : "descending") : "none");
        });
        tbody.textContent = "";
        drawPager(rows.length);
        var pageRows = state.size ? rows.slice((state.page - 1) * state.size, state.page * state.size) : rows;
        pageRows.forEach(function (r) {
          var tr = el("tr");
          shown.forEach(function (h, i) {
            var v = r[idx[h]], td = el("td", { "data-col": h, dir: "auto" });
            if (h === linkOn && linkCol && r[idx[linkCol]]) {
              td.appendChild(el("a", { href: r[idx[linkCol]], rel: "noopener", target: "_blank" }, v));
            } else if (filters.indexOf(h) >= 0) {
              td.appendChild(el("span", { "class": "rs-chip v-" + v.replace(/[^a-z0-9-]/gi, "") }, fa(v)));
            } else if (longCols.indexOf(h) >= 0) longCell(td, v);
            else td.textContent = v;
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        count.textContent = digits(rows.length + " / " + all.length) + " " + fa("rows");
      }
      draw();
    }).catch(function (e) {
      box.textContent = fa("The table could not be loaded.") + " (" + e.message + ")";
    });
  }
  function init() { document.querySelectorAll(".rs-data[data-src]").forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
