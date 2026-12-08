# IranVij — The Iranian Heritage

**یادگار ایران — اطلسی از ۱۰۰٬۰۰۰ سال تاریخ فلات ایران، به فارسی و انگلیسی**

An interactive, sourced atlas of the Iranian plateau and its neighbours across 100,000 years: from Neanderthal
caves in the Zagros to the present day, on a map and a timeline, in English and Persian.

**Live:** https://iranvij.satrap.cloud

---

## What is in it

| Page | What it shows |
|---|---|
| [Home](https://iranvij.satrap.cloud/) | Entry point, an overview map and what is new in the atlas |
| [Atlas](https://iranvij.satrap.cloud/explore.html) | The main dashboard: timeline, map and the region's kingdoms, with a full article for each entry |
| [Beliefs of Iran](https://iranvij.satrap.cloud/beliefs.html) | The beliefs and religions of Iran from prehistoric ritual to the faiths born in modern Iran, on one time chart |
| [Proto-Elamite script](https://iranvij.satrap.cloud/proto-elamite.html) | A reference to the undeciphered script, with its [sign list](https://iranvij.satrap.cloud/proto-elamite-signlist.html) and [tablet corpus](https://iranvij.satrap.cloud/proto-elamite-tablets.html) |
| [The Elamite language](https://iranvij.satrap.cloud/elamite.html) | An introduction to Elamite |

The atlas holds over 800 entries (sites, kingdoms, rulers, poets and scholars, inscriptions, revolts, climate,
Iranian finds and collections abroad), each with a date, a place on the map, an article, pictures from Wikimedia
Commons and a list of sources. Topic pages, family trees of dynasties and guided tours are built from the same data.

## How the content is written

- **Sourced, not remembered.** Entries cite the sources they rest on: Encyclopaedia Iranica, Britannica, museum
  catalogues, CDLI, peer-reviewed work and, as one source among others, Wikipedia. Older articles that rest on
  Wikipedia alone are being rewritten from further sources.
- **Debated means said to be debated.** Disputed dates, numbers and famous anecdotes are attributed ("according to
  Herodotus…") or left out. Entries whose date is not agreed are flagged and shown without a hard year.
- **Plain language.** British spelling in English; Persian prefers Persian-origin words. The region is called
  Southwest Asia (آسیای باختری), not the "Middle East".

Corrections are welcome: please open an issue with the entry, the problem and a source.

## Languages

Every page works in English and Persian (right-to-left). Switch with the EN / فارسی button, or link with
`?lang=fa` / `?lang=en`. English texts live in `js/*.js`; their Persian versions in `js/fa/`, applied by
`js/fa-apply.js` and `js/i18n.js`.

## Running it locally

It is a static site: plain HTML, CSS and JavaScript, with no build step. The map uses
[Leaflet](https://leafletjs.com/) from a CDN.

```sh
git clone https://github.com/ShahramMgh/Iranvij.satrap.git
cd Iranvij.satrap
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
js/data.js                                   entries, categories and eras
js/enrich.js                                 article text, pictures, sources, related entries
js/beliefs.js, peoples.js, dynasties.js, …   topic data
js/fa/                                       Persian versions of all content
js/app.js, fullpage.js, …                    the application
tools/                                       data check and helper scripts
deploy/                                      server scripts (see below)
```

## Deployment

Pushing to `main` publishes the site. The server checks GitHub once a minute and, when `main` has a new commit,
copies the files to https://iranvij.satrap.cloud (see `deploy/deploy.sh`). Work happens on branches and reaches
`main` through pull requests.

On each deploy the server also builds a static page for every entry, in English and Persian, with a sitemap
(`tools/build-pages.js`; `a/<id>.html`), so that search engines and link previews can find each article.
Pictures are served through a cache on the server (`/img/`, see `deploy/site-iranvij.conf`), with Wikimedia Commons
as the fallback. Once a week the server checks that every picture still exists on Commons
(`deploy/check-images.sh`).

## Pictures and credits

Pictures come from Wikimedia Commons. Every caption names the picture's author and licence, read from Commons
into `js/credits.js`. After adding pictures, refresh it:

```sh
node tools/check-data.js --credits
```

## Licence

- **Code** (HTML, CSS, JavaScript application and tools): [MIT](LICENSE).
- **Texts and data** (entries, articles, translations and the other content in `js/data.js`, `js/enrich.js`,
  `js/fa/` and the topic data files): [CC BY-NC-SA 4.0](LICENSE-CONTENT.md). You may share and adapt them for
  non-commercial use, with credit, under the same licence.
- **Pictures** are shown from Wikimedia Commons and keep their own licences; each is credited where it appears.
- Map tiles © OpenStreetMap contributors and Esri. Historical borders from the
  [historical-basemaps](https://github.com/aourednik/historical-basemaps) project (CC BY-SA).

© 2026 Shahram Maghami
