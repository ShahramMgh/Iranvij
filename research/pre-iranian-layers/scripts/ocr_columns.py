#!/usr/bin/env python3
"""Re-read two-column pages one column at a time.

Tesseract reading a whole two-column page (scripts/ocr_book.sh) runs across the gutter, so one OCR
line holds the end of an entry from each column. This script renders each page (400 dpi, grey),
finds the gutter as the palest vertical band in the middle third of the page, cuts the page there and
reads each column on its own (Persian + English, --psm 6). The right-hand column comes first, as the
book is read.

Output: raw/dialects/ocr-cols/BOOK/pNNN.txt  (right column, then a line "=== column 2 ===", then left)
        and, once all pages are read, the clean text raw/dialects/text/BOOK.columns.txt
        (same cleaning as scripts/clean_ocr_text.py), following the rule that OCR text is kept.

Usage (from research/pre-iranian-layers):
  python3 scripts/ocr_columns.py BOOK            all glossary pages of the book (dialect-books.csv)
  python3 scripts/ocr_columns.py BOOK 87 120 250 only these pdf pages (a test; no clean text written)
"""
import csv, os, subprocess, sys, tempfile
from multiprocessing import Pool
from PIL import Image

def gutter(im):
    w, h = im.size
    px = im.load()
    top, bottom = int(h * 0.08), int(h * 0.95)       # skip the running head and the page number
    best, bx = None, w // 2
    for x in range(int(w * 0.33), int(w * 0.67), 2):
        ink = sum(1 for y in range(top, bottom, 3) if px[x, y] < 128)
        if best is None or ink < best:
            best, bx = ink, x
    return bx

def read_page(args):
    book, p = args
    out = "raw/dialects/ocr-cols/%s/p%03d.txt" % (book, p)
    if os.path.exists(out):
        return
    with tempfile.TemporaryDirectory() as d:
        base = os.path.join(d, "pg")
        subprocess.run(["pdftoppm", "-f", str(p), "-l", str(p), "-r", "400", "-gray", "-png", "-singlefile",
                        "raw/dialects/books/%s.pdf" % book, base], check=True)
        im = Image.open(base + ".png").convert("L")
        x = gutter(im)
        texts = []
        for i, box in enumerate([(x, 0, im.width, im.height), (0, 0, x, im.height)]):
            f = os.path.join(d, "c%d.png" % i)
            im.crop(box).save(f)
            r = subprocess.run(["tesseract", f, "-", "-l", "fas+eng", "--psm", "6"],
                               capture_output=True, text=True)
            texts.append(r.stdout)
    with open(out, "w", encoding="utf8") as f:
        f.write(texts[0].rstrip() + "\n=== column 2 ===\n" + texts[1].rstrip() + "\n")

def main():
    book = sys.argv[1]
    meta = {r["file"]: r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))}[book]
    if len(sys.argv) > 2:
        pages = [int(x) for x in sys.argv[2:]]
    else:
        a, b = (int(x) for x in meta["glossary_pdf_pages"].split("-"))
        pages = list(range(a, b + 1))
    os.makedirs("raw/dialects/ocr-cols/%s" % book, exist_ok=True)
    with Pool(6) as pool:
        pool.map(read_page, [(book, p) for p in pages])
    if len(sys.argv) == 2:
        sys.path.insert(0, "scripts")
        from clean_ocr_text import clean
        with open("raw/dialects/text/%s.columns.txt" % book, "w", encoding="utf8") as f:
            for p in pages:
                f.write("=== page %d (pdf) ===\n" % p)
                f.write(clean(open("raw/dialects/ocr-cols/%s/p%03d.txt" % (book, p), encoding="utf8").read()) + "\n")
    print("%s: %d pages read by column" % (book, len(pages)))

if __name__ == "__main__":
    main()
