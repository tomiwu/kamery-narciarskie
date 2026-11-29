import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { ValidateFunction } from "ajv";

import type { Camera } from "./cameras.js";
import { validateCameraList } from "./validate-cameras.js";

const schema = JSON.parse(
	readFileSync("data/cameras.schema.json", "utf8"),
) as object;

function createValidator() {
	const ajv = new Ajv2020({ allErrors: true });
	addFormats(ajv);
	return ajv.compile(schema);
}

const baseCamera: Camera = {
	id: "pl-validate-one",
	resort: "Test",
	camera: "View",
	country: "PL",
	region: "Tatry",
	provider: "webcamera-pl",
	sourceUrl: "https://kamery.test/pl/one",
	resortUrl: null,
	snapshotUrl: "https://kamery.test/snap.jpg",
	live: null,
	verified: true,
};

describe("validateCameraList", () => {
	it("accepts a valid list", () => {
		const validate = createValidator();
		const result = validateCameraList([baseCamera], validate);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.cameras).toHaveLength(1);
		}
	});

	it("rejects a bad country", () => {
		const validate = createValidator();
		const bad = { ...baseCamera, country: "DE" };
		const result = validateCameraList([bad], validate);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.message.length).toBeGreaterThan(0);
		}
	});

	it("formats ajv errors at the root and without a message", () => {
		const validate = Object.assign(() => false, {
			errors: [{ instancePath: "", message: undefined }],
		}) as unknown as ValidateFunction;
		const result = validateCameraList([baseCamera], validate);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.message).toBe("(root): invalid");
		}
	});

	it("returns a message when ajv reports no error details", () => {
		const validate = (() => false) as unknown as ValidateFunction;
		const result = validateCameraList([baseCamera], validate);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.message).toBe("Schema validation failed.");
		}
	});

	it("rejects a copy of the data with a duplicate id", () => {
		const validate = createValidator();
		const data = JSON.parse(
			readFileSync("data/cameras.json", "utf8"),
		) as Camera[];
		const first = data[0];
		if (!first) {
			throw new Error("Camera file is empty.");
		}
		const result = validateCameraList([...data, first], validate);
		expect(result).toEqual({
			ok: false,
			message: `Duplicate camera id: ${first.id}`,
		});
	});
});
