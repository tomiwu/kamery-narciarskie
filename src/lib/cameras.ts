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

const COUNTRY_ORDER: Record<Country, number> = {
	PL: 0,
	SK: 1,
	CZ: 2,
};

const COUNTRY_LABELS = {
	PL: "Polska",
	SK: "Słowacja",
	CZ: "Czechy",
} as const satisfies Record<Country, string>;

const PROVIDER_LABELS = {
	"webcamera-pl": "WebCamera.pl",
	topr: "TOPR",
	tmr: "TMR",
	zivekamery: "ŽiveKamery.sk",
	holidayinfo: "Holidayinfo",
	dolnimorava: "Dolní Morava",
	infoo: "infoo.net",
	youtube: "YouTube",
	hvfree: "hvfree.net",
	resort: "Strona ośrodka",
} as const satisfies Record<Provider, string>;

export function countryLabel(country: Country): string {
	return COUNTRY_LABELS[country];
}

export function providerLabel(provider: Provider): string {
	return PROVIDER_LABELS[provider];
}

function compareText(a: string, b: string): number {
	return a.localeCompare(b, "pl");
}

export function groupForGrid(cameras: Camera[]): Camera[] {
	return [...cameras].sort((a, b) => {
		const byCountry = COUNTRY_ORDER[a.country] - COUNTRY_ORDER[b.country];
		if (byCountry !== 0) {
			return byCountry;
		}
		const byRegion = REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region);
		if (byRegion !== 0) {
			return byRegion;
		}
		const byResort = compareText(a.resort, b.resort);
		if (byResort !== 0) {
			return byResort;
		}
		return compareText(a.camera, b.camera);
	});
}

export function loadCameras(path: string): Camera[] {
	const raw = readFileSync(path, "utf8");
	const parsed: unknown = JSON.parse(raw);
	if (!Array.isArray(parsed)) {
		throw new Error(`Camera file is not an array: ${path}`);
	}
	return parsed as Camera[];
}
