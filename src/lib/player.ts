import type { Camera } from "./cameras.js";

export type PlayerChoice =
	| { type: "iframe"; url: string }
	| { type: "youtube"; url: string }
	| { type: "hls"; url: string }
	| { type: "widget"; url: string }
	| { type: "image"; url: string }
	| { type: "link" };

export function youtubeEmbedUrl(url: string): string {
	const parsed = new URL(url);
	parsed.searchParams.set("autoplay", "1");
	parsed.searchParams.set("mute", "1");
	parsed.searchParams.set("playsinline", "1");
	return parsed.toString();
}

/** Picks the player for the full-screen view. Order matches PRD D4. */
export function choosePlayer(camera: Camera): PlayerChoice {
	const live = camera.live;
	if (live?.kind === "iframe") {
		return { type: "iframe", url: live.url };
	}
	if (live?.kind === "youtube") {
		return { type: "youtube", url: youtubeEmbedUrl(live.url) };
	}
	if (live?.kind === "hls") {
		return { type: "hls", url: live.url };
	}
	if (camera.widgetUrl) {
		return { type: "widget", url: camera.widgetUrl };
	}
	if (camera.snapshotUrl) {
		return { type: "image", url: camera.snapshotUrl };
	}
	return { type: "link" };
}
