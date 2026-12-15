#!/usr/bin/env python3
"""Build the public dialect glossary: every word read from the dialect books, grouped by meaning.

Input : data/dialect-areas.csv (where each dialect is spoken, per Wikipedia; places matched in GeoNames),
        raw/dialects/words-BOOK.csv (readers; BOOK-opus = image readings), the book table of
        scripts/dialect_concepts.py, data/dialect-places.csv (+ raw/geonames-IR.zip for coordinates),
        data/dialect-books.csv (titles, page offsets).
Output: data/glossary/wotd.json    the 200 words of the day (home page)
        data/glossary/index.json   dialects (with map points), categories, meanings
                                    [id, Persian meaning, category, dialects, forms, [dialect numbers]]
        data/glossary/m/XX.json     the forms of each meaning, sharded by the first two hex digits
                                    of the meaning id (md5 of the Persian meaning: stable across builds,
                                    so comment threads stay attached to their word)
        data/glossary/d/N.json      the words of dialect N; data/glossary/search.json  meanings + forms for search
        data/glossary/table.json    forms of the meanings shared by 2+ dialects, by dialect number
        data/glossary.steps.tsv     counts per word list
        ../../js/dialect-links.js   atlas people id -> dialects, for the people pages of the atlas

The meaning of an entry is the first clause of its definition (examples and second senses cut off,
as in dialect_concepts.py), in Persian. Entries whose meaning is longer than 5 words keep it as a note
but are filed under their first 5 words. Each form carries how it was checked:
  image  read from the page image by Opus (words-BOOK-opus)
  both   OCR, and the Latin and Persian-script spellings agree (consonant check)
  ocr    OCR only, not checked
  fixed  OCR misreading corrected in the model review (data/glossary-review.tsv; original kept as o)
  doubt  the model review could not tell
Forms the review marked "drop" (OCR garbage, definition fragments, wrong meaning) are left out.
Categories are assigned by keywords in the Persian meaning (CATS below); the rest are "other".

Usage (from research/pre-iranian-layers): python3 scripts/build_glossary.py
"""
import csv, hashlib, io, json, os, re, sys, zipfile, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dialect_concepts as D

