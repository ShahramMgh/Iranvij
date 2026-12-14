#!/usr/bin/env python3
"""Read the derivation charts of Ali Nourai's «مسیر اشتقاق لغات فارسی» from the PDF's drawing.

Each word is a beige panel holding boxes (one per stage: Indo-European, Avestan, Pahlavi,
Persian, Latin…) joined by grey arrows. The drawing gives the boxes, the arrows and the Latin
text exactly; the Persian text layer is broken (reversed, unmapped glyphs), so the Persian is
read from the page images afterwards (raw/etymology/nourai/read/pNNN.json).

    python3 scripts/nourai_extract.py [FIRST LAST]   ->  raw/etymology/nourai/skel/pNNN.json

A skeleton entry: {page, panel, head (the headword panel's box), gloss_en (the English word
after «هم:»), boxes: [{id, label, lines: [{text, size}], sources, bbox}], edges: [[from, to]]}.
"""
import json, os, re, sys
import pdfplumber

PDF = "raw/etymology/nourai.pdf"
OUT = "raw/etymology/nourai/skel"
BEIGE = (1.0, 0.945098, 0.815686)
GREY = (0.352941, 0.352941, 0.352941)

def near(a, b, t=1.0):
    return abs(a - b) <= t

def bbox(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]

def inside(b, x, y, pad=0.5):
    return b[0] - pad <= x <= b[2] + pad and b[1] - pad <= y <= b[3] + pad

def latin(s):
    return not re.search(r"[؀-ۿﭐ-﻿]|\(cid:\d+\)", s)

