import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";
import { ArrowRightIcon } from "./icons";

const emojis = ["\u{1F6E0}", "\u270F", "\u{1F3E0}", "\u{1F4C8}"];

export default function Solutions() {
  const t = useTranslations("solutions");

  return (
    <section className="py-[100px] bg-cream" id="cozumler">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-blue/[0.08] text-blue mb-4">
            {t("tag")}
          </div>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-navy mb-4 tracking-[-1px]">
            {t("title")}
          </h2>
          <p className="text-[17px] text-gray-500 max-w-[560px] leading-[1.7]">
            {t("description")}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[0, 1, 2, 3].map((i) => (
            <ScrollReveal key={i} delay={i * 100}>
              <div className="group bg-white rounded-[16px] p-8 border border-gray-100 transition-all duration-300 flex gap-5 items-start cursor-pointer hover:-translate-y-[3px] hover:shadow-lg hover:border-orange">
                <div className="w-14 h-14 min-w-[56px] rounded-[16px] flex items-center justify-center text-[26px] bg-gradient-to-br from-orange/10 to-blue/[0.05]">
                  {emojis[i]}
                </div>
                <div>
                  <h3 className="text-[17px] font-bold text-navy mb-1.5">
                    {t(`items.${i}.title`)}
                  </h3>
                  <p className="text-[13px] text-gray-500 leading-[1.6] mb-2.5">
                    {t(`items.${i}.description`)}
                  </p>
                  <span className="text-[12px] font-bold text-orange inline-flex items-center gap-1">
                    {t(`items.${i}.link`)} <ArrowRightIcon />
                  </span>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
