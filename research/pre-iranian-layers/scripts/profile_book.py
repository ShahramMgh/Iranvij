#!/usr/bin/env python3
"""Find where a book's word list is, from its clean OCR text.

Input : raw/dialects/text/BOOK.txt   (scripts/clean_ocr_text.py)
Output: printed page ranges, and raw/dialects/text/BOOK.profile.tsv (one row per page)

A page looks like a word list when most of its lines are short and hold a Latin transcription
(a word in Latin letters, often between slashes), or when its running head names a word list
(واژه‌نامه, واژگان, فرهنگ, فهرست واژه). Runs of such pages, allowing gaps of two pages, are reported
as candidate ranges, each with the share of its pages whose running head names a word list (grammar
chapters full of transcribed examples also qualify, but have other heads); the range is then confirmed by eye on the page images before parsing.

Usage (from research/pre-iranian-layers): python3 scripts/profile_book.py BOOK [BOOK ...]
"""
import re, sys

HEAD = re.compile(r"واژه ?نامه|واژگان|وازگان|فرهنگ|فهرست واژه|لغت ?نامه")
LAT = re.compile(r"[A-Za-zâāêēîīôōûūšžčγ]{2,}")

def pages(book):
    t = open("raw/dialects/text/%s.txt" % book, encoding="utf8").read()
    for m in re.finditer(r"=== page (\d+) \(pdf\) ===\n(.*?)(?=\n=== page |\Z)", t, re.S):
        yield int(m.group(1)), [l for l in m.group(2).splitlines() if l.strip()]

def main(books):
    for book in books:
        rows = []
        for n, lines in pages(book):
            if not lines:
                rows.append((n, 0, 0.0, 0.0, 0)); continue
            lat = sum(1 for l in lines if LAT.search(l)) / len(lines)
            short = sum(1 for l in lines if len(l) <= 45) / len(lines)
            head = int(bool(HEAD.search(" ".join(lines[:2]))))
            rows.append((n, len(lines), lat, short, head))
        with open("raw/dialects/text/%s.profile.tsv" % book, "w", encoding="utf8") as f:
            f.write("page\tlines\tshare_latin\tshare_short\tglossary_head\n")
            for r in rows:
                f.write("%d\t%d\t%.2f\t%.2f\t%d\n" % r)
        good = [r[0] for r in rows if r[1] >= 8 and (r[4] or (r[2] >= 0.45 and r[3] >= 0.5))]
        ranges, start, prev = [], None, None
        for p in good:
            if start is None:
                start = prev = p
            elif p - prev <= 3:
                prev = p
            else:
                ranges.append((start, prev)); start = prev = p
        if start is not None:
            ranges.append((start, prev))
        ranges = [r for r in ranges if r[1] - r[0] >= 4]
        head = {r[0]: r[4] for r in rows}
        desc = []
        for a, b in ranges:
            h = sum(head.get(p, 0) for p in range(a, b + 1)) / (b - a + 1)
            desc.append("%d-%d (%d%% with a word-list head%s)" % (a, b, 100 * h, ", likely" if h >= 0.3 else ""))
        print("%s: %d pages; word-list candidates (pdf pages): %s" % (book, len(rows), "; ".join(desc) or "none"))

if __name__ == "__main__":
    main(sys.argv[1:])
