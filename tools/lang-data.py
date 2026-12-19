#!/usr/bin/env python3
"""
histoviz — data for the language pages (language.html?v=<tree id>), from the open datasets in research/sources/.

For each variety of the language tree (js/lang-tree-data.js) it gathers, when the datasets have it:
  - basic words: IE-CoR (about 170 meanings, with cognate sets: we mark whether the word shares its origin with
    the Persian word, and whether IE-CoR marks it as a loan); ASJP (40-word lists, often of single villages);
  - example sentences with Persian and English: PARME (MIT);
  - places: the coordinates of the ASJP and IE-CoR lists.
Matching: Glottolog code and ISO 639-3 code, from the tree and from Wikidata (js/lang-wiki-data.js); a family or
group node is never matched by code, only real languages and dialects.

Output: data/lang/<tree id>.json, data/lang/index.json (which ids have what) and data/lang/meanings.json
(meaning labels in English and Persian). Run: python3 tools/lang-data.py
"""
import csv, io, json, os, re, zipfile, random, collections, html

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
S = os.path.join(ROOT, "research", "sources")
OUT = os.path.join(ROOT, "data", "lang")
csv.field_size_limit(10 ** 9)

def js_obj(path, var):
    import subprocess
    js = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window[process.argv[2]]))"
    return json.loads(subprocess.run(["node", "-e", js, os.path.join(ROOT, path), var], capture_output=True, text=True, check=True).stdout)

def zcsv(zpath, inner_end):
    z = zipfile.ZipFile(zpath)
    name = next(n for n in z.namelist() if n.endswith(inner_end))
    return list(csv.DictReader(io.TextIOWrapper(z.open(name), encoding="utf-8")))

# ------------------------------------------------------------------ the tree and its codes
tree = js_obj("js/lang-tree-data.js", "LANG_TREE")["nodes"]
wiki = js_obj("js/lang-wiki-data.js", "LANG_WIKI")["w"]
LEAFY = ("language", "dialect", "variety", "dialect group", "language cluster", "")
codes = {}            # tree id → {"gl": set, "iso": set}
for n in tree:
    if n["en"].startswith("("): continue
    t = (n.get("type") or "").lower()
    if "family" in t or "branch" in t or "group" == t: continue
    gl, iso = set(), set()
    if n.get("glotto"): gl.add(n["glotto"])
    if n.get("iso") and "family" not in t: iso.add(n["iso"])
    w = wiki.get(n["id"]) or {}
    if w.get("gl"): gl.add(w["gl"])
    if w.get("iso"): iso.add(w["iso"])
    if gl or iso: codes[n["id"]] = {"gl": gl, "iso": iso, "type": t}
by_gl, by_iso = collections.defaultdict(list), collections.defaultdict(list)
for i, c in codes.items():
    for g in c["gl"]: by_gl[g].append(i)
    for s in c["iso"]: by_iso[s].append(i)

def match(gl, iso):
    """tree ids for a dataset language: by Glottolog code first; by ISO only when it picks out one language node"""
    if gl and by_gl.get(gl): return by_gl[gl]
    hits = by_iso.get(iso) or []
    langs = [h for h in hits if codes[h]["type"] == "language"]
    return langs[:1] or hits[:1]

import unicodedata
norm = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
names = collections.defaultdict(list)
for n in tree:
    if n["en"].startswith("(") or "family" in (n.get("type") or ""): continue
    for s_ in [n["en"]] + (n.get("alt") or []):
        k = norm(re.sub(r"\b(dialects?|group|language|persian)\b", "", s_, flags=re.I))
        if len(k) >= 4 and n["id"] not in names[k]:
            if s_ == n["en"]: names[k].insert(0, n["id"])   # a main name comes before another node's other name
            else: names[k].append(n["id"])
