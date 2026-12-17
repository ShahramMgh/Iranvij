#!/usr/bin/env python3
"""
histoviz — make clean copies of the speech recordings in research/audio/ (the originals are never changed).

What it does to each recording (ffmpeg):
  1. looks for mains hum: the energy at 50 Hz and 60 Hz and their overtones is compared with the energy beside
     them, and with the same measure taken at frequencies that are not mains (41.5, 44.5, 47 … 66.5 Hz), so that
     voice harmonics, music or a generator tone are not taken for hum. When a hum stands out (at least 7 dB, and
     3 dB more than at the control frequencies), narrow notch filters (3 Hz wide) take out the overtones that
     show a peak, up to 1 kHz;
  2. high-pass at 70 Hz (rumble, handling noise, what is left of the hum's base);
  3. steady background noise (hiss, fans, tape noise) lowered by an FFT denoiser that follows the noise floor,
     set gently (10 dB at most), because strong denoising makes voices sound watery; recordings that are already
     clean (speech at least 45 dB above the noise floor) are not denoised;
  4. clicks and crackle are removed only with --declick (adeclick is very slow on long field recordings);
  5. loudness evened out (EBU R128, -18 LUFS), mono.
  Old recordings cannot get back what was never recorded (narrow bandwidth, distortion); this lowers noise and hum only.

Which recordings are kept:
  recordings are grouped by village or dialect (WOWA: the variety; DOLMA: the language; CORDI: the city dialect;
  Hawrami speech and Zazaki Genç: one group each). In a group with several recordings only those longer than
  10 seconds are kept; a group with a single recording keeps it, however short or poor. A group in which no
  recording is longer than 10 seconds keeps its longest one only, so that the variety is not lost (marked
  "longest-only" in the index).

Output (default): research/audio/web/<collection>/<group>/<id>.mp3 — mono, 64 kbit/s, 44.1 kHz, for the website —
and research/audio/clean-index.tsv, with the transcript, translation, speaker, source, licence, and the hum and
noise measured before and after. With --flac: research/audio/clean/<collection>/<group>/<id>.flac instead.
Recordings already done are skipped (their measurements are kept from the previous index) unless --redo.

Usage (needs ffmpeg with libmp3lame, numpy, pyarrow):
  python3 tools/clean-audio.py                 # everything
  python3 tools/clean-audio.py --only wowa     # one collection: wowa, dolma, hawrami, zazaki, cordi
  python3 tools/clean-audio.py --limit 5       # at most 5 recordings per group (to try settings)
"""
import argparse, csv, io, os, re, subprocess, sys, zipfile, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(ROOT, "research", "audio")
WEB, FLAC = os.path.join(A, "web"), os.path.join(A, "clean")
INDEX = os.path.join(A, "clean-index.tsv")
TMP = os.path.join(A, ".tmp-clean")
MIN_SEC = 10.0
LIC = {"wowa": "CC BY 4.0 — WOWA corpus, University of Bamberg, doi:10.48564/unibafd-gyws0-g4218",
       "dolma": "CC BY 4.0 — razhan/DOLMA-speech (Hugging Face)",
       "hawrami": "CC BY 4.0 — razhan/hawrami_speech (Hugging Face)",
       "zazaki": "CC0 — stronganchor/zazaki-genc-speech (Hugging Face)",
       "cordi": "CC BY-SA 4.0 — SinaAhmadi/CORDI (Hugging Face)"}
CORDI_GROUP = {"Silêmanî": "sulaymaniyah", "Hewlêr": "erbil", "Kalar": "kalar", "Sine": "sanandaj",
               "Mehabad": "mahabad", "Serdeşt": "sardasht"}

def slug(s):
    s = re.sub(r"[^a-z0-9_-]+", "-", str(s).strip().lower().replace("+", "_")).strip("-")
    return s or "unknown"

# ---------------------------------------------------------------- durations without decoding
def wav_seconds(b, size=None):
    """from the header; b may be only the start of the file (then size is the whole file's size)"""
    try:
        if size is None:
            with wave.open(io.BytesIO(b)) as w: return w.getnframes() / float(w.getframerate())
    except Exception:
        pass
    try:   # float WAV (format 3), which the wave module refuses, or a header only: read it by hand
        i = b.find(b"fmt "); bps = int.from_bytes(b[i + 16:i + 20], "little")
        j = b.find(b"data"); n = int.from_bytes(b[j + 4:j + 8], "little")
        if size: n = min(n, size - j - 8)
        return n / bps if bps else None
    except Exception:
        return None