BOOKS = dict(D.BOOKS)
BOOKS["aligudarz"] = ("Aligudarzi", None, "dialect_word", "gloss", "exact", None)
BOOKS["rabor-opus"] = ("Rabori", None, "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/mahallat"] = ("Mahallati (Raji)", "mahallat", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/naraq"] = ("Naraqi (old)", "naraq", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/bijgan"] = ("Bijgani", "bijgan", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/nashalj"] = ("Nashalji (Raji)", "nashalj", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/qalhar"] = ("Qalhari (Raji)", "qalhar", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/delijan"] = ("Delijani (Raji)", "delijan", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/varan"] = ("Varani (Raji)", "varan", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/zar"] = ("Zari (Raji)", "zar", "form", "gloss", "exact", "persian_form")
BOOKS["kashan-mahallat-opus/meymeh"] = ("Meymei (Raji)", "meymeh", "form", "gloss", "exact", "persian_form")
BOOKS["isfahan-opus"] = ("Isfahani", None, "form", "gloss", "exact", "persian_form")
BOOKS["khur-opus"] = ("Khuri", None, "form", "gloss", "exact", "persian_form")
BOOKS["qaen-opus"] = ("Qaeni", None, "form", "gloss", "exact", "persian_form")
BOOKS["gughar-opus"] = ("Gughari", None, "form", "gloss", "exact", "persian_form")
BOOKS["baft-opus"] = ("Bafti", None, "form", "gloss", "exact", "persian_form")
BOOKS["sari-opus"] = ("Sari (Mazandarani)", None, "form", "gloss", "exact", "persian_form")
BOOKS["mazandarani-wordlist-opus"] = ("Mazandarani", None, "form", "gloss", "exact", "persian_form")
BOOKS["qasran-opus"] = ("Qasrani", None, "form", "gloss", "exact", "persian_form")
BOOKS["kurdish-mahabad-opus"] = ("Kurdish (Mahabad)", None, "form", "gloss", "exact", "persian_form")
BOOKS["raji-opus"] = ("Raji (Hanjan)", None, "form", "gloss", "exact", "persian_form")
BOOKS["sabzevar-opus"] = ("Sabzevari", None, "form", "gloss", "exact", "persian_form")
BOOKS["khansari-opus"] = ("Khansari", None, "form", "gloss", "exact", "persian_form")
BOOKS["kelardasht-opus"] = ("Kelardashti", None, "form", "gloss", "exact", "persian_form")
BOOKS["taleshi-khoshabar-opus/khoshabar"] = ("Taleshi (Khoshabar)", "khoshabar", "form", "gloss", "exact", "persian_form")
BOOKS["taleshi-khoshabar-opus/astara"] = ("Taleshi (Astara)", "astara", "form", "gloss", "exact", "persian_form")
BOOKS["taleshi-khoshabar-opus/masal"] = ("Taleshi (Masal)", "masal", "form", "gloss", "exact", "persian_form")
BOOKS["taleshi-khoshabar-opus/asalem"] = ("Taleshi (Asalem)", "asalem", "form", "gloss", "exact", "persian_form")
BOOKS["esfarayen-opus"] = ("Esfarayeni", None, "form", "gloss", "exact", "persian_form")
BOOKS["kavir-opus"] = ("Arani-Bidgoli", None, "form", "gloss", "exact", "persian_form")
BOOKS["hazaragi-opus"] = ("Hazaragi", None, "form", "gloss", "exact", "persian_form")
BOOKS["birjand-opus"] = ("Birjandi", None, "form", "gloss", "exact", "persian_form")
BOOKS.pop("bakhtiari-nab", None)          # columns misaligned in the source
# books first read by OCR, read again from the page images in Dec 2026: same dialect names, same order
REREAD = ("gurkani", "davani", "zarqan", "bakhtiari-chaharlang", "borujerdi", "boyerahmad", "kalhori", "jiroft-kahnuj", "aligudarz")
def _reread(k):
    return k in REREAD and os.path.exists("raw/dialects/words-%s-opus.csv" % k)
BOOKS = {(k + "-opus" if _reread(k) else k): ((v[0], None, "form", "gloss", "exact", "persian_form") if _reread(k) else v)
         for k, v in BOOKS.items()}

CATS = [  # (id, English, Persian, keywords: a meaning goes to the first category with a keyword in it)
    ("body", "Body", "تن", "سر چشم گوش دهان دندان زبان لب بینی دماغ دست پا انگشت ناخن مو گیس ریش سبیل پوست خون استخوان دل قلب شکم کمر پشت گردن گلو سینه زانو پاشنه شانه بازو آرنج ران ساق صورت پیشانی ابرو مژه چانه گونه فک آرواره ناف جگر کبد کلیه روده معده مغز رگ عرق اشک آب‌دهان تف"),
    ("people", "People and kin", "مردم و خویشان", "پدر مادر برادر خواهر پسر دختر زن شوهر عمو دایی خاله عمه نوه بچه کودک نوزاد عروس داماد مرد پیرمرد پیرزن خویش فامیل همسایه مهمان ارباب نوکر چوپان کشاورز"),
    ("animals", "Animals", "جانوران", "گاو گوسفند بز بزغاله بره میش قوچ اسب الاغ خر استر شتر سگ گربه موش مار عقرب ملخ مگس پشه زنبور مورچه کرم پرنده مرغ خروس جوجه کبوتر گنجشک کلاغ عقاب شاهین جغد ماهی قورباغه لاک‌پشت روباه گرگ شغال خرگوش آهو پلنگ خرس سوسک شپش کک کنه حشره"),
    ("plants", "Plants", "گیاهان", "درخت گیاه علف بوته گل برگ ریشه شاخه تنه میوه دانه تخم خرما نخل بادام انجیر انار انگور سیب گندم جو برنج ذرت عدس نخود لوبیا پیاز سیر کدو خیار هندوانه خربزه طالبی بلوط بنه کنار گز خار نی"),
    ("food", "Food and drink", "خوراک", "نان آش غذا خوراک گوشت شیر ماست دوغ پنیر کره روغن تخم‌مرغ شکر قند نمک ادویه حلوا شیرینی چای آبگوشت کشک خرما"),
    ("home", "House and tools", "خانه و ابزار", "خانه اتاق در دیوار سقف بام پنجره حیاط تنور اجاق دیگ کاسه بشقاب کوزه سبو مشک کیسه جوال طناب ریسمان بیل داس تبر چاقو کارد سوزن نخ فرش قالی گلیم لحاف بالش گهواره چراغ کلید قفل جارو غربال الک آسیاب"),
    ("clothes", "Clothes", "پوشاک", "لباس پیراهن شلوار کفش کلاه چادر روسری دستمال جوراب کمربند قبا عبا"),
    ("nature", "Land, water, sky", "زمین و آسمان", "آب زمین خاک سنگ کوه تپه دره رود رودخانه چشمه چاه دریا باران برف تگرگ باد ابر آسمان خورشید آفتاب ماه ستاره آتش دود گرد غبار گل‌ولای سیل جنگل بیابان صحرا دشت مزرعه باغ راه جاده"),
    ("time", "Time", "زمان", "روز شب صبح ظهر عصر غروب سحر امروز دیروز فردا پس‌فردا سال ماه هفته بهار تابستان پاییز زمستان وقت"),
    ("qualities", "Qualities and colours", "ویژگی‌ها و رنگ‌ها", "سرخ قرمز سیاه سفید زرد سبز آبی کبود رنگ بزرگ کوچک دراز کوتاه بلند پهن باریک کلفت نازک تلخ شور شیرین ترش گرم سرد داغ خشک تر خیس نو کهنه پیر جوان خوب بد زیبا زشت چاق لاغر کج راست تیز کند سنگین سبک"),
]
VERB = re.compile(r"(دن|تن|یدن)$")

def mid(key):
    return hashlib.md5(key.encode("utf8")).hexdigest()[:10]

def category(key):
    words = key.split()
    for cid, _, _, kw in CATS:
        if any(w in kw.split() for w in words):
            return cid
    if words and VERB.search(words[-1]):
        return "actions"
    return "other"

def places():
    geo, byname = {}, {}
    norm = lambda s: re.sub(r"[^a-z]", "", s.lower().replace("-e ", "").replace("-ye ", ""))
    for cc in ("IR", "AF"):                       # Iran, and Afghanistan for Hazaragi
        with zipfile.ZipFile("raw/geonames-%s.zip" % cc) as z:
            for line in io.TextIOWrapper(z.open("%s.txt" % cc), encoding="utf8"):
                c = line.split("\t")
                geo[c[0]] = (round(float(c[4]), 4), round(float(c[5]), 4))
                if c[6] == "P" and cc == "IR":
                    for nm in {c[1], c[2]} | set(c[3].split(",")):
                        byname.setdefault((norm(nm), c[10]), []).append((int(c[14] or 0), c[0], c[2]))
    areas = {}
    for r in csv.DictReader(open("data/dialect-areas.csv", encoding="utf8")):
        pts = []
        for p in r["places"].split(";"):
            nm, a = p.split("|")
            hit = max(byname.get((norm(nm), a), [(0, None, None)]))
            if hit[1]:
                pts.append([geo[hit[1]][0], geo[hit[1]][1], nm])
            else:
                print("area place not in GeoNames:", r["dialect"], nm)
        areas[r["dialect"]] = dict(area=pts, area_source=r["source"], area_scope=r["scope"])
    out = {}
    for r in csv.DictReader(open("data/dialect-places.csv", encoding="utf8")):
        lat, lon = geo.get(r["geonames_id"], (None, None))
        out[r["dialect"]] = dict(place=r["place_label"], lat=lat, lon=lon, precision=r["precision"],
                                 geonames=r["geonames_id"], note=r["note"], group=r.get("group", ""),
                                 people=r.get("people", ""), **areas.get(r["dialect"], {}))
    return out

def main():
    meta = {r["file"]: r for r in csv.DictReader(open("data/dialect-books.csv", encoding="utf8"))}
    pl = places()
    review = {}
    if os.path.exists("data/glossary-review.tsv"):
        for r in csv.DictReader(open("data/glossary-review.tsv", encoding="utf8"), delimiter="\t"):
            review[(r["meaning_id"], r["dialect"], r["form"])] = r
    dropped = 0
    meanings = collections.defaultdict(list)
    dialects, steps = [], []
    for key, (label, which, ff, mf, mode, sw) in BOOKS.items():
        src = key.split("/")[0]
        book = src.replace("-opus", "")
        if not os.path.exists("raw/dialects/words-%s.csv" % src):   # a book still being read
            print("skipped (no word list yet):", key); continue
        rows = list(csv.DictReader(open("raw/dialects/words-%s.csv" % src, encoding="utf8")))
        if which:
            rows = [r for r in rows if r.get("form_on_line") == which]
        kept = 0
        seen = set()
        for r in rows:
            form = re.sub("[\u200e\u200f\u202a-\u202e\ufeff]", "", r.get(ff) or "").strip()
            # a plain ? is the glottal stop as OCR and some readers wrote it; [?] marks an unreadable letter
            form = form.replace("[?]", "\0").replace("?", "ʔ").replace("\0", "[?]")
            if len(form) < 2 or not re.search(r"[A-Za-z؀-ۿ]", form):
                continue
            cl = D.clauses(r.get(mf))
            if not cl:
                continue
            k = re.sub(r"\s+", " ", D.norm_fa(cl[0])).strip()
            k_old = k                                                             # review ids were made before the cleaning below
            k = re.sub(r"^[^\u0621-\u06FF]+|[^\u0621-\u06FF)]+$", "", k).strip()   # OCR symbols around the meaning
            if mode == "start":
                k = " ".join(k.split()[:-1]) or k
            if not k or (k, form) in seen:
                continue
            seen.add((k, form))
            script = D.script_of(r, sw) if sw else (r.get("persian_form") or "")
            if src.endswith("-opus"):
                check = "image"
            elif sw and D.agree(D.norm_lat(form), script):
                check = "both"
            else:
                check = "ocr"
            words = k.split()
            note = k if len(words) > 5 else ""
            k = " ".join(words[:5])
            orig = ""
            if mode == "start":
                k_old = " ".join(k_old.split()[:-1]) or k_old
            rv = review.get((mid(k), label, form)) or review.get((mid(" ".join(k_old.split()[:5])), label, form))
            if rv and rv["decision"] == "drop":
                dropped += 1; continue
            if rv and rv["decision"] == "fix" and rv["new_form"].strip():
                orig, form, check = form, rv["new_form"].strip().replace("[?]", "\0").replace("?", "ʔ").replace("\0", "[?]"), "fixed"
            if rv and rv["decision"] == "doubt":
                check = "doubt"
            meanings[k].append(dict(d=label, f=form, o=orig, s=re.sub("[\u200e\u200f]", "", script or "").strip(), b=book,
                                    p=r.get("printed_page") or "", pp=r.get("pdf_page") or "",
                                    c=check, n=note))
            kept += 1
        dialects.append(dict(id=label, book=book, title=meta.get(book, {}).get("title", ""),
                             author=meta.get(book, {}).get("author", ""), year=meta.get(book, {}).get("year", ""),
                             entries=kept, **pl.get(label, {})))
        steps.append((label, book, len(rows), kept))

    os.makedirs("data/glossary/m", exist_ok=True)
    for f in os.listdir("data/glossary/m"):
        os.remove(os.path.join("data/glossary/m", f))
    shards = collections.defaultdict(dict)
    index = []
    dix = {d["id"]: n for n, d in enumerate(dialects)}
    for k, forms in meanings.items():
        i = mid(k)
        nd = len({x["d"] for x in forms})
        shards[i[:2]][i] = dict(fa=k, cat=category(k), forms=forms)
        index.append([i, k, category(k), nd, len(forms), sorted({dix[x["d"]] for x in forms})])
    index.sort(key=lambda x: (-x[3], -x[4], x[1]))
    for s, d in shards.items():
        json.dump(d, open("data/glossary/m/%s.json" % s, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    # compact table of the meanings shared by two or more dialects: {id: {dialect number: "form / form"}}
    table = {}
    for k, forms in meanings.items():
        if len({x["d"] for x in forms}) > 1:
            row = collections.defaultdict(list)
            for x in forms:
                if x["f"] not in row[dix[x["d"]]]:
                    row[dix[x["d"]]].append(x["f"])
            table[mid(k)] = {str(d): " / ".join(v) for d, v in row.items()}
    # one file per dialect: [meaning id, meaning, form, how read], by Persian meaning
    os.makedirs("data/glossary/d", exist_ok=True)
    per = collections.defaultdict(list)
    pair = collections.Counter()
    for k, forms in meanings.items():
        ds = sorted({dix[x["d"]] for x in forms})
        for a in ds:
            for b in ds:
                if a != b:
                    pair[(a, b)] += 1
        for x in forms:
            per[dix[x["d"]]].append([mid(k), k, x["f"], x["c"]])
    for n, d in enumerate(dialects):
        rows = sorted(per[n], key=lambda r: r[1])
        json.dump(rows, open("data/glossary/d/%d.json" % n, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
        d["checked"] = sum(1 for r in rows if r[3] in ("image", "both", "fixed"))
        d["shared"] = {str(b): c for (a, b), c in sorted(pair.items(), key=lambda x: -x[1]) if a == n}
    # search list: [id, meaning, all forms in lower case]
    json.dump([[mid(k), k, " ".join(sorted({x["f"].lower() for x in forms}))] for k, forms in meanings.items()],
              open("data/glossary/search.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    # links from the atlas peoples to the glossary (js/dialect-links.js, loaded by explore.html)
    links = collections.defaultdict(list)
    for d in dialects:
        for p in filter(None, (d.get("people") or "").split(";")):
            links[p].append(d["id"])
    with open("../../js/dialect-links.js", "w", encoding="utf8") as f:
        f.write("/* Generated by research/pre-iranian-layers/scripts/build_glossary.py: atlas people id -> glossary dialects */\n")
        f.write("window.HV_PEOPLE_DIALECTS = " + json.dumps(links, ensure_ascii=False) + ";\n")
    json.dump(table, open("data/glossary/table.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    cats = [dict(id=c[0], en=c[1], fa=c[2]) for c in CATS] + [dict(id="actions", en="Actions", fa="کارها"),
                                                              dict(id="other", en="Other", fa="دیگر")]
    json.dump(dict(dialects=dialects, categories=cats, meanings=index), open("data/glossary/index.json", "w", encoding="utf8"),
              ensure_ascii=False, separators=(",", ":"))
    # word of the day for the home page (js/home-word.js): the same 200 meanings, in the same order, as the
    # glossary home (js/glossary.js), so both pages show the same word on the same day
    cat = {c["id"]: c for c in cats}
    wotd = [[x[0], x[1], cat[x[2]]["en"], cat[x[2]]["fa"], x[3],
             [[dialects[int(i)]["id"], f] for i, f in table.get(x[0], {}).items()][:10]]
            for x in [x for x in index if x[3] >= 3][:200]]
    json.dump(wotd, open("data/glossary/wotd.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    with open("data/glossary.steps.tsv", "w", encoding="utf8") as f:
        f.write("dialect\tbook\trows_read\tforms_kept\n")
        for s in steps:
            f.write("\t".join(map(str, s)) + "\n")
    c = collections.Counter(x[2] for x in index)
    print("review: %d dropped" % dropped)
    print("%d meanings, %d forms, %d dialects; shared by 2+ dialects: %d" % (
        len(index), sum(x[4] for x in index), len(dialects), sum(1 for x in index if x[3] > 1)))
    print(dict(c))

if __name__ == "__main__":
    main()
