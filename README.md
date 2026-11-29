# kamery-narciarskie

Ski resort webcams in Poland, Slovakia and Czechia on one page. Personal use only.

- Private repository. All rights reserved. No licence. The page shows third-party camera images for personal use. Do not publish it.
- Product rules: [docs/PRD.md](docs/PRD.md). Overview: [docs/overview.md](docs/overview.md). Terms: [GLOSSARY.md](GLOSSARY.md).

## Run on your Mac

Needs Node.js 26.

```sh
npm ci
npm run build
npm run serve   # http://localhost:4321/ and http://<mac-ip>:4321/ in the home network
```

## Checks

`scripts/precommit.sh` runs the same checks as CI: format, lint, typecheck, test, data, build, e2e.
