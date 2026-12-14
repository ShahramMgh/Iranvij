"""Read dictionary-style word lists from clean OCR text (raw/dialects/text/BOOK.txt) into
raw/dialects/words-BOOK.csv (latin, persian_headword, gloss, pdf_page, printed_page).

rabor : one entry per line: Persian headword, Latin form, meaning.
baft  : 'headword [form] : meaning ...' (an etymological dictionary; only the first meaning is kept).
Only lines whose Latin form looks clean are kept; the glossary marks these forms as OCR readings.
"""
import csv, re, sys

FA = r"[؀-ۿ‌]"
ENGLISH = set("a an of the thee and or is in on to it at as be by we he she me my no so do go up us if cure yell afk off all are was his her its our you not for but can may way say see sea one two own new old out who why how any".split())
RANGES = {"isfahan": [(9, 170)], "rabor": [(34, 223), (239, 245), (261, 269)], "baft": [(18, 258)]}

def pages(book):
    cur, buf = None, []
    for line in open("raw/dialects/text/%s.txt" % book, encoding="utf8"):
        m = re.match(r"=== page (\d+) \(pdf\) ===", line)
        if m:
            if cur: yield cur, buf
            cur, buf = int(m.group(1)), []
        else:
            buf.append(line.rstrip("\n"))
    if cur: yield cur, buf

def in_range(book, p):
    return any(a <= p <= b for a, b in RANGES[book])

def clean_lat(s):
    s = s.strip().strip("-—_.:").strip()
    s = re.sub(r"^[?2ʔ]", "", s)
    if not re.fullmatch(r"[a-zA-Zāēīōūšžčǰxγ:' ]{2,30}", s) or not re.search("[aeiouAEIOU]", s):
        return None
    if len(s.split()) > 3:
        return None
    for t in s.lower().split():                     # OCR noise that reads as English
        if t in ENGLISH or "th" in t or "w" in t or re.match(r"(.)\1", t) or (len(s.split()) == 1 and len(t) < 3):
            return None
    return s.lower()

def meaning(s):
    s = re.split(r"[:؛]|\s[»«]|پهلوی|اوستایی|سانسکریت|فارسی باستان", s)[0]
    s = re.sub(r"[A-Za-z0-9]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip(" ,.،-—=_|")
    return s if re.search(FA, s) and len(s) >= 2 else None

def rabor(lines, p):
    for l in lines:
        m = re.match(r"^\s*-?(%s+(?:\s%s+){0,2})\s+([A-Za-z][A-Za-z:' ]*?)\s*[-—._=]*\s*(%s.*)$" % (FA, FA, FA), l)
        if not m: continue
        lat, gl = clean_lat(m.group(2)), meaning(m.group(3))
        if lat and gl:
            yield lat, m.group(1).strip(), gl

def baft(lines, p):
    for l in lines:
        m = re.match(r"^\s*(%s+(?:\s%s+){0,2})\s*\[([^\]]+)\]\s*[:؛]?\s*(.*)$" % (FA, FA), l)
        if not m: continue
        lat, gl = clean_lat(m.group(2)), meaning(m.group(3))
        if lat and gl:
            yield lat, m.group(1).strip(), gl

def isfahan(lines, p):
    ls = [l for l in lines if l.strip()]
    for i, l in enumerate(ls):
        m = re.match(r"^\s*(%s+(?:\s%s+){0,2})\s+([A-Za-z][A-Za-z\-' ]*?)\s*(?:-\s*(.*))?$" % (FA, FA), l)
        if not m: continue
        rest = m.group(3) or (ls[i + 1] if i + 1 < len(ls) and not re.search("[A-Za-z]", ls[i + 1]) else "")
        lat, gl = clean_lat(m.group(2).replace("-", " ")), meaning(rest)
        if lat and gl:
            yield lat, m.group(1).strip(), gl

READ = {"isfahan": isfahan, "rabor": rabor, "baft": baft}
for book in sys.argv[1:]:
    out, seen = [], set()
    for p, lines in pages(book):
        if not in_range(book, p): continue
        for lat, fa, gl in READ[book](lines, p):
            if (lat, gl) in seen: continue
            seen.add((lat, gl))
            out.append({"latin": lat, "persian_headword": fa, "gloss": gl, "pdf_page": p, "printed_page": ""})
    w = csv.DictWriter(open("raw/dialects/words-%s.csv" % book, "w", encoding="utf8", newline=""), fieldnames=list(out[0]))
    w.writeheader(); w.writerows(out)
    print(book, len(out), "entries")
