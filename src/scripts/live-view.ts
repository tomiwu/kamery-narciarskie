import { type Camera, countryLabel } from "../lib/camera-model.js";
import { choosePlayer, type PlayerChoice } from "../lib/player.js";

const HASH_PREFIX = "kamera=";
const IMAGE_REFRESH_MS = 60_000;

type HlsInstance = { destroy: () => void };

let camerasById = new Map<string, Camera>();
let visibleIds: string[] = [];
let currentId: string | null = null;
let hlsInstance: HlsInstance | null = null;
let imageRefreshTimer: ReturnType<typeof setInterval> | null = null;

function readCameras(): Camera[] {
	const el = document.getElementById("cameras-data");
	if (!el?.textContent) {
		return [];
	}
	return JSON.parse(el.textContent) as Camera[];
}

function refreshVisibleIds(): void {
	const nodes = document.querySelectorAll<HTMLElement>(
		"article.tile[data-camera-id]",
	);
	visibleIds = [];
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

function dialogElements(): {
	dialog: HTMLDialogElement;
	player: HTMLElement;
	title: HTMLElement;
	meta: HTMLElement;
	sourceLink: HTMLAnchorElement;
	btnPrev: HTMLButtonElement;
	btnNext: HTMLButtonElement;
	btnFullscreen: HTMLButtonElement;
	btnClose: HTMLButtonElement;
} | null {
	const dialog = document.getElementById("live-dialog");
	const player = document.getElementById("live-player");
	const title = document.getElementById("live-title");
	const meta = document.getElementById("live-meta");
	const sourceLink = document.getElementById("live-source");
	const btnPrev = document.getElementById("live-prev");
	const btnNext = document.getElementById("live-next");
	const btnFullscreen = document.getElementById("live-fullscreen");
	const btnClose = document.getElementById("live-close");
	if (
		!(dialog instanceof HTMLDialogElement) ||
		!(player instanceof HTMLElement) ||
		!(title instanceof HTMLElement) ||
		!(meta instanceof HTMLElement) ||
		!(sourceLink instanceof HTMLAnchorElement) ||
		!(btnPrev instanceof HTMLButtonElement) ||
		!(btnNext instanceof HTMLButtonElement) ||
		!(btnFullscreen instanceof HTMLButtonElement) ||
		!(btnClose instanceof HTMLButtonElement)
	) {
		return null;
	}
	return {
		dialog,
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

function clearPlayer(container: HTMLElement): void {
	if (hlsInstance) {
		hlsInstance.destroy();
		hlsInstance = null;
	}
	if (imageRefreshTimer !== null) {
		clearInterval(imageRefreshTimer);
		imageRefreshTimer = null;
	}
	const video = container.querySelector("video");
	if (video) {
		video.pause();
		video.removeAttribute("src");
		for (const source of video.querySelectorAll("source")) {
			source.remove();
		}
		video.load();
	}
	container.replaceChildren();
}

function snapshotUrlWithCacheBust(url: string): string {
	const separator = url.includes("?") ? "&" : "?";
	return `${url}${separator}_t=${Date.now()}`;
}

async function mountHls(container: HTMLElement, url: string): Promise<void> {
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
	if (!Hls.isSupported()) {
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
	container.appendChild(iframe);
}

function mountPlayer(container: HTMLElement, choice: PlayerChoice): void {
	clearPlayer(container);
	switch (choice.type) {
		case "iframe":
			mountIframe(container, choice.url, "no-referrer");
			break;
		case "youtube":
			mountIframe(container, choice.url, "strict-origin-when-cross-origin");
			break;
		case "widget":
			mountIframe(container, choice.url, "no-referrer");
			break;
		case "hls":
			void mountHls(container, choice.url);
			break;
		case "image": {
			const img = document.createElement("img");
			img.alt = "";
			img.referrerPolicy = "no-referrer";
			img.src = snapshotUrlWithCacheBust(choice.url);
			container.appendChild(img);
			imageRefreshTimer = setInterval(() => {
				img.src = snapshotUrlWithCacheBust(choice.url);
			}, IMAGE_REFRESH_MS);
			break;
		}
		case "link":
			break;
	}
}

function setHash(id: string | null): void {
	if (id === null) {
		if (location.hash.startsWith(`#${HASH_PREFIX}`)) {
			history.replaceState(null, "", `${location.pathname}${location.search}`);
		}
		return;
	}
	const next = `#${HASH_PREFIX}${encodeURIComponent(id)}`;
	if (location.hash !== next) {
		history.replaceState(
			null,
			"",
			`${location.pathname}${location.search}${next}`,
		);
	}
}

function idFromHash(): string | null {
	if (!location.hash.startsWith(`#${HASH_PREFIX}`)) {
		return null;
	}
	const raw = location.hash.slice(`#${HASH_PREFIX}`.length);
	const id = decodeURIComponent(raw);
	return camerasById.has(id) ? id : null;
}

function showCamera(id: string): void {
	const ui = dialogElements();
	const camera = camerasById.get(id);
	if (!ui || !camera) {
		return;
	}
	currentId = id;
	ui.title.textContent = `${camera.resort} – ${camera.camera}`;
	ui.meta.textContent = `${camera.region} · ${countryLabel(camera.country)}`;
	ui.sourceLink.href = camera.sourceUrl;
	const choice = choosePlayer(camera);
	mountPlayer(ui.player, choice);
	if (
		choice.type === "iframe" ||
		choice.type === "youtube" ||
		choice.type === "widget"
	) {
		const iframe = ui.player.querySelector("iframe");
		iframe?.addEventListener("load", () => {
			ui.btnClose.focus();
		});
	}
	setHash(id);
	ui.btnClose.focus();
}

function openDialog(id: string): void {
	const ui = dialogElements();
	if (!ui || !camerasById.has(id)) {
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
}

function closeDialog(): void {
	const ui = dialogElements();
	if (!ui?.dialog.open) {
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
	}
}

function tileClick(event: Event): void {
	const target = event.target;
	if (!(target instanceof Element)) {
		return;
	}
	if (target.closest("a, button")) {
		return;
	}
	const tile = target.closest<HTMLElement>("article.tile[data-camera-id]");
	if (!tile) {
		return;
	}
	const id = tile.getAttribute("data-camera-id");
	if (id) {
		openDialog(id);
	}
}

function fullscreenAvailable(dialog: HTMLDialogElement): boolean {
	const doc = document as Document & {
		fullscreenEnabled?: boolean;
	};
	if (doc.fullscreenEnabled === false) {
		return false;
	}
	return typeof dialog.requestFullscreen === "function";
}

export function initLiveView(): void {
	const list = readCameras();
	camerasById = new Map(list.map((c) => [c.id, c]));
	refreshVisibleIds();

	const ui = dialogElements();
	if (!ui) {
		return;
	}

	if (!fullscreenAvailable(ui.dialog)) {
		ui.btnFullscreen.hidden = true;
	}

	ui.btnClose.addEventListener("click", () => closeDialog());
	ui.btnPrev.addEventListener("click", () => step(-1));
	ui.btnNext.addEventListener("click", () => step(1));
	ui.btnFullscreen.addEventListener("click", () => {
		if (ui.dialog.requestFullscreen) {
			void ui.dialog.requestFullscreen();
		}
	});

	ui.dialog.addEventListener("close", () => {
		clearPlayer(ui.player);
		currentId = null;
	});

	document.addEventListener(
		"keydown",
		(event) => {
			if (event.key === "Escape" && ui.dialog.open) {
				event.preventDefault();
				closeDialog();
			}
		},
		true,
	);

	document.addEventListener("keydown", (event) => {
		if (!ui.dialog.open) {
			return;
		}
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			step(-1);
		}
		if (event.key === "ArrowRight") {
			event.preventDefault();
			step(1);
		}
	});

	const grid = document.querySelector(".grid");
	grid?.addEventListener("click", tileClick);

	const hashId = idFromHash();
	if (hashId) {
		openDialog(hashId);
	}

	window.addEventListener("hashchange", () => {
		const id = idFromHash();
		if (id) {
			openDialog(id);
		} else if (ui.dialog.open) {
			closeDialog();
		}
	});
}
