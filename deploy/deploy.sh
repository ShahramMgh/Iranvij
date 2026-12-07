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
rsync -a --delete --delete-excluded \
  --exclude '.git' --exclude '.github' --exclude 'docs/' --exclude 'tools/' --exclude 'deploy/' --exclude '*.md' \
  ./ "$HOME/iranvij/site/"
echo "$(date -u +%FT%TZ) deployed $(git rev-parse --short HEAD)" >> "$HOME/iranvij/deploy.log"
