#!/usr/bin/env bash
# Einmalig ausführen (benötigt GitHub CLI: https://cli.github.com, eingeloggt via `gh auth login`)
set -euo pipefail
REPO=luzern-gastro-finder
gh repo create "$REPO" --public --source=. --remote=origin --push
OWNER=$(gh api user --jq .login)
gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null
echo "Live in ca. 1 Minute: https://$OWNER.github.io/$REPO/"
