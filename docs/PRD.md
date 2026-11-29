# PRD: kamery-narciarskie

Status: approved in the grill on 2026-11-29. Map view (section 12) approved in the map grill on 2026-11-29. Owner: Tomasz Wu (tomiwu). Owner bot: the kamery-narciarskie code bot.
Language: ASD-STE100 Simplified Technical English. The page UI is Polish.

## 1. Goal

One static web page that shows the webcams of ski resorts in Poland, Slovakia and Czechia in one place.
Tomasz opens the page on his Mac, his phone or another device in his home network.
The home page is a map of the mountain areas with a pin for each resort (section 12). He can switch to a grid of current camera images. He clicks a pin or a tile to see the live view.
The camera grid (sections 4 to 6) comes first. The map view is the next phase, after issues #3, #4, #5, #6, #7 and #9.

## 2. Users and use

- One user: Tomasz. Personal use only. The page is not public.
- Devices: desktop browser on macOS (Safari, Chrome) and a phone (iOS Safari) in the home LAN.
- Typical use: in the morning before a ski day, check snow and weather on the slopes of a few favourite resorts.

## 3. Decisions (veto allowed)

Tomasz can veto each line. A veto changes this table and the issues.

| Id | Decision | Reason / source |
| --- | --- | --- |
| PS1 | Repository name: `tomiwu/kamery-narciarskie`. | Grill 2026-11-29, "yes". |
| PS2 | Visibility: PRIVATE. No licence file. "All rights reserved, personal use" in the README. | Grill 2026-11-29: personal use only, every source. The first recommendation (public, MIT) changed because the page uses third-party images without a licence. |
| PS3 | GitHub token: fine-grained PAT for this repository only (Contents, Issues, Pull requests, Workflows, Administration: read/write). It is on the box in `.sandcastle/.env` (git-ignored). | Grill round 2. Checked 2026-11-29: `git ls-remote` and the API work. |
| PS4 | Other secrets: `CLAUDE_CODE_OAUTH_TOKEN` (shared box loop token), `LOOP_WEBHOOK_URL` and `LOOP_WEBHOOK_KEY` (outside the repo, see section 9). No service keys. | Blueprint A3.4. |
| PS5 | Stack: Astro 7.4.13 (static output), TypeScript 6.0.3 strict, Biome 2.6.9, Vitest 5.1.2 with `@vitest/coverage-v8` 5.1.2, Playwright 1.65.1 (Chromium), hls.js 1.7.4, Ajv 8.20.0 with ajv-formats 3.0.1, serve 14.2.8, Node.js 26. | Grill PS5: newest stable versions (npm, 2026-11-29). TypeScript 7.0.2 is newer, but `@astrojs/check` 0.9.12 supports only TypeScript 5 and 6. |
| PS6 | Required CI jobs: `format`, `lint`, `typecheck`, `test`, `build`, `e2e`, `data`. All in ONE workflow file `.github/workflows/ci.yml`. No "skip if missing" step. The weekly link check is a separate scheduled workflow and does not block a merge. | Grill PS6. |
| D1 | Area: all Polish resorts with a public webcam (Carpathians and Sudety), all Slovak resorts, Czech resorts in Beskydy, Jeseníky (with Králický Sněžník) and Krkonoše. | Grill Q1. |
| D2 | Sources: every source that works technically. Provider terms are not a filter (personal use, Tomasz's decision 2026-11-29). | Grill Q2/Q3, Tomasz: "I want every source". |
| D3 | Grid: still images (snapshots). A visible tile refreshes its image about every 120 s. Tiles out of view and hidden browser tabs do not refresh. A tile without a snapshot shows the live player in the tile when the tile is in view. | Grill Q2. Phone bandwidth. |
| D4 | A click on a tile opens a full-screen live view. Order of players: `live` (`iframe`, `youtube`, or `hls` with hls.js), then the still widget (`widgetUrl`), then the large snapshot. The view always shows a link to the source page. | Grill Q2. |
| D5 | No video or image is copied, stored or re-streamed. The browser loads all media directly from the provider. | Grill Q3. Keeps the build small. |
| D6 | No proxy in v1. `<img>` and `<iframe>` do not need CORS. Research (2026-11-29) found that all tested snapshot hosts accept a foreign `Referer`. Images use `referrerpolicy="no-referrer"`. YouTube iframes keep `strict-origin-when-cross-origin`, because YouTube rejects embeds without a referrer. The seed data has no HLS URL. If a later HLS source blocks CORS, a new issue adds a small local proxy (`npm run serve:proxy`). | Task brief: "decide and record". |
| D7 | Hosting: the private repo is not published. Tomasz runs the site locally with `npm run build` and `npm run serve` (`0.0.0.0:4321`), and opens a public DEMO on GitHub Pages (D17). | Private repo. GitHub Pages on a private repo needs GitHub Pro. |
| D8 | Features v1: filter by country and by region, search box, favourites (localStorage only), full-screen view of one camera, responsive layout (phone and desktop). Filters live in the URL query, so a link keeps them. | Grill Q5. |
| D9 | Not in v1: weather beyond Open-Meteo snow (D22), open lifts, user accounts, backend. The map view, snow depth and slopes are the next phase (section 12, D18–D26). | Grill Q5, then map grill 2026-11-29. |
| D10 | Dead cameras: a weekly scheduled workflow checks every `snapshotUrl` and `sourceUrl`. It opens one GitHub issue (label `dead-camera`, NO `Sandcastle` label) for each dead camera. It does not open a second issue for the same camera. The page hides a tile when its image does not load. | Grill Q6. |
| D11 | UI language: Polish only. Code, docs, issues and commits: English (ASD-STE100). | Grill Q7. |
| D12 | Data: one file `data/cameras.json` with the schema `data/cameras.schema.json`. The seed has 177 cameras at 70 resorts (PL 99, SK 48, CZ 30) from the research of 2026-11-29 (`docs/research/providers.md`). Region = mountain range with a Polish name. The same range in two countries has the same name (for example Karkonosze, Tatry). | Research. |
| D13 | Branch protection: NOT available. GitHub returns HTTP 403 "Upgrade to GitHub Pro or make this repository public" for branch protection on this private repository (checked 2026-11-29 with the PAT, which has Administration). Same rule as `tomiwu/osa` (decision 2026-11-28: no GitHub Pro). Rule in force: the loop never merges. Tomasz merges by hand (squash) only a PR with all 7 CI jobs green. If Tomasz buys GitHub Pro, the owner bot turns on protection with the 7 required jobs, force-push off, no direct push. | GitHub API answer 2026-11-29. |
| D14 | Merge: squash only. The owner bot uses `gh pr merge --squash --match-head-commit <sha>` after Tomasz says OK. Head branches are deleted after a merge. | Blueprint A3.3. |
| D15 | Loop: Sandcastle 0.12.0, Podman with `--userns=keep-id`. Since 2026-11-29 14:40 (Tomasz: "start working using Cursor CLI", demo fast): `AGENT_PRIMARY=cursor`. The local Cursor CLI is the only agent: author `composer-2.5`, reviewer `grok-4.7-high` (a different model; `gpt-5.3-codex` is not in the Cursor plan). Claude Code (author `claude-sonnet-5-5`, reviewer `opus`) is the setup when `AGENT_PRIMARY` is not set. Fixer: up to 3 tries. No Cursor cloud agents. | Claude weekly limit until 2026-11-30 05:00 UTC. |
| D16 | Browsers: the last two versions of Safari (macOS, iOS) and Chrome. No support for old browsers. | Personal use. |
| D17 | Demo: a separate PUBLIC repo `tomiwu/kamery-narciarskie-demo` holds only the built static site (branch `main`, root, GitHub Pages). URL: https://tomiwu.github.io/kamery-narciarskie-demo/. `scripts/deploy-demo.sh` builds `origin/main` (merged code only) with `SITE_URL=https://tomiwu.github.io` and `SITE_BASE=/kamery-narciarskie-demo/` and force-pushes `dist/`. `astro.config.mjs` reads `site` and `base` from these env vars (defaults: no site, base `/`). All internal links and assets use `import.meta.env.BASE_URL`. The demo has `robots.txt` with `Disallow: /`. | Tomasz 2026-11-29 14:40: "Publish that on my GitHub pages". |
| D18 | The map is the home page. The grid stays behind a "Mapa / Siatka" switch. The URL query `widok=siatka` opens the grid. The default is the map. | Map grill Q1, Tomasz agreed 2026-11-29. |
| D19 | Map library: MapLibre GL JS, newest stable (6.20.0 on 2026-11-27), pinned, no `^`. Tiles: OpenFreeMap style `https://tiles.openfreemap.org/styles/liberty` (OpenStreetMap data, no API key, no cost). OpenFreeMap has no DEM. Hillshade and terrain come from Mapterhorn `https://tiles.mapterhorn.com/tilejson.json` (free, open CORS). The map loads only with a dynamic import when the map view is shown. | Map grill Q2. |
| D20 | Area: all regions that have cameras in `data/cameras.json` (Carpathians, Tatras, Sudetes and Krkonoše / Karkonosze in PL, CZ and SK). The first view fits all pins. Pins show resort names and cluster when the map is zoomed out. | Map grill Q3. |
| D21 | A click on a resort pin opens a panel from the right (a bottom sheet on the phone). The panel shows the resort snapshots, the live player from D4, the snow data and the slope information. Each resort has a shareable URL `#osrodek=<resortId>`. | Map grill Q4. |
| D22 | Snow: Open-Meteo snow depth and new snow, fetched at build time (no API key). A scheduled GitHub Actions workflow rebuilds the site and redeploys the demo every 3 hours. The job skips the deploy with a clear message when the deploy secret is missing (Tomasz adds the secret in GitHub settings). Pins use colour for snow depth. There is no snow guess from camera snapshots. Resort snow reports are a later, low-priority issue. | Map grill Q5; Tomasz: real snow data replaces a snapshot guess. |
| D23 | Slopes: at resort zoom, draw runs and lifts where OpenSkiData (the data behind OpenSkiMap) has them. Do not use `tiles.openskimap.org` (the project does not permit direct use of those tiles). Use the OpenSkiData download, clipped to the project area, and ship a small file with the site. | Map grill Q7; Tomasz: slopes where they are available. |
| D24 | Season: winter mode from 1 December to 15 April inclusive (timezone Europe/Warsaw), summer mode for the rest of the year. A "Zima / Lato" toggle lets Tomasz switch by hand. | Map grill Q10. |
| D25 | Summer mode keeps the same map and camera pins, hides snow and slopes, and shows MTB and road-bike routes from OpenStreetMap (Waymarked Trails tiles). Summer work has priority low and comes after the winter map. | Map grill Q11; Tomasz: seasonal use, bike later. |
| D26 | The loop finishes the open grid issues #3, #4, #5, #6, #7 and #9 first. Every map issue is blocked so that it starts only after those issues. | Map grill Q9. |


## 4. Scope v1 (user view, Polish UI)

- Header: title "Kamery narciarskie", the number of visible cameras, the search box ("Szukaj ośrodka lub kamery").
- Filters: country ("Polska", "Słowacja", "Czechy", "Wszystkie"), region (the list depends on the country), "Tylko ulubione".
- Grid of tiles. One tile: snapshot image (16:9), resort name, camera name, region, country, provider name with a link to the source page ("Źródło"), a star button ("Dodaj do ulubionych" / "Usuń z ulubionych").
- Favourite tiles come first.
- Full-screen view: live player or large image, resort and camera name, "Źródło" link, buttons "Poprzednia", "Następna", "Pełny ekran", "Zamknij". Escape closes the view. The URL hash `#kamera=<id>` opens one camera directly.
- A tile with a failed image is hidden. The footer shows "Ukryte kamery: N" when N > 0.
- Empty state: "Brak kamer dla tych filtrów."
- The map view (home page, after D18) is in section 12.

## 5. Data model

`data/cameras.json` is an array. One object for each camera. The schema `data/cameras.schema.json` is the source of truth. Fields:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | string | Unique id, starts with `pl-`, `sk-` or `cz-`. Stable: favourites use it. |
| `resort` | string | Resort name. |
| `camera` | string | Camera name (view). |
| `country` | `PL` \| `SK` \| `CZ` | Country. |
| `region` | enum | Mountain range, Polish name. |
| `provider` | enum | `webcamera-pl`, `topr`, `tmr`, `zivekamery`, `holidayinfo`, `dolnimorava`, `infoo`, `youtube`, `hvfree`, `resort`. |
| `sourceUrl` | URL | Camera page of the provider or the resort. |
| `resortUrl` | URL or null | Official resort site. |
| `snapshotUrl` | https URL or null | Still image. |
| `widgetUrl` | https URL (optional) | Still-image widget page for an iframe. |
| `live` | `{kind, url}` or null | `kind`: `iframe`, `youtube` or `hls`. |
| `verified` | boolean | The research opened the URLs on 2026-11-29. |

Seed facts: 162 cameras have a snapshot, 87 have a live player (85 iframe, 2 YouTube), 2 have only a source link (Špindlerův Mlýn overview, Vrátna).
Camera names in the seed are English. Issue "Polish camera names" changes them.
The map view adds `data/resorts.json` with a latitude and a longitude for each resort (section 12).

## 6. Architecture

- Astro static output. One page `src/pages/index.astro`. The build reads `data/cameras.json` (or the file in `CAMERAS_DATA`, for tests) and validates it.
- The build renders all tiles as HTML. Small client scripts (TypeScript, no UI framework) add refresh, filters, favourites and the full-screen view.
- Pure logic lives in `src/lib/*.ts` with unit tests: data load and validation, filter and search, favourites store, refresh schedule, player choice, link check.
- hls.js loads only when an `hls` camera opens (dynamic import).
- No backend. No analytics. No cookies. localStorage key: `kamery-narciarskie:ulubione`.

## 7. Test decisions

- Unit tests (Vitest, `npm test`): all pure logic in `src/lib/`. Coverage gate: 90 % lines and 90 % branches for `src/lib/**`.
- Data check (`npm run check:data`, CI job `data`): Ajv 2020-12 validation of `data/cameras.json` against the schema; unique ids; every region has at least one camera. No network.
- E2E (Playwright, `npm run test:e2e`, CI job `e2e`): Chromium only, two viewports (390x844 phone, 1280x800 desktop). The test build uses `CAMERAS_DATA=e2e/fixtures/cameras.json` with invented cameras on the fake host `https://kamery.test/`. Playwright serves those URLs from `e2e/fixtures/` with `page.route`. A test fails on any request to another host. NO live camera call in CI.
- The smoke test grows with each feature: grid renders, filter, search, favourites survive a reload, full-screen view opens and closes, a failed image hides its tile.
- Link check: the checker is a pure function with an injected `fetch`. Unit tests use a fake `fetch`. Only the weekly scheduled workflow calls the real providers.
- No test calls a paid API. No personal data in tests.

## 8. Limits

| Limit | Value | Effect |
| --- | --- | --- |
| GitHub Actions on a private repo (Free plan) | 2000 min per month, shared by ALL private repos of tomiwu. Each job rounds up to a full minute. | One workflow, `concurrency` with `cancel-in-progress`, npm cache, Playwright browser cache, `paths-ignore` for `docs/**` and `*.md`. Target: under 10 billed minutes per CI run. The weekly link check: about 2 min per week. |
| Branch protection and rulesets on a private repo | Need GitHub Pro (HTTP 403). | See D13. |
| GitHub Pages on a private repo | Needs GitHub Pro. | Public demo repo with the built site only (D17). |
| Box disk | `/workspace` 33 GB free, `/` 114 GB free (2026-11-29). Podman images are 2 to 5 GB each. | Own Podman store under `/home/box/.local/share/containers-kamery/`. Check free disk before an image build. Never prune other projects' images. |
| Claude subscription limit | Shared by all loops on the box. | The loop pauses until the reset time. |
| Sandcastle agent idle timeout | 1800 s. No web search in the loop. | Versions and facts are in the issue text. |
| Provider snapshot sizes | 50 to 400 KB each. 177 tiles = up to 40 MB on the first full scroll. | Lazy load, refresh only visible tiles. |

## 9. Secrets and access

- `.sandcastle/.env` (git-ignored, mode 600): `GH_TOKEN` (the PAT), `CLAUDE_CODE_OAUTH_TOKEN`, `CLAUDE_MODEL`, `REVIEW_MODEL`, `PROJECT`, `MAX_ITERATIONS`.
- `/workspace/kamery-narciarskie-secrets/loop-webhook.env` (outside the repo, mode 600): `LOOP_WEBHOOK_URL`, `LOOP_WEBHOOK_KEY`. Reason: Sandcastle copies every key of `.sandcastle/.env` into the agent container. The webhook key must stay on the host.
- Secrets never go into chat, commits, issues or logs.
- Access: the box clones the repo at `/workspace/kamery-narciarskie`. Tomasz's Mac clone: `/Users/twujec/Dev/other/yolo_ideas/kamery-narciarskie`.

## 10. Risks and open items

- R1 A provider changes its URL pattern. Mitigation: weekly link check (D10), tiles hide on error.
- R2 A provider blocks foreign `Referer` or hotlinks later. Mitigation: D6 proxy issue when it happens.
- R3 Live iframes of camera pages (for example `*.webcamera.pl`) show ads and can stop working in an iframe (`X-Frame-Options`). Mitigation: fallback order D4.
- R4 The seed is a subset. WebCamera.pl lists about 250 to 300 ski cameras. Open item: a later data issue can add more cameras.
- O1 GitHub Pro (about 4 USD per month) would allow branch protection. Tomasz's decision. Default: no. The source repo is public as of 2026-11-29, so Actions minutes and branch protection are available on the Free plan if Tomasz wants protection later.
- R5 Open-Meteo or a tile host is down. Mitigation: the last `data/snow.json` (or no colours); pins and snapshots still work; the map shows a short Polish message if the style fails to load.
- R6 The scheduled demo deploy has no secret. Mitigation: the job skips the deploy and exits 0 for that step (D22).
- O2 Tomasz must add a write deploy key or a PAT for `tomiwu/kamery-narciarskie-demo` as a repository secret (see section 12). The workflow does not invent a secret.

## 11. Delivery

The issues with the label `Sandcastle` are the plan. The first issue is the tooling skeleton and CI. The Sandcastle loop on the box does the issues in priority order and opens one PR for each issue. Tomasz merges.
Map-view issues (section 12) start only after issues #3, #4, #5, #6, #7 and #9 (D26). Tomasz asked to merge every green PR and to redeploy the demo without a new question (2026-11-29).

## 12. Map view (next phase)

Status: approved in the map grill on 2026-11-29 (Q1–Q11 and the earlier answers that Tomasz accepted). This phase starts after the open grid issues (D26).

### 12.1 What Tomasz sees

- The first view is the map (D18). A "Mapa / Siatka" control switches the view. The grid from section 4 stays, with the same filters, search and favourites.
- The map covers every region in the camera data, not only the Carpathians (D20). The first view fits all pins.
- Each resort has one pin with its name. Pins cluster when the map is zoomed out. Country, region, search and "Tylko ulubione" filters hide pins that have no remaining visible camera.
- A click on a pin opens a panel from the right on the desktop, and a bottom sheet on the phone (D21). The panel shows: resort name, region and country, snow figures (when present), the camera snapshots, and the live player (the same player as D4). A camera click in the panel opens the full-screen view from section 4.
- Each resort has a shareable URL: `#osrodek=<resortId>`. The hash `#kamera=<id>` from the grid still opens the full-screen camera view. The query `widok=siatka` opens the grid.
- In winter mode, pin colour shows snow depth. A short legend explains the colours. A resort without snow data uses a neutral colour.
- When the map is at resort zoom (about zoom 12 and above), runs and lifts from OpenSkiData appear where they exist (D23).
- Season (D24, D25): from 1 December to 15 April (Europe/Warsaw) the site starts in winter mode. The rest of the year it starts in summer mode. The "Zima / Lato" toggle overrides the date for that visit (URL query `sezon=zima` or `sezon=lato`). Summer mode keeps the pins and the cameras, hides snow colours, snow figures and slopes, and shows MTB and road-bike routes.

Polish UI labels (correct diacritics): "Mapa", "Siatka", "Zima", "Lato", "Pokrywa śnieżna", "Nowy śnieg", "Brak danych o śniegu", "Legenda śniegu". Attribution in the footer or on the map: OpenStreetMap, OpenFreeMap, Mapterhorn, Open-Meteo, OpenSkiData / OpenSkiMap, and Waymarked Trails when those layers are on.

### 12.2 Data

- `data/resorts.json` (schema `data/resorts.schema.json`): one object per resort. Fields: `id` (stable, pattern like camera ids), `name` (must match `cameras[].resort`), `country`, `region`, `lat`, `lon`. 70 resorts in the seed, all names unique. The data check joins resorts to cameras: every camera has exactly one resort; every resort has at least one camera; coordinates sit in a loose box around the project area (lat 47 to 52, lon 12 to 25).
- A helper script may geocode with OSM Nominatim (one request per second, a clear `User-Agent` with the repo URL). The script does not run in CI. The filled coordinates are committed. Wrong points are fixed by hand.
- Snow file `data/snow.json` is generated at fetch time and is git-ignored. It is not committed on a schedule (that would add noise to `main`). The build reads `SNOW_DATA` or `data/snow.json` when the file exists. When the file is missing, pins have no snow colour and the panel shows "Brak danych o śniegu". Tests use `e2e/fixtures/snow.json` and `SNOW_DATA`.
- Open-Meteo (no key): `https://api.open-meteo.com/v1/forecast` with `hourly=snow_depth` (metres; convert to cm) and `daily=snowfall_sum` (cm), `timezone=Europe/Warsaw`, `forecast_days=1`. Several resorts go in one request (comma-separated coordinates; batches of at most 20). Only the scheduled workflow and a manual `npm run fetch:snow` call the real API. CI does not.
- Slopes: a clipped OpenSkiData extract (`data/slopes.json` or two files for runs and lifts) is committed. Do not download the world file into CI or into the repo. Do not call `tiles.openskimap.org`. Target size: small enough for the static site (aim under 2 MB). Load the layer only at resort zoom.

### 12.3 Architecture

- The site stays static, one Astro output, no backend. MapLibre loads only on the map view (dynamic import), like hls.js.
- Style URL and DEM URL come from the build config (`MAP_STYLE_URL`, `MAP_TERRAIN_URL`), so tests can point them at `https://kamery.test/`.
- Pure logic in `src/lib/`: resort grouping, bounds, snow colour, season from a date, URL state for `widok` and `sezon`. Unit tests cover this logic.
- The browser still loads camera images and players only from the providers (D5). Snow figures are numbers in the built site. Slope and bike layers are map data, not camera media.

### 12.4 Tests

The rules in section 7 still apply. Additions:

- No network in unit tests or in Playwright. E2E still fails on any host other than `localhost` and `kamery.test`.
- Map style, glyphs, sprites, tiles, Mapterhorn DEM, Open-Meteo, OpenSkiData and Waymarked Trails must not be called in CI. The test build uses a fake style and fake tiles on `https://kamery.test/`. Playwright `page.route` serves them from `e2e/fixtures/`.
- Snow tests use a fixture file. The fetch function takes an injected `fetch` (same pattern as the link check).
- Keep the coverage gate at 90 % for `src/lib/**`. All 7 CI jobs stay required and green. The scheduled snow-and-deploy workflow is not a required check.

### 12.5 Scheduled rebuild and demo deploy

- Workflow (new file, not a CI required job): `schedule: cron '0 */3 * * *'` (every 3 hours, UTC) and `workflow_dispatch`.
- Steps: check out `main`, fetch Open-Meteo snow, build with `SITE_URL=https://tomiwu.github.io` and `SITE_BASE=/kamery-narciarskie-demo/`, then push `dist/` to `tomiwu/kamery-narciarskie-demo` the same way as `scripts/deploy-demo.sh`.
- `GITHUB_TOKEN` cannot push to a second repository. Tomasz must add a repository secret on `tomiwu/kamery-narciarskie` through GitHub settings (Settings → Secrets and variables → Actions). Preferred secret: `DEMO_DEPLOY_KEY`, an SSH write deploy key on `tomiwu/kamery-narciarskie-demo` only. A fine-grained PAT with Contents write on the demo repo (`DEMO_DEPLOY_TOKEN`) is the other option. The secret is never written in the repo, in an issue or in a log value.
- If the secret is missing, the job logs one clear line, skips the deploy, and does not fail the workflow for that reason. The snow fetch and the build can still run (or the deploy step is skipped after a successful build).
- Local and box deploys keep using `scripts/deploy-demo.sh` (box `gh` login, `env -u GH_TOKEN`).
