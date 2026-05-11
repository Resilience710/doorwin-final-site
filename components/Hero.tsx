import { useTranslations } from "next-intl";
import Image from "next/image";
import { AppleIcon, PlayStoreIcon, CheckIcon, LayersIcon } from "./icons";
import TrackedStoreLink from "./growth/TrackedStoreLink";

const IOS_URL = "https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306";
const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.doorwin.app";

export default function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="pt-[140px] pb-20 bg-gradient-to-br from-cream via-white to-[#F0F7FF] dark:from-[#0F1829] dark:via-[#0B1120] dark:to-[#0D1525] relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute -top-[200px] -right-[200px] w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(255,107,44,0.08)_0%,transparent_70%)] rounded-full" />
      <div className="absolute -bottom-[100px] -left-[100px] w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(58,134,255,0.06)_0%,transparent_70%)] rounded-full" />

      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-[60px] items-center relative z-[1]">
        {/* Left content */}
        <div className="text-center md:text-left">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange/[0.08] text-orange text-[13px] font-semibold border border-orange/[0.15] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" />
            {t("badge")}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-[56px] font-extrabold text-navy dark:text-white mb-5 tracking-[-1.5px] leading-[1.2]">
            {t("title_1")}
            <span className="block mt-3 pb-2 text-gradient">{t("title_2")}</span>
          </h1>

          {/* Description */}
          <p className="text-lg text-gray-500 leading-[1.7] mb-9 max-w-[480px] mx-auto md:mx-0">
            {t("description")}
          </p>

          {/* CTA Buttons */}
          <div className="flex gap-3.5 mb-10 flex-wrap justify-center md:justify-start">
            <TrackedStoreLink
              platform="ios"
              source="hero"
              href={IOS_URL}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[14px] border-none bg-orange text-white text-base font-bold no-underline hover:bg-orange-dark hover:-translate-y-0.5 hover:shadow-orange transition-all"
            >
              <AppleIcon />
              {t("cta_appstore")}
            </TrackedStoreLink>
            <TrackedStoreLink
              platform="android"
              source="hero"
              href={ANDROID_URL}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[14px] border-2 border-gray-200 dark:border-white/20 bg-white dark:bg-white/[0.06] text-navy dark:text-white text-base font-bold no-underline hover:border-navy dark:hover:border-white/50 hover:-translate-y-0.5 hover:shadow transition-all"
            >
              <PlayStoreIcon />
              {t("cta_playstore")}
            </TrackedStoreLink>
          </div>

          {/* Feature highlights */}
          <div className="flex gap-10 justify-center md:justify-start">
            <div className="text-left">
              <div className="font-display text-[22px] font-extrabold text-navy dark:text-white">{t("stat_offline")}</div>
              <div className="text-[13px] text-gray-400 font-medium">{t("stat_offline_desc")}</div>
            </div>
            <div className="text-left">
              <div className="font-display text-[22px] font-extrabold text-navy dark:text-white">{t("stat_precision")}</div>
              <div className="text-[13px] text-gray-400 font-medium">{t("stat_precision_desc")}</div>
            </div>
          </div>
        </div>

        {/* Right - Phone with real screenshot */}
        <div className="relative flex justify-center mt-10 md:mt-0">
          <div className="w-[280px] bg-navy rounded-[40px] p-3 shadow-[0_40px_80px_rgba(13,27,42,0.25),0_0_0_1px_rgba(255,255,255,0.1)_inset] relative animate-float-phone">
            <div className="w-full rounded-[30px] overflow-hidden relative bg-white" style={{ aspectRatio: "9/19.5" }}>
              <Image
                src="/screenshots/colored-window.png"
                alt="Doorwin App"
                fill
                className="object-cover object-top"
                sizes="280px"
                quality={95}
                priority
              />
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-navy rounded-b-[16px] z-10" />
            </div>
          </div>

          {/* Floating cards */}
          <div className="hidden md:flex absolute top-10 -right-5 bg-white rounded-[14px] py-3.5 px-[18px] shadow-lg items-center gap-2.5 text-[13px] font-semibold animate-float-badge z-[5]">
            <div className="w-9 h-9 rounded-[10px] bg-teal/10 flex items-center justify-center"><CheckIcon /></div>
            <div>
              <div className="text-[12px] text-gray-400">{t("float_quote_label")}</div>
              <div className="text-navy">{t("float_quote_value")}</div>
            </div>
          </div>
          <div className="hidden md:flex absolute bottom-20 -left-5 bg-white rounded-[14px] py-3.5 px-[18px] shadow-lg items-center gap-2.5 text-[13px] font-semibold animate-float-badge z-[5]" style={{ animationDelay: "-2s" }}>
            <div className="w-9 h-9 rounded-[10px] bg-blue/10 flex items-center justify-center"><LayersIcon /></div>
            <div>
              <div className="text-[12px] text-gray-400">{t("float_design_label")}</div>
              <div className="text-navy">{t("float_design_value")}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
