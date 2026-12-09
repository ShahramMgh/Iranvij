#!/usr/bin/env python3
"""Extract the place names of Hallock 1969 (OIP 92), chapter V "Glossary of Achaemenid Elamite".

Input : raw/oip92.pdf (see raw-manifest.tsv; checked by scripts/fetch_sources.sh)
Output: data/pfa-place-names.csv   one row per place-name entry
        data/pfa-place-names.steps.tsv   counts for each step, for the data card

Deterministic: pdftotext (poppler) per page and per column, then regular expressions.
No language model extracts or rewrites the source text. To write the parser, its author
(Claude, an AI assistant) read the glossary introduction and a few sample pages; that reading is
logged here, and nothing it read was copied into the data by hand.

A place is an entry tagged "GN" (geographical name), or an entry written with the place
determinative h. that Hallock identifies instead of tagging (e.g. Tirazziš "Shiraz",
Parsa "Persepolis"). His identification is kept in its own column, because a location
that rests on resemblance to a modern name must be kept out of the decisive tests.

Published columns: identifiers, Hallock's transcribed headword, his cuneiform writings,
text references, the page and his short identification. Hallock's prose notes are not
copied (the book is CC BY-NC-ND); the page number leads to them in the original.

Usage (from research/pre-iranian-layers): python3 scripts/extract_pfa_places.py
"""
import csv, re, subprocess, sys, collections

PDF = "raw/oip92.pdf"
FIRST, LAST = 674, 786          # PDF pages of the glossary (printed pages 664-776)
OFFSET = 10                     # printed page = PDF page - OFFSET
SPLIT, WIDTH, HEIGHT = 330, 648, 846   # the two columns are cut at x = 330 pt

def column_text(pdf_page, x, w):
    return subprocess.run(["pdftotext", "-f", str(pdf_page), "-l", str(pdf_page),
                           "-x", str(x), "-y", "0", "-W", str(w), "-H", str(HEIGHT), PDF, "-"],
                          capture_output=True, text=True, check=True).stdout

NOISE = re.compile(r"^(oi\.uchicag\S*|\S*go\.edu|\d{3}|GLOSSARY.*|PERSEPOLIS.*|.*TION TABLETS|CA ?TION TABLETS|\s*)$")

CACHE = "raw/oip92-glossary-columns.tsv"   # page<TAB>line, regenerated when missing

def lines():
    """(printed page, line) for every text line of the glossary, left column then right column."""
    import os
    if not os.path.exists(CACHE):
        with open(CACHE, "w", encoding="utf8") as f:
            for p in range(FIRST, LAST + 1):
                for x, w in ((0, SPLIT), (SPLIT, WIDTH - SPLIT)):
                    for ln in column_text(p, x, w).splitlines():
                        f.write("%d\t%s\n" % (p - OFFSET, ln.strip()))
    with open(CACHE, encoding="utf8") as f:
        for row in f:
            page, ln = row.rstrip("\n").split("\t", 1)
            if not NOISE.match(ln):
                yield int(page), ln

L = r"[A-Za-z§$~ŠšḪḫ\[\]!?'’-]"
# An entry starts with a headword (optionally numbered "(1)" or "I.") followed by " (".
START = re.compile(r"^(?:\(\d\)\s*|[IV]+\.\s*)?([A-Za-z§$~ŠšḪḫ\[\]!?'’.,-]+(?:,\s*%s+)*)\s?\((?!\d)" % L)
XREF = re.compile(r"^(%s+(?:,\s*%s+)*)\s*\(GN\)\s*see\s+([^.;]+)" % (L, L))

def entries():
    cur = None
    for page, ln in lines():
        if START.match(ln):
            if cur:
                yield cur
            cur = {"page": page, "text": ln}
        elif cur:
            cur["text"] += " " + ln
    if cur:
        yield cur

def balanced(s, i):
    """Index just after the parenthesis group that opens at s[i]."""
    depth = 0
    for j in range(i, len(s)):
        if s[j] == "(":
            depth += 1
        elif s[j] == ")":
            depth -= 1
            if depth == 0:
                return j + 1
    return len(s)

def norm_head(h):
    """Undo the commonest OCR confusions for š in Hallock's transcriptions."""
    h = h.strip(" ,.")
    h = h.replace("§", "š").replace("$", "š").replace("~", "š")
    # A word-final g, B, P or S after a vowel is the OCR's reading of š (Elamite names end in -iš, -uš, -aš;
    # Hallock's transcription has no final g). Every changed name is flagged for checking.
    h = re.sub(r"(?<=[aeiu])[gBPS](?=$|[^A-Za-z])", "š", h)
    h = re.sub(r"(?<=[a-z])S(?=[aeiu])", "š", h)
    return h

PREFIX = r"PF|PT|Fort\.|DB|DSf|DSz|DNa|XPh|XPa|DPh|A\?P|Teh\.|Susa|pp?\."
TOK = re.compile(r"(%s)|(\d+(?:-\d+)?(?::\d+)?)" % PREFIX)   # no \b: the OCR often glues "PF" to the form