tree_by = {n["id"]: n for n in tree}
node_iso = {n["id"]: ({n["iso"]} if n.get("iso") else set()) | ({(wiki.get(n["id"]) or {}).get("iso")} - {None}) for n in tree}
GENERIC = {"kurdish", "southern", "northern", "central", "eastern", "western", "luri", "tatic", "pashto", "farsi", "mixed", "rural",
           "formal", "luristani", "balochi", "ossetic", "ossetian", "persian", "dialect"}
def by_name(asjp_name, iso=None):
    ids = by_name_(asjp_name)
    if ids and iso and node_iso.get(ids[0]) and iso not in node_iso[ids[0]]: return []   # the codes disagree: trust the code
    return ids
def by_name_(asjp_name):
    """an ASJP list named after a place or dialect (TATIC_VAFSI, S_LURI_MAMASANI_1) → the tree's dialect of that name"""
    toks = [t for t in asjp_name.lower().split("_") if not t.isdigit() and len(t) > 1]
    whole = norm("".join(toks))
    if names.get(whole): return names[whole][:1]
    for t in reversed(toks):
        if t in GENERIC: continue
        k = norm(t)
        if names.get(k) and (len(names[k]) == 1 or tree_by[names[k][0]]["en"] and norm(tree_by[names[k][0]]["en"]) == k): return names[k][:1]
    return []

data = collections.defaultdict(lambda: {"places": []})

# ------------------------------------------------------------------ IE-CoR
IE = os.path.join(S, "iecor", "iecor.zip")
meanings = {}
if os.path.exists(IE):
    L = {r["ID"]: r for r in zcsv(IE, "cldf/languages.csv")}
    P = {r["ID"]: r for r in zcsv(IE, "cldf/parameters.csv")}
    F = zcsv(IE, "cldf/forms.csv")
    cog = collections.defaultdict(set)
    for r in zcsv(IE, "cldf/cognates.csv"): cog[r["Form_ID"]].add(r["Cognateset_ID"])
    pers = next(k for k, v in L.items() if v["Name"] == "Persian: Tehran")
    pcog = collections.defaultdict(set); pform = {}
    for f in F:
        if f["Language_ID"] == pers:
            pcog[f["Parameter_ID"]] |= cog[f["ID"]]
            pform.setdefault(f["Parameter_ID"], f.get("native_script") or f["Form"])
    for pid, p in P.items():
        meanings["i" + pid] = {"en": p["Name"], "fa": pform.get(pid, "")}
    forms = collections.defaultdict(lambda: collections.defaultdict(list))
    for f in F: forms[f["Language_ID"]][f["Parameter_ID"]].append(f)
    for lid, l in L.items():
        if "Iran" not in (l.get("clade_name") or "") and "Iran" not in (l.get("Clade") or ""): continue
        ids = match(l.get("Glottocode"), l.get("ISO639P3code"))
        if not ids: continue
        rows = []
        for pid in sorted(forms[lid], key=lambda x: P[x]["Name"]):
            fs = forms[lid][pid]
            word = " / ".join(dict.fromkeys((f.get("native_script") or "").strip() or f["Form"] for f in fs))
            ipa = " / ".join(dict.fromkeys(f.get("phon_form") or f.get("Phonemic") or "" for f in fs if f.get("phon_form") or f.get("Phonemic")))
            same = None if lid == pers else int(any(cog[f["ID"]] & pcog[pid] for f in fs))
            loan = int(any((f.get("Loan") or "").lower() in ("true", "1") or "borrow" in (f.get("Comment") or "").lower() for f in fs))
            rows.append(["i" + pid, word, ipa, same, loan])
        for i in ids:
            d = data[i]
            d.setdefault("iecor", []).append({"name": l["Name"], "lat": float(l["Latitude"] or 0) or None, "lon": float(l["Longitude"] or 0) or None,
                                              "note": l.get("loc_justification") or "", "rows": rows})
            if l["Latitude"]: d["places"].append([round(float(l["Latitude"]), 3), round(float(l["Longitude"]), 3), l["Name"], "IE-CoR"])

