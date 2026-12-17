#!/usr/bin/env python3
"""
histoviz — the directory of open data for Iranian languages (sources.html#open-data), from research/sources/catalogue.json
(the open and open-non-commercial items of our search, Dec 2026). Each item gets normalised language tags.
Output: data/opendata.json. Run: python3 tools/opendata.py
"""
import json, os, re, collections
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
items = json.load(open(os.path.join(ROOT, "research", "sources", "catalogue.json"), encoding="utf-8"))["items"]
# tag → (English, Persian), and the codes / words that lead to it
TAGS = {
    "persian": ("Persian", "فارسی", ["fa", "pes", "fas", "per", "persian", "farsi", "prs", "dari", "haz", "hazaragi", "fa-cls"]),
    "tajik": ("Tajik", "تاجیکی", ["tg", "tgk", "tajik"]),
    "kurdish": ("Kurdish", "کردی", ["ku", "kur", "kurdish", "ckb", "sorani", "kmr", "kurmanji", "sdh", "southern kurdish", "lki", "laki"]),
    "zazaki": ("Zazaki", "زازاکی", ["diq", "kiu", "zza", "zazaki", "dimli"]),
    "gorani": ("Gorani, Hawrami", "گورانی، هورامی", ["hac", "hawrami", "gorani", "awroman"]),
    "pashto": ("Pashto", "پشتو", ["ps", "pbt", "pus", "pbu", "pst", "pashto"]),
    "balochi": ("Balochi", "بلوچی", ["bal", "bcc", "bgp", "bgn", "balochi", "baluchi"]),
    "caspian": ("Gilaki, Mazandarani", "گیلکی، مازندرانی", ["glk", "gilaki", "mzn", "mazandarani", "mazanderani"]),
    "talysh": ("Talysh, Tati", "تالشی، تاتی", ["tly", "talysh", "taleshi", "tks", "ttt", "tati"]),
    "luri": ("Luri, Bakhtiari", "لری، بختیاری", ["lrc", "luri", "bqi", "bakhtiari", "lrl", "lari", "luq"]),
    "ossetic": ("Ossetic", "آسی", ["os", "oss", "ossetic", "ossetian"]),
    "pamir": ("Pamir languages, Wakhi", "زبان‌های پامیری، وخی", ["wbl", "wakhi", "sgh", "shughni", "isk", "ishkashimi", "mnj", "munji", "ydg", "yidgha", "srh", "sarikoli", "yah", "yazghulami", "bartangi", "rushani"]),
    "other-modern": ("Other living languages", "زبان‌های زندهٔ دیگر", ["jdt", "judeo-tat", "kumzari", "zum", "oru", "ormuri", "prc", "parachi", "yai", "yaghnobi", "gbz", "behdini", "semnani", "sgr", "vafsi", "khunsari", "natanzi", "sivandi", "bashkardi", "bsg"]),
    "ancient": ("Ancient and Middle Iranian", "زبان‌های کهن و میانه", ["ave", "ae", "avestan", "peo", "old persian", "pal", "middle persian", "pahlavi", "xpr", "parthian", "sog", "sogdian", "xbc", "bactrian", "kho", "khotanese", "saka", "xco", "khwarezmian", "khwarazmian", "xln", "alanic", "xsc", "scythian"]),
}
look = {}
for t, (_, _, keys) in TAGS.items():
    for k in keys: look[k] = t
def tags(langs):
    out = set()
    for l in langs or []:
        for part in re.split(r"[,;/()]| incl\.? | and ", l.lower()):
            p = part.strip(" ~.")
            if p in look: out.add(look[p]); continue
            for k, t in look.items():
                if len(k) > 3 and re.search(r"\b" + re.escape(k) + r"\b", p): out.add(t)
    return sorted(out)
PLAT = lambda x: (x.get("platform") or re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*", r"\1", x.get("url") or ""))).replace("huggingface-model", "huggingface")
rows, count = [], collections.Counter()
for x in items:
    if x.get("use") not in ("open", "open-nc"): continue
    tg = tags(x.get("languages"))
    for t in tg: count[t] += 1
    rows.append([x.get("name") or "", x.get("url") or "", PLAT(x), tg, (x.get("kind") or "")[:80], x.get("licence") or "", (x.get("size") or "")[:40],
                 (x.get("updated") or "")[:10], 1 if x.get("use") == "open-nc" else 0])
rows.sort(key=lambda r: (-len(r[3]) == 0, r[0].lower()))
json.dump({"generated": "2026-12-17", "tags": {t: [v[0], v[1], count[t]] for t, v in TAGS.items()}, "rows": rows},
          open(os.path.join(ROOT, "data", "opendata.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(rows), "items;", count.most_common(), "; untagged:", sum(1 for r in rows if not r[3]))
