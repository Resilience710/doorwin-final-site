import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  getAllPostParams,
  getPostAlternates,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/blog";
import { getCategorySlug } from "@/lib/blog-categories";
import { renderMDX } from "@/lib/mdx";
import {
  buildMetadata,
  articleSchema,
  breadcrumbSchema,
  getLocalizedUrl,
  SITE_URL,
} from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ShareButtons from "@/components/blog/ShareButtons";
import BlogCard from "@/components/blog/BlogCard";
import NewsletterForm from "@/components/growth/NewsletterForm";
import { Link } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { isRenderableBlogImage } from "@/lib/blog-images";

type Props = {
  params: { locale: string; slug: string };
};

export function generateStaticParams() {
  return getAllPostParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPostBySlug(params.slug, params.locale);
  if (!post) return {};
  const alternates = Object.fromEntries(
    getPostAlternates(post).map((alternate) => [
      alternate.locale,
      getLocalizedUrl(alternate.locale, `/blog/${alternate.slug}`),
    ])
  );

  return {
    ...buildMetadata({
      locale: params.locale,
      path: `/blog/${params.slug}`,
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.description,
      ogTitle: post.seoTitle || post.title,
      ogImage: post.ogImage.startsWith("http")
        ? post.ogImage
        : `${SITE_URL}${post.ogImage}`,
      noIndex: post.noIndex,
    }),
    alternates: {
      canonical:
        post.canonicalUrl || getLocalizedUrl(params.locale, `/blog/${params.slug}`),
      languages: alternates,
    },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.description,
      url:
        post.canonicalUrl || getLocalizedUrl(params.locale, `/blog/${params.slug}`),
      siteName: "Doorwin",
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      images: [
        {
          url: post.ogImage.startsWith("http")
            ? post.ogImage
            : `${SITE_URL}${post.ogImage}`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = getPostBySlug(params.slug, params.locale);
  if (!post) notFound();

  const t = await getTranslations({ locale: params.locale, namespace: "blog" });
  const relatedPosts = getRelatedPosts(params.slug, params.locale, 3);
  const postUrl = getLocalizedUrl(params.locale, `/blog/${params.slug}`);
  const categoryLabel = t(`categories.${post.category}`);
  const categorySlug = getCategorySlug(
    post.category,
    params.locale as "en" | "tr"
  );

  const mdxContent = await renderMDX(post.content, {
    title: post.title,
    middleImage: post.middleImage,
    endImage: post.endImage,
  });

  return (
    <>
      {/* Structured data */}
      <JsonLd
        data={articleSchema({
          title: post.title,
          description: post.description,
          date: post.date,
          updatedAt: post.updatedAt,
          slug: params.slug,
          locale: params.locale,
          image: post.ogImage.startsWith("http")
            ? post.ogImage
            : `${SITE_URL}${post.ogImage}`,
        })}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(params.locale) },
          {
            name: categoryLabel,
            url: getLocalizedUrl(
              params.locale,
              `/blog/category/${categorySlug}`
            ),
          },
          { name: post.title, url: postUrl },
        ])}
      />

      <article className="pt-[100px] pb-20">
        {/* ── Cover Image ── */}
        <div className="max-w-4xl mx-auto px-6 mb-8">
          <div className="h-[240px] md:h-[360px] rounded-[20px] overflow-hidden bg-gradient-to-br from-orange to-blue flex items-center justify-center relative">
            {isRenderableBlogImage(post.coverImage) ? (
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 896px"
                quality={90}
                priority
              />
            ) : (
              <Image
                src="/logo.webp"
                alt="Doorwin"
                width={80}
                height={80}
                className="opacity-30"
              />
            )}
          </div>
        </div>

        {/* ── Hero header ── */}
        <div className="bg-gradient-to-br from-cream via-white to-[#F0F7FF] dark:from-[#0F1829] dark:via-[#0B1120] dark:to-[#0D1525] pt-10 pb-12 mb-10">
          <div className="max-w-3xl mx-auto px-6">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6 flex-wrap">
              <Link
                href="/"
                className="hover:text-orange transition-colors no-underline text-gray-400"
              >
                Doorwin
              </Link>
              <span>/</span>
              <Link
                href={{
                  pathname: "/blog/category/[category]",
                  params: { category: categorySlug },
                }}
                className="hover:text-orange transition-colors no-underline text-gray-400"
              >
                {categoryLabel}
              </Link>
              <span>/</span>
              <span className="text-gray-600">{post.title}</span>
            </nav>

            {/* Category badge */}
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange/[0.08] text-orange text-[12px] font-bold uppercase tracking-[0.5px] mb-4">
              {categoryLabel}
            </span>

            {/* Title */}
            <h1 className="text-[28px] md:text-[40px] font-display font-extrabold text-navy leading-[1.2] tracking-[-1px] mb-5">
              {post.title}
            </h1>

            {/* Description */}
            <p className="text-lg text-gray-500 leading-[1.7] mb-6">
              {post.description}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-6 text-sm">
              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange to-orange-light flex items-center justify-center text-white font-bold text-sm">
                  {post.author.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-navy">{post.author}</div>
                  <div className="text-gray-400 text-xs">{post.authorRole}</div>
                </div>
              </div>

              <div className="hidden sm:block w-px h-8 bg-gray-200" />

              {/* Date */}
              <div className="text-gray-500">
                <span className="text-gray-400">{t("published")}: </span>
                {post.date}
              </div>

              <div className="hidden sm:block w-px h-8 bg-gray-200" />

              {/* Reading time */}
              <div className="text-gray-500">
                {post.readingTime} {t("min_read")}
              </div>
            </div>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="max-w-3xl mx-auto px-6">
          <div className="prose-doorwin">{mdxContent}</div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="text-sm font-semibold text-gray-500 mb-3">
                {t("tags")}
              </div>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 rounded-full bg-gray-100 text-[13px] font-medium text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Share */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <ShareButtons url={postUrl} title={post.title} />
          </div>

          {/* Newsletter */}
          <div className="mt-10 p-6 rounded-[16px] bg-cream border border-orange/10">
            <NewsletterForm source="blog_post" variant="inline" />
          </div>
        </div>

        {/* ── Related Posts ── */}
        {relatedPosts.length > 0 && (
          <div className="max-w-[1200px] mx-auto px-6 mt-20">
            <h2 className="text-2xl font-display font-bold text-navy mb-8">
              {t("related_posts")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rp) => (
                <BlogCard key={rp.slug} post={rp} />
              ))}
            </div>
          </div>
        )}

        {/* ── Back to blog ── */}
        <div className="max-w-3xl mx-auto px-6 mt-12">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-orange font-semibold text-sm hover:underline no-underline"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            {t("back_to_blog")}
          </Link>
        </div>
      </article>
    </>
  );
}
