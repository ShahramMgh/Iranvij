#!/usr/bin/env python3
"""Look for the local candidate names in the early Islamic geographers (3rd-7th century AH).

Input : data/candidates-judged.csv   (the 86 local candidates of Analysis 5)
        raw/openiti/*                 (texts of the OpenITI corpus, CC BY-NC-SA 4.0, one version of each
                                       work; see raw-manifest.tsv)
Output: data/early-attestations.csv         one row per name and work with matches
        data/early-attestations-summary.csv one row per name: works, earliest author, Yaqut's entry
        data/early-attestations.steps.tsv

Each name is written in Arabic spelling in the ways the Arabic writers used for Persian sounds
(گ as ج, ك or ق; چ as ص, ج or ش; پ as ف or ب; ژ as ز) and searched as a whole word in the normalised
texts (vowel marks removed, ي/ى, ك, ة/ه and the forms of alif made equal), alone or with the prefixes
و ب ل ف and the article, and as a nisba (-ي). The page is the edition's page marker before the match;
a few words around the match are kept to judge whether it is the place. A whole-word match of a short
name can be an ordinary Arabic word or another place: a match counts as an attestation only when the
400 characters around it name the south-west (Fars, Khuzestan, al-Ahwaz, Shiraz, Arrajan ...); the
context column is there to check it.
From Yaqut's Mu'jam al-buldan the start of the entry is kept when the name is a headword placed in the
south-west, with a flag
when it states that the name is Persian, arabicised or explains its meaning.

Usage (from research/pre-iranian-layers): python3 scripts/early_attestations.py
"""
import csv, re, itertools, collections

WORKS = [("0292Yacqubi.Buldan", "al-Ya'qubi, Kitab al-buldan", 292),
         ("0300IbnKhurdadhbih.MasalikWaMamalik", "Ibn Khurradadhbih, al-Masalik wa-l-mamalik", 300),
         ("0300IbnRusta.AclaqNafisa", "Ibn Rusta, al-A'laq al-nafisa", 300),
         ("0346Istakhri.MasalikWaMamalik", "al-Istakhri, Masalik al-mamalik", 346),
         ("0367IbnHawqal.SuratArd", "Ibn Hawqal, Surat al-ard", 367),
         ("0390Muqaddasi.AhsanTaqasim", "al-Muqaddasi, Ahsan al-taqasim", 390),
         ("0626YaqutHamawi.MucjamBuldan", "Yaqut, Mu'jam al-buldan", 626)]
SUB = {"گ": ["ج", "ك", "ق"], "چ": ["ص", "ج", "ش"], "پ": ["ف", "ب"], "ژ": ["ز"], "ک": ["ك"], "ی": ["ي"]}
# Words that place a passage in the south-west: provinces and main towns as the geographers name them.
_PLACES = ["فارس", "خوزستان", "الاهواز", "اهواز", "شيراز", "ارجان", "كازرون", "اصطخر", "سابور", "دارابجرد", "فسا",
           "جنابه", "سينيز", "توج", "تستر", "السوس", "جنديسابور", "عسكر مكرم", "رامهرمز", "ايذج", "اللور", "اللر",
           "سيراف", "نوبندجان", "شعب بوان", "جره", "كارزين", "ماهي بازان", "الدورق", "مهروبان"]
REGION = re.compile(r"(?<![\u0621-\u064a])(?:[وبلف]?(?:ال)?)(?:%s)(?![\u0621-\u064a])" % "|".join(re.escape(x) for x in _PLACES))
# Matches read and found not to be the place (part, work file): with the reason.
REJECTED = {("وزگا", "0390Muqaddasi.AhsanTaqasim"): "an Arabic word in a sentence about students, not a place"}
ORIGIN_WORDS = re.compile(r"معرب|بالفارسي|فارسي|عجمي|اعجمي|معناه|معنى|نبطي|بالعجمي")

def norm(t):
    t = re.sub("[ً-ٰٟـ]", "", t)
    for a, b in (("ى", "ي"), ("ی", "ي"), ("ک", "ك"), ("ة", "ه"), ("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ٱ", "ا"), ("ؤ", "و"), ("ئ", "ي")):
        t = t.replace(a, b)
    return t

