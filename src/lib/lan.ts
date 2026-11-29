import type { NetworkInterfaceInfo } from "node:os";

export type NetworkInterfaces = Record<
	string,
	NetworkInterfaceInfo[] | undefined
>;

function isPublicIpv4(info: NetworkInterfaceInfo): boolean {
	return info.family === "IPv4" && !info.internal;
}

/** Build `http://<ipv4>:<port>/` for each non-internal IPv4 on the machine. */
export function lanUrls(interfaces: NetworkInterfaces, port: number): string[] {
	const urls: string[] = [];

	for (const entries of Object.values(interfaces)) {
		if (!entries) {
			continue;
		}
		for (const info of entries) {
			if (isPublicIpv4(info)) {
				urls.push(`http://${info.address}:${port}/`);
			}
		}
	}

	urls.sort((a, b) => a.localeCompare(b));
	return urls;
}
