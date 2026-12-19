#!/usr/bin/env python3
"""
histoviz — study: how much basic vocabulary the Iranian languages share by origin (study-shared-words.html).

From IE-CoR (research/sources/iecor/iecor.zip, CC BY 4.0): for every pair of Iranian varieties, the share of the meanings
that both have a word for, in which at least one of their words belongs to the same cognate set (= the same origin).
Loanwords count as IE-CoR codes them (a loan gets the cognate set of its source). The result is a matrix and, for each
variety, its share with Persian. Output: data/study/shared-words.json. Run: python3 tools/study-cognates.py
"""
import csv, io, json, os, zipfile, collections
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
z = zipfile.ZipFile(os.path.join(ROOT, "research", "sources", "iecor", "iecor.zip"))
def rd(end):
    n = next(x for x in z.namelist() if x.endswith(end))
    return list(csv.DictReader(io.TextIOWrapper(z.open(n), encoding="utf-8")))
L = {r["ID"]: r for r in rd("cldf/languages.csv") if (r.get("Clade") or "").endswith(";Iranic") or r["Name"] == "Vedic: Early"}   # Iranic, and Vedic for comparison
tree_of = {}   # IE-CoR name → our language page, from data/lang (tools/lang-data.py)
LD = os.path.join(ROOT, "data", "lang")
for f in os.listdir(LD):
    if len(f) == 13 and f.endswith(".json"):
        for x in json.load(open(os.path.join(LD, f), encoding="utf-8")).get("iecor", []): tree_of.setdefault(x["name"], f[:8])
cog = collections.defaultdict(set)
for r in rd("cldf/cognates.csv"): cog[r["Form_ID"]].add(r["Cognateset_ID"])
sets = collections.defaultdict(lambda: collections.defaultdict(set))   # lang → meaning → cognate sets
for f in rd("cldf/forms.csv"):
    if f["Language_ID"] in L and cog[f["ID"]]: sets[f["Language_ID"]][f["Parameter_ID"]] |= cog[f["ID"]]
ids = [i for i in L if len(sets[i]) >= 60]
def share(a, b):
    both = [m for m in sets[a] if m in sets[b]]
    if len(both) < 40: return None, len(both)
    same = sum(1 for m in both if sets[a][m] & sets[b][m])
    return round(100 * same / len(both), 1), len(both)
langs = [{"id": i, "name": L[i]["Name"], "clade": L[i].get("clade_name") or "", "lat": L[i]["Latitude"] and float(L[i]["Latitude"]),
          "lon": L[i]["Longitude"] and float(L[i]["Longitude"]), "historical": L[i].get("historical") == "true", "meanings": len(sets[i]),
          "gl": L[i].get("Glottocode"), "tree": tree_of.get(L[i]["Name"])} for i in ids]
M = [[share(a, b)[0] if a != b else 100 for b in ids] for a in ids]
pers = next(i for i in ids if L[i]["Name"] == "Persian: Tehran")
os.makedirs(os.path.join(ROOT, "data", "study"), exist_ok=True)
json.dump({"source": "IE-CoR, Indo-European Cognate Relationships (Heggarty et al. 2023), CC BY 4.0", "persian": ids.index(pers), "langs": langs, "m": M},
          open(os.path.join(ROOT, "data", "study", "shared-words.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
for l, row in sorted(zip(langs, M), key=lambda x: -(x[1][ids.index(pers)] or 0)): print(f'{row[ids.index(pers)]:>6}  {l["name"]}  ({l["clade"]}, {l["meanings"]})')
