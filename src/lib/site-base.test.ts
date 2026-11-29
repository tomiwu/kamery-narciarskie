import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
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

function demoBuildEnv(): NodeJS.ProcessEnv {
	const env: NodeJS.ProcessEnv = {
		...process.env,
		SITE_URL: "https://tomiwu.github.io",
		SITE_BASE: demoBase,
	};
	// Vitest sets BASE_URL. Vite then uses that value for import.meta.env.BASE_URL.
	delete env.BASE_URL;
	return env;
}

describe("SITE_BASE build", () => {
	it("prefixes every asset URL in dist/index.html", () => {
		const build = spawnSync("npm", ["run", "build"], {
			env: demoBuildEnv(),
			encoding: "utf8",
		});
		expect(build.status, build.stderr || build.stdout).toBe(0);
		const html = readFileSync("dist/index.html", "utf8");
		const urls = assetUrls(html);
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url.startsWith(demoBase)).toBe(true);
		}
	});
});
