#!/usr/bin/env bash
# Run the local gates before each commit. Same commands as .sandcastle/checks.json and the CI jobs.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run format:check
npm run lint
npm run typecheck
npm test
npm run check:data
npm run build
npm run test:e2e
