import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
	camerasNeedingNewIssues,
	deadCameraIssueTitle,
	formatDeadCameraIssueBody,
	groupDeadLinksByCameraId,
} from "../src/lib/dead-camera-issues.js";
import type { DeadLink } from "../src/lib/link-check.js";

interface LinkReport {
	checkedAt: string;
	dead: DeadLink[];
}

const reportPath = resolve("link-report.json");
const raw: unknown = JSON.parse(readFileSync(reportPath, "utf8"));
const report = raw as LinkReport;

function listOpenIssueTitles(): string[] {
	const out = execFileSync(
		"gh",
		[
			"issue",
			"list",
			"--state",
			"open",
			"--json",
			"title",
			"--jq",
			".[].title",
		],
		{ encoding: "utf8" },
	);
	return out
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line.length > 0);
}

function createIssue(title: string, body: string): void {
	execFileSync(
		"gh",
		[
			"issue",
			"create",
			"--title",
			title,
			"--body",
			body,
			"--label",
			"dead-camera",
		],
		{ stdio: "inherit" },
	);
}

const openTitles = listOpenIssueTitles();
const needIds = camerasNeedingNewIssues(report.dead, openTitles);
const groups = groupDeadLinksByCameraId(report.dead);

for (const row of needIds) {
	const title = deadCameraIssueTitle(row.id);
	const rows = groups.get(row.id) ?? [row];
	const body = formatDeadCameraIssueBody(rows, report.checkedAt);
	createIssue(title, body);
}
