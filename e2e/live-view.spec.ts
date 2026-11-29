import { expect, test } from "./network-guard";

test("tile click opens full-screen dialog with the right player", async ({
	page,
}) => {
	await page.goto("/");

	await page.locator('[data-camera-id="pl-e2e-beta"] .tile__image-box').click();
	const dialog = page.locator("#live-dialog");
	await expect(dialog).toBeVisible();
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Beta – Base station",
	);
	const iframe = dialog.locator("iframe");
	await expect(iframe).toHaveAttribute(
		"src",
		"https://kamery.test/pl/beta-live",
	);
	await expect(iframe).toHaveAttribute("referrerpolicy", "no-referrer");

	await page.keyboard.press("Escape");
	await expect(dialog).not.toBeVisible();
	await expect(page.locator("#live-dialog iframe")).toHaveCount(0);
});

test("image player in dialog for snapshot-only camera", async ({ page }) => {
	await page.goto("/");
	await page
		.locator('[data-camera-id="pl-e2e-alpha"] .tile__image-box')
		.click();
	const dialog = page.locator("#live-dialog");
	await expect(dialog).toBeVisible();
	await expect(dialog.locator("#live-player img")).toHaveAttribute(
		"src",
		/https:\/\/kamery\.test\/pl\/alpha\.jpg/,
	);
});

test("Następna moves to the next visible tile", async ({ page }) => {
	await page.goto("/");
	await page
		.locator('[data-camera-id="pl-e2e-alpha"] .tile__image-box')
		.click();
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Alpha – Slope view",
	);
	await page.locator("#live-next").click();
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Beta – Base station",
	);
	await expect(page.locator("#live-dialog iframe")).toHaveAttribute(
		"src",
		"https://kamery.test/pl/beta-live",
	);

	await page.locator("#live-next").click();
	await expect(page.locator("#live-title")).toHaveText("E2E Gamma – Lift top");

	await page.locator("#live-prev").click();
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Beta – Base station",
	);

	await page.keyboard.press("ArrowRight");
	await expect(page.locator("#live-title")).toHaveText("E2E Gamma – Lift top");

	await page.keyboard.press("ArrowLeft");
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Beta – Base station",
	);
});

test("hash kamera opens the dialog after load", async ({ page }) => {
	await page.goto("/#kamera=pl-e2e-beta");
	const dialog = page.locator("#live-dialog");
	await expect(dialog).toBeVisible();
	await expect(page.locator("#live-title")).toHaveText(
		"E2E Beta – Base station",
	);
	await expect(page.locator("#live-dialog iframe")).toHaveAttribute(
		"src",
		"https://kamery.test/pl/beta-live",
	);
});

test("unknown hash id does not open the dialog", async ({ page }) => {
	await page.goto("/#kamera=unknown-camera-id");
	await expect(page.locator("#live-dialog")).not.toBeVisible();
});

test("source link on tile does not open the dialog", async ({ page }) => {
	await page.goto("/");
	await page.locator('[data-camera-id="pl-e2e-beta"] .tile__source a').click();
	await expect(page.locator("#live-dialog")).not.toBeVisible();
});

test("player fills the dialog", async ({ page }) => {
	await page.goto("/");
	await page.locator('[data-camera-id="pl-e2e-beta"] .tile__image-box').click();
	const playerBox = await page.locator("#live-player").boundingBox();
	const iframeBox = await page.locator("#live-dialog iframe").boundingBox();
	expect(playerBox).not.toBeNull();
	expect(iframeBox).not.toBeNull();
	if (!playerBox || !iframeBox) {
		return;
	}
	expect(iframeBox.width).toBeGreaterThan(playerBox.width - 2);
	expect(iframeBox.height).toBeGreaterThan(playerBox.height - 2);
});

test("Escape closes when the iframe has focus", async ({ page }) => {
	await page.goto("/");
	await page.locator('[data-camera-id="pl-e2e-beta"] .tile__image-box').click();
	await expect(page.locator("#live-dialog iframe")).toBeVisible();
	await page.evaluate(() => {
		const iframe = document.querySelector("#live-dialog iframe");
		if (iframe instanceof HTMLElement) {
			iframe.focus();
		}
	});
	await expect(page.locator("#live-close")).toBeFocused();
	await page.keyboard.press("Escape");
	await expect(page.locator("#live-dialog")).not.toBeVisible();
	await expect(page.locator("#live-dialog iframe")).toHaveCount(0);
	await expect(page).not.toHaveURL(/#kamera=/);
});

test("Pełny ekran uses the panel and Escape leaves fullscreen", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => {
		errors.push(error.message);
	});
	await page.goto("/");
	await page
		.locator('[data-camera-id="pl-e2e-alpha"] .tile__image-box')
		.click();
	await page.locator("#live-fullscreen").click();
	await expect
		.poll(async () =>
			page.evaluate(() => document.fullscreenElement?.id ?? null),
		)
		.toBe("live-panel");
	expect(errors).toEqual([]);
	await page.keyboard.press("Escape");
	await expect(page.locator("#live-dialog")).not.toBeVisible();
	await expect
		.poll(async () => page.evaluate(() => document.fullscreenElement))
		.toBeNull();
});

test("malformed hash does not open the dialog", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => {
		errors.push(error.message);
	});
	await page.goto("/#kamera=%");
	await expect(page.locator("#live-dialog")).not.toBeVisible();
	await page
		.locator('[data-camera-id="pl-e2e-alpha"] .tile__image-box')
		.click();
	await expect(page.locator("#live-dialog")).toBeVisible();
	expect(errors).toEqual([]);
});

test("closing during HLS load does not start the stream", async ({ page }) => {
	await page.addInitScript(() => {
		const proto = HTMLVideoElement.prototype;
		const original = proto.canPlayType;
		proto.canPlayType = function (type: string) {
			if (type === "application/vnd.apple.mpegurl") {
				return "";
			}
			return original.call(this, type);
		};
	});
	let release = (): void => {};
	const gate = new Promise<void>((resolve) => {
		release = resolve;
	});
	const streams: string[] = [];
	page.on("request", (request) => {
		if (request.url().includes(".m3u8")) {
			streams.push(request.url());
		}
	});
	await page.route("**/_astro/hls*.js", async (route) => {
		await gate;
		await route.continue();
	});
	try {
		await page.goto("/");
		const hlsRequest = page.waitForRequest("**/_astro/hls*.js");
		await page
			.locator('[data-camera-id="cz-e2e-echo"] .tile__image-box')
			.click();
		await hlsRequest;
		await expect(page.locator("#live-dialog")).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(page.locator("#live-dialog")).not.toBeVisible();
		const loaded = page.waitForResponse("**/_astro/hls*.js");
		release();
		await loaded;
		await page.waitForTimeout(1000);
		expect(streams).toEqual([]);
		await expect(page.locator("video")).toHaveCount(0);
	} finally {
		release();
	}
});