# ------------------------------------------------------------------ ASJP
AS = os.path.join(S, "asjp", "asjp.zip")
FA40 = {"I": "من", "you": "تو", "we": "ما", "one": "یک", "two": "دو", "person": "آدم", "fish": "ماهی", "dog": "سگ", "louse": "شپش",
        "tree": "درخت", "leaf": "برگ", "skin": "پوست", "blood": "خون", "bone": "استخوان", "horn": "شاخ", "ear": "گوش", "eye": "چشم",
        "nose": "بینی", "tooth": "دندان", "tongue": "زبان", "knee": "زانو", "hand": "دست", "breast": "سینه", "liver": "جگر", "drink": "نوشیدن",
        "see": "دیدن", "hear": "شنیدن", "die": "مردن", "come": "آمدن", "sun": "خورشید", "star": "ستاره", "water": "آب", "stone": "سنگ",
        "fire": "آتش", "path": "راه", "mountain": "کوه", "night": "شب", "full": "پُر", "new": "نو", "name": "نام"}
if os.path.exists(AS):
    L = {r["ID"]: r for r in zcsv(AS, "cldf/languages.csv")
         if re.search(r"(^|,)Iranian", r.get("classification_glottolog") or "") or (r.get("classification_wals") or "").upper().startswith("IE.IRANIAN")}
    P = {r["ID"]: r["Name"].lstrip("*") for r in zcsv(AS, "cldf/parameters.csv")}
    for pid, nm in P.items():
        meanings["a" + pid] = {"en": nm, "fa": FA40.get(nm, "")}
    rows = collections.defaultdict(dict)
    for f in zcsv(AS, "cldf/forms.csv"):
        if f["Language_ID"] in L:
            seg = (f.get("Segments") or "").replace(" ", "") or f["Form"]
            rows[f["Language_ID"]].setdefault(f["Parameter_ID"], []).append(seg)
    for lid, l in L.items():
        ids = by_name(l["Name"], l.get("ISO639P3code")) or match(l.get("Glottocode"), l.get("ISO639P3code"))
        if not ids or not rows[lid]: continue
        nm = l["Name"].replace("_", " ").title()
        lst = [["a" + p, " / ".join(dict.fromkeys(v))] for p, v in sorted(rows[lid].items(), key=lambda x: int(x[0]))]
        for i in ids:
            d = data[i]
            d.setdefault("asjp", []).append({"name": nm, "lat": float(l["Latitude"]) if l["Latitude"] else None,
                                             "lon": float(l["Longitude"]) if l["Longitude"] else None, "rows": lst})
            if l["Latitude"]: d["places"].append([round(float(l["Latitude"]), 3), round(float(l["Longitude"]), 3), nm, "ASJP"])

# ------------------------------------------------------------------ PARME sentences
PI = os.path.join(S, "parme", "index.json")
if os.path.exists(PI):
    idx = json.load(open(PI, encoding="utf-8"))
    for fn, meta in idx["files"].items():
        tid = (meta.get("tree") or "").split(" ")[0]
        if not tid or not fn.startswith("en-fa-"): continue
        rs = list(csv.reader(open(os.path.join(S, "parme", "corpora", fn), encoding="utf-8"), delimiter="\t"))
        head, rs = rs[0], [r for r in rs[1:] if len(r) >= 5 and r[2].strip() and 3 <= len(r[2].split()) <= 14]
        random.Random(fn).shuffle(rs)
        pick, seen = [], set()
        for r in rs:   # spread the sample over the varieties and counties
            k = (r[3], r[4])
            if sum(1 for p in pick if (p[3], p[4]) == k) >= 6 and len(seen) > 1: continue
            seen.add(k); pick.append([r[2].strip(), r[1].strip(), r[0].strip(), r[3].strip(), r[4].strip()])
            if len(pick) >= 40: break
        data[tid]["sentences"] = {"src": "PARME", "n": meta["sentences"], "rows": pick}


