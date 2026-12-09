#!/usr/bin/env python3
"""Turn the OCR of a dialect book's glossary into a word list.

Input : raw/dialects/ocr/BOOK/pNNN.txt   (from scripts/ocr_book.sh)
        data/dialect-books.csv            (one row per book: file name, title, author, year, place,
                                           region, glossary pages, page offset)
Output: raw/dialects/words-BOOK.csv       (latin, persian_headword, gloss, pdf_page, printed_page)
        kept in raw/: the glossaries are under copyright; only words used in an analysis are published.

Two layouts are read (column "layout" of dialect-books.csv):
- pairs: a table of Persian word and dialect form in Latin transcription, two pairs to a line; the
  OCR gives "latin persian latin persian", or on some lines "persian latin persian latin": a Latin
  run is paired with the Persian run after it, or before it when the line starts in Persian.
- entries: each entry is headword in Persian script and a Latin transcription
between slashes on one line, then the meaning on the following lines. An entry starts at a short line
(55 characters at most) that ends in a transcription closed by "/"; the meaning runs to the next such
line. Cross-references (lines starting مت, مد, →) stay in the meaning. The Latin is kept only when the
OCR gives plain letters; the Persian headword is the main key (vowel signs and š, č are often misread
in the Latin).

Usage: python3 scripts/parse_dialect_glossary.py BOOK
"""
import csv, re, sys, os

LATIN = re.compile(r"/\s*([A-Za-zâêîôûāēīōūšžčğγxʔ'ʼ\-\s]{2,40}?)\s*/")
# A headword line: short, ending in a transcription closed by "/" (the OCR often reads the opening
# slash as [, I, N or |, and some italic Latin as digits), with at most a footnote mark after it.
HEAD = re.compile(r"(?:^|[\s/\[|IN(])([^/\[|]{1,40})/\s*[\d۰-۹()]{0,3}\s*$")
PERSIAN = re.compile(r"[\u0621-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc\u200c\u064b-\u0652 ]+")

def main(book):
    meta = {r["file"]: r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))}[book]
    first, last = (int(x) for x in meta["glossary_pdf_pages"].split("-"))
    offset = int(meta["printed_page_offset"])
    rows, cur = [], None
    if meta["layout"] == "pairs":
        lat = r"([A-Za-z?:'/\-][A-Za-z?:'/\- ]*[A-Za-z?:])"
        pair = re.compile(r"%s\s+(%s)" % (lat, PERSIAN.pattern))
        pair_rtl = re.compile(r"(%s)\s+%s" % (PERSIAN.pattern, lat))
        for p in range(first, last + 1):
            f = "raw/dialects/ocr/%s/p%03d.txt" % (book, p)
            for i, l in enumerate(open(f, encoding="utf8")):
                l = l.strip().replace("\u200e", "").replace("\u200f", "")
                if i < 1:
                    continue
                l = re.sub(r"^[\d۰-۹\s.|\\]+", "", l)
                rtl = bool(re.match(PERSIAN.pattern, l)) and bool(re.search("[\u0621-\u06cc]", l[:3]))
                for m in (pair_rtl if rtl else pair).finditer(l):
                    la, fa = (m.group(2), m.group(1)) if rtl else (m.group(1), m.group(2))
                    fa = fa.strip()
                    if len(fa) > 1 and len(la) > 1:
                        rows.append({"latin": la.strip(), "persian_headword": "", "gloss": fa,
                                     "pdf_page": p, "printed_page": p - offset})
    for p in (range(first, last + 1) if meta["layout"] == "entries" else []):
        f = "raw/dialects/ocr/%s/p%03d.txt" % (book, p)
        if not os.path.exists(f):
            continue
        lines = [l.strip().replace("‎", "").replace("‏", "") for l in open(f, encoding="utf8")]
        for i, l in enumerate(lines):
            if i < 1 or not l:          # running head
                continue
            m = HEAD.search(l)
            if m and len(l) <= 55 and not l.startswith(("مت", "مد", "→")):
                if cur:
                    rows.append(cur)
                lat = m.group(1).strip()
                lat = lat if re.fullmatch(r"[A-Za-z?'\- ]{2,40}", lat) else ""
                fa = [x.strip() for x in PERSIAN.findall(l[:m.start(1)] + " " + l[m.end():]) if len(x.strip()) > 1]
                cur = {"latin": lat, "persian_headword": max(fa, key=len) if fa else "",
                       "gloss": "", "pdf_page": p, "printed_page": p - offset}
            elif cur:
                cur["gloss"] = (cur["gloss"] + " " + l).strip()
    if cur:
        rows.append(cur)
    os.makedirs("raw/dialects", exist_ok=True)
    with open("raw/dialects/words-%s.csv" % book, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    print("%s: %d entries from pages %d-%d" % (book, len(rows), first, last))

if __name__ == "__main__":
    main(sys.argv[1])
