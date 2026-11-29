import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const demoBase = "/kamery-narciarskie-demo/";

function assetUrls(html: string): string[] {
	const urls: string[] = [];
	for (const match of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
		const url = match[1];
		if (url !== undefined) {
			urls.push(url);
		}
	}
	return urls;
}

function isAbsoluteAssetUrl(url: string): boolean {
	return (
		url.startsWith("http://") ||
		url.startsWith("https://") ||
		url.startsWith("//")
	);
}

function relativeAssetUsesBase(url: string, base: string): boolean {
	const prefix = base.endsWith("/") ? base.slice(0, -1) : base;
	return url === prefix || url.startsWith(`${prefix}/`);
}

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

describe("SITE_BASE build", () => {
	it("prefixes every relative asset URL in dist/index.html", () => {
		const build = spawnSync("npm", ["run", "build"], {
			env: demoBuildEnv(),
			encoding: "utf8",
		});
		expect(build.status, build.stderr || build.stdout).toBe(0);
		const html = readFileSync("dist/index.html", "utf8");
		const urls = assetUrls(html);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			if (isAbsoluteAssetUrl(url)) {
				continue;
			}
			expect(relativeAssetUsesBase(url, demoBase)).toBe(true);
		}
	});
});
