import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import ContactForm from "@/components/ContactForm";

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildMetadata({ locale, path: "/iletisim", title: t("title"), description: t("description") });
}

export default function ContactPage() {
  return <ContactForm />;
}
