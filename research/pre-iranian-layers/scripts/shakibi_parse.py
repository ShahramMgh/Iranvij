"""Shakibi vol. 1: entries from the column text (raw/etymology/shakibi/text, made by shakibi_text.py).
Brief form only, as for Nourai: for each headword, its forms with their language and the sources cited.
The author's comments ([...] and (JGS)), his Persian lines and his notes are left out.
Writes raw/etymology/shakibi/entries.json (git-ignored); build_etymology.py attaches them to the Nourai words.
Key to the book's spelling: w = š (ش), ź = ž (ژ), c = č (چ), x = x (خ), á = â."""
import glob, json, os, re, unicodedata

TXT, OUT = "raw/etymology/shakibi/text", "raw/etymology/shakibi/entries.json"
FIRST = 30   # the first page of entries

LANG = {"pahl": "Pahlavi", "pahl.": "Pahlavi", "pahlavi": "Pahlavi", "avest": "Avestan", "avesta": "Avestan", "avestan": "Avestan",
        "old persian": "Old Persian", "old pers": "Old Persian", "pb": "Old Persian", "sansk": "Sanskrit", "sanskrit": "Sanskrit",
        "parth": "Parthian", "parthian": "Parthian", "sogd": "Sogdian", "sogdian": "Sogdian", "khotanese": "Khotanese",
        "pers": "Persian", "persian": "Persian", "arab": "Arabic", "arabic": "Arabic", "greek": "Greek", "gr": "Greek", "lat": "Latin", "latin": "Latin",
        "ie": "Indo-European", "i.e.": "Indo-European", "indo-european": "Indo-European", "akkad": "Akkadian", "akkadian": "Akkadian",
        "aram": "Aramaic", "aramaic": "Aramaic", "armenian": "Armenian", "arm": "Armenian", "eng": "English", "english": "English",
        "germ": "German", "german": "German", "fr": "French", "french": "French", "turk": "Turkish", "turkish": "Turkish",
        "mongol": "Mongolian", "hindi": "Hindi", "pali": "Pali", "prakrit": "Prakrit", "ossetic": "Ossetic", "pashto": "Pashto",
        "baluchi": "Baluchi", "balochi": "Baluchi", "kurdish": "Kurdish", "kurd": "Kurdish"}
# Iranian dialects named in the forms (BQM's dialect forms): kept as "dialects"
DIAL = r"(Maz|Mazandarani|Tabari|Gilaki|Taleshi|Semnani|Sangesari|Sorxeyi|Lasgerdi|Shahmirzadi|Yarani|Yazdi|Kermani|Kashani|Nayini|Behdini|Gonuyi|Hourami|Sivandi|Natanzi|Qohrudi|Khunsari|Xunsari|Gazi|Sedehi|Zefrei|Afgani|Afghani|Tajiki|Tajik|Lori|Luri|Bakhtiari|Laki|Larestani|Lari|Shirazi|Esfahani|Biyabanaki|Khuri|Xuri|Delvari|Dashtestani|Tati|Herzani|Keringani|Kalasuri|Vafsi|Ashtiyani|Amorei|Abyanei|Abyanehi|Meymei|Jowshaqani|Kurdish|Baluchi|Balochi|Ossetic|Pashto|Vanetsi|Wakhi|Shughni|Yaghnobi|Yaghnobi)"
SRC = re.compile(r"^(BF|BQM|MK|GIP|PD|MM|AK|FM|FA|SF|NKZZF|WP|APTE ?\d?|Apte ?\d?|Horn|Bartholomae|Pokorny|Kent)\b")
HEAD = re.compile(r"^\[?\*?([A-ZÁÉÍÓÚČŠŹ][A-Za-záéíóúâêîôûčšźǵ’'´́\-]{0,28}(?:\s?\d)?)\s*:(.*)$")

def nfc(s): return unicodedata.normalize("NFC", s)

def key(t):
    """One spelling for both books: Nourai (â î û š ž č) and Shakibi (á i u w ź c)."""
    t = nfc(t).lower()
    for a, b in (("š", "sh"), ("ž", "zh"), ("ź", "zh"), ("č", "ch"), ("ğ", "q"), ("ǵ", "q"), ("γ", "q")):
        t = t.replace(a, b)
    t = unicodedata.normalize("NFD", t)
    t = re.sub(r"[\u0300-\u036f\u2019'\u00b4`\u02bc\-\s.()]", "", t)
    t = re.sub(r"eh$", "e", t)            # Nourai: -eh, Shakibi: -e
    t = t.replace("gh", "q").replace("iy", "i").replace("ey", "ei").replace("ow", "ou")
    return t

def shakibi_key(t):
    t = nfc(t).lower()
    t = re.sub(r"\d+$", "", t)
    t = t.replace("w", "š").replace("c", "č")
    return key(t)

def strip_comments(s):
    """Drop [...] (the author's comments, which may nest) and "(JGS)"."""
    out, d = [], 0
    for ch in s:
        if ch == "[": d += 1; continue
        if ch == "]": d = max(0, d - 1); continue
        if not d: out.append(ch)
    return re.sub(r"\(JGS\)", "", "".join(out))

