import type { Camera, Country } from "./cameras.js";

export type FilterCountry = Country | "all";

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

function matchesQuery(camera: Camera, query: string): boolean {
	const folded = foldForSearch(query);
	if (folded.length === 0) {
		return true;
	}
	const haystack = [camera.resort, camera.camera, camera.region].map(
		foldForSearch,
	);
	return haystack.some((part) => part.includes(folded));
}

export function filterCameras(
	cameras: Camera[],
	options: FilterOptions,
): Camera[] {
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
		if (!matchesQuery(camera, options.query)) {
			return false;
		}
		return true;
	});
}

export function regionsFor(
	cameras: Camera[],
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
	cameras: Camera[],
	country: FilterCountry,
	region: string,
): boolean {
	if (region.length === 0) {
		return true;
	}
	return regionsFor(cameras, country).includes(region);
}
