import type { NetworkInterfaceInfo } from "node:os";
import { describe, expect, it } from "vitest";

import { lanUrls, type NetworkInterfaces } from "./lan.js";

function v4(address: string, internal: boolean): NetworkInterfaceInfo {
	return {
		address,
		netmask: "255.255.255.0",
		family: "IPv4",
		mac: "00:00:00:00:00:00",
		internal,
		cidr: `${address}/24`,
	};
}

function v6(address: string, internal: boolean): NetworkInterfaceInfo {
	return {
		address,
		netmask: "ffff:ffff:ffff:ffff::",
		family: "IPv6",
		mac: "00:00:00:00:00:00",
		internal,
		cidr: `${address}/64`,
		scopeid: 0,
	};
}

describe("lanUrls", () => {
	it("lists http URLs for each non-internal IPv4 address", () => {
		const interfaces: NetworkInterfaces = {
			lo0: [v4("127.0.0.1", true)],
			en0: [v4("192.168.1.42", false)],
			en5: [v4("169.254.10.1", false), v6("fe80::1", false)],
		};

		expect(lanUrls(interfaces, 4321)).toEqual([
			"http://169.254.10.1:4321/",
			"http://192.168.1.42:4321/",
		]);
	});

	it("skips missing interface entries and returns an empty list when none match", () => {
		const interfaces: NetworkInterfaces = {
			lo0: [v4("127.0.0.1", true)],
			bridge0: undefined,
		};

		expect(lanUrls(interfaces, 4321)).toEqual([]);
	});
});
