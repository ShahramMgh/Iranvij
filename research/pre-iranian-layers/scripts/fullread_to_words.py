#!/usr/bin/env python3
"""Turn the page-by-page image readings (raw/dialects/full-read/BOOK/opus/pNNN.txt) into a word list.

Output: raw/dialects/words-BOOK-opus.csv (git-ignored), read by scripts/dialect_concepts.py.
Columns: latin (as printed, with ˆ after c/j written as č/ǰ), latin_printed, persian_form, gloss,
form_on_line (Liravi table: 1 = Bushehri, 2 = Liravi; shared words get one row for each), pdf_page,
printed_page.

Layouts:
  kazeruni      blocks: "latin / persian" headword line, then the definition line(s)
  gavkoshk      TSV, 4 cells per line: gloss, latin, gloss, latin (two printed columns side by side)
  liravi-deylam TSV: 4 cells (shared form, Persian; twice) or 3 cells (Bushehri, Persian, Liravi);
                a dialect cell is "persian-script latin"

Usage (from research/pre-iranian-layers): python3 scripts/fullread_to_words.py BOOK [BOOK ...]
"""
import csv, glob, re, sys

LAT = re.compile(r"[A-Za-zāâēīîōūûšžčǰɣəʔεζ]")

def offset(book):
    for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8")):
        if r["file"] == book:
            return int(r["printed_page_offset"] or 0)
    return 0

def fix_lat(s):
    return s.replace("cˆ", "č").replace("jˆ", "ǰ").replace("sˆ", "š").replace("zˆ", "ž").strip()

def split_cell(cell):
    """'خمام xomâm' -> ('خمام', 'xomâm'): split at the first Latin letter."""
    m = LAT.search(cell)
    return (cell, "") if not m else (cell[:m.start()].strip(), cell[m.start():].strip())

def pages(book):
    for f in sorted(glob.glob("raw/dialects/full-read/%s/opus/p*.txt" % book)):
        yield int(re.search(r"p(\d+)\.txt$", f).group(1)), open(f, encoding="utf8").read()

def kazeruni(book):
    for p, t in pages(book):
        lines = [l.strip() for l in t.splitlines() if l.strip() and not l.startswith("---")]
        for i, l in enumerate(lines):
            m = re.match(r"^([^/؀-ۿ]+?)\s*/\s*([؀-ۿ].*)$", l)
            if m and LAT.search(m.group(1)) and i + 1 < len(lines):
                yield p, dict(latin_printed=m.group(1).strip(), persian_form=m.group(2).strip(), gloss=lines[i + 1])

def gavkoshk(book):
    for p, t in pages(book):
        for l in t.splitlines():
            if l.startswith("#"):
                continue
            c = l.split("\t")
            for g, lat in ((c[0], c[1]) if len(c) > 1 else ("", ""), (c[2], c[3]) if len(c) > 3 else ("", "")):
                if g.strip() and LAT.search(lat) and len(lat.strip()) > 1:
                    yield p, dict(latin_printed=lat.strip(), persian_form="", gloss=g.strip())

def liravi(book):
    for p, t in pages(book):
        for l in t.splitlines():
            c = l.split("\t")
            if l.startswith("#") or "معادل" in l:
                continue
            if len(c) == 4:
                for form, gloss in ((c[0], c[1]), (c[2], c[3])):
                    fa, lat = split_cell(form)
                    if lat and gloss.strip():
                        for on in ("1", "2"):
                            yield p, dict(latin_printed=lat, persian_form=fa, gloss=gloss.strip(), form_on_line=on)
            elif len(c) == 3 and c[1].strip():
                for form, on in ((c[0], "1"), (c[2], "2")):
                    fa, lat = split_cell(form)
                    if lat:
                        yield p, dict(latin_printed=lat, persian_form=fa, gloss=c[1].strip(), form_on_line=on)

