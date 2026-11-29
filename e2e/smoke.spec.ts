import { expect, test } from "@playwright/test";

const allowedHosts = new Set(["localhost", "127.0.0.1"]);

function hostFromUrl(url: string): string | null {
	try {
		return new URL(url).hostname;
	} catch {
		return null;
	}
}

test.beforeEach(async ({ page }) => {
	page.on("request", (request) => {
		const host = hostFromUrl(request.url());
		if (!host) {
			return;
		}
		if (allowedHosts.has(host) || host === "kamery.test") {
			return;
		}
		throw new Error(`Unexpected network host: ${host} (${request.url()})`);
	});

	await page.route("https://kamery.test/**", async (route) => {
		await route.fulfill({
			status: 200,
			contentType: "text/plain",
			body: "ok",
		});
	});
});

test("shows title and camera count", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("h1")).toHaveText("Kamery narciarskie");
	await expect(page.getByText("Kamer: 4")).toBeVisible();
});
