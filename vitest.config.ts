import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["src/**/*.test.ts"],
		coverage: {
			provider: "v8",
			include: ["src/lib/**"],
			exclude: ["src/lib/**/*.test.ts"],
			thresholds: {
				lines: 90,
				branches: 90,
			},
		},
	},
});
