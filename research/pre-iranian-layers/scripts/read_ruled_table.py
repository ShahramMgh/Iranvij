#!/usr/bin/env python3
"""Read a word table with drawn column rules and no Latin (Aligudarz: word | meaning, twice a page).

Each page is rendered (400 dpi, grey); the vertical rules are the pixel columns that are dark over
a third or more of the page height (the
tables rarely fill the page); five rules are the two borders and three inner rules, three rules the
inner ones only; Tesseract (Persian, --psm 6, TSV output) gives every word with its box,
and each word is put in the cell between the rules that holds its centre. Cells are read right to
left: word, meaning, word, meaning. A line whose word cell is empty continues the meaning above.

Output: raw/dialects/words-BOOK.csv (dialect_word, gloss, pdf_page, printed_page); the OCR word
boxes are kept in raw/dialects/ocr-tsv/BOOK/pNNN.tsv and the cell text in raw/dialects/text/BOOK.table.txt.
When rules are missing (faint in the scan), the five rules of the last full page are used,
shifted to fit the rules that were found. Pages before the first full page (text pages inside the range) are skipped and counted.

Usage (from research/pre-iranian-layers): python3 scripts/read_ruled_table.py BOOK
"""
import csv, os, re, subprocess, sys, tempfile
from collections import defaultdict
from PIL import Image

def rules(im):
    w, h = im.size
    px = im.load()
    ys = range(int(h * 0.12), int(h * 0.92), 4)
    dark = [sum(1 for y in ys if px[x, y] < 140) / len(ys) for x in range(w)]
    xs = [x for x in range(w) if dark[x] > 0.3]
    out = []
    for x in xs:                                  # merge neighbouring pixel columns into one rule
        if out and x - out[-1][-1] <= 6:
            out[-1].append(x)
        else:
            out.append([x])
    return [sum(g) / len(g) for g in out]

def main(book):
    meta = {r["file"]: r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))}[book]
    a, b = (int(x) for x in meta["glossary_pdf_pages"].split("-"))
    offset = int(meta["printed_page_offset"] or 0)
    os.makedirs("raw/dialects/ocr-tsv/%s" % book, exist_ok=True)
    rows, skipped, text, patched, templ = [], [], [], [], None
    for p in range(a, b + 1):
        tsv = "raw/dialects/ocr-tsv/%s/p%03d.tsv" % (book, p)
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(["pdftoppm", "-f", str(p), "-l", str(p), "-r", "400", "-gray", "-png", "-singlefile",
                            "raw/dialects/books/%s.pdf" % book, d + "/pg"], check=True)
            im = Image.open(d + "/pg.png").convert("L")
            rl = rules(im)
            if not os.path.exists(tsv):
                r = subprocess.run(["tesseract", d + "/pg.png", "-", "-l", "fas", "--psm", "6", "tsv"],
                                   capture_output=True, text=True)
                open(tsv, "w", encoding="utf8").write(r.stdout)
        if len(rl) == 5:
            bounds = rl
            templ = rl                           # the last page with all five rules is the pattern
        elif templ:
            # rules missing (faint in the scan): the pattern of the last full page, shifted by the
            # median distance between the rules found and their nearest rule of the pattern
            d = sorted(min((x - t for t in templ), key=abs) for x in rl) or [0]
            shift = d[len(d) // 2] if all(abs(x) < 80 for x in d) else 0
            bounds = [min((x for x in rl if abs(x - t - shift) < 60), default=t + shift) for t in templ]
            patched.append(p)
        else:
            skipped.append(p); continue
        lines = defaultdict(lambda: defaultdict(list))
        for r in csv.DictReader(open(tsv, encoding="utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
            if r["level"] != "5" or not r["text"].strip() or float(r["conf"]) < 0:
                continue
            cx = int(r["left"]) + int(r["width"]) / 2
            cell = next((i for i in range(len(bounds) - 1) if bounds[i] <= cx < bounds[i + 1]), None)
            if cell is None:                     # outside the table: running head, page number
                continue
            lines[(r["block_num"], r["par_num"], r["line_num"])][cell].append((int(r["left"]), r["text"]))
        ncell = len(bounds) - 1
        # cells holding text, right to left; pairs (word, meaning) from the right
        text.append("=== page %d (pdf) ===" % p)
        last = {}
        for key in sorted(lines, key=lambda k: min(min(x for x, _ in v) * 0 + int(k[0]) * 10000 + int(k[2]) for v in lines[k].values())):
            cells = lines[key]
            vals = {c: " ".join(t for _, t in sorted(cells[c], reverse=True)) for c in cells}
            text.append(" | ".join(vals.get(c, "") for c in range(ncell - 1, -1, -1)))
            used = [c for c in range(ncell - 1, -1, -1) if vals.get(c, "").strip()]
            # pair a word cell with the next filled cell on its left
            pairs = []
            content = [c for c in range(ncell - 1, -1, -1)]
            for i in range(0, len(content) - 1, 2):
                wc, mc = content[i], content[i + 1]
                pairs.append((wc, mc))
            for wc, mc in pairs:
                word, mean = vals.get(wc, "").strip(), vals.get(mc, "").strip()
                if word and len(word) > 1 and not re.search("مبحث|کلمات|لغات|لفات", word + mean) and not word.strip("۰۱۲۳۴۵۶۷۸۹.0123456789 "):
                    continue
                if word and len(word) > 1 and not re.search("مبحث|کلمات|لغات|لفات", word + mean):
                    row = {"dialect_word": word, "gloss": mean, "pdf_page": p, "printed_page": p - offset}
                    rows.append(row); last[wc] = row
                elif mean and wc in last:
                    last[wc]["gloss"] = (last[wc]["gloss"] + " " + mean).strip()
    with open("raw/dialects/text/%s.table.txt" % book, "w", encoding="utf8") as f:
        f.write("\n".join(text) + "\n")
    with open("raw/dialects/words-%s.csv" % book, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    print("%s: %d entries; rules completed from the pattern on %d pages; %d pages skipped: %s"
          % (book, len(rows), len(patched), len(skipped), skipped))

if __name__ == "__main__":
    main(sys.argv[1])
