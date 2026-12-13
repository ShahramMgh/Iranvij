#!/usr/bin/env python3
"""Cut book pages into images for reading by eye or by a vision model (Opus, see the memory note).

  columns : each page split at the gutter (palest band in the middle third) into
            pNNN-a-right.png and pNNN-b-left.png (two-column dictionaries)
  halves  : each page split into pNNN-a-top.png and pNNN-b-bottom.png, overlapping by 10%
            (tables, whose columns must stay together)

Pages are rendered at 250 dpi in grey. Output: raw/dialects/full-read/BOOK/img/ (git-ignored).
The readings go to raw/dialects/full-read/BOOK/opus/pNNN.txt; scripts/fullread_to_words.py turns
them into a word list.

Usage (from research/pre-iranian-layers): python3 scripts/crop_pages.py BOOK FIRST LAST columns|halves
"""
import os, subprocess, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ocr_columns import gutter

def main(book, first, last, mode):
    d = "raw/dialects/full-read/%s/img" % book
    os.makedirs(d, exist_ok=True); os.makedirs(d[:-3] + "opus", exist_ok=True)
    for p in range(int(first), int(last) + 1):
        tmp = "%s/full%d" % (d, p)
        subprocess.run(["pdftoppm", "-f", str(p), "-l", str(p), "-r", "250", "-gray", "-png", "-singlefile",
                        "raw/dialects/books/%s.pdf" % book, tmp], check=True)
        im = Image.open(tmp + ".png").convert("L"); os.remove(tmp + ".png"); w, h = im.size
        if mode == "columns":
            g = gutter(im)
            im.crop((g, 0, w, h)).save("%s/p%d-a-right.png" % (d, p)); im.crop((0, 0, g, h)).save("%s/p%d-b-left.png" % (d, p))
        else:
            im.crop((0, 0, w, h * 55 // 100)).save("%s/p%d-a-top.png" % (d, p))
            im.crop((0, h * 45 // 100, w, h)).save("%s/p%d-b-bottom.png" % (d, p))
    print("%s: pages %s-%s cut (%s) into %s" % (book, first, last, mode, d))

if __name__ == "__main__":
    main(*sys.argv[1:5])
