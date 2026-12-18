#!/usr/bin/env python3
"""histoviz — the festivals of Iran (festivals.html, festival.html, the API).

Reads the researched records in research/festivals/*.json (each claim with its sources; see the README there),
adds the links to the rest of the site, and writes:
  js/festivals.js     window.FESTIVALS, English and Persian side by side (fields x and x_fa)
  data/festivals.json the same, for the API and other readers
Related content, found automatically:
  ev       atlas entries whose title or caption matches the festival's kw (js/data.js, Persian titles from js/fa/ev.js)
  beliefs  the beliefs pages it belongs to (WORDS_BELIEFS below, checked by hand)
  words    pages of the word-origins dictionary (Nourai) for the words in its name
    python3 tools/festivals.py
"""
import glob, json, os, re, subprocess

ROOT = os.path.join(os.path.dirname(__file__), "..")
P = lambda *a: os.path.join(ROOT, *a)

def js_obj(path, name):
    code = "const fs=require('fs');const w={};new Function('window',fs.readFileSync(%r,'utf8'))(w);process.stdout.write(JSON.stringify(w[%r]))" % (P(path), name)
    return json.loads(subprocess.check_output(["node", "-e", code]))

# beliefs and word-origin pages for each festival (by hand: which pages of the site speak of it)
BELIEFS = {"nowruz": ["zoroastrianism"], "panji": ["zoroastrianism"], "chaharshanbe-suri": [], "sizdah-bedar": [],
           "ardibeheshtgan": ["zoroastrianism"], "khordadgan": ["zoroastrianism"], "tirgan": ["zoroastrianism"], "amordadgan": ["zoroastrianism"],
           "shahrivargan": ["zoroastrianism"], "gahambar": ["zoroastrianism"], "mehregan": ["mithra", "zoroastrianism"], "abanegan": ["anahita", "zoroastrianism"],
           "azargan": ["zoroastrianism"], "yalda": ["mithra"], "deygan": ["zoroastrianism"], "bahmanagan": ["zoroastrianism"], "sadeh": ["zoroastrianism"],
           "sepandarmazgan": ["zoroastrianism"]}
WORDS = {"nowruz": ["نو", "روز", "سال", "بهار"], "panji": ["فروردین"], "chaharshanbe-suri": ["آتش"], "sizdah-bedar": ["فروردین"],
         "ardibeheshtgan": ["اردیبهشت"], "khordadgan": ["خرداد"], "tirgan": ["تیر"], "amordadgan": ["امرداد"], "shahrivargan": ["شهریور"],
         "gahambar": ["گاه۱", "سال"], "mehregan": ["جشن"], "abanegan": ["آب۱"], "azargan": ["آتش"], "yalda": ["دی۲"], "deygan": ["دی۲", "روز"],
         "bahmanagan": ["بهمن"], "sadeh": ["آتش", "بهمن"], "sepandarmazgan": ["اسفند"]}

# atlas matching: whole festival names only (the researched kw lists hold short words such as "Aban" or "Azar"
# that match inside other names: Artabanus, Khodabanda, Azarmidokht, Mossadegh)
KW = {"mehregan": r"\bMehr[ae]?gan\b|\bMihragan\b|\bMihrajan\b|\bMithrakana\b|مهرگان",
      "abanegan": r"\bAban[ae]?gan\b|\bAbanajan\b|آبانگان",
      "azargan": r"\bAzargan\b|\bAdargan\b|\bAdar.?jashn|آذرگان|آذرجشن",
      "deygan": r"\bDeygan\b|\bKhorram.?ruz\b|دیگان|خرم‌روز",
      "sadeh": r"\bSadeh\b|\bSada festival|جشن سده",
      "yalda": r"\bYalda\b|\bShab-e Chelleh\b|یلدا",
      "bahmanagan": r"\bBahman[ae]?gan\b|\bBahmanjana\b|بهمنگان",
      "sepandarmazgan": r"\bSepandarmazgan\b|\bEsfandgan\b|سپندارمذگان|اسفندگان",
      "ardibeheshtgan": r"\bArdibeheshtgan\b|اردیبهشتگان", "khordadgan": r"\bKhordadgan\b|خردادگان",
      "tirgan": r"\bTirgan\b|\bTiragan\b|تیرگان", "amordadgan": r"\bAmordadgan\b|امردادگان", "shahrivargan": r"\bShahrivargan\b|شهریورگان",
      "gahambar": r"\bGah[ae]nbars?\b|\bGahambars?\b|گاهنبار|گهنبار",
      "panji": r"\bFarvardigan\b|\bFravardigan\b|\bMuktad\b|فروردگان",
      "chaharshanbe-suri": r"\bCha?harshanbeh?\b|چهارشنبه‌سوری|چهارشنبه سوری",
      "sizdah-bedar": r"\bSizdah\b|سیزده‌بدر"}

