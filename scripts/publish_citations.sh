#!/bin/bash
# Read Google Scholar from this Mac and publish changed citation counts.
# GitHub's build servers cannot reach Scholar, so a change is committed on a
# detached checkout of origin/main and pushed. That push rebuilds the site.
# The working tree is left alone, including any uncommitted edits.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PYTHON="${PYTHON:-python3}"
LOG="${HOME}/Library/Logs/portfolio-citations.log"
LOCKDIR="${HOME}/.cache/portfolio-citation-sync.lockdir"
WT="${HOME}/.cache/portfolio-citation-sync"

mkdir -p "$(dirname "$LOG")" "${HOME}/.cache"
exec >>"$LOG" 2>&1
echo "---- $(date -u +%Y-%m-%dT%H:%M:%SZ) ----"

if ! mkdir "$LOCKDIR" 2>/dev/null; then
  echo "skip: another citation sync is running"
  exit 0
fi

cleanup() {
  if [[ -d "$WT" ]]; then
    git -C "$ROOT" worktree remove --force "$WT" >/dev/null 2>&1 || rm -rf "$WT"
  fi
  rmdir "$LOCKDIR" 2>/dev/null || true
}
trap cleanup EXIT

cd "$ROOT"
git fetch origin main

if ! git rev-parse --verify main >/dev/null 2>&1; then
  echo "skip: local main branch is missing"
  exit 0
fi

ahead="$(git rev-list --count origin/main..main)"
if [[ "$ahead" != "0" ]]; then
  echo "skip: local main has ${ahead} unpushed commit(s)"
  exit 0
fi

git worktree remove --force "$WT" >/dev/null 2>&1 || rm -rf "$WT"
git worktree prune
git worktree add --detach "$WT" origin/main

if [[ ! -f "$WT/scripts/sync_scholar.py" ]]; then
  echo "skip: sync script is not on origin/main yet"
  exit 0
fi

sync_status=0
"$PYTHON" "$WT/scripts/sync_scholar.py" || sync_status=$?
if [[ "$sync_status" != "0" ]]; then
  echo "skip: Google Scholar could not be read"
  exit 0
fi

if git -C "$WT" diff --quiet -- src/content/scholar-snapshot.json; then
  echo "unchanged"
  exit 0
fi

git -C "$WT" add src/content/scholar-snapshot.json
git -C "$WT" commit -m "Update Google Scholar citation counts."
git -C "$WT" push origin HEAD:main
echo "published"
