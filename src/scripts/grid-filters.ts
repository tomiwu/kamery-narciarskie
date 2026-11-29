import type { Camera } from "../lib/cameras.js";
import {
	filterCameras,
	type FilterCountry,
	type FilterOptions,
	regionValidForCountry,
	regionsFor,
} from "../lib/filter.js";
import {
	buildFilterSearch,
	defaultFilterUrlState,
	parseFilterUrl,
	type FilterUrlState,
} from "../lib/url-state.js";

type CameraIndexRow = Pick<
	Camera,
	"id" | "country" | "region" | "resort" | "camera"
>;

interface GridFiltersDom {
	countryButtons: NodeListOf<HTMLButtonElement>;
	regionSelect: HTMLSelectElement;
	searchInput: HTMLInputElement;
	countEl: HTMLElement;
	emptyState: HTMLElement;
	clearButton: HTMLButtonElement;
	tiles: NodeListOf<HTMLElement>;
}

function readCameraIndex(): CameraIndexRow[] {
	const node = document.getElementById("camera-index");
	if (!node?.textContent) {
		return [];
	}
	return JSON.parse(node.textContent) as CameraIndexRow[];
}

function optionsFromState(
	state: FilterUrlState,
	favourites: ReadonlySet<string>,
): FilterOptions {
	return {
		country: state.country,
		region: state.region,
		query: state.query,
		onlyFavourites: state.onlyFavourites,
		favourites,
	};
}

function setCountryButtonState(
	buttons: NodeListOf<HTMLButtonElement>,
	country: FilterCountry,
): void {
	for (const button of buttons) {
		const value = button.dataset.country ?? "all";
		const pressed = value === country || (value === "all" && country === "all");
		button.setAttribute("aria-pressed", pressed ? "true" : "false");
	}
}

function fillRegionOptions(
	select: HTMLSelectElement,
	cameras: CameraIndexRow[],
	country: FilterCountry,
	selected: string,
): void {
	const regions = regionsFor(cameras as Camera[], country);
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
	select.value = regionValidForCountry(cameras as Camera[], country, selected)
		? selected
		: "";
}

function visibleIds(
	cameras: CameraIndexRow[],
	options: FilterOptions,
): Set<string> {
	return new Set(filterCameras(cameras as Camera[], options).map((c) => c.id));
}

function applyFilters(
	dom: GridFiltersDom,
	cameras: CameraIndexRow[],
	state: FilterUrlState,
): void {
	const favourites = new Set<string>();
	const options = optionsFromState(state, favourites);
	const ids = visibleIds(cameras, options);

	for (const tile of dom.tiles) {
		const id = tile.dataset.cameraId;
		if (id && ids.has(id)) {
			tile.removeAttribute("hidden");
		} else {
			tile.setAttribute("hidden", "");
		}
	}

	const shown = ids.size;
	const total = cameras.length;
	dom.countEl.textContent = `Kamer: ${shown} / ${total}`;
	dom.emptyState.hidden = shown > 0;
	setCountryButtonState(dom.countryButtons, state.country);
	fillRegionOptions(dom.regionSelect, cameras, state.country, state.region);

	const search = buildFilterSearch(state);
	const path = `${window.location.pathname}${search}${window.location.hash}`;
	history.replaceState(null, "", path);
}

function readFormState(
	dom: GridFiltersDom,
	country: FilterCountry,
): FilterUrlState {
	return {
		country,
		region: dom.regionSelect.value,
		query: dom.searchInput.value,
		onlyFavourites: false,
	};
}

function countryFromButton(button: HTMLButtonElement): FilterCountry {
	const value = button.dataset.country ?? "all";
	return value === "all" ? "all" : (value as FilterCountry);
}

function activeCountry(dom: GridFiltersDom): FilterCountry {
	const pressed = [...dom.countryButtons].find(
		(b) => b.getAttribute("aria-pressed") === "true",
	);
	return pressed ? countryFromButton(pressed) : "all";
}

function initGridFilters(): void {
	const cameras = readCameraIndex();
	const dom: GridFiltersDom = {
		countryButtons: document.querySelectorAll("[data-filter-country]"),
		regionSelect: document.querySelector("#filter-region") as HTMLSelectElement,
		searchInput: document.querySelector("#filter-search") as HTMLInputElement,
		countEl: document.querySelector("#camera-count") as HTMLElement,
		emptyState: document.querySelector("#filter-empty") as HTMLElement,
		clearButton: document.querySelector("#filter-clear") as HTMLButtonElement,
		tiles: document.querySelectorAll("article[data-camera-id]"),
	};

	let state = parseFilterUrl(window.location.search);
	if (
		!regionValidForCountry(cameras as Camera[], state.country, state.region)
	) {
		state = { ...state, region: "" };
	}

	dom.searchInput.value = state.query;
	setCountryButtonState(dom.countryButtons, state.country);
	fillRegionOptions(dom.regionSelect, cameras, state.country, state.region);
	dom.regionSelect.value = state.region;
	applyFilters(dom, cameras, state);

	for (const button of dom.countryButtons) {
		button.addEventListener("click", () => {
			const country = countryFromButton(button);
			const next = readFormState(dom, country);
			if (!regionValidForCountry(cameras as Camera[], country, next.region)) {
				next.region = "";
				dom.regionSelect.value = "";
			}
			applyFilters(dom, cameras, next);
		});
	}

	dom.regionSelect.addEventListener("change", () => {
		applyFilters(dom, cameras, readFormState(dom, activeCountry(dom)));
	});

	dom.searchInput.addEventListener("input", () => {
		applyFilters(dom, cameras, readFormState(dom, activeCountry(dom)));
	});

	dom.clearButton.addEventListener("click", () => {
		const cleared = defaultFilterUrlState();
		dom.searchInput.value = "";
		dom.regionSelect.value = "";
		applyFilters(dom, cameras, cleared);
	});
}

initGridFilters();
