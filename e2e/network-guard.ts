import { expect, test as base } from "@playwright/test";

const allowedHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);

const tinyPng = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
	"base64",
);

function blockedHost(url: string): string | null {
	let host: string;
	try {
		host = new URL(url).hostname;
	} catch {
		return null;
	}
	if (allowedHosts.has(host) || host === "kamery.test") {
		return null;
	}
	return host;
}

export const test = base.extend({
	page: async ({ page }, use) => {
		const blocked: string[] = [];
		page.on("request", (request) => {
			const host = blockedHost(request.url());
			if (host) {
				blocked.push(`${host} (${request.url()})`);
			}
		});
		await page.route("https://kamery.test/**", async (route) => {
			const url = route.request().url();
			if (url.includes("/pl/broken.jpg")) {
				await route.fulfill({ status: 404, body: "not found" });
				return;
			}
			if (/\.jpe?g(\?|$)/i.test(url)) {
				await route.fulfill({
					status: 200,
					contentType: "image/png",
					body: tinyPng,
				});
				return;
			}
			await route.fulfill({
				status: 200,
				contentType: "text/plain",
				body: "ok",
			});
		});
		await use(page);
		expect(blocked).toEqual([]);
	},
});

export { expect };
