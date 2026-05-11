import { getAllPosts } from "@/lib/blog";
import { SITE_URL, getLocalizedUrl } from "@/lib/seo";

export function buildBlogFeed(locale: string) {
  const posts = getAllPosts(locale);
  const language = locale === "tr" ? "tr-TR" : "en-US";
  const channelTitle = locale === "tr" ? "Doorwin Blog TR" : "Doorwin Blog";
  const channelDescription =
    locale === "tr"
      ? "Pencere ve kapı sektörüne dair rehberler, ipuçları ve analizler."
      : "Guides, tips, and industry analysis for the window and door sector.";

  const items = posts
    .map(
      (post) => `
    <item>
      <title><![CDATA[${post.title}]]></title>
      <description><![CDATA[${post.description}]]></description>
      <link>${getLocalizedUrl(post.locale, `/blog/${post.slug}`)}</link>
      <guid isPermaLink="true">${getLocalizedUrl(post.locale, `/blog/${post.slug}`)}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <category>${post.category}</category>
      <dc:creator><![CDATA[${post.author}]]></dc:creator>
      <content:language>${post.locale}</content:language>
    </item>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${channelTitle}</title>
    <description>${channelDescription}</description>
    <link>${getLocalizedUrl(locale)}</link>
    <atom:link href="${getLocalizedUrl(locale, "/feed.xml")}" rel="self" type="application/rss+xml"/>
    <language>${language}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    ${items}
  </channel>
</rss>`;
}
