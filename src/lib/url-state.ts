import type { Country } from "./cameras.js";
import type { FilterCountry } from "./filter.js";

const COUNTRIES = new Set<Country>(["PL", "SK", "CZ"]);

export interface FilterUrlState {
	country: FilterCountry;
	region: string;
	query: string;
	onlyFavourites: boolean;
}

export const defaultFilterUrlState = (): FilterUrlState => ({
	country: "all",
	region: "",
	query: "",
	onlyFavourites: false,
});

export function parseFilterUrl(search: string): FilterUrlState {
	const params = new URLSearchParams(
		search.startsWith("?") ? search.slice(1) : search,
	);
	const state = defaultFilterUrlState();

	const kraj = params.get("kraj");
	if (kraj !== null && COUNTRIES.has(kraj as Country)) {
		state.country = kraj as Country;
	}

	const region = params.get("region");
	if (region !== null && region.length > 0) {
		state.region = region;
	}

	const q = params.get("q");
	if (q !== null) {
		state.query = q;
	}

	if (params.get("ulubione") === "1") {
		state.onlyFavourites = true;
	}

	return state;
}

export function buildFilterSearch(state: FilterUrlState): string {
	const params = new URLSearchParams();
	if (state.country !== "all") {
		params.set("kraj", state.country);
	}
	if (state.region.length > 0) {
		params.set("region", state.region);
	}
	if (state.query.length > 0) {
		params.set("q", state.query);
	}
	if (state.onlyFavourites) {
		params.set("ulubione", "1");
	}
	const serialized = params.toString();
	return serialized.length > 0 ? `?${serialized}` : "";
}
