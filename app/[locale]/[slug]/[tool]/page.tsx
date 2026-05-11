import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import {
  buildMetadata,
  faqSchema,
  breadcrumbSchema,
  softwareApplicationSchema,
  getLocalizedUrl,
} from "@/lib/seo";
import {
  getGeoToolPage,
  allGeoToolPaths,
  type ToolKind,
} from "@/lib/seo-page-registry";
import { getGeoPageBySlug } from "@/lib/seo-page-registry";
import JsonLd from "@/components/JsonLd";
import KeywordHero from "@/components/keyword/KeywordHero";
import KeywordFeatures from "@/components/keyword/KeywordFeatures";
import KeywordFAQ from "@/components/keyword/KeywordFAQ";
import KeywordCTA from "@/components/keyword/KeywordCTA";
import { getKeywordIcon } from "@/components/keyword/KeywordIcons";
import NewsletterForm from "@/components/growth/NewsletterForm";

type Props = {
  params: { locale: string; slug: string; tool: string };
};

const KIND_ICON: Record<ToolKind, string> = {
  calculator: "calculator",
  software: "design",
  estimator: "calculator",
  design: "design",
  tool: "measure",
};

export function generateStaticParams() {
  return allGeoToolPaths().map(({ country, tool }) => ({ slug: country, tool }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = getGeoToolPage(params.slug, params.tool);
  if (!config) return {};

  const t = await getTranslations({
    locale: params.locale,
    namespace: `geoTools.${config.id}.seo`,
  });

  return buildMetadata({
    locale: params.locale,
    path: `/${params.slug}/${params.tool}`,
    title: t("title"),
    description: t("description"),
    ogTitle: t("ogTitle"),
    keywords: t("keywords"),
  });
}

export default function GeoToolPage({ params }: Props) {
  const config = getGeoToolPage(params.slug, params.tool);
  if (!config) notFound();
  const geoParent = getGeoPageBySlug(config.country);

  const t = useTranslations(`geoTools.${config.id}`);

  const faqs = Array.from({ length: 4 }, (_, i) => ({
    question: t(`faq.${i}.question`),
    answer: t(`faq.${i}.answer`),
  }));

  const showCalculator = config.kind === "calculator" || config.kind === "estimator";

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <JsonLd data={softwareApplicationSchema(params.locale)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(params.locale) },
          {
            name: config.countryName,
            url: geoParent
              ? getLocalizedUrl(params.locale, `/countries/${config.country}`)
              : getLocalizedUrl(
                  params.locale,
                  `/${config.country}/${config.tool}`
                ),
          },
          {
            name: t("title"),
            url: getLocalizedUrl(
              params.locale,
              `/${config.country}/${config.tool}`
            ),
          },
        ])}
      />

      <KeywordHero id={config.id} ns="geoTools" icon={getKeywordIcon(KIND_ICON[config.kind])} />

      {/* Country + Tool context badge strip */}
      <section className="py-6 bg-gray-50/50 dark:bg-[#0D1525] border-y border-gray-100 dark:border-white/5">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
            <span className="text-lg leading-none">{config.flag}</span>
            {config.countryName}
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
            <span className="font-bold text-orange">{config.currencySymbol}</span>
            {config.currency} pricing
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-white/[0.05] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
            {config.unit} precision
          </span>
        </div>
      </section>

      {showCalculator && (
        <section className="py-12 bg-white dark:bg-[#0B1120]">
          <div className="max-w-3xl mx-auto px-6">
            <div className="bg-gray-50 dark:bg-white/[0.03] rounded-[16px] p-8 border border-gray-200 dark:border-white/10">
              <h2 className="text-xl font-bold text-navy dark:text-white mb-6">
                {t("calc_title")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t("calc_width")}
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-4 py-2.5 bg-white dark:bg-white/[0.06] focus:ring-2 focus:ring-orange/50 focus:border-orange transition-colors"
                    placeholder={config.unit === "inch" ? "48" : "1200"}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t("calc_height")}
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-4 py-2.5 bg-white dark:bg-white/[0.06] focus:ring-2 focus:ring-orange/50 focus:border-orange transition-colors"
                    placeholder={config.unit === "inch" ? "60" : "1500"}
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4">{t("calc_note")}</p>
              <button className="mt-4 bg-orange text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-dark transition-colors">
                {t("calc_button")}
              </button>
            </div>
          </div>
        </section>
      )}

      <KeywordFeatures id={config.id} ns="geoTools" count={4} />

      {/* Market insight */}
      <section className="py-16 bg-white dark:bg-[#0B1120]">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl md:text-[32px] font-display font-extrabold text-navy dark:text-white mb-6 tracking-[-0.5px]">
            {t("market_title")}
          </h2>
          <div className="prose-doorwin text-gray-600 dark:text-gray-400 leading-relaxed space-y-4">
            <p>{t("market_p1")}</p>
            <p>{t("market_p2")}</p>
          </div>
        </div>
      </section>

      <KeywordFAQ id={config.id} ns="geoTools" count={4} />

      <section className="py-12 bg-white dark:bg-[#0B1120]">
        <div className="max-w-xl mx-auto px-6">
          <div className="p-6 rounded-[16px] bg-cream dark:bg-white/[0.03] border border-orange/10">
            <NewsletterForm
              source={`geotool_${config.country}_${config.tool}`}
              variant="inline"
            />
          </div>
        </div>
      </section>

      <KeywordCTA id={config.id} ns="geoTools" />
    </>
  );
}
