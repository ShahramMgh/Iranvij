#!/usr/bin/env python3
"""
histoviz — IE-CoR words for the glossary meanings (glossary-word.html): for each of IE-CoR's 170 basic meanings, keyed by
its Persian word, the word in every Iranian language of IE-CoR, with whether it shares its origin with the Persian word.
Output: data/lang/by-meaning.json. Run after tools/lang-data.py: python3 tools/meaning-iecor.py
"""
import csv, io, json, os, zipfile, collections
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
z = zipfile.ZipFile(os.path.join(ROOT, "research", "sources", "iecor", "iecor.zip"))
def rd(end):
    n = next(x for x in z.namelist() if x.endswith(end))
    return list(csv.DictReader(io.TextIOWrapper(z.open(n), encoding="utf-8")))
L = {r["ID"]: r for r in rd("cldf/languages.csv") if (r.get("Clade") or "").endswith(";Iranic")}
P = {r["ID"]: r["Name"] for r in rd("cldf/parameters.csv")}
cog = collections.defaultdict(set)
for r in rd("cldf/cognates.csv"): cog[r["Form_ID"]].add(r["Cognateset_ID"])
pers = next(k for k, v in L.items() if v["Name"] == "Persian: Tehran")
F = collections.defaultdict(lambda: collections.defaultdict(list))
for f in rd("cldf/forms.csv"):
    if f["Language_ID"] in L: F[f["Parameter_ID"]][f["Language_ID"]].append(f)
tree_of = {}
LD = os.path.join(ROOT, "data", "lang")
for fn in os.listdir(LD):
    if len(fn) == 13 and fn.endswith(".json"):
        for x in json.load(open(os.path.join(LD, fn), encoding="utf-8")).get("iecor", []): tree_of.setdefault(x["name"], fn[:8])
out = {}
for pid, langs in F.items():
    pf = langs.get(pers) or []
    if not pf: continue
    key = (pf[0].get("native_script") or "").strip().replace("ي", "ی").replace("ك", "ک")
    if not key: continue
    pc = set().union(*[cog[f["ID"]] for f in pf])
    rows = []
    for lid, fs in langs.items():
        if lid == pers: continue
        w = " / ".join(dict.fromkeys((f.get("native_script") or "").strip() or f["Form"] for f in fs))
        ipa = " / ".join(dict.fromkeys(f.get("phon_form") or f.get("Phonemic") or "" for f in fs if f.get("phon_form") or f.get("Phonemic")))
        same = int(any(cog[f["ID"]] & pc for f in fs))
        rows.append([L[lid]["Name"], tree_of.get(L[lid]["Name"]), w, ipa, same, 1 if L[lid].get("historical") == "true" else 0])
    rows.sort(key=lambda r: (-r[4], r[5], r[0]))
    out[key] = {"en": P[pid], "fa": key, "rows": rows}
json.dump(out, open(os.path.join(LD, "by-meaning.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "meanings")
