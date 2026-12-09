#!/bin/sh
# Downloads the raw sources into raw/ (not in git) and checks them against manifest.tsv.
# Usage: sh scripts/fetch_sources.sh   (run from research/pre-iranian-layers)
set -eu
mkdir -p raw
while IFS="$(printf '\t')" read -r file sha url; do
  case "$file" in ''|\#*|file) continue ;; esac
  if [ ! -f "raw/$file" ]; then
    case "$url" in
      http*) curl -sSL --fail -o "raw/$file" "$url" ;;
      *) echo "$file  missing: not downloadable $url" >&2; continue ;;
    esac
  fi
  got=$(shasum -a 256 "raw/$file" | cut -d' ' -f1)
  if [ "$sha" = "-" ]; then echo "$file  $got  (no checksum recorded yet)"
  elif [ "$got" = "$sha" ]; then echo "$file  ok"
  else echo "$file  CHECKSUM MISMATCH: $got" >&2; exit 1; fi
done < raw-manifest.tsv
