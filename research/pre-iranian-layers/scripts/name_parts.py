#!/usr/bin/env python3
"""Split the modern place names into their parts and sort each part by the origin the open
dictionaries give it.

Input : data/modern-place-names-sw.csv   (GeoNames, south-western provinces)
        data/census-villages-sw.csv      (official village list)
        raw/wiktextract-iran.jsonl.gz    (Wiktionary entries of the needed languages, from
                                          filter_wiktextract.py; licence CC BY-SA 4.0)
        raw/lilak-lexicon, raw/lilak-dic_users   (Lilak Persian lexicon, M. Sedaghat Joo,
                                          https://github.com/b00f/lilak, Apache 2.0)
        raw/kaikki-proto-iranian.jsonl, raw/kaikki-proto-indo-iranian.jsonl, raw/kaikki-old-persian.jsonl
                                         (Wiktionary entries of the old words, from kaikki.org, CC BY-SA 4.0:
                                          their descendant lists give the later forms in Luri, Laki, Kurdish ...)
        data/gorani-laki-words.csv      (Gorani, Laki and Southern Kurdish words cited in Karim & Gholami
                                          (eds.) 2024, from extract_gorani_words.py)
        raw/geonames-IR.zip, raw/iran-cities-v3-*.csv   (every place name of Iran, used only to
                                          remove place names from the Lilak lexicon)
Output: data/name-parts.csv        one row per distinct part, with its counts and its origin
        data/name-parts.steps.tsv  counts for each step

A name is split at spaces, zero-width non-joiners, hyphens and parentheses; a part written
together with آباد ("-abad") is split from it. Parts are compared through a spelling key (آ as ا,
Arabic letter variants as Persian, short-vowel marks removed; Kurdish letters as their Persian
equivalents).

Origin, in this order, from the first dictionary that has the part:
  1. Persian entry: "Arabic" or "Turkic" when Wiktionary says the word was borrowed from them,
     "European" for borrowings from European languages, otherwise "Persian";
  2. Luri, Laki, Bakhtiari, Kurdish or another modern Iranian language, as a headword or as a later
     form listed under an old Iranian word: "other Iranian";
  3. Arabic entry: "Arabic"; Azerbaijani or Qashqai in Arabic script: "Turkic";
  4. Lilak, the open Persian lexicon, after removing every word that is the name of a town, river,
     mountain, lake or administrative unit of Iran (Lilak lists such names as ordinary nouns): an Arabic look-alike that Lilak also
     has is an Arabic word used in Persian ("Arabic"); any other Lilak word is "Persian";
  5. none: "not in the open dictionaries".
A part that Wiktionary lists as a given name is marked as a personal name as well.

Chance check: every part of three letters or more is also tested with its letters shuffled. The share
of shuffled strings that the same rules "explain" shows how often each kind of explanation arises by
chance. A match in the large Arabic dictionary alone is nearly as frequent for shuffled strings as
for real parts, so such parts, and unexplained ones, stay candidates ("Arabic look-alike only").
Parts of three letters or fewer are marked too short to judge.
This is a first sorting by dictionary lookup only: no meaning is checked, and a part may be found
in a dictionary by coincidence of spelling.

Usage (from research/pre-iranian-layers): python3 scripts/name_parts.py
"""
import csv, gzip, json, re, sys, collections

IRANIAN = {"lrc": "Northern Luri", "luz": "Southern Luri", "bqi": "Bakhtiari", "lki": "Laki", "sdh": "Southern Kurdish",
           "ckb": "Central Kurdish", "kmr": "Northern Kurdish", "ku": "Kurdish", "hac": "Gurani", "zza": "Zazaki",
           "glk": "Gilaki", "mzn": "Mazanderani", "tly": "Talysh", "bal": "Balochi", "lrl": "Larestani",
           "bsg": "Bashkardi", "kzr": "Kumzari", "tg": "Tajik", "prs": "Dari", "ps": "Pashto",
           "luz": "Southern Luri", "xme-ker": "Kermanic", "xme-azr": "Old Azari", "hrz": "Harzani", "kgn": "Karingani",
           "sgr": "Sangisari", "gbz": "Zoroastrian Dari", "oru": "Ormuri", "ydg": "Yidgha", "fa-ira": "Iranian Persian"}
