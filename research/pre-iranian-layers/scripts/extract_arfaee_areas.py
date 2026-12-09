#!/usr/bin/env python3
"""Area of each place in Arfaee 2008, matched to the place names of Hallock 1969.

Input : raw/arfaee2008.pdf   A. Arfaee, The Geographical Background of the Persepolis Tablets,
                             PhD dissertation, University of Chicago, 2008 (ProQuest 3300414).
                             Copyright; not redistributed. See raw-manifest.tsv for its SHA-256.
        data/pfa-place-names.csv   (from extract_pfa_places.py)
Output: data/pfa-place-areas.csv        one row per place that Arfaee treats under its own heading
        data/pfa-place-areas.steps.tsv  counts for each step

Arfaee groups the places by administrative area, defined by regional seals in the tablets:
Persepolis area (Seal 1, and Seals 32 and 42 farther south-east), Kamfiruz area (Seal 3) and
Fahliyan area (Seals 2, 4, 5 and 15, and the stops of the road to Susa). Places that never occur
with a regional seal are attached through shared officials, suppliers and journeys. This is
evidence from the archive itself, not from resemblance to modern names, except for a few fixed
points that Arfaee identifies with known sites; those are marked in the column located_by_name.

Deterministic: pdftotext -layout, then the dissertation's own headings. Each place has a centred
heading inside its chapter (area) and section (group). Published: the place, its area, the section
heading, the page, and how the section attaches places to the area. No sentence of the dissertation
is copied.

Usage (from research/pre-iranian-layers): python3 scripts/extract_arfaee_areas.py
"""
import csv, re, subprocess, sys, collections

PDF = "raw/arfaee2008.pdf"
OFFSET = 4                      # printed page = PDF page - OFFSET (PDF 23 = p. 19)

# Chapters (areas) and the sections inside them, with how each section attaches places to the area.
AREAS = {"THE PERSEPOLIS AREA": "Persepolis", "THE KAMFIRUZ AREA": "Kamfiruz", "FAHLIYAN AREA": "Fahliyan"}
SECTIONS = {
    "Seal 1 Sites": "occurs with Seal 1",
    "Places Related to Seal 1 Places": "linked to Seal 1 places by officials, supplies or journeys",
    "Seal 32 and Seal 42 Sites": "occurs with Seal 32 or 42, or linked to places that do",
    "THE KAMFIRUZ AREA": "occurs with Seal 3, or linked to places that do",
    "The First Group of Stops: Parmadan to Liduma": "stop on the road to Susa (Seals 2, 4, 5, 15)",
    "Related Sites": "linked to the first group of road stops",
    "The Second Group of Stops: Hisema to Bessitme": "stop on the road to Susa (Seals 2, 4, 5, 15)",
    "The Third Group of Stops: Kurdusum to Daser": "stop on the road to Susa (Seals 2, 4, 5, 15)",
}
# Headings that are not places, and places named only in a section's introduction.
NOT_PLACE = {"Ill", "Date", "Related Sites"}
INTRO_ONLY = {"Kurkatus": ("Related Sites", 119)}   # listed among the Related Sites, p. 119, no heading of its own
# Headings in modern names: the Elamite name, and the fact that Arfaee locates the place by its name.
MODERN = {"Shiraz": "Tirazziš", "Neyrlz": "Narezzaš", "Neyriz": "Narezzaš", "Anshan": "Anzan"}
# Arfaee's corrected readings of Hallock's headwords (stated in the dissertation, with page).
READING = {"Hanamasan": ("Hatumasan", "p. 48 n. 50: Hallock's Hatumasan read Hanamasan")}

HEAD = re.compile(r"^[A-Z][a-z'\-]+(?:-[A-Z][a-z]+)?(?: (?:and|or) [A-Z][a-z'\-]+)?[\^\d*'’]*$")

def pages():
    out = subprocess.run(["pdftotext", "-layout", PDF, "-"], capture_output=True, text=True, check=True).stdout
    return out.split("\f")

