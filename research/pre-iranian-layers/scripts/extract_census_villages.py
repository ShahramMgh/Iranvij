#!/usr/bin/env python3
"""Official village list of the south-western provinces, with coordinates from GeoNames where they match.

Input : raw/iran-cities-v3-*.csv   A. Azizi, iran-cities v3.0 (August 2020), MIT licence,
                                   https://github.com/ahmadazizi/iran-cities, built from the
                                   divisions and village lists of the Statistical Centre of Iran.
        data/modern-place-names-sw.csv   (from extract_geonames.py)
Output: data/census-villages-sw.csv     one row per village (abadi) of the seven provinces
        data/census-villages.steps.tsv  counts for each step

Deterministic. A name written with a parenthesis, such as «آغبلاغ(کانی سفید)», is split into the
name and its other name; digits used as markers are removed. Coordinates come from GeoNames when a
GeoNames place in the same province has the same name, written without spaces (one match: taken;
several: marked "several"; none: left empty). The census list itself has no coordinates.

Usage (from research/pre-iranian-layers): python3 scripts/extract_census_villages.py
"""
import csv, re, sys, collections

SW = {"6": "Ilam", "7": "Bushehr", "9": "Chaharmahal and Bakhtiari", "13": "Khuzestan",
      "17": "Fars", "23": "Kohgiluyeh and Boyer-Ahmad", "26": "Lorestan"}

def table(name):
    with open("raw/iran-cities-v3-%s.csv" % name, encoding="utf8") as f:
        return {r["id"]: r for r in csv.DictReader(f)}

def tidy(s):
    s = s.replace("ي", "ی").replace("ك", "ک").replace("ـ", "")
    s = re.sub(r"[0-9۰-۹]", "", s)
    s = re.sub("‌+", "‌", s)
    return re.sub(r"\s+", " ", s).strip(" ‌-")

def key(s):
    """Spelling key for matching: no spaces or joiners, آ as ا, final ه and ة alike."""
    s = tidy(s).replace("آ", "ا").replace("ة", "ه").replace("أ", "ا").replace("إ", "ا")
    return re.sub(r"[\s‌]", "", s)

def split_name(raw):
    """«name(other)» or «(other)name» -> (name, [others])."""
    others = [tidy(x) for x in re.findall(r"\(([^)]*)\)", raw)]
    main = tidy(re.sub(r"\([^)]*\)", " ", raw))
    if not main and others:
        main, others = others[0], others[1:]
    return main, [o for o in others if o and o != main]

def main():
    log = collections.OrderedDict()
    abadi, shahrestan, bakhsh, dehestan = table("abadi"), table("shahrestan"), table("bakhsh"), table("dehestan")
    log["villages (abadi) in Iran, census list"] = len(abadi)
    geo = collections.defaultdict(list)
    with open("data/modern-place-names-sw.csv", encoding="utf8") as f:
        for g in csv.DictReader(f):
            if g["type"] != "settlement":
                continue
            for n in filter(None, [g["name_fa"]] + g["other_fa"].split(" | ")):
                geo[(g["province"], key(n))].append(g)
    out = []
    for a in abadi.values():
        if a["ostan"] not in SW:
            continue
        prov = SW[a["ostan"]]
        name, others = split_name(a["name"])
        hits = {g["geonameid"]: g for n in [name] + others for g in geo.get((prov, key(n)), [])}
        g = next(iter(hits.values())) if len(hits) == 1 else None
        out.append({
            "amar_code": a["amar_code"], "name": name, "other_names": " | ".join(others),
            "kind": "village" if a["abadi_type"] == "0" else "block (farm, unit)",
            "province": prov,
            "county": tidy(shahrestan.get(a["shahrestan"], {}).get("name", "")),
            "district": tidy(bakhsh.get(a["bakhsh"], {}).get("name", "")),
            "rural_district": tidy(dehestan.get(a["dehestan"], {}).get("name", "")),
            "geonameid": g["geonameid"] if g else "", "lat": g["lat"] if g else "", "lon": g["lon"] if g else "",
            "coordinates": "GeoNames, same name" if g else ("several GeoNames matches" if hits else "none"),
        })
    out.sort(key=lambda r: (r["province"], r["county"], r["name"]))
    log["villages in the seven south-western provinces"] = len(out)
    for p in sorted(set(SW.values())):
        log["  " + p] = sum(1 for r in out if r["province"] == p)
    log["  kind: village"] = sum(1 for r in out if r["kind"] == "village")
    log["  kind: block (farm, unit)"] = sum(1 for r in out if r["kind"] != "village")
    log["  with another name in parentheses"] = sum(1 for r in out if r["other_names"])
    log["  distinct names"] = len({r["name"] for r in out})
    for c in ("GeoNames, same name", "several GeoNames matches", "none"):
        log["coordinates: " + c] = sum(1 for r in out if r["coordinates"] == c)
    with open("data/census-villages-sw.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0])); w.writeheader(); w.writerows(out)
    with open("data/census-villages.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-50s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
