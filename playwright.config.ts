import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	...(process.env.CI ? { workers: 1 } : {}),
	reporter: "list",
	use: {
		baseURL: "http://localhost:4322",
		trace: "on-first-retry",
	},
	projects: [
		{
			name: "phone",
			use: {
				...devices["Desktop Chrome"],
				viewport: { width: 390, height: 844 },
				isMobile: true,
				hasTouch: true,
			},
		},
		{
			name: "desktop",
			use: {
				...devices["Desktop Chrome"],
				viewport: { width: 1280, height: 800 },
			},
		},
	],
	webServer: {
		command:
			"CAMERAS_DATA=e2e/fixtures/cameras.json npm run build && npx serve dist -l 4322",
		port: 4322,
		reuseExistingServer: !process.env.CI,
	},
});
