import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { validateCameraList } from "../src/lib/validate-cameras.js";

const dataPath = resolve("data/cameras.json");
const schemaPath = resolve("data/cameras.schema.json");

const rawData: unknown = JSON.parse(readFileSync(dataPath, "utf8"));
const schema = JSON.parse(readFileSync(schemaPath, "utf8")) as object;

const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

// Includes schema, unique ids, and Polish camera names (no forbidden English words).
const result = validateCameraList(rawData, validate);

if (!result.ok) {
	console.error(`check:data failed: ${result.message}`);
	process.exit(1);
}

console.log(`check:data ok (${result.cameras.length} cameras)`);
