#!/usr/bin/env python3
"""Read a word table by the position of each word on the page, not by OCR line.

Whole-line OCR of a table (scripts/ocr_book.sh) sometimes runs one column a row higher than the
others, so a Latin form ends up beside the Persian of the next row (the Bakhtiari word list, p. 9).
Here every word comes with its box (Tesseract TSV, Persian + English, --psm 6, 400 dpi):

- Latin words (with a small letter) are grouped into forms: same height on the page, and less than
  2.5 letter heights apart; each form is one table cell.
- A row is the band of height of a Latin form; Persian words whose vertical centre falls in that band
  belong to the row. Persian words between this form and the next Latin form to its right (or the page
  edge) are "right"; those between it and the next form to its left are "left".
- form_on_line numbers the Latin forms of a row from the right of the page.

Which side holds the dialect word in Persian script and which the Persian meaning depends on the book
(layout column of dialect-books.csv). A Persian line with no Latin form on its height (a meaning that
runs over two lines) is added to the "left" text of the row above.

Output: raw/dialects/words-BOOK.csv (latin, right, left, pdf_page, printed_page, form_on_line);
word boxes kept in raw/dialects/ocr-tsv/BOOK/pNNN.tsv.
Usage (from research/pre-iranian-layers): python3 scripts/read_table_boxes.py BOOK [PAGE ...]
"""
import csv, os, re, subprocess, sys, tempfile
from multiprocessing import Pool

def ocr(args):
    book, p = args
    tsv = "raw/dialects/ocr-tsv/%s/p%03d.tsv" % (book, p)
    if not os.path.exists(tsv):
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(["pdftoppm", "-f", str(p), "-l", str(p), "-r", "400", "-gray", "-png", "-singlefile",
                            "raw/dialects/books/%s.pdf" % book, d + "/pg"], check=True)
            r = subprocess.run(["tesseract", d + "/pg.png", "-", "-l", "fas+eng", "--psm", "6", "tsv"],
                               capture_output=True, text=True)
        open(tsv, "w", encoding="utf8").write(r.stdout)
    return tsv

def words(tsv):
    out = []
    for r in csv.DictReader(open(tsv, encoding="utf8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        t = (r.get("text") or "").strip()
        if r["level"] != "5" or not t or float(r["conf"]) < 0:
            continue
        x, y, w, h = (int(r[k]) for k in ("left", "top", "width", "height"))
        lat = bool(re.search("[a-z]", t)) and len(re.sub("[^A-Za-z]", "", t)) >= 1 and not re.search("[؀-ۿ]", t)
        out.append({"t": t, "x": x, "y": y, "w": w, "h": h, "cy": y + h / 2, "lat": lat})
    return out

def read_page(book, p, offset):
    ws = words("raw/dialects/ocr-tsv/%s/p%03d.tsv" % (book, p))
    if not ws:
        return []
    H = sorted(w["h"] for w in ws)[len(ws) // 2]           # median word height
    top = min(w["y"] for w in ws) + 1.5 * H                 # skip the running head
    ws = [w for w in ws if w["y"] > top]
    lats = sorted((w for w in ws if w["lat"]), key=lambda w: (w["cy"], w["x"]))
    forms = []                                             # group Latin words into forms
    for w in lats:
        for f in forms:
            if abs(f["cy"] - w["cy"]) < 0.6 * H and (w["x"] - f["x1"] < 2.5 * H and f["x0"] - (w["x"] + w["w"]) < 2.5 * H):
                f["ws"].append(w); f["x0"] = min(f["x0"], w["x"]); f["x1"] = max(f["x1"], w["x"] + w["w"])
                break
        else:
            forms.append({"cy": w["cy"], "x0": w["x"], "x1": w["x"] + w["w"], "ws": [w]})
    rows = []
    for f in forms:
        same = sorted((g for g in forms if abs(g["cy"] - f["cy"]) < 0.6 * H), key=lambda g: -g["x1"])
        k = same.index(f) + 1
        right_lim = min((g["x0"] for g in same if g["x0"] > f["x1"]), default=10 ** 6)
        left_lim = max((g["x1"] for g in same if g["x1"] < f["x0"]), default=-1)
        band = [w for w in ws if not w["lat"] and abs(w["cy"] - f["cy"]) < 0.6 * H]
        right = " ".join(w["t"] for w in sorted(band, key=lambda w: -w["x"]) if f["x1"] <= w["x"] < right_lim)
        left = " ".join(w["t"] for w in sorted(band, key=lambda w: -w["x"]) if left_lim < w["x"] + w["w"] <= f["x0"])
        rows.append({"latin": " ".join(w["t"] for w in sorted(f["ws"], key=lambda w: w["x"])),
                     "right": right, "left": left, "pdf_page": p, "printed_page": p - offset, "form_on_line": k})
    rows.sort(key=lambda r: 0)
    return rows

def main():
    book = sys.argv[1]
    meta = {r["file"]: r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))}[book]
    a, b = (int(x) for x in meta["glossary_pdf_pages"].split("-"))
    pages = [int(x) for x in sys.argv[2:]] or list(range(a, b + 1))
    offset = int(meta["printed_page_offset"] or 0)
    os.makedirs("raw/dialects/ocr-tsv/%s" % book, exist_ok=True)
    with Pool(6) as pool:
        pool.map(ocr, [(book, p) for p in pages])
    rows = [r for p in pages for r in read_page(book, p, offset)]
    seen, kept = set(), []
    for r in rows:
        key = (r["latin"], r["right"], r["left"])
        if key not in seen:
            seen.add(key); kept.append(r)
    if len(sys.argv) > 2:
        for r in kept:
            print("p%d %d  %-20s | %-25s | %s" % (r["pdf_page"], r["form_on_line"], r["latin"], r["right"][:25], r["left"][:40]))
        return
    with open("raw/dialects/words-%s.csv" % book, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(kept[0])); w.writeheader(); w.writerows(kept)
    print("%s: %d forms from %d pages (%d identical rows removed)" % (book, len(kept), len(pages), len(rows) - len(kept)))

if __name__ == "__main__":
    main()
