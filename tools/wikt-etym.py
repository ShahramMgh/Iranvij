#!/usr/bin/env python3
"""
histoviz — older forms of Persian words, from Wiktionary's etymology trees (via kaikki.org,
research/sources/kaikki/fa.jsonl). Only the chain of forms is kept (language, form, transliteration):
these are facts about the words; Wiktionary's own prose (CC BY-SA) is not copied, each word links to its entry.

Output: data/etym/wikt-<n>.json (words grouped by their first letter, n = code point) and data/etym/wikt-index.json
(counts, the languages, how many words are native or borrowed). Run: python3 tools/wikt-etym.py
"""
import json, os, re, collections

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
SRC = os.path.join(ROOT, "research", "sources", "kaikki", "fa.jsonl")
OUT = os.path.join(ROOT, "data", "etym")
MULTI = sorted(["Ancient Greek", "Old French", "Middle French", "Middle English", "Old English", "Old Latin", "New Latin", "Late Latin", "Medieval Latin",
                "Vulgar Latin", "Biblical Hebrew", "Classical Syriac", "Classical Persian", "Old Persian", "Middle Persian", "Old Norse", "Old Turkic",
                "Ottoman Turkish", "Middle Chinese", "Old Armenian", "Old Georgian", "South Dravidian", "Old Arabic", "Classical Arabic", "Old Azerbaijani",
                "Middle Mongolian", "Old East Slavic", "Old High German", "Middle Dutch", "Old Irish", "Old Church Slavonic", "Imperial Aramaic",
                "Jewish Babylonian Aramaic", "Classical Mongolian", "Old Uyghur", "Proto-West Germanic", "Proto-South Dravidian"], key=len, reverse=True)
IRANIC = {"Proto-Indo-European", "Proto-Indo-Iranian", "Proto-Iranian", "Avestan", "Old Persian", "Middle Persian", "Parthian", "Classical Persian",
          "Persian", "Sogdian", "Bactrian", "Median", "Proto-Western Iranian", "Proto-Southwestern Iranian", "Proto-Northwestern Iranian", "Early New Persian"}

TPL = {"inh": "", "inh+": "", "der": "der", "der+": "der", "bor": "bor", "bor+": "bor", "lbor": "bor", "slbor": "bor", "uder": "der", "cal": "calque"}
CODES = {"ine-pro": "Proto-Indo-European", "iir-pro": "Proto-Indo-Iranian", "ira-pro": "Proto-Iranian", "ae": "Avestan", "peo": "Old Persian",
         "pal": "Middle Persian", "xpr": "Parthian", "sog": "Sogdian", "xbc": "Bactrian", "fa-cls": "Classical Persian", "ar": "Arabic",
         "fr": "French", "en": "English", "ru": "Russian", "tr": "Turkish", "ota": "Ottoman Turkish", "trk-pro": "Proto-Turkic", "otk": "Old Turkic",
         "xmn": "Middle Mongolian", "cmg": "Classical Mongolian", "xng": "Middle Mongolian", "mn": "Mongolian", "grc": "Ancient Greek", "el": "Greek", "la": "Latin",
         "sa": "Sanskrit", "hi": "Hindi", "ur": "Urdu", "syc": "Classical Syriac", "arc": "Aramaic", "akk": "Akkadian", "he": "Hebrew", "hbo": "Biblical Hebrew",
         "it": "Italian", "de": "German", "es": "Spanish", "pt": "Portuguese", "nl": "Dutch", "zh": "Chinese", "ltc": "Middle Chinese", "az": "Azerbaijani",
         "chg": "Chagatai", "xcl": "Old Armenian", "hy": "Armenian", "ka": "Georgian", "sem-pro": "Proto-Semitic", "ira-mid-pro": "Proto-Iranian",
         "ku": "Kurdish", "ps": "Pashto", "xme-old": "Median", "inc-pro": "Proto-Indo-Aryan", "uz": "Uzbek", "tk": "Turkmen", "pl": "Polish", "ja": "Japanese"}

