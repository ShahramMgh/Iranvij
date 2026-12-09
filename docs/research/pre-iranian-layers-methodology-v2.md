# Methodology v2.1: computational search for pre-Iranian linguistic layers

Dec 9, 2026 · @Shah · revision of [v1](pre-iranian-layers-methodology-v1.md) after an independent methodological review; v2.1 amended the same day after the online source inventory

## What changed from v1

v1 had the right principles, but the review found five flaws that would have made its main results uninterpretable. v2 fixes them and reorders the work.

| v1 problem | Consequence | v2 fix |
| --- | --- | --- |
| Positive word controls have known etymologies, so the Stage 3 lookup removes them before Stage 5 | Control "recovery" only tests a dictionary lookup | Controls run with their etymologies ablated from every lookup source (Section 6.2) |
| Ancient place-name locations are partly fixed by resemblance to modern names | The place-name test is circular | Every location is coded by how it was established; only independently located names count (Section 5.4) |
| Sound correspondences and clusters are learned on the real data, then reused in the null runs | Significance is overstated (double dipping) | The whole adaptive pipeline runs inside the permutation loop, or learning and testing use separate halves (Section 6.1) |
| Place-name controls: Karintaš is not a Persepolis name and lies outside the pilot area; the rule writer knows Shiraz | The pilot's main criterion cannot be met honestly | A sealed list of 10–15 controls, compiled and held by someone else; rules frozen before it is opened (Section 6.2) |
| Dialect dictionaries list mainly words that differ from Persian | RQ1 measures how compilers worked, not the varieties | RQ1 tested only on a uniform concept list; dictionaries are exploratory (Section 5.1) |

The order of work also changes. A simulation study with planted signals comes before any real data is analysed, and the timeline is re-estimated from measured time trials.

## v2.1: amendments after the source inventory

Decision of 9 Dec 2026: **online sources only, no fieldwork.** The inventory of what is online, with links, licences and the date checked, is [`research/pre-iranian-layers/data/source-inventory.csv`](../../research/pre-iranian-layers/data/source-inventory.csv) (72 sources). Where this section conflicts with later sections, this section wins.

1. **Elamite lexicon.**
   - Hinz & Koch is not legally online and is not used.
   - The Elamite sources are Hallock 1969 (OIP 92, chapter V glossary) and Cameron (OIP 65) for Achaemenid Elamite, and DCCET for older Elamite, which gives forms without meanings.
   - Semantic matching is therefore possible only for Achaemenid Elamite.
2. **ISAC texts.**
   - OIP 92, OIP 65 and the CAD are licensed CC BY-NC-ND 4.0, and ISAC's terms forbid using them for AI training or AI datasets without written permission.
   - They are processed only by deterministic scripts and never enter any language-model input or retrieval index.
   - Only identifiers and the study's own derived scores are released from them.
   - Written permission is requested from ISAC.
3. **Archive-only material.** OCHRE (unpublished archive texts) is view-only and is not used.
4. **Persepolis place names.**
   - The list is the "geographical name" entries of Hallock's glossary, plus DCCET's Vallat lists for older names.
   - No open gazetteer locates them. Each location is a cited assignment from the published literature, coded for provenance (5.4) and uncertainty.
   - Pleiades (CC BY) is the only open coordinate source.
5. **RQ1 data.**
   - ALI is not downloadable.
   - The confirmatory uniform data are IE-CoR (170 concepts, CC BY) and ASJP (40 items, CC BY). Both are basic vocabulary, which resists borrowing, so the power study (6.4) runs on these sizes before RQ1 is preregistered.
   - If power is inadequate, RQ1 is downgraded to exploratory until the ALI editors release data.
6. **Dialect material (exploratory).**
   - Restricted to open sources:
     - Belelli 2021 (Laki of Harsin, CC BY);
     - Mann 1909–1910 and Mann & Hadank 1926 (public domain);
     - Lorimer 1919 and 1922;
     - open-access articles;
     - Wiktionary, flagged.
   - An OCR and normalisation step is added for the public-domain German and English sources. Copyrighted dialect dictionaries are dropped.
