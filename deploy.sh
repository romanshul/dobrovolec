#!/usr/bin/env bash
# Deploy the site to the server: copy sources, rebuild and restart the container.
# Usage: DEPLOY_HOST=user@server DEPLOY_DIR=/srv/fatherson ./deploy.sh
set -euo pipefail

: "${DEPLOY_HOST:?Set DEPLOY_HOST, e.g. user@your-server}"
DEPLOY_DIR="${DEPLOY_DIR:-/srv/fatherson}"

echo "Running tests and a local build before deploying…"
npm test
npm run build

echo "Copying sources to ${DEPLOY_HOST}:${DEPLOY_DIR}"
ssh "$DEPLOY_HOST" "mkdir -p '$DEPLOY_DIR'"
rsync -az --delete \
  --exclude node_modules --exclude dist --exclude drafts --exclude .git --exclude .DS_Store \
  ./ "$DEPLOY_HOST:$DEPLOY_DIR/"

echo "Building and restarting the container"
ssh "$DEPLOY_HOST" "cd '$DEPLOY_DIR' && docker compose up -d --build && docker image prune -f >/dev/null"

echo "Done. Check: ssh $DEPLOY_HOST 'curl -s http://127.0.0.1:8081/healthz'"
