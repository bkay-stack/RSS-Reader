// Downloads a feed address that a user typed in. The server makes this request, so
// without checks someone could point it at private addresses inside our host's network.

import { lookup } from "node:dns";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { Agent, fetch, type Response } from "undici";

const MAX_REDIRECTS = 5;
const MAX_BYTES = 5 * 1024 * 1024;

const blockedIPv4 = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // shared by providers
  ["127.0.0.0", 8], // this machine
  ["169.254.0.0", 16], // link-local, and cloud credentials
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24],
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // network tests
  ["224.0.0.0", 3], // multicast and reserved
] as const) {
  blockedIPv4.addSubnet(address, prefix, "ipv4");
}

// Public IPv6 is all in 2000::/3. These two parts of it can hide an IPv4 address.
const publicIPv6 = new BlockList();
publicIPv6.addSubnet("2000::", 3, "ipv6");
const blockedIPv6 = new BlockList();
blockedIPv6.addSubnet("2001::", 32, "ipv6");
blockedIPv6.addSubnet("2002::", 16, "ipv6");

export function isPublicAddress(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return !blockedIPv4.check(address, "ipv4");
  if (version === 6) {
    return (
      publicIPv6.check(address, "ipv6") && !blockedIPv6.check(address, "ipv6")
    );
  }
  return false;
}

// Checks the address the connection will really use, so a name can't switch to a
// private address between a check and the request.
const publicLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    const blocked = addresses.some(({ address }) => !isPublicAddress(address));
    if (blocked || addresses.length === 0) {
      return callback(new Error("This address isn't public"), "", 0);
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

const agent = new Agent({ connect: { lookup: publicLookup } });

function checkUrl(url: URL) {
  const isWeb = url.protocol === "http:" || url.protocol === "https:";
  if (!isWeb || url.port || url.username || url.password) {
    throw new Error("This address can't be used");
  }
  // An IP address skips the lookup above, so check it here.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && !isPublicAddress(host)) {
    throw new Error("This address isn't public");
  }
}

// Reads the whole answer, but stops if it's too big for a feed.
async function readBody(response: Response): Promise<ArrayBuffer> {
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for await (const chunk of response.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BYTES) throw new Error("This feed is too big");
    chunks.push(chunk);
  }
  return new Blob(chunks).arrayBuffer();
}

export type SafeResponse = {
  url: string; // after redirects
  body: ArrayBuffer;
  contentType: string | null;
};

export async function safeFetch(
  address: string,
  signal: AbortSignal,
): Promise<SafeResponse> {
  let url = new URL(address);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    checkUrl(url);
    const response = await fetch(url, {
      signal,
      dispatcher: agent,
      redirect: "manual", // so every step is checked
      headers: { "user-agent": "node" }, // what feeds have always got from us
    });

    const next = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && next) {
      await response.body?.cancel();
      url = new URL(next, url);
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Failed to fetch ${address}: ${response.status}`);
    }
    return {
      url: url.href,
      body: await readBody(response),
      contentType: response.headers.get("content-type"),
    };
  }
  throw new Error("Too many redirects");
}
