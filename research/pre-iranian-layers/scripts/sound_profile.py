#!/usr/bin/env python3
"""Do the unexplained name parts sound more like the Elamite place names of the Persepolis tablets
than like Persian or Arabic words? A test that needs no dictionary and no single match.

Input : data/pfa-place-names.csv       (491 place names of the tablets, Hallock 1969, with variants)
        data/name-parts-regional.csv   (today's parts, their origin and where they are found)
        data/name-parts.csv            (root family of each part, from the Wiktionary etymology)
Output: data/sound-profile.csv         every part with its score
        data/sound-profile.steps.tsv   how well the models tell the groups apart, and group results

Every word is reduced to its skeleton of consonant classes (as in compare_ancient.py), with a start
and an end mark. Three models of consonant pairs (bigrams, add-0.5 smoothing) are trained: on the
Elamite place names; on parts of today's names whose Wiktionary root is Iranian; on parts whose root
is Semitic (Arabic). Each part's score is (log P[Elamite] - log P[Persian]) per class: above zero, it
sounds more like the Elamite names. Scores are cross-fitted: a word is always scored by models that
did not see it (five folds).

First the models are tested: if held-out Elamite names do not score higher than held-out Persian
parts (AUC well above 0.5), the test cannot say anything. Then the groups are compared with
Mann-Whitney AUCs: unexplained parts concentrated in the south-west, unexplained parts elsewhere,
Persian and Arabic parts.

Limits: many place names of the tablets are Iranian names written in Elamite script, and Elamite
script writes consonant clusters with extra vowels and voicing loosely; the Elamite model therefore
learns partly the Elamite way of writing, not only Elamite sounds.

Usage (from research/pre-iranian-layers): python3 scripts/sound_profile.py
"""
import csv, math, random, sys, collections
sys.path.insert(0, "scripts")
from compare_ancient import skel_ancient, skel_modern

CLASSES = "PTKHSRNM"

def train(words):
    c = collections.defaultdict(collections.Counter)
    for w in words:
        s = "^" + w + "$"
        for a, b in zip(s, s[1:]):
            c[a][b] += 1
    return c

def logp(model, w, k=0.5):
    s = "^" + w + "$"
    out = len(CLASSES) + 1
    return sum(math.log((model[a][b] + k) / (sum(model[a].values()) + k * out)) for a, b in zip(s, s[1:]))

def auc(pos, neg):
    """P(a random pos scores higher than a random neg), ties counting half."""
    allv = sorted([(v, 1) for v in pos] + [(v, 0) for v in neg])
    rank, i, r1 = 1, 0, 0.0
    while i < len(allv):
        j = i
        while j < len(allv) and allv[j][0] == allv[i][0]:
            j += 1
        avg = (rank + rank + (j - i) - 1) / 2.0
        r1 += avg * sum(1 for x in allv[i:j] if x[1])
        rank += j - i
        i = j
    n1, n0 = len(pos), len(neg)
    return (r1 - n1 * (n1 + 1) / 2.0) / (n1 * n0)

def folds(items, k=5, seed=1):
    items = list(items)
    random.Random(seed).shuffle(items)
    return [items[i::k] for i in range(k)]

def main():
    log = collections.OrderedDict()
    elx = set()
    for r in csv.DictReader(open("data/pfa-place-names.csv", encoding="utf8")):
        for n in [r["name"]] + [v for v in r["variants"].split(" | ") if v]:
            s = skel_ancient(n)
            if len(s) >= 2:
                elx.add(s)
    root = {r["part"]: r.get("root_family", "") for r in csv.DictReader(open("data/name-parts.csv", encoding="utf8"))}
    parts = []
    for r in csv.DictReader(open("data/name-parts-regional.csv", encoding="utf8")):
        s = skel_modern(r["part"])
        if len(s) < 2:
            continue
        if r["candidate"] == "yes":
            g = "unexplained, concentrated in the south-west" if r["verdict"] == "concentrated in the south-west" else "unexplained, elsewhere or too few areas"
        elif root.get(r["part"]) == "Indo-European (Iranian)":
            g = "Iranian root"
        elif root.get(r["part"]) == "Semitic":
            g = "Semitic (Arabic) root"
        else:
            g = "other"
        parts.append((r["part"], s, g))
    log["Elamite skeletons (2 classes or more)"] = len(elx)
    log["today's parts (2 classes or more)"] = len(parts)
    per = [p for p in parts if p[2] == "Iranian root"]
    ara = [p for p in parts if p[2] == "Semitic (Arabic) root"]
    score, elx_score = {}, {}
    ef, pf, af = folds(sorted(elx)), folds(per), folds(ara)
    for i in range(5):
        E = train([w for j in range(5) if j != i for w in ef[j]])
        P = train([p[1] for j in range(5) if j != i for p in pf[j]])
        A = train([p[1] for j in range(5) if j != i for p in af[j]])
        held = set(p[0] for p in pf[i]) | set(p[0] for p in af[i])
        for w in ef[i]:
            elx_score[w] = (logp(E, w) - logp(P, w)) / (len(w) + 1)
        for name, s, g in parts:
            if name in held or (g not in ("Iranian root", "Semitic (Arabic) root") and i == 0):
                score[name] = ((logp(E, s) - logp(P, s)) / (len(s) + 1), (logp(E, s) - logp(A, s)) / (len(s) + 1))
    by = collections.defaultdict(list)
    for name, s, g in parts:
        if name in score:
            by[g].append(score[name][0])
    log["test: held-out Elamite names score above held-out Iranian-root parts (AUC)"] = "%.3f" % auc(list(elx_score.values()), by["Iranian root"])
    log["test: held-out Elamite names score above held-out Semitic-root parts (AUC)"] = "%.3f" % auc(list(elx_score.values()), by["Semitic (Arabic) root"])
    for g in ("unexplained, concentrated in the south-west", "unexplained, elsewhere or too few areas", "Semitic (Arabic) root", "other"):
        log["%s: parts / sound more like the Elamite names than Iranian-root parts do (AUC)" % g] = "%d / %.3f" % (
            len(by[g]), auc(by[g], by["Iranian root"]))
        log["%s: share scoring above zero" % g] = "%.1f%%" % (100.0 * sum(v > 0 for v in by[g]) / max(1, len(by[g])))
    log["Iranian root: share scoring above zero"] = "%.1f%%" % (100.0 * sum(v > 0 for v in by["Iranian root"]) / len(by["Iranian root"]))
    log["Elamite names (held out): share scoring above zero"] = "%.1f%%" % (100.0 * sum(v > 0 for v in elx_score.values()) / len(elx_score))
    with open("data/sound-profile.csv", "w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(["part", "skeleton", "group", "elamite_vs_iranian", "elamite_vs_arabic"])
        for name, s, g in sorted(parts, key=lambda p: -score.get(p[0], (-9, 0))[0]):
            if name in score:
                w.writerow([name, s, g, "%.3f" % score[name][0], "%.3f" % score[name][1]])
    with open("data/sound-profile.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-95s %s" % (k, v))

if __name__ == "__main__":
    main()
