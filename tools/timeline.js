#!/usr/bin/env node
/* histoviz — the timeline of updates on the home page (js/timeline-data.js).
   One row per update of the live site: each commit on main's first-parent line
   (a merged pull request, or a commit made on main), newest first, with its date,
   a title, a short description and links to the pages it added.
   Title and description come from research/timeline/notes.json when it has the
   update (English and Persian); otherwise from the pull request's title and the
   subjects of its commits, which are already short descriptions.
   Run by deploy/deploy.sh at every publish, and by tools/pre-commit.
     node tools/timeline.js [out-dir] [git-log-file merges-file]
   Without a log file it asks git itself; deploy.sh passes one written with
     git log --first-parent -m --format=... (see LOGFMT below) because the build container has no git. */
"use strict";
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), OUT = process.argv[2] || ROOT, SINCE = "2026-12-01";
const NOTES = JSON.parse(fs.readFileSync(path.join(ROOT, "research/timeline/notes.json"), "utf8"));
const SEP = "\u001e", FS = "\u001f";
const LOGFMT = SEP + "%h" + FS + "%ad" + FS + "%P" + FS + "%s" + FS + "%b" + FS;
const git = a => execSync("git " + a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });
// the live site's history: main as published (origin/main), else the local main, so a branch never shows its own commits
const MAIN = ["origin/main", "main"].find(r => { try { git("rev-parse --verify -q " + r); return true; } catch (e) { return false; } }) || "HEAD";
// the log: first-parent commits of main with their added files; for a merge, the commit subjects it brought in
let raw = process.argv[3] ? fs.readFileSync(process.argv[3], "utf8")
  : git('log ' + MAIN + ' --first-parent --since=' + SINCE + ' --date=short --name-status -m --format="' + LOGFMT + '"');
// the commits each merge brought in: from git, or from the file deploy.sh writes
const MERGES = {};
if (process.argv[4]) fs.readFileSync(process.argv[4], "utf8").split("\n").forEach(l => { const x = l.split("\t"); if (x[0]) MERGES[x[0]] = { h: x[1].trim().split(/\s+/).filter(Boolean), s: (x[2] || "").split(FS).filter(Boolean) }; });
function inMerge(p0, p1, h) {
  if (MERGES[h]) return MERGES[h];
  try { return { h: git("log --no-merges --format=%h " + p0 + ".." + p1).trim().split("\n"), s: git("log --no-merges --format=%s " + p0 + ".." + p1).trim().split("\n") }; } catch (e) { return { h: [], s: [] }; }
}
const trivial = /^(README|Refresh cached|Deploy|Merge |.*load tile\.css|.*\bv\d+\b$)/i;
const rows = [], seen = {};
raw.split(SEP).filter(x => x.trim()).forEach(chunk => {
  const f = chunk.split(FS), h = f[0], d = f[1], parents = f[2].trim().split(/\s+/), subj = f[3], bodyTxt = f[4].trim(), files = f[5] || "";
  if (seen[h]) { if (parents.length > 1) return; } seen[h] = 1;     // -m repeats a merge once per parent: keep the first (its diff against main)
  const added = files.split("\n").map(l => l.split("\t")).filter(x => x[0] === "A" && /^[a-z0-9-]+\.html$/.test(x[1])).map(x => x[1])
    .filter(x => NOTES.skip.indexOf(x) < 0);
  let items = [];
  const M = parents.length > 1 ? inMerge(parents[0], parents[1], h) : null;
  items = M ? M.s.slice() : [subj];
  items = items.filter(s => s && !trivial.test(s)).reverse();
  // a note is found by the update's own commit, by any commit it brought in (so one can be written before the merge), or by its title
  const inside = M ? M.h : [];
  const key = [h].concat(inside).find(k => NOTES.updates[k]) || (NOTES.updates[subj] ? subj : null);
  const n = key ? NOTES.updates[key] : {};
  const title = parents.length > 1 ? (bodyTxt.split("\n")[0] || subj) : subj;
  const page = x => { let t = ""; try { t = (/<title>([^<]*)/.exec(fs.readFileSync(path.join(ROOT, x), "utf8")) || [])[1] || ""; } catch (e) {} return t.replace(/\s*[—·]\s*The Iranian Heritage.*$/, "").replace(/&amp;/g, "&") || x; };
  const label = x => x === "index.html" ? "Home" : page(x);
  const r = { h, d, t: (n.en && n.en.t) || title, b: (n.en && n.en.b) || "", i: n.en || (items.length === 1 && items[0] === title) ? [] : items.slice(0, 6), more: n.en ? 0 : Math.max(0, items.length - 6),
    p: added.concat((n.pages || []).filter(x => added.indexOf(x) < 0)).filter(x => fs.existsSync(path.join(ROOT, x))).map(x => ({ u: x, t: label(x), tf: NOTES.pages[x] || "" })) };
  if (n.fa) { r.tf = n.fa.t; r.bf = n.fa.b; }
  if (r.t && !(parents.length === 1 && trivial.test(subj))) rows.push(r);
});
// when the log was given as a file, the merge subjects were not resolvable: keep what we have
const out = "/* histoviz — the timeline of updates on the home page, newest first. Written by tools/timeline.js; do not edit.\n" +
  "   h commit · d date · t/tf title · b/bf description · i commit subjects (when there is no description) · p pages added {u, t, tf}. */\n" +
  "window.TIMELINE = [\n" + rows.map(r => JSON.stringify(r)).join(",\n") + "\n];\n";
fs.mkdirSync(path.join(OUT, "js"), { recursive: true });
fs.writeFileSync(path.join(OUT, "js/timeline-data.js"), out);
console.log("timeline: " + rows.length + " updates → " + path.join(OUT, "js/timeline-data.js"));
