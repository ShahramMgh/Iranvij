#!/bin/sh
# OCR a scanned dialect book page by page (Tesseract, Persian + English, grey, 300 dpi or $DPI).
# Usage (from research/pre-iranian-layers): sh scripts/ocr_book.sh raw/dialects/NAME.pdf
# Output: raw/dialects/ocr/NAME/pNNN.txt, one file per page (git-ignored: the books are under copyright).
set -e
if [ "$1" = "--page" ]; then
  pdf="$2"; out="$3"; p=$(printf %03d "$4")
  [ -s "$out/p$p.txt" ] && exit 0
  pdftoppm -f "$4" -l "$4" -r "${DPI:-300}" -gray -png "$pdf" "$out/img$p"
  tesseract "$out"/img$p*.png "$out/p$p" -l fas+eng --psm 6 >/dev/null 2>&1
  rm -f "$out"/img$p*.png
  exit 0
fi
pdf="$1"; name=$(basename "$pdf" .pdf); out="raw/dialects/ocr/$name"; mkdir -p "$out"
n=$(pdfinfo "$pdf" | awk '/^Pages:/{print $2}')
seq 1 "$n" | xargs -P "${JOBS:-6}" -n 1 sh "$0" --page "$pdf" "$out"
echo "$name: $n pages, $(ls "$out" | grep -c txt) OCR files"
