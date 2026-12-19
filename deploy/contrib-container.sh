#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); run it on the VPS once, or again to recreate the service.
# The contributors' service of contribute.html and moderate.html (tools/contrib-server.js), behind the site's nginx
# (deploy/site-iranvij.conf, location /api/v1/contrib). It reads its code from ~/iranvij/repo, read-only, and writes
# only to ~/iranvij/contrib: people.json (registrations) and items/ (what contributors send, in quarantine, never served).
# It uses the moderator key of the comments service (~/iranvij/comments/admin-token, mounted read-only), so one key
# opens the whole moderation page. Plain Node, no packages; Docker restarts it if it stops.
# After a change to its code: docker restart iranvij-contrib
#   ~/iranvij/contrib-container.sh            serve from ~/iranvij/repo (main)
#   ~/iranvij/contrib-container.sh <dir>      serve from another checkout, e.g. to try a branch
set -euo pipefail
repo="${1:-$HOME/iranvij/repo}"
data="$HOME/iranvij/contrib"
token="$HOME/iranvij/comments/admin-token"
[ -f "$token" ] || { echo "no moderator key at $token: start the comments service first" >&2; exit 1; }
mkdir -p "$data" && chmod 700 "$data"
docker rm -f iranvij-contrib >/dev/null 2>&1 || true
docker run -d --name iranvij-contrib --restart unless-stopped \
  --network chatboxds_web \
  -u "$(id -u):$(id -g)" --read-only --memory 256m --cpus 0.25 \
  -v "$repo:/repo:ro" -v "$data:/data" -v "$token:/run/admin-token:ro" \
  -e ADMIN_TOKEN_FILE=/run/admin-token \
  node:20-alpine sh -c 'until [ -f /repo/tools/contrib-server.js ]; do sleep 30; done; exec node /repo/tools/contrib-server.js 8083 /data'
