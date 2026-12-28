#!/usr/bin/env bash
# Create the GitHub issues from .github/issues/*.md. Run once, after pushing the repo.
# Usage: scripts/create-issues.sh gdg-cloud-riyadh/site
set -euo pipefail
repo="${1:?usage: $0 owner/repo}"
for f in "$(dirname "$0")"/../.github/issues/*.md; do
  title="$(head -n1 "$f" | sed 's/^# //')"
  body="$(tail -n +3 "$f")"
  gh issue create --repo "$repo" --title "$title" --body "$body"
done
