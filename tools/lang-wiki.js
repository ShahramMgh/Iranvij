#!/usr/bin/env node
/* histoviz — links the family tree of Iran's languages (js/lang-tree-data.js) to
   Wikidata and Wikipedia, and reads the Persian Wikipedia navbox «زبان‌های ایرانی»
   (after Oransky 1968) as the three ages of the Iranian languages.
   Writes js/lang-wiki-data.js:
     nav  — the navbox: ages → branches → groups → items {fa, t (fawiki title), q, n (tree id), x (extinct)}
     w    — per tree id: q (Wikidata), fa/en (Wikipedia titles), iso, gl (Glottolog), sp [speakers, year]
   Matching, in order: the ISO 639-3 code the atlas gives; the navbox link with the same
   Persian name; a Persian Wikipedia page titled «زبان X», «گویش X», «لهجه X» or «X»
   whose Wikidata item is a language, dialect or language group.
   Usage: node tools/lang-wiki.js   (from the repository root) */
"use strict";
const fs = require("fs"), vm = require("vm");
const OUT = "js/lang-wiki-data.js";
const UA = { headers: { "User-Agent": "histoviz-lang-wiki/1.0 (https://iranvij.satrap.cloud)" } };
const FA = "https://fa.wikipedia.org/w/api.php", WD = "https://www.wikidata.org/w/api.php";
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(u, body) {
  for (let i = 0; i < 7; i++) {
    const r = await fetch(u, body ? { method: "POST", headers: Object.assign({ "Content-Type": "application/x-www-form-urlencoded" }, UA.headers), body } : UA);
    if (r.ok) return r.json();
    if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
    throw new Error(u + " → " + r.status);
  }
  throw new Error(u + " → gave up");
}
const qs = o => Object.entries(o).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
const chunks = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const norm = s => String(s || "").replace(/[ً-ْٰ]/g, "").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ")
  .replace(/^(زبان‌?های|زبان|گویش‌?های|گویش|لهجه|کردی)\s+/, "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();

/* ---------- the navbox ---------- */
const EN = { "باستان": "Old", "میانه": "Middle", "نو": "New", "شرقی": "Eastern", "غربی": "Western", "بینابینی": "In between",
  "شمال غربی": "North-western", "جنوب غربی": "South-western", "کردی": "Kurdish", "زازا-گورانی": "Zaza–Gorani", "کاسپینی": "Caspian",
  "بلوچی": "Balochi", "ایران مرکزی": "Central Iranian", "مرکزی شمال غربی": "North-west Central", "مرکزی شمال شرقی": "North-east Central",
  "مرکزی جنوب غربی": "South-west Central", "مرکزی جنوب شرقی": "South-east Central", "کویری": "Kaviri", "تفرش": "Tafresh",
  "دسته‌بندی‌نشده": "Unclassified", "پامیری": "Pamir", "سایر": "Others" };
function parseNav(t) {
  t = t.replace(/<noinclude>[\s\S]*$/, "");
  const root = { kids: [] }, stack = [root]; let group = null, seen = {};
  const lines = t.split("\n");
  for (let raw of lines) {
    const l = raw.trim();
    if (/^\{\{Navbox/.test(l)) { const c = group || stack[stack.length - 1]; stack.push(c); group = null; continue; }
    if (/^\}\}$/.test(l)) { group = null; stack.pop(); continue; }
    let m = l.match(/^\|\s*group(\d+)\s*=\s*(.+)$/);
    if (m) {
      let lab = m[2].replace(/\[\[[^\]|]*\|([^\]]+)\]\]/g, "$1").replace(/\[\[([^\]]+)\]\]/g, "$1").trim();
      const parent = stack[stack.length - 1];
      // the navbox repeats «مرکزی شمال غربی» for the Gazi–Sedeh group; the English navbox has it as south-western
      const key = parent === root ? lab : lab + "@" + (parent.fa || "");
      if (seen[key] && lab === "مرکزی شمال غربی") lab = "مرکزی جنوب غربی";
      seen[key] = 1;
      group = { fa: lab, en: EN[lab] || "", kids: [], items: [] }; parent.kids.push(group); continue;
    }
    m = l.match(/^(\*+)\s*(.*)$/);
    if (m && group) {
      const d = m[1].length; let s = m[2].replace(/\{\{(?:small|کوچک)\|([^{}]*)\}\}/g, "$1");
      const x = /''\s*\[\[/.test(s) || /^''/.test(s);
      const lk = s.match(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/);
      let fa = lk ? (lk[2] || lk[1]) : s.replace(/''/g, "");
      fa = fa.replace(/\{\{(?:small|کوچک)\|([^{}]*)\}\}/g, "$1").replace(/''/g, "");
      const note = (s.replace(/\[\[[^\]]+\]\]/g, "").replace(/''/g, "").match(/\(([^)]+)\)/) || [])[1];
      const it = { fa: fa.replace(/\s*\(.*\)\s*/, "").trim(), t: lk ? lk[1].trim() : "", kids: [] };
      if (note || /\(([^)]+)\)/.test(fa)) it.alt = (note || fa.match(/\(([^)]+)\)/)[1]).trim();
      if (x) it.x = 1;
      let host = group.items; for (let k = 1; k < d && host.length; k++) host = host[host.length - 1].kids;
      host.push(it);
    }
  }
  return root.kids;
}

