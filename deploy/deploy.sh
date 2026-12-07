#!/usr/bin/env bash
# A copy of this file is kept in the repo (deploy/); the live one is on the VPS.
# IranVij (histoviz) deploy: pull main from GitHub and publish the static files.
# Run by the GitHub Action over SSH (forced command of the deploy key) or by hand.
# Lives at ~/iranvij/deploy.sh on the VPS; files are served from ~/iranvij/site
# by the "iranvij" container, behind hooshang-nginx (iranvij.satrap.cloud).
set -euo pipefail
exec 9>/tmp/iranvij-deploy.lock
flock -w 120 9
cd "$HOME/iranvij/repo"
git fetch -q --depth 1 origin main
git reset -q --hard origin/main
rsync -a --delete --delete-excluded \
  --exclude '.git' --exclude '.github' --exclude 'docs/' --exclude 'tools/' --exclude 'deploy/' --exclude '*.md' \
  ./ "$HOME/iranvij/site/"
echo "$(date -u +%FT%TZ) deployed $(git rev-parse --short HEAD)" | tee -a "$HOME/iranvij/deploy.log"
