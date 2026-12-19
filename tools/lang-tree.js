#!/usr/bin/env node
/* histoviz — the family tree of Iran's languages (js/lang-tree-data.js), from the
   working classification of the Atlas of the Languages of Iran (ALI, Erik Anonby,
   Carleton University): https://iranatlas.net
   Reads, live, the ALI language varieties (English and Persian names, type) and its
   full "language relation web" (the one titled "Anonby"), whose links are of three
   kinds: genealogical (is_genetic_parent_to), contact (is_contact_parent_to) and
   ethnic (is_ethnic_parent_to). The published classification document gives the
   order of the branches and the marks † (extinct) and (0) (spoken outside Iran).
   Our own additions go in js/lang-tree-extra.js, never in the written file.
   Usage: node tools/lang-tree.js   (from the repository root) */
"use strict";
const fs = require("fs");
const OUT = "js/lang-tree-data.js";
const ALI = "https://iranatlas.net";
const VIEW = s => ALI + "/db/_design/atlas/_view/nunaliit-schema?startkey=%22" + s + "%22&endkey=%22" + s + "%22&include_docs=true&reduce=false";
const DOC = ALI + "/docs-proxy/document/d/13HM6ElEb3cPqf4FWxYVc8LqRrvFsyu0mGXXqaawgXWk/pub";
const UA = { headers: { "User-Agent": "histoviz-lang-tree/1.0" } };

const get = async (u, json) => { const r = await fetch(u, UA); if (!r.ok) throw new Error(u + " → " + r.status); return json ? r.json() : r.text(); };
const clean = s => String(s || "").replace(/\*+/g, "").replace(/["“”]/g, "").replace(/\s+/g, " ").trim();
const key = s => clean(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ʼʻ’'‘\-]/g, "").replace(/\(.*?\)|\[.*?\]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/* the classification document: each line's name, its order, and its marks */
function docLines(html) {
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join(" ");
  const body = html.slice(html.indexOf("<body"));
  const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n));
  const out = []; let on = false;
  for (const m of body.matchAll(/<(p|li|h\d)\s+class="[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)) {
    const t = ent(m[2].replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    if (!t) continue;
    if (/^Indo-European: Indo-Iranian: Iranic/.test(t)) on = true;
    if (/^Relevant language families outside of Iran/.test(t)) break;
    if (on && m[1] === "li") out.push(t);
  }
  return out.map((t, i) => ({ i, k: key(t.split(/\s\(|\[/)[0]), extinct: /†/.test(t), outside: /\(0\)/.test(t) }));
}

(async () => {
  const [vars, webs, html] = await Promise.all([get(VIEW("language_variety"), 1), get(VIEW("iranatlas_language_relation_web"), 1), get(DOC)]);
  const V = {}; vars.rows.forEach(r => { V[r.doc._id] = r.doc.language_variety || {}; });
  const web = webs.rows.map(r => r.doc.iranatlas_language_relation_web).find(w => w && w.title && w.title.en === "Anonby");
  if (!web) throw new Error("relation web 'Anonby' not found");
  const lines = docLines(html), byKey = {};
  lines.forEach(l => { if (!(l.k in byKey)) byKey[l.k] = l; });

  const N = {}, ids = [];
  const node = id => {
    if (!N[id]) {
      const v = V[id] || {}, d = byKey[key(v.name_roman)];
      N[id] = { id: id.slice(-8), en: clean(v.name_roman), fa: clean(v.name_persian), type: v.type || "",
        alt: (v.alternative_names_roman || []).map(clean).filter(Boolean), altFa: (v.alternative_names_persian || []).map(clean).filter(Boolean),
        glotto: /^[a-z]{4}\d{4}$/.test(v.glottolog_code || "") ? v.glottolog_code : "",
        iso: /^[a-z]{3}$/.test(v.ethnologue_code || "") && v.ethnologue_code !== "non" ? v.ethnologue_code : "",
        p: [], c: [], e: [], o: d ? d.i : 1e6 };
      if (d && d.extinct) N[id].x = 1;
      if (d && d.outside) N[id].out = 1;
      ids.push(id);
    }
    return N[id];
  };
  let skipped = 0;
  web.map.forEach(l => {
    const s = l.source && l.source.doc, t = l.target && l.target.doc;
    if (!V[s] || !V[t]) { skipped++; return; }
    const a = node(s), b = node(t), f = { is_genetic_parent_to: "p", is_contact_parent_to: "c", is_ethnic_parent_to: "e" }[l.verb];
    if (f && b[f].indexOf(a.id) < 0) b[f].push(a.id);
  });
  // the site writes «پارسی» for the Persian language; the atlas's «فارسی …» names stay findable as other names
  // and «پارس» for the land (Fārs): the old spellings stay findable too
  const parsi = t => (t || "").replace(/فارسی/g, "پارسی").replace(/(^|[^\u0600-\u06FF])فارس(?![ی\u0600-\u06FF])/g, "$1پارس");
  ids.forEach(i => { const n = N[i]; if (/فارس/.test(n.fa || "")) { n.altFa = (n.altFa || []).concat(n.fa); n.fa = parsi(n.fa); } if (n.altFa) n.altFa = n.altFa.concat(n.altFa.filter(a => /فارس/.test(a)).map(parsi)).filter((a, k, A) => A.indexOf(a) === k); });
  const list = ids.map(i => N[i]).sort((a, b) => a.o - b.o || a.en.localeCompare(b.en));
  list.forEach(n => { delete n.o; ["p", "c", "e", "alt", "altFa"].forEach(k => { if (!n[k].length) delete n[k]; }); ["glotto", "iso"].forEach(k => { if (!n[k]) delete n[k]; }); });
  const short = new Set(), dup = list.filter(n => short.has(n.id) || !short.add(n.id));
  if (dup.length) throw new Error("short ids collide: " + dup.map(n => n.id));

  fs.writeFileSync(OUT, "/* histoviz — family tree of Iran's languages. Written by tools/lang-tree.js; do not edit.\n" +
    "   Source: Atlas of the Languages of Iran, working classification and language relation web (E. Anonby, Carleton University), " + ALI + "\n" +
    "   Fetched " + new Date().toISOString().slice(0, 10) + ". Each node: id, en/fa names, type, alt/altFa other names, glotto (Glottolog), iso (ISO 639-3, from the atlas's Ethnologue code),\n" +
    "   p genealogical parents, c contact parents, e ethnic parents (ids), x extinct, out spoken outside Iran. */\n" +
    "window.LANG_TREE = {fetched:\"" + new Date().toISOString().slice(0, 10) + "\",nodes:[\n" + list.map(n => JSON.stringify(n)).join(",\n") + "\n]};\n");
  console.log("lang-tree: " + list.length + " varieties, " + list.filter(n => n.p).length + " with a parent, " +
    list.filter(n => n.x).length + " extinct, " + list.filter(n => n.out).length + " outside Iran, " + skipped + " links to unknown varieties skipped → " + OUT);
})().catch(e => { console.error(e.message); process.exit(1); });