# Later forms are taken only from Persian and the Iranian languages of western and south-western Iran:
# a look-alike in a distant language (Pashto, Ormuri ...) is too often a coincidence.
NEAR = {"fa", "fa-cls", "fa-ira", "lrc", "luz", "bqi", "lki", "sdh", "ckb", "kmr", "hac", "lrl", "bsg", "kzr"}
OLD_ROOTS = {"raw/kaikki-proto-iranian.jsonl": "Proto-Iranian", "raw/kaikki-proto-indo-iranian.jsonl": "Proto-Indo-Iranian",
             "raw/kaikki-old-persian.jsonl": "Old Persian"}
TURKIC_SRC = {"tr", "ota", "az", "azb", "qxq", "trk-oat", "trk", "chg", "trk-pro", "xbo", "tt", "uz", "tk", "mn", "xal"}
ARABIC_SRC = {"ar", "acm", "afb", "acw", "arz", "apc", "sem-ara", "ar-cla"}
EUROPEAN_SRC = {"en", "fr", "ru", "de", "it", "pt", "es", "nl", "grc", "el", "la", "ML."}

def key(s):
    s = re.sub("[ً-ٰٟـ]", "", s)          # vowel marks, tatweel
    for a, b in (("ي", "ی"), ("ى", "ی"), ("ك", "ک"), ("آ", "ا"), ("أ", "ا"), ("إ", "ا"), ("ٱ", "ا"),
                 ("ة", "ه"), ("ۀ", "ه"), ("ؤ", "و"), ("ئ", "ی"), ("ە", "ه"), ("ێ", "ی"), ("ۆ", "و"),
                 ("ڵ", "ل"), ("ڕ", "ر"), ("ڤ", "و"), ("ھ", "ه")):
        s = s.replace(a, b)
    return re.sub(r"[\s‌‍]", "", s)

def split(name):
    parts = []
    for t in re.split(r"[\s‌\-()/،,.]+", name):
        t = re.sub(r"[0-9۰-۹]", "", t)
        if not t:
            continue
        m = re.match(r"^(.{2,})(آباد|اباد)$", t)
        if m:
            parts += [m.group(1), "آباد"]
        else:
            parts.append(t)
    return parts

def load_dictionaries(path="raw/wiktextract-iran.jsonl.gz"):
    d = collections.defaultdict(list)
    with gzip.open(path, "rt", encoding="utf8") as f:
        for line in f:
            e = json.loads(line)
            words = [e["word"]] + [x for x in e.get("forms", []) if x]
            for w in words:
                if w and re.search("[؀-ۿ]", w):
                    d[key(w)].append(e)
    # Later forms of old Iranian words, from the descendant lists of the Proto-Iranian, Proto-Indo-Iranian
    # and Old Persian entries: each Arabic-script form in a modern Iranian language becomes an entry.
    def walk(ds, root):
        for x in ds or []:
            w, lc = x.get("word") or "", x.get("lang_code")
            if lc in NEAR:
                for v in re.split(r"[،,/]", w):
                    v = v.strip().strip("ـ-")
                    if v and re.search("[؀-ۿ]", v):
                        d[key(v)].append({"word": v, "lang_code": lc if lc != "fa-ira" else "fa",
                                          "etym_langs": ["ira-pro"], "categories": [], "old_root": root})
            walk(x.get("descendants"), root)
    # Gorani, Laki and Southern Kurdish words cited in Karim & Gholami (eds.) 2024, written in Persian
    # letters by extract_gorani_words.py: an approximate spelling, so only words of three letters or more.
    with open("data/gorani-laki-words.csv", encoding="utf8") as f:
        for r in csv.DictReader(f):
            k = key(r["persian_script"])
            if len(k) >= 3 and "ʕ" not in r["word"] and not r["word"].startswith("al-"):   # Arabic loans left out
                d[k].append({"word": r["word"], "lang_code": "hac", "etym_langs": [], "categories": [],
                             "cited": "%s '%s', Karim & Gholami 2024 p. %s" % (r["word"], r["meaning"], r["page"])})
    for fn, label in OLD_ROOTS.items():
        with open(fn, encoding="utf8") as f:
            for line in f:
                e = json.loads(line)
                walk(e.get("descendants"), "%s *%s" % (label, e["word"]) if label.startswith("Proto") else "%s %s" % (label, e["word"]))
    return d

