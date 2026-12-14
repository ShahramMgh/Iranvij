<div align="center">

# IranVij · یادگار ایران

**The Iranian Heritage: an atlas of 100,000 years of the Iranian plateau, place by place, in English and Persian.**

**یادگار ایران: اطلسی از صد هزار سال تاریخ فلات ایران، جای به جای، به فارسی و انگلیسی.**

[**Open the atlas →**](https://iranvij.satrap.cloud/explore.html) &nbsp;·&nbsp; [Home](https://iranvij.satrap.cloud/) &nbsp;·&nbsp; [Beliefs of Iran](https://iranvij.satrap.cloud/beliefs.html) &nbsp;·&nbsp; [Open data API](https://iranvij.satrap.cloud/api.html) &nbsp;·&nbsp; [نسخهٔ فارسی](https://iranvij.satrap.cloud/?lang=fa)

[![Live site](https://img.shields.io/badge/live-iranvij.satrap.cloud-1f3a8a)](https://iranvij.satrap.cloud)
[![Code: MIT](https://img.shields.io/badge/code-MIT-2a9d8f)](LICENSE)
[![Content: CC BY-NC-SA 4.0](https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-c8963e)](LICENSE-CONTENT.md)
![Languages: English, Persian](https://img.shields.io/badge/languages-English%20·%20فارسی-555)

<img src="docs/screenshots/home.jpg" alt="The IranVij home page: the title, a line of the Bisotun inscription in Old Persian cuneiform, and a map of the plateau whose points are the atlas's entries" width="100%">

</div>

From Neanderthal caves in the Zagros to the twentieth century: the sites, kingdoms, rulers, poets, scholars,
inscriptions, revolts and finds of Iran and its neighbours, on a map and a timeline. Every entry has a date, a place,
an article, pictures and the sources it rests on.

## At a glance

| | |
|---|---|
| **838 entries** | sites, kingdoms, rulers, events, poets and scholars, inscriptions, climate, finds held abroad |
| **47 dynasties** | from Elam to the Pahlavis, with king lists, maps, coins and family trees |
| **56 peoples and languages** | the Iranian and neighbouring peoples of the plateau |
| **14 beliefs** | from prehistoric ritual to the faiths born in modern Iran |
| **1,103 pictures** | from Wikimedia Commons, each credited with its author and licence |
| **Two languages** | every page in English and in Persian (right to left) |

## What you can do

### Follow the kingdoms on the map, year by year

The atlas puts every entry on a map and a timeline. Pick a period or dynasty, slide the years, search in any
spelling (Susa, Shush, شوش), or switch to the *Map of Time* to watch borders change.

<img src="docs/screenshots/atlas.jpg" alt="The atlas: periods and dynasties on the left, a map of the plateau with every entry as a point, a time slider and the timeline below" width="100%">

### Read the story of any place, ruler or event

Each entry opens into a full article: the date (marked when it is debated), where it happened with a small
locator map, its kingdom, pictures, related entries and numbered sources. Every entry also has its own page that
search engines and link previews can read, such as [`/a/e262.html`](https://iranvij.satrap.cloud/a/e262.html).

<img src="docs/screenshots/article.jpg" alt="An article page: the stele of Untash-Napirisha as the header picture, the debated date, a short summary and the In context box with a locator map" width="100%">

### See what Iran believed, through time

[Beliefs of Iran](https://iranvij.satrap.cloud/beliefs.html) sets fourteen beliefs on one time chart, from the
ritual of the first villages through Elamite religion, Zoroastrianism, Mithra, Manichaeism and Mazdak to the faiths
born in modern Iran. For each it says first what we know it from, and then what is still debated.

<img src="docs/screenshots/beliefs.jpg" alt="Beliefs of Iran: a time chart with one coloured bar per belief, from prehistoric ritual to the present" width="100%">

### Also inside

- **Guided tours** through periods and themes.
- **Family trees** of the dynasties.
- **Peoples and languages**: each people's homeland, language family and history.
- **The Proto-Elamite script**: an introduction to the undeciphered script, with its
  [sign list](https://iranvij.satrap.cloud/proto-elamite-signlist.html) and
  [tablet corpus](https://iranvij.satrap.cloud/proto-elamite-tablets.html).
- **[The Elamite language](https://iranvij.satrap.cloud/elamite.html)**: an introduction.
- **[Languages of Iran](https://iranvij.satrap.cloud/languages.html)**: one reference page for each written language of
  ancient Iran — Proto-Elamite, Elamite, Old Persian, Avestan, Parthian, Middle Persian, Bactrian, Sogdian, Khwarezmian
  and Saka — with its script letter by letter, grammar, main texts and photographs of the objects that carry it.
- **Print or save any article as PDF.**
- **[Open data API](https://iranvij.satrap.cloud/api.html)**: the whole atlas and the dialect glossary as JSON, with search and filters (see below).

## به فارسی

<img src="docs/screenshots/home-fa.jpg" alt="صفحهٔ نخست یادگار ایران به فارسی" width="100%">

<div dir="rtl">

یادگار ایران اطلسی سرچشمه‌دار است، ساخته از یافته‌های باستان‌شناسی، سنگ‌نبشته‌ها و نوشته‌های نویسندگان کهن.
پادشاهی‌ها را سال به سال بر نقشه دنبال کنید و هر جایگاه، فرمانروا یا رویداد را با داستان، تصویرها و
سرچشمه‌هایش بگشایید. همهٔ صفحه‌ها به فارسی نیز هستند: [یادگار ایران به فارسی](https://iranvij.satrap.cloud/?lang=fa).

</div>

## Open data API

Everything in the atlas is also available as JSON, free, with no key: entries with their articles, sources and
pictures, dynasties with their rulers, beliefs and peoples, in English and Persian.
**Documentation and a live tester: [iranvij.satrap.cloud/api.html](https://iranvij.satrap.cloud/api.html).**

```sh
curl "https://iranvij.satrap.cloud/api/v1/search?q=persepolis"        # any spelling, English or Persian
curl "https://iranvij.satrap.cloud/api/v1/year/-330"                  # what was going on in 330 BCE
curl "https://iranvij.satrap.cloud/api/v1/entries?near=32.19,48.25&km=40"
curl "https://iranvij.satrap.cloud/api/v1/fa/entries.geojson"         # every entry as a map point, in Persian
curl "https://iranvij.satrap.cloud/api/v1/glossary/search?q=xuar"     # the dialect glossary, by word or Persian meaning
curl "https://iranvij.satrap.cloud/api/v1/glossary/dialects/kelardashti.json"   # one dialect with all its words
```

The ready-made files are built on each deploy by `tools/build-api.js`; search and filters are answered by
`tools/api-server.js`, a small dependency-free Node service. Both read the data through `tools/lib/atlas.js`, and the glossary through `tools/lib/glossary.js`.
The data keeps its licence (CC BY-NC-SA 4.0, see below).

## How the content is written

- **Sourced, not remembered.** Entries cite the sources they rest on: Encyclopaedia Iranica, Britannica, museum
  catalogues, CDLI, peer-reviewed work and, as one source among others, Wikipedia. Older articles that rest on
  Wikipedia alone are being rewritten from further sources.
- **Debated means said to be debated.** Disputed dates, numbers and famous anecdotes are attributed ("according to
  Herodotus…") or left out. Entries whose date is not agreed are flagged and shown without a hard year.
- **Plain language.** British spelling in English; Persian prefers Persian-origin words. The region is called
  Southwest Asia (آسیای باختری).

**Corrections are welcome.** Please [open an issue](https://github.com/ShahramMgh/Iranvij/issues/new) with the
entry, the problem and a source.

## Languages

Every page works in English and Persian (right to left). Switch with the EN / فارسی button, or link with
`?lang=fa` / `?lang=en`. English texts live in `js/*.js`; their Persian versions in `js/fa/`, applied by
`js/fa-apply.js` and `js/i18n.js`.

## Running it locally

It is a static site: plain HTML, CSS and JavaScript, with no build step. The map uses
[Leaflet](https://leafletjs.com/) from a CDN.

```sh
git clone https://github.com/ShahramMgh/Iranvij.git
cd Iranvij
python3 -m http.server 8000
# open http://localhost:8000
```

After changing any data file, run the data check (Node 18+):

```sh
node tools/check-data.js
```

It checks ids, dates, links between entries, pictures and the Persian translations, and refreshes the list of
recent changes shown on the home page.

## Project layout

```
index.html, explore.html, beliefs.html, …   pages
css/                                         styles (css/tile.css is the current design)
languages.html, old-persian.html, …          the language pages: css/lang.css, css/lang-series.css,
                                             js/lang-series.js (the list of pages), js/fa/lang-<page>.js (Persian)
js/data.js                                   entries, categories and eras
js/enrich.js                                 article text, pictures, sources, related entries
js/beliefs.js, peoples.js, dynasties.js, …   topic data
js/credits.js                                picture authors and licences (generated)
js/fa/                                       Persian versions of all content
js/app.js, fullpage.js, …                    the application
tools/                                       data check, entry-page builder and helper scripts
deploy/                                      server scripts (see below)
docs/                                        roadmap, fact-check notes, screenshots
```

## Pictures and credits

Pictures come from Wikimedia Commons. Every caption names the picture's author and licence, read from Commons
into `js/credits.js`. The language pages write each photograph's author and licence into its caption directly. After adding pictures, refresh it:

```sh
node tools/check-data.js --credits
```

## Deployment

Pushing to `main` publishes the site. The server checks GitHub once a minute and, when `main` has a new commit,
copies the files to https://iranvij.satrap.cloud (see `deploy/deploy.sh`). Work happens on branches and reaches
`main` through pull requests.

On each deploy the server also builds a static page for every entry, in English and Persian, with a sitemap
(`tools/build-pages.js`; `a/<id>.html`), so that search engines and link previews can find each article,
and the API's JSON files (`tools/build-api.js`; `api/v1/`). The live part of the API runs in its own container
(`deploy/api-container.sh`) and reloads the data by itself after each deploy.
Pictures are served through a cache on the server (`/img/`, see `deploy/site-iranvij.conf`), with Wikimedia Commons
as the fallback. Once a week the server checks that every picture still exists on Commons
(`deploy/check-images.sh`).

## Licence

- **Code** (HTML, CSS, JavaScript application and tools): [MIT](LICENSE).
- **Texts and data** (entries, articles, translations and the other content in `js/data.js`, `js/enrich.js`,
  `js/fa/` and the topic data files): [CC BY-NC-SA 4.0](LICENSE-CONTENT.md). You may share and adapt them for
  non-commercial use, with credit, under the same licence.
- **Pictures** are shown from Wikimedia Commons and keep their own licences; each is credited where it appears.
  The pictures inside the screenshots in `docs/screenshots/` keep their licences too.
- Map tiles © OpenStreetMap contributors and Esri. Historical borders from the
  [historical-basemaps](https://github.com/aourednik/historical-basemaps) project (CC BY-SA).

© 2026 Shahram Maghami
