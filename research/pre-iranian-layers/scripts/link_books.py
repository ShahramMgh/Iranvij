#!/usr/bin/env python3
"""Give every catalogued book a stable file name: raw/dialects/books/ID.pdf, a link to the file as it
was downloaded (raw/dialects/incoming/, or raw/dialects/unpacked/ for books that came as RAR archives,
unpacked with bsdtar). OCR (scripts/ocr_book.sh) and clean text (scripts/clean_ocr_text.py) then use
the same ID.

Input : data/dialect-books.csv (columns file = ID, source_file)
Usage (from research/pre-iranian-layers): python3 scripts/link_books.py
"""
import csv, os

def main():
    os.makedirs("raw/dialects/books", exist_ok=True)
    n = 0
    for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8")):
        dst = "raw/dialects/books/%s.pdf" % r["file"]
        src = os.path.join("..", r["source_file"])
        if os.path.lexists(dst):
            os.remove(dst)
        os.symlink(src, dst)
        assert os.path.exists(dst), dst
        n += 1
    print("%d books linked in raw/dialects/books/" % n)

if __name__ == "__main__":
    main()
