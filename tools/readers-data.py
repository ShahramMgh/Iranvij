#!/usr/bin/env python3
"""
histoviz — data for the inscription readers (readers.html).

1. Old Persian royal inscriptions, from ARIo (Achaemenid Royal Inscriptions online, Oracc, CC0;
   research/sources/ario/ario.zip): for each inscription with Old Persian text, its lines, and in each line its words
   with the transliteration, the normalised form, the English gloss and the part of speech, as the editors lemmatised them.
2. The trilingual inscription of Shapur I at the Kaʿba-ye Zardosht (ŠKZ), from the Zenodo dataset 15050878 (CC BY 4.0;
   research/sources/skz-alignment): Greek, Parthian and Middle Persian line by line, and the word alignments.

Output: data/readers/op-index.json, data/readers/op-<Q id>.json, data/readers/skz.json. Run: python3 tools/readers-data.py
"""
import csv, json, os, re, zipfile, collections

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
S = os.path.join(ROOT, "research", "sources")
OUT = os.path.join(ROOT, "data", "readers")
os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ ARIo
z = zipfile.ZipFile(os.path.join(S, "ario", "ario.zip"))
cat = json.loads(z.read("ario/catalogue.json"))["members"]
index = []
for q, m in cat.items():
    if "Persian" not in (m.get("language") or ""): continue
    try: d = json.loads(z.read(f"ario/corpusjson/{q}.json"))
    except (KeyError, ValueError): continue
    lines, cur = [], None
    def walk(n):
        global cur
        if isinstance(n, list):
            for x in n: walk(x)
            return
        if not isinstance(n, dict): return
        if n.get("node") == "d" and n.get("type") == "line-start":
            cur = {"n": n.get("label") or n.get("n") or "", "w": []}; lines.append(cur)
        elif n.get("node") == "l":
            f = n.get("f") or {}
            if f.get("lang", "").startswith("peo") and cur is not None:
                cur["w"].append([f.get("form") or n.get("frag") or "", f.get("norm") or f.get("cf") or "", f.get("sense") or f.get("gw") or "", f.get("pos") or ""])
        for k in ("cdl",):
            if k in n: walk(n[k])
    walk(d.get("cdl", []))
    lines = [l for l in lines if l["w"]]
    if not lines: continue
    words = sum(len(l["w"]) for l in lines)
    rec = {"q": q, "name": m.get("designation", "").replace("  ", " "), "code": (m.get("display_name") or "").replace("ARIo ", ""),
           "place": m.get("provenience") or "", "king": m.get("subgenre") or "", "langs": m.get("language") or "", "words": words,
           "url": f"https://oracc.museum.upenn.edu/ario/{q}/html"}
    json.dump({**rec, "lines": lines}, open(os.path.join(OUT, f"op-{q}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    index.append(rec)
KINGS = ["Ariaramnes", "Arsames", "Cyrus II", "Darius I", "Xerxes I", "Artaxerxes I", "Darius II", "Artaxerxes II", "Artaxerxes III"]
index.sort(key=lambda r: (next((i for i, k in enumerate(KINGS) if r["king"].startswith(k) and (len(r["king"]) == len(k) or not r["king"][len(k)].isalnum())), 99),
                          [int(x) if x.isdigit() else x for x in re.split(r"(\d+)", r["name"])]))
json.dump({"source": "ARIo — Achaemenid Royal Inscriptions online (Oracc), CC0", "texts": index},
          open(os.path.join(OUT, "op-index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(index), "Old Persian inscriptions,", sum(r["words"] for r in index), "words")

# ------------------------------------------------------------------ ŠKZ
K = os.path.join(S, "skz-alignment")
rows = list(csv.reader(open(os.path.join(K, "SKZ-sentence-level.csv"), encoding="utf-8")))
head, rows = rows[0], rows[1:]
lines = [{"n": re.sub(r"\D", "", r[0]), "gr": r[1].strip(), "paT": r[2].strip(), "pa": r[3].strip(), "mp": r[4].strip()} for r in rows if len(r) >= 5 and r[0].strip()]
pairs = collections.defaultdict(list)
for r in csv.DictReader(open(os.path.join(K, "alignment-pairs.tsv"), encoding="utf-8"), delimiter="\t"):
    n = re.sub(r"\D", "", r.get("Line ") or r.get("Line") or "")
    if n: pairs[n].append([r["Greek"].strip(), r["Parthian"].strip(), r["Middle Persian"].strip()])
for l in lines: l["al"] = pairs.get(l["n"], [])
json.dump({"source": "ŠKZ word-level alignment and named entities, Zenodo 15050878, CC BY 4.0", "lines": lines},
          open(os.path.join(OUT, "skz.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(lines), "ŠKZ lines,", sum(len(l["al"]) for l in lines), "aligned pairs")
