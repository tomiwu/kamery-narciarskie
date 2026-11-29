import type { ErrorObject, ValidateFunction } from "ajv";

import type { Camera } from "./cameras.js";

export type ValidationFailure = {
	ok: false;
	message: string;
};

export type ValidationSuccess = {
	ok: true;
	cameras: Camera[];
};

export type ValidationResult = ValidationSuccess | ValidationFailure;

function formatAjvErrors(errors: ErrorObject[] | null | undefined): string {
	if (!errors || errors.length === 0) {
		return "Schema validation failed.";
	}
	return errors
		.map((error) => {
			const path = error.instancePath || "(root)";
			return `${path}: ${error.message ?? "invalid"}`;
		})
		.join("; ");
}

export function checkUniqueIds(cameras: Camera[]): ValidationFailure | null {
	const seen = new Set<string>();
	for (const camera of cameras) {
		if (seen.has(camera.id)) {
			return {
				ok: false,
				message: `Duplicate camera id: ${camera.id}`,
			};
		}
		seen.add(camera.id);
	}
	return null;
}

export function validateCameraList(
	data: unknown,
	validate: ValidateFunction,
): ValidationResult {
	if (!validate(data)) {
		return {
			ok: false,
			message: formatAjvErrors(validate.errors),
		};
	}
	const cameras = data as Camera[];
	const duplicate = checkUniqueIds(cameras);
	if (duplicate) {
		return duplicate;
	}
	return { ok: true, cameras };
}
