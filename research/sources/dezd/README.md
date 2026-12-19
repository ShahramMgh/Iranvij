---
language:
- kiu
- zza
- de
- tr
- en
license: cc-by-4.0
configs:
- config_name: default
  data_files:
  - split: train
    path: "*.csv"
  sep: ";"
dataset_info:
  features:
    - name: Kırmancki
      dtype: string
    - name: Türkçe
      dtype: string
    - name: Deutsch
      dtype: string
    - name: English
      dtype: string
tags:
- dezd
- zazaki
- dimili
- kirmancki
- low-resource-language
---

# DEZD Language Dataset (Inisiatifê Projea Zonê Ma Projekt)

## Über das Projekt
Dieses Dataset ist das digitale Rückgrat des **DEZD-Modells** (Dimili-Elewi-Zaza-Dersimi). Es dient der wissenschaftlichen Dokumentation und dem digitalen Erhalt der Kirmancki-Sprache (Zonê Ma / Zazaki/ Dimili ). Das Projekt wird durch die Initiative [Inisiatifê Projea Zonê Ma](https://www.youtube.com) und das Online-Wörterbuch [qesebend-sozluk.de](http://www.qesebend-sozluk.de) realisiert.

## Struktur des DEZD-Modells
Das Akronym **DEZD** repräsentiert die vier zentralen Säulen der Identität und Sprachvariation und betont die Mehrdimensionalität der Identität: Sprache, Religion, Ethnie und Region:
- **D**imili (Süd-Dialekte)
 **E**lewi (Varto / Hınıs)
- **Z**aza (Zentrale Dialekte)
- **D**ersimi (Nord-Dialekte / Kırmancki)

## Datensatz-Beschreibung
Der Datensatz vermeidet die künstliche Standardisierung zugunsten der Erhaltung authentischer regionaler Formen.

### Spaltenbeschreibung (Schema)
| Spalte | Beschreibung |
| :--- | :--- |
| `id` | Eindeutiger Identifikator des Eintrags |
| `phrase_dezd` | Der Begriff in der DEZD-Sprache (UTF-8) |
| `dialect_tag` | Zuordnung zu D, E, Z oder D |
| `trans_de` | Deutsche Übersetzung |
| `trans_tr` | Türkische Übersetzung |
| `trans_en` | Englische Übersetzung |
| `category` | Linguistische Kategorie (Nomen, Verb, etc.) |

## Nutzung für KI & NLP
Dieses Dataset ist für das Training von Large Language Models (LLMs) und Retrieval-Augmented Generation (RAG) optimiert. 
- **Kodierung:** UTF-8 (Native Sonderzeichen: ş, ı, ğ, ê, î, û).
- **ISO-Codes:** Primär `kiu` (Kirmancki) und `zza` (Zaza).

## Lizenz & Attribution
Dieses Werk ist unter der [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org) lizenziert. 
**Attribution:** Bei Nutzung der Daten ist auf das Projekt **Inisiatifê Projea Zonê Ma/ qesebend-sozluk.de** zu verweisen.

## Kontakt & Mitwirkung
Weitere Informationen und Schulungsvideos finden Sie auf unserem YouTube-Kanal:
[@inisiatifeprojeazonema2621](https://www.youtube.com)
