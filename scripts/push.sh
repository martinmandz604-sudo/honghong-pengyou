#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"

cd "${COZE_WORKSPACE_PATH}"

commit_message="${*:-}"
if [[ -z "${commit_message}" ]]; then
  commit_message="update: $(date '+%Y-%m-%d %H:%M:%S')"
fi

if [[ -z "$(git status --porcelain)" ]]; then
  echo "No changes to commit. Working tree clean."
  exit 0
fi

echo "Staging all changes..."
git add -A

echo "Committing with message: ${commit_message}"
git commit -m "${commit_message}"

echo "Pushing to remote..."
git push

echo "Done! Pushed to GitHub successfully."
