import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "privacy" });
  return buildMetadata({ locale, path: "/gizlilik", title: t("title"), description: t("intro"), noIndex: true });
}

export default function PrivacyPage() {
  const t = useTranslations("privacy");
  return (
    <section className="max-w-3xl mx-auto px-6 pt-[120px] pb-20">
      <h1 className="text-3xl font-display font-bold text-navy mb-4">{t("title")}</h1>
      <p className="text-gray-600 mb-8 leading-[1.8]">{t("intro")}</p>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="mb-8">
          <h2 className="text-xl font-display font-semibold text-navy mb-3">{t(`sections.${i}.title`)}</h2>
          <p className="text-gray-600 leading-[1.8]">{t(`sections.${i}.content`)}</p>
        </div>
      ))}
    </section>
  );
}
