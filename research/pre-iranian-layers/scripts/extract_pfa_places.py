#!/usr/bin/env python3
"""Extract the place names of Hallock 1969 (OIP 92), chapter V "Glossary of Achaemenid Elamite".

Input : raw/oip92.pdf (see raw-manifest.tsv; checked by scripts/fetch_sources.sh)
Output: data/pfa-place-names.csv   one row per place-name entry
        data/pfa-place-names.steps.tsv   counts for each step, for the data card

Deterministic. The glossary is read twice, independently, column by column:
  1. Tesseract OCR (Czech model, which knows š, plus English) on page images rendered at 400 dpi;
  2. the scan's own text layer, read with pdftotext (poppler).
The same regular expressions parse both readings. Each engine has known confusions: the text layer
turns š into s, g, B, P, S, l, §, $ or ~; Tesseract turns z into 2 and i into 1 and sometimes damages
a first letter. Names and writings are therefore merged character by character: the text layer is the
base, and an š read by Tesseract replaces a confusable letter of the text layer at the same place.
A row is flagged for a check against the printed page whenever the readings differ in a way these
known confusions do not explain, a place is found in one reading only, or the text counts differ.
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

CACHES = {"textlayer": "raw/oip92-glossary-columns.tsv",      # page<TAB>line, regenerated when missing
          "tesseract": "raw/oip92-glossary-tesseract.tsv"}
DPI = 400

def tesseract_column(job):
    import os, tempfile
    p, x, w = job
    k = DPI / 72.0
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-f", str(p), "-l", str(p), "-r", str(DPI), "-gray",
                        "-x", str(round(x * k)), "-y", "0", "-W", str(round(w * k)), "-H", str(round(HEIGHT * k)),
                        "-png", "-singlefile", PDF, os.path.join(d, "c")], check=True)
        return subprocess.run(["tesseract", os.path.join(d, "c.png"), "-", "-l", "ces+eng", "--psm", "4"],
                              capture_output=True, text=True, check=True).stdout

def lines(reading="tesseract"):
    """(printed page, line) for every text line of the glossary, left column then right column."""
    import os
    from concurrent.futures import ThreadPoolExecutor
    cache = CACHES[reading]
    if not os.path.exists(cache):
        jobs = [(p, x, w) for p in range(FIRST, LAST + 1) for x, w in ((0, SPLIT), (SPLIT, WIDTH - SPLIT))]
        if reading == "tesseract":
            with ThreadPoolExecutor(8) as ex:
                texts = list(ex.map(tesseract_column, jobs))
        else:
            texts = [column_text(*j) for j in jobs]
        with open(cache, "w", encoding="utf8") as f:
            for (p, _, _), txt in zip(jobs, texts):
                for ln in txt.splitlines():
                    f.write("%d\t%s\n" % (p - OFFSET, ln.strip()))
    with open(cache, encoding="utf8") as f:
        for row in f:
            page, ln = row.rstrip("\n").split("\t", 1)
            if not NOISE.match(ln):
                yield int(page), ln

def tool_versions():
    v = subprocess.run(["tesseract", "--version"], capture_output=True, text=True).stdout.splitlines()[0]
    out = subprocess.run(["tesseract", "--list-langs"], capture_output=True, text=True).stdout
    tessdata = re.search(r'"(.+?)"', out).group(1)
    import hashlib
    h = {l: hashlib.sha256(open("%s/%s.traineddata" % (tessdata.rstrip("/"), l), "rb").read()).hexdigest()[:16]
         for l in ("ces", "eng")}
    pv = subprocess.run(["pdftotext", "-v"], capture_output=True, text=True).stderr.splitlines()[0]
    return v, h, pv

L = r"[A-Za-z§$~ŠšḪḫ\[\]!?'’-]"
# An entry starts with a headword (optionally numbered "(1)" or "I.") followed by " (".
# A headword may carry Hallock's "(?)" (uncertain reading) before the parenthesis of writings.
START = re.compile(r"^(?:\(\d\)\s*|[IV]+\.\s*)?([A-Za-z§$~ŠšḪḫ\[\]!'’.,-]+(?:,\s*%s+)*)\s?(\(\?\)\s?)?\((?!\d|\?\))" % L)
XREF = re.compile(r"^(%s+(?:,\s*%s+)*)\s*\(GN\)\s*see\s+([^.;]+)" % (L, L))

def entries(reading):
    cur = None
    for page, ln in lines(reading):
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
TOK = re.compile(r"(%s)|(?<![-A-Za-z])(\d+(?:-\d+)?(?::\d+)?)" % PREFIX)   # no \b: the OCR often glues "PF" to the form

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

def parse(reading):
    """Parse one reading of the glossary into place-name rows and cross-references."""
    del BAD_REFS[:]
    rows, xrefs, n_entries = [], [], 0
    for e in entries(reading):
        n_entries += 1
        t = e["text"]
        x = XREF.match(t)
        if x:
            for h in x.group(1).split(","):
                xrefs.append((norm_head(h), norm_head(x.group(2))))
            continue
        m = START.match(t)
        i = m.end() - 1                     # the parenthesis that opens the writings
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
        qualifier = "uncertain" if re.match(r"\s*\(\?\)", rest) or m.group(2) else ""
        head = norm_head(head_raw)
        # A final "il" whose first writing ends in a mangled iš (i~, i§, il) is iš (e.g. Tirazzil = Tirazziš).
        if re.search(r"il$", head) and forms and re.search(r"-i[l~§$š]$", forms[0]):
            head = head[:-1] + "š"
        rows.append({
            "head_raw": head_raw, "head": head, "forms": " | ".join(dict.fromkeys(forms)),
            "refs": refs(t[i:]), "page": e["page"], "qualifier": qualifier, "ident": ident, "basis": basis,
        })
    return rows, xrefs, n_entries, list(BAD_REFS)

# Known confusions, as (Tesseract letter, text-layer letter) -> letter kept.
#  - Tesseract prints š only where the page has a háček; the text layer turns š into s, g, B, l, M, h, i, A ...
#  - the text layer's §, $ and ~ are š;  Tesseract's 2, 1, l, |, t stand for z and i; [ | 1 T J for I;
#  - Hallock's half brackets (damaged signs) come out as r and l in the text layer and ' in Tesseract.
FIXED = {("2", "z"): "z", ("1", "i"): "i", ("l", "i"): "i", ("|", "i"): "i", ("t", "i"): "i",
         ("[", "I"): "I", ("|", "I"): "I", ("1", "I"): "I", ("T", "I"): "I", ("J", "I"): "I",
         ("'", "r"): "'", ("'", "l"): "'", ("Š", "S"): "Š", ("e", "z"): "z"}

def pick(a, b):
    """The letter kept for Tesseract letter a against text-layer letter b, or None if unexplained."""
    if a == "š":
        return "š"
    if b in "§$~" and a in "sšSgB§$~":
        return "š"
    return FIXED.get((a, b))

def merge(t, x):
    """Merge Tesseract reading t into text-layer reading x. Returns (merged, unexplained differences)."""
    import difflib
    out, bad = [], []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, t, x, autojunk=False).get_opcodes():
        if op == "equal":
            out.append(x[j1:j2]); continue
        if op == "replace" and i2 - i1 == j2 - j1:
            for a, b in zip(t[i1:i2], x[j1:j2]):
                k = pick(a, b)
                out.append(k if k else b)
                if not k:
                    bad.append("%s/%s" % (a, b))
            continue
        out.append(x[j1:j2]); bad.append("%s/%s" % (t[i1:i2] or "-", x[j1:j2] or "-"))
    return "".join(out), bad

def align(xs, ts):
    """Order-preserving pairing of two lists of entries from one page (dynamic programming on name similarity)."""
    import difflib
    sim = [[difflib.SequenceMatcher(None, skeleton(x["head_raw"]), skeleton(t["head_raw"])).ratio()
            for t in ts] for x in xs]
    n, m = len(xs), len(ts)
    best = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            take = sim[i][j] + best[i + 1][j + 1] if sim[i][j] >= 0.6 else -1
            best[i][j] = max(take, best[i + 1][j], best[i][j + 1])
    pairs, i, j = {}, 0, 0
    while i < n and j < m:
        if sim[i][j] >= 0.6 and best[i][j] == sim[i][j] + best[i + 1][j + 1]:
            pairs[i] = j; i += 1; j += 1
        elif best[i][j] == best[i + 1][j]:
            i += 1
        else:
            j += 1
    return pairs

def skeleton(h):
    """A name with the letters the OCR confuses made equal: used only to pair the two readings."""
    h = h.lower().replace("ḫ", "h")
    h = re.sub(r"[šsgbp§$~l58]", "#", h)
    return re.sub(r"[^a-z#]", "", h.replace("2", "z").replace("1", "i"))

NAME_DOUBT = re.compile(r"names differ|odd characters|found in one reading only|name corrected by rule")

def status(why):
    """Readings agree; or only the writings or text counts differ; or the name itself is in doubt."""
    if not why:
        return "readings agree"
    return "name to check" if NAME_DOUBT.search(why) else "details to check"

def main():
    import difflib
    log = collections.OrderedDict()
    tv, th, pv = tool_versions()
    log["reading 1"] = "scan text layer, %s" % pv
    log["reading 2"] = "%s, models ces %s and eng %s (sha256 prefix), %d dpi" % (tv, th["ces"], th["eng"], DPI)
    xrows, xrefs, n_x, bad = parse("textlayer")
    trows, _, n_t, _ = parse("tesseract")
    log["glossary entries read (text layer / Tesseract)"] = "%d / %d" % (n_x, n_t)

    # Pair the places of the two readings page by page, keeping their order on the page.
    xp, tp = collections.defaultdict(list), collections.defaultdict(list)
    for x in xrows:
        xp[x["page"]].append(x)
    for t in trows:
        tp[t["page"]].append(t)
    pairs, only_t = [], []
    for page in sorted(set(xp) | set(tp)):
        xs, ts = xp[page], tp[page]
        al = align(xs, ts)
        pairs += [(x, ts[al[i]] if i in al else None) for i, x in enumerate(xs)]
        used = set(al.values())
        only_t += [t for j, t in enumerate(ts) if j not in used]
    pairs += [(t, None) for t in only_t]       # places only Tesseract found: kept, and flagged

    rows, reasons = [], collections.Counter()
    for x, t in pairs:
        why = []
        r = dict(x)
        if t is None:
            why.append("found in one reading only")
            r["head"] = norm_head(x["head_raw"])
            r["second"] = x["head_raw"] if any(x is o for o in only_t) else ""
            if r["head"] != x["head_raw"]:
                why.append("name corrected by rule")
        else:
            name, b1 = merge(t["head_raw"].strip(" ,."), x["head_raw"].strip(" ,."))
            r["head"] = norm_head(name)
            if r["head"] != name:
                why.append("name corrected by rule")
            r["second"] = t["head_raw"]
            if b1:
                why.append("names differ (%s)" % ", ".join(b1))
            fx, ft = x["forms"].split(" | "), t["forms"].split(" | ")
            if len(fx) == len(ft):
                merged = [merge(a, b) for a, b in zip(ft, fx)]
                r["forms"] = " | ".join(m[0] for m in merged)
                b2 = [d for m in merged for d in m[1]]
                if b2:
                    why.append("writings differ (%s)" % ", ".join(b2[:4]))
            else:
                why.append("number of writings differs")
            if len(t["refs"]) != len(x["refs"]):
                why.append("text count differs (%d / %d)" % (len(x["refs"]), len(t["refs"])))
        # The final il of a mangled iš (Tirazzil = Tirazziš), as before.
        if re.search(r"il$", r["head"]) and re.search(r"-i[l~§$š]$", r["forms"].split(" | ")[0]):
            r["head"] = r["head"][:-1] + "š"
        if re.search(r"[^A-Za-zšŠḫḪ'’-]", r["head"]) or re.search(r"(?<=[a-zš])[A-ZŠ](?![a-zš]*-)", r["head"]):
            why.append("odd characters")
        r["why"] = "; ".join(why)
        for y in why:
            reasons[re.sub(r" \(.*", "", y)] += 1
        rows.append(r)
    n_entries = n_x
    log["place-name entries"] = len(rows)
    log["  found by both readings"] = sum(1 for x, t in pairs if t is not None)
    log["  found by the text layer only"] = sum(1 for x, t in pairs if t is None) - len(only_t)
    log["  found by Tesseract only"] = len(only_t)
    for b in ("GN tag", "Hallock identification", "place sign h."):
        log["  basis: " + b] = sum(1 for r in rows if r["basis"] == b)
    log["references dropped as unreadable (PF number above 2200)"] = len(bad)
    log["cross-references to place names"] = len(xrefs)

    by_head = collections.defaultdict(list)
    for r in rows:
        by_head[skeleton(r["head"])].append(r)
    unmatched = 0
    for var, target in xrefs:
        hits = by_head.get(skeleton(target.strip(" .")))
        if hits:
            hits[0].setdefault("variants", []).append(var)
        else:
            unmatched += 1
    log["  matched to an entry"] = len(xrefs) - unmatched
    log["  without a matching entry"] = unmatched

    flagged = 0
    with open("data/pfa-place-names.csv", "w", newline="", encoding="utf8") as f:
        w = csv.writer(f)
        w.writerow(["id", "name", "name_tesseract", "variants", "writings", "n_texts", "texts",
                    "hallock_page", "basis", "hallock_identification", "certainty", "ocr_check", "check_reason"])
        for k, r in enumerate(sorted(rows, key=lambda r: (r["page"], r["head"].lower())), 1):
            flagged += bool(r["why"])
            w.writerow(["PFA-GN-%03d" % k, r["head"], r["second"], "; ".join(r.get("variants", [])),
                        r["forms"], len(r["refs"]), "; ".join(r["refs"]), r["page"], r["basis"], r["ident"],
                        r["qualifier"] or "as given", status(r["why"]), r["why"]])
    log["rows written"] = len(rows)
    log["rows on which the readings agree, or differ only by known confusions"] = len(rows) - flagged
    log["rows to check against the printed page"] = flagged
    with open("data/pfa-place-names.csv", encoding="utf8") as f:
        st = collections.Counter(row["ocr_check"] for row in csv.DictReader(f))
    for k in ("name to check", "details to check"):
        log["  " + k] = st[k]
    for y, n in reasons.most_common():
        log["  reason: " + y] = n
    with open("data/pfa-place-names.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-60s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
