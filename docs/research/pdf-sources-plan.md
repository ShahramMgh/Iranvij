# Plan: rebuilding the content from scholarly documents

Many articles still rest on Wikipedia alone. This programme finds scholarly documents online (PDFs, old and
scanned books, excavation reports, open-access articles), reads them in full, and rewrites the content from them.

## Rules

1. **Read, then cite.** Every document is downloaded, converted to text (pdftotext, or OCR with tesseract for
   scans), read, and its text kept in `research/private-data/atlas-pdfs/text/<key>.txt` (git-ignored). The PDF
   is then deleted. `research/sources/atlas-pdfs/SOURCES.csv` lists each document: link, sha256, pages read,
   licence and the entries it serves, so that it can be fetched again.
2. **Copyright.** Anything freely readable may be used for facts, cited with its pages. Articles are written in
   our own words; only public-domain or openly licensed works may be quoted.
3. **Fact-checked.** Each batch is checked by a second, independent agent: every claim against a verbatim quote
   in the saved text, links tested, Persian against English. Only passed entries are merged.
4. **Corrections reviewed by hand.** Changes the sources suggest to dates, places, coordinates or summaries are
   listed, not applied automatically.
5. **Both languages.** Every rewritten article comes with its Persian version (Persian ی/ک, «پارس»).
6. Merged with `tools/merge-pdf-sources.js`, then `node tools/check-data.js`. Work on branch `pdf-sources-atlas`.

## Phases

| # | Content | Scope |
|---|---|---|
| 1 | Atlas articles resting on Wikipedia alone or with no source | 428 entries, oldest first, in waves of 90 |
| 2 | The other atlas articles; dynasties, beliefs, peoples | deepen sources, fill short articles |
| 2b | **Pre-Achaemenid dynasties, deep cover** | Elam (Awan, Shimashki, Sukkalmah, Middle and Neo-Elamite), Marhashi, the Gutians, the Medes, the kings of Anshan before Cyrus, and their neighbours (Mannaeans, Lullubi, Kassites, Hurrians, Urartu, Jiroft): first a shared library of the key works (king lists, royal inscriptions, chronicles, excavation reports and the standard histories), read in full; then every dynasty page, people page and pre-550 BCE entry deepened from it; then the missing kings, sites and events added as new entries |
| 3 | New entries | sites, rulers, events and finds met in the documents (each wave lists them) |
| 4 | Language pages | grammars, text editions, sign lists for Old Persian, Avestan, Elamite, Parthian… |
| 5 | Dialect glossary | further dialect books, under the rules of `research/PLAN-dialect-books.md` |

## Progress

| Wave | Entries | Status |
|---|---|---|
| 1 | e119 … e495 (Palaeolithic to the early Medes, 90) | 88 rewritten from 115 documents; 2 left (nothing better found); corrections applied separately |
| 2 | e496 … e885 (Neo-Elamite to Achaemenid and after, 90) | 88 rewritten from 114 documents; corrections applied separately |
| 3 | e863 … e354 (Persis, late Parthian, Sasanian, 90) | 90 rewritten from 99 documents; corrections applied separately |
| 4 | e229 … e247 (Sasanian to modern, the last 158) | 158 rewritten from 226 documents; corrections applied separately |
| 5 (phase 2) | 307 other atlas articles that are short or have fewer than two non-Wikipedia sources | all 306 deepened (261 + 45 re-run after the computer slept), from 303 more documents; corrections applied separately |
| 6 (phase 2) | all 47 dynasties, all 56 peoples, 4 thin beliefs | all rewritten from 277 documents; dynasty pages now show their own references; corrections applied separately |
| 7 (phase 3) | 200 ranked candidates for new entries | 186 new entries (e910 … e1095) written and fact-checked, EN + FA, from 134 new documents; 14 already covered |
