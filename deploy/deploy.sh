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
git fetch -q --depth 400 origin main   # enough history for the timeline of updates (tools/timeline.js)
[ "${1:-}" != "--force" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && exit 0
git reset -q --hard origin/main
# the built pages and API files (a/, api/, sitemap.xml, robots.txt) and the recordings (audio/, uploaded by hand) are not in git: keep them through the copy
rsync -a --delete --delete-excluded \
  --filter 'P /a/' --filter 'P /api/' --filter 'P /sitemap.xml' --filter 'P /robots.txt' --filter 'P /audio/' \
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
# the timeline of updates on the home page, from main's history: the log is written here (the build
# container has no git), the page data in the container
LOGFMT=$(printf '\036%%h\037%%ad\037%%P\037%%s\037%%b\037')
git log --first-parent --since=2026-12-01 --date=short --name-status -m --format="$LOGFMT" > "$out/git.log"
# and for each merge, the commits it brought in: "<merge> TAB <hashes> TAB <subjects, separated by US>"
for c in $(git log --first-parent --merges --since=2026-12-01 --format=%h); do
  printf '%s\t%s\t%s\n' "$c" "$(git log --no-merges --format=%h "$c^1..$c^2" | tr '\n' ' ')" "$(git log --no-merges --format=%s "$c^1..$c^2" | tr '\n' '\037')"
done > "$out/merges.txt"
if docker run --rm -u "$(id -u):$(id -g)" -v "$HOME/iranvij/repo:/repo:ro" -v "$out:/out" node:20-alpine \
     node /repo/tools/timeline.js /out /out/git.log /out/merges.txt >/dev/null 2>>"$HOME/iranvij/deploy-cron.err"; then
  cp "$out/js/timeline-data.js" "$HOME/iranvij/site/js/timeline-data.js"
fi
rm -rf "$out"
# the live API reads the repository itself and reloads on its own; start it if it is not running
docker start iranvij-api >/dev/null 2>&1 || true
echo "$(date -u +%FT%TZ) deployed $(git rev-parse --short HEAD)" >> "$HOME/iranvij/deploy.log"