def headings():
    area = section = None
    for n, pg in enumerate(pages(), 1):
        for ln in pg.splitlines():
            s, ind = ln.strip(), len(ln) - len(ln.lstrip())
            if s == "BIBLIOGRAPHY":
                return
            if s in AREAS:
                area = AREAS[s]; section = s if s in SECTIONS else None
                continue
            if s in SECTIONS:
                section = s; continue
            if area and section and HEAD.match(s) and s not in NOT_PLACE:
                # centred headings, or the flush-left headings of the Fahliyan "Related Sites"
                if ind >= 30 or (section == "Related Sites" and ind == 0 and len(s) < 20):
                    name = re.sub(r"[\^\d*'’]+$", "", s)
                    for part in re.split(r" and | or ", name):
                        yield part, area, section, n - OFFSET
    # not reached

def skeleton(h):
    """Letters the two spellings confuse made equal (Arfaee's text has no š; Hallock's OCR may print g for š)."""
    h = h.lower().replace("ḫ", "h")
    h = re.sub(r"^g", "#", h)
    h = re.sub(r"(.)\1", r"\1", re.sub(r"[šs]", "#", h))     # double letters written single
    return re.sub(r"[^a-z#]", "", h)

def closest(name, by_skel):
    """Exact skeleton first; otherwise the most similar skeleton, if at least 0.85 alike."""
    import difflib
    k = skeleton(name)
    if k in by_skel:
        return by_skel[k][0], "same name"
    best = max(by_skel, key=lambda x: difflib.SequenceMatcher(None, k, x).ratio())
    if difflib.SequenceMatcher(None, k, best).ratio() >= 0.85:
        return by_skel[best][0], "close spelling"
    return None, ""

def main():
    log = collections.OrderedDict()
    rows = list(headings())
    seen = {r[0] for r in rows}
    for name, (section, page) in INTRO_ONLY.items():
        if name not in seen:
            rows.append((name, "Fahliyan", section, page))
    log["places with their own heading in Arfaee 2008"] = len(rows) - len(INTRO_ONLY)
    log["places named only in a section introduction"] = len(INTRO_ONLY)
    with open("data/pfa-place-names.csv", encoding="utf8") as f:
        ours = list(csv.DictReader(f))
    by_skel = collections.defaultdict(list)
    for o in ours:
        by_skel[skeleton(o["name"])].append(o)
        for v in filter(None, o["variants"].split("; ")):
            by_skel[skeleton(v)].append(o)
    out, matched = [], 0
    for name, area, section, page in rows:
        elamite = MODERN.get(name, name)
        how = ""
        if name in READING:
            elamite, how = READING[name][0], "Arfaee's reading, " + READING[name][1]
        o, kind = closest(elamite, by_skel)
        how = how or (("modern name; " if name in MODERN else "") + kind)
        matched += bool(o)
        out.append({
            "place_id": o["id"] if o else "",
            "name": o["name"] if o else elamite,
            "arfaee_heading": name,
            "area": area,
            "section": section,
            "basis": SECTIONS[section],
            "arfaee_page": page,
            "located_by_name": "yes" if name in MODERN else "no",
            "in_hallock_1969": "yes" if o else "no (unpublished texts)",
            "match": how if o else "",
        })
    for a in AREAS.values():
        log["  area: " + a] = sum(1 for r in out if r["area"] == a)
    log["matched to a place of Hallock 1969"] = matched
    for k in ("same name", "close spelling"):
        log["  " + k] = sum(1 for r in out if r["match"].endswith(k))
    log["not in Hallock 1969 (known from unpublished texts)"] = len(out) - matched
    log["located by resemblance to a modern name"] = sum(1 for r in out if r["located_by_name"] == "yes")
    with open("data/pfa-place-areas.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]))
        w.writeheader(); w.writerows(out)
    with open("data/pfa-place-areas.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-55s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