def page(pdf, n):
    pg = pdf.pages[n - 1]
    curves = pg.curves
    panels, boxes, heads, whites, bends = [], [], [], [], []
    for c in curves:
        b = bbox(c["pts"])
        col = c.get("non_stroking_color")
        if c.get("fill") and col and tuple(round(v, 6) for v in col) == BEIGE:
            panels.append(b)
        elif c.get("fill") and col and tuple(round(v, 6) for v in col) == (1.0, 1.0, 1.0) and len(c["pts"]) >= 8:
            whites.append(b)
        elif len(c["pts"]) == 2:
            bends.append((tuple(c["pts"][0]), tuple(c["pts"][1])))
        elif c.get("fill") and col and tuple(round(v, 6) for v in col) == GREY and len(c["pts"]) <= 5:
            heads.append(c["pts"])
        elif not c.get("fill") and len(c["pts"]) >= 8:
            boxes.append(b)
    # the stroked outline of a panel is drawn again: drop boxes equal to a panel, and the headword panels
    def same(a, b): return all(near(x, y, 1.5) for x, y in zip(a, b))
    boxes = [b for b in boxes if not any(same(b, p) for p in panels)]
    uniq = []
    for b in boxes:
        if not any(same(b, u) for u in uniq): uniq.append(b)
    boxes = uniq
    words = pg.extract_words(keep_blank_chars=True, use_text_flow=False, extra_attrs=["fontname", "size"])
    # grey segments: thin rects and lines
    segs = []
    for r in pg.rects:
        col = r.get("non_stroking_color")
        if col and tuple(round(v, 6) for v in col) == GREY:
            if r["width"] >= r["height"]:
                y = (r["top"] + r["bottom"]) / 2; segs.append(((r["x0"], y), (r["x1"], y)))
            else:
                x = (r["x0"] + r["x1"]) / 2; segs.append(((x, r["top"]), (x, r["bottom"])))
    for l in pg.lines:
        segs.append(((l["x0"], l["top"]), (l["x1"], l["bottom"])))
        segs.append(((l["x0"], l["bottom"]), (l["x1"], l["top"])))   # direction unknown: keep both diagonals' ends
    segs += bends
    entries = []
    def region(P, id0):
        inner = [b for b in boxes if b[0] >= P[0] - 1 and b[2] <= P[2] + 1 and b[1] >= P[1] - 1 and b[3] <= P[3] + 1 and not same(b, P)]
        bx = []
        for i, b in enumerate(sorted(inner, key=lambda b: (b[0], b[1]))):
            lab = [w for w in words if b[0] - 2 <= w["x0"] <= b[2] and b[1] - 12 <= w["top"] < b[1] - 0.5 and 6.5 <= w["size"] <= 7.5]
            inw = [w for w in words if inside(b, (w["x0"] + w["x1"]) / 2, (w["top"] + w["bottom"]) / 2)]
            below = [w for w in words if b[0] - 4 <= w["x0"] and w["x1"] <= b[2] + 30 and b[3] - 0.5 <= w["top"] <= b[3] + 9 and w["size"] <= 5.8]
            lines = []
            for w in sorted(inw, key=lambda w: (round(w["top"] / 2), w["x0"])):
                if w["size"] <= 5.8: continue
                t = w["text"].strip()
                if t and latin(t): lines.append({"text": t, "size": round(w["size"], 1), "x": round(w["x0"]), "y": round(w["top"])})
            src = " ".join(w["text"].strip() for w in sorted([w for w in inw if w["size"] <= 5.8] + below, key=lambda w: (w["top"], w["x0"])) if latin(w["text"]))
            label = " ".join(w["text"].strip() for w in sorted(lab, key=lambda w: (w["top"], w["x0"])))
            if label in ("Indo-", "Indo"): label = "Indo-European"
            bx.append({"id": id0 + i, "label": label,
                       "lines": lines, "sources": re.sub(r"\s+", " ", src).strip(), "bbox": [round(v, 1) for v in b],
                       "persian_glyphs": any(not latin(w["text"]) for w in inw)})
        # arrows: walk back from each head along grey segments to the box it starts from
        edges = []
        for h in heads:
            hb = bbox(h)
            if not inside(P, hb[0], hb[1], 2): continue
            tip = (hb[2], (hb[1] + hb[3]) / 2)
            tgt = [b for b in bx if near(b["bbox"][0], tip[0], 3) and b["bbox"][1] - 1 <= tip[1] <= b["bbox"][3] + 1]
            if not tgt: continue
            pt, seen, src = (hb[0], tip[1]), set(), None
            for _ in range(12):
                s = [b for b in bx if near(b["bbox"][2], pt[0], 4) and b["bbox"][1] - 1 <= pt[1] <= b["bbox"][3] + 1 and b is not tgt[0]]
                if s: src = s[0]; break
                nxt = None
                for k, (a, c) in enumerate(segs):
                    if k in seen: continue
                    for e1, e2 in ((a, c), (c, a)):
                        if near(e1[0], pt[0], 2.5) and near(e1[1], pt[1], 2.5):
                            nxt = (k, e2); break
                    if nxt: break
                if not nxt: break
                seen.add(nxt[0]); pt = nxt[1]
            if src: edges.append([src["id"], tgt[0]["id"]])
        return bx, edges
    for P in sorted(panels, key=lambda b: b[1]):
        # the headword panel: the white rounded box to the right, same height
        hd = [b for b in whites if b[2] > P[2] + 5 and b[0] > P[0] + 50 and near(b[1], P[1], 3) and near(b[3], P[3], 3)]
        bx, edges = region(P, 0)
        # white sub-charts hanging under the panel: related chains, often with no Persian word ("?")
        subs = [b for b in whites if b[0] >= P[0] - 1 and b[2] <= P[2] + 1 and P[3] - 3 <= b[1] <= P[3] + 20 and b[2] - b[0] > 100]
        for k, S in enumerate(sorted(subs, key=lambda b: b[1])):
            sb, se = region(S, 100 + 20 * k)
            for b in sb: b["sub"] = k + 1
            bx += sb; edges += se
        hw = hd[0] if hd else None
        gl = ""
        if hw:
            g = [w["text"].strip() for w in words if inside(hw, (w["x0"] + w["x1"]) / 2, (w["top"] + w["bottom"]) / 2) and latin(w["text"]) and w["text"].strip()]
            gl = " ".join(g)
        entries.append({"page": n, "panel": [round(v, 1) for v in P], "head": [round(v, 1) for v in hw] if hw else None,
                        "gloss_en": gl, "boxes": bx, "edges": sorted(set(map(tuple, edges)))})
    # cross-references: lines «رجوع شود به» outside any panel (Persian only, read from the image)
    return {"page": n, "printed": None, "entries": entries}

def main(a):
    pdf = pdfplumber.open(PDF)
    first, last = (int(a[0]), int(a[1])) if len(a) == 2 else (1, len(pdf.pages))
    os.makedirs(OUT, exist_ok=True)
    tot = 0
    for n in range(first, last + 1):
        d = page(pdf, n)
        tot += len(d["entries"])
        f = os.path.join(OUT, "p%03d.json" % n)
        json.dump(d, open(f + ".tmp", "w"), ensure_ascii=False, indent=1); os.replace(f + ".tmp", f)
    print("pages %d-%d: %d charts" % (first, last, tot))

if __name__ == "__main__":
    main(sys.argv[1:])
