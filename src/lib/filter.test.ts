import { describe, expect, it } from "vitest";

import type { Camera } from "./cameras.js";
import {
	filterCameras,
	foldForSearch,
	regionValidForCountry,
	regionsFor,
} from "./filter.js";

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

const fixtures: Camera[] = [
	camera({
		id: "pl-1",
		resort: "Białka",
		camera: "Slope",
		country: "PL",
		region: "Tatry",
	}),
	camera({
		id: "sk-1",
		resort: "Špindlerův Mlýn",
		camera: "Horní",
		country: "SK",
		region: "Karkonosze",
	}),
	camera({
		id: "pl-2",
		resort: "Zakopane",
		camera: "Gubałówka",
		country: "PL",
		region: "Tatry",
	}),
	camera({
		id: "cz-1",
		resort: "Pec",
		camera: "Lanovka",
		country: "CZ",
		region: "Jesioniki",
	}),
];

describe("foldForSearch", () => {
	it("folds Polish and Czech diacritics for case-insensitive match", () => {
		expect(foldForSearch("Białka")).toBe("bialka");
		expect(foldForSearch("bialka")).toBe("bialka");
		expect(foldForSearch("Špindlerův")).toBe("spindleruv");
	});
});

describe("filterCameras", () => {
	it("returns all cameras for empty query and all countries", () => {
		const result = filterCameras(fixtures, {
			country: "all",
			region: "",
			query: "",
			onlyFavourites: false,
			favourites: new Set(),
		});
		expect(result).toHaveLength(4);
	});

	it("filters by country", () => {
		const result = filterCameras(fixtures, {
			country: "SK",
			region: "",
			query: "",
			onlyFavourites: false,
			favourites: new Set(),
		});
		expect(result.map((c) => c.id)).toEqual(["sk-1"]);
	});

	it("filters by region", () => {
		const result = filterCameras(fixtures, {
			country: "all",
			region: "Tatry",
			query: "",
			onlyFavourites: false,
			favourites: new Set(),
		});
		expect(result.map((c) => c.id)).toEqual(["pl-1", "pl-2"]);
	});

	it("searches resort, camera and region without diacritics", () => {
		expect(
			filterCameras(fixtures, {
				country: "all",
				region: "",
				query: "bialka",
				onlyFavourites: false,
				favourites: new Set(),
			}).map((c) => c.id),
		).toEqual(["pl-1"]);

		expect(
			filterCameras(fixtures, {
				country: "all",
				region: "",
				query: "spindleruv",
				onlyFavourites: false,
				favourites: new Set(),
			}).map((c) => c.id),
		).toEqual(["sk-1"]);

		expect(
			filterCameras(fixtures, {
				country: "all",
				region: "",
				query: "tatry",
				onlyFavourites: false,
				favourites: new Set(),
			}).map((c) => c.id),
		).toEqual(["pl-1", "pl-2"]);
	});

	it("returns no cameras when region is not in the selected country", () => {
		const result = filterCameras(fixtures, {
			country: "PL",
			region: "Jesioniki",
			query: "",
			onlyFavourites: false,
			favourites: new Set(),
		});
		expect(result).toHaveLength(0);
	});

	it("filters favourites only", () => {
		const result = filterCameras(fixtures, {
			country: "all",
			region: "",
			query: "",
			onlyFavourites: true,
			favourites: new Set(["pl-2", "cz-1"]),
		});
		expect(result.map((c) => c.id)).toEqual(["pl-2", "cz-1"]);
	});
});

describe("regionsFor", () => {
	it("lists regions for a country with Polish collation", () => {
		const plRegions = regionsFor(fixtures, "PL");
		expect(plRegions).toEqual(["Tatry"]);
	});

	it("lists all regions for all countries", () => {
		const all = regionsFor(fixtures, "all");
		expect(all).toEqual(["Jesioniki", "Karkonosze", "Tatry"]);
	});
});

describe("regionValidForCountry", () => {
	it("accepts an empty region and rejects a region outside the country", () => {
		expect(regionValidForCountry(fixtures, "PL", "")).toBe(true);
		expect(regionValidForCountry(fixtures, "PL", "Jesioniki")).toBe(false);
		expect(regionValidForCountry(fixtures, "PL", "Tatry")).toBe(true);
	});
});
