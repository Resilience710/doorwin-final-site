import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

/**
 * i18n routing configuration.
 *
 * To add a new language:
 *  1. Add the locale code to `locales` below
 *  2. Create messages/<locale>.json with all translation keys
 *  3. Done — routing, hreflang, sitemap, and RSS all derive from this config
 */
export const routing = defineRouting({
  locales: ["en", "tr"],
  defaultLocale: "en",
  localePrefix: "as-needed", // EN → /  ,  TR → /tr/
  // Never redirect based on Accept-Language header. Visitors who land on
  // /  get EN regardless of their browser language; they can opt in to
  // TR via the language switcher (or a direct /tr/... link).
  localeDetection: false,
  pathnames: {
    "/": "/",
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    "/blog/category/[category]": {
      tr: "/blog/kategori/[category]",
      en: "/blog/category/[category]",
    },
    "/[slug]": "/[slug]",
    "/[slug]/[tool]": "/[slug]/[tool]",
    "/countries/[country]": "/countries/[country]",
    "/hakkimizda": {
      tr: "/hakkimizda",
      en: "/about",
    },
    "/iletisim": {
      tr: "/iletisim",
      en: "/contact",
    },
    "/gizlilik": {
      tr: "/gizlilik",
      en: "/privacy",
    },
  },
});

/** Typed locale derived from config — use this instead of hardcoding "tr" | "en" */
export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
