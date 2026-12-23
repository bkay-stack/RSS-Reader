import { pickArticles } from "@/components/dashboard/digest/pickArticles";
import { sanitizeUrl } from "@/lib/sanitizeUrl";

const PER_TOPIC = 4;

// A row from the digest_articles database function.
export type DigestArticle = {
  topic: string;
  source: string;
  site_url: string | null;
  title: string;
  url: string | null;
  published_at: string;
};

export type DigestEmail = { subject: string; html: string; text: string };

type Links = { digestUrl: string; unsubscribeUrl: string };

const CODES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};
const escape = (text: string) => text.replace(/[&<>"]/g, (c) => CODES[c]);

type Topic = { name: string; items: { title: string; source: string; url: string }[] };

// Up to 4 articles per topic, shared out between its sources like the Digest page.
function pickTopics(articles: DigestArticle[]): Topic[] {
  const topics = Map.groupBy(articles, (article) => article.topic);

  return [...topics].map(([name, rows]) => {
    const items = rows.map(({ title, source, url, site_url, published_at }) => ({
      title,
      source,
      url: sanitizeUrl(url, site_url),
      publishedAt: published_at,
    }));
    const sources = Map.groupBy(items, (item) => item.source);
    return { name, items: pickArticles([...sources.values()], PER_TOPIC) };
  });
}

// Email apps only support simple HTML with the styles written on each tag.
export function buildDigestEmail(
  articles: DigestArticle[],
  { digestUrl, unsubscribeUrl }: Links,
): DigestEmail {
  const topics = pickTopics(articles);
  const count = topics.reduce((sum, topic) => sum + topic.items.length, 0);

  const topicsHtml = topics
    .map(({ name, items }) => {
      const list = items
        .map(({ title, source, url }) => {
          const name = escape(title);
          const link = url
            ? `<a href="${escape(url)}" style="color:#1d4ed8;font-weight:600;text-decoration:none">${name}</a>`
            : `<strong>${name}</strong>`;
          return `<p style="margin:0 0 14px;font-size:16px;line-height:1.4">${link}<br><span style="color:#57606a;font-size:13px">${escape(source)}</span></p>`;
        })
        .join("");
      return `<h2 style="margin:28px 0 12px;font-size:14px;color:#57606a">${escape(name)}</h2>${list}`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px;background:#ffffff;color:#1f2328;font-family:-apple-system,'Segoe UI',Arial,sans-serif">
<div style="max-width:560px;margin:0 auto">
<h1 style="margin:0;font-size:22px">Your daily digest</h1>
${topicsHtml}
<p style="margin:28px 0"><a href="${escape(digestUrl)}" style="color:#1d4ed8">Open your digest in Frontpage</a></p>
<p style="margin:0;padding-top:16px;border-top:1px solid #d0d7de;color:#57606a;font-size:12px">You get this email because you turned on the daily digest. <a href="${escape(unsubscribeUrl)}" style="color:#57606a">Unsubscribe</a></p>
</div></body></html>`;

  const text = [
    "Your daily digest",
    ...topics.flatMap(({ name, items }) => [
      `\n${name}`,
      ...items.map((item) => `- ${item.title} (${item.source})\n  ${item.url}`),
    ]),
    `\nOpen your digest: ${digestUrl}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join("\n");

  return {
    subject: `Your daily digest: ${count} new article${count === 1 ? "" : "s"}`,
    html,
    text,
  };
}
