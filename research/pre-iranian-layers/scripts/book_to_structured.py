#!/usr/bin/env python3
"""Make a private structured copy of a scanned book: JSON, a clean HTML reading page and a PDF.

The books are under copyright: everything is written to raw/dialects/structured/BOOK/ (git-ignored)
and is for our own reading only. The site publishes only our own notes on the books, citing them.

Input : raw/dialects/text/BOOK.txt (page text, from ocr_book.sh + clean_ocr_text.py);
        raw/dialects/text/BOOK.columns.txt replaces those pages where it exists (two-column pages);
        raw/dialects/words-BOOK.csv (word-list entries, if read); data/dialect-books.csv (metadata).
Output: book.json  {meta, pages: [{pdf_page, printed_page, text}], entries: [...]}
        book.html  right-to-left, one section per page, entries as a table
        book.pdf   printed from book.html by headless Chrome (skipped if Chrome is missing)

Usage (from research/pre-iranian-layers): python3 scripts/book_to_structured.py BOOK [BOOK ...]
"""
import csv, html, json, os, re, subprocess, sys

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PAGE = re.compile(r"^=== page (\d+) \(pdf\) ===$", re.M)

def pages(path):
    if not os.path.exists(path):
        return {}
    parts = PAGE.split(open(path, encoding="utf8").read())
    return {int(parts[i]): parts[i + 1].strip() for i in range(1, len(parts), 2)}

def build(book):
    meta = next((r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))
                 if r["file"] == book), {"file": book, "title": book})
    off = int(meta.get("printed_page_offset") or 0)
    text = pages("raw/dialects/text/%s.txt" % book)
    text.update(pages("raw/dialects/text/%s.columns.txt" % book))
    wpath = "raw/dialects/words-%s.csv" % book
    entries = list(csv.DictReader(open(wpath, encoding="utf8"))) if os.path.exists(wpath) else []
    data = {"meta": meta, "note": "Private copy from OCR; errors kept as read. Not for publication.",
            "pages": [{"pdf_page": n, "printed_page": (n - off) if off else None, "text": text[n]}
                      for n in sorted(text)],
            "entries": entries}
    out = "raw/dialects/structured/%s" % book
    os.makedirs(out, exist_ok=True)
    json.dump(data, open(out + "/book.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)

    e = html.escape
    secs = []
    for p in data["pages"]:
        label = "ص %s" % p["printed_page"] if p["printed_page"] else "pdf %d" % p["pdf_page"]
        secs.append('<section id="p%d"><h2>%s <small>(pdf %d)</small></h2><pre>%s</pre></section>'
                    % (p["pdf_page"], label, p["pdf_page"], e(p["text"])))
    table = ""
    if entries:
        cols = list(entries[0])
        table = ("<section id=\"entries\"><h2>واژه‌نامه (%d)</h2><table><tr>%s</tr>%s</table></section>"
                 % (len(entries), "".join("<th>%s</th>" % e(c) for c in cols),
                    "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % e(r[c] or "") for c in cols)
                            for r in entries)))
    nav = " ".join('<a href="#p%d">%d</a>' % (p["pdf_page"], p["pdf_page"]) for p in data["pages"])
    doc = """<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<title>%s</title><style>
body{font-family:Vazirmatn,"Geeza Pro",Tahoma,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;line-height:1.8}
pre{white-space:pre-wrap;font-family:inherit;margin:0}section{border-top:1px solid #ccc;padding:.5rem 0;break-inside:avoid-page}
h2{font-size:1rem;color:#444}small{color:#888}nav{font-size:.8rem;line-height:2}nav a{margin:0 .2rem}
table{border-collapse:collapse;font-size:.85rem;width:100%%}td,th{border:1px solid #ddd;padding:.2rem .4rem;text-align:right}
.warn{background:#f6f0dc;padding:.5rem}
</style></head><body><h1>%s</h1><p>%s — %s، %s</p>
<p class="warn">نسخهٔ شخصی از روی OCR؛ خطاهای خوانش برجا مانده است. برای انتشار نیست.</p>
<nav>%s</nav>%s%s</body></html>""" % (e(meta.get("title", book)), e(meta.get("title", book)),
        e(meta.get("author", "")), e(meta.get("publisher", "")), e(meta.get("year", "")), nav, table, "".join(secs))
    open(out + "/book.html", "w", encoding="utf8").write(doc)

    if os.path.exists(CHROME):
        subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-pdf-header-footer",
                        "--print-to-pdf=" + os.path.abspath(out + "/book.pdf"),
                        "file://" + os.path.abspath(out + "/book.html")],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=300)
    print("%s: %d pages, %d entries, pdf %s" % (book, len(data["pages"]), len(entries),
                                                 "yes" if os.path.exists(out + "/book.pdf") else "no"))

if __name__ == "__main__":
    for b in sys.argv[1:]:
        build(b)
