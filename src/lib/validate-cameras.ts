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

const FORBIDDEN_CAMERA_WORDS =
	/\b(slope|station|view|top|bottom|valley|summit)\b/i;

export function forbiddenEnglishCameraWord(cameraName: string): string | null {
	const match = cameraName.match(FORBIDDEN_CAMERA_WORDS);
	return match ? match[0].toLowerCase() : null;
}

export function validateCameraNamesLanguage(
	cameras: Camera[],
): ValidationResult {
	for (const entry of cameras) {
		const word = forbiddenEnglishCameraWord(entry.camera);
		if (word) {
			return {
				ok: false,
				message: `Camera name has English word "${word}" (id ${entry.id}): ${entry.camera}`,
			};
		}
	}
	return { ok: true, cameras };
}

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
	return validateCameraNamesLanguage(cameras);
}
