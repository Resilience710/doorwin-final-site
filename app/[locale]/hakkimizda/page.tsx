import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "about" });
  return buildMetadata({ locale, path: "/hakkimizda", title: t("title"), description: t("content") });
}

export default function AboutPage() {
  const t = useTranslations("about");
  return (
    <section className="max-w-3xl mx-auto px-6 pt-[120px] pb-20">
      <h1 className="text-3xl font-display font-bold text-navy mb-6">{t("title")}</h1>
      <p className="text-gray-600 leading-[1.8]">{t("content")}</p>
    </section>
  );
}
