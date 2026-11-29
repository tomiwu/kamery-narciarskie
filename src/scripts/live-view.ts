import { type Camera, countryLabel } from "../lib/camera-model.js";
import { choosePlayer, type PlayerChoice } from "../lib/player.js";

const HASH_KEY = "kamera=";
const IMAGE_REFRESH_MS = 60_000;

type HlsInstance = { destroy: () => void };

interface LiveUi {
	dialog: HTMLDialogElement;
	panel: HTMLElement;
	player: HTMLElement;
	title: HTMLElement;
	meta: HTMLElement;
	sourceLink: HTMLAnchorElement;
	btnPrev: HTMLButtonElement;
	btnNext: HTMLButtonElement;
	btnFullscreen: HTMLButtonElement;
	btnClose: HTMLButtonElement;
}

function byId<T extends Element>(id: string, type: new () => T): T | null {
	const node = document.getElementById(id);
	return node instanceof type ? node : null;
}

function readUi(): LiveUi | null {
	const dialog = byId("live-dialog", HTMLDialogElement);
	const panel = byId("live-panel", HTMLElement);
	const player = byId("live-player", HTMLElement);
	const title = byId("live-title", HTMLElement);
	const meta = byId("live-meta", HTMLElement);
	const sourceLink = byId("live-source", HTMLAnchorElement);
	const btnPrev = byId("live-prev", HTMLButtonElement);
	const btnNext = byId("live-next", HTMLButtonElement);
	const btnFullscreen = byId("live-fullscreen", HTMLButtonElement);
	const btnClose = byId("live-close", HTMLButtonElement);
	if (
		!dialog ||
		!panel ||
		!player ||
		!title ||
		!meta ||
		!sourceLink ||
		!btnPrev ||
		!btnNext ||
		!btnFullscreen ||
		!btnClose
	) {
		return null;
	}
	return {
		dialog,
		panel,
		player,
		title,
		meta,
		sourceLink,
		btnPrev,
		btnNext,
		btnFullscreen,
		btnClose,
	};
}

function readCameras(): Camera[] {
	const el = document.getElementById("cameras-data");
	if (!el?.textContent) {
		return [];
	}
	return JSON.parse(el.textContent) as Camera[];
}

