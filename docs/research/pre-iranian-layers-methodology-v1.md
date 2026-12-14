# Methodology: computational search for pre-Iranian linguistic layers

Dec 9, 2026 · @Shah

## Purpose, scope and research questions

This study uses computational methods to find and date non-Iranian (pre-Iranian) vocabulary and place names in the modern languages of western and south-western Iran. Every finding is tested against what chance alone would produce. The method sets out to find the layers first and decides each word's origin afterwards, so a word can be labelled "unknown layer" rather than forced into the Elamite category.

**Scope.** Persian, Lori (Lurestani, Bakhtiari, Southern Luri), Laki, Southern and Central Kurdish, Dezfuli, Shushtari and other Khuzestani varieties, and the place names of Khuzestan, Fars, Kohgiluyeh–Boyer-Ahmad, Lorestan, Ilam and Kermanshah. The candidate source layers are Elamite, Kassite, Hurro-Urartian, Akkadian/Sumerian and Aramaic, the Central Asian substrate absorbed into Old Iranian, unattested Old Iranian dialects, and unknown languages.

**Research questions**

1. **RQ1.** Do the modern varieties of the former Elamite area contain more vocabulary of unexplained origin than control varieties?
2. **RQ2.** Does that unexplained vocabulary form coherent clusters, in sound pattern, geography or meaning, that point to one or more distinct lost layers?
3. **RQ3.** Which clusters, if any, match a documented language (Elamite, Kassite, Hurrian, Akkadian) above chance?
4. **RQ4.** Which modern place names continue names attested in the Elamite record, especially in the Persepolis Fortification Archive?

**Out of scope:** reconstructing Elamite grammar, deciphering Proto-Elamite, and making claims about population genetics or ethnic origins.

## Guiding principles

Six principles govern every stage. Any result that breaks one of them is not reported as a finding.