KASHAN = [('mahallat', 32, 41), ('naraq', 42, 49), ('bijgan', 50, 51), ('nashalj', 53, 56), ('qalhar', 58, 63), ('delijan', 66, 72), ('varan', 74, 75), ('zar', 76, 76), ('meymeh', 78, 81)]   # (variety, first pdf page, last pdf page): one titled list per village in the book

def tsv4(book):
    """READING-RULES.md format: latin, persian_script, meaning, printed_page."""
    for p, t in pages(book):
        if book == "khur" and 111 <= p <= 116:      # conjugated verb forms, not words
            continue
        for l in t.splitlines():
            c = (l.split("\t") + ["", "", "", ""])[:4]
            if l.startswith("#") or not c[2].strip() or not (c[0].strip() or c[1].strip()):
                continue
            g = re.sub(r"^مت\s*[:：]\s*", "", c[2].strip())                  # 'مت:' = synonym of
            m = re.match(r"^\[([^\]]+)\][.،:]?\s*(.*)$", g)        # '[standard Persian]. gloss'
            if m:
                g = m.group(2).strip() or m.group(1).strip()
            var = next((v for v, a, b in KASHAN if a <= p <= b), "") if book == "kashan-mahallat" else ""
            if book == "taleshi-khoshabar":        # comparison table: 5th cell = astara / masal / khoshabar
                var = (l.split("\t") + [""] * 5)[4].strip() or "khoshabar"
            yield p, dict(form_on_line=var, latin_printed=c[0].strip(), persian_form=c[1].strip(), gloss=g,
                          printed_page=c[3].strip())

READERS = {"kazeruni": kazeruni, "qaen": tsv4, "khur": tsv4, "isfahan": tsv4, "kashan-mahallat": tsv4, "gughar": tsv4, "rabor": tsv4, "baft": tsv4, "sari": tsv4, "mazandarani-wordlist": tsv4, "qasran": tsv4, "kurdish-mahabad": tsv4, "raji": tsv4, "sabzevar": tsv4, "khansari": tsv4, "kelardasht": tsv4, "taleshi-khoshabar": tsv4, "esfarayen": tsv4, "kavir": tsv4, "hazaragi": tsv4, "birjand": tsv4, "gavkoshk": gavkoshk, "liravi-deylam": liravi}
REREAD = ("gurkani", "davani", "zarqan", "bakhtiari-chaharlang", "borujerdi", "boyerahmad", "kalhori", "jiroft-kahnuj", "aligudarz")
READERS.update({b: tsv4 for b in REREAD})   # first read by OCR; read again from the images in Dec 2026 (BOOK-NOTES-2026-12.md)

FIRST_VARIANT = set(REREAD) | {"hazaragi", "birjand", "khansari", "kelardasht", "taleshi-khoshabar", "esfarayen", "kavir", "sari", "mazandarani-wordlist", "qasran", "kurdish-mahabad", "raji", "sabzevar"}

