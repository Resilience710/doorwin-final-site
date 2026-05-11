import type { MetadataRoute } from "next";
import fs from "fs";
import path from "path";
import { routing } from "@/i18n/routing";
import { getLocalizedUrl } from "@/lib/seo";
import { getAllCategoryParams, getAllPosts, getPostAlternates } from "@/lib/blog";
import { getCategoryBySlug, getCategorySlug } from "@/lib/blog-categories";
import {
  getGeoPages,
  getGeoToolPages,
  getKeywordPages,
} from "@/lib/seo-page-registry";

function safeMtime(...segments: string[]) {
  const filePath = path.join(process.cwd(), ...segments);
  return fs.existsSync(filePath) ? fs.statSync(filePath).mtime : new Date();
}

function maxDate(...dates: Date[]) {
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const { locales } = routing;
  const entries: MetadataRoute.Sitemap = [];

  // ── Static pages ──
  const staticPages = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/blog", priority: 0.8, changeFrequency: "daily" as const },
    { path: "/hakkimizda", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/iletisim", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/gizlilik", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  for (const page of staticPages) {
    for (const locale of locales) {
      const localeMessageMtime = safeMtime("messages", `${locale}.json`);
      entries.push({
        url: getLocalizedUrl(locale, page.path),
        lastModified: localeMessageMtime,
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, getLocalizedUrl(l, page.path)])
          ),
        },
      });
    }
  }

  // ── Keyword landing pages ──
  for (const kp of getKeywordPages()) {
    for (const locale of locales) {
      const kpPath = `/${kp.slug}`;
      const lastModified = maxDate(
        safeMtime("lib", "keyword-pages.ts"),
        safeMtime("messages", `${locale}.json`)
      );
      entries.push({
        url: getLocalizedUrl(locale, kpPath),
        lastModified,
        changeFrequency: "monthly",
        priority: kp.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, getLocalizedUrl(l, kpPath)])
          ),
        },
      });
    }
  }

  // ── GEO country pages ──
  for (const geo of getGeoPages()) {
    for (const locale of locales) {
      const geoPath = `/countries/${geo.slug}`;
      const lastModified = maxDate(
        safeMtime("lib", "geo-pages.ts"),
        safeMtime("messages", `${locale}.json`)
      );
      entries.push({
        url: getLocalizedUrl(locale, geoPath),
        lastModified,
        changeFrequency: "monthly",
        priority: geo.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, getLocalizedUrl(l, geoPath)])
          ),
        },
      });
    }
  }

  // ── GEO × Tool combo pages ──
  for (const gt of getGeoToolPages()) {
    for (const locale of locales) {
      const gtPath = `/${gt.country}/${gt.tool}`;
      const lastModified = maxDate(
        safeMtime("lib", "geo-tool-pages.ts"),
        safeMtime("messages", `${locale}.json`)
      );
      entries.push({
        url: getLocalizedUrl(locale, gtPath),
        lastModified,
        changeFrequency: "monthly",
        priority: gt.priority,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, getLocalizedUrl(l, gtPath)])
          ),
        },
      });
    }
  }

  // ── Blog category pages ──
  for (const categoryParam of getAllCategoryParams()) {
    const resolvedCategory = getCategoryBySlug(
      categoryParam.category,
      categoryParam.locale as "en" | "tr"
    );
    if (!resolvedCategory) continue;

    const categoryPosts = getAllPosts(categoryParam.locale).filter(
      (post) => post.category === resolvedCategory
    );
    const lastModified =
      categoryPosts.length > 0
        ? new Date(
            Math.max(
              ...categoryPosts.map((post) => new Date(post.updatedAt).getTime())
            )
          )
        : safeMtime("messages", `${categoryParam.locale}.json`);

    entries.push({
      url: getLocalizedUrl(
        categoryParam.locale,
        `/blog/category/${categoryParam.category}`
      ),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
      alternates: {
        languages: Object.fromEntries(
          (["en", "tr"] as const).map((locale) => [
            locale,
            getLocalizedUrl(
              locale,
              `/blog/category/${getCategorySlug(resolvedCategory, locale)}`
            ),
          ])
        ),
      },
    });
  }

  // ── Blog posts ──
  const posts = getAllPosts();
  for (const post of posts) {
    const blogPath = `/blog/${post.slug}`;
    const alternates = Object.fromEntries(
      getPostAlternates(post).map((alternate) => [
        alternate.locale,
        getLocalizedUrl(alternate.locale, `/blog/${alternate.slug}`),
      ])
    );

    entries.push({
      url: getLocalizedUrl(post.locale, blogPath),
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly",
      priority: 0.7,
      alternates: {
        languages: alternates,
      },
    });
  }

  return entries;
}
