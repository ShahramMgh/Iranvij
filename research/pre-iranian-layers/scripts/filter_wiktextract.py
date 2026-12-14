#!/usr/bin/env python3
"""Keep the Wiktionary entries of the languages this study needs, from the full Wiktextract dump.

Input : the Wiktextract dump of English Wiktionary on standard input (one JSON object per line),
        https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz ; Wiktionary licence CC BY-SA 4.0
Output: raw/wiktextract-iran.jsonl.gz on standard output path given as argument: for each entry,
        word, language code, part of speech, Arabic-script forms, etymology text, the etymology
        templates (source language codes), categories and up to three glosses.

Usage: curl -sL <dump url> | gunzip | python3 scripts/filter_wiktextract.py raw/wiktextract-iran.jsonl.gz
"""
import gzip, json, sys

LANGS = {
    # explaining languages: Persian and the local Iranian languages
    "fa", "fa-cls", "prs", "tg", "lrc", "luz", "bqi", "lki", "sdh", "ckb", "kmr", "ku", "hac", "zza",
    "glk", "mzn", "tly", "bal", "lrl", "bsg", "kzr",
    # contact languages
    "ar", "acm", "afb", "acw", "arz", "apc", "az", "azb", "tr", "ota", "qxq", "trk-oat", "xco", "chg",
    "arc", "syc", "myz", "aii", "tmr", "jpa", "hy", "xcl", "grc", "el", "en", "fr", "ru",
    # older Iranian and ancient languages of the region
    "peo", "pal", "xpr", "ae", "xsc", "ira-pro", "iir-pro", "ine-pro", "elx", "sux", "akk", "xhu", "xur",
    "xmn",
}
KEEP_FULL = LANGS - {"en", "fr", "ru", "el", "grc"}   # for these only the word and etymology are kept

def main():
    out = gzip.open(sys.argv[1], "wt", encoding="utf8")
    n = kept = 0
    for line in sys.stdin:
        n += 1
        if '"lang_code"' not in line:
            continue
        try:
            e = json.loads(line)
        except ValueError:
            continue
        lc = e.get("lang_code")
        if lc not in LANGS:
            continue
        rec = {"word": e.get("word"), "lang_code": lc, "lang": e.get("lang"), "pos": e.get("pos"),
               "etymology_text": e.get("etymology_text", "")[:600]}
        rec["etym_langs"] = sorted({t.get("args", {}).get("2", "") for t in e.get("etymology_templates", [])
                                    if t.get("name") in ("bor", "bor+", "inh", "inh+", "der", "der+", "lbor", "ubor")} - {""})
        if lc in KEEP_FULL:
            rec["forms"] = [f.get("form") for f in e.get("forms", []) if f.get("form")][:12]
            rec["categories"] = [c if isinstance(c, str) else c.get("name") for c in e.get("categories", [])][:30]
            rec["glosses"] = [g for s in e.get("senses", [])[:3] for g in s.get("glosses", [])[:1]]
        out.write(json.dumps(rec, ensure_ascii=False) + "\n")
        kept += 1
        if kept % 100000 == 0:
            print("read", n, "kept", kept, file=sys.stderr, flush=True)
    out.close()
    print("read", n, "kept", kept, file=sys.stderr)

if __name__ == "__main__":
    main()
