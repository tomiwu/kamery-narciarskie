import {
	DEFAULT_REFRESH_PERIOD_MS,
	shouldRefresh,
	snapshotSrc,
} from "../lib/refresh.js";

type Tile = {
	article: HTMLElement;
	img: HTMLImageElement;
	baseUrl: string;
	visible: boolean;
	lastMs: number;
	loaded: boolean;
	failed: boolean;
};

const UNAVAILABLE_TEXT = "Obraz niedostępny";

export function setupRefresh(periodMs = DEFAULT_REFRESH_PERIOD_MS): void {
	const row = document.getElementById("hidden-cameras-row");
	const countEl = document.getElementById("hidden-cameras-count");
	const showBtn = document.getElementById("show-hidden-btn");
	const tiles: Tile[] = [];
	let hiddenCount = 0;

	function setFooter(count: number): void {
		if (!row || !countEl || !showBtn) {
			return;
		}
		const show = count > 0;
		row.hidden = !show;
		showBtn.hidden = !show;
		if (show) {
			countEl.textContent = String(count);
		}
	}

	function hideTile(tile: Tile): void {
		if (tile.failed) {
			return;
		}
		tile.failed = true;
		tile.article.hidden = true;
		hiddenCount += 1;
		setFooter(hiddenCount);
	}

	function refreshTile(tile: Tile, nowMs: number): void {
		if (tile.failed) {
			return;
		}
		tile.lastMs = nowMs;
		const url = snapshotSrc(tile.baseUrl, nowMs, periodMs);
		const probe = new Image();
		probe.referrerPolicy = "no-referrer";
		probe.onload = () => {
			tile.loaded = true;
			tile.img.src = url;
		};
		probe.onerror = () => {
			if (!tile.loaded) {
				hideTile(tile);
			}
		};
		probe.src = url;
	}

	const nowMs = Date.now();
	for (const article of document.querySelectorAll<HTMLElement>(
		"article.tile[data-snapshot-url]",
	)) {
		const baseUrl = article.dataset.snapshotUrl;
		const img = article.querySelector("img");
		if (!baseUrl || !(img instanceof HTMLImageElement)) {
			continue;
		}
		const tile: Tile = {
			article,
			img,
			baseUrl,
			visible: false,
			lastMs: nowMs,
			loaded: false,
			failed: false,
		};
		img.addEventListener("load", () => {
			tile.loaded = true;
			tile.lastMs = Date.now();
		});
		img.addEventListener("error", () => {
			if (!tile.loaded) {
				hideTile(tile);
			}
		});
		if (img.complete && img.naturalWidth > 0) {
			tile.loaded = true;
		} else if (img.complete && img.naturalWidth === 0) {
			hideTile(tile);
		}
		tiles.push(tile);
	}

	const refreshDue = (now: number): void => {
		const documentHidden = document.visibilityState !== "visible";
		for (const tile of tiles) {
			if (
				shouldRefresh({
					visible: tile.visible,
					documentHidden,
					lastMs: tile.lastMs,
					nowMs: now,
					periodMs,
				})
			) {
				refreshTile(tile, now);
			}
		}
	};

	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			const tile = tiles.find((item) => item.article === entry.target);
			if (tile) {
				tile.visible = entry.isIntersecting;
			}
		}
	});
	for (const tile of tiles) {
		observer.observe(tile.article);
	}

	window.setInterval(() => {
		refreshDue(Date.now());
	}, 1_000);

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			refreshDue(Date.now());
		}
	});

	showBtn?.addEventListener("click", () => {
		for (const tile of tiles) {
			if (!tile.failed) {
				continue;
			}
			tile.article.hidden = false;
			const box = tile.article.querySelector(".tile__image-box");
			if (!(box instanceof HTMLElement)) {
				continue;
			}
			const note = document.createElement("div");
			note.className = "tile__placeholder";
			note.textContent = UNAVAILABLE_TEXT;
			box.replaceChildren(note);
		}
		hiddenCount = 0;
		setFooter(0);
	});
}
