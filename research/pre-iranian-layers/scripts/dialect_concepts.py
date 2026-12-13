#!/usr/bin/env python3
"""Find the dialect word for each of the 100 meanings of the Leipzig-Jakarta list in each word list.

Input : data/leipzig-jakarta-fa.csv   the 100 meanings (Tadmor 2009, from Concepticon) with Persian
                                      search words (a model translation, to check)
        raw/dialects/words-BOOK.csv   the readers' output (BOOK-opus: image readings by Opus, scripts/fullread_to_words.py; others: scripts/parse_dialect_glossary.py,
                                      scripts/read_table_boxes.py)
Output: data/dialect-concepts.csv     one row per meaning and word list: the form found, its Persian
                                      meaning as read, the page; single words only
        data/dialect-concepts.steps.tsv

Where the meaning is depends on the book (BOOKS below): the definition of a dictionary entry, or the
Persian cell next to a table's Latin form. A meaning matches a search word when one of the first three
clauses of the definition (cut at . ، ؛ : / and brackets) is exactly the search word ("exact"), or, for
tables whose cell holds the meaning followed by the dialect word in Persian script, when the cell
starts with the search word and has at most one more word ("start"). For each meaning and book the
best candidate is kept: exact, then start, then second sense; then the shortest definition; then the
first in the book. A "Latin" form found four times or more with three or more different meanings is OCR
noise read from Persian script and is left out.

Where the book prints the dialect word in Persian script as well as in Latin, the two spellings must
share their consonants (LCS of consonant classes, half or more): otherwise the Latin was misread by the
OCR and the row is passed over. Books with the Latin only (Gurkani, Boyer-Ahmadi, Kalhori) have no
such check.

Dictionaries often leave out words that are the same as in Persian, so a meaning not found does not
mean the dialect lacks the word; the coverage of each book is reported.

Usage (from research/pre-iranian-layers): python3 scripts/dialect_concepts.py
"""
import csv, re, collections

# book id: (dialect label, which rows, field with the form, field with the meaning, match mode,
#           where the dialect word is printed in Persian script: a field, "last word of" a field, or None)
BOOKS = {
    "jiroft-kahnuj": ("Jiroft and Kahnuj", None, "latin", "gloss", "exact", "persian_headword"),
    "gurkani": ("Gurkani", None, "latin", "gloss", "exact", None),
    "davani": ("Davani", None, "latin", "gloss", "exact", "persian_headword"),
    "zarqan": ("Zarqani", None, "latin", "gloss", "exact", "persian_headword"),
    "bakhtiari-chaharlang": ("Bakhtiari (Chaharlang)", None, "latin", "gloss", "exact", "persian_headword"),
    "kazeruni-opus": ("Kazeruni", None, "latin", "gloss", "exact", "persian_form"),
    "borujerdi": ("Borujerdi", None, "latin", "right", "start", "last word of right"),
    "gavkoshk-opus": ("Gavkoshki", None, "latin", "gloss", "exact", None),
    "boyerahmad": ("Boyer-Ahmadi Luri", None, "latin", "right", "exact", None),
    "kalhori": ("Kalhori Kurdish", None, "latin", "right", "exact", None),
    "liravi-deylam-opus": ("Liravi", "2", "latin", "gloss", "exact", "persian_form"),
    "liravi-deylam-opus/bushehri": ("Bushehri", "1", "latin", "gloss", "exact", "persian_form"),
}

# Consonant classes, to check that the Latin form and the Persian-script form of the same word agree
# (a check on the OCR, not on the word: it does not compare the dialect word with Persian).
LCLS = {c: k for k, v in {"P": "pbfv", "T": "td", "K": "kgq", "H": "hx", "S": "szcjSCZ", "R": "rl", "N": "n", "M": "m"}.items() for c in v}
FCLS = {c: k for k, v in {"P": "بپفو", "T": "تدطذ", "K": "کگقغ", "H": "خحهع", "S": "سشزچجژصثضظ", "R": "رل", "N": "ن", "M": "م"}.items() for c in v}

def skel_lat(f):
    f = re.sub("^w", "v", f)
    return "".join(LCLS.get(c, "") for c in f)

def skel_fa(w):
    w = norm_fa(w).replace(" ", "")
    w = re.sub("ه$", "", w)
    return "".join(FCLS[c] for i, c in enumerate(w) if c in FCLS and not (c == "و" and i > 0))

def lcs(a, b):
    m = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a)):
        for j in range(len(b)):
            m[i + 1][j + 1] = m[i][j] + 1 if a[i] == b[j] else max(m[i][j + 1], m[i + 1][j])
    return m[-1][-1]

def agree(form, script):
    a, b = skel_lat(form), skel_fa(script)
    if not a and not b:
        return True
    return 2 * lcs(a, b) / (len(a) + len(b)) >= 0.5 if (a or b) else False

def script_of(r, where):
    if where is None:
        return None
    if where.startswith("last word of "):
        ws = norm_fa(r.get(where[len("last word of "):])).split()
        return ws[-1] if ws else ""
    return r.get(where) or ""
CUT = re.compile(r"[.،؛:/()\[\]«»<>!؟?;,\-–]|\s[|]\s")

