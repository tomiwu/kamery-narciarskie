import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
	type Camera,
	countryLabel,
	groupForGrid,
	loadCameras,
	providerLabel,
} from "./cameras.js";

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

describe("countryLabel", () => {
	it("maps country codes to Polish names", () => {
		expect(countryLabel("PL")).toBe("Polska");
		expect(countryLabel("SK")).toBe("Słowacja");
		expect(countryLabel("CZ")).toBe("Czechy");
	});
});

describe("providerLabel", () => {
	it("maps provider ids to display names", () => {
		expect(providerLabel("webcamera-pl")).toBe("WebCamera.pl");
		expect(providerLabel("topr")).toBe("TOPR");
		expect(providerLabel("tmr")).toBe("TMR");
		expect(providerLabel("zivekamery")).toBe("ŽiveKamery.sk");
		expect(providerLabel("holidayinfo")).toBe("Holidayinfo");
		expect(providerLabel("dolnimorava")).toBe("Dolní Morava");
		expect(providerLabel("infoo")).toBe("infoo.net");
		expect(providerLabel("youtube")).toBe("YouTube");
		expect(providerLabel("hvfree")).toBe("hvfree.net");
		expect(providerLabel("resort")).toBe("Strona ośrodka");
	});
});

describe("groupForGrid", () => {
	it("sorts by country, then region, resort and camera", () => {
		const unsorted = [
			camera({
				id: "cz-a",
				country: "CZ",
				region: "Jesioniki",
				resort: "Z Resort",
				camera: "Z cam",
			}),
			camera({
				id: "sk-a",
				country: "SK",
				region: "Tatry",
				resort: "A Resort",
				camera: "A cam",
			}),
			camera({
				id: "pl-b",
				country: "PL",
				region: "Karkonosze",
				resort: "B Resort",
				camera: "B cam",
			}),
			camera({
				id: "pl-a",
				country: "PL",
				region: "Tatry",
				resort: "A Resort",
				camera: "A cam",
			}),
		];
		const sorted = groupForGrid(unsorted);
		expect(sorted.map((c) => c.id)).toEqual(["pl-a", "pl-b", "sk-a", "cz-a"]);
	});

	it("sorts by resort and camera when country and region match", () => {
		const unsorted = [
			camera({
				id: "pl-2",
				resort: "B Resort",
				camera: "B view",
				region: "Tatry",
			}),
			camera({
				id: "pl-1",
				resort: "A Resort",
				camera: "A view",
				region: "Tatry",
			}),
			camera({
				id: "pl-3",
				resort: "A Resort",
				camera: "Z view",
				region: "Tatry",
			}),
		];
		const sorted = groupForGrid(unsorted);
		expect(sorted.map((c) => c.id)).toEqual(["pl-1", "pl-3", "pl-2"]);
	});

	it("sorts resort and camera names in Polish letter order", () => {
		const unsorted = [
			camera({
				id: "pl-2",
				resort: "Świeradów",
				camera: "Szczyt",
				region: "Karkonosze",
			}),
			camera({
				id: "pl-1",
				resort: "Szklarska",
				camera: "Środek",
				region: "Karkonosze",
			}),
			camera({
				id: "pl-3",
				resort: "Szklarska",
				camera: "Szczyt",
				region: "Karkonosze",
			}),
		];
		const sorted = groupForGrid(unsorted);
		expect(sorted.map((c) => c.id)).toEqual(["pl-3", "pl-1", "pl-2"]);
	});
});
