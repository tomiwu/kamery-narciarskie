import { expect, test } from "./network-guard";

const expectedTileOrder = [
	"pl-e2e-alpha",
	"pl-e2e-beta",
	"sk-e2e-gamma",
	"cz-e2e-delta",
];

test("shows title and camera count", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("h1")).toHaveText("Kamery narciarskie");
	await expect(page.getByText("Kamer: 4")).toBeVisible();
});

test("grid tiles order, source links and images", async ({ page }) => {
	await page.goto("/");

	const tiles = page.locator("article[data-camera-id]");
	await expect(tiles).toHaveCount(4);

	const ids = await tiles.evaluateAll((nodes) =>
		nodes.map((n) => n.getAttribute("data-camera-id")),
	);
	expect(ids).toEqual(expectedTileOrder);

	for (const tile of await tiles.all()) {
		const link = tile.locator('a[target="_blank"]');
		await expect(link).toHaveAttribute("rel", /noreferrer/);
		await expect(link).toHaveAttribute("rel", /noopener/);
	}

	const images = page.locator("article img");
	await expect(images).toHaveCount(3);
	for (const img of await images.all()) {
		await expect(img).toHaveAttribute("loading", "lazy");
		await expect(img).toHaveAttribute("referrerpolicy", "no-referrer");
	}

	await expect(
		page.locator('[data-camera-id="cz-e2e-delta"] .tile__placeholder'),
	).toHaveText("Brak zdjęcia – kliknij, aby zobaczyć na żywo");
});

test("grid column layout", async ({ page, viewport }) => {
	await page.goto("/");
	const tiles = page.locator("article[data-camera-id]");
	await expect(tiles).toHaveCount(4);

	const boxes = await tiles.evaluateAll((nodes) =>
		nodes.map((n) => {
			const r = n.getBoundingClientRect();
			return { x: Math.round(r.x), y: Math.round(r.y) };
		}),
	);

	const width = viewport?.width ?? 1280;
	if (width < 600) {
		const xs = new Set(boxes.map((b) => b.x));
		expect(xs.size).toBe(1);
	} else if (width >= 1000) {
		expect(boxes[0]?.x).toBe(boxes[3]?.x);
		expect(boxes[1]?.x).toBeGreaterThan(boxes[0]?.x ?? 0);
		expect(boxes[2]?.x).toBeGreaterThan(boxes[1]?.x ?? 0);
	}
});
