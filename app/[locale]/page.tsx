import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata, softwareApplicationSchema, breadcrumbSchema, getLocalizedUrl } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import WhyDoorwin from "@/components/WhyDoorwin";
import WhoIsItFor from "@/components/WhoIsItFor";
import HowItWorks from "@/components/HowItWorks";
import AppGallery from "@/components/AppGallery";
import BlogPreview from "@/components/BlogPreview";
import VideoShowcase from "@/components/VideoShowcase";
import CTASection from "@/components/CTASection";

type Props = {
  params: { locale: string };
};

export async function generateMetadata({
  params: { locale },
}: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo.home" });
  return buildMetadata({
    locale,
    path: "",
    title: t("title"),
    description: t("description"),
    ogTitle: t("ogTitle"),
    keywords: t("keywords"),
  });
}

export default function HomePage({
  params: { locale },
}: Props) {
  return (
    <>
      <JsonLd data={softwareApplicationSchema(locale)} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Doorwin", url: getLocalizedUrl(locale) },
        ])}
      />
      <Hero />
      <WhyDoorwin />
      <Features />
      <WhoIsItFor />
      <HowItWorks />
      <AppGallery />
      <BlogPreview />
      <VideoShowcase />
      <CTASection />
    </>
  );
}
