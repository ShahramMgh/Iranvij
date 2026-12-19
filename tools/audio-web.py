#!/usr/bin/env python3
"""
histoviz — data for the audio player, from the cleaned recordings (tools/clean-audio.py).

Reads research/audio/clean-index.tsv and the web MP3s in research/audio/web/<coll>/<group>/<id>.mp3, and writes
  data/audio/index.json             the groups (label, language, tree node, place, credit, licence, clips, minutes)
  data/audio/<coll>--<group>.json   the clips of one group: transcript, translation, speaker, a waveform outline
                                    (about 160 peaks, 0..1, from the clean audio), hum and noise before/after;
                                    for WOWA the utterances of each text with their English translations, from
                                    the WOWA annotations (research/sources/wowa/wowa__annotations.zip).
A group whose file would pass about 2 MB keeps its best 300 clips (longest, then cleanest); the MP3s of the
clips left out are deleted from research/audio/web and the group is marked "capped".

Usage: python3 tools/audio-web.py   (needs ffmpeg and numpy)
"""
import csv, datetime, io, json, os, re, subprocess, zipfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
A = os.path.join(ROOT, "research", "audio")
WEB = os.path.join(A, "web")
OUT = os.path.join(ROOT, "data", "audio")
WOWA_ANN = os.path.join(ROOT, "research", "sources", "wowa", "wowa__annotations.zip")
NPEAKS, CAP, MAX_BYTES = 160, 300, 2_000_000

WOWA_DOI = "https://doi.org/10.48564/unibafd-gyws0-g4218"
SRC = {
    "wowa": (WOWA_DOI, "CC BY 4.0"),
    "dolma": ("https://huggingface.co/datasets/razhan/DOLMA-speech", "CC BY 4.0"),
    "hawrami": ("https://huggingface.co/datasets/razhan/hawrami_speech", "CC BY 4.0"),
    "zazaki": ("https://huggingface.co/datasets/stronganchor/zazaki-genc-speech", "CC0 1.0"),
    "cordi": ("https://huggingface.co/datasets/SinaAhmadi/CORDI", "CC BY-SA 4.0"),
}
CREDIT = {
    "dolma": "DOLMA-speech — https://huggingface.co/datasets/razhan/DOLMA-speech — CC BY 4.0; cleaned copy (hum and noise lowered, loudness evened)",
    "hawrami": "Hawrami Speech — https://huggingface.co/datasets/razhan/hawrami_speech — CC BY 4.0; cleaned copy (hum and noise lowered, loudness evened)",
    "zazaki": "zazacaogren.com (2026), Zazaki Genç Speech — https://huggingface.co/datasets/stronganchor/zazaki-genc-speech — CC0 1.0",
    "cordi": "CORDI corpus: Ahmadi, Sina; Q. Jaff, Daban; Ibn Alam, Md Mahfuz; Anastasopoulos, Antonios (2024), Language and Speech "
             "Technology for Central Kurdish Varieties, LREC-COLING 2024 — https://huggingface.co/datasets/SinaAhmadi/CORDI — "
             "CC BY-SA 4.0; cleaned copy (hum and noise lowered, loudness evened)",
}