def variants(name):
    name = name.replace("‌", "")
    opts = [SUB.get(c, [c]) for c in name]
    out = {norm("".join(p)) for p in itertools.product(*opts)}
    return sorted(out)

def main():
    log = collections.OrderedDict()
    texts = {}
    for f, _, _ in WORKS:
        texts[f] = norm(open("raw/openiti/" + f, encoding="utf8").read())
    yaqut = texts["0626YaqutHamawi.MucjamBuldan"]
    heads = {m.group(1).strip(): m.start() for m in re.finditer(r"### \|\|\| \$ ([^:\n]+):", yaqut)}
    cands = list(csv.DictReader(open("data/candidates-judged.csv", encoding="utf8")))
    rows, summary = [], []
    for c in cands:
        found, other = [], []
        vs = variants(c["part"])
        for f, label, ah in WORKS:
            t = texts[f]
            hits = []
            for v in vs:
                pat = re.compile(r"(?<![ء-ي])(?:[وبلفك]?(?:ال)?)%s(?:ي|يه|يون|يين)?(?![ء-ي])" % re.escape(v))
                hits += [(m.start(), v) for m in pat.finditer(t)]
            if not hits:
                continue
            hits.sort()
            local = [h for h in hits if REGION.search(t[max(0, h[0] - 400):h[0] + 400])]
            rejected = REJECTED.get((c["part"], f), "")
            if rejected:
                local = []
            pos, v = (local or hits)[0]
            page = re.findall(r"PageV(\d+)P(\d+)", t[max(0, pos - 20000):pos])
            ctx = re.sub(r"\s+", " ", re.sub(r"PageV\d+P\d+|[#~|$%]", " ", t[max(0, pos - 60):pos + 60])).strip()
            rows.append({"part": c["part"], "status": c["status"], "arabic_spelling": v, "work": label, "author_death_ah": ah,
                         "matches": len(hits), "matches_in_south_western_context": len(local), "read_and_rejected": rejected, "first_page": "vol. %s p. %s" % (int(page[-1][0]), int(page[-1][1])) if page else "",
                         "context": ctx})
            if local:
                found.append((ah, label))
            other.append(label)
        ent = ""
        flag = ""
        for v in vs:
            if v in heads and REGION.search(yaqut[heads[v]:heads[v] + 700]):
                start = heads[v]
                body = re.sub(r"\s+", " ", re.sub(r"[#~|$%]|PageV\d+P\d+", " ", yaqut[start:start + 700]))
                ent = " ".join(body.split()[:30])
                flag = "yes" if ORIGIN_WORDS.search(body) else "no"
                break
        summary.append({"part": c["part"], "status": c["status"], "works_attesting": len(found),
                        "works_with_the_name_elsewhere_only": len(set(other)) - len(found),
                        "earliest": min(found)[1] if found else "", "earliest_death_ah": min(found)[0] if found else "",
                        "yaqut_headword": "yes" if ent else "no", "yaqut_states_origin_or_meaning": flag, "yaqut_entry_start": ent})
    for s in ("still unexplained", "explained by a suggestion", "explained by a reviewer note"):
        sel = [x for x in summary if x["status"] == s]
        log["%s: names / found in a south-western context / Yaqut headword in the south-west" % s] = "%d / %d / %d" % (
            len(sel), sum(x["works_attesting"] > 0 for x in sel), sum(x["yaqut_headword"] == "yes" for x in sel))
    log["Yaqut entries that state an origin or meaning"] = sum(x["yaqut_states_origin_or_meaning"] == "yes" for x in summary)
    for fn, data in (("data/early-attestations.csv", rows), ("data/early-attestations-summary.csv", summary)):
        with open(fn, "w", newline="", encoding="utf8") as f:
            w = csv.DictWriter(f, fieldnames=list(data[0])); w.writeheader(); w.writerows(data)
    with open("data/early-attestations.steps.tsv", "w", encoding="utf8") as f:
        for k, v in log.items():
            f.write("%s\t%s\n" % (k, v))
    for k, v in log.items():
        print("%-80s %s" % (k, v))

if __name__ == "__main__":
    main()
