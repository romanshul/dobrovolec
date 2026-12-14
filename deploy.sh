#!/usr/bin/env bash
# Deploy into the server's shared stack: sources go to <stack>/fatherson,
# then only the `fatherson` service is rebuilt (other sites keep running).
# Usage: ./deploy.sh  (settings from deploy.env)
#    or: DEPLOY_HOST=user@server STACK_DIR=/path/to/stack ./deploy.sh
set -euo pipefail

# Local, git-ignored settings; values passed on the command line still win
if [ -f deploy.env ]; then
  DEPLOY_HOST="${DEPLOY_HOST:-$(. ./deploy.env; echo "${DEPLOY_HOST:-}")}"
  STACK_DIR="${STACK_DIR:-$(. ./deploy.env; echo "${STACK_DIR:-}")}"
fi

: "${DEPLOY_HOST:?Set DEPLOY_HOST, e.g. user@your-server}"
: "${STACK_DIR:?Set STACK_DIR to the folder with the parent docker-compose.yml}"
SITE_DIR="$STACK_DIR/fatherson"

echo "Running tests and a local build before deploying…"
npm test
npm run build

echo "Copying sources to ${DEPLOY_HOST}:${SITE_DIR}"
ssh "$DEPLOY_HOST" "mkdir -p '$SITE_DIR'"
rsync -az --delete \
  --exclude node_modules --exclude dist --exclude drafts --exclude .git --exclude .DS_Store \
  --exclude docker-compose.yml --exclude deploy --exclude deploy.env --exclude deploy.env.example \
  ./ "$DEPLOY_HOST:$SITE_DIR/"

echo "Rebuilding the fatherson service"
ssh "$DEPLOY_HOST" "cd '$STACK_DIR' && docker compose up -d --build fatherson && docker image prune -f >/dev/null"

echo "Done. Check: ssh $DEPLOY_HOST \"docker exec fatherson-web wget -qO- http://127.0.0.1/healthz\""
