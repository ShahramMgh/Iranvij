#!/usr/bin/env node
/* histoviz — the "latest updates" log (js/updates.js), shown on the home page.
   Run by tools/pre-commit: compares the staged data with the last commit and
   adds one dated line per entry, topic, people or kingdom that was added,
   edited or (Persian only) translated, then stages js/updates.js.
   Optional, for one commit:
     HV_KIND=verified   record the changes under another kind (e.g. verified)
     HV_NOTE="…" HV_NOTE_FA="…"   a short note shown with each line
   Usage: node tools/updates.js [--dry]   (from the repository root) */
"use strict";
const fs = require("fs"), vm = require("vm"), { execSync } = require("child_process");
const OUT = "js/updates.js", MAX = 3000;
const git = a => { try { return execSync("git " + a, { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return null; } };
const FILES = ["data.js", "enrich.js", "dynasties.js", "peoples.js", "beliefs.js", "topics.js", "fa/ev.js", "fa/enrich.js", "fa/dynasties.js", "fa/peoples.js", "fa/topics.js", "fa/beliefs.js"];
function load(rev) {   // rev: "HEAD" or "" (the index)
  const w = { HV: {}, HV_LANG: "en" };
  const ctx = vm.createContext({ window: w, console: { log() {}, warn() {} }, document: { documentElement: { classList: { add() {} } } }, location: { search: "", hash: "" } });
  FILES.forEach(f => { const s = git("show " + rev + ":js/" + f); if (s) try { vm.runInContext(s, ctx); } catch (e) {} });
  const items = {};
  const put = (ref, t, tf, en, fa) => items[ref] = { t, tf, en: JSON.stringify(en), fa: JSON.stringify(fa || null) };
  (w.EV || []).forEach(v => put("full=" + v.id, v.t, w.FA_EV && w.FA_EV[v.id] && w.FA_EV[v.id].t, [v, w.ENRICH && w.ENRICH[v.id]],
    [w.FA_EV && w.FA_EV[v.id], w.FA_ENRICH && w.FA_ENRICH[v.id]]));
  (w.TOPICS || []).forEach(t => { const F = t.kind === "belief" ? w.FA_BELIEFS : w.FA_TOPICS;   // belief pages: js/beliefs.js
    put("topic=" + t.id, t.name, (F && F[t.id] && F[t.id].name) || t.fa, t, F && F[t.id]); });
  (w.PEOPLES || []).forEach(p => put("people=" + p.id, p.name, (w.FA_PEOPLES && w.FA_PEOPLES[p.id] && w.FA_PEOPLES[p.id].name) || p.nameFa, p, w.FA_PEOPLES && w.FA_PEOPLES[p.id]));
  (w.DYNASTIES || []).forEach(d => put("kingdom=" + d.id, d.name, w.FA_DYNASTIES && w.FA_DYNASTIES[d.id] && w.FA_DYNASTIES[d.id].name, d, w.FA_DYNASTIES && w.FA_DYNASTIES[d.id]));
  return items;
}
const kind = process.env.HV_KIND || "", note = process.env.HV_NOTE || "", noteFa = process.env.HV_NOTE_FA || "";
function diff(before, after, day, k0, n, nf) {
  const out = [];
  Object.entries(after).forEach(([ref, a]) => {
    const b = before[ref];
    const k = !b ? "added" : a.en !== b.en ? "edited" : a.fa !== b.fa ? "translated" : null;
    if (!k) return;
    const o = { d: day, k: k0 || k, ref, t: a.t };
    if (a.tf) o.tf = a.tf; if (n) o.n = n; if (nf) o.nf = nf;
    out.push(o);
  });
  const tr = out.filter(o => o.k === "translated");   // a whole translation pass becomes one summary line
  if (tr.length > 40) return out.filter(o => o.k !== "translated").concat([{ d: day, k: "translated", ref: "", t: "", c: tr.length }]);
  return out;
}
let fresh = [];
const bi = process.argv.indexOf("--backfill");
if (bi > 0) {   // one-off: rebuild from the last N commits that touched the data, oldest first
  const revs = (git("log --format=%h_%ad --date=short -n " + (+process.argv[bi + 1] || 20) + " -- " + FILES.map(f => "js/" + f).join(" ")) || "").trim().split("\n").reverse();
  revs.forEach(r => { const [h, d] = r.split("_"); const lines = diff(load(h + "^"), load(h), d); fresh = lines.concat(fresh.filter(o => !lines.some(l => l.ref === o.ref && l.d === o.d))); });
} else fresh = diff(load("HEAD"), load(""), new Date().toISOString().slice(0, 10), kind, note, noteFa);
let old = [];
try { const w = {}; vm.runInNewContext(fs.readFileSync(OUT, "utf8"), { window: w }); old = w.UPDATES || []; } catch (e) {}
const rank = { added: 3, verified: 2, edited: 1, translated: 0 };
const seen = new Set(fresh.map(o => o.d + o.k + o.ref));
fresh.forEach(f => { if (f.k === "edited" && old.some(o => o.d === f.d && o.ref === f.ref && o.k === "added")) f.k = "added"; });   // a page added and corrected the same day stays "added"
const merged = fresh.sort((x, y) => y.d.localeCompare(x.d) || (rank[y.k] || 0) - (rank[x.k] || 0) || String(x.t).localeCompare(String(y.t)))
  .concat(old.filter(o => !seen.has(o.d + o.k + o.ref) && !fresh.some(f => f.d === o.d && f.ref && f.ref === o.ref))).slice(0, MAX);
const now = load("");   // Persian titles for lines logged before their page was translated
for (let i = merged.length - 1; i >= 0; i--) if (merged[i].ref && !now[merged[i].ref]) merged.splice(i, 1);   // pages since removed
merged.forEach(o => { const a = o.ref && now[o.ref]; if (a && a.tf && !o.tf) o.tf = a.tf; });
if (process.argv.includes("--dry")) { console.log(fresh.length + " new update line(s)"); fresh.slice(0, 20).forEach(o => console.log(" ", o.k, o.ref, o.t)); process.exit(0); }
if (!fresh.length) process.exit(0);
fs.writeFileSync(OUT, "/* histoviz — latest updates, newest first. Written by tools/updates.js at each commit;\n   d date · k added|edited|verified|translated · ref atlas page · t/tf title · n/nf note · c count (summary line). */\nwindow.UPDATES = [\n" +
  merged.map(o => JSON.stringify(o)).join(",\n") + "\n];\n");
git("add " + OUT);
console.log("updates: " + fresh.length + " line(s) added to " + OUT);
