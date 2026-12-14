#!/usr/bin/env python3
"""Which name parts are concentrated in south-western Iran, compared with the rest of the country?

Input : raw/geonames-IR.zip, raw/geonames-admin1CodesASCII.txt (GeoNames, all of Iran, CC BY 4.0)
        raw/iran-cities-v3-abadi.csv, -ostan.csv (official village list of all of Iran, MIT)
        data/name-parts.csv (the parts and their dictionary sorting, from name_parts.py)
Output: data/name-parts-regional.csv   one row per part: areas in the south-west and elsewhere,
                                       ratio to the expected share, p-value, q-value, verdict
        data/name-parts-regional.steps.tsv

Names are split into parts exactly as in name_parts.py. Neighbouring places often share a name
("Upper X", "Lower X"), so a part is counted once per area, not once per place: an area is a rural
district (dehestan) for the official village list and a 0.25-degree grid square (about 25 km) for
GeoNames places. The expected share of the south-west is its share of all (part, area) pairs.
For each part, a one-sided binomial test asks whether its share of areas in the south-west is higher
than expected; q-values (Benjamini-Hochberg) correct for testing thousands of parts at once. Parts in
fewer than 5 areas are not tested: too few to tell.

A part concentrated in the south-west is a local word, not necessarily an old one: Luri, Bakhtiari and
the Arabic of Khuzestan are also local. The verdict column says only where a part is found.

Usage (from research/pre-iranian-layers): python3 scripts/regional_concentration.py
"""
import csv, io, math, re, zipfile, collections, sys
sys.path.insert(0, "scripts")
from name_parts import split, key
from extract_geonames import CLASSES, MODERN, norm_fa, SW as SW_GEONAMES

# iran-cities ostan id -> GeoNames province name, so that both sources name provinces alike
OSTAN_EN = {"1": "East Azerbaijan", "2": "West Azerbaijan", "3": "Ardabil", "4": "Isfahan", "5": "Alborz", "6": "Ilam",
            "7": "Bushehr", "8": "Tehran", "9": "Chaharmahal and Bakhtiari", "10": "South Khorasan", "11": "Razavi Khorasan",
            "12": "North Khorasan", "13": "Khuzestan", "14": "Zanjan", "15": "Semnan", "16": "Sistan and Baluchestan",
            "17": "Fars", "18": "Qazvin", "19": "Qom", "20": "Kurdistan", "21": "Kerman", "22": "Kermanshah",
            "23": "Kohgiluyeh and Boyer-Ahmad", "24": "Golestan", "25": "Gilan", "26": "Lorestan", "27": "Māzandarān",
            "28": "Markazi", "29": "Hormozgan", "30": "Hamadan", "31": "Yazd"}
SW_CENSUS = {"6", "7", "9", "13", "17", "23", "26"}   # iran-cities ostan ids of the seven provinces
MIN_AREAS = 5

def binom_upper(k, n, p):
    """P(X >= k) for X ~ Binomial(n, p), summed in log space."""
    if k <= 0:
        return 1.0
    lp, lq = math.log(p), math.log1p(-p)
    terms = [math.lgamma(n + 1) - math.lgamma(i + 1) - math.lgamma(n - i + 1) + i * lp + (n - i) * lq
             for i in range(k, n + 1)]
    m = max(terms)
    return min(1.0, math.exp(m) * sum(math.exp(t - m) for t in terms))

def bh(pvals):
    order = sorted(range(len(pvals)), key=lambda i: pvals[i])
    q, prev = [0.0] * len(pvals), 1.0
    for rank, i in reversed(list(enumerate(order, 1))):
        prev = min(prev, pvals[i] * len(pvals) / rank)
        q[i] = prev
    return q