1. **Find layers first, assign origins second.** Ancient south-western Iran was linguistically mixed. Personal names show indigenous languages besides Elamite that are known from those names alone ([Potts, *Elam: what, when, where*](https://cambridge.org/core/services/aop-cambridge-core/content/view/A60526D2ECAD64C68E96DF7EE8AB6097/9781316148501c1_p1-13_CBO.pdf/elam-what-when-where.pdf)). The pipeline therefore isolates unexplained material before comparing it with any named language, and "unknown layer" is a legitimate result.
2. **AI is an instrument, not a judge.** Machine learning and LLMs extract, normalise, cluster and tag. They never decide that a word is Elamite. That decision rests on explicit sound correspondences and statistical tests.
3. **Every match must beat chance.** With loose matching, a lexicon of 2,000 entries produces dozens of false matches. A match counts only if it exceeds permutation baselines and control lexicons (Section 6).
4. **Rules are fixed before results are seen.** Sound correspondences, thresholds and success criteria are written down and frozen before the main run. Exploratory changes are logged and reported as exploratory.
5. **Every claim keeps its provenance.** Each form carries its source, page, transcription and the uncertainty of its reading. Each judgement carries the evidence and the step of the pipeline that produced it.
6. **Uncertainty is carried, not hidden.** Cuneiform spellings underdetermine pronunciation (Elamite has one stop series written *p/t/k*), and Perso-Arabic script omits short vowels. Forms are represented as probability distributions over possible pronunciations, and that uncertainty runs through to the final scores.

## Pipeline overview

The pipeline has eight stages. Stage 6, validation, also wraps around stages 3 to 5: every model and match is scored against controls before its output moves on.

| # | Stage | Input | Method | Output |
| --- | --- | --- | --- | --- |
| 1 | Corpus construction | Dictionaries, archives, gazetteers, literature | OCR, structured extraction, LLM-assisted parsing with page-level provenance | Raw lexical and toponymic records |
| 2 | Normalisation | Raw records | Transliteration to IPA, sound-class encoding, probabilistic readings of ambiguous scripts | Normalised forms with uncertainty |
| 3 | Residue detection | Normalised modern forms | Filtering by known etymologies, plus per-source phonotactic language models and anomaly scoring | Unexplained residue, with a reason for each item |
| 4 | Layer discovery | Residue | Phonotactic embeddings, spatial statistics, semantic tagging, clustering | Candidate layers (clusters) |
| 5 | Layer attribution | Clusters and source lexicons | Alignment, learned sound correspondences, toponym-chain matching | Ranked hypotheses: cluster or word against source |
| 6 | Validation | All scores | Permutation tests, control lexicons, positive and negative controls, preregistered thresholds | Calibrated p-values and evidence grades |
| 7 | Expert review | Short list | Blind review by Elamitologists and Iranian dialectologists | Accepted, rejected and revised claims |
| 8 | Publication | Accepted claims | Knowledge graph, interactive map, open data release | Reproducible results |

## Data sources and corpus construction

Building the corpus is the largest and most important stage. Its quality limits every later result.

| Stream | Sources | Content | Access and processing |
| --- | --- | --- | --- |
| Elamite | Hinz & Koch, *Elamisches Wörterbuch* (1987); Persepolis Fortification Archive (OCHRE, University of Chicago); Tavernier, *Iranica in the Achaemenid Period* (2007) | Lexicon, place names, personal names, Iranian loans in Elamite | OCR of the dictionary; archive glossaries; tag Iranian loans so they are excluded from "Elamite" |
| Mesopotamian | ORACC, electronic Babylonian Library (eBL) | Akkadian and Sumerian lexicon | Download, lemmatise, map to concepts |
| Kassite, Hurro-Urartian | Balkan, *Kassitenstudien* (1954); Hurrian and Urartian glossaries | Small lexicons and name elements | Manual entry; flag every form whose meaning is uncertain |
| Aramaic | Comprehensive Aramaic Lexicon | Intermediary for Mesopotamian loans | Concept-mapped extract |
| Modern varieties | Atlas of the Languages of Iran (ALI); dialect dictionaries of Lori, Bakhtiari, Laki, Dezfuli and Shushtari; fieldwork recordings | Lexicon, often with locations | OCR of Perso-Arabic and Latin-script dictionaries; geocoding; tag each entry with its variety and locality |
| Etymological reference | Cheung, *Etymological Dictionary of the Iranian Verb* (2007); Hasandoust, *Etymological Dictionary of Persian*; Wiktionary via kaikki.org | Known Iranian, Arabic and Turkic etymologies | Used to filter out explainable words |
| Place names | Statistical Centre of Iran settlement lists with coordinates; GeoNames; place names in the Persepolis archive | Modern and ancient place names | Normalise, geocode, deduplicate |
| Historical geography | OpenITI corpus (Istakhri, Ibn Hawqal, al-Maqdisi, Yaqut); Greek and Parthian sources | Intermediate forms of place names | Named-entity extraction in Arabic; manual verification |
| Secondary literature | OpenAlex, Semantic Scholar, Encyclopaedia Iranica | Published etymological claims | LLM-assisted extraction into a claims table (Section 7) |

### Normalisation and uncertainty

1. **Transcription to IPA.** Every form is converted to IPA through source-specific converters. The original spelling and any intermediate transliteration are kept.
2. **Sound classes.** Forms are also encoded in Dolgopolsky and SCA sound classes (LingPy), which absorb small phonetic differences.
3. **Probabilistic readings.** Ambiguous signs expand into weighted alternatives. For example, Elamite \<t> is read as /t/ or /d/, and an unvocalised Perso-Arabic form expands into its possible vowelings. Each alternative stores its weight, and matching uses the whole distribution.
4. **Concept mapping.** Meanings are mapped to Concepticon IDs so that cross-language comparison is by concept, not by English glosses.
5. **Data format.** All tables follow the Cross-Linguistic Data Formats (CLDF), which makes them interoperable with Lexibank tools.

## Analytical stages

### Stage 3: residue detection

This stage removes everything with a known explanation and keeps a documented residue.

1. **Lookup filter.** Remove entries whose etymology appears in the reference dictionaries, or that match an Arabic root, a Turkic stem or an Iranian verbal root within an edit-distance limit.
2. **Source-likeness models.** Train a character-level language model for each known source (inherited Iranian, Arabic, Turkic, Aramaic, modern European loans) on that source's vocabulary as adapted into the target variety. Start with n-gram models; move to a small transformer if the data allow.
3. **Anomaly score.** Score each remaining word by its maximum log-likelihood across all source models, normalised for length. Words below a preregistered percentile threshold go into the residue.
4. **Explanation record.** Every residue item stores why it stayed: no dictionary match, the nearest candidate rejected, and its score under each model.

### Stage 4: layer discovery

This stage clusters the residue before naming any language, in line with the layers-first principle.

- **Sound pattern.** Embed each residue word by its phonotactic profile (syllable shapes, consonant clusters, frequent endings and segment n-grams). Cluster with HDBSCAN, which allows noise points and needs no fixed number of clusters.
- **Geography.** For each variety or locality, compute the share of residue in its vocabulary and test spatial autocorrelation (global Moran's I, then Getis-Ord Gi\* hot spots). The Elamite hypothesis predicts a hot spot around the former Khuzi area (Ramhormoz, Dezful, Shushtar, Izeh).
- **Meaning.** Tag each item with its semantic field (plants, animals, terrain, water, farming, herding, pottery, kinship and so on) through its Concepticon mapping. Compare the field distribution of the residue with that of the inherited vocabulary. Substrate words are expected to be over-represented in local nature and technology.
- **Candidate layers.** A cluster that is coherent in sound pattern and concentrated in space and meaning becomes a candidate layer, labelled L1, L2 and so on. No language name is attached at this point.

### Stage 5: layer attribution

This stage compares each candidate layer, and each residue word, with every source lexicon.

1. **Alignment.** Align candidate pairs with LexStat and SCA (LingPy), over the full distribution of possible readings for each form.
2. **Learned correspondences.** Estimate sound-correspondence probabilities by iterative PMI (pointwise mutual information) re-estimation, starting from the preregistered seed correspondences. For Elamite → Iranian the seeds are: one stop series against Iranian voiceless and voiced pairs, frequent loss of initial *h-*, *š* against *s/š*, and no *f*. Correspondences the learning step finds beyond the seeds are reported separately as exploratory.
3. **Combined score.** Score each pair as sound similarity under the learned model, multiplied by semantic compatibility (distance between concepts in a concept network) and by a plausibility weight for its date and place.
4. **Cluster-level test.** A whole cluster is attributed to a source only if a significant number of its members match, with a consistent set of correspondences (Section 6).
5. **Output.** Each word gets one of these labels: Elamite, Kassite, Hurro-Urartian, Mesopotamian, unattested Old Iranian, unknown layer Lx, or unexplained.

### Toponym chains

Place names get special treatment, because they are the strongest signal.

1. **Transducers.** Encode the regular sound changes from Elamite to Old Persian, Middle Persian, New Persian and Arabic as weighted finite-state transducers (for example with Pynini).
2. **Geographic constraint.** Match each ancient name (from the Persepolis archive or other Elamite texts) against modern names within a plausible radius of its estimated location, using routes and districts reconstructed from the archive.
3. **Intermediate attestations.** Find intermediate forms in Greek and Parthian sources and in the 10th-century Arabic geographers. A chain with an attested intermediate form outranks a direct jump from ancient to modern.
4. **Calibration.** Shiraz from *Tirazziš*, Shush from *Šušun* and Kerend from *Karintaš* are positive controls. The pipeline must recover them without being tuned on them.

## Validation and statistical controls

A result counts only if it beats chance, recovers the known cases and rejects the known false friends.

### Chance baselines

- **Meaning permutation.** Shuffle the meanings of the source lexicon 10,000 times and rerun the matching each time. The p-value is the share of runs that do as well as the real data, in number of matches or total score. This follows the logic of Ringe's and Kessler's significance tests for lexical comparison.
- **Control lexicons.** Run the identical matcher against (a) an unrelated attested language of similar size, such as Sumerian or a geographically remote isolate, and (b) synthetic lexicons generated by a phonotactic model trained on Elamite. Real Elamite must clearly outperform both.
- **Control regions.** Run residue detection and matching on a variety outside the former Elamite area (for example Gilaki or Kurmanji). An Elamite residue predicts significantly more matches in the south-west than in the control region.
- **Multiple comparisons.** Control the false discovery rate with the Benjamini–Hochberg procedure across all word-level tests, at q = 0.05.

### Known-answer controls

| Type | Items | Expected behaviour |
| --- | --- | --- |
| Positive (words) | *dabir*, *divan* (via Elamite *tippi*); *šotor*, *xešt*, *ju(y)*, *mix* (Central Asian substrate); *tanur* (Akkadian *tinūru*) | Recovered and assigned to the correct layer |
| Positive (place names) | Shiraz ← *Tirazziš*; Shush ← *Šušun*; Kerend ← *Karintaš* | Chain recovered |
| Negative (false friends) | Persian *zan* \~ Elamite *zana*; Persian *pā* \~ Elamite *pat*; Kurdish *sāl* \~ Urartian *šali*; Kurdish *kut-* \~ Urartian *qot* | Rejected, because Stage 3 explains them as Iranian |

The controls are held out. The model is not tuned on them, and any change made after seeing control results is logged and triggers a fresh control set.

### Preregistration

Before the main run, the following are deposited on the Open Science Framework (OSF): the research questions, seed sound correspondences, anomaly threshold, clustering parameters, significance levels, control lists and success criteria. Departures from that plan are allowed but reported as such.

### Evidence grades

Each accepted claim receives one grade.

| Grade | Criteria |
| --- | --- |
| A: established | Accepted in the specialist literature, with a documented chain; recovered by the pipeline |
| B: strong | Significant after FDR correction; regular correspondences; plausible meaning, place and date; endorsed by expert review |
| C: suggestive | Significant before correction, or significant with one weak criterion (for example meaning or geography) |
| D: speculative | High score, but not significant against baselines, or resting on a single irregular correspondence |
| X: rejected | Explained by a known etymology, or failing the controls |

## Role and limits of large language models

LLMs make it possible to process volumes of literature and data that no single researcher could read. But they confidently invent etymologies, so their role is limited to tasks whose output can be checked mechanically.

| Task | Allowed | Safeguard |
| --- | --- | --- |
| Literature review at scale (OpenAlex, Semantic Scholar, Iranica, digitised monographs) | Yes | Every extracted claim stores its DOI or URL, page and a verbatim span. A sample is checked by hand, and the error rate is reported |
| Structured extraction from OCR output (dictionary entries, glossaries) | Yes | A schema is enforced; ambiguous entries are flagged; a random 5% is audited against the page image |
| Named-entity extraction of place names from Arabic geographers | Yes | Each name is linked to its passage; a specialist confirms the short list |
| Mapping meanings to Concepticon IDs and tagging semantic fields | Yes | Inter-annotator agreement with a human-coded sample (Cohen's κ reported) |
| Proposing hypotheses to test | Yes | Proposals enter Stage 5 as ordinary candidates and pass or fail Stage 6 like everything else |
| Writing code and documentation | Yes | Code review and unit tests |
| Deciding that a word is Elamite, Kassite and so on | **No** | Only Stages 5 and 6 assign layers |
| Supplying forms, meanings or citations from memory | **No** | Every form must come from a source document in the corpus |

**Retrieval with citations.** LLM steps use retrieval-augmented generation (RAG) over the project's own corpus. Any output without a retrievable source span is discarded.

**Reproducibility.** Model name and version, prompts, temperature and retrieval index versions are logged for every LLM call. Results are cached so they can be re-run exactly.

## Outputs and data model

The study produces four outputs: a knowledge graph, an interactive map, an open CLDF dataset and a reproducible code repository.

**Knowledge graph entities**

| Entity | Key fields |
| --- | --- |
| Form | id, language/variety, locality (coordinates), original spelling, IPA readings with weights, concept ID, source and page |
| Source | bibliographic record, DOI/URL, type (dictionary, archive, gazetteer, article) |
| Layer | id (Elamite, Kassite, …, L1, L2), status (documented or inferred), defining correspondences |
| Hypothesis | form(s) involved, proposed layer, alignment, combined score, p-value, FDR q-value, evidence grade |
| Evidence | links a hypothesis to its supporting forms, sources and pipeline run ID |
| Claim (literature) | author, year, form, proposed etymology, verbatim span, our evaluation |

**Relations:** *form → attested in → source*; *form → belongs to candidate → layer*; *hypothesis → supported by → evidence*; *place name → continues → ancient place name* (with intermediate attestations).

**Interactive map:** residue density and hot spots by locality; place-name chains drawn from ancient to modern location; filters by layer, evidence grade and semantic field.

**Release:** data under CC BY 4.0 and code under the MIT licence. Each release is versioned with a DOI (for example through Zenodo). Every figure in a paper is regenerated from a tagged release.

## Pilot study: Persepolis place names against modern gazetteers

The pilot tests the riskiest assumption first: that the method can find a real signal above chance. It uses the strongest data type (place names), on a small enough scale to finish in about eight weeks.

**Question.** Do modern settlement names in Fars and Khuzestan continue the place names attested in the Persepolis Fortification Archive more often than chance predicts?

**Data**

- Ancient: the several hundred place names in the published Persepolis Fortification Archive texts (Hallock 1969 and later editions), with the routes and administrative districts reconstructed for them.
- Modern: settlement names and coordinates for Fars, Khuzestan and Kohgiluyeh–Boyer-Ahmad from the national census lists, cross-checked against GeoNames.
- Intermediate: place names of the province of Fars in Istakhri and Ibn Hawqal (OpenITI).

**Steps**

1. Transcribe and normalise all names, with probabilistic readings of the cuneiform forms.
2. Write the seed sound-change transducer (Elamite rendering → Middle Persian → New Persian) and preregister it with the success criteria.
3. Score every ancient–modern pair within a distance limit, then rank the best modern candidates for each ancient name.
4. Build baselines: shuffle place names across locations, and run the matcher against an artificial list of ancient names generated from Elamite phonotactics.
5. Check the positive controls (Shiraz, Shush, Kerend) and report how often each one appears in the top candidates.
6. Send the top 30 new matches to a specialist for blind review, mixed with 30 decoys taken from the baseline runs.

**Success criteria (go / no-go)**

| Criterion | Go threshold |
| --- | --- |
| Positive controls recovered | At least 2 of 3 ranked first among candidates |
| Matches over the shuffled baseline | Significant excess at p < 0.01 |
| Expert discrimination | Reviewer rates real matches significantly higher than decoys |
| New candidates | At least 5 new matches graded B or better |

If the pilot fails these criteria, the place-name method is revised or dropped before the larger lexical study, at little cost.

## Roadmap, risks and limitations

### Roadmap

The durations below are planning estimates for one analyst working part-time with AI assistance. Each phase ends at a gate that decides whether the next one starts.

| Phase | Content | Estimated duration | Gate to the next phase |
| --- | --- | --- | --- |
| 0. Setup | Repository, CLDF schema, preregistration draft, source inventory | 2–3 weeks | Data access confirmed for the archive, ALI and gazetteers |
| 1. Pilot | Place-name study (previous section) | about 8 weeks | Pilot success criteria met |
| 2. Lexical corpus | OCR and extraction of dialect dictionaries; Elamite and control lexicons | 3–4 months | Audited extraction error rate below 5% |
| 3. Residue and layers | Stages 3 and 4 across all varieties | 2–3 months | Answer to RQ1: is the south-western excess significant? |
| 4. Attribution | Stage 5 and full validation | 2–3 months | Results graded; short list ready |
| 5. Review and release | Expert review, paper, data and map release | 2–3 months | Peer review |

### Risks and limitations

| Risk | Effect | Mitigation |
| --- | --- | --- |
| Small, skewed Elamite lexicon (mostly royal and administrative) | Low power for matching everyday words; true substrate words may be undetectable | Rely on place names; report statistical power; treat negative results as "not detectable", not "absent" |
| Ambiguous readings in cuneiform and Perso-Arabic script | Inflated or missed matches | Probabilistic readings; sensitivity analysis on reading weights |
| Uneven dialect documentation | Spurious geographic patterns | Normalise by sample size; model coverage explicitly; targeted fieldwork |
| Unknown etymologies that are really inherited Iranian | Residue polluted with Iranian words | Conservative residue rules; a dialectologist reviews the residue sample |
| Copyright on dictionaries and digitised monographs | Limits what can be released | Release derived, concept-level data and citations; keep page images private |
| Chance resemblance and the researcher's wish to find something | False discoveries | Preregistration, held-out controls, blind expert review with decoys |
| LLM extraction errors | Corrupted corpus | Schema validation, audits, provenance for every record |

**Structural limitation.** The specialist consensus so far finds no Elamite substratum in south-western New Persian. The likeliest outcome is a modest result: a small number of well-supported words and a larger number of place names. Proto-Elamite (pre-Elamite) vocabulary cannot be recovered unless that script is deciphered.

## Tools, datasets and references

**Software**

| Purpose | Tools |
| --- | --- |
| Alignment, sound classes, cognate detection | LingPy (LexStat, SCA), lingrex |
| Data format and interoperability | CLDF, pycldf, Lexibank, Concepticon |
| Sound-change modelling | Pynini or OpenFst (weighted finite-state transducers) |
| Phonotactic models and anomaly scoring | KenLM or NLTK n-gram models; PyTorch for small character-level transformers |
| Clustering and embeddings | scikit-learn, HDBSCAN, UMAP |
| Spatial statistics and maps | GeoPandas, PySAL (esda for Moran's I and Getis-Ord), Folium or kepler.gl |
| OCR and extraction | Tesseract (Persian and Latin), vision-language models for difficult pages, schema-validated LLM extraction |
| Literature retrieval | OpenAlex and Semantic Scholar APIs; a RAG index over the project corpus |
| Reproducibility | Git, DVC for data versioning, OSF preregistration, Zenodo DOIs |

**Background sources consulted for this design**

- Encyclopaedia Iranica, [IRAN vii. Non-Iranian languages (1) Overview](https://www.iranicaonline.org/articles/iran-vii1-non-iranian-languages-overview-/) and [(3) Elamite](https://www.iranicaonline.org/articles/iran-vii3-elamite/)
- D. T. Potts, [Elam: what, when, where](https://cambridge.org/core/services/aop-cambridge-core/content/view/A60526D2ECAD64C68E96DF7EE8AB6097/9781316148501c1_p1-13_CBO.pdf/elam-what-when-where.pdf)
- G. P. Basello (2023), [Introduction to Elamite](https://unora.unior.it/retrieve/c9aab82f-58c7-4351-8e3c-204708d88cb4/basello2023introduction-elamite.pdf)
- J. Tavernier (2007), [Iranica in the Achaemenid Period](https://archive.org/download/IranicaInTheAchaemenidPeriodca.550-330B.c..LexiconOfOldIranian/Tavernier2007_IranicaAchaemenidPeriod.pdf)
- M. Abedi (2020), [On the later phase of Elamite–Iranian language contact](https://halshs.archives-ouvertes.fr/halshs-03890071)
- K. T. Van Bladel (2021), [The Language of the Xūz and the Fate of Elamite](https://cambridge.org/core/journals/journal-of-the-royal-asiatic-society/article/language-of-the-xuz-and-the-fate-of-elamite/C5ECAD489020B8323C6ADEA46139E09A)
- D. T. Potts (2017), [Elamite Karintaš and Avestan Kvirinta](https://www.cambridge.org/core/journals/iranian-studies/article/elamite-karintas-and-avestan-kvirinta-notes-on-the-early-history-of-kerend/0CAFA2E7475C42080E115386165E1F9B)
- R. T. Nielsen (2023), [Prehistoric loanwords in Armenian](https://scholarlypublications.universiteitleiden.nl/access/item%253A3656156/view): a model for controlled substrate research

**Methodological literature to obtain (not read for this design):** Ringe (1992) and Kessler (2001) on significance testing in lexical comparison; List (2014) and the LingPy papers on sequence comparison; work on automated loanword detection with lexical language models (Miller, List and colleagues); Hinz & Koch (1987); Hallock (1969); Balkan (1954); Cheung (2007); de Blois (1994).
