# Overview

## What the page does

The page shows a grid of ski resort webcams. Each tile shows a current still image. Visible tiles refresh about every 2 minutes. A click opens a full-screen live view. You can filter by country and region, search, and mark favourites.

## How it is built

```
data/cameras.json  --(build: validate)-->  Astro static page (dist/)  --(npm run serve)-->  browser
                                                                                                  |
                                     camera images and players load directly from the providers <-+
```

- `data/` - the camera list and its JSON schema.
- `src/lib/` - pure TypeScript logic with unit tests.
- `src/pages/index.astro` - the only page. Polish UI.
- `src/scripts/` - small browser scripts (refresh, filters, favourites, full-screen view).
- `e2e/` - Playwright tests with fake cameras on `https://kamery.test/`.
- `scripts/` - precommit, link check, loop start and image build.
- `.sandcastle/` - the Sandcastle loop (host side). Not part of the page.

## Where it runs

On Tomasz's Mac or another computer in the home network. Not on the internet. See PRD D7.

## How work is done

GitHub issues with the label `Sandcastle` -> the Sandcastle loop on the box -> one PR for each issue -> CI (7 jobs) -> Tomasz merges.

## Status

2026-11-29: docs, seed data and loop files are on `main`. The code starts with the first issue (tooling skeleton and CI).
