import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getAllPosts } from "@/lib/blog";
import {
  blogSchema,
  buildMetadata,
  breadcrumbSchema,
  collectionPageSchema,
  getLocalizedUrl,
  itemListSchema,
} from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import BlogListClient from "@/components/blog/BlogListClient";

type Props = {
  params: { locale: string };
};

export async function generateMetadata({
  params: { locale },
}: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.blog" });
  return buildMetadata({
    locale,
    path: "/blog",
    title: t("title"),
    description: t("description"),
    ogTitle: t("ogTitle"),
  });
}

export default async function BlogPage({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: "blog" });
  const posts = getAllPosts(locale);
  const pageUrl = getLocalizedUrl(locale, "/blog");

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(locale) },
          { name: "Blog", url: pageUrl },
        ])}
      />
      <JsonLd data={blogSchema(locale)} />
      <JsonLd
        data={collectionPageSchema({
          name: t("title"),
          description: t("subtitle"),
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
        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-orange/[0.08] text-orange mb-4">
            Blog
          </div>
          <h1 className="text-[32px] md:text-[44px] font-display font-extrabold text-navy mb-4 tracking-[-1px]">
            {t("title")}
          </h1>
          <p className="text-[17px] text-gray-500 max-w-[560px] leading-[1.7]">
            {t("subtitle")}
          </p>
        </div>

        {/* Client-side filtered list */}
        <BlogListClient posts={posts} />
      </section>
    </>
  );
}