def fa_origin(e):
    """Origin of one Persian entry: Arabic, Turkic, European, older loan, or Persian."""
    src = set(e.get("etym_langs", []))
    cats = " ".join(c or "" for c in e.get("categories", []))
    if src & ARABIC_SRC or "terms borrowed from Arabic" in cats:
        return "Arabic"
    if src & TURKIC_SRC or re.search(r"terms borrowed from (Ottoman Turkish|Turkish|Azerbaijani|Old Turkic|Chagatai|Turkic|Mongolian)", cats):
        return "Turkic"
    if src & EUROPEAN_SRC or re.search(r"terms borrowed from (English|French|Russian|German|Italian|Ancient Greek|Greek|Latin)", cats):
        return "European"
    if src & {"arc", "syc", "akk", "sux", "elx", "myz", "jpa", "tmr"} or re.search(r"terms (borrowed|derived) from (Aramaic|Syriac|Akkadian|Sumerian|Elamite)", cats):
        return "Persian (older loan)"
    return "Persian"

LILAK = set()      # spelling keys of Lilak words that are not place names of Iran

def load_lilak():
    import io, zipfile
    words = set()
    for fn in ("raw/lilak-lexicon", "raw/lilak-dic_users"):
        for ln in open(fn, encoding="utf8"):
            if ln.startswith("#") or not ln.strip():
                continue
            words.add(key(ln.split(",")[0].strip()))
    # Place names that a general lexicon may list: towns, rivers, mountains, lakes and administrative
    # units. Village names are not removed: many are personal names or ordinary words.
    BIG = {"PPLC", "PPLA", "PPLA2", "PPLA3", "STM", "MT", "MTS", "LK", "LKS", "ISL", "PLN", "RGN", "ADM1", "ADM2"}
    places = set()
    with zipfile.ZipFile("raw/geonames-IR.zip") as z:
        for ln in io.TextIOWrapper(z.open("IR.txt"), encoding="utf8"):
            f = ln.split("\t")
            if f[7] not in BIG and not (f[14].isdigit() and int(f[14]) >= 5000):
                continue
            for n in [f[1]] + f[3].split(","):
                if re.search("[\u0600-\u06FF]", n) and not re.search("[A-Za-z]", n):
                    places.add(key(n))
    for t in ("shahr", "dehestan", "bakhsh", "shahrestan", "ostan"):
        with open("raw/iran-cities-v3-%s.csv" % t, encoding="utf8") as f:
            for r in csv.DictReader(f):
                for n in re.split(r"[()]", r["name"]):
                    if n.strip():
                        places.add(key(n))
    return words - places, len(words), len(words & places)

def origin(entries):
    """(origin, evidence) for a part from its dictionary entries, and whether it is a given name.
    Wiktionary's cognates are ignored; a part counts as Persian when any Persian entry of that spelling
    is a native word (homographs: the inherited reading wins, so the residue is never inflated)."""
    given = any("given names" in (c or "") for e in entries for c in e.get("categories", []))
    fa = [e for e in entries if e["lang_code"] in ("fa", "fa-cls")]
    if fa:
        kinds = {fa_origin(e) for e in fa}
        for k in ("Persian", "Persian (older loan)", "Turkic", "Arabic", "European"):
            if k in kinds:
                roots = sorted({e["old_root"] for e in fa if e.get("old_root")}) if k == "Persian" else []
                return k, "Persian Wiktionary" + ("" if k == "Persian" else ": " + k.lower()) + (
                    "; later form of " + "; ".join(roots[:2]) if roots else ""), given
    ir = [e for e in entries if e["lang_code"] in IRANIAN]
    if ir:
        roots = sorted({e["old_root"] for e in ir if e.get("old_root")})
        cited = [e["cited"] for e in ir if e.get("cited")]
        wk = [e for e in ir if not e.get("cited")]
        src = ("Wiktionary: " + ", ".join(sorted({IRANIAN[e["lang_code"]] for e in wk}))) if wk else "Gorani/Laki: " + cited[0]
        return "other Iranian", src + ("; later form of " + "; ".join(roots[:2]) if roots else ""), given
    if any(e["lang_code"] in ARABIC_SRC for e in entries):
        return "Arabic", "Arabic Wiktionary entry", given
    if any(e["lang_code"] in ("azb", "qxq") for e in entries):
        return "Turkic", "Wiktionary: Azerbaijani or Qashqai in Arabic script", given
    return None, "", given

