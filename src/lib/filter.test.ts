import { describe, expect, it } from "vitest";

import type { Camera } from "./cameras.js";
import {
	filterCameras,
	type FilterOptions,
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

function options(overrides: Partial<FilterOptions> = {}): FilterOptions {
	return {
		country: "all",
		region: "",
		query: "",
		onlyFavourites: false,
		favourites: new Set<string>(),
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
		expect(foldForSearch("Łomnica")).toBe("lomnica");
		expect(foldForSearch("Špindlerův")).toBe("spindleruv");
	});
});

describe("filterCameras", () => {
	it("returns all cameras for an empty query", () => {
		expect(filterCameras(fixtures, options()).map((c) => c.id)).toEqual([
			"pl-1",
			"sk-1",
			"pl-2",
			"cz-1",
		]);
	});

	it("filters by country", () => {
		expect(
			filterCameras(fixtures, options({ country: "SK" })).map((c) => c.id),
		).toEqual(["sk-1"]);
	});

	it("filters by region", () => {
		expect(
			filterCameras(fixtures, options({ region: "Tatry" })).map((c) => c.id),
		).toEqual(["pl-1", "pl-2"]);
	});

	it("searches resort, camera and region without diacritics", () => {
		expect(
			filterCameras(fixtures, options({ query: "BIAŁKA" })).map((c) => c.id),
		).toEqual(["pl-1"]);

		expect(
			filterCameras(fixtures, options({ query: "spindleruv" })).map(
				(c) => c.id,
			),
		).toEqual(["sk-1"]);

		expect(
			filterCameras(fixtures, options({ query: "gubalowka" })).map((c) => c.id),
		).toEqual(["pl-2"]);

		expect(
			filterCameras(fixtures, options({ query: "tatry" })).map((c) => c.id),
		).toEqual(["pl-1", "pl-2"]);
	});

	it("returns no cameras when the region is not in the selected country", () => {
		expect(
			filterCameras(fixtures, options({ country: "PL", region: "Jesioniki" })),
		).toHaveLength(0);
	});

	it("filters favourites only", () => {
		expect(
			filterCameras(
				fixtures,
				options({
					onlyFavourites: true,
					favourites: new Set(["pl-2", "cz-1"]),
				}),
			).map((c) => c.id),
		).toEqual(["pl-2", "cz-1"]);
	});
});

describe("regionsFor", () => {
	it("lists the regions that have cameras in that country", () => {
		expect(regionsFor(fixtures, "PL")).toEqual(["Tatry"]);
	});

	it("lists each shared region once for all countries", () => {
		const shared = [
			camera({ id: "pl", country: "PL", region: "Tatry" }),
			camera({ id: "sk", country: "SK", region: "Tatry" }),
			camera({ id: "cz", country: "CZ", region: "Jesioniki" }),
		];
		expect(regionsFor(shared, "all")).toEqual(["Jesioniki", "Tatry"]);
		expect(regionsFor(shared, "SK")).toEqual(["Tatry"]);
	});

	it("sorts regions with Polish collation", () => {
		const named = [
			{ country: "PL" as const, region: "Łomnica" },
			{ country: "PL" as const, region: "Lubin" },
			{ country: "PL" as const, region: "Śnieżka" },
			{ country: "PL" as const, region: "Sudety" },
			{ country: "PL" as const, region: "Azory" },
			{ country: "PL" as const, region: "Ącka" },
		];
		expect(regionsFor(named, "PL")).toEqual([
			"Azory",
			"Ącka",
			"Lubin",
			"Łomnica",
			"Sudety",
			"Śnieżka",
		]);
	});
});

describe("regionValidForCountry", () => {
	it("accepts an empty region and rejects a region outside the country", () => {
		expect(regionValidForCountry(fixtures, "PL", "")).toBe(true);
		expect(regionValidForCountry(fixtures, "PL", "Jesioniki")).toBe(false);
		expect(regionValidForCountry(fixtures, "PL", "Tatry")).toBe(true);
	});
});
