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

Second source of coordinates: raw/gisland-villages/Villages.shp (110,588 village points, WGS84,
2016), distributed by GISland (gisland.org); no licence is stated, and it is used with the project
lead's approval. A village without a single GeoNames match takes a GISland point of the same name
only if the point lies within 25 km of the centre of its rural district, as given by the villages of
that district already placed through GeoNames; with several such points it stays unplaced. Where both
sources place a village, their distance is reported as a check.

Usage (from research/pre-iranian-layers): python3 scripts/extract_census_villages.py
"""
import csv, re, sys, math, struct, collections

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

def gisland_points(base="raw/gisland-villages/Villages"):
    """(name, lat, lon) for every point of the GISland shapefile, read without GIS libraries."""
    shp = open(base + ".shp", "rb").read()
    pts, pos = [], 100
    while pos < len(shp):
        _, length = struct.unpack(">II", shp[pos:pos + 8])
        if struct.unpack("<i", shp[pos + 8:pos + 12])[0] == 1:
            pts.append(struct.unpack("<dd", shp[pos + 12:pos + 28]))
        else:
            pts.append(None)
        pos += 8 + length * 2
    f = open(base + ".dbf", "rb")
    head = f.read(32)
    n, hlen, rlen = struct.unpack("<IHH", head[4:12])
    fields, off = [], 1
    while True:
        d = f.read(32)
        if d[0] == 0x0D:
            break
        fields.append((d[:11].split(b"\0")[0].decode(), off, d[16])); off += d[16]
    name_off, name_len = next((o, l) for nm, o, l in fields if nm == "NAME")
    f.seek(hlen)
    out = []
    for p in pts[:n]:
        rec = f.read(rlen)
        name = rec[name_off:name_off + name_len].decode("utf8", "replace").strip()
        if p:
            out.append((name, p[1], p[0]))
    return out

def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))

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
    # Second source: GISland points, accepted only near the centre of the village's rural district.
    gis = collections.defaultdict(list)
    for name, la, lo in gisland_points():
        gis[key(tidy(name))].append((la, lo))
    centre = collections.defaultdict(list)
    for r in out:
        if r["lat"]:
            centre[(r["province"], r["county"], r["rural_district"])].append((float(r["lat"]), float(r["lon"])))
    centre = {k: (sum(p[0] for p in v) / len(v), sum(p[1] for p in v) / len(v)) for k, v in centre.items()}
    checks = []
    for r in out:
        c = centre.get((r["province"], r["county"], r["rural_district"]))
        if not c:
            continue
        near = {p for n in [r["name"]] + r["other_names"].split(" | ") if n for p in gis.get(key(n), []) if km(p, c) <= 25}
        if r["lat"]:
            if near:
                checks.append(min(km(p, (float(r["lat"]), float(r["lon"]))) for p in near))
        elif len(near) == 1:
            la, lo = near.pop()
            r["lat"], r["lon"], r["coordinates"] = "%.4f" % la, "%.4f" % lo, "GISland, same name near its rural district"
    log["GISland points read"] = sum(len(v) for v in gis.values())
    if checks:
        checks.sort()
        log["check: villages placed by both sources"] = len(checks)
        log["check: median distance between the two (km)"] = "%.2f" % checks[len(checks) // 2]
        log["check: share within 2 km"] = "%.1f%%" % (100.0 * sum(d <= 2 for d in checks) / len(checks))
    out.sort(key=lambda r: (r["province"], r["county"], r["name"]))
    log["villages in the seven south-western provinces"] = len(out)
    for p in sorted(set(SW.values())):
        log["  " + p] = sum(1 for r in out if r["province"] == p)
    log["  kind: village"] = sum(1 for r in out if r["kind"] == "village")
    log["  kind: block (farm, unit)"] = sum(1 for r in out if r["kind"] != "village")
    log["  with another name in parentheses"] = sum(1 for r in out if r["other_names"])
    log["  distinct names"] = len({r["name"] for r in out})
    for c in ("GeoNames, same name", "GISland, same name near its rural district", "several GeoNames matches", "none"):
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
