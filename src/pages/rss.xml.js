import { getCollection } from 'astro:content';
import { site } from '../data/site';

export async function GET() {
  const posts = (await getCollection('posts')).sort(
    (a, b) => new Date(b.data.publishedAt).getTime() - new Date(a.data.publishedAt).getTime(),
  );

  const items = posts.map((post) => {
    const url = `${site.url}/posts/${post.id}/`;
    return `<item>
      <title><![CDATA[${post.data.title}]]></title>
      <description><![CDATA[${post.data.description}]]></description>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(post.data.publishedAt).toUTCString()}</pubDate>
    </item>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title><![CDATA[${site.title}]]></title>
      <description><![CDATA[${site.description}]]></description>
      <link>${site.url}</link>
      ${items}
    </channel>
  </rss>`;

  return new Response(xml.trim(), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
