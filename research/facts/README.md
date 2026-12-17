# Facts about Iran — research records

`facts.json`: short facts, each with its sources (`refs`), a topic, and the page of the site it relates to (`link`).
Popular claims that go further than the sources (for example "the first charter of human rights",
"the most accurate calendar in the world") are rewritten to what the sources say, with `careful: true` and a `note`.
`tools/facts.py` checks the records and writes `data/facts.json` (facts.html, the home page's fact of the day, the API).
