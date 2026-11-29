# Glossary

| Term | Meaning |
| --- | --- |
| Camera | One webcam view. One object in `data/cameras.json`. |
| Resort | Ski resort (Polish: ośrodek narciarski). One resort can have many cameras. |
| Region | Mountain range with a Polish name, for example "Tatry" or "Karkonosze". One region can be in two countries. |
| Provider | The service that publishes a camera, for example WebCamera.pl, TOPR, TMR, Holidayinfo. |
| Snapshot | A still JPEG image of a camera that the provider refreshes every few minutes. |
| Widget | A provider page that shows the snapshot and is made for an iframe. |
| Live player | A video player of the provider: an iframe page, a YouTube embed or an HLS stream. |
| HLS | HTTP Live Streaming. A video stream as `.m3u8` playlist. The page plays it with hls.js. |
| Tile | One camera in the grid: image, names, source link, star button. |
| Full-screen view | The dialog that opens when you click a tile. It shows the live player. |
| Favourite | A camera that Tomasz marked with the star. Stored in the browser (localStorage). |
| Dead camera | A camera whose snapshot or source page fails in the weekly link check. |
| Sandcastle loop | The process on the box that takes issues, runs Claude Code in Podman, and opens PRs. |
| Owner bot | The Grok Bot that owns this repository and supervises the loop. |
