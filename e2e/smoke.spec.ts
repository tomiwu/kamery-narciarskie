import { expect, test } from "./network-guard";

const expectedTileOrder = [
	"pl-e2e-bialka",
	"pl-e2e-alpha",
	"pl-e2e-beta",
	"sk-e2e-gamma",
	"cz-e2e-delta",
];

test("shows title and camera count", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("h1")).toHaveText("Kamery narciarskie");
	await expect(page.getByText("Kamer: 5 / 5")).toBeVisible();
});

test("grid tiles order, source links and images", async ({ page }) => {
	await page.goto("/");

	const tiles = page.locator("article[data-camera-id]");
	await expect(tiles).toHaveCount(5);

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
	await expect(images).toHaveCount(4);
	for (const img of await images.all()) {
		await expect(img).toHaveAttribute("loading", "lazy");
		await expect(img).toHaveAttribute("referrerpolicy", "no-referrer");
	}

	await expect(
		page.locator('[data-camera-id="cz-e2e-delta"] .tile__placeholder'),
	).toHaveText("Brak zdjęcia – kliknij, aby zobaczyć na żywo");
});

test("country filter shows only matching tiles", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Słowacja" }).click();
	await expect(page.getByText("Kamer: 1 / 5")).toBeVisible();
	await expect(page.locator('[data-camera-id="sk-e2e-gamma"]')).toBeVisible();
	await expect(page.locator('[data-camera-id="pl-e2e-bialka"]')).toBeHidden();
});

test("search without diacritics finds Białka", async ({ page }) => {
	await page.goto("/");
	await page.locator("#filter-search").fill("bialka");
	await expect(page.getByText("Kamer: 1 / 5")).toBeVisible();
	await expect(page.locator('[data-camera-id="pl-e2e-bialka"]')).toBeVisible();
	await expect(page.locator('[data-camera-id="pl-e2e-alpha"]')).toBeHidden();
});

test("reload keeps filters from the URL", async ({ page }) => {
	await page.goto("/?kraj=SK&q=gamma");
	await expect(page.getByText("Kamer: 1 / 5")).toBeVisible();
	await page.reload();
	await expect(page.getByText("Kamer: 1 / 5")).toBeVisible();
	await expect(page.getByRole("button", { name: "Słowacja" })).toHaveAttribute(
		"aria-pressed",
		"true",
	);
});

test("clear filters shows all cameras", async ({ page }) => {
	await page.goto("/");
	await page.locator("#filter-search").fill("zzznomatch");
	await expect(page.getByText("Kamer: 0 / 5")).toBeVisible();
	await page.getByRole("button", { name: "Wyczyść filtry" }).click();
	await expect(page.getByText("Kamer: 5 / 5")).toBeVisible();
	await expect(page).toHaveURL(/\/?$/);
});

test("grid column layout", async ({ page, viewport }) => {
	await page.goto("/");
	const tiles = page.locator("article[data-camera-id]");
	await expect(tiles).toHaveCount(5);

	const boxes = await tiles.evaluateAll((nodes) =>
		nodes.map((n) => Math.round(n.getBoundingClientRect().x)),
	);

	const width = viewport?.width ?? 1280;
	if (width < 600) {
		expect(new Set(boxes).size).toBe(1);
	} else if (width >= 1000) {
		expect(boxes[0]).toBe(boxes[3]);
		expect(boxes[1]).toBeGreaterThan(boxes[0] ?? 0);
		expect(boxes[2]).toBeGreaterThan(boxes[1] ?? 0);
	}
});
