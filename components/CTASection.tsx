import { useTranslations } from "next-intl";
import { AppleIcon, PlayStoreIcon } from "./icons";
import TrackedStoreLink from "./growth/TrackedStoreLink";

const IOS_URL = "https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306";
const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.doorwin.app";

export default function CTASection() {
  const t = useTranslations("cta");

  return (
    <section className="py-[100px]" id="cta-section">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="cta-pattern bg-gradient-to-br from-orange via-orange-light to-blue rounded-lg py-20 px-6 md:px-[60px] text-center relative overflow-hidden">
          <h2 className="text-[28px] md:text-[42px] font-extrabold text-white mb-4 relative z-[1] whitespace-pre-line">
            {t("title")}
          </h2>
          <p className="text-lg text-white/85 mb-9 relative z-[1]">
            {t("description")}
          </p>
          <div className="flex justify-center gap-4 relative z-[1] flex-wrap">
            <TrackedStoreLink
              platform="ios"
              source="cta-section"
              href={IOS_URL}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[14px] border-none bg-white text-navy text-base font-bold no-underline hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-all"
            >
              <AppleIcon />
              {t("ios")}
            </TrackedStoreLink>
            <TrackedStoreLink
              platform="android"
              source="cta-section"
              href={ANDROID_URL}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[14px] border-2 border-white/30 bg-transparent text-white text-base font-bold no-underline hover:bg-white/10 hover:border-white/50 transition-all"
            >
              <PlayStoreIcon />
              {t("android")}
            </TrackedStoreLink>
          </div>
        </div>
      </div>
    </section>
  );
}
