import { describe, expect, it } from "vitest";

import { buildFilterSearch, parseFilterUrl } from "./url-state.js";

describe("parseFilterUrl", () => {
	it("reads known query params", () => {
		expect(parseFilterUrl("?kraj=SK&region=Tatry&q=bialka&ulubione=1")).toEqual(
			{
				country: "SK",
				region: "Tatry",
				query: "bialka",
				onlyFavourites: true,
			},
		);
	});

	it("ignores unknown country values", () => {
		expect(parseFilterUrl("?kraj=DE&q=x")).toEqual({
			country: "all",
			region: "",
			query: "x",
			onlyFavourites: false,
		});
	});

	it("returns defaults for an empty query", () => {
		expect(parseFilterUrl("")).toEqual({
			country: "all",
			region: "",
			query: "",
			onlyFavourites: false,
		});
	});
});

describe("buildFilterSearch", () => {
	it("round-trips filter state through the URL", () => {
		const state = {
			country: "PL" as const,
			region: "Beskid Żywiecki",
			query: "szczyrk",
			onlyFavourites: false,
		};
		const parsed = parseFilterUrl(buildFilterSearch(state));
		expect(parsed).toEqual({
			country: "PL",
			region: "Beskid Żywiecki",
			query: "szczyrk",
			onlyFavourites: false,
		});
	});

	it("omits default values", () => {
		expect(
			buildFilterSearch({
				country: "all",
				region: "",
				query: "",
				onlyFavourites: false,
			}),
		).toBe("");
	});
});
