---
license: cc-by-sa-4.0
task_categories:
- translation
pretty_name: Lexicons, glossaries and glosses for under-served languages
size_categories:
- 100K<n<1M
tags:
- machine-translation
- lexicon
- low-resource
- bilingual-dictionary
configs:
- config_name: all
  default: true
  data_files:
  - split: lexicon
    path: subsets/all/lexicon.parquet
- config_name: apertium-ia
  data_files:
  - split: lexicon
    path: subsets/apertium-ia/lexicon.parquet
- config_name: apertium-sco
  data_files:
  - split: lexicon
    path: subsets/apertium-sco/lexicon.parquet
- config_name: chikhapo-als
  data_files:
  - split: lexicon
    path: subsets/chikhapo-als/lexicon.parquet
- config_name: chikhapo-avk
  data_files:
  - split: lexicon
    path: subsets/chikhapo-avk/lexicon.parquet
- config_name: chikhapo-azb
  data_files:
  - split: lexicon
    path: subsets/chikhapo-azb/lexicon.parquet
- config_name: chikhapo-bar
  data_files:
  - split: lexicon
    path: subsets/chikhapo-bar/lexicon.parquet
- config_name: chikhapo-bat_smg
  data_files:
  - split: lexicon
    path: subsets/chikhapo-bat_smg/lexicon.parquet
- config_name: chikhapo-bug
  data_files:
  - split: lexicon
    path: subsets/chikhapo-bug/lexicon.parquet
- config_name: chikhapo-dag
  data_files:
  - split: lexicon
    path: subsets/chikhapo-dag/lexicon.parquet
- config_name: chikhapo-eml
  data_files:
  - split: lexicon
    path: subsets/chikhapo-eml/lexicon.parquet
- config_name: chikhapo-frr
  data_files:
  - split: lexicon
    path: subsets/chikhapo-frr/lexicon.parquet
- config_name: chikhapo-ia
  data_files:
  - split: lexicon
    path: subsets/chikhapo-ia/lexicon.parquet
- config_name: chikhapo-ie
  data_files:
  - split: lexicon
    path: subsets/chikhapo-ie/lexicon.parquet
- config_name: chikhapo-lld
  data_files:
  - split: lexicon
    path: subsets/chikhapo-lld/lexicon.parquet
- config_name: chikhapo-mzn
  data_files:
  - split: lexicon
    path: subsets/chikhapo-mzn/lexicon.parquet
- config_name: chikhapo-nap
  data_files:
  - split: lexicon
    path: subsets/chikhapo-nap/lexicon.parquet
- config_name: chikhapo-nv
  data_files:
  - split: lexicon
    path: subsets/chikhapo-nv/lexicon.parquet
- config_name: chikhapo-pms
  data_files:
  - split: lexicon
    path: subsets/chikhapo-pms/lexicon.parquet
- config_name: chikhapo-sco
  data_files:
  - split: lexicon
    path: subsets/chikhapo-sco/lexicon.parquet
- config_name: chikhapo-skr
  data_files:
  - split: lexicon
    path: subsets/chikhapo-skr/lexicon.parquet
- config_name: chikhapo-vo
  data_files:
  - split: lexicon
    path: subsets/chikhapo-vo/lexicon.parquet
- config_name: chikhapo-wuu
  data_files:
  - split: lexicon
    path: subsets/chikhapo-wuu/lexicon.parquet
- config_name: chikhapo-xmf
  data_files:
  - split: lexicon
    path: subsets/chikhapo-xmf/lexicon.parquet
- config_name: divital-als
  data_files:
  - split: lexicon
    path: subsets/divital-als/lexicon.parquet
- config_name: gilaki_top1000-glk
  data_files:
  - split: lexicon
    path: subsets/gilaki_top1000-glk/lexicon.parquet
- config_name: imtvault-als
  data_files:
  - split: lexicon
    path: subsets/imtvault-als/lexicon.parquet
- config_name: imtvault-bar
  data_files:
  - split: lexicon
    path: subsets/imtvault-bar/lexicon.parquet
- config_name: imtvault-dag
  data_files:
  - split: lexicon
    path: subsets/imtvault-dag/lexicon.parquet
- config_name: imtvault-frr
  data_files:
  - split: lexicon
    path: subsets/imtvault-frr/lexicon.parquet
- config_name: imtvault-glk
  data_files:
  - split: lexicon
    path: subsets/imtvault-glk/lexicon.parquet
- config_name: imtvault-nap
  data_files:
  - split: lexicon
    path: subsets/imtvault-nap/lexicon.parquet
- config_name: imtvault-nv
  data_files:
  - split: lexicon
    path: subsets/imtvault-nv/lexicon.parquet
- config_name: imtvault-pms
  data_files:
  - split: lexicon
    path: subsets/imtvault-pms/lexicon.parquet
- config_name: imtvault-xmf
  data_files:
  - split: lexicon
    path: subsets/imtvault-xmf/lexicon.parquet
