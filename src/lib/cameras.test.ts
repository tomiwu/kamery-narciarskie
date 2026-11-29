import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { type Camera, loadCameras } from "./cameras.js";

const sampleCamera: Camera = {
	id: "pl-test-one",
	resort: "Test Resort",
	camera: "Test view",
	country: "PL",
	region: "Tatry",
	provider: "webcamera-pl",
	sourceUrl: "https://kamery.test/pl/test",
	resortUrl: null,
	snapshotUrl: "https://kamery.test/snap.jpg",
	live: null,
	verified: true,
};

describe("loadCameras", () => {
	it("reads an array from a JSON file", () => {
		const dir = mkdtempSync(join(tmpdir(), "cameras-"));
		const file = join(dir, "cameras.json");
		writeFileSync(file, JSON.stringify([sampleCamera, sampleCamera]));
		const cameras = loadCameras(file);
		expect(cameras).toHaveLength(2);
		expect(cameras[0]?.id).toBe("pl-test-one");
	});

	it("throws when the file is not an array", () => {
		const dir = mkdtempSync(join(tmpdir(), "cameras-"));
		const file = join(dir, "bad.json");
		writeFileSync(file, JSON.stringify({ not: "array" }));
		expect(() => loadCameras(file)).toThrow(/not an array/);
	});
});