def ogg_seconds(b):
    i = b.rfind(b"OggS"); g = int.from_bytes(b[i + 6:i + 14], "little")
    j = b.find(b"\x01vorbis")
    if j >= 0: return g / int.from_bytes(b[j + 12:j + 16], "little")
    j = b.find(b"OpusHead")
    if j >= 0: return (g - int.from_bytes(b[j + 10:j + 12], "little")) / 48000
    return None

def probe_seconds(b):
    d = wav_seconds(b) if b[:4] == b"RIFF" else ogg_seconds(b) if b[:4] == b"OggS" else None
    if d: return d
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "-i", "pipe:0"],
                       input=b, capture_output=True)
    try: return float(r.stdout.strip())
    except ValueError: return None

# ---------------------------------------------------------------- reading the collections
def parquet_items(coll, files, group_of, text_of, trans_of=lambda r: "", spk_of=lambda r: "", id_of=None):
    import pyarrow.parquet as pq
    seen = set()
    for path in files:
        pf = pq.ParquetFile(path)
        for g in range(pf.num_row_groups):
            for r in pf.read_row_group(g).to_pylist():
                a = r.get("audio") or {}
                b = a.get("bytes")
                if not b: continue
                dur = r.get("duration") or r.get("duration_seconds") or probe_seconds(b)
                name = os.path.basename(a.get("path") or r.get("original_full_path") or "x")
                i = slug(id_of(r, name) if id_of else os.path.splitext(name)[0]); i0, n = i, 1
                while (group_of(r, path), i) in seen: n += 1; i = f"{i0}-{n}"
                seen.add((group_of(r, path), i))
                yield {"coll": coll, "group": slug(group_of(r, path)), "id": i, "bytes": b,
                       "ext": os.path.splitext(a.get("path") or ".wav")[1] or ".wav", "dur": float(dur or 0),
                       "text": text_of(r) or "", "trans": trans_of(r) or "", "ipa": r.get("ipa") or "",
                       "speaker": spk_of(r) or "", "gender": r.get("gender") or "", "src": os.path.relpath(path, A)}

def cordi_speaker(r):
    who = r.get("character_name") or ""
    who = "" if who.strip().upper() in ("NA", "N/A") else who.strip()
    show = f'{r.get("Title_ckb_latn") or ""} ({(r.get("Type") or "").strip()}), episode {r.get("Episode")}'
    return (who + " — " if who else "") + show

def collections(only):
    J = lambda *p: os.path.join(A, *p)
    def ls(d, pat=r"\.parquet$"):
        out = []
        for root, _, fs in os.walk(d):
            out += [os.path.join(root, f) for f in sorted(fs) if re.search(pat, f)]
        return sorted(out)
    if only in (None, "dolma"):
        yield from parquet_items("dolma", [p for p in ls(J("dolma-speech")) if "/english/" not in p],
                                 lambda r, p: os.path.basename(os.path.dirname(p)), lambda r: r.get("sentence"),
                                 lambda r: r.get("english"), lambda r: r.get("speaker_id"))
    if only in (None, "hawrami"):
        yield from parquet_items("hawrami", ls(J("hawrami-speech")), lambda r, p: "hawrami", lambda r: r.get("sentence"),
                                 spk_of=lambda r: r.get("speaker_id"))
    if only in (None, "zazaki"):   # the latest reviewed release only (the others repeat it)
        z = [p for p in ls(J("zazaki-genc")) if "reviewed_20260719_u_20261011" in p]
        yield from parquet_items("zazaki", z, lambda r, p: "zazaki", lambda r: r.get("text"),
                                 spk_of=lambda r: r.get("speaker_id"), id_of=lambda r, n: r.get("sample_id") or n)
    if only in (None, "cordi"):
        yield from parquet_items("cordi", ls(J("cordi")), lambda r, p: CORDI_GROUP.get(r.get("Dialect"), r.get("Dialect") or "unknown"),
                                 lambda r: r.get("transcription"), spk_of=cordi_speaker,
                                 id_of=lambda r, n: f'{r.get("Title_ckb_latn")}-e{r.get("Episode")}-{os.path.splitext(n)[0]}')
    if only in (None, "wowa"):
        for z in ls(J("wowa"), r"\.zip$"):
            v = re.sub(r"^wowa_iran_|__sources-wav\.zip$", "", os.path.basename(z))
            with zipfile.ZipFile(z) as zf:
                for info in zf.infolist():
                    n = info.filename
                    if not n.lower().endswith(".wav"): continue
                    with zf.open(n) as f: head = f.read(1 << 16)
                    letter = re.search(r"_([A-Za-z0-9]+)\.wav$", n).group(1)
                    yield {"coll": "wowa", "group": slug(v), "id": "text-" + slug(letter), "zip": z, "member": n,
                           "ext": ".wav", "dur": wav_seconds(head, info.file_size) or 0, "text": "", "trans": "", "ipa": "",
                           "speaker": "", "gender": "", "src": os.path.relpath(z, A) + ":" + n}

