#!/usr/bin/env python3
"""Put three ways of judging the candidates side by side, for the parts that no dictionary explains
and that are concentrated in the south-west (Analysis 2).

Input : data/name-parts-regional.csv   (candidates and where they are found)
        data/reviewer-notes.csv        (A: the reviewer's knowledge and web sources he pointed to)
        data/suggested-origins.csv     (B: suggested origins written for this project, unverified)
        data/sound-profile.csv         (C: sound score, Elamite place names against Iranian-root words)
Output: data/candidates-judged.csv, data/candidates-judged.steps.tsv

A part counts as explained when a reviewer note gives it an origin (A), or when the suggestion gives
it a language family with high or medium confidence (B). C gives no origin; it is shown for each part,
and the step counts compare the C scores of the parts still unexplained with those explained by A or B.

Usage (from research/pre-iranian-layers): python3 scripts/judge_candidates.py
"""
import csv, sys, collections
sys.path.insert(0, "scripts")
from sound_profile import auc

def main():
    log = collections.OrderedDict()
    notes = collections.defaultdict(list)
    for r in csv.DictReader(open("data/reviewer-notes.csv", encoding="utf8")):
        notes[r["part"]].append(r)
    sugg = {r["part"]: r for r in csv.DictReader(open("data/suggested-origins.csv", encoding="utf8"))}
    sound = {r["part"]: r for r in csv.DictReader(open("data/sound-profile.csv", encoding="utf8"))}
    rows = []
    for r in csv.DictReader(open("data/name-parts-regional.csv", encoding="utf8")):
        if not (r["candidate"] == "yes" and r["verdict"] == "concentrated in the south-west"):
            continue
        p = r["part"]
        a = notes.get(p, [])
        b = sugg.get(p, {})
        c = sound.get(p, {})
        if a:
            status, fam = "explained by a reviewer note", a[0]["family"]
        elif b and b["suggested_family"] != "unknown" and b["confidence"] in ("high", "medium"):
            status, fam = "explained by a suggestion", b["suggested_family"]
        else:
            status, fam = "still unexplained", b.get("suggested_family", "")
        rows.append({"part": p, "areas_south_west": r["areas_south_west"], "areas_elsewhere": r["areas_elsewhere"],
                     "main_provinces": r["main_provinces"],
                     "reviewer_note": " / ".join("%s (%s)" % (x["note"], x["source"]) for x in a),
                     "suggestion": b.get("suggestion", ""), "suggested_family": b.get("suggested_family", ""),
                     "suggestion_confidence": b.get("confidence", ""),
                     "sound_elamite_vs_iranian": c.get("elamite_vs_iranian", ""),
                     "status": status, "family": fam})
    log["candidates concentrated in the south-west"] = len(rows)
    for s in ("explained by a reviewer note", "explained by a suggestion", "still unexplained"):
        log[s] = sum(r["status"] == s for r in rows)
    log["explained, by family"] = "; ".join("%s %d" % kv for kv in collections.Counter(
        r["family"] for r in rows if r["status"] != "still unexplained").most_common())
    un = [float(r["sound_elamite_vs_iranian"]) for r in rows if r["status"] == "still unexplained" and r["sound_elamite_vs_iranian"]]
    ex = [float(r["sound_elamite_vs_iranian"]) for r in rows if r["status"] != "still unexplained" and r["sound_elamite_vs_iranian"]]
    ar = [float(r["sound_elamite_vs_iranian"]) for r in rows if r["family"] == "Arabic" and r["sound_elamite_vs_iranian"]]
    ir = [float(r["sound_elamite_vs_iranian"]) for r in rows if r["family"].startswith("Iranian") and r["sound_elamite_vs_iranian"]]
    log["sound score: still unexplained above explained (AUC)"] = "%.3f (%d vs %d)" % (auc(un, ex), len(un), len(ex))
    log["sound score: still unexplained above those explained as Iranian (AUC)"] = "%.3f (%d vs %d)" % (auc(un, ir), len(un), len(ir))
    log["sound score: explained as Arabic above explained as Iranian (AUC)"] = "%.3f (%d vs %d)" % (auc(ar, ir), len(ar), len(ir))
    rows.sort(key=lambda r: (r["status"] != "still unexplained", -int(r["areas_south_west"])))
    with open("data/candidates-judged.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    with open("data/candidates-judged.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-75s %s" % (k, v))

if __name__ == "__main__":
    main()
