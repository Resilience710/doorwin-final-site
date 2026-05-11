import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getCategoryBySlug, getCategorySlug } from "@/lib/blog-categories";
import { getAllCategoryParams, getPostsByCategory } from "@/lib/blog";
import {
  buildMetadata,
  breadcrumbSchema,
  collectionPageSchema,
  getLocalizedUrl,
  itemListSchema,
} from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import BlogListClient from "@/components/blog/BlogListClient";

type Props = {
  params: { locale: string; category: string };
};

export function generateStaticParams() {
  return getAllCategoryParams();
}

export async function generateMetadata({
  params: { locale, category },
}: Props): Promise<Metadata> {
  const resolvedCategory = getCategoryBySlug(category, locale as Locale);
  if (!resolvedCategory) return {};

  const t = await getTranslations({ locale, namespace: "blog" });
  const label = t(`categories.${resolvedCategory}`);
  const title =
    locale === "tr" ? `${label} Yazıları` : `${label} Articles`;
  const description =
    locale === "tr"
      ? `${label} kategorisindeki Doorwin blog içeriklerini keşfedin.`
      : `Explore Doorwin blog content in the ${label.toLowerCase()} category.`;
  const alternates = Object.fromEntries(
    (["en", "tr"] as const).map((alternateLocale) => [
      alternateLocale,
      getLocalizedUrl(
        alternateLocale,
        `/blog/category/${getCategorySlug(
          resolvedCategory,
          alternateLocale
        )}`
      ),
    ])
  );

  const metadata = buildMetadata({
    locale,
    path: `/blog/category/${category}`,
    title,
    description,
    ogTitle: title,
  });

  return {
    ...metadata,
    alternates: {
      canonical: getLocalizedUrl(locale, `/blog/category/${category}`),
      languages: alternates,
    },
  };
}

export default async function BlogCategoryPage({
  params: { locale, category },
}: Props) {
  const resolvedCategory = getCategoryBySlug(category, locale as Locale);
  if (!resolvedCategory) notFound();

  const t = await getTranslations({ locale, namespace: "blog" });
  const posts = getPostsByCategory(resolvedCategory, locale);
  const label = t(`categories.${resolvedCategory}`);
  const pageUrl = getLocalizedUrl(locale, `/blog/category/${category}`);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(locale) },
          { name: "Blog", url: getLocalizedUrl(locale, "/blog") },
          { name: label, url: pageUrl },
        ])}
      />
      <JsonLd
        data={collectionPageSchema({
          name: label,
          description:
            locale === "tr"
              ? `${label} kategorisindeki blog yazıları`
              : `Blog articles in the ${label} category`,
          url: pageUrl,
          locale,
        })}
      />
      <JsonLd
        data={itemListSchema(
          posts.map((post) => ({
            name: post.title,
            url: getLocalizedUrl(locale, `/blog/${post.slug}`),
          }))
        )}
      />

      <section className="max-w-[1200px] mx-auto px-6 pt-[120px] pb-20">
        <div className="mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-orange/[0.08] text-orange mb-4">
            Blog
          </div>
          <h1 className="text-[32px] md:text-[44px] font-display font-extrabold text-navy mb-4 tracking-[-1px]">
            {label}
          </h1>
          <p className="text-[17px] text-gray-500 max-w-[560px] leading-[1.7]">
            {locale === "tr"
              ? `${label} kategorisindeki en güncel Doorwin içerikleri.`
              : `The latest Doorwin content in the ${label.toLowerCase()} category.`}
          </p>
        </div>

        <BlogListClient posts={posts} activeCategory={resolvedCategory} />
      </section>
    </>
  );
}
