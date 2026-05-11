import type { Metadata } from "next";
import { publicEnv } from "@/lib/env";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_URL = publicEnv.siteUrl;

function localizePath(locale: string, path: string) {
  const staticPathMap: Record<string, Record<string, string>> = {
    "/hakkimizda": { en: "/about", tr: "/hakkimizda" },
    "/iletisim": { en: "/contact", tr: "/iletisim" },
    "/gizlilik": { en: "/privacy", tr: "/gizlilik" },
  };

  if (staticPathMap[path]?.[locale]) {
    return staticPathMap[path][locale];
  }

  if (path.startsWith("/blog/category/")) {
    return locale === "tr"
      ? path.replace("/blog/category/", "/blog/kategori/")
      : path;
  }

  return path;
}

/**
 * Build a full URL respecting localePrefix: "as-needed".
 * Default locale (en) → no prefix:  https://doorwin.app/blog
 * Other locales (tr)  → prefixed:   https://doorwin.app/tr/blog
 */
export function getLocalizedUrl(locale: string, path: string = "") {
  const rawPath = path === "" ? "" : path.startsWith("/") ? path : `/${path}`;
  const cleanPath = localizePath(locale, rawPath);
  if (locale === routing.defaultLocale) {
    return `${SITE_URL}${cleanPath}`;
  }
  return `${SITE_URL}/${locale}${cleanPath}`;
}

/** Alias kept for clarity in metadata contexts */
export const getCanonicalUrl = getLocalizedUrl;

/**
 * Build hreflang alternates map for all configured locales + x-default.
 */
export function getAlternateLanguages(path: string = "") {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = getLocalizedUrl(locale, path);
  }
  languages["x-default"] = getLocalizedUrl(routing.defaultLocale, path);
  return languages;
}

/**
 * Map locale code to OpenGraph locale format.
 */
export function getOgLocale(locale: string): string {
  const map: Record<string, string> = {
    tr: "tr_TR",
    en: "en_US",
  };
  return map[locale] || `${locale}_${locale.toUpperCase()}`;
}

/**
 * Map locale code to BCP 47 language tag.
 */
export function getBcp47(locale: string): string {
  const map: Record<string, string> = {
    tr: "tr-TR",
    en: "en-US",
  };
  return map[locale] || locale;
}

/**
 * Build full Next.js Metadata object for a page.
 */
export function buildMetadata({
  locale,
  path = "",
  title,
  description,
  ogTitle,
  keywords,
  ogImage,
  noIndex = false,
}: {
  locale: string;
  path?: string;
  title: string;
  description: string;
  ogTitle?: string;
  keywords?: string;
  ogImage?: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = getCanonicalUrl(locale, path);
  const alternates = getAlternateLanguages(path);
  const image = ogImage || `${SITE_URL}/og-default.png`;

  return {
    title,
    description,
    keywords: keywords || undefined,
    alternates: {
      canonical,
      languages: alternates,
    },
    openGraph: {
      title: ogTitle || title,
      description,
      url: canonical,
      siteName: "Doorwin",
      locale: getOgLocale(locale),
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: ogTitle || title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle || title,
      description,
      images: [image],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

// ── Schema.org builders ──

export function softwareApplicationSchema(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Doorwin",
    applicationCategory: "BusinessApplication",
    operatingSystem: "iOS, Android",
    url: getLocalizedUrl(locale),
    description:
      locale === "tr"
        ? "Pencere ve kapı profesyonelleri için hepsi bir arada tasarım, ölçüm ve teklif platformu."
        : "All-in-one design, measurement, and quoting platform for window and door professionals.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    author: {
      "@type": "Organization",
      name: "Doorwin",
      url: SITE_URL,
    },
  };
}

export function articleSchema({
  title,
  description,
  date,
  updatedAt,
  slug,
  locale,
  image,
}: {
  title: string;
  description: string;
  date: string;
  updatedAt?: string;
  slug: string;
  locale: string;
  image?: string;
}) {
  const url = getLocalizedUrl(locale, `/blog/${slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: image || `${SITE_URL}/og-default.png`,
    datePublished: date,
    dateModified: updatedAt || date,
    url,
    author: {
      "@type": "Organization",
      name: "Doorwin",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "Doorwin",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    inLanguage: getBcp47(locale),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Doorwin",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: [
      "https://www.instagram.com/p/DWM7wesDSk9/",
      "https://www.facebook.com/people/DoorWin-Upvc-Aluminium/61581020262019/",
      "https://www.youtube.com/@DoorWinTr",
    ],
  };
}

export function websiteSchema(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Doorwin",
    url: getLocalizedUrl(locale),
    inLanguage: getBcp47(locale),
    publisher: {
      "@type": "Organization",
      name: "Doorwin",
      url: SITE_URL,
    },
  };
}

export function blogSchema(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Doorwin Blog",
    url: getLocalizedUrl(locale, "/blog"),
    inLanguage: getBcp47(locale),
    publisher: {
      "@type": "Organization",
      name: "Doorwin",
      url: SITE_URL,
    },
  };
}

export function collectionPageSchema({
  name,
  description,
  url,
  locale,
}: {
  name: string;
  description: string;
  url: string;
  locale: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    inLanguage: getBcp47(locale),
  };
}

export function itemListSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
