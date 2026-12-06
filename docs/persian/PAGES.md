# Extra notes for the reference-page batches (pages-*)

These batches come from four static reference pages on Elamite and Proto-Elamite writing.
Each input item is `"English plain text": "English HTML"`. Output the same keys, with the value
replaced by the **Persian HTML**:
- Keep every tag and attribute exactly (`<em>`, `<strong>`, `<a href=…>`, `<span class=…>`, `<sup>`, `<br>`):
  same tags, same attributes, same count; only the text between them changes. Move tags so they
  wrap the Persian equivalent of what they wrapped in English.
- Keep untouched: sign codes and catalogue numbers (M288, N14, P008123, CDLI, ATF), transliterations
  and Elamite/Akkadian/Sumerian words in italics (e.g. *sunki*, *Napirisha* stays as the name but in
  Persian script when it is a proper name of a person/god/place; romanised linguistic forms like
  *-ri*, *hutta-* stay Latin), grammatical abbreviations (1sg, 3pl, SOV), bibliography (author names,
  titles, years in references stay as they are, Latin script), URLs.
- § section numbers: «§۱ — …». Use Persian digits in running text but keep Latin digits inside codes.
- Terms: cuneiform = «خط میخی»; Linear Elamite = «ایلامی خطی»; Proto-Elamite = «ایلامی آغازین» (as in the glossary);
  proto-cuneiform = «میخی آغازین»; sign = «نشانه»; tablet = «لوح»; logogram = «واژه‌نگار»;
  syllabogram = «هجانگار»; determinative = «نشانهٔ تعیین‌کننده» (or «پیش‌نشانه» where clearer);
  decipherment = «رمزگشایی»; inscription = «سنگ‌نبشته» (on stone) / «نبشته»; seal = «مهر»;
  agglutinative = «پیوندی»; suffix = «پسوند»; isolate = «زبان تک‌افتاده»; ration = «جیره».
  Elam = «ایلام», Elamite = «ایلامی», Susa = «شوش», Anshan = «انشان», Persepolis = «تخت جمشید»,
  Bisotun = «بیستون», Chogha Zanbil = «چغازنبیل».
- Single-word table headings and filter buttons stay single words.
- In `signs` (sign-list data), translate `semantic` and `notes` as plain text (no HTML).
