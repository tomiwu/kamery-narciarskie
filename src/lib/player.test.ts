import { describe, expect, it } from "vitest";

import type { Camera } from "./cameras.js";
import { choosePlayer, youtubeEmbedUrl } from "./player.js";

function camera(overrides: Partial<Camera> & Pick<Camera, "id">): Camera {
	return {
		resort: "Resort",
		camera: "Cam",
		country: "PL",
		region: "Tatry",
		provider: "webcamera-pl",
		sourceUrl: "https://kamery.test/x",
		resortUrl: null,
		snapshotUrl: null,
		live: null,
		verified: true,
		...overrides,
	};
}

describe("choosePlayer", () => {
	it("returns iframe when live.kind is iframe", () => {
		const c = camera({
			id: "pl-1",
			live: { kind: "iframe", url: "https://kamery.test/live" },
		});
		expect(choosePlayer(c)).toEqual({
			type: "iframe",
			url: "https://kamery.test/live",
		});
	});

	it("returns youtube with autoplay params when live.kind is youtube", () => {
		const c = camera({
			id: "pl-yt",
			live: { kind: "youtube", url: "https://www.youtube.com/embed/abc123" },
		});
		const choice = choosePlayer(c);
		expect(choice.type).toBe("youtube");
		expect(choice).toMatchObject({ type: "youtube" });
		if (choice.type !== "youtube") {
			throw new Error("expected youtube");
		}
		const u = new URL(choice.url);
		expect(u.searchParams.get("autoplay")).toBe("1");
		expect(u.searchParams.get("mute")).toBe("1");
		expect(u.searchParams.get("playsinline")).toBe("1");
	});

	it("returns hls when live.kind is hls", () => {
		const c = camera({
			id: "pl-hls",
			live: { kind: "hls", url: "https://kamery.test/stream.m3u8" },
		});
		expect(choosePlayer(c)).toEqual({
			type: "hls",
			url: "https://kamery.test/stream.m3u8",
		});
	});

	it("returns widget when only widgetUrl is set", () => {
		const c = camera({
			id: "pl-w",
			widgetUrl: "https://kamery.test/widget",
			snapshotUrl: "https://kamery.test/snap.jpg",
		});
		expect(choosePlayer(c)).toEqual({
			type: "widget",
			url: "https://kamery.test/widget",
		});
	});

	it("returns image when only snapshotUrl is set", () => {
		const c = camera({
			id: "pl-img",
			snapshotUrl: "https://kamery.test/snap.jpg",
		});
		expect(choosePlayer(c)).toEqual({
			type: "image",
			url: "https://kamery.test/snap.jpg",
		});
	});

	it("returns link when no player source exists", () => {
		const c = camera({ id: "pl-link" });
		expect(choosePlayer(c)).toEqual({ type: "link" });
	});

	it("prefers live over widget and snapshot", () => {
		const c = camera({
			id: "pl-live",
			live: { kind: "iframe", url: "https://kamery.test/live" },
			widgetUrl: "https://kamery.test/widget",
			snapshotUrl: "https://kamery.test/snap.jpg",
		});
		expect(choosePlayer(c).type).toBe("iframe");
	});
});

describe("youtubeEmbedUrl", () => {
	it("adds autoplay, mute and playsinline to a bare embed URL", () => {
		const url = youtubeEmbedUrl("https://www.youtube.com/embed/xyz");
		const u = new URL(url);
		expect(u.searchParams.get("autoplay")).toBe("1");
		expect(u.searchParams.get("mute")).toBe("1");
		expect(u.searchParams.get("playsinline")).toBe("1");
	});

	it("keeps existing query params and overwrites autoplay-related ones", () => {
		const url = youtubeEmbedUrl(
			"https://www.youtube.com/embed/xyz?start=30&autoplay=0",
		);
		const u = new URL(url);
		expect(u.searchParams.get("start")).toBe("30");
		expect(u.searchParams.get("autoplay")).toBe("1");
		expect(u.searchParams.get("mute")).toBe("1");
		expect(u.searchParams.get("playsinline")).toBe("1");
	});
});
