# kamery-narciarskie

Ski resort webcams in Poland, Slovakia and Czechia on one page. Personal use only.

- Private repository. All rights reserved. No licence. The page shows third-party camera images for personal use. Do not publish it.
- Product rules: [docs/PRD.md](docs/PRD.md). Overview: [docs/overview.md](docs/overview.md). Terms: [GLOSSARY.md](GLOSSARY.md).

## Run on your Mac

Needs Node.js 26.

Install Node 26 with Homebrew:

```sh
brew install node@26
```

In the project folder:

```sh
npm ci
npm start
```

The terminal prints LAN URLs such as `http://192.168.x.x:4321/`. On the phone (same Wi-Fi), open that URL in Safari. Use **Share → Add to Home Screen** to pin the page. The manifest gives a dark, standalone icon.

Stop the server with **Ctrl+C** in the terminal where `npm start` runs.

## Checks

`scripts/precommit.sh` runs the same checks as CI: format, lint, typecheck, test, data, build, e2e.
