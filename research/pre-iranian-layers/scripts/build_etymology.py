#!/usr/bin/env python3
"""Build the data of the "Word origins" section (etymology.html) from Ali Nourai's charts.

    python3 scripts/build_etymology.py

Reads raw/etymology/nourai/skel/pNNN.json (the structure of each chart, from the PDF drawing,
scripts/nourai_extract.py) and raw/etymology/nourai/read/pNNN.json (the Persian, read from the
page images), and the book's list of sources (pdf pp. 9-12).
Writes data/etymology/words.json (every word, with its chart) and data/etymology/index.json
(counts, languages, roots, sources).

Published in brief form: the headword, its meaning, the stages with their forms, meanings and
source codes, the arrows, and the page. The book's notes and verse quotations are left out.
"""
import collections, glob, json, os, re, subprocess, unicodedata

RAW = "raw/etymology/nourai"
OUT = "data/etymology"
PDF = "raw/etymology/nourai.pdf"
BOOK = {"author": "Ali Nourai", "author_fa": "علی نورائی", "title": "An Etymological Dictionary of the Persian Language",
        "title_fa": "مسیر اشتقاق لغات فارسی"}

STAGE = {"Indo-": "Indo-European", "Av/Old Pers": "Avestan / Old Persian", "AV/Old Pers": "Avestan / Old Persian",
         "Av /Old Iranian": "Avestan / Old Iranian", "Avestan / Sanskrit": "Avestan / Sanskrit"}
GROUP = {  # 0 reconstructed root, 1 Old Iranian and Indic, 2 Middle Iranian, 3 New Persian, 4 other languages
    "Indo-European": 0, "Iranian": 1, "Old Iranian": 1, "Avestan": 1, "Old Persian": 1, "Avestan / Old Persian": 1,
    "Avestan / Old Iranian": 1, "Avestan / Sanskrit": 1, "Sanskrit": 1, "Pali": 1,
    "Pahlavi": 2, "Parthian": 2, "Sogdian": 2, "Indo-Scythian": 2, "Persian": 3}

def nfc(s):
    return unicodedata.normalize("NFC", s or "").strip()

def stage(label):
    l = re.sub(r"\s+", " ", (label or "").strip())
    return STAGE.get(l, l)

def forms(lines):
    """the Latin lines of a box: a form (8 pt, usually ending with ':') then its English meaning (6 pt);
    a NOTE and what follows it is left out"""
    out, note = [], False
    for l in lines:
        t = l["text"].strip()
        if not t: continue
        if t.upper().startswith("NOTE"): note = True
        if note: continue
        if l["size"] >= 7.5:
            m = re.match(r"^(.*?):\s*(.*)$", t)
            if m: out.append({"t": m.group(1).strip(), "g": m.group(2).strip()})
            else: out.append({"t": t, "g": ""})
        elif out:
            out[-1]["g"] = (out[-1]["g"] + " " + t).strip()
        else:
            out.append({"t": "", "g": t})
    return [f for f in out if f["t"] or f["g"]]

def bibliography():
    txt = ""
    for p in (9, 10, 11, 12):
        txt += subprocess.run(["pdftotext", "-layout", "-f", str(p), "-l", str(p), PDF, "-"], capture_output=True, text=True).stdout + "\n"
    out, cur = {}, None
    for line in txt.split("\n"):
        line = re.sub(r"[؀-ۿﭐ-﻿‌-‏]+.*$", "", line).rstrip()   # the Persian titles at the line ends
        m = re.match(r"^\s{0,8}([A-Z](?: ?[A-Z]){2})\s+([A-Z].{8,})$", line)
        if m:
            cur = m.group(1).replace(" ", ""); out[cur] = m.group(2).strip().strip("\u202a\u202b\u202c\u200f "); continue
        if cur and line.startswith("    ") and line.strip() and not re.match(r"^\s*[A-Z]{3}\s", line):
            out[cur] = (out[cur] + " " + line.strip()).strip()
    return out

def slug(s):
    s = re.sub(r"[^\w؀-ۿ]+", "-", s.lower()).strip("-")
    return s or "x"

