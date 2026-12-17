#!/usr/bin/env python3
"""
histoviz — word order at a glance, measured in the Universal Dependencies treebanks of Iranian languages
(research/sources/ud-dialects, ud-avestan, ud-persian; CC BY-SA 4.0). For each treebank, the share of:
  object before its verb, subject before its verb, adposition before its noun (preposition), adjective after its noun,
  a noun modifier (possessor) after its noun, and verbs at the end of their clause. Only what the annotators tagged is counted.
Output: data/study/word-order.json. Run: python3 tools/ud-grammar.py
"""
import io, json, os, zipfile, glob
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
S = os.path.join(ROOT, "research", "sources")
BANKS = [  # file pattern, name, tree id or page
    ("ud-persian/*.conllu", "Persian (Seraji)", "fa", "f960aed2"),
    ("ud-dialects/Northern_Luri-Khorramabadi.zip", "Khorramabadi Luri", "lrc", "f96d6455"),
    ("ud-dialects/Central_Kurdish-Mukri.zip", "Central Kurdish (Mukri)", "ckb", "f99ec567"),
    ("ud-dialects/Southern_Kurdish-Garrusi.zip", "Southern Kurdish (Garrusi)", "sdh", "3300ed47"),
    ("ud-dialects/Northern_Kurdish-Bezeyni.zip", "Northern Kurdish (Bezeyni)", "kmr", "f99b5521"),
    ("ud-dialects/Zazaki-ZSD.zip", "Zazaki", "zza", "f99e8d10"),
    ("ud-dialects/Balochi-Kessah.zip", "Balochi (Kessah)", "bal", "f9b2b2cb"),
    ("ud-avestan/ud-avestan-dev.zip", "Avestan", "ae", "avestan.html"),
]
def sentences(text):
    s = []
    for line in text.splitlines():
        if not line.strip():
            if s: yield s; s = []
            continue
        if line.startswith("#"): continue
        c = line.split("\t")
        if len(c) < 8 or not c[0].isdigit(): continue
        s.append({"id": int(c[0]), "upos": c[3], "head": int(c[6]) if c[6].isdigit() else 0, "rel": c[7].split(":")[0], "rel2": c[7]})
    if s: yield s
def texts(pat):
    p = os.path.join(S, pat)
    if pat.endswith(".zip"):
        if not os.path.exists(p): return
        z = zipfile.ZipFile(p)
        for n in z.namelist():
            if n.endswith(".conllu"): yield z.read(n).decode("utf-8", "replace")
    else:
        for f in sorted(glob.glob(p)): yield open(f, encoding="utf-8").read()
out = []
for pat, name, code, link in BANKS:
    c = {k: [0, 0] for k in ("obj_before", "subj_before", "adp_before", "adj_after", "poss_after", "verb_final")}
    sents = toks = 0
    for t in texts(pat):
        for s in sentences(t):
            sents += 1; toks += len(s); by = {w["id"]: w for w in s}
            for w in s:
                h = by.get(w["head"])
                if not h: continue
                before = w["id"] < h["id"]
                if w["rel"] == "obj" and h["upos"] == "VERB": c["obj_before"][0] += before; c["obj_before"][1] += 1
                if w["rel"] == "nsubj" and h["upos"] == "VERB": c["subj_before"][0] += before; c["subj_before"][1] += 1
                if w["rel"] == "case" and w["upos"] == "ADP" and h["upos"] in ("NOUN", "PROPN", "PRON"): c["adp_before"][0] += before; c["adp_before"][1] += 1
                if w["rel"] == "amod" and w["upos"] == "ADJ" and h["upos"] == "NOUN": c["adj_after"][0] += not before; c["adj_after"][1] += 1
                if w["rel"] == "nmod" and h["upos"] in ("NOUN", "PROPN") and w["upos"] in ("NOUN", "PROPN", "PRON"):
                    c["poss_after"][0] += not before; c["poss_after"][1] += 1
            root = next((w for w in s if w["rel"] == "root"), None)   # is the main verb the last word, but for punctuation and its own auxiliaries?
            if root and root["upos"] == "VERB":
                after = [x for x in s if x["id"] > root["id"] and x["upos"] != "PUNCT" and not (x["head"] == root["id"] and x["rel"] in ("aux", "cop", "compound"))]
                c["verb_final"][0] += not after; c["verb_final"][1] += 1
    if not sents: continue
    out.append({"name": name, "code": code, "link": link, "sentences": sents, "tokens": toks,
                "m": {k: [round(100 * v[0] / v[1], 1) if v[1] >= 20 else None, v[1]] for k, v in c.items()}})
os.makedirs(os.path.join(ROOT, "data", "study"), exist_ok=True)
json.dump({"source": "Universal Dependencies treebanks (CC BY-SA 4.0): UD_Persian-Seraji and the Iranian dialect treebanks", "banks": out},
          open(os.path.join(ROOT, "data", "study", "word-order.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for b in out: print(f'{b["name"]:30} {b["sentences"]:6} sent  ' + "  ".join(f'{k}={v[0]}({v[1]})' for k, v in b["m"].items()))
