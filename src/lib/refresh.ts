export const DEFAULT_REFRESH_PERIOD_MS = 120_000;

export function snapshotSrc(
	url: string,
	nowMs: number,
	periodMs = DEFAULT_REFRESH_PERIOD_MS,
): string {
	const parsed = new URL(url);
	parsed.searchParams.set("_t", String(Math.floor(nowMs / periodMs)));
	return parsed.toString();
}

export type ShouldRefreshInput = {
	visible: boolean;
	documentHidden: boolean;
	lastMs: number;
	nowMs: number;
	periodMs: number;
};

export function shouldRefresh(input: ShouldRefreshInput): boolean {
	return (
		input.visible &&
		!input.documentHidden &&
		input.nowMs - input.lastMs >= input.periodMs
	);
}
