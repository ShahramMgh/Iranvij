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

- columns: two-column dictionaries read one column at a time (scripts/ocr_columns.py, input
  raw/dialects/ocr-cols/BOOK/pNNN.txt). An entry starts at a short line (45 characters at most) that
  holds a Persian headword of at most four words and a Latin transcription of two letters or more, in
  either order, with or without slashes; the meaning runs to the next such line. Lines of a meaning
  that quote an example (starting مثال, مث, or with ":" before the Latin) never start an entry.

- table…: word tables read from the whole-page OCR (scripts/ocr_book.sh), where one table row stays
  on one OCR line. Every Latin run of two letters or more (with a small letter: all-capital runs are
  noise) gives a row, with the Persian text right before it (persian_headword) and right after it
  (gloss) on the same line; which of these is the dialect word and which the Persian meaning depends on
  the book, and the layout column of dialect-books.csv names the column order. form_on_line numbers
  the Latin forms of a line from the start of the OCR line (the right of the page): in Liravi 1 is
  the Bushehri form and 2 the Liravi one; in Boyer-Ahmad the two pairs of a line. Identical rows are
  removed (the Bakhtiari word list prints some blocks twice). Lines without a Latin
  run are counted, to measure how much of the table was read.

Usage: python3 scripts/parse_dialect_glossary.py BOOK [PAGE ...]   (pages: a test on these pdf pages)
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
    offset = int(meta["printed_page_offset"] or 0)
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
    if meta["layout"] == "columns":
        lat_run = re.compile(r"[A-Za-z][A-Za-z:'\-]*(?:[ -][A-Za-z:'\-]+){0,3}")
        for p in (TEST or range(first, last + 1)):
            f = "raw/dialects/ocr-cols/%s/p%03d.txt" % (book, p)
            if not os.path.exists(f):
                continue
            notes = False
            for i, l in enumerate(open(f, encoding="utf8")):
                l = re.sub("[\u200e\u200f\u202a-\u202e]", "", l).strip().strip("/").strip()
                if l.startswith("=== column"):
                    notes = False
                    continue
                if re.match(r"^[\d۰-۹]\s*[-–.]\s", l):       # a footnote: the rest of the column
                    notes = True
                if i < 1 or not l or notes:
                    continue
                # Latin runs; all-capital runs (MK, KES, PERU) are OCR noise read from Persian script
                lats = [m.group(0) for m in lat_run.finditer(l) if len(re.sub("[^A-Za-z]", "", m.group(0))) >= 2
                        and re.search("[a-z]", m.group(0))]
                fa = [x.strip() for x in PERSIAN.findall(re.sub(r"[A-Za-z:/'\-]", " ", l)) if len(x.strip()) > 1]
                head = (lats and fa and len(l) <= 45 and len(max(fa, key=len).split()) <= 4
                        and not l.startswith(("مثال", "مث", ":")) and ":" not in l.split(lats[0])[0][-2:])
                if head:
                    if cur:
                        rows.append(cur)
                    cur = {"latin": max(lats, key=len).strip(), "persian_headword": max(fa, key=len),
                           "gloss": "", "pdf_page": p, "printed_page": p - offset}
                elif cur:
                    cur["gloss"] = (cur["gloss"] + " " + l).strip()
    if meta["layout"].startswith("table"):
        lat_run = re.compile(r"[A-Za-z][A-Za-z:'\-]*(?:[ -][A-Za-z:'\-]+){0,3}")
        n_lines = n_read = 0
        for p in (TEST or range(first, last + 1)):
            f = "raw/dialects/ocr/%s/p%03d.txt" % (book, p)
            if not os.path.exists(f):
                continue
            for i, l in enumerate(open(f, encoding="utf8")):
                l = re.sub("[\u200e\u200f\u202a-\u202e|]", " ", l).strip()
                if i < 1 or len(PERSIAN.sub("", l)) == len(l) or len(l) < 4:
                    continue
                n_lines += 1
                found, k = False, 0
                for m in lat_run.finditer(l):
                    la = m.group(0).strip()
                    if len(re.sub("[^A-Za-z]", "", la)) < 2 or not re.search("[a-z]", la):
                        continue
                    before = [x.strip() for x in PERSIAN.findall(l[:m.start()]) if len(x.strip()) > 1]
                    after = [x.strip() for x in PERSIAN.findall(l[m.end():]) if len(x.strip()) > 1]
                    k += 1
                    rows.append({"latin": la, "persian_headword": before[-1] if before else "",
                                 "gloss": after[0] if after else "", "pdf_page": p, "printed_page": p - offset,
                                 "form_on_line": k})
                    found = True
                n_read += found
        print("%s: %d of %d table lines (%d%%) gave a Latin form" % (book, n_read, n_lines, 100 * n_read / max(n_lines, 1)))
        # a book that prints a block twice: keep the first of identical rows
        seen, kept = set(), []
        for r in rows:
            key = (r["latin"], r["persian_headword"], r["gloss"])
            if key not in seen:
                seen.add(key); kept.append(r)
        if len(kept) < len(rows):
            print("%s: %d identical rows removed" % (book, len(rows) - len(kept)))
        rows = kept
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
    if TEST:
        for r in rows:
            print("p%d  %-22s %-24s %s" % (r["pdf_page"], r["latin"], r["persian_headword"], r["gloss"][:50]))
        return
    os.makedirs("raw/dialects", exist_ok=True)
    with open("raw/dialects/words-%s.csv" % book, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    print("%s: %d entries from pages %d-%d" % (book, len(rows), first, last))
    return rows

TEST = [int(x) for x in sys.argv[2:]]

if __name__ == "__main__":
    main(sys.argv[1])
