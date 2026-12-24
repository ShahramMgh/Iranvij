/* Print atlas items as they are now and, with BASE=<dir holding an older js/ tree>, as they were before.
   node tools/show.js ev e910 e911        entry fields, English and Persian
   node tools/show.js art e910            entry + English and Persian article (body, refs, related)
   node tools/show.js dynasty elamite     topic page (also: people <id>, belief <id>), English and Persian */
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path");
const FILES = ["js/data.js", "js/enrich.js", "js/fa/ev.js", "js/fa/enrich.js", "js/dynasties.js", "js/peoples.js", "js/beliefs.js",
  "js/fa/dynasties.js", "js/fa/peoples.js", "js/fa/beliefs.js"];
function load(root) {
  const w = {}; w.window = w; const ctx = vm.createContext(w);
  for (const f of FILES) { const p = path.join(root, f); if (fs.existsSync(p)) try { vm.runInContext(fs.readFileSync(p, "utf8"), ctx); } catch (e) {} }
  return w;
}
const topic = (W, K, id) => { const a = W[K]; if (!a) return undefined; return Array.isArray(a) ? a.find(x => x.id === id) : a[id]; };
const KS = { dynasty: ["DYNASTIES", "FA_DYNASTIES"], people: ["PEOPLES", "FA_PEOPLES"], belief: ["BELIEFS", "FA_BELIEFS"] };
function get(W, kind, id) {
  const ev = (W.EV || []).find(x => x.id === id);
  if (kind === "ev") return { en: ev, fa: (W.FA_EV || {})[id] };
  if (kind === "art") return { en: ev, fa: (W.FA_EV || {})[id], article: (W.ENRICH || {})[id], article_fa: (W.FA_ENRICH || {})[id] };
  const [en, fa] = KS[kind]; return { en: topic(W, en, id), fa: topic(W, fa, id) };
}
const [kind, ...ids] = process.argv.slice(2), now = load(path.join(__dirname, "..")), base = process.env.BASE && load(process.env.BASE);
for (const id of ids) console.log(JSON.stringify({ id, now: get(now, kind, id), before: base ? get(base, kind, id) : undefined }, null, 1));
