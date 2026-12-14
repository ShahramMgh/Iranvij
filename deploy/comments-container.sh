#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); run it on the VPS once, or again to recreate the service.
# The comments of the "Discussion" box on every page (tools/comments-server.js), behind the site's nginx
# (deploy/site-iranvij.conf, location /api/v1/comments). It reads its code from ~/iranvij/repo, read-only,
# and writes only to ~/iranvij/comments: comments.jsonl (the posts) and admin-token (the moderator's key).
# Plain Node, no packages; Docker restarts it if it stops. After a change to its code: docker restart iranvij-comments
#   ~/iranvij/comments-container.sh            serve from ~/iranvij/repo (main)
#   ~/iranvij/comments-container.sh <dir>      serve from another checkout, e.g. to try a branch
set -euo pipefail
repo="${1:-$HOME/iranvij/repo}"
data="$HOME/iranvij/comments"
mkdir -p "$data" && chmod 700 "$data"
docker rm -f iranvij-comments >/dev/null 2>&1 || true
docker run -d --name iranvij-comments --restart unless-stopped \
  --network chatboxds_web \
  -u "$(id -u):$(id -g)" --read-only --memory 128m --cpus 0.25 \
  -v "$repo:/repo:ro" -v "$data:/data" \
  node:20-alpine sh -c 'until [ -f /repo/tools/comments-server.js ]; do sleep 30; done; exec node /repo/tools/comments-server.js 8081 /data'
