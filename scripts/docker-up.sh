#!/usr/bin/env bash
# Builds and starts the Docker stack from a clean git export.
# This avoids freezing Docker on Windows caused by node_modules being
# in the build context (hundreds of thousands of files to walk).
set -euo pipefail

STAGING="/tmp/lychee-docker-build"
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Preparing clean build context at $STAGING ..."
rm -rf "$STAGING"
mkdir -p "$STAGING"

# Export only git-tracked files — no node_modules, no .next, nothing untracked
git -C "$PROJECT_ROOT" archive HEAD | tar -x -C "$STAGING"

# .env is gitignored but required at runtime
if [ -f "$PROJECT_ROOT/.env" ]; then
  cp "$PROJECT_ROOT/.env" "$STAGING/.env"
else
  echo "WARNING: no .env found at $PROJECT_ROOT/.env — containers may fail to start"
fi

echo "==> Building images ..."
cd "$STAGING"
BUILDKIT_PROGRESS=plain docker compose build

echo "==> Starting containers ..."
docker compose up "$@"
