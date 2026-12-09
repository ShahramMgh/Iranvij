#!/usr/bin/env python3
"""Compare today's name parts with the place names of the Persepolis Fortification tablets.

Input : data/name-parts-regional.csv  (modern parts, their sorting and where they are found)
        data/pfa-place-names.csv      (491 ancient place names, from Hallock 1969)
        data/pfa-place-areas.csv      (areas of the tablets, from Arfaee 2008)
Output: data/ancient-modern-matches.csv   each pair of an ancient name and a modern part whose
                                          consonant skeletons are the same
        data/ancient-modern-matches.steps.tsv

Both names are reduced to a skeleton of consonant classes, because Elamite writing does not tell
voiced from voiceless consonants and has several signs for sibilants, and because Persian script
leaves short vowels out:
  P = p b f v w   T = t d   K = k g q   H = h ḫ x (Persian خ ح ه)   S = s š z c j ž and Persian س ش ز چ ج ژ ...
  R = r l   N = n   M = m
Vowels and the letters ا آ و ی ع ء are left out in Persian script, except و at the start of a word.
Repeated classes are merged (Elamite double consonants). A final -š of the Elamite name is left out
as well, since it is often an ending of the written form. Only skeletons of three classes or more
are compared: shorter ones match by chance too often.

Known identifications are used as a test of the method: Kurman = Kerman, Narezzaš = Neyriz (Arfaee),
Tirazziš = Shiraz, Šušan = Susa (Hallock).

Test: the match rate of the candidates (parts no dictionary explains) is compared with that of
ordinary Persian words, at skeletons of three and of four classes or more, with a one-sided Fisher
exact test. Persian words cannot keep pre-Iranian names, so if the candidates match the ancient names
no more often than Persian words do, the matches show no link beyond chance. (Shuffling the letters of
a part is not a fair baseline here: it makes skeletons that no real name has, so every group of real
words matches more often than its shuffled letters.)

Usage (from research/pre-iranian-layers): python3 scripts/compare_ancient.py
"""
import csv, re, collections

LAT = {}
for cls, letters in {"P": "pbfvw", "T": "td", "K": "kgq", "H": "hḫx", "S": "sšzcjžç", "R": "rl", "N": "n", "M": "m"}.items():
    for ch in letters:
        LAT[ch] = cls
FA = {}
for cls, letters in {"P": "بپف", "T": "تدط", "K": "کگقغك", "H": "خحه", "S": "سشزچجژصثذضظ", "R": "رل", "N": "ن", "M": "م"}.items():
    for ch in letters:
        FA[ch] = cls

def merge(seq):
    out = []
    for c in seq:
        if not out or out[-1] != c:
            out.append(c)
    return "".join(out)

def skel_ancient(name):
    n = name.lower().replace("ḫ", "h")
    n = re.sub(r"[^a-zšžḫç]", "", n)
    n = re.sub(r"š$", "", n)
    return merge(LAT[c] for c in n if c in LAT)

def skel_modern(part):
    p = re.sub("[ً-ٰٟ‌]", "", part)
    out = []
    for i, c in enumerate(p):
        if c == "و" and i == 0:
            out.append("P")
        elif c == "ه" and i == len(p) - 1:
            continue
        elif c in FA:
            out.append(FA[c])
    return merge(out)

CONTROLS = [("Kurman", "کرمان"), ("Narezzaš", "نیریز"), ("Tirazziš", "شیراز"), ("Šušan", "شوش")]

def fisher_greater(a, b, c, d):
    """One-sided Fisher exact test: is a/(a+b) larger than c/(c+d)?"""
    from math import lgamma, exp
    n1, n2, k = a + b, c + d, a + c
    lc = lambda n, r: lgamma(n + 1) - lgamma(r + 1) - lgamma(n - r + 1)
    tot = lc(n1 + n2, k)
    return min(1.0, sum(exp(lc(n1, i) + lc(n2, k - i) - tot) for i in range(a, min(n1, k) + 1)))

def group(r):
    if r["candidate"] == "yes" and r["verdict"] == "concentrated in the south-west":
        return "candidate, concentrated in the south-west"
    if r["candidate"] == "yes":
        return "candidate, elsewhere or too few areas"
    if r["origin"] == "Persian":
        return "Persian word"
    if r["origin"] == "Arabic":
        return "Arabic word"
    return "other"

def main():
    log = collections.OrderedDict()
    for anc, mod in CONTROLS:
        a, m = skel_ancient(anc), skel_modern(mod)
        log["test: %s (%s) / %s (%s)" % (anc, a, mod, m)] = "same" if a == m else "different"
    ancient = collections.defaultdict(list)
    area = {r["place_id"]: r["area"] for r in csv.DictReader(open("data/pfa-place-areas.csv", encoding="utf8"))}
    for r in csv.DictReader(open("data/pfa-place-names.csv", encoding="utf8")):
        for n in [r["name"]] + [v for v in r["variants"].split(" | ") if v]:
            s = skel_ancient(n)
            if len(s) >= 3:
                ancient[s].append((r["id"], r["name"], r["n_texts"], r["hallock_identification"], area.get(r["id"], "")))
    log["ancient names with a skeleton of >= 3 classes (distinct skeletons)"] = len(ancient)
    rows, total = [], collections.defaultdict(collections.Counter)
    for r in csv.DictReader(open("data/name-parts-regional.csv", encoding="utf8")):
        s = skel_modern(r["part"])
        if len(s) < 3:
            continue
        g = group(r)
        for L in (3, 4):
            if len(s) >= L:
                total[(g, L)]["n"] += 1
                total[(g, L)]["hit"] += s in ancient
        if s in ancient:
            for aid, aname, ntexts, ident, ar in dict.fromkeys(ancient[s]):
                rows.append({"skeleton": s, "modern_part": r["part"], "group": g, "origin": r["origin"],
                             "areas_south_west": r["areas_south_west"], "areas_elsewhere": r["areas_elsewhere"],
                             "main_provinces": r["main_provinces"], "ancient_id": aid, "ancient_name": aname,
                             "ancient_texts": ntexts, "ancient_area_arfaee": ar, "hallock_identification": ident})
    for L in (3, 4):
        for g in ("candidate, concentrated in the south-west", "candidate, elsewhere or too few areas",
                  "Persian word", "Arabic word", "other"):
            t = total[(g, L)]
            log["skeleton >= %d classes, %s: same as an ancient name" % (L, g)] = "%d of %d (%.1f%%)" % (
                t["hit"], t["n"], 100.0 * t["hit"] / max(1, t["n"]))
        for g in ("candidate, concentrated in the south-west", "candidate, elsewhere or too few areas"):
            a, b = total[(g, L)], total[("Persian word", L)]
            log["skeleton >= %d classes, %s more often than Persian words: p" % (L, g)] = "%.2g" % fisher_greater(
                a["hit"], a["n"] - a["hit"], b["hit"], b["n"] - b["hit"])
    log["pairs listed"] = len(rows)
    rows.sort(key=lambda x: (x["group"] != "candidate, concentrated in the south-west", x["group"], x["skeleton"]))
    with open("data/ancient-modern-matches.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    with open("data/ancient-modern-matches.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-75s %s" % (k, v))

if __name__ == "__main__":
    main()
