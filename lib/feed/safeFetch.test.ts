import { expect, test } from "vitest";
import { isPublicAddress, safeFetch } from "./safeFetch";

test.each([
  "127.0.0.1",
  "10.1.2.3",
  "172.31.0.1",
  "192.168.1.1",
  "169.254.169.254",
  "100.64.0.1",
  "0.0.0.0",
  "224.0.0.1",
  "255.255.255.255",
  "::1",
  "::",
  "fe80::1",
  "fd00::1",
  "::ffff:127.0.0.1",
  "64:ff9b::7f00:1",
  "2002:7f00:1::",
  "not an address",
])("blocks %s", (address) => {
  expect(isPublicAddress(address)).toBe(false);
});

test.each(["93.184.215.14", "172.32.0.1", "2606:4700::6810:84e5"])(
  "allows %s",
  (address) => {
    expect(isPublicAddress(address)).toBe(true);
  },
);

test.each([
  "http://127.0.0.1/feed",
  "http://2130706433/feed", // 127.0.0.1 as one number
  "http://[::1]/feed",
  "http://localhost/feed", // found through the lookup
  "http://example.com:8080/feed",
  "http://user:pass@example.com/feed",
  "file:///etc/passwd",
])("refuses %s", async (address) => {
  await expect(safeFetch(address, AbortSignal.timeout(2000))).rejects.toThrow();
});
