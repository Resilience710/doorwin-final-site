import { useTranslations } from "next-intl";
import { AppleIcon, PlayStoreIcon } from "../icons";
import type { GeoPageConfig } from "@/lib/geo-pages";

const IOS_URL = "https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306";
const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.doorwin.app";

type Props = {
  config: GeoPageConfig;
};

export default function GeoHero({ config }: Props) {
  const t = useTranslations(`geo.${config.id}`);

  return (
    <section className="pt-[120px] pb-16 bg-gradient-to-br from-cream via-white to-[#F0F7FF] dark:from-[#0F1829] dark:via-[#0B1120] dark:to-[#0D1525] relative overflow-hidden">
      <div className="absolute -top-[150px] -right-[150px] w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(58,134,255,0.06)_0%,transparent_70%)] rounded-full" />

      <div className="max-w-4xl mx-auto px-6 text-center relative z-[1]">
        {/* Country flag */}
        <div className="text-5xl mb-4">{config.flag}</div>

        <h1 className="text-3xl md:text-[48px] font-display font-extrabold text-navy dark:text-white tracking-[-1px] leading-[1.2] mb-5">
          {t("title")}
        </h1>

        <p className="text-lg text-gray-500 leading-[1.7] max-w-[640px] mx-auto mb-4">
          {t("description")}
        </p>

        {/* Local info badges */}
        <div className="flex justify-center gap-3 flex-wrap mb-8">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue/[0.08] text-blue text-[13px] font-semibold">
            {t("badge_unit")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal/[0.08] text-teal text-[13px] font-semibold">
            {t("badge_currency")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-orange/[0.08] text-orange text-[13px] font-semibold">
            {t("badge_offline")}
          </span>
        </div>

        {/* CTA */}
        <div className="flex gap-3.5 justify-center flex-wrap">
          <a
            href={IOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[14px] bg-orange text-white text-[15px] font-bold no-underline hover:bg-orange-dark hover:-translate-y-0.5 hover:shadow-orange transition-all"
          >
            <AppleIcon />
            {t("cta_primary")}
          </a>
          <a
            href={ANDROID_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[14px] border-2 border-gray-200 dark:border-white/20 bg-white dark:bg-white/[0.06] text-navy dark:text-white text-[15px] font-bold no-underline hover:border-navy dark:hover:border-white/50 hover:-translate-y-0.5 transition-all"
          >
            <PlayStoreIcon />
            {t("cta_secondary")}
          </a>
        </div>
      </div>
    </section>
  );
}
