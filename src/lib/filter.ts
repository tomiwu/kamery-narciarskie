import type { Country } from "./cameras.js";

export type FilterCountry = Country | "all";

type FilterableCamera = {
	id: string;
	country: Country;
	region: string;
	resort: string;
	camera: string;
};

export interface FilterOptions {
	country: FilterCountry;
	region: string;
	query: string;
	onlyFavourites: boolean;
	favourites: ReadonlySet<string>;
}

const collator = new Intl.Collator("pl");

export function foldForSearch(text: string): string {
	return text
		.normalize("NFD")
		.replace(/\p{M}/gu, "")
		.replace(/[łŁ]/g, "l")
		.toLowerCase();
}

function matchesQuery(camera: FilterableCamera, foldedQuery: string): boolean {
	if (foldedQuery.length === 0) {
		return true;
	}
	return [camera.resort, camera.camera, camera.region].some((part) =>
		foldForSearch(part).includes(foldedQuery),
	);
}

export function filterCameras<T extends FilterableCamera>(
	cameras: readonly T[],
	options: FilterOptions,
): T[] {
	const foldedQuery = foldForSearch(options.query);
	return cameras.filter((camera) => {
		if (options.onlyFavourites && !options.favourites.has(camera.id)) {
			return false;
		}
		if (options.country !== "all" && camera.country !== options.country) {
			return false;
		}
		if (options.region.length > 0 && camera.region !== options.region) {
			return false;
		}
		return matchesQuery(camera, foldedQuery);
	});
}

export function regionsFor(
	cameras: readonly { country: Country; region: string }[],
	country: FilterCountry,
): string[] {
	const set = new Set<string>();
	for (const camera of cameras) {
		if (country === "all" || camera.country === country) {
			set.add(camera.region);
		}
	}
	return [...set].sort((a, b) => collator.compare(a, b));
}

export function regionValidForCountry(
	cameras: readonly { country: Country; region: string }[],
	country: FilterCountry,
	region: string,
): boolean {
	if (region.length === 0) {
		return true;
	}
	return regionsFor(cameras, country).includes(region);
}