7. **Etymological filter.**
   - Cheung, Hasandoust and MacKenzie are not online. They are replaced by Horn 1893, Hübschmann 1895, Bartholomae 1904, IE-CoR cognate and loan data, Steingass, and Wiktionary (flagged).
   - The residue is labelled "unexplained by the open references", and the number of items removed at each step is reported.
8. **Kassite.** Recorded as not testable; the stream is dropped.
9. **Aramaic and Mandaic.**
   - CAL is used for manual checks only, with Jastrow (public domain) and Wiktionary for bulk work.
   - Mandaic is lookup-only.
   - Khuzestani Arabic has only the ASJP 40-item list, a limit recorded under the risks.
10. **Place names, modern and historical.**
    - The modern frame is GeoNames (CC BY), OpenStreetMap (ODbL) and Wikidata (CC0); census coordinates are not available.
    - The pre-1900 layer is MacGregor's *Gazetteer of Persia* (1885), Lorimer's *Gazetteer of the Persian Gulf* (1908), Le Strange, Schwarz, the BGA editions and OpenITI (CC BY-NC-SA).
    - The US Army Map Service sheets (public domain, from 1931) form a 20th-century layer.
    - Adamec is removed.
11. **Licence hygiene.**
    - Share-alike terms are respected (Oracc CC BY-SA, OpenITI CC BY-NC-SA, OSM ODbL, Wiktionary CC BY-SA).
    - Unauthorised archive.org uploads (Hinz & Koch, Tavernier 2007, Cheung, Nyberg, CDA) are never used.
12. **Publication on the website.**
    - Every dataset is published cleaned, as a filterable table with a data card (source, licence, date, cleaning steps with counts), together with the scripts that produce it.
    - Where a licence forbids redistribution, the table carries identifiers, page references and derived values instead of the source text.
13. **Still to do (Phase 0):**
    - recheck Oracc, ARTA (achemenet), amar.org.ir, apll.ir, Iranica, LoC, NGA and mpcorpus, which were unreachable on 9 Dec 2026;
    - confirm which part of Mann is in the archive.org volume;
    - write to the ALI editors (data release), CAL (bulk terms) and ISAC (computational use);
    - get a Semantic Scholar API key.

## 1. Purpose, scope and research questions

The study uses computational methods to find and date non-Iranian (pre-Iranian) vocabulary and place names in the modern languages of western and south-western Iran. Every finding is tested against what chance alone would produce. The method finds layers first and decides origins afterwards, so a word can be labelled "unknown layer" rather than forced into the Elamite category.

**Scope.**
- **Target varieties:** Persian, Lori (Lurestani, Bakhtiari, Southern Luri), Laki, Southern and Central Kurdish, Dezfuli, Shushtari and other Khuzestani varieties.
- **Control varieties:** 4–6 varieties outside the former Elamite area, matched on documentation, for example Central Plateau dialects, Tati or Talyshi, Semnani, Balochi, Kermani, plus Larestani and Bandari (south-western but outside the Khuzi area).
- **Place names:** Khuzestan, Fars, Kohgiluyeh–Boyer-Ahmad, Lorestan, Ilam and Kermanshah.
- **Candidate source layers:** Elamite, Mesopotamian (Akkadian and Sumerian, directly or through Elamite or Aramaic), Aramaic (including Mandaic), Kassite, unattested Old Iranian dialects, and unknown languages. Hurro-Urartian is kept only if the power analysis (Section 6.4) shows it can be detected.

**Research questions**

1. **RQ1.** On a uniform concept list, do the varieties of the former Elamite area keep more items of unexplained origin than matched control varieties?
2. **RQ2.** Does that unexplained material form clusters, coherent in sound pattern, geography or meaning, that point to one or more distinct lost layers?
3. **RQ3.** Which clusters, if any, match a documented language above chance, for the source languages where the study has the power to tell?
4. **RQ4.** Which modern place names continue place names attested in the Elamite record, and in particular, which non-Iranian names of the Persepolis Fortification Archive survive?

