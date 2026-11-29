/** Returns href and src values from a built index.html. */
export function collectAssetPaths(html: string): string[] {
	const paths: string[] = [];
	const hrefRe = /\bhref="([^"]+)"/g;
	const srcRe = /\bsrc="([^"]+)"/g;
	let match: RegExpExecArray | null = hrefRe.exec(html);
	while (match !== null) {
		const value = match[1];
		if (value !== undefined) {
			paths.push(value);
		}
		match = hrefRe.exec(html);
	}
	match = srcRe.exec(html);
	while (match !== null) {
		const value = match[1];
		if (value !== undefined) {
			paths.push(value);
		}
		match = srcRe.exec(html);
	}
	return paths;
}

/**
 * True when every relative asset path starts with the Astro base path.
 * Absolute URLs (http, https, //) are ignored.
 */
function basePathPrefix(base: string): string {
	return base.endsWith("/") ? base.slice(0, -1) : base;
}

export function everyRelativeAssetUsesBase(
	paths: string[],
	base: string,
): boolean {
	const prefix = basePathPrefix(base);
	for (const path of paths) {
		if (
			path.startsWith("http://") ||
			path.startsWith("https://") ||
			path.startsWith("//") ||
			path.startsWith("#")
		) {
			continue;
		}
		if (path !== prefix && !path.startsWith(`${prefix}/`)) {
			return false;
		}
	}
	return true;
}
