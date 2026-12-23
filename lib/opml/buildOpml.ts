export type OpmlFeed = { title: string; feedUrl: string; siteUrl: string };
export type OpmlTopic = { name: string; feeds: OpmlFeed[] };

const CODES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

// Control characters aren't allowed in XML at all.
const escape = (text: string) =>
  text.replace(/[\u0000-\u001f]/g, " ").replace(/[&<>"]/g, (c) => CODES[c]);

const feedLine = ({ title, feedUrl, siteUrl }: OpmlFeed) =>
  `      <outline type="rss" text="${escape(title)}" title="${escape(title)}" xmlUrl="${escape(feedUrl)}" htmlUrl="${escape(siteUrl)}" />`;

// Writes the user's sources as OPML, the file other feed readers can import.
export function buildOpml(topics: OpmlTopic[], createdAt: Date): string {
  const body = topics.flatMap(({ name, feeds }) => [
    `    <outline text="${escape(name)}" title="${escape(name)}">`,
    ...feeds.map(feedLine),
    "    </outline>",
  ]);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<opml version="2.0">',
    "  <head>",
    "    <title>Frontpage sources</title>",
    `    <dateCreated>${createdAt.toUTCString()}</dateCreated>`,
    "  </head>",
    "  <body>",
    ...body,
    "  </body>",
    "</opml>",
    "",
  ].join("\n");
}