(async () => {
  const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync("js/lang-tree-data.js", "utf8"), ctx);
  const N = ctx.window.LANG_TREE.nodes, byId = {}; N.forEach(n => { byId[n.id] = n; });

  const nav = await get(FA + "?" + qs({ action: "parse", page: "الگو:زبان‌های ایرانی", prop: "wikitext", format: "json" }));
  const ages = parseNav(nav.parse.wikitext["*"]);
  const items = []; (function walk(gs) { gs.forEach(g => { (function w(is) { is.forEach(i => { items.push(i); w(i.kids); }); })(g.items); walk(g.kids); }); })(ages);

  /* titles → Wikidata items */
  const t2q = {};
  async function resolve(titles) {
    for (const c of chunks([...new Set(titles.filter(Boolean))].filter(t => !(t in t2q)), 50)) {
      const r = await get(FA, qs({ action: "query", titles: c.join("|"), redirects: 1, prop: "pageprops", ppprop: "wikibase_item", format: "json", formatversion: 2 }));
      const red = {}; (r.query.redirects || []).forEach(x => { red[x.to] = (red[x.to] || []).concat(x.from); });
      (r.query.normalized || []).forEach(x => { red[x.to] = (red[x.to] || []).concat(x.from); });
      (r.query.pages || []).forEach(p => {
        const q = p.pageprops && p.pageprops.wikibase_item; const names = [p.title].concat(red[p.title] || []);
        names.forEach(n => { t2q[n] = q ? { q, title: p.title } : null; (red[n] || []).forEach(f => { t2q[f] = t2q[n]; }); });
      });
      c.forEach(t => { if (!(t in t2q)) t2q[t] = null; });
      await sleep(1200);
    }
  }
  await resolve(items.map(i => i.t));

  /* tree: ISO codes */
  const isoOf = {}; N.forEach(n => { if (n.iso) isoOf[n.iso] = (isoOf[n.iso] || []).concat(n.id); });
  const W = {};
  if (Object.keys(isoOf).length) {
    const sp = "SELECT ?i ?iso WHERE { VALUES ?iso {" + Object.keys(isoOf).map(c => '"' + c + '"').join(" ") + "} ?i wdt:P220 ?iso }";
    const r = await get("https://query.wikidata.org/sparql", qs({ query: sp, format: "json" }));
    r.results.bindings.forEach(b => { const q = b.i.value.split("/").pop(); (isoOf[b.iso.value] || []).forEach(id => { if (!W[id] && !/family|group/.test(byId[id].type)) W[id] = { q, by: "iso" }; }); });
  }
  /* tree ↔ navbox by Persian name */
  const navBy = {}; items.forEach(i => { const q = t2q[i.t]; [i.fa, i.t, i.alt].forEach(s => { const k = norm(s); if (k && q && !navBy[k]) navBy[k] = q.q; }); });
  N.forEach(n => {
    if (W[n.id] || /^\(/.test(n.en)) return;
    for (const s of [n.fa].concat(n.altFa || [])) { const q = navBy[norm(s)]; if (q) { W[n.id] = { q, by: "nav" }; break; } }
  });
  /* tree: guessed Persian Wikipedia titles */
  const guess = {};
  N.forEach(n => {
    if (W[n.id] || !n.fa || /^\(/.test(n.en)) return;
    const b = n.fa.replace(/^(گروه|زبان|گویش)\s+/, "").trim();
    guess[n.id] = /family|group/.test(n.type) ? ["زبان‌های " + b, "گویش‌های " + b] : ["زبان " + b, "گویش " + b, "لهجه " + b, b, n.fa];
  });
  await resolve([].concat(...Object.values(guess)));

  /* entities */
  const cand = new Set(Object.values(W).map(w => w.q)); Object.values(guess).forEach(ts => ts.forEach(t => { if (t2q[t]) cand.add(t2q[t].q); }));
  items.forEach(i => { if (t2q[i.t]) cand.add(t2q[i.t].q); });
  const E = {};
  for (const c of chunks([...cand], 50)) {
    const r = await get(WD, qs({ action: "wbgetentities", ids: c.join("|"), props: "claims|sitelinks|labels", languages: "fa|en", sitefilter: "fawiki|enwiki", format: "json" }));
    Object.assign(E, r.entities); await sleep(1200);
  }
  const p31 = new Set(); Object.values(E).forEach(e => ((e.claims || {}).P31 || []).forEach(c => { const v = c.mainsnak.datavalue; if (v) p31.add(v.value.id); }));
  const P31L = {};
  for (const c of chunks([...p31], 50)) {
    const r = await get(WD + "?" + qs({ action: "wbgetentities", ids: c.join("|"), props: "labels", languages: "en", format: "json" }));
    Object.entries(r.entities).forEach(([k, e]) => { P31L[k] = (e.labels.en || {}).value || ""; }); await sleep(1200);
  }
  const isLang = q => { const e = E[q]; if (!e) return false; const c = e.claims || {};
    return !!(c.P220 || c.P1394 || (c.P31 || []).some(x => x.mainsnak.datavalue && /language|dialect|lect\b|idiom|variet/i.test(P31L[x.mainsnak.datavalue.value.id] || ""))); };
  const used = {}; Object.values(W).forEach(w => { used[w.q] = 1; });
  Object.entries(guess).forEach(([id, ts]) => {
    for (const t of ts) { const r = t2q[t]; if (r && isLang(r.q) && !used[r.q]) { W[id] = { q: r.q, by: "title" }; used[r.q] = 1; break; } }
  });
  /* one Wikidata item can only describe one variety: keep the first by tree order */
  const first = {}; N.forEach(n => { const w = W[n.id]; if (!w) return; if (first[w.q]) delete W[n.id]; else first[w.q] = n.id; });

  const facts = q => {
    const e = E[q] || {}, c = e.claims || {}, s = e.sitelinks || {}, o = { q };
    if (s.fawiki) o.fa = s.fawiki.title; if (s.enwiki) o.en = s.enwiki.title;
    const v = p => ((c[p] || [])[0] || {}).mainsnak; const val = p => { const m = v(p); return m && m.datavalue ? m.datavalue.value : null; };
    if (val("P220")) o.iso = val("P220"); if (val("P1394")) o.gl = val("P1394");
    const sp = (c.P1098 || []).filter(x => x.mainsnak.datavalue).map(x => {
      const y = ((x.qualifiers || {}).P585 || [])[0]; return [Math.round(+x.mainsnak.datavalue.value.amount), y ? +y.datavalue.value.time.slice(1, 5) : null];
    }).sort((a, b) => (b[1] || 0) - (a[1] || 0));
    if (sp.length) o.sp = sp[0];
    if (e.labels && e.labels.en) o.l = e.labels.en.value;
    return o;
  };
  const w = {}; Object.entries(W).forEach(([id, x]) => { w[id] = facts(x.q); w[id].by = x.by; });
  const q2n = {}; Object.entries(W).forEach(([id, x]) => { q2n[x.q] = id; });
  items.forEach(i => { const r = t2q[i.t]; if (r) { i.q = r.q; if (q2n[r.q]) i.n = q2n[r.q]; const f = facts(r.q); if (f.en) i.en = f.en; if (f.l) i.l = f.l; } if (!i.t) delete i.t; if (!i.kids.length) delete i.kids; });
  // the navbox's labels in the site's wording, «پارسی» for the Persian language (titles of the articles, in t, stay as they are)
  const parsi = g => { (function w(is) { (is || []).forEach(i => { i.fa = (i.fa || "").replace(/فارسی/g, "پارسی"); w(i.kids); }); })(g.items); (g.kids || []).forEach(parsi); };
  ages.forEach(parsi);
  const strip = g => { if (!g.kids.length) delete g.kids; else g.kids.forEach(strip); if (!g.items.length) delete g.items; };
  ages.forEach(strip);

  // matches checked by hand and found wrong: Caspian, Central West Oghuz, Indic, Jirandeh group
  ["f99f75e7", "2440714f", "f983a678", "f97a2fb6"].forEach(id => delete W[id]);
  fs.writeFileSync(OUT, "/* histoviz — the language tree linked to Wikidata and Wikipedia, and the Persian Wikipedia navbox of the Iranian languages\n" +
    "   (after I. M. Oransky 1968). Written by tools/lang-wiki.js; do not edit. Fetched " + new Date().toISOString().slice(0, 10) + ". */\n" +
    "window.LANG_WIKI = " + JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), nav: ages, w }) + ";\n");
  const by = {}; Object.values(w).forEach(x => { by[x.by] = (by[x.by] || 0) + 1; });
  console.log("lang-wiki: " + Object.keys(w).length + " of " + N.length + " varieties linked (" + JSON.stringify(by) + "), " +
    Object.values(w).filter(x => x.fa).length + " with a Persian article, " + Object.values(w).filter(x => x.en).length + " with an English one; navbox " +
    items.length + " items, " + items.filter(i => i.n).length + " in the tree → " + OUT);
})().catch(e => { console.error(e.stack || e.message); process.exit(1); });
