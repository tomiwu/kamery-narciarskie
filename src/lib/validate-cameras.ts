import type { ErrorObject, ValidateFunction } from "ajv";

import type { Camera } from "./cameras.js";

export type ValidationResult =
	| { ok: true; cameras: Camera[] }
	| { ok: false; message: string };

function formatAjvErrors(errors: ErrorObject[] | null | undefined): string {
	if (!errors || errors.length === 0) {
		return "Schema validation failed.";
	}
	return errors
		.map(
			(error) =>
				`${error.instancePath || "(root)"}: ${error.message ?? "invalid"}`,
		)
		.join("; ");
}

const FORBIDDEN_CAMERA_WORD =
	/(?<![\p{L}\p{N}_])(?:slope|station|view|top|bottom|valley|summit)(?![\p{L}\p{N}_])/iu;

export function validateCameraList(
	data: unknown,
	validate: ValidateFunction,
): ValidationResult {
	if (!validate(data)) {
		return { ok: false, message: formatAjvErrors(validate.errors) };
	}
	const cameras = data as Camera[];
	const seen = new Set<string>();
	for (const camera of cameras) {
		if (seen.has(camera.id)) {
			return { ok: false, message: `Duplicate camera id: ${camera.id}` };
		}
		seen.add(camera.id);
	}
	for (const camera of cameras) {
		const match = camera.camera.match(FORBIDDEN_CAMERA_WORD);
		if (match) {
			const word = match[0].toLowerCase();
			return {
				ok: false,
				message: `Camera name has English word "${word}" (id ${camera.id}): ${camera.camera}`,
			};
		}
	}
	return { ok: true, cameras };
}