**Out of scope:** reconstructing Elamite grammar, deciphering Proto-Elamite, fieldwork, and claims about population genetics or ethnic origins.

## 2. Guiding principles

Seven principles govern every stage. A result that breaks one of them is not reported as a finding.

1. **Find layers first, name them second.** Ancient south-western Iran was linguistically mixed; personal names show indigenous languages besides Elamite (Potts, *Elam: what, when, where*). Unexplained material is isolated before it is compared with any named language, and "unknown layer" is a legitimate result.
2. **AI is an instrument, not a judge.** Machine learning and LLMs extract, structure, cluster and tag. They never decide a word's origin, and they never see the sealed controls.
3. **Every match must beat chance,** under nulls that repeat every step that learned from the data.
4. **Rules are fixed before results are seen.** Sound-change rules, reading weights, thresholds, the test statistic and the success criteria are frozen and deposited before the controls are opened or the main run begins.
5. **Nothing learned from the answer is used to find it.** Locations, rules and controls that were derived from the matches being tested are excluded from confirmatory tests.
6. **Every claim keeps its provenance.** Each form carries its source, page, transcription and reading uncertainty; each judgement carries its evidence and the run that produced it.
7. **Uncertainty is carried, not hidden.** Cuneiform spellings underdetermine pronunciation and Perso-Arabic script omits short vowels. Forms are weighted sets of possible readings, and that uncertainty runs through to the final scores.

## 3. Order of work

| Phase | Content | Gate to the next phase |
| --- | --- | --- |
| 0. Access and inventory | Written permissions and licences; source inventory; repository and CLDF schema; inventory of published etymological claims | Access confirmed in writing for the Persepolis archive material, the Atlas of the Languages of Iran (ALI) and the gazetteers |
| 1. Time trials | 50 Hinz & Koch entries, 50 Persepolis place names, 100 gazetteer names processed end to end | Every later phase re-estimated from measured times |
| 2. Simulation and power | Planted-signal recovery study on realistic synthetic data (Section 6.4) | Each source layer kept only where power is adequate; minimum detectable effect stated |
| 3. Preregistration | Rules, weights, statistics, thresholds, criteria; the control list deposited as a hash by its keeper | Deposit on OSF |
| 4. Pilot | Place-name study (Section 7) | Pilot validity criteria met |
| 5. Lexical corpus | Uniform concept list for all varieties; Elamite and control lexicons; dictionaries for exploratory work | Audited error rate below 5%, with the upper confidence bound reported |
| 6. Residue and layers | Stages 3–4 | RQ1 answered |
| 7. Attribution | Stage 5 with full validation | Short list graded |
| 8. Review and release | Blind expert review, paper, data and map | Peer review |

**Stopping rules.** If the pilot fails, the place-name method is revised or dropped. If RQ1 shows no excess, Stages 5–7 run only on place names and on the exploratory dictionary material, and the lexical result is reported as "not detectable at this power".

**Timeline.** v1 estimated 13–19 months for one part-time analyst. The review judged that 2–4 times too short. No durations are fixed until the Phase 1 time trials have run.

## 4. Data sources

