import { describe, expect, it } from "vitest";

import type { DeadLink } from "./link-check.js";
import {
	camerasNeedingNewIssues,
	deadCameraIssueTitle,
	formatDeadCameraIssueBody,
	ghIssueCreateArgs,
	ghIssueListArgs,
	groupDeadLinksByCameraId,
} from "./dead-camera-issues.js";

describe("deadCameraIssueTitle", () => {
	it("uses the camera id in the title", () => {
		expect(deadCameraIssueTitle("pl-dead-one")).toBe(
			"Dead camera: pl-dead-one",
		);
	});
});

describe("camerasNeedingNewIssues", () => {
	const dead: DeadLink[] = [
		{
			id: "pl-dead-one",
			resort: "A",
			camera: "View",
			url: "https://kamery.test/snap",
			reason: "HTTP 404",
		},
		{
			id: "pl-dead-two",
			resort: "B",
			camera: "Lift",
			url: "https://kamery.test/page",
			reason: "HTTP 500",
		},
	];

	it("does not open a new issue when an open issue has the same title", () => {
		const openTitles = [deadCameraIssueTitle("pl-dead-one")];
		const need = camerasNeedingNewIssues(dead, openTitles);
		expect(need.map((d) => d.id)).toEqual(["pl-dead-two"]);
	});

	it("returns one row per camera id when the report has duplicate ids", () => {
		const first = dead[0];
		if (!first) {
			throw new Error("test data missing");
		}
		const dupes: DeadLink[] = [
			...dead,
			{
				...first,
				url: "https://kamery.test/other",
				reason: "HTTP 500",
			},
		];
		const need = camerasNeedingNewIssues(dupes, []);
		expect(need).toHaveLength(2);
	});

	it("formats the issue body with all failed URLs", () => {
		const body = formatDeadCameraIssueBody(dead, "2026-11-29T05:00:00.000Z");
		expect(body).toContain("Resort: A");
		expect(body).toContain("Failed URLs:");
		expect(body).toContain("Checked at (UTC): 2026-11-29T05:00:00.000Z");
	});

	it("returns an empty body when there are no rows", () => {
		expect(formatDeadCameraIssueBody([], "2026-11-29T05:00:00.000Z")).toBe("");
	});

	it("groups dead links by camera id", () => {
		const groups = groupDeadLinksByCameraId(dead);
		expect(groups.get("pl-dead-one")).toHaveLength(1);
		expect(groups.get("pl-dead-two")).toHaveLength(1);
	});
});

describe("gh issue commands", () => {
	it("lists open issues past the default limit of 30", () => {
		expect(ghIssueListArgs()).toEqual([
			"issue",
			"list",
			"--state",
			"open",
			"--limit",
			"1000",
			"--json",
			"title",
			"--jq",
			".[].title",
		]);
	});

	it("creates one issue with the dead-camera label and no Sandcastle label", () => {
		expect(ghIssueCreateArgs("Dead camera: pl-1", "Resort: A")).toEqual([
			"issue",
			"create",
			"--title",
			"Dead camera: pl-1",
			"--body",
			"Resort: A",
			"--label",
			"dead-camera",
		]);
	});
});
