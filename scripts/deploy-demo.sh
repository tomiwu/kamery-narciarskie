#!/usr/bin/env bash
# Deploy the demo: build origin/main (merged code only) for GitHub Pages and push dist/ to the
# PUBLIC repo tomiwu/kamery-narciarskie-demo (branch main, root). PRD D17.
# Site: https://tomiwu.github.io/kamery-narciarskie-demo/
# Auth: the box gh login (repo scope). The box GH_TOKEN can be invalid, so the script drops it.
# No secret is in this file or in the demo repo.
set -euo pipefail
unset GH_TOKEN
DEMO_REPO="${DEMO_REPO:-tomiwu/kamery-narciarskie-demo}"
export SITE_URL="${SITE_URL:-https://tomiwu.github.io}"
export SITE_BASE="${SITE_BASE:-/kamery-narciarskie-demo/}"
REPO="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
cleanup() { git -C "$REPO" worktree remove --force "$TMP/src" 2>/dev/null || true; rm -rf "$TMP"; }
trap cleanup EXIT

git -C "$REPO" fetch -q origin main
git -C "$REPO" worktree add -q --detach "$TMP/src" origin/main
SHA="$(git -C "$TMP/src" rev-parse --short HEAD)"
echo "Build origin/main $SHA with base $SITE_BASE"
cd "$TMP/src"
npm ci --no-audit --no-fund
npm run build
[ -f dist/index.html ] || { echo "dist/index.html is missing" >&2; exit 1; }
grep -q "$SITE_BASE" dist/index.html || { echo "dist/index.html has no link under $SITE_BASE (set base in astro.config from SITE_BASE)" >&2; exit 1; }

cd dist
touch .nojekyll
printf 'User-agent: *\nDisallow: /\n' > robots.txt
git init -q -b main
git -c user.name="Kamery narciarskie bot" -c user.email="tomiwu20@gmail.com" add -A
git -c user.name="Kamery narciarskie bot" -c user.email="tomiwu20@gmail.com" commit -q -m "Deploy tomiwu/kamery-narciarskie@$SHA"
git push -q --force "https://github.com/${DEMO_REPO}.git" main
echo "Deployed $SHA to https://github.com/${DEMO_REPO} -> ${SITE_URL}${SITE_BASE}"
