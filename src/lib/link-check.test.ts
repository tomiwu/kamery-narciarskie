import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import type { Camera } from "./cameras.js";
import { checkCameraLinks } from "./link-check.js";

const baseCamera: Camera = {
	id: "pl-link-one",
	resort: "Test Resort",
	camera: "Slope view",
	country: "PL",
	region: "Tatry",
	provider: "webcamera-pl",
	sourceUrl: "https://kamery.test/source",
	resortUrl: null,
	snapshotUrl: "https://kamery.test/snap.jpg",
	live: null,
	verified: true,
};

function jsonResponse(
	status: number,
	headers: Record<string, string> = {},
): Response {
	return new Response(null, { status, headers });
}

describe("checkCameraLinks", () => {
	it("accepts a snapshot with HTTP 200 and an image content-type", async () => {
		const fetchFn = vi.fn(async (input: string | URL | Request) => {
			const url = String(input);
			if (url.includes("snap")) {
				return jsonResponse(200, { "content-type": "image/jpeg" });
			}
			return jsonResponse(200);
		});

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead).toHaveLength(0);
	});

	it("marks a snapshot dead when HTTP 200 returns HTML", async () => {
		const fetchFn = vi.fn(async (input: string | URL | Request) => {
			const url = String(input);
			if (url.includes("snap")) {
				return jsonResponse(200, { "content-type": "text/html" });
			}
			return jsonResponse(200);
		});

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead).toEqual([
			expect.objectContaining({
				id: "pl-link-one",
				url: "https://kamery.test/snap.jpg",
				reason: expect.stringMatching(/image/i),
			}),
		]);
	});

	it("marks a URL dead on HTTP 404", async () => {
		const fetchFn = vi.fn(async () => jsonResponse(404));

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead.length).toBeGreaterThanOrEqual(1);
		expect(dead.some((d) => d.reason.includes("404"))).toBe(true);
	});

	it("succeeds when the first attempt times out and the retry returns an image", async () => {
		vi.useFakeTimers();
		const attempts = new Map<string, number>();

		const fetchFn = vi.fn(
			async (input: string | URL | Request, init?: RequestInit) => {
				const url = String(input);
				const n = (attempts.get(url) ?? 0) + 1;
				attempts.set(url, n);

				if (url.includes("snap") && n === 1) {
					await new Promise<void>((resolve) => {
						const signal = init?.signal;
						if (!signal) {
							resolve();
							return;
						}
						signal.addEventListener("abort", () => resolve(), { once: true });
					});
					throw new DOMException("Aborted", "AbortError");
				}
				if (url.includes("snap")) {
					return jsonResponse(200, { "content-type": "image/png" });
				}
				return jsonResponse(200);
			},
		);

		const promise = checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 100,
			retryDelayMs: 50,
		});

		try {
			await vi.advanceTimersByTimeAsync(500);
			const dead = await promise;
			expect(dead).toHaveLength(0);
		} finally {
			vi.useRealTimers();
		}
	});

	it("never runs more than 8 fetches at the same time", async () => {
		let active = 0;
		let maxActive = 0;
		const releaseQueue: Array<() => void> = [];

		const fetchFn = vi.fn(async () => {
			active += 1;
			maxActive = Math.max(maxActive, active);
			await new Promise<void>((resolve) => {
				releaseQueue.push(resolve);
			});
			active -= 1;
			return jsonResponse(200, { "content-type": "image/jpeg" });
		});

		const cameras: Camera[] = Array.from({ length: 12 }, (_, i) => ({
			...baseCamera,
			id: `pl-link-${i}`,
			snapshotUrl: `https://kamery.test/snap-${i}.jpg`,
			sourceUrl: `https://kamery.test/source-${i}`,
		}));

		const checkPromise = checkCameraLinks(cameras, fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});

		while (releaseQueue.length < 8) {
			await Promise.resolve();
		}
		expect(maxActive).toBeLessThanOrEqual(8);

		while (releaseQueue.length > 0) {
			const next = releaseQueue.shift();
			next?.();
			await Promise.resolve();
		}

		await checkPromise;
		expect(maxActive).toBeLessThanOrEqual(8);
	});

	it("marks both URLs dead when fetch always fails", async () => {
		const fetchFn = vi.fn(async () => {
			throw new Error("network down");
		});

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 10,
			retryDelayMs: 1,
		});
		expect(dead).toHaveLength(2);
		expect(dead.every((d) => d.reason.includes("timed out"))).toBe(true);
	});

	it("checks only the source URL when snapshotUrl is null", async () => {
		const noSnap = { ...baseCamera, snapshotUrl: null };
		const fetchFn = vi.fn(async () => jsonResponse(200));

		const dead = await checkCameraLinks([noSnap], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead).toHaveLength(0);
		expect(fetchFn).toHaveBeenCalledTimes(1);
		expect(fetchFn).toHaveBeenCalledWith(
			noSnap.sourceUrl,
			expect.objectContaining({ method: "GET" }),
		);
	});

	it("uses a missing content-type in the snapshot reason", async () => {
		const fetchFn = vi.fn(async (input: string | URL | Request) => {
			const url = String(input);
			if (url.includes("snap")) {
				return jsonResponse(200);
			}
			return jsonResponse(200);
		});

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead[0]?.reason).toContain("missing");
	});

	it("cancels the response body after the headers", async () => {
		let cancels = 0;
		const fetchFn = vi.fn(async () => {
			const stream = new ReadableStream({
				start(controller) {
					controller.enqueue(new Uint8Array([1, 2, 3]));
				},
				cancel() {
					cancels += 1;
				},
			});
			return new Response(stream, {
				status: 200,
				headers: { "content-type": "image/jpeg" },
			});
		});

		const dead = await checkCameraLinks([baseCamera], fetchFn, {
			timeoutMs: 5_000,
			retryDelayMs: 1,
		});
		expect(dead).toHaveLength(0);
		expect(cancels).toBe(2);
	});

	it("ignores the link report file", () => {
		const gitignore = readFileSync(
			new URL("../../.gitignore", import.meta.url),
			"utf8",
		);
		expect(gitignore.split("\n")).toContain("link-report.json");
	});
});