def main():
    log = collections.OrderedDict()
    ostan = {r["id"]: r["name"] for r in csv.DictReader(open("raw/iran-cities-v3-ostan.csv", encoding="utf8"))}
    prov_geo = {}
    for ln in open("raw/geonames-admin1CodesASCII.txt", encoding="utf8"):
        code, name = ln.split("\t")[:2]
        if code.startswith("IR."):
            prov_geo[code[3:]] = name.replace(" Province", "")
    areas = collections.defaultdict(lambda: [set(), set()])      # key -> [south-west areas, other areas]
    prov_of = collections.defaultdict(collections.Counter)
    n_names = [0, 0]
    with open("raw/iran-cities-v3-abadi.csv", encoding="utf8") as f:
        for r in csv.DictReader(f):
            sw = r["ostan"] in SW_CENSUS
            n_names[0] += 1
            for p in split(r["name"]):
                k = key(p)
                areas[k][0 if sw else 1].add("dh" + r["dehestan"])
                prov_of[k][OSTAN_EN.get(r["ostan"], "?")] += 1
    with zipfile.ZipFile("raw/geonames-IR.zip") as z:
        for r in csv.reader(io.TextIOWrapper(z.open("IR.txt"), encoding="utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
            if r[6] not in CLASSES or r[7] in MODERN:
                continue
            fa = [norm_fa(x) for x in r[3].split(",") if re.search("[؀-ۿ]", x) and not re.search("[A-Za-z]", x)]
            if not fa or not fa[0]:
                continue
            n_names[1] += 1
            sw = r[10] in SW_GEONAMES
            cell = "g%d,%d" % (math.floor(float(r[4]) * 4), math.floor(float(r[5]) * 4))
            for p in split(fa[0]):
                k = key(p)
                areas[k][0 if sw else 1].add(cell)
                prov_of[k][prov_geo.get(r[10], "?")] += 1
    log["names: official village list, all of Iran"] = n_names[0]
    log["names: GeoNames with a Persian-script name, all of Iran"] = n_names[1]
    tot_sw = sum(len(a[0]) for a in areas.values())
    tot = tot_sw + sum(len(a[1]) for a in areas.values())
    p0 = tot_sw / tot
    log["(part, area) pairs: south-west / all of Iran"] = "%d / %d" % (tot_sw, tot)
    log["expected share of the south-west"] = "%.3f" % p0

    parts = {key(r["part"]): r for r in csv.DictReader(open("data/name-parts.csv", encoding="utf8"))}
    rows = []
    for k, r in parts.items():
        a_sw, a_ot = len(areas[k][0]), len(areas[k][1])
        n = a_sw + a_ot
        row = {"part": r["part"], "origin": r["origin"], "strength": r["strength"], "candidate": r["candidate"],
               "areas_south_west": a_sw, "areas_elsewhere": a_ot,
               "share_south_west": "%.2f" % (a_sw / n) if n else "",
               "ratio_to_expected": "%.1f" % ((a_sw / n) / p0) if n else "",
               "p": "", "q": "", "verdict": "too few areas to tell",
               "main_provinces": " | ".join("%s %d" % kv for kv in prov_of[k].most_common(3))}
        if n >= MIN_AREAS:
            row["_p"] = binom_upper(a_sw, n, p0)
        rows.append(row)
    tested = [r for r in rows if "_p" in r]
    for r, q in zip(tested, bh([r["_p"] for r in tested])):
        r["p"], r["q"] = "%.2g" % r["_p"], "%.2g" % q
        if q < 0.05:
            r["verdict"] = "concentrated in the south-west"
        elif float(r["share_south_west"]) <= p0:
            r["verdict"] = "as common elsewhere or more"
        else:
            r["verdict"] = "more in the south-west, not significant"
    rows.sort(key=lambda r: (r["verdict"] != "concentrated in the south-west", r.get("_p", 2), -r["areas_south_west"]))
    log["parts tested (in >= %d areas)" % MIN_AREAS] = len(tested)
    for v in ("concentrated in the south-west", "more in the south-west, not significant", "as common elsewhere or more"):
        sel = [r for r in tested if r["verdict"] == v]
        log[v] = len(sel)
        log["  %s: candidates" % v] = sum(1 for r in sel if r["candidate"] == "yes")
        log["  %s: by origin" % v] = "; ".join("%s %d" % kv for kv in collections.Counter(r["origin"] for r in sel).most_common(6))
    # a check that the test is not over-eager: shuffle which side each area is on
    import random
    rnd = random.Random(1)
    allareas = sorted({a for v in areas.values() for s in v for a in s})
    side = {a: (a in {x for v in areas.values() for x in v[0]}) for a in allareas}
    perm = list(side.values()); rnd.shuffle(perm)
    fake = dict(zip(allareas, perm))
    fp = []
    for r in tested:
        k = key(r["part"]); al = areas[k][0] | areas[k][1]
        fp.append(binom_upper(sum(fake[a] for a in al), len(al), sum(perm) / len(perm)))
    log["check: parts 'concentrated' when areas are given a random side"] = sum(1 for q in bh(fp) if q < 0.05)
    cols = [c for c in rows[0] if not c.startswith("_")]
    with open("data/name-parts-regional.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader(); w.writerows(rows)
    with open("data/name-parts-regional.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-60s %s" % (k, v))

if __name__ == "__main__":
    main()