def main(books):
    for b in books:
        off, rows = offset(b), []
        for p, r in READERS[b](b):
            r.update(latin=fix_lat(r["latin_printed"]), pdf_page=p,
                     printed_page=r.get("printed_page") or (p - off if off else ""))
            r["form"] = re.sub(r"\s*\(.*?\)", "", r["latin"] or r["persian_form"]).strip()   # variants in () dropped           # the form shown: Latin if printed, else the script
            if b in FIRST_VARIANT:                 # 'a/b', 'a, b', 'a→b': show the first form (all stay in latin)
                r["form"] = re.split(r"\s*(?:/|,|→|،)\s*", r["form"])[0].strip().lstrip("*").rstrip(":;").strip()
            if b == "khansari" and r["gloss"].startswith("کنایه") and len(r["form"].split()) >= 4:
                continue                           # a proverb (the rules skip them; one reader kept some)
            if b in ("khansari", "davani"):        # underlined digraphs (k̲h̲) written plain by some readers: drop the underline
                r["form"], r["latin"] = re.sub("[\u0332\u035f]", "", r["form"]), re.sub("[\u0332\u035f]", "", r["latin"])
            if b == "kelardasht":                  # 'ba - xen - ess - an' -> 'ba-xen-ess-an'; the book prints the glottal stop as '?'
                r["form"] = re.sub(r"\s*-\s*", "-", r["form"]).replace("?", "ʔ")
            if (b in REREAD or b == "birjand") and re.search(r"\[?\s*(نک|نگ)\b", r["form"]):   # a cross-reference row, no dialect word
                continue
            if (b in REREAD or b == "birjand") and re.match(r"^\s*(مت|مع)\s*[:：]|^\s*(←|→|\(?تصویر\)?|نک\b|نگ\b)", r["gloss"] + " "):
                continue                           # only a pointer to another dialect word ('مت:' / 'مع:' / ←)
            if b in REREAD and LAT.search(r["gloss"]) and len(r["gloss"].split()) <= 3:
                continue                           # 'بادُحْ bâdoh': a pointer to a variant, no meaning
            if b in REREAD:                        # a printed question mark or full stop after the word ('ha:ri?' = هری؟)
                r["form"] = re.sub(r"[?.]+$", "", r["form"]).strip() if not r["form"].endswith("[?]") else r["form"]
            if b == "bakhtiari-chaharlang":        # the book's (ز)/(م) labels after a headword, kept by one reader
                r["persian_form"] = re.sub(r"\s*\((ز|م)\)", "", r["persian_form"]).strip()
            if b == "birjand":                     # the book's key has no capitals, and c / j for چ / ج (no č, ǰ)
                r["form"] = r["form"].lower().replace("č", "c").replace("ǰ", "j")
            if b == "kalhori" and r["form"][:1].isupper():   # some sections print every headword with a capital
                r["form"] = r["form"][0].lower() + r["form"][1:]
            if b == "zarqan":                      # the g with a mark above (for ق): readers wrote ǧ or ğ
                r["form"], r["latin"] = r["form"].replace("ğ", "ǧ"), r["latin"].replace("ğ", "ǧ")
            if b == "davani":                      # one reader wrote the book's ð as Greek δ
                r["form"], r["latin"] = r["form"].replace("δ", "ð"), r["latin"].replace("δ", "ð")
            if b == "jiroft-kahnuj":                # the book prints the Latin between slashes
                r["form"] = r["form"].strip("/ ")
            if b in ("sabzevar", "esfarayen"):     # these books print the glottal stop as a plain "?"
                r["form"] = r["form"].replace("?", "ʔ")
            if b == "raji" and "." in r["latin"]:   # '..-x' repeats the headword: show the script form
                r["form"] = r["persian_form"]
            if b in FIRST_VARIANT and re.match(r"^\s*(←|نک\b|نگ\b|نگاه کنید)", r["gloss"]):   # only a pointer to another entry
                continue
            if b == "qasran":                      # two readers wrote the book's open a as Greek α and as IPA ɑ
                r["form"], r["latin"] = r["form"].replace("α", "ɑ"), r["latin"].replace("α", "ɑ")
            if b == "hazaragi" and not str(r.get("printed_page") or "").strip():
                r["printed_page"] = str(int(r["pdf_page"]) - 14)   # the handwritten number is missing on some pages; pdf - 14 throughout
            if b == "kurdish-mahabad":             # the book prints plain j for ج (caron only on š č ž); one reader wrote ǰ
                r["form"], r["latin"] = r["form"].replace("ǰ", "j"), r["latin"].replace("ǰ", "j")
            rows.append(r)
        cols = ["form", "latin", "latin_printed", "persian_form", "gloss", "form_on_line", "pdf_page", "printed_page"]
        with open("raw/dialects/words-%s-opus.csv" % b, "w", newline="", encoding="utf8") as f:
            w = csv.DictWriter(f, fieldnames=cols, restval=""); w.writeheader(); w.writerows(rows)
        print("%s: %d rows" % (b, len(rows)))

if __name__ == "__main__":
    main(sys.argv[1:])