def words_of(buf, maxlen):
    """The forms written just before a language tag: on the same line, after any "‹", split at ";" and ","."""
    lines = [l for l in buf.split("\n") if l.strip()]
    seg = lines[-1] if lines else ""
    seg = seg.split("‹")[-1]
    seg = re.sub(r"^.*:", "", seg)
    out = []
    for w in re.split(r"[;,]", seg):
        w = w.strip(" ,:=<>~+()").split("=")[0].strip(" ()")
        if 0 < len(w) <= maxlen and not re.search(r"[\u0600-\u06ff]", w) and re.search(r"[a-záéíóúâêîôû]", w) and not re.search(r"\b(and|from|also|see|the)\b", w):
            out.append(w)
    return list(dict.fromkeys(out))

EN = set(w.strip().lower() for w in open("/usr/share/dict/words")) if os.path.exists("/usr/share/dict/words") else set()

def good_gloss(g):
    g = re.sub(r"\s+", " ", g).strip()
    ws = [w for w in re.findall(r"[A-Za-z]+", g) if len(w) >= 3]
    if EN and ws and sum(1 for w in ws if w.lower() in EN or w.lower().rstrip("s") in EN or w.lower().rstrip("ing") in EN) * 2 < len(ws): return ""
    if not g or re.search(r"[\u0600-\u06ff]", g): return ""
    if " " not in g and ";" not in g and (g.lower().endswith("i") or g.lower() in ("also", "etc", "pl", "sing", "adj", "n", "v", "vt", "vi")): return ""
    return g

def parse_body(body):
    forms, srcs = [], []
    body = strip_comments(body)
    body = re.sub(r"§[^\n]*", "", body)          # cross-references are kept separately
    # walk: text then (...) groups; a group naming a language closes the forms before it
    pos, buf, last = 0, "", None
    for m in re.finditer(r"\(([^()]{1,120})\)", body):
        buf += body[pos:m.start()]; pos = m.end()
        g = m.group(1).strip()
        gl = g.lower().rstrip(".")
        langs = [LANG.get(x.strip().lower().rstrip(".")) for x in re.split(r"[;,]", g)]
        if SRC.match(g):
            for c in re.findall(r"\b(BF|BQM|MK|GIP|PD|MM|AK|FM|FA|SF|NKZZF|WP)\b", g): srcs.append(c)
            continue
        if all(langs) and langs:
            words = words_of(buf, 40)
            if words:
                last = {"lang": langs[0], "t": ", ".join(dict.fromkeys(words)), "g": ""}
                forms.append(last)
            buf = ""
            continue
        if re.fullmatch(DIAL + r"(\s*[;,]\s*" + DIAL + r")*\.?", g):
            words = words_of(buf, 30)
            if words:
                last = {"lang": "Dialects", "t": ", ".join(dict.fromkeys(words)), "g": "", "d": re.sub(r"\s+", " ", g.replace(";", ", ")).strip()}
                forms.append(last)
            buf = ""
            continue
        # a meaning in English right after a form
        if last is not None and not last["g"] and not buf.strip() and re.search(r"[a-z]", g) and not re.search(r"[؀-ۿ]", g) and len(g) < 80:
            last["g"] = good_gloss(g)
        buf = ""
    merged = []
    for f in forms:   # one line per language (dialect forms stay one per group of dialects)
        p = merged[-1] if merged else None
        prev = next((m for m in merged if m["lang"] == f["lang"] and f["lang"] != "Dialects"), None)
        if prev:
            ts = prev["t"].split(", ")
            for t in f["t"].split(", "):
                if t not in ts: ts.append(t)
            prev["t"] = ", ".join(ts[:8])
            if not prev["g"]: prev["g"] = f["g"]
        else:
            merged.append(dict(f))
    return merged, list(dict.fromkeys(srcs))

def main():
    files = sorted(glob.glob(os.path.join(TXT, "p*.txt")))
    entries, cur = [], None
    for f in files:
        n = int(os.path.basename(f)[1:5])
        if n < FIRST: continue
        for line in open(f).read().split("\n"):
            s = line.strip()
            if not s or re.fullmatch(r"[0-9IVXL]+", s) or re.search(r"[؀-ۿऀ-ॿ]", s) and not re.search(r"[a-z]{3}", s):
                continue
            m = HEAD.match(s)
            if m and not re.match(r"^(Cf|CF|Note|Horn|Fig)\b", m.group(1)):
                cur = {"head": m.group(1).strip(), "page": n, "first": m.group(2).strip(), "body": ""}
                entries.append(cur)
            elif cur is not None:
                cur["body"] += s + "\n"
    out = []
    for e in entries:
        first = e["first"]
        gm = re.match(r"\s*\(([^()]{1,120})\)", first)
        gloss = gm.group(1) if gm and not SRC.match(gm.group(1)) else ""
        see = re.findall(r"§\s*([^;§\n]+)", first + "\n" + e["body"])
        forms, srcs = parse_body((first[gm.end():] if gm else first) + "\n" + e["body"])
        head = re.sub(r"\s*\d+$", "", e["head"]).strip("[]*")
        out.append({"head": head, "n": re.findall(r"\d+$", e["head"]), "key": shakibi_key(head), "page": e["page"],
                    "gloss": strip_comments(gloss).strip(), "see": [x.strip(" .") for x in see][:6], "forms": forms[:24], "src": srcs})
    json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=0)
    withf = sum(1 for x in out if x["forms"])
    print(len(out), "entries;", withf, "with forms;", sum(len(x["forms"]) for x in out), "forms")

if __name__ == "__main__":
    main()