# ------------------------------------------------------------------ Tatoeba sentences, for varieties without PARME sentences
TA = os.path.join(S, "tatoeba")
ENG = os.path.join(TA, "eng_sentences.tsv.bz2")
if os.path.exists(ENG):
    import bz2
    sent, links = {}, collections.defaultdict(lambda: {"eng": [], "pes": []})
    for f in os.listdir(TA):
        m = re.fullmatch(r"([a-z]{3})-(eng|pes)_links\.tsv", f)
        if not m: continue
        for l in open(os.path.join(TA, f), encoding="utf-8"):
            a = l.rstrip("\n").split("\t")
            if len(a) >= 2: links[(m.group(1), a[0])][m.group(2)].append(a[1])
    need = {x for v in links.values() for x in v["eng"] + v["pes"]}
    for l in bz2.open(ENG, "rt", encoding="utf-8"):
        a = l.rstrip("\n").split("\t")
        if a[0] in need: sent[a[0]] = a[2]
    for l in open(os.path.join(TA, "pes_sentences.tsv"), encoding="utf-8"):
        a = l.rstrip("\n").split("\t")
        if len(a) >= 3 and a[0] in need: sent[a[0]] = a[2]
    for f in sorted(os.listdir(TA)):
        m = re.fullmatch(r"([a-z]{3})_sentences\.tsv", f)
        if not m or m.group(1) in ("pes", "pal"): continue
        iso = m.group(1); ids = match(None, {"diq": "zza", "kiu": "zza"}.get(iso, iso)) or match(None, iso)
        if not ids: continue
        rows = []
        for l in open(os.path.join(TA, f), encoding="utf-8"):
            a = l.rstrip("\n").split("\t")
            if len(a) < 3: continue
            lk = links.get((iso, a[0]))
            en = next((sent[x] for x in (lk or {}).get("eng", []) if x in sent), "")
            if not en or not (3 <= len(a[2].split()) <= 14): continue
            pe = next((sent[x] for x in lk.get("pes", []) if x in sent), "")
            rows.append([a[2], pe, en, "Tatoeba", "#" + a[0]])
        random.Random(iso).shuffle(rows)
        for i in ids:
            if (data[i].get("sentences") or {}).get("src") == "PARME" or not rows: continue
            old = (data[i].get("sentences") or {}).get("rows", [])
            data[i]["sentences"] = {"src": "Tatoeba", "n": len(rows) + len(old), "rows": (old + rows)[:40]}

# ------------------------------------------------------------------ write
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if re.fullmatch(r"[0-9a-f]{8}\.json", f): os.remove(os.path.join(OUT, f))
index = {}
for i, d in data.items():
    seen, pl = set(), []
    for p in d["places"]:
        k = (p[0], p[1])
        if k not in seen: seen.add(k); pl.append(p)
    d["places"] = pl
    json.dump(d, open(os.path.join(OUT, i + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    index[i] = {"w": sum(len(x["rows"]) for x in d.get("iecor", [])) + sum(len(x["rows"]) for x in d.get("asjp", [])),
                "s": len((d.get("sentences") or {}).get("rows", [])), "p": len(pl)}
json.dump(index, open(os.path.join(OUT, "index.json"), "w"), separators=(",", ":"))
json.dump(meanings, open(os.path.join(OUT, "meanings.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(index), "varieties with data;", sum(1 for v in index.values() if v["w"]), "with words,",
      sum(1 for v in index.values() if v["s"]), "with sentences,", sum(1 for v in index.values() if v["p"]), "with places")

# ------------------------------------------------------------------ all places, for the language map (language-map.html)
pts = []
for i, d in data.items():
    for p in d["places"]: pts.append([p[0], p[1], i, p[2], p[3]])
json.dump(pts, open(os.path.join(OUT, "places.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(pts), "points for the language map")
