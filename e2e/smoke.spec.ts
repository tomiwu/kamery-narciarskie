import { expect, test } from "./network-guard";

test("shows title and camera count", async ({ page }) => {
	await page.goto("/");
	await expect(page.locator("h1")).toHaveText("Kamery narciarskie");
	await expect(page.getByText("Kamer: 4")).toBeVisible();
});
