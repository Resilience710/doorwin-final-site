import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";
import {
  WindowIcon,
  CostIcon,
  PdfIcon,
  MetrajIcon,
  TeamIcon,
  MultiLangIcon,
} from "./icons";

const iconComponents = [WindowIcon, CostIcon, PdfIcon, MetrajIcon, TeamIcon, MultiLangIcon];
const iconColors = [
  "bg-orange/10",
  "bg-blue/10",
  "bg-teal/10",
  "bg-navy/[0.06]",
  "bg-orange/10",
  "bg-blue/10",
];

export default function Features() {
  const t = useTranslations("features");

  const items = [0, 1, 2, 3, 4, 5].map((i) => ({
    title: t(`items.${i}.title`),
    description: t(`items.${i}.description`),
    Icon: iconComponents[i],
    color: iconColors[i],
  }));

  return (
    <section className="py-[100px]" id="ozellikler">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-orange/[0.08] text-orange mb-4">
            {t("tag")}
          </div>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-navy dark:text-white mb-4 tracking-[-1px] whitespace-pre-line">
            {t("title")}
          </h2>
          <p className="text-[17px] text-gray-500 max-w-[560px] mx-auto leading-[1.7]">
            {t("description")}
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, i) => (
            <ScrollReveal key={i} delay={i * 100}>
              <div className="group bg-gray-50 dark:bg-[#131C31] border border-gray-100 dark:border-white/[0.06] rounded-[16px] p-9 px-7 transition-all duration-[350ms] relative overflow-hidden hover:-translate-y-1 hover:shadow-lg hover:bg-white dark:hover:bg-[#1A2540] hover:border-transparent">
                {/* Top gradient bar */}
                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-orange to-blue opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div className={`w-[52px] h-[52px] rounded-[14px] flex items-center justify-center mb-5 ${item.color}`}>
                  <item.Icon />
                </div>
                <h3 className="text-[19px] font-bold text-navy dark:text-white mb-2.5">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-[1.65]">{item.description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