def norm_fa(t):
    t = re.sub("[ً-ْٰ‎‏‪-‮]", "", t or "")
    t = t.replace("ي", "ی").replace("ك", "ک").replace("‌", " ").replace("ـ", "")
    t = re.sub(r"[0-9۰-۹A-Za-z\"'*+=_|]", " ", t)
    return re.sub(r"\s+", " ", t).strip()

def norm_lat(t):
    """A common spelling for transcriptions of different books."""
    t = (t or "").lower().replace("‎", "").replace("‏", "")
    for a, b in (("â", "A"), ("ā", "A"), ("a:", "A"), ("aa", "A"), ("ê", "e"), ("ē", "e"), ("e:", "e"),
                 ("î", "i"), ("ī", "i"), ("i:", "i"), ("ô", "o"), ("ō", "o"), ("o:", "o"), ("û", "u"),
                 ("ū", "u"), ("u:", "u"), ("š", "S"), ("sh", "S"), ("č", "C"), ("ch", "C"), ("ž", "Z"),
                 ("zh", "Z"), ("kh", "x"), ("ğ", "q"), ("γ", "q"), ("gh", "q"), ("ʔ", ""), ("'", ""), ("’", "")):
        t = t.replace(a, b)
    return re.sub("[^a-zASCZ]", "", t)

def clauses(text):
    t = re.split("مثال|مث:|مانند", norm_fa_keep(text))[0]      # examples are not meanings
    return [c.strip() for c in CUT.split(t) if c.strip()][:3]

def norm_fa_keep(t):
    t = re.sub("[ً-ْٰ‎‏‪-‮]", "", t or "")
    t = t.replace("ي", "ی").replace("ك", "ک").replace("‌", " ").replace("ـ", "")
    return re.sub(r"[0-9۰-۹A-Za-z\"'*+=_]", " ", t)

def match(meaning, words, mode):
    cl = [re.sub(r"\s+", " ", c).strip() for c in clauses(meaning)]
    for w in words:
        if cl and cl[0] == w:
            head = norm_fa_keep(meaning).strip()
            qualified = head[len(w):].lstrip().startswith("(")     # «چشم (وسط چشم)»: a narrower sense
            return ("second sense" if qualified else "exact"), len(norm_fa(meaning).split())
        if w in cl[1:]:
            return "second sense", len(norm_fa(meaning).split())
        if mode == "start" and cl and (cl[0] + " ").startswith(w + " ") and len(cl[0].split()) <= len(w.split()) + 1:
            return "start", len(cl[0].split())
    return None, None

def main():
    concepts = list(csv.DictReader(open("data/leipzig-jakarta-fa.csv", encoding="utf8")))
    for c in concepts:
        c["words"] = [norm_fa(w) for w in c["persian_search_words"].split("|")]
    out, steps = [], []
    for key, (label, which, ff, mf, mode, sw) in BOOKS.items():
        book = key.split("/")[0]
        rows = list(csv.DictReader(open("raw/dialects/words-%s.csv" % book, encoding="utf8")))
        if which:
            rows = [r for r in rows if r.get("form_on_line") == which]
        # OCR noise: a "Latin" form met four times or more with three or more different meanings
        seen = collections.defaultdict(set)
        for r in rows:
            seen[norm_lat(r.get(ff))].add(tuple(clauses(r.get(mf))[:1]))
        noise = {f for f, m in seen.items() if sum(1 for r in rows if norm_lat(r.get(ff)) == f) >= 4 and len(m) >= 3}
        rows = [r for r in rows if norm_lat(r.get(ff)) not in noise]
        found = 0
        for c in concepts:
            best = None
            for i, r in enumerate(rows):
                form = norm_lat(r.get(ff))
                if len(form) < 1:
                    continue
                kind, n = match(r.get(mf), c["words"], mode)
                if kind and sw and not agree(form, script_of(r, sw)):
                    kind = None                  # the two spellings disagree: a misread form
                if kind:
                    rank = (["exact", "start", "second sense"].index(kind), n, i)
                    if best is None or rank < best[0]:
                        best = (rank, r, kind)
            if best:
                found += 1
                _, r, kind = best
                out.append({"number": c["number"], "english": c["english"], "book": book, "dialect": label,
                            "form": re.sub(r"[‎‏]", "", r[ff]).strip(), "form_normalized": norm_lat(r[ff]),
                            "script_form": norm_fa(script_of(r, BOOKS[key][5]) or ""),
                            "meaning_as_read": clauses(r[mf])[0] if clauses(r[mf]) else "", "match": kind,
                            "pdf_page": r["pdf_page"], "printed_page": r["printed_page"]})
        steps.append((label, book, len(rows), found))
        print("%-24s %5d rows  %3d of 100 meanings found" % (label, len(rows), found))
    with open("data/dialect-concepts.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0])); w.writeheader(); w.writerows(out)
    with open("data/dialect-concepts.steps.tsv", "w", encoding="utf8") as f:
        f.write("dialect\tbook\trows_read\tmeanings_found\n")
        for s in steps:
            f.write("%s\t%s\t%d\t%d\n" % s)

if __name__ == "__main__":
    main()
