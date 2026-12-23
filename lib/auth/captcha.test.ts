// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { CaptchaError, getCaptchaToken } from "./captcha";

type Options = Parameters<NonNullable<Window["turnstile"]>["render"]>[1];

afterEach(() => {
  vi.unstubAllEnvs();
  document.head.innerHTML = "";
});

// Cloudflare's script, answering the way each test says. It only loads once.
let respond: (options: Options) => void;
const turnstile = {
  render: (_: HTMLElement, options: Options) => {
    queueMicrotask(() => respond(options));
    return "widget";
  },
  remove: vi.fn(),
};

function answer(next: typeof respond) {
  respond = next;
  window.turnstile = turnstile;
  document.head.querySelector("script")?.onload?.(new Event("load"));
}

test("does nothing without a key", async () => {
  expect(await getCaptchaToken()).toBeUndefined();
  expect(document.querySelector("script")).toBeNull();
});

test("returns the token and cleans up", async () => {
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "key");
  const token = getCaptchaToken();
  answer((options) => options.callback("abc"));
  expect(await token).toBe("abc");
  expect(turnstile.remove).toHaveBeenCalledWith("widget");
  expect(document.body).toBeEmptyDOMElement();
});

test("explains a failed check", async () => {
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "key");
  const token = getCaptchaToken();
  answer((options) => options["error-callback"]());
  await expect(token).rejects.toThrow(CaptchaError);
});
