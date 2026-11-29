import { readFileSync } from "node:fs";

export const REGIONS = [
	"Tatry",
	"Pieniny",
	"Bieszczady",
	"Beskid Śląski",
	"Beskid Sądecki",
	"Beskid Żywiecki",
	"Karkonosze",
	"Góry Izerskie",
	"Góry Orlickie",
	"Masyw Śnieżnika",
	"Rudawy Janowickie",
	"Niżne Tatry",
	"Magura Spiska",
	"Wielka Fatra",
	"Mała Fatra",
	"Orawa",
	"Beskidy Morawskie",
	"Jesioniki",
] as const;

export type Region = (typeof REGIONS)[number];

export const PROVIDERS = [
	"webcamera-pl",
	"topr",
	"tmr",
	"zivekamery",
	"holidayinfo",
	"dolnimorava",
	"infoo",
	"youtube",
	"hvfree",
	"resort",
] as const;

export type Provider = (typeof PROVIDERS)[number];

export type Country = "PL" | "SK" | "CZ";

export type LiveKind = "hls" | "iframe" | "youtube";

export interface LivePlayer {
	kind: LiveKind;
	url: string;
}

export interface Camera {
	id: string;
	resort: string;
	camera: string;
	country: Country;
	region: Region;
	provider: Provider;
	sourceUrl: string;
	resortUrl: string | null;
	snapshotUrl: string | null;
	widgetUrl?: string;
	live: LivePlayer | null;
	verified: boolean;
}

export function loadCameras(path: string): Camera[] {
	const raw = readFileSync(path, "utf8");
	const parsed: unknown = JSON.parse(raw);
	if (!Array.isArray(parsed)) {
		throw new Error(`Camera file is not an array: ${path}`);
	}
	return parsed as Camera[];
}
