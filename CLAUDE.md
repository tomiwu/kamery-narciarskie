# Rules for agents in this repository

## Language
- Code, comments, docs, issues, PRs and commit messages: English, ASD-STE100 Simplified Technical English. Short sentences.
- Page UI text (labels, buttons, messages, `aria-label`, `alt`): Polish, with correct diacritics (ą, ć, ę, ł, ń, ó, ś, ź, ż).

## Product facts (do not change without a PRD decision)
- Read `docs/PRD.md` section 3 (decisions) and the sections that the issue names.
- Personal use only. The page is not public. Do not add analytics, cookies, a backend or a public deploy.
- The browser loads camera images and players directly from the providers. Do not copy, store or re-stream images or video.
- The camera list is `data/cameras.json`. Its schema `data/cameras.schema.json` is the source of truth. A change to the shape needs a change to the schema, the types and the data check.

## Stack (exact versions in the issues)
- Astro (static output), TypeScript strict, no UI framework. Biome for format and lint. Vitest with coverage. Playwright (Chromium). Node.js 26.
- Pure logic in `src/lib/*.ts` with unit tests. Browser scripts in `src/scripts/*.ts` stay thin: they call `src/lib`.
- Keep the page light: lazy images, no large libraries. hls.js loads only with a dynamic import.

## Commands (all must pass before a commit; run `scripts/precommit.sh`)
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run check:data`, `npm run build`, `npm run test:e2e`.
- Use the formatter (`npm run format`). Do not format by hand.

## Tests
- Test behaviour that the user can see. Red-Green-Refactor: a failing test first.
- NO network in tests. E2E uses `e2e/fixtures/cameras.json` with fake cameras on `https://kamery.test/` and `page.route`. A request to another host fails the test.
- Do not weaken or skip a test. Do not lower the coverage gate. Do not disable a lint rule to pass.

## Git
- One issue = one branch = one PR. Commit messages start with `RALPH: #<issue>`. End with `## Verification` (the command and the pasted real output).
- Never commit secrets. `.sandcastle/.env` is git-ignored.
- Do not edit `docs/PRD.md`, `.sandcastle/`, `.claude/` or `.cursor/`. Edit `.github/` only when the issue tells you to.
- The host pushes and opens the PR. Nobody but Tomasz merges.