| Stream | Sources | Role | Access status |
| --- | --- | --- | --- |
| Elamite | Hinz & Koch, *Elamisches Wörterbuch* (1987); Hallock 1969 (OIP 92) and later editions; Tavernier 2007 | Lexicon, place names, Iranian names in Elamite | Hinz & Koch in copyright, no open edition known: clarify. Hallock downloadable from ISAC and on CDLI. Unpublished archive material only with the project's permission |
| Mesopotamian | ORACC, eBL, CAD | Akkadian and Sumerian lexicon | Open, with differing licence terms |
| Aramaic | Comprehensive Aramaic Lexicon; Mandaic sources | Intermediary loans; Khuzestan contact | Check terms |
| Kassite | Balkan 1954 | Small lexicon and name elements | Used only if power allows |
| Uniform modern data | ALI questionnaire data | Confirmatory RQ1 | No public data licence found: ask the editors |
| Dialect dictionaries | Lori, Bakhtiari, Laki, Dezfuli, Shushtari and the control varieties | Exploratory Stages 4–5 only | In copyright; private research use; release only identifiers and derived scores |
| Etymological reference | Cheung 2007; Hasandoust; Wiktionary (kaikki.org) flagged as non-authoritative | Explaining words away | Cheung and Hasandoust in print. A word explained only by Wiktionary stays in the residue, flagged |
| Contact sources | Classical Arabic; Khuzestani Arabic dialect lexicon; Turkic; English and Indian loans | Source-likeness models | To compile |
| Modern place names | Names attested before 1900 (Adamec, *Historical Gazetteer of Iran*; old survey maps; *Farhang-e joghrafiyai-ye Iran*); census lists; GeoNames; OpenStreetMap | Pilot endpoint | Census coordinates not confirmed; geocode through GeoNames and OSM |
| Historical geography | OpenITI (Istakhri, Ibn Hawqal, al-Maqdisi, Yaqut); Greek and Parthian sources | Intermediate forms | Open |
| Secondary literature | OpenAlex, Semantic Scholar, Encyclopaedia Iranica | Inventory of published claims, built in Phase 0 | Open metadata |

### Normalisation and uncertainty

