#!/usr/bin/env python3
"""Which everyday words of a south-western dialect are not forms of the Persian word they translate?

Input : raw/dialects/words-gurkani.csv        (Persian word and Gurkani form, Moqimi 2006, word list)
        raw/dialects/words-jiroft-kahnuj.csv  (Jiroft and Kahnuj glossary, Niknafs Dehqani 1998)
Output: data/dialect-words-gurkani.csv        (only the pairs where the forms differ, with page)
        data/dialect-words.steps.tsv

The Gurkani form (each variant written with "/") and the Persian word are reduced to consonant-class
skeletons as in compare_ancient.py (OCR's capital S is read as š, ? and : are dropped). They are
"the same word" when the longest common subsequence of the two skeletons covers at least half of the
longer one; otherwise "a different word". This keeps sound changes (Persian دود, Gurkani did) and
flags replacements (دهان, kap). Only the different words are published, with the book's page; the full
word list stays in raw/ (the book is under copyright).
For each different word, the Jiroft glossary is searched for a headword with the same skeleton: a word
found there too (skeleton of 3 classes or more, and the Persian word in its meaning) is not limited
to the south-west. The OCR of both books misses words, so "not in
Jiroft" is weak evidence.

Each different word was then read and given a suggested class (data/dialect-words-suggestions.csv,
written with the help of a language model, not checked against sources): OCR error, Persian, Arabic,
Turkic, Iranian dialect word, unknown.

Usage (from research/pre-iranian-layers): python3 scripts/dialect_words.py
"""
import csv, re, sys, collections
sys.path.insert(0, "scripts")
from compare_ancient import LAT, merge, skel_modern

def skel_latin(w):
    w = w.replace("S", "š").lower()
    w = re.sub(r"[^a-zšžç]", "", w)
    return merge(LAT[c] for c in w if c in LAT)

def lcs(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            t[i + 1][j + 1] = t[i][j] + 1 if a[i] == b[j] else max(t[i][j + 1], t[i + 1][j])
    return t[-1][-1]

def same(a, b):
    if not a or not b:
        return a == b
    return lcs(a, b) * 2 >= max(len(a), len(b))

def main():
    log = collections.OrderedDict()
    gur = list(csv.DictReader(open("raw/dialects/words-gurkani.csv", encoding="utf8")))
    jir = collections.defaultdict(list)
    for r in csv.DictReader(open("raw/dialects/words-jiroft-kahnuj.csv", encoding="utf8")):
        for k in {skel_modern(r["persian_headword"]), skel_latin(r["latin"])}:
            if len(k) >= 2:
                jir[k].append(r)
    log["Gurkani pairs read (OCR)"] = len(gur)
    out = []
    for r in gur:
        fa = skel_modern(r["gloss"])
        forms = [f for f in r["latin"].split("/") if f.strip()]
        sk = [skel_latin(f) for f in forms]
        if any(same(s, fa) for s in sk):
            continue
        word = r["gloss"].replace("\u200c", "").replace("ْ", "")
        hits = [j for s in sk if len(s) >= 3 for j in jir.get(s, []) if word in j["gloss"].replace("\u200c", "")]
        out.append({"persian": r["gloss"], "gurkani": r["latin"], "page": r["printed_page"],
                    "persian_skeleton": fa, "gurkani_skeleton": " / ".join(sk),
                    "same_skeleton_in_jiroft": "yes" if hits else "no",
                    "jiroft_example": "%s (p. %s)" % (hits[0]["persian_headword"] or hits[0]["latin"], hits[0]["printed_page"]) if hits else ""})
    sug = {r["gurkani"]: r for r in csv.DictReader(open("data/dialect-words-suggestions.csv", encoding="utf8"))}
    for o in out:
        o["suggested_class"] = sug.get(o["gurkani"], {}).get("class", "")
        o["suggestion"] = sug.get(o["gurkani"], {}).get("suggestion", "")
    log["a different word from the Persian"] = len(out)
    log["read one by one (suggestions, unverified)"] = "; ".join("%s %d" % kv for kv in collections.Counter(o["suggested_class"] for o in out).most_common())
    log["of these, same skeleton in the Jiroft glossary"] = sum(o["same_skeleton_in_jiroft"] == "yes" for o in out)
    with open("data/dialect-words-gurkani.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0])); w.writeheader(); w.writerows(out)
    with open("data/dialect-words.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-55s %s" % (k, v))

if __name__ == "__main__":
    main()