# Endings tried, longest first, when a part is not in a dictionary: a part that is a known word plus
# one of them is "derived"; a part made of two known words is a "compound".
SUFFIXES = ["ستان", "داری", "گاه", "زار", "های", "ها", "ان", "ون", "ی", "ه", "ک", "و", "ین", "یه", "ه‌ای", "ای", "گه", "لو"]

ELEMENTS = set()   # spelling keys of place-name elements: separate words in >= 20 names, themselves in a dictionary

def lookup(k, dic):
    """(origin, evidence) for the word itself, with Lilak used to confirm or replace a weak match."""
    o, ev, _ = origin(dic.get(k, []))
    if o and not ev.startswith("Arabic Wiktionary"):
        return o, ev
    if k in LILAK:
        if o:
            return "Arabic", "Arabic word used in Persian (Arabic Wiktionary entry and Lilak)"
        return "Persian", "Lilak Persian lexicon"
    return o, ev

def explain(k, dic, depth=0):
    """(origin, evidence) for a spelling key: the word itself; a stem of >= 3 letters plus an ending;
    or two halves, one a place-name element and the other an element or a dictionary word of >= 3 letters.
    An Arabic look-alike alone is the weakest answer: a Persian-based explanation is preferred to it."""
    o, ev = lookup(k, dic)
    if o and not ev.startswith("Arabic Wiktionary"):
        return o, ev
    weak = (o, ev) if o else (None, "")
    if depth:
        return weak
    for suf in SUFFIXES:
        sk = key(suf)
        if k.endswith(sk) and len(k) - len(sk) >= 3:
            o2, ev2 = explain(k[:-len(sk)], dic, 1)
            if o2 and not ev2.startswith("Arabic Wiktionary"):
                return o2, "derived: %s + -%s (%s)" % (k[:-len(sk)], suf, ev2)
    for i in range(2, len(k) - 1):
        x, y = k[:i], k[i:]
        if not (x in ELEMENTS or y in ELEMENTS):
            continue
        if not ((x in ELEMENTS or len(x) >= 3) and (y in ELEMENTS or len(y) >= 3)):
            continue
        a, b = explain(x, dic, 1), explain(y, dic, 1)
        if a[0] and b[0] and not (a[1].startswith("Arabic Wiktionary") or b[1].startswith("Arabic Wiktionary")):
            return a[0] if a[0] == b[0] else "%s + %s" % (a[0], b[0]), "compound: %s + %s" % (x, y)
    return weak

def route(k, dic):
    """How a part is explained: the kind of evidence, used to weigh it against chance."""
    o, ev = explain(k, dic)
    if not o:
        return "none"
    if ev.startswith("derived"):
        return "word + ending"
    if ev.startswith("compound"):
        return "two known pieces"
    if ev.startswith("Arabic Wiktionary"):
        return "Arabic look-alike only"
    if ev.startswith("Lilak") or ev.startswith("Arabic word used in Persian"):
        return "Persian lexicon (Lilak)"
    if ev.startswith("Gorani/Laki:"):
        return "Gorani or Laki word (Karim & Gholami 2024)"
    if "later form of" in ev and not ev.startswith(("derived", "compound", "Persian Wiktionary")):
        return "later form of an old Iranian word"
    if ev.startswith("Wiktionary:"):
        return "other-language entry"
    return "Persian dictionary entry"

ROUTES = ["Persian dictionary entry", "Persian lexicon (Lilak)", "later form of an old Iranian word", "Gorani or Laki word (Karim & Gholami 2024)", "other-language entry", "word + ending", "two known pieces",
          "Arabic look-alike only", "none"]
# Parts explained only in these ways stay among the candidates: chance explains them almost as often.
WEAK = {"Arabic look-alike only", "none"}

