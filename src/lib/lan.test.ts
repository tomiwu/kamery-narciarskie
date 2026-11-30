import { describe, expect, it } from "vitest";

import { lanUrls } from "./lan.js";

function address(family: string, ip: string, internal: boolean) {
	return { address: ip, family, internal };
}

describe("lanUrls", () => {
	it("lists http URLs for each non-internal IPv4 address", () => {
		expect(
			lanUrls(
				{
					lo0: [address("IPv4", "127.0.0.1", true)],
					en0: [address("IPv4", "192.168.1.42", false)],
					en5: [
						address("IPv4", "169.254.10.1", false),
						address("IPv6", "fe80::1", false),
					],
				},
				4321,
			),
		).toEqual(["http://169.254.10.1:4321/", "http://192.168.1.42:4321/"]);
	});

	it("skips missing interface entries and returns an empty list when none match", () => {
		expect(
			lanUrls(
				{
					lo0: [address("IPv4", "127.0.0.1", true)],
					bridge0: undefined,
				},
				4321,
			),
		).toEqual([]);
	});
});
