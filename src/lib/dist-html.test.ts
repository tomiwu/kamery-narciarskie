import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { collectAssetPaths, everyRelativeAssetUsesBase } from "./dist-html.js";

const demoBase = "/kamery-narciarskie-demo/";

/**
 * Vitest sets BASE_URL. Vite then prefers it over SITE_BASE during `astro build`.
 * Do not spread process.env into the child build.
 */
function demoBuildEnv(): NodeJS.ProcessEnv {
	return {
		PATH: process.env.PATH ?? "",
		HOME: process.env.HOME ?? "",
		SITE_URL: "https://tomiwu.github.io",
		SITE_BASE: demoBase,
		CAMERAS_DATA: resolve("e2e/fixtures/cameras.json"),
	};
}

describe("dist-html", () => {
	it("collects src-only paths", () => {
		const paths = collectAssetPaths('<script src="/demo/x.js"></script>');
		expect(paths).toEqual(["/demo/x.js"]);
	});

	it("collects href and src paths", () => {
		const html =
			'<link href="/kamery-narciarskie-demo/_astro/x.css" /><script src="/kamery-narciarskie-demo/_astro/x.js"></script>';
		const paths = collectAssetPaths(html);
		expect(paths).toEqual([
			"/kamery-narciarskie-demo/_astro/x.css",
			"/kamery-narciarskie-demo/_astro/x.js",
		]);
	});

	it("ignores absolute URLs when checking the base path", () => {
		expect(
			everyRelativeAssetUsesBase(
				[
					"http://example.test/a.css",
					"https://example.test/a.css",
					"//cdn.example.test/b.js",
				],
				demoBase,
			),
		).toBe(true);
	});

	it("accepts a base path without a trailing slash", () => {
		expect(
			everyRelativeAssetUsesBase(
				["/kamery-narciarskie-demo/favicon.svg"],
				"/kamery-narciarskie-demo",
			),
		).toBe(true);
	});

	it("requires every relative asset to use the base path", () => {
		const ok = everyRelativeAssetUsesBase(
			["/kamery-narciarskie-demo/_astro/x.css", "https://cdn.example/x.js"],
			demoBase,
		);
		expect(ok).toBe(true);
		const bad = everyRelativeAssetUsesBase(["/_astro/x.css"], demoBase);
		expect(bad).toBe(false);
	});

	it("builds with SITE_BASE and prefixes asset URLs in index.html", () => {
		const build = spawnSync("npm", ["run", "build"], {
			env: demoBuildEnv(),
			encoding: "utf8",
		});
		expect(build.status, build.stderr || build.stdout).toBe(0);
		const html = readFileSync("dist/index.html", "utf8");
		const paths = collectAssetPaths(html);
		expect(paths.length).toBeGreaterThan(0);
		expect(everyRelativeAssetUsesBase(paths, demoBase)).toBe(true);
	});
});
