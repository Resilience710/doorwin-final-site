import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { BlogPost, Category } from "./blog-types";
import { getCategorySlug } from "./blog-categories";
import type { Locale } from "@/i18n/routing";

export type { BlogPost, Category };
export { CATEGORIES, POSTS_PER_PAGE } from "./blog-types";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function calculateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function parseAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));

  return files.map((filename) => {
    const filePath = path.join(BLOG_DIR, filename);
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(fileContent);
    const stats = fs.statSync(filePath);
    const locale = data.locale || "en";

    return {
      slug: data.slug || filename.replace(/\.mdx$/, ""),
      title: data.title || "",
      description: data.description || "",
      date: data.date || "",
      category: data.category || "Rehber",
      locale,
      coverImage: data.coverImage || "/blog/default-cover.jpg",
      middleImage: data.middleImage || "",
      endImage: data.endImage || "",
      ogImage: data.ogImage || data.coverImage || "/og-default.png",
      tags: data.tags || [],
      author: data.author || "Doorwin Ekibi",
      authorRole: data.authorRole || "Doorwin Blog",
      seoTitle: data.seoTitle || data.title || "",
      seoDescription: data.seoDescription || data.description || "",
      canonicalUrl: data.canonicalUrl || "",
      noIndex: Boolean(data.noIndex),
      translationKey:
        data.translationKey || data.slug || filename.replace(/\.mdx$/, ""),
      readingTime: calculateReadingTime(content),
      updatedAt: stats.mtime.toISOString(),
      content,
    };
  });
}

export function getAllPosts(locale?: string): BlogPost[] {
  let posts = parseAllPosts();
  if (locale) {
    posts = posts.filter((p) => p.locale === locale);
  }
  return posts.sort((a, b) => (a.date > b.date ? -1 : 1));
}

export function getPostsByCategory(
  category: Category,
  locale?: string
): BlogPost[] {
  return getAllPosts(locale).filter((p) => p.category === category);
}

export function getPostBySlug(slug: string, locale?: string): BlogPost | null {
  const posts = parseAllPosts();
  return (
    posts.find((p) => p.slug === slug && (!locale || p.locale === locale)) || null
  );
}

export function getPostAlternates(post: BlogPost): BlogPost[] {
  return getAllPosts().filter((candidate) => candidate.translationKey === post.translationKey);
}

export function getRelatedPosts(
  currentSlug: string,
  locale: string,
  limit = 3
): BlogPost[] {
  const current = getPostBySlug(currentSlug, locale);
  if (!current) return [];
  const all = getAllPosts(locale).filter((p) => p.slug !== currentSlug);
  const sameCategory = all.filter((p) => p.category === current.category);
  const others = all.filter((p) => p.category !== current.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAllSlugs(): string[] {
  return parseAllPosts().map((p) => p.slug);
}

export function getAllPostParams() {
  return parseAllPosts().map((post) => ({
    locale: post.locale,
    slug: post.slug,
  }));
}

export function getAllCategoryParams() {
  const seen = new Set<string>();

  return parseAllPosts()
    .map((post) => {
      const key = `${post.locale}:${post.category}`;
      if (seen.has(key)) return null;
      seen.add(key);

      return {
        locale: post.locale,
        category: getCategorySlug(post.category, post.locale as Locale),
      };
    })
    .filter(Boolean) as Array<{ locale: string; category: string }>;
}
