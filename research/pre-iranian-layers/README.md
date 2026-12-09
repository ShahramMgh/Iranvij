# Before the Iranian languages: research data

Data and scripts of the research project shown at `pre-iranian-layers.html`. The method is in
`docs/research/pre-iranian-layers-methodology-v2.md` (v2.1).

## Layout

| Path | What it holds | In git |
|---|---|---|
| `raw-manifest.tsv` | Every raw source: file name, SHA-256, download address | yes |
| `raw/` | The raw sources as downloaded, and caches made from them | no (`.gitignore`) |
| `scripts/` | Every step from raw to clean data; nothing is edited by hand | yes |
| `data/` | Clean datasets (CSV) and the step counts of each script (`.steps.tsv`) | yes |

## Reproduce

From this folder (requires `curl`, `shasum`, Python 3, `pdftotext` and `pdftoppm` from poppler, and Tesseract 5 with the `ces` and `eng` models; the versions used are logged in the step counts):

```sh
sh scripts/fetch_sources.sh            # download raw sources and check their checksums
python3 scripts/extract_pfa_places.py  # data/pfa-place-names.csv and .log
```

`data/source-inventory.csv` was compiled by hand on 9 Dec 2026, by opening each link and reading its terms.

## Licences

The datasets here are CC BY 4.0, except where a source's licence limits what can be derived from it.
Hallock 1969 (OIP 92) is CC BY-NC-ND 4.0 and ISAC's terms forbid using it for AI training or AI
datasets: the published table holds only names, spellings, text numbers, page numbers and Hallock's
short identifications, extracted by script; no language model extracts or rewrites its text.
