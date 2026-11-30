import publications from '../data/publications.json';

function xmlEscape(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtml(value = '') {
  return String(value)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export async function GET({ site }) {
  // Astro's `site` value is configured when the public deployment address is chosen.
  // During local development this fallback intentionally points to localhost only.
  const siteUrl = site ?? new URL('http://localhost:4321/');
  const baseUrl = siteUrl.href.replace(/\/+$/, '');
  const feedUrl = `${baseUrl}/rss.xml`;
  const sorted = [...publications].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const items = sorted.map((publication) => {
    const itemUrl = new URL(`/writings/${publication.slug}/`, siteUrl).href;
    const publishedAt = publication.publishedAt || publication.date;
    const date = publishedAt
      ? new Date(publishedAt).toUTCString()
      : new Date(0).toUTCString();
    const description = publication.excerpt || stripHtml(publication.contentHtml || '');
    const categories = [...(publication.wordpressCategories ?? []), ...(publication.tags ?? [])]
      .map((tag) => `<category>${xmlEscape(tag)}</category>`)
      .join('\n      ');

    return `    <item>
      <title>${xmlEscape(publication.title)}</title>
      <link>${xmlEscape(itemUrl)}</link>
      <guid isPermaLink="true">${xmlEscape(itemUrl)}</guid>
      <pubDate>${date}</pubDate>
      <description>${xmlEscape(description)}</description>
      ${categories}
    </item>`;
  }).join('\n');

  const lastBuildDate = new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>drpilit — Not all stories are told aloud.</title>
    <link>${xmlEscape(baseUrl)}</link>
    <description>A personal archive of poems, essays, short fiction, and reflections by John Leo Pilit.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${xmlEscape(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
