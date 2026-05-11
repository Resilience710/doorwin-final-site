/**
 * GEO (country-based) landing page configuration.
 *
 * Each entry defines a country-specific landing page with
 * local keywords, units, currency, and market context.
 *
 * To add a new country:
 *  1. Add a config entry below
 *  2. Translation keys are auto-derived: "geo.<countryId>.*"
 *  3. The dynamic route app/[locale]/countries/[country]/page.tsx handles rendering
 *  4. The sitemap picks it up automatically via GEO_PAGES export
 */

export type GeoPageConfig = {
  /** Unique ID — used as translation key: geo.<id> and URL slug */
  id: string;
  /** URL slug under /countries/ */
  slug: string;
  /** Country name in English (for fallback) */
  name: string;
  /** Flag emoji */
  flag: string;
  /** ISO country code */
  countryCode: string;
  /** Primary measurement unit */
  unit: "mm" | "inch" | "cm";
  /** Currency code */
  currency: string;
  /** Currency symbol */
  currencySymbol: string;
  /** Number of local feature items */
  featureCount: number;
  /** Sitemap priority */
  priority: number;
};

export const GEO_PAGES: GeoPageConfig[] = [
  {
    id: "usa",
    slug: "usa",
    name: "United States",
    flag: "🇺🇸",
    countryCode: "US",
    unit: "inch",
    currency: "USD",
    currencySymbol: "$",
    featureCount: 4,
    priority: 0.85,
  },
  {
    id: "uk",
    slug: "uk",
    name: "United Kingdom",
    flag: "🇬🇧",
    countryCode: "GB",
    unit: "mm",
    currency: "GBP",
    currencySymbol: "£",
    featureCount: 4,
    priority: 0.85,
  },
  {
    id: "india",
    slug: "india",
    name: "India",
    flag: "🇮🇳",
    countryCode: "IN",
    unit: "mm",
    currency: "INR",
    currencySymbol: "₹",
    featureCount: 4,
    priority: 0.85,
  },
  {
    id: "germany",
    slug: "germany",
    name: "Germany",
    flag: "🇩🇪",
    countryCode: "DE",
    unit: "mm",
    currency: "EUR",
    currencySymbol: "€",
    featureCount: 4,
    priority: 0.85,
  },
  {
    id: "uae",
    slug: "uae",
    name: "United Arab Emirates",
    flag: "🇦🇪",
    countryCode: "AE",
    unit: "mm",
    currency: "AED",
    currencySymbol: "د.إ",
    featureCount: 4,
    priority: 0.8,
  },
  {
    id: "saudi-arabia",
    slug: "saudi-arabia",
    name: "Saudi Arabia",
    flag: "🇸🇦",
    countryCode: "SA",
    unit: "mm",
    currency: "SAR",
    currencySymbol: "﷼",
    featureCount: 4,
    priority: 0.8,
  },
];

export function getGeoPageBySlug(slug: string): GeoPageConfig | undefined {
  return GEO_PAGES.find((p) => p.slug === slug);
}