def chance_by_route(keys, dic, seed=1):
    """Share of real parts and of letter-shuffled parts (>= 3 letters) explained by each route."""
    import random
    rnd = random.Random(seed)
    real, fake = collections.Counter(), collections.Counter()
    for k in keys:
        if len(k) < 3:
            continue
        real[route(k, dic)] += 1
        letters = list(k)
        rnd.shuffle(letters)
        if "".join(letters) != k:
            fake[route("".join(letters), dic)] += 1
    return real, fake

def main():
    log = collections.OrderedDict()
    rec = []
    with open("data/modern-place-names-sw.csv", encoding="utf8") as f:
        for r in csv.DictReader(f):
            if r["name_fa"]:
                rec.append((r["name_fa"], r["type"], r["province"]))
    n_geo = len(rec)
    with open("data/census-villages-sw.csv", encoding="utf8") as f:
        for r in csv.DictReader(f):
            rec.append((r["name"], "village (census)", r["province"]))
    log["names: GeoNames (Persian script)"] = n_geo
    log["names: official village list"] = len(rec) - n_geo
    stats = collections.defaultdict(lambda: {"n": 0, "types": collections.Counter(), "prov": collections.Counter(),
                                             "forms": collections.Counter(), "ex": []})
    for name, typ, prov in rec:
        for p in split(name):
            s = stats[key(p)]
            s["n"] += 1; s["types"][typ] += 1; s["prov"][prov] += 1; s["forms"][p] += 1
            if len(s["ex"]) < 3 and name not in s["ex"]:
                s["ex"].append(name)
    log["part occurrences"] = sum(s["n"] for s in stats.values())
    log["distinct parts"] = len(stats)
    dic = load_dictionaries()
    log["dictionary spellings loaded"] = len(dic)
    lil, n_lil, n_place = load_lilak()
    LILAK.update(lil)
    log["Lilak words / removed as place names of Iran / kept"] = "%d / %d / %d" % (n_lil, n_place, len(LILAK))
    for k, st in stats.items():
        if st["n"] >= 20 and lookup(k, dic)[0]:
            ELEMENTS.add(k)
    log["place-name elements (separate word in >= 20 names, in a dictionary)"] = len(ELEMENTS)
    rows = []
    for k, s in stats.items():
        given = origin(dic.get(k, []))[2]
        o, ev = explain(k, dic)
        o = o or "not in the open dictionaries"
        rt = route(k, dic)
        rows.append({"part": s["forms"].most_common(1)[0][0], "n": s["n"],
                     "origin": o, "evidence": ev, "strength": rt,
                     "candidate": "yes" if rt in WEAK and len(k) >= 4 else ("too short to judge" if rt in WEAK else "no"), "given_name": "yes" if given else "",
                     "share_terrain_water": "%.2f" % ((s["types"]["mountain, hill, valley"] + s["types"]["water"]) / s["n"]),
                     "provinces": len(s["prov"]), "main_province": s["prov"].most_common(1)[0][0],
                     "examples": " | ".join(s["ex"])})
    rows.sort(key=lambda r: -r["n"])
    for o in ("Persian", "Persian (older loan)", "other Iranian", "Arabic", "Turkic", "European", "not in the open dictionaries"):
        sel = [r for r in rows if r["origin"] == o]
        log["origin: %s (parts / occurrences)" % o] = "%d / %d" % (len(sel), sum(r["n"] for r in sel))
    real, fake = chance_by_route(list(stats), dic)
    tr, tf = sum(real.values()), sum(fake.values())
    log["chance check: parts of >= 3 letters, real / letters shuffled"] = "%d / %d" % (tr, tf)
    for r in ROUTES:
        log["  %s (real / shuffled)" % r] = "%.1f%% / %.1f%%" % (100.0 * real[r] / tr, 100.0 * fake[r] / tf)
    log["candidates (weak or no explanation, >= 4 letters): parts / occurrences"] = "%d / %d" % (
        sum(1 for r in rows if r["candidate"] == "yes"), sum(r["n"] for r in rows if r["candidate"] == "yes"))
    log["parts also listed as given names"] = sum(1 for r in rows if r["given_name"])
    with open("data/name-parts.csv", "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    with open("data/name-parts.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-58s %s" % (k, v))

if __name__ == "__main__":
    sys.exit(main())
