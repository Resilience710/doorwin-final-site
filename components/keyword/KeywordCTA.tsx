import { useTranslations } from "next-intl";
import { AppleIcon, PlayStoreIcon } from "../icons";

const IOS_URL = "https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306";
const ANDROID_URL = "https://play.google.com/store/apps/details?id=com.doorwin.app";

type Props = {
  id: string;
  ns?: "keywords" | "geoTools";
};

export default function KeywordCTA({ id, ns = "keywords" }: Props) {
  const t = useTranslations(`${ns}.${id}`);

  return (
    <section className="py-16">
      <div className="max-w-[900px] mx-auto px-6">
        <div className="cta-pattern bg-gradient-to-br from-orange via-orange-light to-blue rounded-[20px] py-14 px-6 md:px-12 text-center relative overflow-hidden">
          <h2 className="text-[24px] md:text-[36px] font-extrabold text-white mb-3 relative z-[1]">
            {t("cta_title")}
          </h2>
          <p className="text-white/85 mb-8 relative z-[1] max-w-[480px] mx-auto">
            {t("cta_description")}
          </p>
          <div className="flex justify-center gap-3.5 relative z-[1] flex-wrap">
            <a
              href={IOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[14px] bg-white text-navy text-[15px] font-bold no-underline hover:-translate-y-0.5 hover:shadow-lg transition-all"
            >
              <AppleIcon />
              App Store
            </a>
            <a
              href={ANDROID_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[14px] border-2 border-white/30 bg-transparent text-white text-[15px] font-bold no-underline hover:bg-white/10 hover:border-white/50 transition-all"
            >
              <PlayStoreIcon />
              Google Play
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