def gbare(t):
    t = unicodedata.normalize("NFC", t or "")
    t = re.sub(r"[\u064b-\u065f\u0670\u200c\u200d۰-۹0-9.\-ـ\s]", "", t)
    return t.replace("ي", "ی").replace("ك", "ک")

def main():
    words, missing, roots = [], [], collections.defaultdict(list)
    langs = collections.Counter()
    ids = collections.Counter()
    for f in sorted(glob.glob(os.path.join(RAW, "skel", "p*.json"))):
        n = int(re.search(r"p(\d+)", f).group(1))
        sk = json.load(open(f))
        rf = os.path.join(RAW, "read", "p%03d.json" % n)
        if not sk["entries"]: continue
        if not os.path.exists(rf): missing.append(n); continue
        rd = json.load(open(rf))
        byi = {e.get("i"): e for e in rd.get("entries", []) if e.get("i") is not None}
        for i, e in enumerate(sk["entries"]):
            r = byi.get(i, {})
            head = nfc(r.get("head"))
            if not head or head in ("[?]", "؟", "?"): continue          # the book's unfinished charts have no Persian word
            fa = {b["id"]: nfc(b.get("fa")) for b in r.get("boxes", [])}
            boxes = []
            for b in e["boxes"]:
                st = stage(b["label"])
                langs[st] += 1
                boxes.append({"id": b["id"], "lang": st, "group": GROUP.get(st, 4), "forms": forms(b["lines"]), "sub": b.get("sub", 0),
                              "fa": fa.get(b["id"], ""), "src": b["sources"].strip().rstrip(","),
                              "x": b["bbox"][0], "y": b["bbox"][1]})
            edges = [list(x) for x in (r.get("edges") or e["edges"])]
            edges += [list(x) for x in e["edges"] if x[0] >= 100 and list(x) not in edges]   # the sub-charts (read from the drawing only)
            key = slug(head); ids[key] += 1
            wid = key if ids[key] == 1 else key + "~" + str(ids[key])
            per = [b for b in boxes if b["lang"] == "Persian"]
            tr = ""
            for b in reversed(per):   # the Latin form whose Persian spelling is the headword
                parts = [re.sub(r"[\s\u200c]*\(.*?\)", "", x).strip() for x in b["fa"].split("|")]
                bare = re.sub(r"[\u064b-\u065f\u0670۰-۹0-9]", "", head)
                for k, x in enumerate(parts):
                    if k < len(b["forms"]) and re.sub(r"[\u064b-\u065f\u0670۰-۹0-9]", "", x) == bare:
                        tr = b["forms"][k]["t"]; break
                if tr: break
            if not tr and per and per[-1]["forms"]: tr = per[-1]["forms"][0]["t"]
            gfa = nfc(r.get("gloss_fa"))
            if re.match(r"^(مق|هم)\s*:", gfa): gfa = ""          # «مق:» (compare) and «هم:» lines are not the meaning
            cog = nfc(r["gloss_en"]) if "gloss_en" in r else ""   # the readers checked «هم:» against the image
            cog = re.sub(r"\b[A-Z]{3}(:[\d ,\-]+)?", "", cog).strip(" ,")
            w = {"id": wid, "head": head, "tr": tr, "fa": gfa, "cog": cog,
                 "page": rd.get("printed") or "", "pdf": n, "boxes": boxes, "edges": [list(x) for x in edges]}
            words.append(w)
            for b in boxes:
                if b["group"] == 0:
                    for fm in b["forms"][:1]:
                        k = re.sub(r"\s+", " ", fm["t"]).strip()
                        if k: roots[k].append(wid)
    # cross-references ("see")
    xrefs = []
    for f in sorted(glob.glob(os.path.join(RAW, "read", "p*.json"))):
        for x in json.load(open(f)).get("xrefs", []) or []:
            if x.get("head") and x.get("see"): xrefs.append({"head": nfc(x["head"]), "see": nfc(x["see"])})
    # living forms: the dialect glossary's meanings whose Persian word is this headword
    gl = {}
    try:
        G = "data/glossary"
        names = {d["id"]: d for d in json.load(open(os.path.join(G, "index.json")))["dialects"]}
        for f in sorted(glob.glob(os.path.join(G, "m", "*.json"))):
            for mid, m in json.load(open(f)).items():
                k = gbare(m.get("fa", ""))
                if k: gl.setdefault(k, []).append((mid, m["forms"]))
    except FileNotFoundError:
        pass
    for w in words:
        if re.search(r"[۰-۹0-9]", w["head"]): continue   # a numbered homonym: the glossary cannot tell which one it means
        hit = gl.get(gbare(w["head"]))
        if not hit: continue
        mid, gforms = max(hit, key=lambda h: len(h[1]))
        seen, fs = set(), []
        for fm in gforms:
            if fm["d"] in seen or not (fm.get("f") or fm.get("s")): continue
            sp = fm.get("s") or ""
            if not re.search(r"[\u0600-\u06ff]{2}", sp): sp = ""
            seen.add(fm["d"]); fs.append([fm["d"], fm.get("f") or "", sp])
        w["dl"] = {"m": mid, "n": len(seen), "f": fs[:8]}
    # a second reading: Shakibi vol. 1, matched by transliteration (see shakibi_parse.py)
    SH = "raw/etymology/shakibi/entries.json"
    nsk = 0
    if os.path.exists(SH):
        import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from shakibi_parse import key as skey
        by = collections.defaultdict(list)
        for e in json.load(open(SH)):
            if e["forms"]: by[e["key"]].append(e)
        tok = lambda s: set(skey(x) for x in re.split(r"[,;\s]+", s) if len(skey(x)) > 2)
        for w in words:
            cand = [e for k in dict.fromkeys(skey(t) for t in w["tr"].split(",") if t.strip()) for e in by.get(k, [])]
            if not cand: continue
            if len(cand) > 1:   # homonyms: the one whose old forms meet Nourai's
                mine = set().union(*[tok(f["t"]) for b in w["boxes"] for f in b["forms"]])
                sc = [(len(mine & set().union(*[tok(f["t"]) for f in e["forms"]])), i) for i, e in enumerate(cand)]
                best = max(sc)
                if best[0] == 0 or [x[0] for x in sc].count(best[0]) > 1: continue
                cand = [cand[best[1]]]
            e = cand[0]
            def show(f):
                t = f["t"]
                if f["lang"] in ("Pahlavi", "Avestan", "Old Persian", "Sanskrit", "Parthian", "Sogdian", "Dialects", "Kurdish", "Baluchi", "Khotanese"):
                    t = t.replace("w", "š").replace("ź", "ž")   # the book's w is š, ź is ž
                o = {"lang": f["lang"], "t": t, "g": f["g"]}
                if f.get("d"): o["d"] = f["d"]
                return o
            fs = [show(f) for f in e["forms"]]
            for f, f0 in zip(fs, e["forms"]):   # does Nourai give a form in the same language, and is it the same?
                mine = [b for b in w["boxes"] if f["lang"] in b["lang"].split(" / ") or (f["lang"] == "Old Persian" and b["lang"] == "Avestan / Old Persian")]
                if f["lang"] in ("Dialects",) or not mine: continue
                a1 = set().union(*[tok(x["t"]) for b in mine for x in b["forms"]]); a2 = tok(f0["t"])
                f["same"] = bool(a1 & a2)
            w["sk"] = {"head": e["head"], "page": e["page"], "gloss": e["gloss"], "forms": fs, "src": e["src"]}
            nsk += 1
    print("Shakibi readings attached:", nsk)
    sk_src = {}
    F = "raw/etymology/shakibi/front.txt"
    if os.path.exists(F):
        t = open(F).read()
        num = {m.group(1).split(",")[0].strip(): int(m.group(2)) for m in re.finditer(r"^([A-Z][A-Z ,0-9]*?)\s+stands for reference number (\d+)", t, re.M)}
        body = t[t.index("LIST OF REFERENCES"):t.index("KEY TO THE SIGNS")]
        body = re.sub(r"\n(X[IV]+|=== p\d+)(?=\n)", "", body)
        body = re.sub(r"\*All the Sanskrit words.*", "", body, flags=re.S)
        refs = {int(m.group(1)): re.sub(r"\s+", " ", m.group(2)).strip() for m in re.finditer(r"^(\d+)-?\s+(.*?)(?=^\d+-?\s|\Z)", body, re.M | re.S)}
        for code, n in num.items():
            if n in refs: sk_src[code] = re.sub(r"\s*\(Abbreviation[^)]*\)\.?|\*", "", refs[n]).strip()
        if 25 in refs: sk_src["WP"] = re.sub(r"\s*\(Abbreviation[^)]*\)\.?|\*", "", refs[25]).strip()
        # PD and MM name several works each; the readings cite only the author
        sk_src["PD"] = "Pur Davud: his editions of the Avesta and related works (Gathas, Yasna, Yashts, Visparad, Khorde Avesta, Farhang-e Iran-e Bastan, Hormazdname), Tehran"
        sk_src["MM"] = "Mohammad Moqadam: Dastan-e Jam; Sorud-e Bonyad-e Din-e Zartosht; Chand nemune az matn-e neveshteha-ye Farsi-ye Bastan (IranKude series, Faravahar, 1363)"
    # English relatives, as printed after «هم:»
    eng = collections.defaultdict(set)
    for w in words:
        for e in re.split(r"[,;/]| or ", w["cog"]):
            e = re.sub(r"[\"“”()]", "", e).strip().lower()
            if 1 < len(e) < 30 and re.match(r"^[a-z][a-z \-']*$", e): eng[e].add(w["id"])
    # Persian words the book follows on into other languages
    out = []
    for w in words:
        ids = {b["id"]: b for b in w["boxes"]}
        for a2, b2 in w["edges"]:
            A, B = ids.get(a2), ids.get(b2)
            if A and B and A["lang"] == "Persian" and B["lang"] not in ("Persian",) and B["forms"]:
                # does the way come back into Persian after the other language?
                seen, todo, back = set(), [b2], False
                while todo:
                    x = todo.pop()
                    if x in seen: continue
                    seen.add(x)
                    if x != b2 and ids.get(x, {}).get("lang") == "Persian": back = True; break
                    todo += [e[1] for e in w["edges"] if e[0] == x]
                out.append({"w": w["id"], "lang": B["lang"], "t": B["forms"][0]["t"], "g": B["forms"][0]["g"], "back": back})
    noie = [w["id"] for w in words if not any(b["group"] == 0 for b in w["boxes"])]
    bib = bibliography()
    used = collections.Counter(c for w in words for b in w["boxes"] for c in re.findall(r"\b([A-Z]{3})\b", b["src"]))
    os.makedirs(OUT, exist_ok=True)
    json.dump({"book": BOOK, "words": words, "xrefs": xrefs}, open(os.path.join(OUT, "words.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    rl = sorted(({"root": k, "words": sorted(set(v))} for k, v in roots.items()), key=lambda r: (-len(r["words"]), r["root"].lower()))
    json.dump({"book": BOOK, "counts": {"words": len(words), "roots": len(rl), "languages": len(langs), "xrefs": len(xrefs)},
               "languages": langs.most_common(), "roots": rl,
               "sk_sources": sk_src, "sk_book": {"author": "Jami Gilani Shakibi", "title": "A Concise Etymologic Dictionary of the Persian Language, vol. 1 (A–I)", "title_fa": "شناسنامهٔ واژگان پارسی"},
               "english": sorted([[k, sorted(v)] for k, v in eng.items()]), "out": out, "noie": noie,
               "sources": {k: v for k, v in sorted(bib.items()) if k in used}},
              open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print("%d words, %d roots, %d languages, %d cross-references, %d sources; pages not read yet: %d"
          % (len(words), len(rl), len(langs), len(xrefs), len(bib), len(missing)))
    unk = sorted(c for c in used if c not in bib)
    if unk: print("source codes without a reference:", " ".join(unk))

if __name__ == "__main__":
    main()
