/**
 * GEO × Tool combo landing pages.
 *
 * Two-segment URLs that combine a country code with a specific tool focus,
 * e.g. /usa/window-calculator, /germany/window-software.
 *
 * Each combo gets a fully unique landing page with country-specific market
 * context, currency, regulatory references, and brand mentions. These are
 * SEO targets for long-tail "[country] + [tool type]" search intent.
 *
 * Translation keys: geoTools.<countryId_toolSlug>.*
 */

export type ToolKind =
  | "calculator"
  | "software"
  | "estimator"
  | "design"
  | "tool";

export type GeoToolPageConfig = {
  /** Two-part ID used as translation key: geoTools.<id> — must match "<country>_<tool>" underscore-joined */
  id: string;
  /** Country slug (first URL segment) */
  country: string;
  /** Country name for breadcrumbs & headings */
  countryName: string;
  /** Flag emoji */
  flag: string;
  /** Tool slug (second URL segment) */
  tool: string;
  /** Tool kind — drives hero icon and whether a calculator widget renders */
  kind: ToolKind;
  /** Currency code displayed in features */
  currency: string;
  /** Currency symbol for marketing copy */
  currencySymbol: string;
  /** Measurement unit used in copy */
  unit: "mm" | "inch" | "cm";
  /** Sitemap priority */
  priority: number;
};

export const GEO_TOOL_PAGES: GeoToolPageConfig[] = [
  {
    id: "usa_window-calculator",
    country: "usa",
    countryName: "United States",
    flag: "🇺🇸",
    tool: "window-calculator",
    kind: "calculator",
    currency: "USD",
    currencySymbol: "$",
    unit: "inch",
    priority: 0.85,
  },
  {
    id: "india_window-calculator",
    country: "india",
    countryName: "India",
    flag: "🇮🇳",
    tool: "window-calculator",
    kind: "calculator",
    currency: "INR",
    currencySymbol: "₹",
    unit: "mm",
    priority: 0.85,
  },
  {
    id: "germany_window-software",
    country: "germany",
    countryName: "Germany",
    flag: "🇩🇪",
    tool: "window-software",
    kind: "software",
    currency: "EUR",
    currencySymbol: "€",
    unit: "mm",
    priority: 0.85,
  },
  {
    id: "uk_window-estimator",
    country: "uk",
    countryName: "United Kingdom",
    flag: "🇬🇧",
    tool: "window-estimator",
    kind: "estimator",
    currency: "GBP",
    currencySymbol: "£",
    unit: "mm",
    priority: 0.85,
  },
  {
    id: "france_window-design",
    country: "france",
    countryName: "France",
    flag: "🇫🇷",
    tool: "window-design",
    kind: "design",
    currency: "EUR",
    currencySymbol: "€",
    unit: "mm",
    priority: 0.8,
  },
  {
    id: "italy_window-calculator",
    country: "italy",
    countryName: "Italy",
    flag: "🇮🇹",
    tool: "window-calculator",
    kind: "calculator",
    currency: "EUR",
    currencySymbol: "€",
    unit: "mm",
    priority: 0.8,
  },
  {
    id: "spain_window-software",
    country: "spain",
    countryName: "Spain",
    flag: "🇪🇸",
    tool: "window-software",
    kind: "software",
    currency: "EUR",
    currencySymbol: "€",
    unit: "mm",
    priority: 0.8,
  },
  {
    id: "netherlands_window-tool",
    country: "netherlands",
    countryName: "Netherlands",
    flag: "🇳🇱",
    tool: "window-tool",
    kind: "tool",
    currency: "EUR",
    currencySymbol: "€",
    unit: "mm",
    priority: 0.8,
  },
  {
    id: "canada_window-calculator",
    country: "canada",
    countryName: "Canada",
    flag: "🇨🇦",
    tool: "window-calculator",
    kind: "calculator",
    currency: "CAD",
    currencySymbol: "$",
    unit: "inch",
    priority: 0.8,
  },
  {
    id: "australia_window-design",
    country: "australia",
    countryName: "Australia",
    flag: "🇦🇺",
    tool: "window-design",
    kind: "design",
    currency: "AUD",
    currencySymbol: "$",
    unit: "mm",
    priority: 0.8,
  },
];

export function getGeoToolPage(
  country: string,
  tool: string
): GeoToolPageConfig | undefined {
  return GEO_TOOL_PAGES.find((p) => p.country === country && p.tool === tool);
}

/** All unique country slugs used in geo-tool pages (for static param generation) */
export function allGeoToolPaths(): { country: string; tool: string }[] {
  return GEO_TOOL_PAGES.map((p) => ({ country: p.country, tool: p.tool }));
}
