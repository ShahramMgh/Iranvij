#!/usr/bin/env python3
"""Write the OCR of a scanned book as one clean UTF-8 text file, kept on disk.

Input : raw/dialects/ocr/BOOK/pNNN.txt   (page files from scripts/ocr_book.sh)
Output: raw/dialects/text/BOOK.txt        (git-ignored: the books are under copyright)

Each page starts with a line "=== page N (pdf) ===". Direction marks (U+200E, U+200F, U+202A-202E)
and trailing spaces are removed, Arabic ي ك ى are written as Persian ی ک, runs of blank lines are
reduced to one. Nothing else is changed: OCR errors stay as they are.

Usage (from research/pre-iranian-layers): python3 scripts/clean_ocr_text.py BOOK [BOOK ...]
"""
import os, re, sys, glob

def clean(t):
    t = re.sub("[‎‏‪-‮﻿]", "", t)
    t = t.replace("ي", "ی").replace("ى", "ی").replace("ك", "ک")
    t = "\n".join(l.rstrip() for l in t.splitlines())
    return re.sub(r"\n{3,}", "\n\n", t).strip()

def main(books):
    os.makedirs("raw/dialects/text", exist_ok=True)
    for b in books:
        pages = sorted(glob.glob("raw/dialects/ocr/%s/p*.txt" % b))
        with open("raw/dialects/text/%s.txt" % b, "w", encoding="utf8") as f:
            for p in pages:
                n = int(re.search(r"p(\d+)\.txt$", p).group(1))
                f.write("=== page %d (pdf) ===\n%s\n\n" % (n, clean(open(p, encoding="utf8").read())))
        print("%s: %d pages" % (b, len(pages)))

if __name__ == "__main__":
    main(sys.argv[1:])
