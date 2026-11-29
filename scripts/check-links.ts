import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { loadCameras } from "../src/lib/cameras.js";
import { checkCameraLinks } from "../src/lib/link-check.js";

const dataPath = resolve("data/cameras.json");
const reportPath = resolve("link-report.json");

const cameras = loadCameras(dataPath);
const dead = await checkCameraLinks(cameras, fetch);

const report = {
	checkedAt: new Date().toISOString(),
	dead,
};

writeFileSync(reportPath, `${JSON.stringify(report, null, "\t")}\n`);
console.log(`check:links ok (${dead.length} dead, report: ${reportPath})`);
