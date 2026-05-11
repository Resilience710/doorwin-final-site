import fs from "fs";
import path from "path";
import {
  KEYWORD_PAGES,
  getKeywordPageBySlug as getBaseKeywordPageBySlug,
  type KeywordPageConfig,
} from "./keyword-pages";
import {
  GEO_PAGES,
  getGeoPageBySlug as getBaseGeoPageBySlug,
  type GeoPageConfig,
} from "./geo-pages";
import {
  GEO_TOOL_PAGES,
  getGeoToolPage as getBaseGeoToolPage,
  type GeoToolPageConfig,
} from "./geo-tool-pages";

export type { KeywordPageConfig } from "./keyword-pages";
export type { GeoPageConfig } from "./geo-pages";
export type { GeoToolPageConfig, ToolKind } from "./geo-tool-pages";

type OverrideRecord<T extends { id: string }> = Partial<T> & Pick<T, "id">;

type SeoPageOverrides = {
  keywordPages?: OverrideRecord<KeywordPageConfig>[];
  geoPages?: OverrideRecord<GeoPageConfig>[];
  geoToolPages?: OverrideRecord<GeoToolPageConfig>[];
};

const OVERRIDES_FILE = path.join(
  process.cwd(),
  "data",
  "seo-page-overrides.json"
);

function readOverrides(): SeoPageOverrides {
  if (!fs.existsSync(OVERRIDES_FILE)) {
    return {};
  }

  try {
    return JSON.parse(fs.readFileSync(OVERRIDES_FILE, "utf-8")) as SeoPageOverrides;
  } catch {
    return {};
  }
}

function mergeById<T extends { id: string }>(
  base: T[],
  overrides: OverrideRecord<T>[] = []
) {
  const overrideMap = new Map(overrides.map((entry) => [entry.id, entry]));

  return base.map((entry) => ({
    ...entry,
    ...(overrideMap.get(entry.id) || {}),
  }));
}

export function getKeywordPages() {
  return mergeById(KEYWORD_PAGES, readOverrides().keywordPages);
}

export function getKeywordPageBySlug(slug: string) {
  return getKeywordPages().find((page) => page.slug === slug)
    || getBaseKeywordPageBySlug(slug);
}

export function getGeoPages() {
  return mergeById(GEO_PAGES, readOverrides().geoPages);
}

export function getGeoPageBySlug(slug: string) {
  return getGeoPages().find((page) => page.slug === slug)
    || getBaseGeoPageBySlug(slug);
}

export function getGeoToolPages() {
  return mergeById(GEO_TOOL_PAGES, readOverrides().geoToolPages);
}

export function getGeoToolPage(country: string, tool: string) {
  return getGeoToolPages().find(
    (page) => page.country === country && page.tool === tool
  ) || getBaseGeoToolPage(country, tool);
}

export function allGeoToolPaths() {
  return getGeoToolPages().map((page) => ({
    country: page.country,
    tool: page.tool,
  }));
}

export function writeSeoPageOverrides(overrides: SeoPageOverrides) {
  const dir = path.dirname(OVERRIDES_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(overrides, null, 2), "utf-8");
}

export function getSeoPageOverrides() {
  return readOverrides();
}
