#!/usr/bin/env python3
"""Distances between the dialects of the library, from all the meanings their word lists share.

The 100 meanings of the Leipzig-Jakarta list (scripts/dialect_concepts.py) are too few here: most
dialect dictionaries leave out the words that are the same as in Persian, and two books share only
10 to 35 of the 100. Instead every pair of word lists is compared on all the Persian meanings both
give.

1. Word list of each dialect (BOOKS of scripts/dialect_concepts.py): the first clause of each
   entry's meaning, normalised, kept when it has one or two words (a plain meaning, not a
   description); the first form for each meaning. Where the book also prints the word in Persian
   script, the two spellings must share their consonants (OCR check).
2. Dialects with 150 plain meanings or more; while a pair shares fewer than MIN_SHARED (40), the
   dialect with most such pairs is left out. For each pair: LDN, the mean Levenshtein
   distance of the two forms divided by the longer length, over the shared meanings; and LDND, LDN
   divided by the mean distance between forms of different meanings in the same two lists (up to
   3,000 random pairs), which removes the share of resemblance due to chance and to the two
   transcriptions (Wichmann et al. 2010, LDND).
3. A tree by average linkage (UPGMA) on LDND; 200 bootstrap resamples of the shared meanings of
   each pair give the share of resamples in which each group of the tree comes back.

Output: data/dialect-distances.csv (pairs), data/dialect-tree.svg, data/dialect-distances.steps.tsv
Usage (from research/pre-iranian-layers): python3 scripts/dialect_distances.py
"""
import csv, random, re, sys, itertools, collections
sys.path.insert(0, "scripts")
import dialect_concepts as D

MIN_SHARED = 40
random.seed(1)

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]

def ldn(a, b):
    return lev(a, b) / max(len(a), len(b))

def word_lists():
    lists, steps = {}, []
    for key, (label, which, ff, mf, mode, sw) in D.BOOKS.items():
        rows = list(csv.DictReader(open("raw/dialects/words-%s.csv" % key.split("/")[0], encoding="utf8")))
        if which:
            rows = [r for r in rows if r.get("form_on_line") == which]
        m, misread = {}, 0
        for r in rows:
            f = D.norm_lat(r.get(ff))
            if len(f) < 2:
                continue
            if sw and not D.agree(f, D.script_of(r, sw)):
                misread += 1; continue
            cl = D.clauses(r.get(mf))
            if not cl:
                continue
            k = re.sub(r"\s+", " ", D.norm_fa(cl[0]))
            if mode == "start":                    # the cell ends with the dialect word in Persian script
                k = " ".join(k.split()[:-1]) or k
            if 1 <= len(k.split()) <= 2 and k not in m:
                m[k] = f
        lists[label] = m
        steps.append((label, len(rows), misread, len(m)))
    return lists, steps

def distances(A, B, keys):
    d = sum(ldn(A[k], B[k]) for k in keys) / len(keys)
    pairs = [(a, b) for a, b in ((random.choice(keys), random.choice(keys)) for _ in range(3000)) if a != b]
    base = sum(ldn(A[a], B[b]) for a, b in pairs) / len(pairs)
    return d, d / base

def upgma(names, dist):
    """Average linkage; returns the groups (frozensets) in order of joining and the merge heights."""
    clusters = {frozenset([n]): 1 for n in names}
    dd = {frozenset([frozenset([a]), frozenset([b])]): dist[frozenset([a, b])] for a, b in itertools.combinations(names, 2)}
    joins = []
    while len(clusters) > 1:
        pair = min(dd, key=dd.get)
        a, b = tuple(pair)
        h = dd.pop(pair)
        c = a | b
        for o in list(clusters):
            if o in (a, b):
                continue
            da, db = dd.pop(frozenset([a, o])), dd.pop(frozenset([b, o]))
            dd[frozenset([c, o])] = (da * len(a) + db * len(b)) / (len(a) + len(b))
        del clusters[a], clusters[b]
        clusters[c] = 1
        joins.append((a, b, h))
    return joins