EXTRA_EV = {"sadeh": ["e383"]}   # Mardavij's Sadeh of 934–935 CE (the Sadeh record, after Wikipedia)

recs = []
for f in sorted(g for g in glob.glob(P("research/festivals/*.json")) if not g.endswith("eras.json")):
    recs += json.load(open(f, encoding="utf8"))

EV, FEV = js_obj("js/data.js", "EV"), js_obj("js/fa/ev.js", "FA_EV")
B = {b["id"]: b for b in js_obj("js/beliefs.js", "BELIEFS")}
FB = js_obj("js/fa/beliefs.js", "FA_BELIEFS")
words = {w["id"] for w in json.load(open(P("research/pre-iranian-layers/data/etymology/words.json"), encoding="utf8"))["words"]}

for r in recs:
    rel = {}
    kw = KW.get(r["id"], r.get("kw"))
    if kw:
        rx = re.compile(kw, re.I)
        hits = [e for e in EV if rx.search(e["t"] + " " + e.get("x", ""))]
        hits += [e for e in EV if e["id"] in EXTRA_EV.get(r["id"], []) and e not in hits]
        rel["ev"] = [[e["id"], e["t"], (FEV.get(e["id"]) or {}).get("t", "")] for e in hits[:10]]
    rel["beliefs"] = [[b, B[b]["name"], (FB.get(b) or {}).get("name", "")] for b in BELIEFS.get(r["id"], []) if b in B]
    rel["words"] = [[w, w.rstrip("۱۲۳۴۵۶۷۸۹")] for w in WORDS.get(r["id"], []) if w in words]
    r["related"] = {k: v for k, v in rel.items() if v}
    r.pop("kw", None)

recs.sort(key=lambda r: (r["month"], r["day"] or 24))   # Chaharshanbe Suri moves: about the 4th week of Esfand
head = ("/* histoviz — the festivals of Iran. Written by tools/festivals.py from research/festivals/*.json; do not edit.\n"
        "   English and Persian side by side (x, x_fa); related: atlas entries, beliefs, word-origin pages. */\n")
ERAS = json.load(open(P("research/festivals/eras.json"), encoding="utf8"))   # the year counts used for Iran (off: added to the Solar Hijri year)
open(P("js/festivals.js"), "w", encoding="utf8").write(head + "window.FESTIVALS = " + json.dumps(recs, ensure_ascii=False) + ";\n" +
  "window.FESTIVAL_ERAS = " + json.dumps(ERAS, ensure_ascii=False) + ";\n")
json.dump(ERAS, open(P("data/eras.json"), "w", encoding="utf8"), ensure_ascii=False)
json.dump(recs, open(P("data/festivals.json"), "w", encoding="utf8"), ensure_ascii=False)
print(len(recs), "festivals;", sum(len(r["related"].get("ev", [])) for r in recs), "atlas links")
for r in recs: print(" ", r["month"], r["day"], r["id"], {k: len(v) for k, v in r["related"].items()})
