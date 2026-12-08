#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); run it on the VPS once, or again to recreate the service.
# The live part of the IranVij API (tools/api-server.js): search and filters, behind the site's nginx
# (deploy/site-iranvij.conf, location @api). It reads the data from ~/iranvij/repo, read-only, and reloads
# it by itself when a deploy changes the files. Plain Node, no packages; Docker restarts it if it stops.
#   ~/iranvij/api-container.sh            serve from ~/iranvij/repo (main)
#   ~/iranvij/api-container.sh <dir>      serve from another checkout, e.g. to try a branch
set -euo pipefail
repo="${1:-$HOME/iranvij/repo}"
docker rm -f iranvij-api >/dev/null 2>&1 || true
docker run -d --name iranvij-api --restart unless-stopped \
  --network chatboxds_web \
  -u "$(id -u):$(id -g)" --read-only --memory 256m --cpus 0.5 \
  -v "$repo:/repo:ro" \
  node:20-alpine sh -c 'until [ -f /repo/tools/api-server.js ]; do sleep 30; done; exec node /repo/tools/api-server.js 8080'
