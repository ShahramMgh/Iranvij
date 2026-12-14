#!/usr/bin/env python3
"""Place names of Iran today, from GeoNames: the main material of the study.

Input : raw/geonames-IR.zip, raw/geonames-admin1CodesASCII.txt   (see raw-manifest.tsv)
        GeoNames, https://www.geonames.org, licence CC BY 4.0. The file is updated daily;
        the SHA-256 in raw-manifest.tsv identifies the snapshot used.
Output: data/modern-place-names-sw.csv      one row per named place in the south-western provinces
        data/modern-place-names-provinces.csv   counts for every province (target and controls)
        data/modern-place-names.steps.tsv   counts for each step

Deterministic. Kept: settlements, terrain, water, sites, areas and vegetation features (GeoNames
classes P, T, H, S, L, V); roads, administrative units and modern buildings or infrastructure (schools, factories,
airports, oil fields ...) are left out. The Persian-script names
are taken from the alternate names and normalised (Arabic ي and ك to Persian ی and ک, tatweel and
diacritics removed, spaces and zero-width non-joiners tidied). A place with no Persian-script name
keeps its romanised name only and is marked.

Usage (from research/pre-iranian-layers): python3 scripts/extract_geonames.py
"""
import csv, io, re, sys, zipfile, collections, unicodedata

SW = {"07": "Fars", "15": "Khuzestan", "05": "Kohgiluyeh and Boyer-Ahmad", "22": "Bushehr",
      "03": "Chaharmahal and Bakhtiari", "23": "Lorestan", "10": "Ilam"}
CLASSES = {"P": "settlement", "T": "mountain, hill, valley", "H": "water", "S": "site, building",
           "L": "area", "V": "vegetation"}
# Modern buildings and infrastructure: their names say nothing about the older landscape.
MODERN = {"SCH", "SCHC", "SCHT", "SCHA", "SCHM", "MFG", "MFGM", "MFGQ", "PP", "PPQ", "AIRF", "AIRP", "AIRH",
          "AIRB", "HSP", "HSPC", "HSPD", "BLDG", "BLDO", "RDCR", "INDS", "PRK", "OILF", "GASF", "DEVH", "RESW",
          "PRT", "PO", "ADMF", "STNE", "STNM", "STNR", "OILR", "OILP", "PS", "PSH", "DAM", "DAMQ", "RSTN", "RSTP",
          "TOWR", "ANTS", "MLWND", "UNIV", "HTL", "STDM", "CMPMN", "MKT", "MALL", "PSTB", "CSTM", "GOVL", "PSTP"}
ARABIC_SCRIPT = re.compile("[؀-ۿ]")

def norm_fa(s):
    s = s.replace("ي", "ی").replace("ى", "ی").replace("ك", "ک").replace("ۀ", "ه‌ی").replace("ـ", "")
    s = "".join(ch for ch in unicodedata.normalize("NFC", s) if unicodedata.category(ch) != "Mn")
    s = re.sub("‌+", "‌", s)
    s = re.sub(r"\s*‌\s*", "‌", s)
    return re.sub(r"\s+", " ", s).strip(" ‌")

def main():
    csv.field_size_limit(10 ** 9)
    log = collections.OrderedDict()
    prov = {}
    for ln in open("raw/geonames-admin1CodesASCII.txt", encoding="utf8"):
        code, name = ln.split("\t")[:2]
        if code.startswith("IR."):
            prov[code[3:]] = name.replace(" Province", "")
    with zipfile.ZipFile("raw/geonames-IR.zip") as z:
        text = io.TextIOWrapper(z.open("IR.txt"), encoding="utf8")
        rows = list(csv.reader(text, delimiter="\t", quoting=csv.QUOTE_NONE))
    log["GeoNames entries for Iran"] = len(rows)
    per_prov = collections.defaultdict(collections.Counter)
    out, dropped = [], collections.Counter()
    for r in rows:
        cls, a1 = r[6], r[10]
        if cls not in CLASSES:
            dropped["roads, administrative units, other"] += 1
            continue
        if r[7] in MODERN:
            dropped["modern buildings and infrastructure"] += 1
            continue
        # Persian script only: an alternate name mixing Latin letters with one Arabic-script letter is a
        # transliteration, not a Persian name.
        fa = list(dict.fromkeys(norm_fa(x) for x in r[3].split(",")
                                if ARABIC_SCRIPT.search(x) and not re.search(r"[A-Za-z]", x)))
        fa = [x for x in fa if x]
        p = prov.get(a1, "(no province)")
        per_prov[p][CLASSES[cls]] += 1
        per_prov[p]["with a Persian-script name"] += bool(fa)
        if a1 in SW:
            out.append({"geonameid": r[0], "name_fa": fa[0] if fa else "", "other_fa": " | ".join(fa[1:]),
                        "name_latin": r[1], "type": CLASSES[cls], "code": r[7], "province": SW[a1],
                        "lat": "%.4f" % float(r[4]), "lon": "%.4f" % float(r[5]),
                        "elevation": r[15] or r[16]})
    for k, v in dropped.items():
        log["left out: " + k] = v
    log["kept in all provinces"] = sum(sum(v[k] for k in CLASSES.values()) for v in per_prov.values())
    log["kept in the south-western provinces"] = len(out)
    for k in CLASSES.values():
        log["  " + k] = sum(1 for o in out if o["type"] == k)
    log["  with a Persian-script name"] = sum(1 for o in out if o["name_fa"])
    log["  romanised name only"] = sum(1 for o in out if not o["name_fa"])
    log["  distinct Persian-script names"] = len({o["name_fa"] for o in out if o["name_fa"]})
    out.sort(key=lambda o: (o["province"], not o["name_fa"], o["name_fa"] or o["name_latin"]))
    with open("data/modern-place-names-sw.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0])); w.writeheader(); w.writerows(out)
    with open("data/modern-place-names-provinces.csv", "w", newline="", encoding="utf8") as f:
        cols = ["province", "south-west"] + list(CLASSES.values()) + ["with a Persian-script name"]
        w = csv.writer(f); w.writerow(cols)
        for p in sorted(per_prov):
            w.writerow([p, "yes" if p in SW.values() else "no"] + [per_prov[p][c] for c in cols[2:]])
    with open("data/modern-place-names.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-50s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
