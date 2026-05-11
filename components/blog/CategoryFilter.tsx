"use client";

import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { CATEGORIES, type Category } from "@/lib/blog-types";
import { getCategorySlug } from "@/lib/blog-categories";

type Props = {
  activeCategory: Category | null;
};

export default function CategoryFilter({ activeCategory }: Props) {
  const t = useTranslations("blog");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/blog"
        className={`px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer border ${
          pathname === "/blog"
            ? "bg-orange text-white border-orange"
            : "bg-white text-gray-600 border-gray-200 hover:border-orange hover:text-orange"
        }`}
      >
        {t("all_categories")}
      </Link>
      {CATEGORIES.map((cat) => (
        <Link
          key={cat}
          href={{
            pathname: "/blog/category/[category]",
            params: { category: getCategorySlug(cat, locale as "en" | "tr") },
          }}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer border ${
            activeCategory === cat
              ? "bg-orange text-white border-orange"
              : "bg-white text-gray-600 border-gray-200 hover:border-orange hover:text-orange"
          }`}
        >
          {t(`categories.${cat}`)}
        </Link>
      ))}
    </div>
  );
}
