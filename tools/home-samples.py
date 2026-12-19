#!/usr/bin/env python3
"""histoviz — the samples behind the home page's "Today" cards (js/home-samples.js).

Writes data/home-samples.json: small lists the home page rotates through day by day, so it never
loads the big files: word-origin chains (Nourai's dictionary), languages with a few basic words
(data/lang/), opening lines of Old Persian inscriptions (data/readers/), beliefs, and how many
basic words each language shares with Persian (data/study/shared-words.json).
Run after tools/lang-data.py, tools/readers-data.py and tools/study-cognates.py:
    python3 tools/home-samples.py
"""
import json, os, subprocess

ROOT = os.path.join(os.path.dirname(__file__), "..")
P = lambda *a: os.path.join(ROOT, *a)
load = lambda *a: json.load(open(P(*a), encoding="utf8"))

def js_obj(path, name):
    code = "const fs=require('fs');const w={};new Function('window',fs.readFileSync(%r,'utf8'))(w);process.stdout.write(JSON.stringify(w[%r]))" % (P(path), name)
    return json.loads(subprocess.check_output(["node", "-e", code]))

ar = lambda s: (s or "").replace("ك", "ک").replace("ي", "ی")
tree = {n["id"]: n for n in js_obj("js/lang-tree-data.js", "LANG_TREE")["nodes"]}

# word origins: words whose chain runs through at least three languages
etym = []
for w in load("research/pre-iranian-layers/data/etymology/words.json")["words"]:
    steps, seen = [], set()
    for b in sorted(w.get("boxes", []), key=lambda b: (b.get("group", 0), b.get("id", 0))):
        if b.get("sub", 0) or b["lang"] in seen or not b.get("forms"): continue   # the word's main line only
        seen.add(b["lang"]); f = b["forms"][0]
        steps.append([b["lang"], f.get("t", ""), f.get("g", "")])
    if len(steps) >= 3 and steps[-1][0] == "Persian":
        etym.append({"id": w["id"], "head": w["head"].rstrip("۱۲۳۴۵۶۷۸۹"), "tr": w.get("tr", ""), "steps": steps[:5]})
etym = etym[::max(1, len(etym) // 160)][:160]

# languages with basic words
M = load("data/lang/meanings.json")
want = ["water", "fire", "eye", "sun", "name", "night", "tongue", "star", "heart", "day", "mother", "two"]
langs = []
for tid, info in load("data/lang/index.json").items():
    if info.get("w", 0) < 30 or tid not in tree: continue
    d = load("data/lang", tid + ".json")
    lists = d.get("iecor") or d.get("asjp") or []
    if not lists: continue
    L = lists[0]; rows = {}
    for r in L["rows"]:
        m = M.get(r[0])
        if m and m["en"] in want and m["en"] not in rows and r[1]: rows[m["en"]] = [r[1], ar(m["fa"])]
    words = [[k] + rows[k] for k in want if k in rows][:6]
    if len(words) >= 4:
        n = tree[tid]; langs.append({"id": tid, "en": n["en"], "fa": n.get("fa", ""), "words": words})

# opening lines of Old Persian inscriptions
ins, seen_ins = [], set()
for t in load("data/readers/op-index.json")["texts"]:
    if t.get("words", 0) < 15: continue
    d = load("data/readers", "op-" + t["q"] + ".json")
    ws = [w for l in d["lines"] for w in l["w"]][:9]
    first = " ".join(w[1] for w in ws[:5])
    if len(ws) >= 5 and first not in seen_ins:
        seen_ins.add(first)
        ins.append({"q": t["q"], "name": t["name"], "king": t.get("king", ""), "place": t.get("place", ""), "w": [[w[1], w[2]] for w in ws]})

# beliefs, with their picture
fab = js_obj("js/fa/beliefs.js", "FA_BELIEFS")
beliefs = [{"id": b["id"], "en": b["name"], "fa": (fab.get(b["id"]) or {}).get("name", ""), "sub": b.get("sub", ""), "sub_fa": (fab.get(b["id"]) or {}).get("sub", ""),
            "span": b.get("span", ""), "span_fa": (fab.get(b["id"]) or {}).get("span", ""), "img": (b.get("img") or {}).get("file", ""), "credit": (b.get("img") or {}).get("credit", "")}
           for b in js_obj("js/beliefs.js", "BELIEFS")]

# atlas entries that have a picture, with their short caption
EV, FEV, EN = js_obj("js/data.js", "EV"), js_obj("js/fa/ev.js", "FA_EV"), js_obj("js/enrich.js", "ENRICH")
atlas = []
for e in EV:
    im = ((EN.get(e["id"]) or {}).get("img") or [None])[0]
    if not im or not e.get("x"): continue
    f = FEV.get(e["id"]) or {}
    atlas.append({"id": e["id"], "t": e["t"], "tf": f.get("t", ""), "d": e.get("d", ""), "df": f.get("d", ""), "x": e["x"], "xf": f.get("x", ""),
                  "img": im["file"], "credit": im.get("credit", "")})
atlas = atlas[::max(1, len(atlas) // 90)][:90]

# shared words with Persian
S = load("data/study/shared-words.json"); pi = S["persian"]; shared = []
for i, l in enumerate(S["langs"]):
    if i == pi or not l.get("tree") or l["tree"] not in tree: continue
    n = tree[l["tree"]]; shared.append({"id": l["tree"], "en": n["en"], "fa": n.get("fa", ""), "pct": S["m"][pi][i], "old": l.get("historical", False)})

out = {"atlas": atlas, "etym": etym, "langs": langs, "ins": ins, "beliefs": beliefs, "shared": shared}
json.dump(out, open(P("data/home-samples.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print({k: len(v) for k, v in out.items()}, os.path.getsize(P("data/home-samples.json")) // 1024, "KB")
