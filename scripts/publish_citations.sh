#!/bin/bash
# Read Google Scholar and publish changed citation counts.
#
# GitHub's build servers cannot reach Scholar. This uses a separate clone in
# ~/Library so it can run in the background without touching the working tree
# in Documents, which macOS blocks for scheduled jobs.

set -euo pipefail

PYTHON="${PYTHON:-python3}"
APP="${HOME}/Library/Application Support/portfolio-citations"
REPO="${APP}/repo"
LOG="${HOME}/Library/Logs/portfolio-citations.log"
LOCKDIR="${HOME}/.cache/portfolio-citation-sync.lockdir"
REMOTE="https://github.com/ryanidnani/professional-portfolio.git"

mkdir -p "$APP" "$(dirname "$LOG")" "${HOME}/.cache"
exec >>"$LOG" 2>&1
echo "---- $(date -u +%Y-%m-%dT%H:%M:%SZ) ----"

if ! mkdir "$LOCKDIR" 2>/dev/null; then
  echo "skip: another citation sync is running"
  exit 0
fi
trap 'rmdir "$LOCKDIR" 2>/dev/null || true' EXIT

export GIT_TERMINAL_PROMPT=0

if [[ ! -d "$REPO/.git" ]]; then
  git clone --branch main "$REMOTE" "$REPO"
fi

# This clone only publishes snapshots. Discard any leftover files from a
# previous run before reading Scholar.
git -C "$REPO" fetch origin main
git -C "$REPO" checkout --force --detach origin/main

if [[ ! -f "$REPO/scripts/sync_scholar.py" ]]; then
  echo "skip: sync script is not on origin/main yet"
  exit 0
fi

sync_status=0
"$PYTHON" "$REPO/scripts/sync_scholar.py" || sync_status=$?
if [[ "$sync_status" != "0" ]]; then
  echo "skip: Google Scholar could not be read"
  exit 0
fi

if git -C "$REPO" diff --quiet -- src/content/scholar-snapshot.json; then
  echo "unchanged"
  exit 0
fi

git -C "$REPO" add src/content/scholar-snapshot.json
git -C "$REPO" commit -m "Update Google Scholar citation counts."
git -C "$REPO" push origin HEAD:main
echo "published"