# ---------------------------------------------------------------- measuring
def decode(path, seconds=None, rate=16000):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-t", str(seconds)] if seconds else []) + ["-ac", "1", "-ar", str(rate), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype=np.float32)

def hum(x, rate=16000):
    """(base frequency 50/60 or 0, how far the hum stands above its surroundings in dB, overtones to notch)"""
    n = 1 << 15                                    # 2 s windows: 0.5 Hz resolution
    if len(x) < rate: return 0, 0.0, []
    if len(x) < n: x = np.pad(x, (0, n - len(x)))
    P = np.mean([np.abs(np.fft.rfft(x[i:i + n] * np.hanning(n))) ** 2 for i in range(0, len(x) - n + 1, n // 2)], axis=0)
    f = np.fft.rfftfreq(n, 1 / rate)
    def harm(h):
        pk = P[(f > h - 1) & (f < h + 1)].max()
        nb = np.median(P[((f > h - 10) & (f < h - 3)) | ((f > h + 3) & (f < h + 10))])
        return 10 * np.log10((pk + 1e-20) / (nb + 1e-20))
    score = lambda base: float(np.mean(sorted(harm(base * k) for k in range(1, 7))[-3:]))
    s50, s60 = score(50), score(60)
    ctrl = max(score(b) for b in (41.5, 44.5, 47, 53, 55.5, 57.5, 63, 66.5))
    base, s = (50, s50) if s50 >= s60 else (60, s60)
    if s < 7 or s - ctrl < 3: return 0, s, []
    return base, s, [k for k in range(1, 21) if base * k <= 1000 and harm(base * k) >= 4]

def snr(x, rate=16000):
    """speech level (95th percentile of 30 ms frames) minus noise floor (10th percentile), in dB"""
    w = int(rate * .03); m = len(x) // w
    if m < 10: return 0.0
    e = 10 * np.log10(np.mean(x[:m * w].reshape(m, w) ** 2, axis=1) + 1e-12)
    return float(np.percentile(e, 95) - np.percentile(e, 10))

# ---------------------------------------------------------------- cleaning one recording
def out_path(it, flac):
    return os.path.join(FLAC if flac else WEB, it["coll"], it["group"], it["id"] + (".flac" if flac else ".mp3"))

def clean(item, flac=False, declick=False):
    out = out_path(item, flac); os.makedirs(os.path.dirname(out), exist_ok=True)
    src = os.path.join(TMP, f'{item["coll"]}-{item["group"]}-{item["id"]}{item["ext"]}')
    if "zip" in item:
        with zipfile.ZipFile(item["zip"]) as zf, zf.open(item["member"]) as fi, open(src, "wb") as fo:
            while True:
                b = fi.read(1 << 22)
                if not b: break
                fo.write(b)
    else:
        with open(src, "wb") as f: f.write(item["bytes"])
    try:
        x = decode(src, 120); h, hs, ks = hum(x); s0 = snr(x)
        chain = ["highpass=f=70:poles=2"]
        chain += [f"bandreject=f={h * k}:width_type=h:width=3" for k in ks]
        if s0 < 45: chain += ["afftdn=nr=10:nf=-42:tn=1"]
        if declick: chain.insert(0, "adeclick=w=55:o=75")
        chain += ["loudnorm=I=-18:TP=-1.5:LRA=11"]
        enc = ["-ar", "48000", "-sample_fmt", "s16", "-c:a", "flac"] if flac else ["-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k"]
        tmp_out = out + ".part"
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", ",".join(chain), "-ac", "1"] + enc +
                           ["-f", "flac" if flac else "mp3", tmp_out], capture_output=True, text=True)
        if r.returncode: return {**meta(item), "status": "failed: " + r.stderr.strip()[:200]}
        os.replace(tmp_out, out)
        y = decode(out, 120); h2, hs2, _ = hum(y)
        return {**meta(item), "file": os.path.relpath(out, A), "hum_hz": h, "hum_db_before": round(hs, 1), "hum_db_after": round(hs2, 1),
                "snr_before": round(s0, 1), "snr_after": round(snr(y), 1), "filters": ",".join(chain), "status": "ok"}
    finally:
        os.remove(src)

def meta(it):
    return {k: it[k] for k in ("coll", "group", "id", "text", "trans", "ipa", "speaker", "gender", "src", "kept")} | \
           {"dur": round(it["dur"], 2), "licence": LIC[it["coll"]]}

# ---------------------------------------------------------------- main
KEYS = ["coll", "group", "id", "file", "dur", "kept", "text", "trans", "ipa", "speaker", "gender", "hum_hz", "hum_db_before",
        "hum_db_after", "snr_before", "snr_after", "status", "licence", "src", "filters"]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--only"); ap.add_argument("--limit", type=int)
    ap.add_argument("--jobs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    ap.add_argument("--flac", action="store_true"); ap.add_argument("--declick", action="store_true"); ap.add_argument("--redo", action="store_true")
    a = ap.parse_args(); os.makedirs(TMP, exist_ok=True)
    # first pass: durations of every recording, by group (no audio kept in memory)
    durs = {}
    for it in collections(a.only):
        durs.setdefault((it["coll"], it["group"]), []).append((it["dur"], it["id"]))
    keep = {}
    for k, v in durs.items():
        if len(v) == 1: keep[k] = {v[0][1]: "single"}
        elif any(d > MIN_SEC for d, _ in v): keep[k] = {i: "longer than 10 s" for d, i in v if d > MIN_SEC}
        else: keep[k] = {max(v)[1]: "longest-only"}
    print("groups:", len(durs), "| recordings:", sum(map(len, durs.values())), "| to keep:", sum(map(len, keep.values())), flush=True)
    prev = {}
    if os.path.exists(INDEX):
        with open(INDEX) as f:
            prev = {(r["coll"], r["group"], r["id"]): r for r in csv.DictReader(f, delimiter="\t")}
    rows, taken, done = [], {}, 0
    with ProcessPoolExecutor(a.jobs) as ex:
        futs = []
        for it in collections(a.only):
            k = (it["coll"], it["group"]); why = keep[k].get(it["id"])
            if not why or (a.limit and taken.get(k, 0) >= a.limit): continue
            taken[k] = taken.get(k, 0) + 1; it["kept"] = why
            p = prev.get((it["coll"], it["group"], it["id"]))
            if not a.redo and p and p.get("status") == "ok" and os.path.exists(out_path(it, a.flac)):
                rows.append(p | {"kept": why}); continue
            futs.append(ex.submit(clean, it, a.flac, a.declick))
            if len(futs) >= a.jobs * 2:
                rows += [f.result() for f in futs]; done += len(futs); futs = []; print("  cleaned", done, flush=True)
        rows += [f.result() for f in futs]
    mine = {(r["coll"], r["group"], r["id"]) for r in rows}
    if os.path.exists(INDEX):   # read again: another collection may have been run meanwhile
        with open(INDEX) as f:
            prev = {(r["coll"], r["group"], r["id"]): r for r in csv.DictReader(f, delimiter="\t")}
    old = [r for k, r in prev.items() if k not in mine and (a.only and r["coll"] != a.only)]
    with open(INDEX, "w", newline="") as f:
        w = csv.DictWriter(f, KEYS, delimiter="\t", extrasaction="ignore"); w.writeheader(); w.writerows(old + rows)
    ok = [r for r in rows if r.get("status") == "ok"]
    print(f"cleaned {len(ok)} of {len(rows)}; hum found in {sum(1 for r in ok if int(r['hum_hz']))};",
          "median SNR", np.median([float(r["snr_before"]) for r in ok] or [0]), "→", np.median([float(r["snr_after"]) for r in ok] or [0]), "dB")
    for r in rows:
        if r.get("status") != "ok": print("  FAILED", r["coll"], r["group"], r["id"], r.get("status"))
    for k, v in sorted(durs.items()):
        print(f"  {k[0]}/{k[1]}: {len(v)} recordings, kept {len(keep[k])} ({', '.join(sorted(set(keep[k].values())))})")

if __name__ == "__main__":
    main()