def svg(names, joins, support, path):
    order = list(next(iter([j[0] | j[1] for j in joins[-1:]])))
    # leaf order from the joins (depth first)
    def leaves(c):
        for a, b, h in joins:
            if a | b == c:
                return leaves(a) + leaves(b)
        return list(c)
    order = leaves(joins[-1][0] | joins[-1][1])
    W, LH, L0, X0, XS = 720, 34, 30, 250, 420 / max(h for _, _, h in joins)
    y = {frozenset([n]): L0 + i * LH for i, n in enumerate(order)}
    x = {frozenset([n]): X0 for n in order}
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" font-family="sans-serif" font-size="14">' % (W, L0 + LH * len(order) + 40)]
    for n in order:
        out.append('<text x="%d" y="%d" text-anchor="end" dominant-baseline="middle">%s</text>' % (X0 - 8, y[frozenset([n])], n))
    for a, b, h in joins:
        c = a | b
        xc = X0 + h * XS
        y[c] = (y[a] + y[b]) / 2
        x[c] = xc
        out.append('<path d="M%.1f %.1f H%.1f V%.1f H%.1f" fill="none" stroke="#1d3a6b" stroke-width="1.6"/>' % (x[a], y[a], xc, y[b], x[b]))
        if len(c) < len(names):
            out.append('<text x="%.1f" y="%.1f" font-size="11" fill="#6b5a3a">%d%%</text>' % (xc + 4, y[c] - 4, round(100 * support.get(c, 0))))
    ticks = [i / 10 for i in range(0, int(max(h for _, _, h in joins) * 10) + 2)]
    yb = L0 + LH * len(order) + 4
    out.append('<path d="M%d %d H%.1f" stroke="#888"/>' % (X0, yb, X0 + ticks[-1] * XS))
    for t in ticks:
        out.append('<text x="%.1f" y="%d" font-size="11" text-anchor="middle" fill="#555">%.1f</text>' % (X0 + t * XS, yb + 16, t))
    out.append('<text x="%d" y="%d" font-size="11" fill="#555">LDND</text>' % (X0 + ticks[-1] * XS + 8, yb + 16))
    out.append("</svg>")
    open(path, "w", encoding="utf8").write("\n".join(out) + "\n")

def main():
    lists, steps = word_lists()
    names = [n for n in lists if len(lists[n]) >= 150]
    while True:                                  # drop the dialect with most pairs under MIN_SHARED
        thin = collections.Counter()
        for a, b in itertools.combinations(names, 2):
            if len(set(lists[a]) & set(lists[b])) < MIN_SHARED:
                thin[a] += 1; thin[b] += 1
        if not thin:
            break
        names.remove(thin.most_common(1)[0][0])
    shared = {frozenset([a, b]): sorted(set(lists[a]) & set(lists[b])) for a, b in itertools.combinations(names, 2)}
    dist, rows = {}, []
    for pair, keys in shared.items():
        a, b = sorted(pair)
        d, dn = distances(lists[a], lists[b], keys)
        dist[pair] = dn
        rows.append({"dialect_a": a, "dialect_b": b, "shared_meanings": len(keys), "ldn": "%.3f" % d, "ldnd": "%.3f" % dn})
    joins = upgma(names, dist)
    groups = [a | b for a, b, _ in joins]
    hits = collections.Counter()
    for _ in range(200):
        bd = {}
        for pair, keys in shared.items():
            a, b = sorted(pair)
            sample = [random.choice(keys) for _ in keys]
            bd[pair] = distances(lists[a], lists[b], sample)[1]
        bg = {a | b for a, b, _ in upgma(names, bd)}
        for g in groups:
            hits[g] += g in bg
    support = {g: hits[g] / 200 for g in groups}
    with open("data/dialect-distances.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(sorted(rows, key=lambda r: float(r["ldnd"])))
    svg(names, joins, support, "data/dialect-tree.svg")
    with open("data/dialect-distances.steps.tsv", "w", encoding="utf8") as f:
        f.write("dialect\trows_read\tmisread_rows_left_out\tplain_meanings\tin_tree\n")
        for label, n, mis, m in steps:
            f.write("%s\t%d\t%d\t%d\t%s\n" % (label, n, mis, m, "yes" if label in names else "no"))
        f.write("\ngroup\theight_ldnd\tbootstrap_support\n")
        for a, b, h in joins:
            f.write("%s\t%.3f\t%.2f\n" % (" + ".join(sorted(a | b)), h, support[a | b]))
    for r in sorted(rows, key=lambda r: float(r["ldnd"])):
        print("%-24s %-24s %4d  LDN %s  LDND %s" % (r["dialect_a"], r["dialect_b"], r["shared_meanings"], r["ldn"], r["ldnd"]))
    print()
    for a, b, h in joins:
        print("%.3f  %3d%%  %s" % (h, round(100 * support[a | b]), " + ".join(sorted(a | b))))

if __name__ == "__main__":
    main()
