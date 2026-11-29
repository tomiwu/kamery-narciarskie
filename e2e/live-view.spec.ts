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
