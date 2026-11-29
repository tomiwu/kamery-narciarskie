import type { DeadLink } from "./link-check.js";

export function deadCameraIssueTitle(cameraId: string): string {
	return `Dead camera: ${cameraId}`;
}

/** One row per camera id that still needs a GitHub issue. */
export function camerasNeedingNewIssues(
	dead: DeadLink[],
	openIssueTitles: readonly string[],
): DeadLink[] {
	const open = new Set(openIssueTitles);
	const seen = new Set<string>();
	const need: DeadLink[] = [];

	for (const row of dead) {
		if (open.has(deadCameraIssueTitle(row.id))) {
			continue;
		}
		if (seen.has(row.id)) {
			continue;
		}
		seen.add(row.id);
		need.push(row);
	}

	return need;
}

export function formatDeadCameraIssueBody(
	rows: DeadLink[],
	checkedAtUtc: string,
): string {
	const first = rows[0];
	if (!first) {
		return "";
	}

	const lines = [
		`Resort: ${first.resort}`,
		`Camera: ${first.camera}`,
		`Camera id: ${first.id}`,
		"",
		"Failed URLs:",
	];
	for (const row of rows) {
		lines.push(`- ${row.url}`);
		lines.push(`  Reason: ${row.reason}`);
	}
	lines.push("", `Checked at (UTC): ${checkedAtUtc}`);
	return lines.join("\n");
}

export function groupDeadLinksByCameraId(
	dead: DeadLink[],
): Map<string, DeadLink[]> {
	const groups = new Map<string, DeadLink[]>();
	for (const row of dead) {
		const list = groups.get(row.id) ?? [];
		list.push(row);
		groups.set(row.id, list);
	}
	return groups;
}
