interface AddressInfo {
	address: string;
	family: string;
	internal: boolean;
}

export function lanUrls(
	interfaces: Readonly<Record<string, readonly AddressInfo[] | undefined>>,
	port: number,
): string[] {
	const urls: string[] = [];

	for (const entries of Object.values(interfaces)) {
		for (const info of entries ?? []) {
			if (info.family === "IPv4" && !info.internal) {
				urls.push(`http://${info.address}:${port}/`);
			}
		}
	}

	urls.sort();
	return urls;
}