# group → (en label, fa label, ISO 639-3, node in js/lang-tree-data.js, place en, place fa, lat, lon)
# WOWA lat/lon come from the annotations; the CORDI cities' are city centres.
G = {
    "wowa--balochi_coastal": ("Coastal Balochi", "بلوچی ساحلی", "bcc", "f3080275", None, None),
    "wowa--balochi_koroshi": ("Koroshi Balochi", "بلوچی کُرُشی", "ktl", "f308e052", None, None),
    "wowa--balochi_turkmen": ("Balochi of Turkmenistan", "بلوچی ترکمنستان", "bgn", "f305f595", None, None),
    "wowa--bashkardi_northern": ("Northern Bashkardi", "بشکردی شمالی", "bsg", "f90343cb", None, None),
    "wowa--bashkardi_southern": ("Southern Bashkardi", "بشکردی جنوبی", "bsg", "820ce921", None, None),
    "wowa--gorani_gawraju": ("Gorani (Gawrajū)", "گورانی (گَورَجو)", "hac", "f99f8c42", "Gawrajū", "گَورَجو"),
    "wowa--kurdish_central_sanandaj": ("Central Kurdish (Sanandaj)", "کردی مرکزی (سنندج)", "ckb", "95069270", "Sanandaj", "سنندج"),
    "wowa--kurdish_northern_ankara": ("Northern Kurdish (Ankara)", "کردی شمالی (آنکارا)", "kmr", "f99b5521", "Ankara", "آنکارا"),
    "wowa--kurdish_northern_mus": ("Northern Kurdish (Muş)", "کردی شمالی (موش)", "kmr", "f99b5521", "Muş", "موش"),
    "wowa--kurdish_southern_bijar": ("Southern Kurdish (Bijār)", "کردی جنوبی (بیجار)", "sdh", "f99ebb15", "Bijār", "بیجار"),
    "wowa--persian_new": ("Persian (spoken)", "پارسی گفتاری", "pes", "f963ccef", None, None),
    "wowa--tati_hazarrudi": ("Tati (Hazārrud)", "تاتی هزاررود", None, "f9a6ae70", "Hazārrud", "هزاررود"),
    "wowa--vafsi_gurchani": ("Vafsi (Gurchani)", "وفسی (گورچانی)", "vaf", "f9ad74b5", None, None),
    "wowa--zazaki_cewlig": ("Zazaki (Çewlîg)", "زازاکی (چولیگ)", "zza", "f99e8d10", "Çewlîg (Bingöl)", "چولیگ (بینگول)"),
    "wowa--zazaki_siwereg": ("Zazaki (Siwêreg)", "زازاکی (سیورک)", "zza", "f99e8d10", "Siwêreg (Siverek)", "سیورک"),
    "dolma--gilaki": ("Gilaki", "گیلکی", "glk", "f99f6907", None, None),
    "dolma--hawrami": ("Hawrami", "هورامی", "hac", "f99f866a", None, None),
    "dolma--laki_kurdish": ("Laki", "لکی", "lki", "f99e9a54", None, None),
    "dolma--mazanderani": ("Mazandarani", "مازندرانی", "mzn", "f9a11f7a", None, None),
    "dolma--southern_kurdish": ("Southern Kurdish", "کردی جنوبی", "sdh", "f99ebb15", None, None),
    "dolma--talysh": ("Talysh", "تالشی", "tly", "f9a5218a", None, None),
    "dolma--zazaki": ("Zazaki", "زازاکی", "zza", "f99e8d10", None, None),
    "hawrami--hawrami": ("Hawrami", "هورامی", "hac", "f99f866a", None, None),
    "zazaki--zazaki": ("Zazaki (Genç)", "زازاکی (گنج)", "zza", "f99e8d10", "Genç", "گنج"),
    "cordi--sulaymaniyah": ("Central Kurdish (Sulaymaniyah)", "کردی مرکزی (سلیمانیه)", "ckb", "f99dfb82", "Sulaymaniyah", "سلیمانیه", 35.56, 45.44),
    "cordi--erbil": ("Central Kurdish (Erbil)", "کردی مرکزی (اربیل)", "ckb", "f99dfb82", "Erbil", "اربیل", 36.19, 44.01),
    "cordi--kalar": ("Central Kurdish (Kalar)", "کردی مرکزی (کلار)", "ckb", "f99dfb82", "Kalar", "کلار", 34.63, 45.32),
    "cordi--sanandaj": ("Central Kurdish (Sanandaj)", "کردی مرکزی (سنندج)", "ckb", "95069270", "Sanandaj", "سنندج", 35.31, 47.00),
    "cordi--mahabad": ("Central Kurdish (Mahabad)", "کردی مرکزی (مهاباد)", "ckb", "f99ec567", "Mahabad", "مهاباد", 36.76, 45.72),
    "cordi--sardasht": ("Central Kurdish (Sardasht)", "کردی مرکزی (سردشت)", "ckb", "f99dfb82", "Sardasht", "سردشت", 36.16, 45.48),
}

def coord(s):
    m = re.match(r"\s*([\d.]+)\s*°?\s*([NSEW])", s or "")
    if not m: return None
    v = float(m.group(1)); return round(-v if m.group(2) in "SW" else v, 4)

def wowa_annotations():
    """variety (as in the audio zip names, e.g. kurdish_southern+bijar) → {texts: {A: [segments]}, lat, lon, credit}"""
    out = {}
    with zipfile.ZipFile(WOWA_ANN) as z:
        for n in z.namelist():
            m = re.match(r"annotations/iran_([^/]+)/wowa_iran_\1\.tsv$", n)
            if not m: continue
            v = m.group(1); texts, seen, lat, lon = {}, set(), None, None
            rows = csv.DictReader(io.TextIOWrapper(z.open(n), encoding="utf-8-sig"), delimiter="\t")
            for r in rows:
                lat = lat or coord(r.get("location1")); lon = lon or coord(r.get("location2"))
                k = (r["textID"], r["text_segment"])
                if k in seen or not (r.get("utterance") or "").strip(): continue
                seen.add(k)
                texts.setdefault(r["textID"].strip().upper(), []).append(
                    {"text": r["utterance"].strip(), "trans": (r.get("utterance_translation") or "").strip()})
            cit = ""
            c = f"annotations/iran_{v}/wowa_iran_{v}__citation.txt"
            if c in z.namelist():
                lines = [l.strip() for l in z.read(c).decode("utf-8-sig").splitlines() if l.strip()]
                cit = lines[1] if len(lines) > 1 else ""
                cit = re.sub(r"\s*\(DOI: [^)]*\)\s*\(date accessed\)\s*$", "", cit)
            out[v.replace("+", "_")] = {"texts": texts, "lat": lat, "lon": lon, "credit": cit}
    return out