def refs(s):
    """Text references in reading order. A prefix (PF, PT, Fort., DB ...) applies to the numbers after it,
    as in "PF 59-61, 128, 159 f.". Ranges are expanded ("882-89" = 882 to 889). Page numbers (p., pp.) are skipped."""
    out, prefix = [], None
    for m in TOK.finditer(s):
        if m.group(1):
            prefix = None if m.group(1).startswith("p") else m.group(1).rstrip(".")
            continue
        if not prefix:
            continue
        num = m.group(2).split(":")[0]
        if prefix == "PT" and re.match(r"19\d\d-\d+$", num):
            out.append("PT " + num); continue
        if "-" in num:
            x, y = num.split("-")
            if prefix in ("PF", "Fort", "PT") and x and y:
                if len(y) < len(x):
                    y = x[:len(x) - len(y)] + y
                xi, yi = int(x), int(y)
                if 0 < yi - xi <= 60:
                    out.extend("%s %d" % (prefix, k) for k in range(xi, yi + 1)); continue
            num = x
        out.append("%s %s" % (prefix, num))
    seen, res = set(), []
    for r in out:
        pre, num = r.split(" ", 1)
        if pre == "PF" and num.isdigit() and int(num) > 2200:   # Hallock's PF numbers stop near 2087:
            BAD_REFS.append(r); continue                         # longer ones are joined by the OCR
        if r not in seen:
            seen.add(r); res.append(r)
    return res

BAD_REFS = []

NOTPLACE = re.compile(r"(PN|OD|mng\.|fem\.|fer\.|DN|MN|a kind|qualifies|evid\. a|pl\.|var\.|see )", re.I)

def main():
    log = collections.OrderedDict()
    rows, xrefs, n_entries = [], [], 0
    for e in entries():
        n_entries += 1
        t = e["text"]
        x = XREF.match(t)
        if x:
            for h in x.group(1).split(","):
                xrefs.append((norm_head(h), norm_head(x.group(2))))
            continue
        m = START.match(t)
        i = t.index("(", m.end(1))
        j = balanced(t, i)
        after = t[j:].lstrip()
        tagged = bool(re.match(r"GN\b", after))
        head_raw = m.group(1)
        writings = t[i + 1:j - 1]
        # Untagged entries count as places only if the headword is a proper name (capital, then lower case;
        # not a logogram such as UDU.NITA), the first writing carries the place determinative h., and
        # Hallock's note is not a personal, divine or gentilic label (PN, DN, GD ...).
        proper = bool(re.match(r"^\[?[A-ZŠḪ][A-Za-zšḫ§$~'’\[\]-]*[a-zšḫ§$~]{2}", head_raw)) and not head_raw.isupper()
        first_h = bool(re.match(r"\s*\[?r?h\.", writings)) or (
            writings.startswith("vars.") and bool(re.search(r"\bh\.[A-Z]", t[:400])))   # Parsa (vars. below)
        if not tagged and not (proper and first_h and not NOTPLACE.match(after) and not re.match(r"GD\b", after)):
            continue
        ident = ""
        if not tagged:   # Hallock gives an identification instead of "GN", e.g. "Shiraz", "Persepolis"
            ident = re.split(r"[.;]| = ", after, maxsplit=1)[0].strip(" ,")[:80]
            if re.match(r"^(Other occs|pps|evid|[Pp]$|\(|T GN|\(\d)", ident):
                ident = ""     # no identification: only the place sign marks it as a place
        basis = "GN tag" if tagged else ("Hallock identification" if ident else "place sign h.")
        forms = [re.sub(r"(PF|PT|Fort\.?)$", "", f) for f in
                 re.findall(r"\bh\.\[?[A-Za-z§$~Ššḫ\[\]!?()'’-]+", t[:600])]
        rest = after[2:] if tagged else after
        qualifier = "uncertain" if re.match(r"\s*\(\?\)", rest) or "(?)" in head_raw else ""
        head = norm_head(head_raw)
        # A final "il" whose first writing ends in a mangled iš (i~, i§, il) is iš (e.g. Tirazzil = Tirazziš).
        if re.search(r"il$", head) and forms and re.search(r"-i[l~§$š]$", forms[0]):
            head = head[:-1] + "š"
        rows.append({
            "head_raw": head_raw, "head": head, "forms": " | ".join(dict.fromkeys(forms)),
            "refs": refs(t[i:]), "page": e["page"], "qualifier": qualifier, "ident": ident, "basis": basis,
        })
    log["glossary entries read"] = n_entries
    log["place-name entries"] = len(rows)
    for b in ("GN tag", "Hallock identification", "place sign h."):
        log["  basis: " + b] = sum(1 for r in rows if r["basis"] == b)
    log["references dropped as unreadable (PF number above 2200)"] = len(BAD_REFS)
    log["cross-references to place names"] = len(xrefs)

    by_head = collections.defaultdict(list)
    for r in rows:
        by_head[r["head"].lower()].append(r)
    unmatched = 0
    for var, target in xrefs:
        hits = by_head.get(target.lower().strip(" ."))
        if hits:
            hits[0].setdefault("variants", []).append(var)
        else:
            unmatched += 1
    log["  matched to an entry"] = len(xrefs) - unmatched
    log["  without a matching entry (OCR of the target differs)"] = unmatched

    flagged = 0
    with open("data/pfa-place-names.csv", "w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(["id", "name", "name_ocr", "variants", "writings", "n_texts", "texts",
                    "hallock_page", "basis", "hallock_identification", "certainty", "ocr_check"])
        for k, r in enumerate(sorted(rows, key=lambda r: (r["page"], r["head"].lower())), 1):
            h = r["head"]
            odd = (bool(re.search(r"[^A-Za-zšḫ'’-]", h)) or h != r["head_raw"]
                   or h.endswith("s")                       # a final s may also be an unread š
                   or "g" in h                              # g inside a name is often an unread š
                   or bool(re.search(r"(?<=.)[A-Z]", h)))   # capitals inside a name are OCR damage
            flagged += odd
            w.writerow(["PFA-GN-%03d" % k, h, r["head_raw"], "; ".join(r.get("variants", [])),
                        r["forms"], len(r["refs"]), "; ".join(r["refs"]), r["page"], r["basis"], r["ident"],
                        r["qualifier"] or "as given", "check" if odd else ""])
    log["rows written"] = len(rows)
    log["rows whose name needs an OCR check"] = flagged
    with open("data/pfa-place-names.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-55s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
