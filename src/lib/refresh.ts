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

export type ViewRect = {
	top: number;
	bottom: number;
	left: number;
	right: number;
};

export function rectIntersectsViewport(
	rect: ViewRect,
	viewportWidth: number,
	viewportHeight: number,
): boolean {
	return (
		rect.bottom > 0 &&
		rect.top < viewportHeight &&
		rect.right > 0 &&
		rect.left < viewportWidth
	);
}

export function shouldRefresh(input: ShouldRefreshInput): boolean {
	const { visible, documentHidden, lastMs, nowMs, periodMs } = input;
	if (!visible || documentHidden) {
		return false;
	}
	return nowMs - lastMs >= periodMs;
}
