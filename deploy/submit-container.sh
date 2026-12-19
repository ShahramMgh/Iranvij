#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); run it on the VPS once, or again to recreate the service.
# The sources sent through the form of sources.html (tools/submit-server.js), behind the site's nginx
# (deploy/site-iranvij.conf, location /api/v1/submit). It reads its code from ~/iranvij/repo, read-only,
# and writes only to ~/iranvij/submit: submissions/ (in quarantine, never served) and admin-token.
# Plain Node, no packages; Docker restarts it if it stops. After a change to its code: docker restart iranvij-submit
#   ~/iranvij/submit-container.sh            serve from ~/iranvij/repo (main)
#   ~/iranvij/submit-container.sh <dir>      serve from another checkout, e.g. to try a branch
set -euo pipefail
repo="${1:-$HOME/iranvij/repo}"
data="$HOME/iranvij/submit"
mkdir -p "$data" && chmod 700 "$data"
docker rm -f iranvij-submit >/dev/null 2>&1 || true
docker run -d --name iranvij-submit --restart unless-stopped \
  --network chatboxds_web \
  -u "$(id -u):$(id -g)" --read-only --memory 256m --cpus 0.25 \
  -v "$repo:/repo:ro" -v "$data:/data" \
  node:20-alpine sh -c 'until [ -f /repo/tools/submit-server.js ]; do sleep 30; done; exec node /repo/tools/submit-server.js 8082 /data'
