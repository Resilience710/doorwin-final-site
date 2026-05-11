import { useTranslations, useLocale } from "next-intl";
import ScrollReveal from "./ScrollReveal";

const VIDEOS: Record<string, string> = {
  tr: "3p5UZtpQBag",
  en: "YmhxqPtcMYY",
};

export default function VideoShowcase() {
  const t = useTranslations("video");
  const locale = useLocale();
  const videoId = VIDEOS[locale] || VIDEOS.tr;

  return (
    <section className="py-[80px] bg-gray-50 dark:bg-[#0F1829]">
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-orange/[0.08] text-orange mb-4">
              {t("tag")}
            </div>
            <h2 className="text-[32px] md:text-[40px] font-display font-extrabold text-navy dark:text-white tracking-[-1px]">
              {t("title")}
            </h2>
            <p className="text-[17px] text-gray-500 max-w-[480px] mx-auto mt-3 leading-[1.7]">
              {t("description")}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="scale" delay={100}>
          <div className="max-w-[400px] mx-auto">
            <div className="relative w-full rounded-[20px] overflow-hidden shadow-lg bg-black" style={{ aspectRatio: "9/16" }}>
              <iframe
                src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`}
                title={t("title")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
