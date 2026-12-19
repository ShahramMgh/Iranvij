# Festivals of Iran — research records

Each JSON file here holds festival records, one per festival, in English and Persian side by side (`x`, `x_fa`).
`tools/festivals.py` reads them, adds links to the rest of the site, and writes `js/festivals.js` and `data/festivals.json`.

Rules for every record:
- every statement comes from a source listed in its `refs`, fetched when the record was written;
- the oldest written evidence is kept apart from legend; a legend is given as a legend, with who tells it;
- dates follow Iran's official Solar Hijri calendar (month 1–12, day); `eve: true` means it is kept on the evening of that day (Chaharshanbe Suri: the Tuesday evening before the last Wednesday of Esfand, worked out for each year);
- pictures are Wikimedia Commons files whose licence was checked (CC0, public domain, CC BY, CC BY-SA, with a named author);
- Persian text writes «پارسی» for the language and prefers Persian-origin words.
