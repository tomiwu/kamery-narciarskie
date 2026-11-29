import { describe, expect, it } from "vitest";

import {
	rectIntersectsViewport,
	shouldRefresh,
	snapshotSrc,
} from "./refresh.js";

describe("snapshotSrc", () => {
	it("adds _t from floor(nowMs / periodMs)", () => {
		expect(snapshotSrc("https://kamery.test/a.jpg", 250_000, 120_000)).toBe(
			"https://kamery.test/a.jpg?_t=2",
		);
	});

	it("replaces an existing _t query parameter", () => {
		const out = snapshotSrc(
			"https://kamery.test/a.jpg?_t=0&x=1",
			120_000,
			120_000,
		);
		const parsed = new URL(out);
		expect(parsed.searchParams.get("_t")).toBe("1");
		expect(parsed.searchParams.get("x")).toBe("1");
	});

	it("keeps other query parameters", () => {
		expect(
			snapshotSrc("https://kamery.test/a.jpg?foo=bar&baz=qux", 60_000, 120_000),
		).toBe("https://kamery.test/a.jpg?foo=bar&baz=qux&_t=0");
	});

	it("uses default period of 120000 ms", () => {
		expect(snapshotSrc("https://kamery.test/a.jpg", 359_999)).toBe(
			"https://kamery.test/a.jpg?_t=2",
		);
	});
});

describe("rectIntersectsViewport", () => {
	it("returns false when the element is above the viewport", () => {
		expect(
			rectIntersectsViewport(
				{ top: -100, bottom: -20, left: 0, right: 100 },
				800,
				600,
			),
		).toBe(false);
	});

	it("returns true when the element overlaps the viewport", () => {
		expect(
			rectIntersectsViewport(
				{ top: 50, bottom: 200, left: 10, right: 300 },
				800,
				600,
			),
		).toBe(true);
	});
});

describe("shouldRefresh", () => {
	const periodMs = 120_000;
	const nowMs = 300_000;

	it("returns false when the tile is not visible", () => {
		expect(
			shouldRefresh({
				visible: false,
				documentHidden: false,
				lastMs: 0,
				nowMs,
				periodMs,
			}),
		).toBe(false);
	});

	it("returns false when the document is hidden", () => {
		expect(
			shouldRefresh({
				visible: true,
				documentHidden: true,
				lastMs: 0,
				nowMs,
				periodMs,
			}),
		).toBe(false);
	});

	it("returns false when the period has not elapsed", () => {
		expect(
			shouldRefresh({
				visible: true,
				documentHidden: false,
				lastMs: nowMs - 119_999,
				nowMs,
				periodMs,
			}),
		).toBe(false);
	});

	it("returns true when visible, tab visible and period elapsed", () => {
		expect(
			shouldRefresh({
				visible: true,
				documentHidden: false,
				lastMs: nowMs - 120_000,
				nowMs,
				periodMs,
			}),
		).toBe(true);
	});
});
