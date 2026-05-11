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
import { getKeywordPageBySlug, getKeywordPages } from "@/lib/seo-page-registry";
import JsonLd from "@/components/JsonLd";
import KeywordHero from "@/components/keyword/KeywordHero";
import KeywordFeatures from "@/components/keyword/KeywordFeatures";
import KeywordFAQ from "@/components/keyword/KeywordFAQ";
import KeywordCTA from "@/components/keyword/KeywordCTA";
import { getKeywordIcon } from "@/components/keyword/KeywordIcons";
import NewsletterForm from "@/components/growth/NewsletterForm";

type Props = {
  params: { locale: string; slug: string };
};

export function generateStaticParams() {
  return getKeywordPages().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = getKeywordPageBySlug(params.slug);
  if (!config) return {};

  const t = await getTranslations({
    locale: params.locale,
    namespace: `keywords.${config.id}.seo`,
  });

  return buildMetadata({
    locale: params.locale,
    path: `/${params.slug}`,
    title: t("title"),
    description: t("description"),
    ogTitle: t("ogTitle"),
    keywords: t("keywords"),
  });
}

export default function KeywordPage({ params }: Props) {
  const config = getKeywordPageBySlug(params.slug);
  if (!config) notFound();

  const t = useTranslations(`keywords.${config.id}`);

  const faqs = Array.from({ length: config.faqCount }, (_, i) => ({
    question: t(`faq.${i}.question`),
    answer: t(`faq.${i}.answer`),
  }));

  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <JsonLd data={softwareApplicationSchema(params.locale)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(params.locale) },
          {
            name: t("title"),
            url: getLocalizedUrl(params.locale, `/${params.slug}`),
          },
        ])}
      />

      <KeywordHero id={config.id} icon={getKeywordIcon(config.icon)} />

      {config.showCalculator && (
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
                    placeholder="120"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    {t("calc_height")}
                  </label>
                  <input
                    type="number"
                    className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-4 py-2.5 bg-white dark:bg-white/[0.06] focus:ring-2 focus:ring-orange/50 focus:border-orange transition-colors"
                    placeholder="150"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4">
                {t("calc_note")}
              </p>
              <button className="mt-4 bg-orange text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-dark transition-colors">
                {t("calc_button")}
              </button>
            </div>
          </div>
        </section>
      )}

      <KeywordFeatures id={config.id} count={config.featureCount} />
      <KeywordFAQ id={config.id} count={config.faqCount} />

      <section className="py-12 bg-white dark:bg-[#0B1120]">
        <div className="max-w-xl mx-auto px-6">
          <div className="p-6 rounded-[16px] bg-cream dark:bg-white/[0.03] border border-orange/10">
            <NewsletterForm source={`keyword_${config.slug}`} variant="inline" />
          </div>
        </div>
      </section>

      <KeywordCTA id={config.id} />
    </>
  );
}
