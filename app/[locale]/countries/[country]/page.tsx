import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  buildMetadata,
  breadcrumbSchema,
  softwareApplicationSchema,
  getLocalizedUrl,
} from "@/lib/seo";
import { getGeoPages, getGeoPageBySlug } from "@/lib/seo-page-registry";
import JsonLd from "@/components/JsonLd";
import GeoHero from "@/components/geo/GeoHero";
import GeoFeatures from "@/components/geo/GeoFeatures";
import GeoMarketInfo from "@/components/geo/GeoMarketInfo";
import GeoCTA from "@/components/geo/GeoCTA";
import NewsletterForm from "@/components/growth/NewsletterForm";

type Props = {
  params: { locale: string; country: string };
};

export function generateStaticParams() {
  return getGeoPages().map((p) => ({ country: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = getGeoPageBySlug(params.country);
  if (!config) return {};

  const t = await getTranslations({
    locale: params.locale,
    namespace: `geo.${config.id}.seo`,
  });

  return buildMetadata({
    locale: params.locale,
    path: `/countries/${params.country}`,
    title: t("title"),
    description: t("description"),
    ogTitle: t("ogTitle"),
    keywords: t("keywords"),
  });
}

export default function GeoPage({ params }: Props) {
  const config = getGeoPageBySlug(params.country);
  if (!config) notFound();

  return (
    <>
      {/* Structured Data */}
      <JsonLd data={softwareApplicationSchema(params.locale)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(params.locale) },
          {
            name: config.name,
            url: getLocalizedUrl(params.locale, `/countries/${params.country}`),
          },
        ])}
      />

      <GeoHero config={config} />
      <GeoFeatures config={config} />
      <GeoMarketInfo config={config} />

      {/* Newsletter */}
      <section className="py-12 bg-white dark:bg-[#0B1120]">
        <div className="max-w-xl mx-auto px-6">
          <div className="p-6 rounded-[16px] bg-cream dark:bg-white/[0.03] border border-orange/10">
            <NewsletterForm source={`geo_${config.slug}`} variant="inline" />
          </div>
        </div>
      </section>

      <GeoCTA id={config.id} />
    </>
  );
}
