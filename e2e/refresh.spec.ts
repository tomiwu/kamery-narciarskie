import { expect, test } from "./network-guard";

const clockStart = new Date("2026-01-01T12:00:00Z");

async function alphaRefreshSets(page: {
	evaluate: (fn: () => number) => Promise<number>;
}): Promise<number> {
	return page.evaluate(
		() =>
			(window as unknown as { __alphaRefreshSets?: number })
				.__alphaRefreshSets ?? 0,
	);
}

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
			snapshotHits.push(route.request().url());
			await route.fallback();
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
			await route.fallback();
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
		});
		await page.evaluate(
			() =>
				new Promise<void>((resolve) => {
					requestAnimationFrame(() => {
						requestAnimationFrame(() => resolve());
					});
				}),
		);
		await expect(alphaTile).not.toBeInViewport();
		alphaRequests.length = 0;
		await page.clock.runFor(121_000);

		const withCacheBust = alphaRequests.filter((u) => u.includes("_t="));
		expect(withCacheBust).toHaveLength(0);
	});

	test("a failed refresh keeps the last image and waits 120 s", async ({
		page,
	}) => {
		await page.route(/kamery\.test\/.*\.jpg/, async (route) => {
			const url = route.request().url();
			if (url.includes("alpha.jpg") && url.includes("_t=")) {
				await route.fulfill({ status: 404, body: "missing" });
				return;
			}
			await route.fallback();
		});
		await page.addInitScript(() => {
			const desc = Object.getOwnPropertyDescriptor(
				HTMLImageElement.prototype,
				"src",
			);
			if (!desc?.set || !desc.get) {
				return;
			}
			const setSrc = desc.set;
			const getSrc = desc.get;
			let count = 0;
			Object.defineProperty(HTMLImageElement.prototype, "src", {
				configurable: true,
				enumerable: desc.enumerable === true,
				set(this: HTMLImageElement, value: string) {
					if (value.includes("alpha.jpg") && value.includes("_t=")) {
						count += 1;
						(
							window as unknown as { __alphaRefreshSets: number }
						).__alphaRefreshSets = count;
					}
					setSrc.call(this, value);
				},
				get(this: HTMLImageElement): string {
					const value: unknown = getSrc.call(this);
					return typeof value === "string" ? value : "";
				},
			});
		});

		await page.clock.install({ time: clockStart });
		await page.goto("/");

		const tile = page.locator('[data-camera-id="pl-e2e-alpha"]');
		await tile.scrollIntoViewIfNeeded();
		const img = tile.locator("img");
		await expect(img).toHaveJSProperty("complete", true);
		const srcBefore = await img.getAttribute("src");

		await page.clock.runFor(125_000);
		expect(await alphaRefreshSets(page)).toBe(1);
		await expect(tile).toBeVisible();
		await expect(img).toHaveAttribute("src", srcBefore ?? "");

		await page.clock.runFor(120_000);
		expect(await alphaRefreshSets(page)).toBe(2);
		await expect(tile).toBeVisible();
		await expect(img).toHaveAttribute("src", srcBefore ?? "");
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
		await expect(page.locator("#hidden-cameras-row")).toHaveText(
			"Ukryte kamery: 1",
		);
	});

	test("shows a hidden tile again as unavailable", async ({ page }) => {
		await page.goto("/");
		await page.getByRole("button", { name: "Pokaż ukryte" }).click();

		const tile = page.locator('[data-camera-id="pl-e2e-broken"]');
		await expect(tile).toBeVisible();
		const note = tile.locator(".tile__placeholder");
		await expect(note).toHaveText("Obraz niedostępny");
		await expect(note).toHaveCSS("color", "rgb(154, 160, 166)");
		await expect(page.locator("#hidden-cameras-row")).toBeHidden();
		await expect(
			page.getByRole("button", { name: "Pokaż ukryte" }),
		).toBeHidden();
	});
});
