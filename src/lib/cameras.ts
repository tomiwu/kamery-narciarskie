import { readFileSync } from "node:fs";

export {
	type Camera,
	type Country,
	type LiveKind,
	type LivePlayer,
	type Provider,
	type Region,
	countryLabel,
	groupForGrid,
	PROVIDERS,
	providerLabel,
	REGIONS,
} from "./camera-model.js";

import type { Camera } from "./camera-model.js";

export function loadCameras(path: string): Camera[] {
	const raw = readFileSync(path, "utf8");
	const parsed: unknown = JSON.parse(raw);
	if (!Array.isArray(parsed)) {
		throw new Error(`Camera file is not an array: ${path}`);
	}
	return parsed as Camera[];
}
