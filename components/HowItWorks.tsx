import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";

export default function HowItWorks() {
  const t = useTranslations("howItWorks");

  return (
    <section id="nasil-calisir" className="py-[100px] bg-navy text-white relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(255,107,44,0.06)_0%,transparent_60%)] rounded-full" />

      <div className="max-w-[1200px] mx-auto px-6 relative z-[1]">
        {/* Header */}
        <div className="text-center mb-[72px]">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-white/[0.06] text-orange-light mb-4">
            {t("tag")}
          </div>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-white mb-4 tracking-[-1px] whitespace-pre-line">
            {t("title")}
          </h2>
          <p className="text-[17px] text-white/50 max-w-[560px] mx-auto leading-[1.7]">
            {t("description")}
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[0, 1, 2].map((i) => (
            <ScrollReveal key={i} delay={i * 150}>
              <div className="text-center">
                <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-orange to-orange-light flex items-center justify-center font-display text-2xl font-extrabold mx-auto mb-6 shadow-[0_8px_24px_rgba(255,107,44,0.3)]">
                  {i + 1}
                </div>
                <h3 className="text-xl font-bold mb-2.5">{t(`steps.${i}.title`)}</h3>
                <p className="text-sm text-white/50 leading-[1.65] max-w-[280px] mx-auto">
                  {t(`steps.${i}.description`)}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
