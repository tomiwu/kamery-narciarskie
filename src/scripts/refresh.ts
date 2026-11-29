import {
	DEFAULT_REFRESH_PERIOD_MS,
	rectIntersectsViewport,
	shouldRefresh,
	snapshotSrc,
} from "../lib/refresh.js";

type TileState = {
	baseUrl: string;
	visible: boolean;
	lastOkMs: number;
	hadSuccessfulLoad: boolean;
	brokenHidden: boolean;
	brokenRevealed: boolean;
	img: HTMLImageElement;
	article: HTMLElement;
};

const UNAVAILABLE_TEXT = "Obraz niedostępny";

function replaceWithUnavailable(box: HTMLElement): void {
	box.replaceChildren();
	const div = document.createElement("div");
	div.className = "tile__placeholder";
	div.textContent = UNAVAILABLE_TEXT;
	box.appendChild(div);
}

function updateHiddenFooter(hiddenCount: number): void {
	const row = document.getElementById("hidden-cameras-row");
	const countEl = document.getElementById("hidden-cameras-count");
	const btn = document.getElementById("show-hidden-btn");
	if (!row || !countEl || !btn) {
		return;
	}
	if (hiddenCount > 0) {
		row.hidden = false;
		btn.hidden = false;
		countEl.textContent = String(hiddenCount);
	} else {
		row.hidden = true;
		btn.hidden = true;
	}
}

export function setupRefresh(periodMs = DEFAULT_REFRESH_PERIOD_MS): void {
	const hiddenTiles = new Set<TileState>();

	function hideBrokenTile(state: TileState): void {
		if (state.brokenHidden) {
			return;
		}
		state.brokenHidden = true;
		state.article.hidden = true;
		hiddenTiles.add(state);
		updateHiddenFooter(hiddenTiles.size);
	}

	function refreshTile(state: TileState, nowMs: number): void {
		if (state.brokenHidden || state.brokenRevealed || !state.baseUrl) {
			return;
		}
		const url = snapshotSrc(state.baseUrl, nowMs, periodMs);
		const probe = new Image();
		probe.referrerPolicy = "no-referrer";
		probe.onload = () => {
			state.img.src = url;
			state.lastOkMs = nowMs;
			state.hadSuccessfulLoad = true;
		};
		probe.onerror = () => {
			if (!state.hadSuccessfulLoad) {
				hideBrokenTile(state);
			}
		};
		probe.src = url;
	}

	const tiles = document.querySelectorAll<HTMLElement>(
		"article.tile[data-snapshot-url]",
	);
	const states: TileState[] = [];
	const nowMs = Date.now();

	for (const article of tiles) {
		const baseUrl = article.getAttribute("data-snapshot-url");
		const img = article.querySelector<HTMLImageElement>("img");
		if (!baseUrl || !img) {
			continue;
		}
		const state: TileState = {
			baseUrl,
			visible: false,
			lastOkMs: nowMs,
			hadSuccessfulLoad: false,
			brokenHidden: false,
			brokenRevealed: false,
			img,
			article,
		};

		img.addEventListener("load", () => {
			state.hadSuccessfulLoad = true;
			state.lastOkMs = Date.now();
		});

		img.addEventListener("error", () => {
			if (!state.hadSuccessfulLoad) {
				hideBrokenTile(state);
			}
		});

		if (img.complete && img.naturalWidth > 0) {
			state.hadSuccessfulLoad = true;
			state.lastOkMs = nowMs;
		} else if (img.complete && img.naturalWidth === 0) {
			hideBrokenTile(state);
		}

		states.push(state);
	}

	const refreshDue = (now: number) => {
		const documentHidden = document.visibilityState !== "visible";
		for (const state of states) {
			if (
				shouldRefresh({
					visible: state.visible,
					documentHidden,
					lastMs: state.lastOkMs,
					nowMs: now,
					periodMs,
				})
			) {
				refreshTile(state, now);
			}
		}
	};

	const syncVisible = (state: TileState): void => {
		const rect = state.article.getBoundingClientRect();
		state.visible = rectIntersectsViewport(
			rect,
			window.innerWidth,
			document.documentElement.clientHeight,
		);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const article = entry.target as HTMLElement;
				const state = states.find((s) => s.article === article);
				if (state) {
					state.visible = entry.isIntersecting;
				}
			}
		},
		{ rootMargin: "0px", threshold: 0 },
	);

	for (const state of states) {
		observer.observe(state.article);
		syncVisible(state);
	}

	window.addEventListener(
		"scroll",
		() => {
			for (const state of states) {
				syncVisible(state);
			}
		},
		{ passive: true },
	);

	window.setInterval(() => {
		if (document.visibilityState !== "visible") {
			return;
		}
		refreshDue(Date.now());
	}, 1_000);

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			refreshDue(Date.now());
		}
	});

	const showBtn = document.getElementById("show-hidden-btn");
	showBtn?.addEventListener("click", () => {
		for (const state of hiddenTiles) {
			state.brokenRevealed = true;
			state.article.hidden = false;
			const box = state.article.querySelector(".tile__image-box");
			if (box) {
				replaceWithUnavailable(box as HTMLElement);
			}
		}
		hiddenTiles.clear();
		updateHiddenFooter(0);
	});
}
