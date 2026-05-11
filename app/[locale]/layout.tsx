import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Inter, Space_Grotesk } from "next/font/google";
import { routing, type Locale } from "@/i18n/routing";
import {
  SITE_URL,
  getAlternateLanguages,
  getOgLocale,
  organizationSchema,
  websiteSchema,
} from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ThemeProvider from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnalyticsProvider from "@/components/growth/AnalyticsProvider";
import ExitIntentPopup from "@/components/growth/ExitIntentPopup";
import "../globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: { locale: string };
};

export async function generateMetadata({
  params: { locale },
}: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "seo" });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("home.title"),
      template: `%s | ${t("siteName")}`,
    },
    description: t("home.description"),
    alternates: {
      languages: getAlternateLanguages(),
    },
    openGraph: {
      siteName: t("siteName"),
      locale: getOgLocale(locale),
      type: "website",
      images: [
        {
          url: `${SITE_URL}/og-default.png`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: Props) {
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema(locale)} />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Doorwin Blog RSS"
          href={locale === routing.defaultLocale ? `${SITE_URL}/feed.xml` : `${SITE_URL}/${locale}/feed.xml`}
        />
      </head>
      <body className="font-sans bg-white dark:bg-[#0B1120] text-gray-800 dark:text-gray-200 transition-colors">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <AnalyticsProvider />
            <Navbar />
            <main>{children}</main>
            <Footer />
            <ExitIntentPopup />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
