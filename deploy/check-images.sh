#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); the live one is on the VPS.
# Weekly (cron, Monday 05:00 UTC): ask Wikimedia Commons whether every picture the atlas uses still
# exists, with tools/check-data.js --images in a throwaway Node container. The result goes to
# ~/iranvij/image-check.log; a line "IMAGES MISSING" there means a picture was deleted or renamed.
set -uo pipefail
log="$HOME/iranvij/image-check.log"
res=$(docker run --rm -v "$HOME/iranvij/repo:/repo:ro" node:20-alpine node /repo/tools/check-data.js --images 2>&1)
code=$?
missing=$(printf '%s\n' "$res" | grep -c "missing on Commons" || true)
{
  echo "=== $(date -u +%FT%TZ) commit $(git -C "$HOME/iranvij/repo" rev-parse --short HEAD)"
  if [ "$code" -eq 0 ]; then echo "ok: every picture found on Commons"; else echo "IMAGES MISSING ($missing) or check failed:"; printf '%s\n' "$res" | grep -E "✗|error" | head -40; fi
} >> "$log"
