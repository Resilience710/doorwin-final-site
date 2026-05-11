import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";

const icons = [
  // Üreticiler - factory
  <svg key="0" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="1.5"><path d="M2 20V8l5-4v6l5-4v6l5-4v8" /><rect x="2" y="20" width="20" height="0" /><line x1="2" y1="20" x2="22" y2="20" /></svg>,
  // Montaj Ekipleri - people
  <svg key="1" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
  // Profesyoneller - clipboard
  <svg key="2" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="1.5"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" /><line x1="9" y1="12" x2="15" y2="12" /><line x1="9" y1="16" x2="13" y2="16" /></svg>,
];

export default function WhoIsItFor() {
  const t = useTranslations("whoIsItFor");

  return (
    <section className="py-[80px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-[32px] md:text-[40px] font-display font-extrabold text-navy dark:text-white mb-4 tracking-[-1px]">
            {t("title")}
          </h2>
          <p className="text-[17px] text-gray-500 max-w-[560px] mx-auto leading-[1.7]">
            {t("description")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <ScrollReveal key={i} delay={i * 120} variant="up">
            <div
              className="bg-white dark:bg-[#131C31] rounded-[16px] border border-gray-200 dark:border-white/[0.08] p-8 text-center hover:shadow-lg hover:border-blue/30 hover-lift transition-all"
            >
              <div className="w-16 h-16 rounded-full bg-blue/[0.08] flex items-center justify-center mx-auto mb-5">
                {icons[i]}
              </div>
              <h3 className="font-display font-bold text-navy dark:text-white text-lg mb-2">
                {t(`items.${i}.title`)}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t(`items.${i}.description`)}
              </p>
            </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
