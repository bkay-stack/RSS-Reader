import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { buildDigestEmail, type DigestArticle } from "./buildDigestEmail";
import { canGetDigest, getAddresses } from "./digestAccess";
import { sendDigests } from "./sendDigests";

const article = (title: string, more: Partial<DigestArticle> = {}): DigestArticle => ({
  topic: "Design",
  source: "Blog",
  site_url: "https://blog.com",
  title,
  url: "https://blog.com/1",
  published_at: "2026-12-23T08:00:00Z",
  ...more,
});
const links = { digestUrl: "https://app/digest", unsubscribeUrl: "https://app/stop" };

const recipient = (email: string) => ({
  user_id: email,
  email,
  unsubscribe_token: "token",
  local_date: "2026-12-23",
});

const saved = vi.fn();
function fakeAdmin(emails: string[], articles = [article("One")]) {
  return {
    rpc: async (name: string) => ({
      data: name === "digest_recipients" ? emails.map(recipient) : articles,
      error: null,
    }),
    from: () => ({
      update: () => ({
        eq: async (_: string, id: string) => {
          saved(id);
          return { error: null };
        },
      }),
    }),
  } as unknown as SupabaseClient;
}

const fetchMock = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async () => Response.json({ id: "1" }));
  vi.stubEnv("DIGEST_FROM", "");
  vi.stubEnv("DIGEST_TEST_EMAIL", "Me@test.com");
  vi.stubEnv("DIGEST_TEST_TO", "");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const sentTo = () =>
  fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)).to);

test("only the test account gets it until there's a sender address", async () => {
  expect(canGetDigest("me@test.com")).toBe(true);
  expect(canGetDigest("other@test.com")).toBe(false);
  expect(canGetDigest(undefined)).toBe(false);

  const sent = await sendDigests(fakeAdmin(["other@test.com", "me@test.com"]), { apiKey: "k" });
  expect(sent).toBe(1);
  expect(sentTo()).toEqual(["me@test.com"]);
  expect(saved).toHaveBeenCalledWith("me@test.com");
});

test("everyone gets it from our own address once it's set", async () => {
  vi.stubEnv("DIGEST_FROM", "Frontpage <news@app.com>");
  await sendDigests(fakeAdmin(["a@test.com", "b@test.com"]), { apiKey: "k" });
  expect(sentTo()).toEqual(["a@test.com", "b@test.com"]);
  expect(getAddresses("a@test.com").from).toBe("Frontpage <news@app.com>");
});

test("a test goes only to the test account, and isn't noted as today's", async () => {
  vi.stubEnv("DIGEST_FROM", "Frontpage <news@app.com>");
  await sendDigests(fakeAdmin(["a@test.com", "me@test.com"]), { apiKey: "k", isTest: true });
  expect(sentTo()).toEqual(["me@test.com"]);
  expect(saved).not.toHaveBeenCalled();
});

test("sends nothing without articles, and stops at the email limit", async () => {
  vi.stubEnv("DIGEST_FROM", "x@app.com");
  expect(await sendDigests(fakeAdmin(["a@test.com"], []), { apiKey: "k" })).toBe(0);
  expect(fetchMock).not.toHaveBeenCalled();

  fetchMock.mockImplementation(async () => Response.json({}, { status: 429 }));
  expect(await sendDigests(fakeAdmin(["a@test.com", "b@test.com"]), { apiKey: "k" })).toBe(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(saved).not.toHaveBeenCalled();
});

test("escapes titles and drops unsafe links", () => {
  const email = buildDigestEmail(
    [article("<script>x</script>", { url: "javascript:alert(1)" })],
    links,
  );
  expect(email.html).not.toContain("<script>");
  expect(email.html).not.toContain("javascript:");
  expect(email.subject).toBe("Your daily digest: 1 new article");
});

test("shows up to 4 articles per topic and an unsubscribe link", () => {
  const many = Array.from({ length: 6 }, (_, i) => article(`T${i}`));
  const email = buildDigestEmail([...many, article("AI", { topic: "AI & ML" })], links);
  expect(email.subject).toBe("Your daily digest: 5 new articles");
  expect(email.html).toContain("AI &amp; ML");
  expect(email.html).toContain(links.unsubscribeUrl);
  expect(email.text).toContain(links.unsubscribeUrl);
});