export function initLiveView(): void {
	const camerasById = new Map(
		readCameras().map((camera) => [camera.id, camera]),
	);
	let visibleIds: string[] = [];
	let currentId: string | null = null;
	let hlsInstance: HlsInstance | null = null;
	let imageRefreshTimer: ReturnType<typeof setInterval> | null = null;
	let playerToken = 0;

	const found = readUi();
	if (!found) {
		return;
	}
	const ui: LiveUi = found;

	function refreshVisibleIds(): void {
		visibleIds = [];
		const nodes = document.querySelectorAll<HTMLElement>(
			"article.tile[data-camera-id]",
		);
		for (const node of nodes) {
			const style = getComputedStyle(node);
			if (
				node.hidden ||
				style.display === "none" ||
				style.visibility === "hidden"
			) {
				continue;
			}
			const id = node.getAttribute("data-camera-id");
			if (id) {
				visibleIds.push(id);
			}
		}
	}

	function clearPlayer(container: HTMLElement): void {
		playerToken += 1;
		hlsInstance?.destroy();
		hlsInstance = null;
		if (imageRefreshTimer !== null) {
			clearInterval(imageRefreshTimer);
			imageRefreshTimer = null;
		}
		const video = container.querySelector("video");
		if (video) {
			video.pause();
			video.removeAttribute("src");
			video.load();
		}
		container.replaceChildren();
	}

	function snapshotUrlWithCacheBust(url: string): string {
		const separator = url.includes("?") ? "&" : "?";
		return `${url}${separator}_t=${Date.now()}`;
	}

	function focusDialog(): void {
		if (ui.dialog.open) {
			ui.btnClose.focus();
		}
	}

	async function mountHls(container: HTMLElement, url: string): Promise<void> {
		const token = playerToken;
		const video = document.createElement("video");
		video.muted = true;
		video.playsInline = true;
		video.controls = true;
		video.autoplay = true;
		container.appendChild(video);

		if (video.canPlayType("application/vnd.apple.mpegurl") !== "") {
			video.src = url;
			await video.play().catch(() => undefined);
			return;
		}

		const { default: Hls } = await import("hls.js");
		if (token !== playerToken || !video.isConnected || !Hls.isSupported()) {
			return;
		}
		const instance = new Hls();
		hlsInstance = instance;
		instance.loadSource(url);
		instance.attachMedia(video);
		await video.play().catch(() => undefined);
	}

	function mountIframe(
		container: HTMLElement,
		url: string,
		referrerPolicy: ReferrerPolicy,
	): void {
		const iframe = document.createElement("iframe");
		iframe.src = url;
		iframe.tabIndex = -1;
		iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
		iframe.referrerPolicy = referrerPolicy;
		iframe.title = "Podgląd na żywo";
		iframe.addEventListener("load", focusDialog);
		iframe.addEventListener("focus", focusDialog);
		container.appendChild(iframe);
	}

	function mountPlayer(container: HTMLElement, choice: PlayerChoice): void {
		clearPlayer(container);
		if (
			choice.type === "iframe" ||
			choice.type === "youtube" ||
			choice.type === "widget"
		) {
			const referrer =
				choice.type === "youtube"
					? "strict-origin-when-cross-origin"
					: "no-referrer";
			mountIframe(container, choice.url, referrer);
			return;
		}
		if (choice.type === "hls") {
			void mountHls(container, choice.url);
			return;
		}
		if (choice.type === "image") {
			const img = document.createElement("img");
			img.alt = "";
			img.referrerPolicy = "no-referrer";
			img.src = snapshotUrlWithCacheBust(choice.url);
			container.appendChild(img);
			imageRefreshTimer = setInterval(() => {
				img.src = snapshotUrlWithCacheBust(choice.url);
			}, IMAGE_REFRESH_MS);
		}
	}

	function setHash(id: string | null): void {
		if (id === null) {
			if (location.hash.startsWith(`#${HASH_KEY}`)) {
				history.replaceState(
					null,
					"",
					`${location.pathname}${location.search}`,
				);
			}
			return;
		}
		const next = `#${HASH_KEY}${encodeURIComponent(id)}`;
		if (location.hash !== next) {
			history.replaceState(
				null,
				"",
				`${location.pathname}${location.search}${next}`,
			);
		}
	}

	function idFromHash(): string | null {
		if (!location.hash.startsWith(`#${HASH_KEY}`)) {
			return null;
		}
		let id: string;
		try {
			id = decodeURIComponent(location.hash.slice(`#${HASH_KEY}`.length));
		} catch {
			return null;
		}
		return camerasById.has(id) ? id : null;
	}

	function showCamera(id: string): void {
		const camera = camerasById.get(id);
		if (!camera) {
			return;
		}
		currentId = id;
		ui.title.textContent = `${camera.resort} – ${camera.camera}`;
		ui.meta.textContent = `${camera.region} · ${countryLabel(camera.country)}`;
		ui.sourceLink.href = camera.sourceUrl;
		mountPlayer(ui.player, choosePlayer(camera));
		setHash(id);
	}

	function openDialog(id: string): void {
		if (!camerasById.has(id)) {
			return;
		}
		refreshVisibleIds();
		if (!visibleIds.includes(id)) {
			return;
		}
		showCamera(id);
		if (!ui.dialog.open) {
			ui.dialog.showModal();
		}
		focusDialog();
	}

	async function closeDialog(): Promise<void> {
		if (!ui.dialog.open) {
			return;
		}
		if (document.fullscreenElement) {
			await document.exitFullscreen().catch(() => undefined);
		}
		if (!ui.dialog.open) {
			return;
		}
		setHash(null);
		ui.dialog.close();
	}

	function step(delta: number): void {
		if (currentId === null || visibleIds.length === 0) {
			return;
		}
		const index = visibleIds.indexOf(currentId);
		if (index === -1) {
			return;
		}
		const nextIndex = (index + delta + visibleIds.length) % visibleIds.length;
		const nextId = visibleIds[nextIndex];
		if (nextId) {
			showCamera(nextId);
			focusDialog();
		}
	}

	function tileClick(event: Event): void {
		const target = event.target;
		if (!(target instanceof Element) || target.closest("a, button")) {
			return;
		}
		const tile = target.closest<HTMLElement>("article.tile[data-camera-id]");
		const id = tile?.getAttribute("data-camera-id");
		if (id) {
			openDialog(id);
		}
	}

	if (
		document.fullscreenEnabled === false ||
		typeof ui.panel.requestFullscreen !== "function"
	) {
		ui.btnFullscreen.hidden = true;
	}

	ui.btnClose.addEventListener("click", () => {
		void closeDialog();
	});
	ui.btnPrev.addEventListener("click", () => step(-1));
	ui.btnNext.addEventListener("click", () => step(1));
	ui.btnFullscreen.addEventListener("click", () => {
		// Chrome rejects requestFullscreen on a <dialog> element.
		void ui.panel.requestFullscreen().catch(() => undefined);
	});

	ui.dialog.addEventListener("close", () => {
		clearPlayer(ui.player);
		currentId = null;
	});

	document.addEventListener(
		"keydown",
		(event) => {
			if (!ui.dialog.open) {
				return;
			}
			if (event.key === "Escape") {
				event.preventDefault();
				void closeDialog();
			}
			if (event.key === "ArrowLeft") {
				event.preventDefault();
				step(-1);
			}
			if (event.key === "ArrowRight") {
				event.preventDefault();
				step(1);
			}
		},
		true,
	);

	document.querySelector(".grid")?.addEventListener("click", tileClick);

	const hashId = idFromHash();
	if (hashId) {
		openDialog(hashId);
	}

	window.addEventListener("hashchange", () => {
		const id = idFromHash();
		if (id) {
			openDialog(id);
			return;
		}
		if (ui.dialog.open) {
			void closeDialog();
		}
	});

	refreshVisibleIds();
}
