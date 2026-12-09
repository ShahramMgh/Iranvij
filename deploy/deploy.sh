#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); the live one is on the VPS.
# IranVij (histoviz) deploy: publish main from GitHub to iranvij.satrap.cloud.
# Cron runs it every minute; it only copies files when main has a new commit.
# Files go to ~/iranvij/site, served by the "iranvij" container behind hooshang-nginx.
#   ~/iranvij/deploy.sh          publish if main changed
#   ~/iranvij/deploy.sh --force  publish now
set -euo pipefail
exec 9>/tmp/iranvij-deploy.lock
flock -n 9 || exit 0
cd "$HOME/iranvij/repo"
git fetch -q --depth 1 origin main
[ "${1:-}" != "--force" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && exit 0
git reset -q --hard origin/main
# the built pages and API files (a/, api/, sitemap.xml, robots.txt) are not in git: keep them through the copy
rsync -a --delete --delete-excluded \
  --filter 'P /a/' --filter 'P /api/' --filter 'P /sitemap.xml' --filter 'P /robots.txt' \
  --exclude '.git' --exclude '.github' --exclude 'docs/' --exclude 'tools/' --exclude 'deploy/' --exclude '*.md' \
  ./ "$HOME/iranvij/site/"
# one static page per entry, for search engines and link previews (tools/build-pages.js), and the API's
# ready-made JSON files (tools/build-api.js), built in a throwaway Node container; a failed build leaves
# the previous files in place
out="$HOME/iranvij/pages-build"; rm -rf "$out"; mkdir -p "$out"
if docker run --rm -u "$(id -u):$(id -g)" -v "$HOME/iranvij/repo:/repo:ro" -v "$out:/out" node:20-alpine \
     node /repo/tools/build-pages.js /out >/dev/null 2>>"$HOME/iranvij/deploy-cron.err"; then
  rsync -a --delete "$out/a/" "$HOME/iranvij/site/a/"
  cp "$out/sitemap.xml" "$out/robots.txt" "$HOME/iranvij/site/"
fi
if docker run --rm -u "$(id -u):$(id -g)" -v "$HOME/iranvij/repo:/repo:ro" -v "$out:/out" node:20-alpine \
     node /repo/tools/build-api.js /out >/dev/null 2>>"$HOME/iranvij/deploy-cron.err"; then
  mkdir -p "$HOME/iranvij/site/api"
  rsync -a --delete "$out/api/" "$HOME/iranvij/site/api/"
fi
rm -rf "$out"
# the live API reads the repository itself and reloads on its own; start it if it is not running
docker start iranvij-api >/dev/null 2>&1 || true
echo "$(date -u +%FT%TZ) deployed $(git rev-parse --short HEAD)" >> "$HOME/iranvij/deploy.log"
