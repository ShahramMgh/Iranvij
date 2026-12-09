#!/usr/bin/env python3
"""Known pairs of an Elamite spelling and a Persian form of the same name, to see which sound
changes the consonant comparison of compare_ancient.py misses.

Input : raw/kaikki-old-persian.jsonl   (Wiktionary entries of Old Persian words, CC BY-SA 4.0; their
                                        descendant lists give Achaemenid Elamite spellings and the
                                        later Persian forms)
        data/pfa-place-names.csv       (Hallock 1969 identifications with modern places of Iran)
Power check: under four matching rules (same skeleton; same skeleton with t~s, k~h, m~p merged;
one class of difference allowed; both), the share of known pairs found (by entry, Elamite skeleton of
three classes or more) is compared with the share of ordinary Persian name parts (three classes or
more) that match some place name of the tablets under the same rule. A rule that finds true pairs no
more often than it finds chance matches cannot tell a surviving name from a coincidence.

Output: data/known-pairs.csv           source, old_persian, gloss, elamite, persian, both skeletons,
                                       same (yes/no), aligned differences
        data/known-pairs.steps.tsv     counts and the table of class correspondences

An Elamite spelling from Wiktionary is syllabic (ha-ra-ma-ti-iš): the hyphens and sign numbers are
removed before the skeleton is made. Every Elamite spelling of an entry is paired with every Persian
or Classical Persian form found anywhere in its descendant tree. Hallock's identifications are kept
when the identified place has a Persian name today; the Persian spellings are the usual ones.
"""
import csv, json, re, sys, collections, difflib
sys.path.insert(0, "scripts")
from compare_ancient import skel_ancient, skel_modern

# Hallock (1969) and Arfaee (2008) identifications with places of Iran that have a Persian name today.
HALLOCK_MODERN = {"Kurman": "کرمان", "Tirazziš": "شیراز", "Šušan": "شوش", "Narezzaš": "نیریز"}

def walk(ds, elx, fa):
    for d in ds or []:
        lc, w, rom = d.get("lang_code"), d.get("word") or "", d.get("roman") or ""
        if lc in ("elx", "elx-ach") and rom:
            elx.add(rom)
        if lc in ("fa", "fa-cls") and re.search("[؀-ۿ]", w):
            fa.add(re.sub("[ً-ٰٟ]", "", w))
        walk(d.get("descendants"), elx, fa)

def clean_elx(rom):
    r = re.sub(r"[₀-₉0-9]", "", rom.lower())
    return r.replace("-", "").replace("ḫ", "h")

def diff(a, b):
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op != "equal":
            out.append("%s>%s" % (a[i1:i2] or "0", b[j1:j2] or "0"))
    return out

def canon(s, merge_classes):
    if merge_classes:
        s = s.replace("T", "S").replace("H", "K").replace("M", "P")
        s = "".join(c for i, c in enumerate(s) if i == 0 or s[i - 1] != c)
    return s

def one_edit(a, b):
    if a == b:
        return True
    if abs(len(a) - len(b)) > 1:
        return False
    if len(a) == len(b):
        return sum(x != y for x, y in zip(a, b)) == 1
    if len(a) < len(b):
        a, b = b, a
    return any(a[:i] + a[i + 1:] == b for i in range(len(a)))

RULES = [("same skeleton", False, False), ("t~s, k~h, m~p merged", True, False),
         ("one class of difference allowed", False, True), ("both", True, True)]

def power(rows, log):
    ancient = set()
    for r in csv.DictReader(open("data/pfa-place-names.csv", encoding="utf8")):
        for n in [r["name"]] + [v for v in r["variants"].split(" | ") if v]:
            if len(skel_ancient(n)) >= 3:
                ancient.add(skel_ancient(n))
    persian = [skel_modern(r["part"]) for r in csv.DictReader(open("data/name-parts-regional.csv", encoding="utf8"))
               if r["origin"] == "Persian"]
    persian = [p for p in persian if len(p) >= 3]
    for name, merge_classes, edit in RULES:
        found = collections.defaultdict(bool)
        for r in rows:
            a, b = canon(r["elamite_skeleton"], merge_classes), canon(r["persian_skeleton"], merge_classes)
            if len(r["elamite_skeleton"]) >= 3:
                found[(r["source"], r["old_persian"] or r["elamite"])] |= one_edit(a, b) if edit else a == b
        anc = {canon(a, merge_classes) for a in ancient}
        if edit:
            chance = sum(any(one_edit(canon(p, merge_classes), a) for a in anc) for p in persian)
        else:
            chance = sum(canon(p, merge_classes) in anc for p in persian)
        log["rule '%s': known pairs found / Persian parts matching a tablet name" % name] = "%d of %d (%.0f%%) / %d of %d (%.0f%%)" % (
            sum(found.values()), len(found), 100.0 * sum(found.values()) / len(found),
            chance, len(persian), 100.0 * chance / len(persian))

def main():
    rows, log = [], collections.OrderedDict()
    for line in open("raw/kaikki-old-persian.jsonl", encoding="utf8"):
        e = json.loads(line)
        elx, fa = set(), set()
        walk(e.get("descendants"), elx, fa)
        if not elx or not fa:
            continue
        gloss = ((e.get("senses") or [{}])[0].get("glosses") or [""])[0][:60]
        for x in sorted(elx):
            for p in sorted(fa):
                rows.append({"source": "Wiktionary (Old Persian entry)", "old_persian": e["word"], "gloss": gloss,
                             "elamite": clean_elx(x), "persian": p})
    for anc, mod in HALLOCK_MODERN.items():
        rows.append({"source": "Hallock 1969" if anc != "Narezzaš" else "Arfaee 2008", "old_persian": "",
                     "gloss": "place", "elamite": anc, "persian": mod})
    corr = collections.Counter()
    for r in rows:
        a, b = skel_ancient(r["elamite"]), skel_modern(r["persian"])
        d = diff(a, b)
        r.update({"elamite_skeleton": a, "persian_skeleton": b, "same": "yes" if a == b else "no",
                  "differences": " ".join(d)})
        corr.update(d)
    log["pairs"] = len(rows)
    log["names (Old Persian entries and identified places)"] = len({(r["source"], r["old_persian"] or r["elamite"]) for r in rows})
    log["pairs with the same skeleton"] = sum(r["same"] == "yes" for r in rows)
    power(rows, log)
    for k, v in corr.most_common(25):
        log["difference %s" % k] = v
    with open("data/known-pairs.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    with open("data/known-pairs.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-40s %s" % (k, v))

if __name__ == "__main__":
    main()
