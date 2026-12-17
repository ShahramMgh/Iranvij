#!/usr/bin/env python3
"""histoviz — facts about Iran (facts.html, the home page's fact of the day, the API).

Reads research/facts/facts.json (each fact with its sources; popular claims that go too far are rewritten from the
sources and flagged "careful", with a note), checks every record, and writes data/facts.json.
    python3 tools/facts.py
"""
import json, os, sys
ROOT = os.path.join(os.path.dirname(__file__), "..")
P = lambda *a: os.path.join(ROOT, *a)
TOPICS = {"science", "calendar", "faith", "engineering", "archaeology", "empire", "language", "literature", "art", "nature", "heritage", "festival"}
PAGES = {"explore.html", "beliefs.html", "festivals.html", "languages.html", "old-persian.html", "avestan.html", "middle-persian.html", "parthian.html",
         "elamite.html", "proto-elamite.html", "glossary.html", "etymology.html", "language-tree.html", "readers.html", "listen.html", "research.html", "facts.html"}
F = json.load(open(P("research/facts/facts.json"), encoding="utf8"))
bad, seen = [], set()
for f in F:
    for k in ("id", "topic", "title", "title_fa", "text", "text_fa", "refs"):
        if not f.get(k): bad.append((f.get("id"), "missing " + k))
    if f.get("id") in seen: bad.append((f["id"], "duplicate id"))
    seen.add(f.get("id"))
    if f.get("topic") not in TOPICS: bad.append((f.get("id"), "topic " + str(f.get("topic"))))
    if f.get("link") not in PAGES: f["link"] = "explore.html"
    if "فارسی" in f.get("text_fa", "") + f.get("title_fa", ""): bad.append((f["id"], "فارسی → پارسی"))
    if not all(r.get("url", "").startswith("http") for r in f.get("refs", [])): bad.append((f["id"], "a source without a URL"))
if bad:
    for b in bad: print("  ", *b)
    sys.exit("facts: %d problems" % len(bad))
json.dump(F, open(P("data/facts.json"), "w", encoding="utf8"), ensure_ascii=False)
print(len(F), "facts,", sum(1 for f in F if f.get("careful")), "corrected from popular claims,", sum(1 for f in F if f.get("img")), "with pictures")
