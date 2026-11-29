import { spawn } from "node:child_process";
import { networkInterfaces } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { lanUrls } from "../src/lib/lan.js";

const port = 4321;
const distDir = resolve(fileURLToPath(new URL("..", import.meta.url)), "dist");

const urls = lanUrls(networkInterfaces(), port);
if (urls.length === 0) {
	console.log(
		"No LAN IPv4 address found. Use http://127.0.0.1:4321/ on this machine.",
	);
} else {
	console.log("Open on another device in your home network:");
	for (const url of urls) {
		console.log(`  ${url}`);
	}
}

const child = spawn("serve", [distDir, "-l", `tcp://0.0.0.0:${port}`], {
	stdio: "inherit",
	shell: false,
});

child.on("exit", (code, signal) => {
	if (signal) {
		process.kill(process.pid, signal);
		return;
	}
	process.exit(code ?? 0);
});
