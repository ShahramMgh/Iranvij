#!/usr/bin/env python3
"""Read the ancestry of a word from its Wiktionary etymology: where it came from directly, and the
oldest language its ancestry reaches (its root).

Used by name_parts.py. Nothing here comes from memory: the languages are those the Wiktionary
etymology text names, in the order it names them.

The ancestry is read from the sentences that state descent or borrowing ("From ...", "Inherited
from ...", "Borrowed from ...", ", from ..."). Sentences that only compare ("Compare", "Cognate
with", "Akin to", "Doublet of", "See", "Note") are not ancestry; a cognate in an Indo-European
language is kept separately as weaker evidence of an Indo-European word. When the text starts with
Wiktionary's "Etymology tree", the prose after the tree is read; the tree itself only when there is
no prose. A word made of pieces ("From A + B", "By surface analysis, A + B", "compound of A and B")
returns its pieces, to be looked up one by one.

Families of the root:
  Indo-European (Iranian)   : Proto-Indo-European, Proto-Indo-Iranian, Proto-Iranian, Old and Middle
                              Persian, Avestan, Parthian and other Iranian languages;
  Indo-European (other)     : Sanskrit, Greek, Latin, Armenian, Germanic ... ;
  pre-Iranian (ancient Iran and Mesopotamia): Elamite, Akkadian, Sumerian, Hurrian, Urartian, Kassite;
  Semitic                   : Arabic, Aramaic, Syriac, Hebrew, Proto-Semitic ... ;
  Turkic / Mongolic, other.
"""
import re

FAMILY = {}
for fam, names in {
    "Indo-European (Iranian)": [
        "Proto-Indo-European", "Proto-Indo-Iranian", "Proto-Iranian", "Old Persian", "Middle Persian",
        "Classical Persian", "Early New Persian", "Persian", "Iranian Persian", "Dari", "Tajik", "Avestan",
        "Younger Avestan", "Old Avestan", "Parthian", "Sogdian", "Bactrian", "Khotanese", "Median", "Scythian",
        "Old Azari", "Kurdish", "Northern Kurdish", "Central Kurdish", "Southern Kurdish", "Luri",
        "Northern Luri", "Southern Luri", "Bakhtiari", "Laki", "Gurani", "Balochi", "Pashto", "Gilaki",
        "Mazanderani", "Talysh", "Zazaki", "Ossetian", "Khwarezmian", "Book Pahlavi", "Pahlavi", "Old Iranian",
        "Western Iranian", "Southwestern Iranian", "Northwestern Iranian", "Iranian"],
    "Indo-European (other)": [
        "Sanskrit", "Pali", "Prakrit", "Hindi", "Urdu", "Gujarati", "Ancient Greek", "Koine Greek", "Greek",
        "Byzantine Greek", "Latin", "Late Latin", "Medieval Latin", "Old Armenian", "Armenian", "Proto-Germanic",
        "Lithuanian", "Old Church Slavonic", "Proto-Slavic", "Proto-Italic", "Proto-Hellenic"],
    "European (modern)": ["English", "French", "Middle French", "Old French", "Russian", "German", "Italian",
                          "Portuguese", "Spanish", "Dutch", "Polish"],
    "pre-Iranian (ancient Iran and Mesopotamia)": [
        "Elamite", "Middle Elamite", "Achaemenid Elamite", "Proto-Elamite", "Akkadian", "Old Babylonian",
        "Neo-Assyrian", "Sumerian", "Hurrian", "Urartian", "Kassite", "Hattic"],
    "Semitic": [
        "Arabic", "Classical Arabic", "Gulf Arabic", "Iraqi Arabic", "Egyptian Arabic", "Aramaic",
        "Imperial Aramaic", "Classical Syriac", "Syriac", "Jewish Babylonian Aramaic", "Jewish Palestinian Aramaic",
        "Classical Mandaic", "Mandaic", "Biblical Aramaic", "Hebrew", "Biblical Hebrew", "Proto-Semitic",
        "Phoenician", "Ge'ez", "Assyrian Neo-Aramaic"],
    "Turkic / Mongolic": [
        "Proto-Turkic", "Old Turkic", "Ottoman Turkish", "Turkish", "Azerbaijani", "Chagatai", "Qashqai",
        "Turkmen", "Uzbek", "Mongolian", "Middle Mongol", "Proto-Mongolic", "Classical Mongolian", "Turkic"],
    "other": ["Egyptian", "Chinese", "Middle Chinese", "Georgian", "Old Georgian", "Tamil", "Malay", "Korean"],
}.items():
    for n in names:
        FAMILY[n] = fam

