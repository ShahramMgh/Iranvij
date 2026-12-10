#!/bin/sh
# OCR several catalogued books one after the other (400 dpi), then write each one's clean text.
# Usage (from research/pre-iranian-layers): sh scripts/ocr_books.sh ID [ID ...]
# Books with a text layer are better read with pdftotext; this script is for scans.
for id in "$@"; do
  DPI=400 sh scripts/ocr_book.sh "raw/dialects/books/$id.pdf" && python3 scripts/clean_ocr_text.py "$id"
done
