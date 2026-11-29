import { readFileSync } from "node:fs";
import type { ValidateFunction } from "ajv";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { describe, expect, it } from "vitest";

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
		const twin = { ...baseCamera, id: "pl-dup-test", camera: "slope" };
		const result = validateCameraList([twin, twin], validate);
		expect(result).toEqual({
			ok: false,
			message: "Duplicate camera id: pl-dup-test",
		});
	});

	it("rejects a camera name with a forbidden English word", () => {
		const validate = createValidator();
		const bad: Camera = { ...baseCamera, camera: "Test — lower station" };
		expect(validateCameraList([bad], validate)).toEqual({
			ok: false,
			message:
				'Camera name has English word "station" (id pl-validate-one): Test — lower station',
		});
		for (const word of ["slope", "view", "top", "bottom", "valley", "summit"]) {
			const result = validateCameraList(
				[{ ...baseCamera, camera: word.toUpperCase() }],
				validate,
			);
			expect(result.ok).toBe(false);
		}
	});

	it("accepts a Polish name when the English word is not whole", () => {
		const validate = createValidator();
		const names = ["Bania – stok", "overview", "topór", "stations", "panorama"];
		for (const camera of names) {
			const result = validateCameraList([{ ...baseCamera, camera }], validate);
			expect(result.ok).toBe(true);
		}
	});
});
