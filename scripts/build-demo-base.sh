#!/usr/bin/env bash
# Build the static site with the GitHub Pages demo base path. PRD D17.
set -euo pipefail
cd "$(dirname "$0")/.."
export SITE_URL="${SITE_URL:-https://tomiwu.github.io}"
export SITE_BASE="${SITE_BASE:-/kamery-narciarskie-demo/}"
npm run build