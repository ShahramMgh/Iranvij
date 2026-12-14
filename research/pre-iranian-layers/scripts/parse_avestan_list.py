#!/usr/bin/env python3
"""Turn J. H. Peterson's "Dictionary of most common Avesta words" (1995, avesta.org, CC BY 4.0)
into a table.

Input : raw/avesta-org-avdict.htm   (https://avesta.org/avdict/avdict.htm)
Output: data/avestan-common-words.csv   word, root, occurrences, grammar, meaning, other_forms

Each headword line is "word [root]"; the next line gives the number of occurrences in the Avesta
(when given), the grammatical note in parentheses, and the meaning with references to the
dictionaries of Kanga (k) and Bartholomae (b). Lines starting with "..." are other forms of the
headword. The words are in Peterson's Latin transliteration: they are kept for a later step that
compares sounds, not spellings.

Usage (from research/pre-iranian-layers): python3 scripts/parse_avestan_list.py
"""
import csv, html, re

def main():
    t = open("raw/avesta-org-avdict.htm", encoding="latin-1").read()
    t = t[t.index("Avestan dictionary - A"):]
    lines = [html.unescape(re.sub(r"<[^>]+>", "", l)).strip() for l in re.split(r"<br\s*/?>|\n|</p>|</h\d>", t, flags=re.I)]
    lines = [l for l in lines if l]
    rows, cur = [], None
    for l in lines:
        if l.startswith("Avestan dictionary -") or l in ("Home", "Contents", "Prev", "Next", "Glossary"):
            continue
        m = re.match(r"^([^\s\[\]().]+)\s*\[([^\]]*)\]\s*$", l)
        if m:
            cur = {"word": m.group(1), "root": "" if m.group(2) == "-" else m.group(2),
                   "occurrences": "", "grammar": "", "meaning": "", "other_forms": []}
            rows.append(cur)
            continue
        if cur is None:
            continue
        if l.startswith("..."):
            cur["other_forms"].append(l[3:].strip())
            continue
        m = re.match(r"^(\d+)?\s*(\([^)]*\))?\s*(.*)$", l)
        if cur["other_forms"]:
            continue                      # counts of the other forms
        if m.group(1) and not cur["occurrences"]:
            cur["occurrences"] = m.group(1)
        if m.group(2) and not cur["grammar"]:
            cur["grammar"] = m.group(2)
        cur["meaning"] = (cur["meaning"] + " " + m.group(3)).strip()
    with open("data/avestan-common-words.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=["word", "root", "occurrences", "grammar", "meaning", "other_forms"])
        w.writeheader()
        for r in rows:
            r["other_forms"] = " | ".join(r["other_forms"])
            w.writerow(r)
    print(len(rows), "headwords")

if __name__ == "__main__":
    main()