- config_name: ladin_dizionar-lld
  data_files:
  - split: lexicon
    path: subsets/ladin_dizionar-lld/lexicon.parquet
- config_name: nusax_lexicon-bug
  data_files:
  - split: lexicon
    path: subsets/nusax_lexicon-bug/lexicon.parquet
---

# Lexicons, glossaries and glosses for under-served languages

Bilingual dictionaries, parallel wordlists, dictionary example sentences and token-level
glosses for the 22 languages shortlisted by
[sigiranic/language-status](https://huggingface.co/datasets/sigiranic/language-status).

For several of these languages this is the only human-curated translation evidence that
exists. It is the material a system can be seeded from when there is almost no parallel text
to train on, and it is deliberately kept separate from the two sentence-level corpora:

- [sigiranic/underserved-translation-eval](https://huggingface.co/datasets/sigiranic/underserved-translation-eval) — human test sets
- [sigiranic/underserved-translation-baseline](https://huggingface.co/datasets/sigiranic/underserved-translation-baseline) — existing training data

**284,865 entries** across 22 of
22 languages.

## What a row is

Rows use the same `sl`/`tl`/`src`/`trg` shape as the other two corpora, so one reader handles
all three. `entry_type` says what the row actually is, because these are not interchangeable
kinds of evidence:

| `entry_type` | meaning |
|---|---|
| `word` | a single-word headword and its translation |
| `phrase` | a multiword headword or gloss |
| `example_sentence` | a sentence illustrating a headword, from a dictionary |
| `token_gloss` | one token of a sentence glossed into another language |

## Licence tiers

Share-alike, forced by the CC-BY-SA sources. Per-record 'licence', 'licence_tier' and 'licence_restriction' say what each row actually permits: tier 1 is freely republishable, tier 2 carries a restriction (non-commercial or GPL copyleft), tier 3 is counted with the text withheld. Filter on licence_tier = 1 for a release with no further conditions.

| tier | entries |
|---|--:|
| 1 — freely republishable | 219,533 |
| 2 — republishable with a restriction | 65,332 |
| 3 — counted, text withheld | 0 |

```python
from datasets import load_dataset

# Everything.
lex = load_dataset("sigiranic/underserved-translation-lexicons", "all", split="lexicon")

# Only entries with no further conditions attached.
free = lex.filter(lambda row: row["licence_tier"] == 1)

# Only real sentences, not headwords.
examples = lex.filter(lambda row: row["entry_type"] == "example_sentence")
```

## Languages

| config | language | entries | tier 1 | pivots | sources |
|---|---|--:|--:|---|---|
| `vo` | Volapük | 66,051 | 66,051 | en | chikhapo |
| `lld` | Ladin | 53,113 | 1,361 | en, it, lld | chikhapo, ladin_dizionar |
| `ia` | interlingua | 50,593 | 48,144 | ca, de, en, fr, pt, ro | apertium, chikhapo |
| `ie` | Interlingue | 28,607 | 28,607 | en | chikhapo |
| `nap` | Napulitano | 14,106 | 14,106 | en | chikhapo, imtvault |
| `sco` | Scots | 13,375 | 6,234 | en | apertium, chikhapo |
| `nv` | Diné bizaad | 11,933 | 11,933 | en | chikhapo, imtvault |
| `als` | Alemannisch | 11,079 | 11,079 | en, fr | chikhapo, divital, imtvault |
| `pms` | Piemontèis | 9,492 | 9,492 | en | chikhapo, imtvault |
| `bar` | Boarisch | 5,534 | 5,534 | en | chikhapo, imtvault |
| `bug` | Basa Ugi | 5,445 | 5,445 | en, id | chikhapo, nusax_lexicon |
| `skr` | سرائیکی | 4,251 | 4,251 | en | chikhapo |
| `glk` | گیلکی | 3,995 | 5 | en, fa | gilaki_top1000, imtvault |
| `bat_smg` | žemaitėška | 2,059 | 2,059 | en | chikhapo |
| `mzn` | مازِرونی | 1,529 | 1,529 | en | chikhapo |
| `azb` | تۆرکجه | 853 | 853 | en | chikhapo |
| `frr` | Nordfriisk | 742 | 742 | en | chikhapo, imtvault |
| `wuu` | 吴语 | 512 | 512 | en | chikhapo |
| `eml` | emiliàn e rumagnòl | 472 | 472 | en | chikhapo |
| `xmf` | მარგალური | 463 | 463 | en | chikhapo, imtvault |
| `avk` | Kotava | 402 | 402 | en | chikhapo |
| `dag` | dagbanli | 259 | 259 | en | chikhapo, imtvault |

## Sources

| source | revision | licence | tier | what it is |
|---|---|---|---|---|
| [apertium](https://github.com/apertium) | `master` | GPL-3.0 | tier 2 | Hand-written bilingual dictionaries from rule-based MT pairs. The largest curated bilingual lexicon for Scots and for Interlingua. |
| [chikhapo](https://huggingface.co/datasets/ec5ug/chikhapo) | `main` | MIT | tier 1 | Word-level bilingual lexicons assembled from PanLex, GATITOS and the Intercontinental Dictionary Series. Covers 21 of the 22 languages -- Gilaki is the exception, which is why it needs its own sources here. |
| [divital](https://github.com/UniversalDependencies/UD_Alemannic-DIVITAL) | `master` | CC-BY-SA-4.0 | tier 1 | Token-level French glosses and German lemmas on the Alsatian Low Alemannic treebank. Genuine interlinear glossing, paired with French rather than German. |
| [gatitos](https://huggingface.co/datasets/google/smol) | `main` | CC-BY-4.0 | tier 1 | Google's GATITOS bilingual lexicons: short, high-frequency, professionally translated token pairs. |
| [gilaki_top1000](https://github.com/LordArma/Top-1000-Words-in-Gilaki) | `master` | GPL-3.0 | tier 2 | The thousand most frequent Gilaki words, each with a Persian and English equivalent and an example sentence in all three languages. One of only two machine-readable Gilaki lexicons found anywhere. |
| [imtvault](https://github.com/cldf-datasets/imtvault) | `v1.3` | CC-BY-4.0 | tier 1 | Interlinear glossed examples harvested from linguistics publications. Small, but the only morpheme-level glossing available for several of these languages, Gilaki included. Dialects are filed under their own Glottocode, so each language is matched on every descendant code it appears under. |
| [ladin_dizionar](https://huggingface.co/sfrontull) | `main` | CC-BY-NC-SA-4.0 | tier 2 | Example sentences from the Istitut Ladin Micurà de Rü dictionaries, for Val Badia and Gherdeina Ladin against Italian. Dictionary examples rather than running text, which is why they are here and not in the evaluation corpus. |
| [nusax_lexicon](https://github.com/IndoNLP/nusax) | `main` | CC-BY-SA-4.0 | tier 1 | Indonesian-Buginese wordlist from NusaX, translated by native speakers. |

## Subsets

`all` is every entry. The other 36 are `<source>-<language>`: where the entries
came from, and which language they are for.

| subset | entries | splits |
|---|--:|---|
| `chikhapo-vo` | 66,051 | lexicon 66,051 |
| `ladin_dizionar-lld` | 51,752 | lexicon 51,752 |
| `chikhapo-ia` | 48,144 | lexicon 48,144 |
| `chikhapo-ie` | 28,607 | lexicon 28,607 |
| `chikhapo-nap` | 14,020 | lexicon 14,020 |
| `chikhapo-nv` | 11,871 | lexicon 11,871 |
| `chikhapo-pms` | 9,486 | lexicon 9,486 |
| `apertium-sco` | 7,141 | lexicon 7,141 |
| `divital-als` | 6,299 | lexicon 6,299 |
| `chikhapo-sco` | 6,234 | lexicon 6,234 |
| `chikhapo-bar` | 5,345 | lexicon 5,345 |
| `chikhapo-als` | 4,674 | lexicon 4,674 |
| `chikhapo-bug` | 4,425 | lexicon 4,425 |
| `chikhapo-skr` | 4,251 | lexicon 4,251 |
| `gilaki_top1000-glk` | 3,990 | lexicon 3,990 |
| `apertium-ia` | 2,449 | lexicon 2,449 |
| `chikhapo-bat_smg` | 2,059 | lexicon 2,059 |
| `chikhapo-mzn` | 1,529 | lexicon 1,529 |
| `chikhapo-lld` | 1,361 | lexicon 1,361 |
| `nusax_lexicon-bug` | 1,020 | lexicon 1,020 |
| `chikhapo-azb` | 853 | lexicon 853 |
| `chikhapo-frr` | 729 | lexicon 729 |
| `chikhapo-wuu` | 512 | lexicon 512 |
| `chikhapo-eml` | 472 | lexicon 472 |
| `chikhapo-xmf` | 452 | lexicon 452 |
| `chikhapo-avk` | 402 | lexicon 402 |
| `chikhapo-dag` | 226 | lexicon 226 |
| `imtvault-bar` | 189 | lexicon 189 |
| `imtvault-als` | 106 | lexicon 106 |
| `imtvault-nap` | 86 | lexicon 86 |

## Caveats

- A dictionary headword is not a sentence. Training on `word` rows teaches vocabulary, not
  syntax; only the `example_sentence` and `token_gloss` rows carry structure.
- Many entries reach this release through PanLex, so ChiKhaPo, GATITOS and Apertium overlap.
  Duplicates are collapsed on the normalised pair, keeping the most freely licensed copy.
- Entry counts are not quality. A language with thousands of entries from one aggregated
  source may have had less human curation than one with a few hundred hand-written ones.
- Gilaki is absent from ChiKhaPo entirely, so its entries come from a single GPL-3.0 source.
  That makes it the one language here with no tier-1 lexicon at all.

Built by `scripts/build_lexicon_corpus.py`; release `lexicon_20261114T232013Z`, derived from
audit release `finewiki_audit_20261114T182048Z`.
