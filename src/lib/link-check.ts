import type { Camera } from "./cameras.js";

export interface DeadLink {
	id: string;
	resort: string;
	camera: string;
	url: string;
	reason: string;
}

export type InjectFetch = (
	input: string | URL | Request,
	init?: RequestInit,
) => Promise<Response>;

export interface LinkCheckOptions {
	maxConcurrent?: number;
	timeoutMs?: number;
	retryDelayMs?: number;
}

const DEFAULT_MAX_CONCURRENT = 8;
const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_RETRY_DELAY_MS = 5_000;
const MAX_ATTEMPTS = 2;

interface UrlJob {
	camera: Camera;
	url: string;
	kind: "snapshot" | "source";
}

function delay(ms: number): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, ms);
	});
}

async function discardBody(response: Response): Promise<void> {
	try {
		await response.body?.cancel();
	} catch {
		// The body may already be closed.
	}
}

function snapshotFailureReason(response: Response): string | null {
	if (response.status !== 200) {
		return `HTTP ${response.status}`;
	}
	const contentType = response.headers.get("content-type") ?? "";
	if (!contentType.toLowerCase().startsWith("image/")) {
		return `content-type is not an image (${contentType || "missing"})`;
	}
	return null;
}

function sourceFailureReason(response: Response): string | null {
	if (response.status >= 400) {
		return `HTTP ${response.status}`;
	}
	return null;
}

async function fetchOnce(
	fetchFn: InjectFetch,
	url: string,
	signal: AbortSignal,
): Promise<Response> {
	return fetchFn(url, { method: "GET", signal });
}

async function checkUrl(
	fetchFn: InjectFetch,
	job: UrlJob,
	timeoutMs: number,
	retryDelayMs: number,
): Promise<DeadLink | null> {
	const pickReason =
		job.kind === "snapshot" ? snapshotFailureReason : sourceFailureReason;

	for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
		if (attempt > 0) {
			await delay(retryDelayMs);
		}

		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), timeoutMs);
		try {
			const response = await fetchOnce(fetchFn, job.url, controller.signal);
			clearTimeout(timeout);
			const reason = pickReason(response);
			await discardBody(response);
			if (reason === null) {
				return null;
			}
			if (attempt === MAX_ATTEMPTS - 1) {
				return {
					id: job.camera.id,
					resort: job.camera.resort,
					camera: job.camera.camera,
					url: job.url,
					reason,
				};
			}
		} catch {
			clearTimeout(timeout);
			if (attempt === MAX_ATTEMPTS - 1) {
				return {
					id: job.camera.id,
					resort: job.camera.resort,
					camera: job.camera.camera,
					url: job.url,
					reason: "request failed or timed out",
				};
			}
		}
	}

	return null;
}

async function runWithConcurrency<T, R>(
	items: T[],
	limit: number,
	fn: (item: T) => Promise<R>,
): Promise<R[]> {
	const results: R[] = new Array(items.length);
	let nextIndex = 0;

	async function worker(): Promise<void> {
		while (nextIndex < items.length) {
			const index = nextIndex;
			nextIndex += 1;
			results[index] = await fn(items[index] as T);
		}
	}

	const workers = Array.from({ length: Math.min(limit, items.length) }, () =>
		worker(),
	);
	await Promise.all(workers);
	return results;
}

function buildJobs(cameras: Camera[]): UrlJob[] {
	const jobs: UrlJob[] = [];
	for (const camera of cameras) {
		if (camera.snapshotUrl) {
			jobs.push({
				camera,
				url: camera.snapshotUrl,
				kind: "snapshot",
			});
		}
		jobs.push({
			camera,
			url: camera.sourceUrl,
			kind: "source",
		});
	}
	return jobs;
}

export async function checkCameraLinks(
	cameras: Camera[],
	fetchFn: InjectFetch,
	options?: LinkCheckOptions,
): Promise<DeadLink[]> {
	const maxConcurrent = options?.maxConcurrent ?? DEFAULT_MAX_CONCURRENT;
	const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
	const retryDelayMs = options?.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;

	const jobs = buildJobs(cameras);
	const outcomes = await runWithConcurrency(jobs, maxConcurrent, (job) =>
		checkUrl(fetchFn, job, timeoutMs, retryDelayMs),
	);
	return outcomes.filter((row): row is DeadLink => row !== null);
}
