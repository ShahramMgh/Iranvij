---
license: cc0-1.0
pretty_name: "Videvdad (Vendidad) — Wheel of Heaven Translation"
language:
- en
- ave
task_categories:
- translation
tags:
- translation
- parallel-corpus
- religious-text
- avestan
- religious-studies
- digital-humanities
---

# Videvdad (Vendidad) — Wheel of Heaven Translation

A verse-aligned parallel corpus of **Videvdad (Vendidad)** — the Avestan source text alongside the Wheel of Heaven English translation, with transliteration, manuscript-witness attribution, per-verse translator commentary, an aligned public-domain reference translation, and a translation glossary. Fargard 2 of the Vidēvdād translated from the Avestan: Ahura Mazda offers Yima the Religion, gives him rule instead, warns him of the evil winters, and instructs him to build the Vara, an enclosure that keeps the seeds of people, animals, plants and fires. Source: romanized Avestan text after Geldner (1896, public domain) via avesta.org; Darmesteter (Sacred Books of the East 4, 1898) as reference.

## Files

- **`vendidad-woh.jsonl`** — 41 rows, one per verse.
- **`glossary.json`** — the 33-entry translation glossary (the lexical decisions that make this a *Wheel of Heaven* translation rather than a generic one).

## Columns

`ref`, `chapter`, `verse`, `original` (source script), `original_license` (licence of the source text; empty where it is public domain), `original_lang`, `original_attestation` (`complete-witness`: a full manuscript tradition; `fragment-with-reconstruction`: a Dead Sea Scrolls fragment whose gaps the editor filled; `reconstruction`: not preserved in this language, reconstructed; `composite-reconstruction`: a composite text assembled from several tablets with restorations; `version-in-translation`: the original is lost and the row gives an early translation of it, e.g. the Latin of the Armenian Eusebius), `transliteration`, `cuneiform` (Unicode cuneiform back-rendered from the transliteration with the OGSL sign list — a reading aid, not an attested tablet; cuneiform books only), `cuneiform_confidence` (`full` / `partial` / `low`), `english` (WoH translation), `reference_english` (aligned public-domain translation; empty where none is available), `reference_version`, `reference_license`, `commentary` (translator's note; populated only for verses the editor annotated), `glossary_refs`, `witness_primary`, `witness_secondary`, `manuscript_rasm` (oldest-witness books: the manuscript text as written; `original` is then the vocalised received reading).

## Reference translation

**No aligned public-domain English reference translation is bundled for this text.** The `reference_english` column is present but empty, so the schema is identical across the whole collection; a public-domain reference may be added in a later revision.

## Method & provenance

Produced under the Wheel of Heaven Translation Program (translator → editor → reviewer → human sign-off).
- **Review status:** the chapter approved by editor and reviewer and human-signed-off (latest sign-off 2026-10-31).

**Source:** https://docs.wheelofheaven.world/contributing/content/source-text-translation/roadmap/

**Script and transliteration:** The Avestan-script text is derived from the avesta.org (Geldner) Latin transliteration by scripts/script_translit.py (2026-11-25), not read from a manuscript; š/ṣ̌/š́ and t/t̰ are not distinguished by that source. The Latin transliteration is kept in `translit`.

## License & citation

The Wheel of Heaven layer — source pointing, English translation, per-verse commentary, and glossary — is dedicated to the public domain under **CC0-1.0**. Documentation and the reading edition: [https://www.wheelofheaven.world/library/vendidad-woh/](https://www.wheelofheaven.world/library/vendidad-woh/).

```
Wheel of Heaven Translation Program. Videvdad (Vendidad) (Wheel of Heaven Translation). Wheel of Heaven, 2026. CC0-1.0. https://www.wheelofheaven.world/library/vendidad-woh/
```
