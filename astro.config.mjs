import { defineConfig } from "astro/config";

const site = process.env.SITE_URL || undefined;
const base = process.env.SITE_BASE || "/";

/** @type {import('astro').AstroUserConfig} */
export default defineConfig({
	output: "static",
	site,
	base,
});