def split(line):
    kind = ""
    m = re.search(r"(bor|der|lbor|slbor|calque|inh)\.\??$", line)
    if m: kind = m.group(1); line = line[:m.start()]
    for name in MULTI:
        if line.startswith(name + " ") or line == name: return name, line[len(name):].strip(), kind
    m = re.match(r"(Proto-[\w-]+(?: [A-Z][\w-]+)?|[A-Z][\w-]*)(.*)", line)
    return (m.group(1), m.group(2).strip(), kind) if m else (None, line, kind)

def form(rest):
    """'𐫀𐫤𐫍𐫢 (ʾthš /⁠ātaxš⁠/)' → ('𐫀𐫤𐫍𐫢', 'ātaxš')"""
    rest = rest.replace("⁠", "")
    m = re.match(r"(.*?)\s*\((.*)\)\s*$", rest)
    term, tr = (m.group(1), m.group(2)) if m else (rest, "")
    s = re.search(r"/([^/]+)/", tr)
    if s: tr = s.group(1)
    tr = re.sub(r",.*", "", tr).strip()
    term = term.strip()
    if term in ("[Term?]", "[script needed]", "") and not tr: return None
    if term in ("[Term?]", "[script needed]"): term = ""
    return term, tr

def dedupe(chain):
    out = []
    for c in chain:
        if not out or out[-1][:3] != c[:3]: out.append(c)
    return out

def main():
    words, langs, origin = {}, collections.Counter(), collections.Counter()
    for l in open(SRC, encoding="utf-8"):
        d = json.loads(l); w = d.get("word") or ""; t = d.get("etymology_text") or ""
        if not w or w in words: continue
        chain = []
        if not t.startswith("Etymology tree"):
            # "From Middle Persian X, from Proto-Iranian Y": the inh/der/bor templates, newest first → oldest first
            for tp in d.get("etymology_templates") or []:
                a = tp.get("args") or {}
                if tp.get("name") not in TPL or a.get("1") != "fa" or a.get("2", "").startswith(("fa", "-")): continue
                name = CODES.get(a.get("2"))
                term = (a.get("3") or "").strip(); tr = (a.get("ts") or a.get("tr") or "").strip()
                if not name or not (term or tr): continue
                chain.append([name, "" if term in ("-", "") else term, tr, TPL[tp["name"]]])
            chain.reverse(); chain = dedupe([c for c in chain if c[1] or c[2]])
            if chain:
                for c in chain: langs[c[0]] += 1
                last = chain[-1][0]; native = last in IRANIC
                words[w] = {"c": chain, "o": "" if native else last, "p": d.get("pos") or ""}
                origin["native" if native else last] += 1
            continue
        lines = t.split("\n")[1:]
        try: end = max(i for i, x in enumerate(lines) if x == "Persian " + w or x.startswith("Persian " + w + " "))
        except ValueError: continue
        for x in lines[:end]:
            if x.startswith("Persian ") or x in ("▲", "?") or x.startswith("From "): continue
            name, rest, kind = split(x)
            f = form(rest) if name else None
            if not name or not f: continue
            chain.append([name, f[0], f[1], kind]); langs[name] += 1
        chain = dedupe([c for c in chain if c[1] or c[2]])
        if not chain: continue
        last = chain[-1][0]
        native = last in IRANIC
        words[w] = {"c": chain, "o": "" if native else last, "p": d.get("pos") or ""}
        origin["native" if native else last] += 1
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.startswith("wikt-"): os.remove(os.path.join(OUT, f))
    buckets = collections.defaultdict(dict)
    for w, v in words.items(): buckets[ord(w[0])][w] = v
    for k, b in buckets.items():
        json.dump(b, open(os.path.join(OUT, f"wikt-{k}.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"words": len(words), "buckets": sorted(buckets), "origin": origin.most_common(30), "langs": langs.most_common(40),
               "source": "Wiktionary (en.wiktionary.org), via kaikki.org, CC BY-SA 4.0"},
              open(os.path.join(OUT, "wikt-index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(words), "words;", origin.most_common(8))

if __name__ == "__main__":
    main()
