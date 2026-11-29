import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
	camerasNeedingNewIssues,
	deadCameraIssueTitle,
	formatDeadCameraIssueBody,
	ghIssueCreateArgs,
	ghIssueListArgs,
	groupDeadLinksByCameraId,
} from "../src/lib/dead-camera-issues.js";
import type { DeadLink } from "../src/lib/link-check.js";

interface LinkReport {
	checkedAt: string;
	dead: DeadLink[];
}

const reportPath = resolve("link-report.json");
const report = JSON.parse(readFileSync(reportPath, "utf8")) as LinkReport;

const listed = execFileSync("gh", ghIssueListArgs(), { encoding: "utf8" });
const openTitles = listed
	.split("\n")
	.map((line) => line.trim())
	.filter((line) => line.length > 0);
const groups = groupDeadLinksByCameraId(report.dead);

for (const row of camerasNeedingNewIssues(report.dead, openTitles)) {
	const rows = groups.get(row.id) ?? [row];
	execFileSync(
		"gh",
		ghIssueCreateArgs(
			deadCameraIssueTitle(row.id),
			formatDeadCameraIssueBody(rows, report.checkedAt),
		),
		{ stdio: "inherit" },
	);
}
