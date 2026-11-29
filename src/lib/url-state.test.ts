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

	it("ignores unknown country and ulubione values", () => {
		expect(parseFilterUrl("?kraj=DE&q=x&ulubione=true&region=")).toEqual({
			country: "all",
			region: "",
			query: "x",
			onlyFavourites: false,
		});
	});

	it("reads a query that has no leading question mark", () => {
		expect(parseFilterUrl("kraj=CZ&q=pec")).toEqual({
			country: "CZ",
			region: "",
			query: "pec",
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
			onlyFavourites: true,
		};
		const search = buildFilterSearch(state);
		expect(search).toContain("ulubione=1");
		expect(parseFilterUrl(search)).toEqual(state);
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
