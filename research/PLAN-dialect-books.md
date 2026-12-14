# Plan: research with the dialect books

Adopted 10 Dec 2026.

## The material

About 67 scanned books (77 files: 26 RAR archives, 5 duplicates), about 22,000 pages, from asmaneketab.ir,
copied into `research/pre-iranian-layers/raw/dialects/incoming/` (git-ignored). None has a text layer.

| Group | Books | Examples |
|---|---|---|
| South-west (Fars, Khuzestan, Bushehr, Kohgiluyeh, Bakhtiari, Lorestan, Kermanshah) | ~13 | Gurkani, Kazeruni, Davani, Zarqan, Shushtari (2), Liravi and Deylam, Boyer-Ahmad, Bakhtiari Chaharlang, Hasuri's Luri report, Borujerdi, Aligudarz, Kalhori |
| Other regions of Iran | ~30 | Jiroft, Sirjan, Bardsir, Baft, Rabor, Fin, Birjand, Qaen, Sabzevar, Esfarayen, Yazd, Khur, Isfahan, Khansar, Raji, Kashan, Tehran, Qasran, Tabari, Mazandarani, Sari, Gorgan, Galeshi, Kelardasht, Tati, Taleshi, Azari |
| Iranian languages outside Iran | 3 | Hazaragi, Bukhara, Pashto |
| Turkic and Kurdish reference | ~15 | Kashgari, Istanbul Turkish and Azerbaijani dictionaries, Qashqai, Turkmen; Kurdish grammars |
| Persian reference | ~6 | Abolqasemi's verb roots, Sihah al-Ajam, Akhtari, introduction to dialectology |

## Rules for all projects

1. **Text kept on disk.** Books are converted when a project step needs them, not in bulk. Whatever is
   read by OCR (a whole book, sample pages, title pages) is saved as clean text in
   `raw/dialects/text/` (`scripts/clean_ocr_text.py`), never only in a temporary folder.
2. **Copyright.** The books, their text and their full word lists stay in git-ignored `raw/`. The site
   publishes only single words, short meanings and page numbers, as needed for a result.
3. **One shared word format.** Every word list read from a book becomes the same table:
   book, dialect form (as printed), Persian meaning, page, entry type. All projects read these tables.
4. **Suggestions are labelled.** Etymologies proposed with the help of a language model are kept in
   separate files, marked as unverified, for the reviewer to confirm or correct.
5. **Each project on its own branch,** taken from `pre-iranian-layers` (which holds the shared scripts
   and data), with its own section on the research page and its own progress log. Results are
   published with their step counts and negative results, as in the existing analyses.

## Projects

### 0. Dialect book library (foundation)
- **Branch:** `dialect-library`
- **Summary:** A catalogue of the books and the tools to read them: who wrote each book, when, which
  dialect and place it describes, what kind of word list it has, and on which pages.
- **To do:**
  - Fill `data/dialect-books.csv` for all books (title, author, year, publisher, place, province,
    region, kind of word list, glossary pages, page offset).
  - Readers for each word-list layout (headword entries, Persian-to-dialect tables, verb tables).
  - Check the reading quality on sample pages of each book (share of entries recovered).
- **First result:** the catalogue as a filterable table on the site.

### 1. South-western words without a known origin
- **Branch:** `dialect-southwest-words` (continues Analysis 7 of *Before the Iranian languages*)
- **Summary:** Find everyday words used in several south-western dialects and in none of the other
  regions, that no Persian, Arabic, Turkic or Old Iranian source explains: candidates for an older,
  pre-Iranian layer.
- **To do:**
  - Read the south-western books and about ten comparison books spread across Iran.
  - Regional test as in Analysis 2: in how many south-western and other books is a word found.
  - Remove explained words (Persian and Old Iranian sources, Turkic dictionaries, Kurdish).
  - Reviewer notes and labelled suggestions for what remains.
  - Test whether the unexplained words gather in some fields of meaning (plants, animals, farming,
    landscape), as older layers do in other parts of the world.
- **First result:** the list of south-western words found in at least two south-western books and
  in no other, with their fields of meaning.

### 2. Local words in place names
- **Branch:** `dialect-place-words`
- **Summary:** Many parts of place names that no dictionary explains may be ordinary local words for
  landscape (a dry riverbed, a spring, a pass). Look up the unexplained place-name parts of Analysis 1
  in the dialect glossaries of the same region.
- **To do:** match place-name parts to glossary headwords (same consonants, landscape meaning); check
  that the word belongs to the region where the place name is found; update Analyses 1, 5 and 6.
- **First result:** how many of the 6,900 unexplained parts, and of the 41 local candidates, a local
  dialect word explains.

### 3. A map of dialect distances
- **Branch:** `dialect-distances`
- **Summary:** For a fixed list of about 100 basic meanings (the Leipzig-Jakarta list: water, sun,
  egg, mother ...), find each dialect's word in every book, measure how many words two dialects
  share, and draw the dialects as a tree and on a map.
- **To do:** concept list; words per book; distance from shared words; clustering; check against the
  published classification of Iranian languages (south-western, north-western, eastern).
- **First result:** a distance table and tree for 20 dialects or more.

### 4. Sound boundaries between dialects
- **Branch:** `dialect-sound-boundaries`
- **Summary:** Regular sound differences divide the Iranian dialects (for example Persian d against
  z or dz in دانستن and زانستن; Persian z against z or ž in زن). Map, dialect by dialect, which form
  each book shows, and draw where the boundaries run.
- **To do:** choose 10 to 15 known features, with test words for each; find them in the books;
  map the features by place.
- **First result:** a map of each feature over the dialects.

### 5. Old words kept in the dialects
- **Branch:** `dialect-old-words`
- **Summary:** Words lost from standard Persian but kept in dialects (Gurkani xāg "egg", from Middle
  Persian). Find them by comparing the dialect words with Middle Persian and Old Iranian words, and
  show which regions keep the most.
- **To do:** an open Middle Persian word list (Wiktionary); matching on consonants and meaning;
  share of old words by dialect and region.
- **First result:** a list of old words by dialect and a map of their share.

### 6. Layers of loanwords by region
- **Branch:** `dialect-loanwords`
- **Summary:** The share of Arabic, Turkic and other loanwords in each dialect, as a picture of
  contact over time, region by region.
- **To do:** use the Turkic dictionaries and Arabic sources to classify dialect words; shares by
  dialect; map.
- **First result:** a table and map of loan shares by dialect.

## Order

1. **0 Library,** only as far as the next step needs: the catalogue of all books (title pages only),
   then the south-western books and ten comparison books.
2. **1 South-western words,** the main question of the current research.
3. **2 Place words,** which uses the same glossaries and can explain part of Analyses 1 to 6.
4. **3 Distances and 4 Sound boundaries,** which share one list of meanings and test words.
5. **5 Old words and 6 Loanwords,** which need extra word lists (Middle Persian, Turkic).

## Decisions

- **Two research projects.** Projects 1 and 2 belong to *Before the Iranian languages*
  (`pre-iranian-layers.html`, section "Next projects"). Projects 0 and 3 to 6 form a separate
  research project, *Dialects of Iran* (`dialects.html`).
- **Branches start from `pre-iranian-layers`,** not from `main`: `main` has no research section, and
  the shared scripts (OCR, readers, word tables) and the research page live on that branch.

## Not decided yet

- How much reading error is acceptable before a book is left out of a test.
