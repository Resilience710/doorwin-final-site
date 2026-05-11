import type { Locale } from "@/i18n/routing";
import type { Category } from "./blog-types";

type CategoryDefinition = {
  category: Category;
  slugs: Record<Locale, string>;
};

export const BLOG_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    category: "Rehber",
    slugs: {
      en: "guide",
      tr: "rehber",
    },
  },
  {
    category: "Sektör",
    slugs: {
      en: "industry",
      tr: "sektor",
    },
  },
  {
    category: "İpucu",
    slugs: {
      en: "tips",
      tr: "ipuclari",
    },
  },
  {
    category: "Haber",
    slugs: {
      en: "news",
      tr: "haber",
    },
  },
];

export function getCategorySlug(category: Category, locale: Locale): string {
  return (
    BLOG_CATEGORY_DEFINITIONS.find((entry) => entry.category === category)?.slugs[
      locale
    ] || category.toLowerCase()
  );
}

export function getCategoryBySlug(
  slug: string,
  locale: Locale
): Category | null {
  return (
    BLOG_CATEGORY_DEFINITIONS.find((entry) => entry.slugs[locale] === slug)
      ?.category || null
  );
}
