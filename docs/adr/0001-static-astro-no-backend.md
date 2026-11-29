# ADR 0001: Static Astro page, no backend, no proxy

Date: 2026-11-29. Status: accepted.

## Context

Tomasz wants one page with all ski webcams for personal use. The cameras come from many providers. The images and players are on the provider servers.

## Decision

- Astro with static output. One page. Small TypeScript scripts in the browser. No UI framework.
- No backend and no proxy. The browser loads images (`<img>`) and players (`<iframe>`) directly. These elements do not need CORS. The tested hosts accept a foreign `Referer`.
- The page runs locally (`npm run serve`), not on public hosting.

## Consequences

- Small and fast build. No server to maintain.
- If a provider blocks the browser requests, the tile hides. A proxy can come later as a new decision.
- HLS streams need CORS. The seed has none. A future HLS source can need the proxy.