def peaks(path):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"],
                                     capture_output=True).stdout, dtype=np.float32)
    if not len(x): return 0.0, [0] * NPEAKS
    p = np.array([np.abs(c).max() if len(c) else 0 for c in np.array_split(x, NPEAKS)])
    top = np.percentile(p, 99) or 1
    return round(len(x) / 8000, 1), [round(float(min(1, v / top)), 2) for v in p]

def num(s, t=float, d=0):
    try: return t(float(s))
    except (TypeError, ValueError): return d

def main():
    with open(os.path.join(A, "clean-index.tsv")) as f:
        rows = [r for r in csv.DictReader(f, delimiter="\t") if r["status"] == "ok"]
    rows = [r for r in rows if os.path.exists(os.path.join(WEB, r["coll"], r["group"], r["id"] + ".mp3"))]
    with ProcessPoolExecutor(max(1, (os.cpu_count() or 4) - 2)) as ex:
        pk = list(ex.map(peaks, [os.path.join(WEB, r["coll"], r["group"], r["id"] + ".mp3") for r in rows], chunksize=8))
    ann = wowa_annotations()
    groups = {}
    for r, (dur, p) in zip(rows, pk):
        segs, text, trans = [], r["text"], r["trans"]
        if r["coll"] == "wowa":
            letter = r["id"].split("-", 1)[1].upper()
            segs = ann.get(r["group"], {}).get("texts", {}).get(letter, [])
            text = " ".join(s["text"] for s in segs); trans = " ".join(s["trans"] for s in segs if s["trans"])
        c = {"id": r["id"], "src": f'audio/{r["coll"]}/{r["group"]}/{r["id"]}.mp3', "dur": dur, "peaks": p,
             "text": text, "trans": trans, "ipa": r.get("ipa") or "", "speaker": r["speaker"], "gender": r["gender"],
             "segments": segs, "hum_hz": num(r["hum_hz"], int), "snr_before": num(r["snr_before"]), "snr_after": num(r["snr_after"])}
        groups.setdefault((r["coll"], r["group"]), []).append((c, r["kept"]))
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith(".json"): os.remove(os.path.join(OUT, f))
    index = []
    order = ["wowa", "dolma", "hawrami", "zazaki", "cordi"]
    for (coll, grp), items in sorted(groups.items(), key=lambda kv: (order.index(kv[0][0]), kv[0][1])):
        key = f"{coll}--{grp}"
        clips = [c for c, _ in items]
        dump = lambda cl: json.dumps({"key": key, "clips": cl}, ensure_ascii=False, separators=(",", ":"))
        capped = False
        if len(dump(clips).encode()) > MAX_BYTES and len(clips) > CAP:
            best = sorted(clips, key=lambda c: (-c["dur"], -c["snr_after"]))[:CAP]; ids = {c["id"] for c in best}
            for c in clips:
                if c["id"] not in ids: os.remove(os.path.join(WEB, coll, grp, c["id"] + ".mp3"))
            clips = [c for c in clips if c["id"] in ids]; capped = True
        with open(os.path.join(OUT, key + ".json"), "w") as f: f.write(dump(clips))
        meta = G.get(key) or (grp, grp, None, None, None, None)
        en, fa, iso, tree, pen, pfa = meta[:6]; lat, lon = (meta[6], meta[7]) if len(meta) > 7 else (None, None)
        url, lic = SRC[coll]; credit = CREDIT.get(coll, "")
        if coll == "wowa":
            a = ann.get(grp, {}); lat, lon = a.get("lat"), a.get("lon")
            credit = (a.get("credit") or "WOWA — Word Order in Western Asia, University of Bamberg") + \
                     f" — {WOWA_DOI} — CC BY 4.0; cleaned copy (hum and noise lowered, loudness evened)"
        g = {"key": key, "coll": coll, "group": grp, "label": {"en": en, "fa": fa}, "lang_iso": iso, "tree_id": tree,
             "place": {"en": pen, "fa": pfa} if pen else None, "lat": lat, "lon": lon, "clips": len(clips),
             "minutes": round(sum(c["dur"] for c in clips) / 60, 1), "licence": lic, "credit": credit, "source_url": url}
        if capped: g["capped"] = True
        if any(k == "longest-only" for _, k in items): g["longest_only"] = True
        index.append(g)
    with open(os.path.join(OUT, "index.json"), "w") as f:
        json.dump({"generated": datetime.date.today().isoformat(), "groups": index}, f, ensure_ascii=False, separators=(",", ":"))
    for g in index:
        print(f'{g["key"]:34s} {g["clips"]:5d} clips {g["minutes"]:7.1f} min' + (" capped" if g.get("capped") else "") +
              (" longest-only" if g.get("longest_only") else ""))

if __name__ == "__main__":
    main()