_NAMES = sorted(FAMILY, key=len, reverse=True)
_LANG_RE = re.compile(r"(?<![A-Za-z\-])(" + "|".join(re.escape(n) for n in _NAMES) + r")(?![A-Za-z\-])")
_NOT_ANCESTRY = re.compile(r"^\s*(Compare|Cognate|Akin|Doublet|See|Note|Related|Also|Possibly cognate|Ultimately cognate)", re.I)
_PROSE_START = re.compile(r"\b(Borrowed|Inherited|From|Learned borrowing|Unadapted borrowing|Semi-learned borrowing|"
                          r"Derived|By surface analysis|Compound|A compound|Calque|Partial calque|Orthographic borrowing)\b")
_PIECES = re.compile(r"[؀-ۿ‌]+")


_UNCERTAIN = re.compile(r"\b(uncertain|unknown|possibly|perhaps|probably|maybe|unclear|obscure)\b", re.I)


def _sentences(text):
    """Sentences, each cut before a cross-reference (", see X for more"), which is not ancestry."""
    out = []
    for s in re.split(r"(?<=[.;])\s+|\n", text):
        s = re.split(r",?\s+see\s", s)[0]
        if s.strip():
            out.append(s)
    return out


def read(text):
    """dict(chain=[languages, nearest first], cognate_families=set, pieces=[Arabic-script pieces], kind,
    uncertain=True when the text hedges the ancestry: "uncertain", "possibly", "perhaps" ...)."""
    text = text or ""
    if text.startswith("Etymology tree"):
        m = _PROSE_START.search(text, 14)
        tree = text[:m.start()] if m else text
        prose = text[m.start():] if m else ""
    else:
        tree, prose = "", text
    chain, cognates, pieces, kind = [], set(), [], ""
    uncertain = False
    for s in _sentences(prose):
        if _NOT_ANCESTRY.match(s):
            for n in _LANG_RE.findall(s):
                cognates.add(FAMILY[n])
            continue
        if re.search(r"\+|compound of|surface analysis", s, re.I):
            # "From A (a) + B (b)": the pieces are the Arabic-script words of the sentence
            ps = [p.strip("‌") for p in _PIECES.findall(s)]
            if len(ps) >= 2:
                pieces, kind = ps, "compound"
                break
        names = _LANG_RE.findall(s)
        if names and not chain and _UNCERTAIN.search(s):
            uncertain = True
        if names and not chain and re.search(r"\b(borrow|inherit|from|derived|calque)", s, re.I):
            chain = names
        elif names and chain and re.match(r"\s*(ultimately |further |, )?from\b", s, re.I):
            chain += names
    if not chain and not pieces and tree:
        # tree lines run from the oldest ancestor down to the word: reverse to nearest first
        names = [m.group(1) for ln in tree.split("\n")[1:] for m in [_LANG_RE.match(ln.strip())] if m]
        chain = list(reversed(names))[1:] if names and names[-1] in ("Persian",) else list(reversed(names))
    if chain and not kind:
        kind = "ancestry"
    return {"chain": chain, "cognate_families": cognates, "pieces": pieces, "kind": kind, "uncertain": uncertain}


def root(chain):
    """(oldest language named, its family) or ("", "")."""
    chain = [c for c in chain if c not in ("Persian", "Iranian Persian")] or chain
    if not chain:
        return "", ""
    return chain[-1], FAMILY[chain[-1]]


def immediate(chain):
    """Family of the language the word came from directly."""
    chain = [c for c in chain if c not in ("Persian", "Iranian Persian")]
    return FAMILY[chain[0]] if chain else ""
