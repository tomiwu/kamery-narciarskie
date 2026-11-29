import type { Camera } from "../lib/cameras.js";
import {
	filterCameras,
	type FilterCountry,
	regionValidForCountry,
	regionsFor,
} from "../lib/filter.js";
import {
	buildFilterSearch,
	defaultFilterUrlState,
	parseFilterUrl,
	type FilterUrlState,
} from "../lib/url-state.js";

type CameraRow = Pick<
	Camera,
	"id" | "country" | "region" | "resort" | "camera"
>;

function readCameraIndex(): CameraRow[] {
	const text = document.getElementById("camera-index")?.textContent;
	if (!text) {
		return [];
	}
	return JSON.parse(text) as CameraRow[];
}

function countryFromButton(button: HTMLButtonElement): FilterCountry {
	const value = button.dataset.country;
	if (value === "PL" || value === "SK" || value === "CZ") {
		return value;
	}
	return "all";
}

function fillRegionSelect(
	select: HTMLSelectElement,
	regions: readonly string[],
	selected: string,
): void {
	select.replaceChildren();
	const allOption = document.createElement("option");
	allOption.value = "";
	allOption.textContent = "Wszystkie regiony";
	select.append(allOption);
	for (const region of regions) {
		const option = document.createElement("option");
		option.value = region;
		option.textContent = region;
		select.append(option);
	}
	select.value = regions.includes(selected) ? selected : "";
}

function initGridFilters(): void {
	const cameras = readCameraIndex();
	const countryButtons = document.querySelectorAll<HTMLButtonElement>(
		"[data-filter-country]",
	);
	const regionSelect = document.querySelector(
		"#filter-region",
	) as HTMLSelectElement;
	const searchInput = document.querySelector(
		"#filter-search",
	) as HTMLInputElement;
	const countEl = document.querySelector("#camera-count") as HTMLElement;
	const emptyState = document.querySelector("#filter-empty") as HTMLElement;
	const clearButton = document.querySelector(
		"#filter-clear",
	) as HTMLButtonElement;
	const tiles = document.querySelectorAll<HTMLElement>(
		"article[data-camera-id]",
	);

	let state: FilterUrlState = parseFilterUrl(window.location.search);

	const render = (): void => {
		if (!regionValidForCountry(cameras, state.country, state.region)) {
			state = { ...state, region: "" };
		}

		const visible = new Set(
			filterCameras(cameras, {
				...state,
				favourites: new Set<string>(),
			}).map((camera) => camera.id),
		);

		for (const tile of tiles) {
			tile.hidden = !visible.has(tile.dataset.cameraId ?? "");
		}

		countEl.textContent = `Kamer: ${visible.size} / ${cameras.length}`;
		emptyState.hidden = visible.size > 0;

		for (const button of countryButtons) {
			const pressed = countryFromButton(button) === state.country;
			button.setAttribute("aria-pressed", pressed ? "true" : "false");
		}

		fillRegionSelect(
			regionSelect,
			regionsFor(cameras, state.country),
			state.region,
		);

		const search = buildFilterSearch(state);
		const path = `${window.location.pathname}${search}${window.location.hash}`;
		history.replaceState(null, "", path);
	};

	searchInput.value = state.query;
	render();

	for (const button of countryButtons) {
		button.addEventListener("click", () => {
			state = { ...state, country: countryFromButton(button) };
			render();
		});
	}

	regionSelect.addEventListener("change", () => {
		state = { ...state, region: regionSelect.value };
		render();
	});

	searchInput.addEventListener("input", () => {
		state = { ...state, query: searchInput.value };
		render();
	});

	clearButton.addEventListener("click", () => {
		state = defaultFilterUrlState();
		searchInput.value = "";
		render();
	});
}

initGridFilters();
