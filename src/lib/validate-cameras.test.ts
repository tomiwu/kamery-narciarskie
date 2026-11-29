import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { ValidateFunction } from "ajv";

import type { Camera } from "./cameras.js";
import {
	forbiddenEnglishCameraWord,
	validateCameraList,
	validateCameraNamesLanguage,
} from "./validate-cameras.js";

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
	camera: "Panorama",
	country: "PL",
	region: "Tatry",
	provider: "webcamera-pl",
	sourceUrl: "https://kamery.test/pl/one",
	resortUrl: null,
	snapshotUrl: "https://kamery.test/snap.jpg",
	live: null,
	verified: true,
};

describe("forbiddenEnglishCameraWord", () => {
	it("detects whole English words case-insensitively", () => {
		expect(forbiddenEnglishCameraWord("Bania – stok")).toBeNull();
		expect(forbiddenEnglishCameraWord("Bania — slope")).toBe("slope");
		expect(forbiddenEnglishCameraWord("górna STATION")).toBe("station");
		expect(forbiddenEnglishCameraWord("overview")).toBeNull();
	});
});

describe("validateCameraNamesLanguage", () => {
	it("rejects a camera name with a forbidden English word", () => {
		const bad: Camera = { ...baseCamera, camera: "Test — lower station" };
		const result = validateCameraNamesLanguage([bad]);
		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.message).toContain("station");
			expect(result.message).toContain("pl-validate-one");
		}
	});
});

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

	it("rejects a list with a duplicate id", () => {
		const validate = createValidator();
		const twin = { ...baseCamera, id: "pl-dup-test" };
		const result = validateCameraList([twin, twin], validate);
		expect(result).toEqual({
			ok: false,
			message: "Duplicate camera id: pl-dup-test",
		});
	});
});
