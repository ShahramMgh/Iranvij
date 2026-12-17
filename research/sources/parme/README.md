# PARME — parallel sentences in eight Iranian varieties

Source: Sina Ahmadi et al., "PARME: Parallel Corpora for Low-Resourced Middle Eastern Languages", ACL 2025
(https://aclanthology.org/2025.acl-long.1451/), data from https://github.com/DOLMA-NLP/PARME, fetched 17 Dec 2026.
Licence: MIT (copy in LICENSE). Cite the paper when used; credit "PARME (Ahmadi et al. 2025)".

Native speakers translated English/Persian sentences into: Bakhtiari Luri, Gilaki, Hawrami, Laki,
Mazandarani, Southern Kurdish, Talysh, Zazaki. Each row carries the variety and the translator's county.

- `corpora/en-fa-XXX.tsv`: en_sentence, fa_sentence, translation, variety, county, orthography, translator
- `corpora/multilingual-corpus.tsv`: the same source sentence in several varieties side by side
- `index.json`: counts per variety and county, with ids in our language tree

Uses for us: example sentences on variety pages (language.html), and the shared-roots study
(the same sentence across dialects shows the cognate words). Machine-translation data, not a dictionary:
words taken from it must be labelled as coming from PARME translations, not from a printed glossary.