1. **IPA by rule.** Deterministic, source-specific converters transcribe every form; the original spelling and intermediate transliteration are kept. LLMs do not normalise forms.
2. **Sound classes.** Dolgopolsky and SCA classes (LingPy).
3. **Reading weights.** The alternatives for each ambiguous sign, and their weights, come from cited orthographic studies of Elamite (for example Basello 2023) and of Perso-Arabic vowelling. They are frozen with the preregistration; a fixed set of alternative schemes is the preregistered robustness check.
4. **Concepts.** Meanings are mapped to Concepticon IDs and semantic fields, with agreement against a human-coded sample reported (Cohen's κ).
5. **Format.** CLDF throughout.

## 5. Analytical stages

### 5.1 Stage 3: residue detection

1. **Confirmatory data.** RQ1 uses only the uniform concept list, collected the same way in every variety. Dictionary entries feed exploratory work only.
2. **Lookup filter.** Remove words with an etymology in the authoritative references, or matching an Arabic root, a Turkic stem or an Iranian verbal root within a frozen edit-distance limit.
3. **Shape filter.** Onomatopoeia, reduplication, hypocoristic and clipped forms are flagged by a rule fixed in advance and kept out of the residue.
4. **Source-likeness models.** Character-level models per source, trained on equal-sized samples. Scores are calibrated, each as a percentile among held-out items of that source, so that a small training set does not make everything look foreign.
5. **Residue.** Words below a frozen percentile threshold on every model enter the residue, with an explanation record: no dictionary match, nearest rejected candidate, and calibrated scores.
6. **Audit.** Every residue item is checked against the page image or recording (100%). A stratified sample of the rest is audited, and the error rate is reported with its binomial confidence interval.
7. **Analysis.** The residue rate is modelled with a mixed model: varieties and sources as random effects; dictionary size, compiler and documentation density as covariates. The confirmatory contrast is target area against matched controls.

### 5.2 Stage 4: layer discovery

- **Sound pattern.** Phonotactic embeddings, clustered with HDBSCAN. min_cluster_size is preregistered, and cluster stability is reported (bootstrap, adjusted Rand index).
- **Geography.** One preregistered confirmatory contrast: the residue rate inside the predicted Khuzi polygon (Ramhormoz, Dezful, Shushtar, Izeh) against outside. Moran's I and Getis-Ord Gi\* maps are exploratory and corrected. The residue's spatial clustering is compared with that of matched inherited-variant items, because any dialect vocabulary clusters in space.
- **Meaning.** The semantic-field profile of the residue is compared with that of inherited vocabulary.
- **Candidate layers.** Clusters that are stable, coherent and concentrated become L1, L2… with no language name attached.

### 5.3 Stage 5: layer attribution

1. **Alignment.** LexStat and SCA over the full distribution of readings.
2. **Correspondences.** Learned by iterative PMI from the preregistered seed rules. Learning happens either inside every permutation replicate or on a learning half only (Section 6.1). Correspondences beyond the seeds are reported as exploratory.
3. **Stage-aware routes.** Loans could enter at the Old Persian, Middle Persian or Xuzi stage. Each route is a separate chained transducer, and labels can name an intermediary, for example "Mesopotamian via Elamite".
4. **Score.** Sound similarity × semantic compatibility × date-and-place plausibility. Pairs are assigned one-to-one (Hungarian matching), so one source form cannot match many modern forms.
5. **Cluster-level test.** A cluster is attributed only if a significant number of its members match with a consistent set of correspondences.
6. **Labels.** Elamite; Mesopotamian (direct, via Elamite or via Aramaic); Aramaic; Kassite; unattested Old Iranian; unknown layer Lx; unexplained.

### 5.4 Place-name chains

1. **Transducers.** The Elamite → Old Persian → Middle Persian → New Persian and Arabic changes come from published historical phonology. They are written and frozen before the control list is opened, ideally by someone who has not seen it.
2. **Language of the ancient name.** Each Persepolis name is classified as Iranian (per Tavernier 2007), Elamite or unclear, before matching. The confirmatory question concerns the non-Iranian and unclear names.
3. **Location provenance.** Each ancient location is coded by how it was established: (a) independent evidence (find spot, route logic with no argument from the name, archaeology); (b) name-based; (c) mixed; (d) unknown. Confirmatory tests use (a) only, at the level of coarse, preregistered regions (for example a Persepolis administrative district, or a polygon at least 50–100 km across). Results for (b) and (c) are reported as "replication of the literature", never as discovery.
4. **Modern endpoint.** Names attested before 1900 come first. Administrative names created after 1925, including deliberate revivals of ancient names, are flagged and excluded from confirmatory tests. Generic formants (-ābād, deh-, -kuh, qal'e-, emāmzāde) are stripped before scoring.
5. **Intermediate attestations.** Greek, Parthian and 10th-century Arabic forms. A chain with an attested intermediate outranks a direct jump.

## 6. Validation

### 6.1 Null models and test statistics

- **Refit in every null.** Every step that learns from the data (correspondence learning, cluster choice, threshold choice) runs again inside each permutation replicate. Where that is too expensive, the preregistration names a sample-splitting scheme instead: learn on one half, test on the other with everything frozen.
- **Nulls used:**
  - meaning permutation within semantic-field strata;
  - a phonotactics-preserving null (real Elamite forms reassigned among items of similar length and shape);
  - synthetic lexicons from an Elamite phonotactic model;
  - for place names, a shuffle of names across regions and a list of synthetic ancient names.
- **Control lexicons:** genuinely unconnected languages of matched size, sound range and semantic profile (for example administrative and royal vocabulary of Hittite, Georgian or Basque). Sumerian is excluded as a control because it is a candidate source.
- **One test statistic per question,** defined in the preregistration. For example: the sum of the top-m pair scores under one-to-one assignment.
- **Compute.** The cost of 10,000 full-pipeline replicates is estimated in Phase 2. If it is too high, the number of replicates and the resulting p-value resolution are preregistered.
- **Multiple comparisons.** The family (unit of test, readings, sources) is defined in advance and includes LLM-proposed hypotheses. Benjamini–Yekutieli or a permutation-based FDR is used, because readings and clusters make tests dependent.

### 6.2 Known-answer controls

- **Sealed and held by a third party.** A specialist other than the analyst compiles the control list, deposits its hash on OSF, and keeps it out of the repository and out of every AI context until the unblinding date.
- **Word controls with ablation.** For each positive control, its etymology is removed from every lookup source (dictionaries, Wiktionary, the retrieval index). The test is whether it (a) reaches the residue and (b) gets the right label. The right label may be a route: for *dabir* and *divan* it is "Mesopotamian via Elamite"; for *tanur* either "Mesopotamian" or "via Aramaic" counts, since the sources disagree on the route.
- **Residue-only controls.** The Central Asian (Indo-Iranian) substrate words in Lubotsky's list have no source lexicon, so they are expected only to reach the residue as "unknown layer", not to be attributed.
- **Place-name controls.** 10–15 Persepolis names with accepted modern continuations and independently fixed locations. Recovery is reported as a rank distribution. Shush ← Šušun is a basic sanity check. Shiraz ← Tirazziš is a proposal whose reading is debated: it counts only if it is in the sealed list on its merits. Kerend ← Karintaš is not a Persepolis name and moves to a later, wider-area phase.
- **Negative controls (false friends).** At least 20, each cited to a lexicon page. They are generated mechanically as high-scoring Elamite–Iranian pairs whose Iranian side has a secure Indo-European etymology, and run through Stage 5 with the lookup disabled, so that the matcher itself is tested. v1's four examples stay only if each one is sourced.

### 6.3 Evidence grades

| Grade | Criteria | Counts as a finding? |
| --- | --- | --- |
| A: replicated | Already proposed in the literature and recovered by the pipeline | Validation only, not a discovery |
| B: strong | Significant after FDR correction; regular correspondences; plausible meaning, place and date; endorsed in blind review | Yes |
| C: exploratory | Significant before correction only, or failing one criterion | No; listed as exploratory |
| D: speculative | High score, not significant | No |
| X: rejected | Explained by a known etymology, or failing controls | No |

### 6.4 Simulation and power (Phase 2)

Plant k known loans into a realistic synthetic residue and run the full pipeline, varying k, the lexicon size and the reading noise. Report the detection rate and the false-discovery rate. A source layer with power below about 50% at a plausible k is dropped, and the preregistration says so. The minimum detectable effect goes in the risk table.

### 6.5 Blind expert review

- At least two independent reviewers.
- The decoys are matched on score (taken from synthetic-name runs) and on surface features. Sources and locations are hidden where they would give the answer away.
- Analysis preregistered: AUC or Mann–Whitney between real and decoy ratings at a fixed α; inter-rater agreement reported.
- A reviewer should be found in Phase 0, not at the end.

## 7. Pilot: Persepolis place names

**Question.** Do non-Iranian Persepolis place names with independently established locations survive in the pre-1900 place names of their regions more often than chance predicts?

**Data**

- **Ancient:** Hallock 1969 and later editions. Each name is classified by language and by location provenance.
- **Modern:** pre-1900 names, then census, GeoNames and OSM for Fars, Khuzestan and Kohgiluyeh–Boyer-Ahmad, with generic formants stripped and post-1925 names flagged.
- **Intermediate:** Istakhri and Ibn Hawqal (OpenITI).

**Steps**

1. Transcribe all names and expand their readings with the frozen weights.
2. Freeze the transducers and the test statistic; deposit the preregistration; the keeper deposits the control-list hash.
3. Score ancient–modern pairs within preregistered regions; assign one-to-one.
4. Run the nulls with refitting (Section 6.1).
5. Unblind the controls; report their rank distribution.
6. Blind review of the top new matches with score-matched decoys.

**Go / no-go (validity only)**

| Criterion | Threshold |
| --- | --- |
| Controls recovered | At least 70% of the sealed place-name controls in the top 3 candidates of their region |
| Excess over nulls | Preregistered statistic beats the name-to-region shuffle and the synthetic-name null at p < 0.01 |
| Expert discrimination | Reviewers rate real matches above decoys (preregistered test) |

The number of new matches is reported but is not a go criterion, so that there is no incentive to loosen the rules.

## 8. Role and limits of large language models

| Task | Allowed | Safeguard |
| --- | --- | --- |
| Literature search and the inventory of published claims | Yes | DOI or URL, page and a verbatim span for every claim; hand-checked sample with error rate |
| Structuring OCR output into records | Yes | Schema enforced; field-level diff against the OCR text; 100% audit of residue and short-listed items |
| Place-name extraction from the Arabic geographers | Yes | Linked to the passage; specialist confirms the short list |
| Concept and semantic-field tagging | Yes | κ against a human-coded sample |
| Proposing hypotheses | Yes | Counted in the multiple-comparison family; reported as a separate stream |
| Writing code and documentation | Yes | Code review and tests. The assistant never sees the sealed controls |
| Normalising or transliterating forms | **No** | Deterministic converters only |
| Supplying forms, meanings or citations from memory | **No** | Every form comes from a corpus document |
| Deciding a word's origin | **No** | Only Stages 5–6 assign layers |

LLM steps use retrieval over the project's own corpus, and output without a retrievable source span is discarded. Model, version, prompts, temperature and index version are logged for every call, and results are cached.

## 9. Outputs

- **Knowledge graph:** forms, sources, layers, hypotheses, evidence and published claims, as in v1.
- **Map:** only grade B results are shown as findings. Exploratory results appear only in a clearly separated exploratory view.
- **Release:** derived data under CC BY 4.0 where the input licences allow it (inputs with ShareAlike or NonCommercial terms are checked first). Where a licence is unclear, only identifiers, citations and scores are released. Code under MIT. Versioned DOIs through Zenodo.

## 10. Risks and limitations

| Risk | Mitigation |
| --- | --- |
| Small, administrative Elamite lexicon; little overlap with nature vocabulary | Power study; place names first; report "not detectable", never "absent" |
| Circular locations and controls | Location provenance coding; sealed, third-party controls; rules frozen first |
| Uneven or differential documentation | Uniform concept list for confirmatory tests; matched controls; mixed model |
| Local contact (Khuzestani Arabic, Mandaic, recent loans) mistaken for a substrate | Source models for these; comparison with inherited-variant clustering |
| Revived and modern place names | Pre-1900 endpoint; post-1925 names flagged |
| Readings and weights tuned on the results | Weights from cited studies, frozen; preregistered alternative schemes |
| LLM bias and errors | Deterministic normalisation; full residue audit; controls kept out of AI context |
| Copyright and access | Written permission at Phase 0; derived-data release |
| Wanting to find something | All of the above, plus blind review with matched decoys |

**The state of the question.** v1 stated that specialists so far find no Elamite substratum in south-western New Persian. That statement needs a citation (the Encyclopaedia Iranica articles on Iran's non-Iranian languages and on Elamite are the first to check), and the other side must be cited too. Van Bladel (2021) argues that the Xuzi language reported by the Arabic geographers was late Elamite, and Abedi (2020) studies the later phase of Elamite–Iranian contact. The likeliest outcome is modest: a few well-supported place names and a small number of words. Proto-Elamite vocabulary cannot be recovered unless that script is deciphered.

## 11. Facts still to verify before preregistration

These items come from v1 or from the review and are not yet sourced:

- Elamite *zana*, Elamite *pat*, Urartian *šali* and *qot*;
- the size of the Kassite lexicon;
- whether Elamite writing hides a stop contrast;
- whether modern "Shush" is partly a learned form;
- which place names were revived after 1925;
- the access terms for the Persepolis archive material, ORACC, OpenITI and the Comprehensive Aramaic Lexicon.

## Tools and references

- **Tools:** as in v1, plus the following:
  - a mixed-model package (statsmodels or lme4);
  - linear_sum_assignment (SciPy) for one-to-one matching;
  - a simulation harness for the power study.
- **Background:** as in v1, plus the following:
  - Lubotsky (2001) on the Indo-Iranian substratum;
  - Iranica, "Divan i. The term";
  - CAD T s.v. *tinūru*;
  - Adamec, *Historical Gazetteer of Iran*.
- **Still to obtain:** Ringe 1992; Kessler 2001; List 2014; the work of Miller, List and colleagues on loanword detection; Hinz & Koch 1987; Hallock 1969; Balkan 1954; Cheung 2007; de Blois 1994.
