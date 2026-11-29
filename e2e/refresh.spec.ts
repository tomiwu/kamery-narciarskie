import { expect, test } from "./network-guard";

const tinyPng = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
	"base64",
);

const clockStart = new Date("2026-01-01T12:00:00Z");

test.describe("snapshot refresh", () => {
	test.describe.configure({ mode: "serial" });
	test.use({ viewport: { width: 1280, height: 800 } });

	test.beforeEach(({ page: _page }, testInfo) => {
		test.skip(
			testInfo.project.name !== "desktop",
			"fake timers run on desktop only",
		);
	});

	test("visible tile requests a new _t after 120 s", async ({ page }) => {
		const snapshotHits: string[] = [];
		await page.route(/kamery\.test\/.*\.jpg/, async (route) => {
			const url = route.request().url();
			if (url.includes("broken.jpg")) {
				await route.fulfill({ status: 404, body: "missing" });
				return;
			}
			snapshotHits.push(url);
			await route.fulfill({
				status: 200,
				contentType: "image/png",
				body: tinyPng,
			});
		});

		await page.clock.install({ time: clockStart });
		await page.goto("/");

		const tile = page.locator('[data-camera-id="pl-e2e-alpha"]');
		await tile.scrollIntoViewIfNeeded();

		const img = tile.locator("img");
		await expect(img).toHaveJSProperty("complete", true);

		const refreshWait = page.waitForResponse(
			(res) => res.url().includes("pl/alpha.jpg") && res.url().includes("_t="),
		);
		await page.clock.runFor(240_000);
		await refreshWait;

		const withT = snapshotHits.filter((u) => u.includes("_t="));
		expect(withT.length).toBeGreaterThan(0);
		expect(withT.at(-1)).toMatch(/_t=\d+/);
		await expect(img).toHaveAttribute("src", /_t=\d+/);
	});

	test("tile out of view does not refresh after 120 s", async ({ page }) => {
		const alphaRequests: string[] = [];
		await page.route("https://kamery.test/pl/alpha.jpg**", async (route) => {
			alphaRequests.push(route.request().url());
			await route.fulfill({
				status: 200,
				contentType: "image/png",
				body: tinyPng,
			});
		});

		await page.setViewportSize({ width: 1280, height: 400 });
		await page.clock.install({ time: clockStart });
		await page.goto("/");

		const alphaTile = page.locator('[data-camera-id="pl-e2e-alpha"]');
		await alphaTile.evaluate((el) => {
			const node = el as HTMLElement;
			node.style.position = "fixed";
			node.style.top = "-2000px";
			node.style.left = "0";
			window.dispatchEvent(new Event("scroll"));
		});
		await expect(alphaTile).not.toBeInViewport();
		alphaRequests.length = 0;
		await page.clock.runFor(121_000);

		const withCacheBust = alphaRequests.filter((u) => u.includes("_t="));
		expect(withCacheBust).toHaveLength(0);
	});
});

test.describe("broken snapshot", () => {
	test.beforeEach(({ page: _page }, testInfo) => {
		test.skip(
			testInfo.project.name !== "desktop",
			"broken tile hides after client script",
		);
	});

	test("hides tile and shows footer count", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator('[data-camera-id="pl-e2e-broken"]')).toBeHidden();
		await expect(page.locator("#hidden-cameras-row")).toBeVisible();
		await expect(page.locator("#hidden-cameras-count")).toHaveText("1");
	});
});
