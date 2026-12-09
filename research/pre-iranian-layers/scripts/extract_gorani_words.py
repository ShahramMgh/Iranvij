#!/usr/bin/env python3
"""Collect the Gorani, Laki and Southern Kurdish words cited with their meanings in
S. Karim & S. Gholami (eds.), Gorani in its Historical and Linguistic Context (De Gruyter, 2024,
open access, CC BY-NC-ND 4.0, https://doi.org/10.1515/9783111168852).

Input : raw/gorani2024.pdf (the publisher's PDF; printed page = PDF page - 8)
Output: data/gorani-laki-words.csv   word, persian_script, meaning, page, chapter, variety
        data/gorani-laki-words.steps.tsv

Only a word, its meaning and the page are taken: no sentence of the book is copied. A cited word is
a transliterated form followed by a meaning in single quotes (word 'meaning'). A form is kept if it is
not an English word or contains a letter of the transliteration (ā, š, ɫ ...). Glossed example
sentences (forms with grammatical labels such as prs, obl, def; meanings longer than five words or
starting with a quotation) are skipped.

persian_script: the transliteration written in Persian letters by fixed rules (long vowels as ا, ی, و;
short vowels left out except at the start of a word), for comparison with place names. It is an
approximation, not the spelling used by speakers.

Usage (from research/pre-iranian-layers): python3 scripts/extract_gorani_words.py
"""
import csv, re, subprocess

OFFSET = 8
CHAPTERS = {  # printed pages: (chapter, authors, variety)
    (1, 42): (1, "Karim & Gholami", "Gorani (overview)"),
    (45, 96): (2, "Karami & Gholami", "literary Gorani and Hawrami"),
    (97, 126): (3, "Mahmoudveysi", "Gorani of Bzɫāna and literary language of Saydī"),
    (199, 228): (6, "Karim", "Southern Kurdish zone"),
    (231, 248): (7, "Rasekh-Mahand", "Laki of the Ahl-e Haqq (Yarsan) community of Češin"),
}
L = "a-zāēīōūəɫđčšžxγʕʔĭŭẓḥ"
PAT = re.compile(r"(?<![\w‘’-])([%s][%s\-]*)\s+‘([^’]{1,50})’" % (L, L))
SPECIAL = set("āēīōūəɫđčšžγʕʔĭŭẓḥ")
GRAMMAR = re.compile(r"\b(PST|PRS|SG|PL|DEF|INDF|EZ|IMP|SBJV|DP|NEG|INF|OBL|COP)\b|\d(SG|PL)|-(pst|prs|def|indf|pl|sg)\b")

LABELS = {"prs", "pst", "obl", "prf", "ptcp", "inf", "cmpr", "post", "f", "m", "def", "indf", "pl", "sg", "ez",
          "dp", "imp", "sbjv", "neg", "cop", "in", "dem", "poss", "prog", "pass", "caus", "dir", "abs", "erg"}

def to_persian(w):
    w = w.lower().strip("-").replace("sh", "š").replace("c", "j")
    out = []
    multi = [("č", "چ"), ("š", "ش"), ("ž", "ژ"), ("ɫ", "ل"), ("đ", "د"), ("γ", "غ"), ("ʕ", "ع"), ("ʔ", "ئ"),
             ("x", "خ"), ("ẓ", "ز"), ("ḥ", "ح")]
    simple = {"b": "ب", "p": "پ", "t": "ت", "j": "ج", "d": "د", "r": "ر", "z": "ز", "s": "س", "f": "ف",
              "q": "ق", "k": "ک", "g": "گ", "l": "ل", "m": "م", "n": "ن", "h": "ه", "v": "و", "w": "و", "y": "ی",
              "ā": "ا", "ī": "ی", "ē": "ی", "ū": "و", "ō": "و"}
    for i, ch in enumerate(w):
        rep = dict(multi).get(ch) or simple.get(ch)
        if rep:
            out.append(rep)
        elif ch in "aeiouəĭŭ":
            if i == 0:
                out.append("آ" if ch == "a" else "ا")
            elif i == len(w) - 1 and ch in "aeə":
                out.append("ه")
        elif ch == "-":
            continue
    return "".join(out)

def main():
    english = {l.strip().lower() for l in open("/usr/share/dict/words")}
    rows, seen, log = [], set(), {"pairs found": 0}
    for (a, b), (ch, au, var) in CHAPTERS.items():
        for p in range(a, b + 1):
            t = subprocess.run(["pdftotext", "-f", str(p + OFFSET), "-l", str(p + OFFSET), "raw/gorani2024.pdf", "-"],
                               capture_output=True, text=True).stdout
            for m in PAT.finditer(t):
                w, g = m.group(1).strip("-"), " ".join(m.group(2).split()).strip(" ,.")
                log["pairs found"] += 1
                if len(w) < 2 or GRAMMAR.search(g) or GRAMMAR.search(w):
                    continue
                parts = [x for x in w.lower().split("-") if x]
                if set(parts) & LABELS:
                    continue                      # a glossed example, not a word
                stems = lambda x: {x, re.sub(r"(ies)$", "y", x), re.sub(r"(es|s|ed|d)$", "", x)}
                if all(stems(x) & english for x in parts) and not (set(w) & SPECIAL):
                    continue                      # English text
                if "." in g or "wasn" in g or len(g.split()) > 5 or g[:1] in "\"“(" or g[:1].isupper() and g.split()[0] not in ("God", "I"):
                    continue                      # a translated sentence or a label, not a meaning
                k = (w, g)
                if k in seen:
                    continue
                seen.add(k)
                rows.append({"word": w, "persian_script": to_persian(w), "meaning": g, "page": p,
                             "chapter": "%d (%s)" % (ch, au), "variety": var})
    log["words kept (word, meaning) distinct"] = len(rows)
    with open("data/gorani-laki-words.csv", "w", newline="", encoding="utf8") as f:
        wr = csv.DictWriter(f, fieldnames=list(rows[0]))
        wr.writeheader(); wr.writerows(rows)
    with open("data/gorani-laki-words.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print(k, v)

if __name__ == "__main__":
    main()
