import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";

const icons = [
  // Hızlı - lightning bolt
  <svg key="0" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>,
  // Güvenli - lock
  <svg key="1" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
  // Pratik - offline/no-wifi
  <svg key="2" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="2"><line x1="1" y1="1" x2="23" y2="23" /><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" /><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" /><path d="M10.71 5.05A16 16 0 0 1 22.56 9" /><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>,
  // Profesyonel - briefcase
  <svg key="3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3A86FF" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
];

export default function WhyDoorwin() {
  const t = useTranslations("whyDoorwin");

  return (
    <section className="py-[80px] bg-[#F0F4FF] dark:bg-[#0F1829]">
      <div className="max-w-[1200px] mx-auto px-6">
        <h2 className="text-[32px] md:text-[40px] font-display font-extrabold text-navy dark:text-white text-center mb-14 tracking-[-1px]">
          {t("title")}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[0, 1, 2, 3].map((i) => (
            <ScrollReveal key={i} delay={i * 100} variant="scale"><div className="text-center">
              <div className="w-16 h-16 rounded-[16px] bg-blue/10 dark:bg-blue/20 flex items-center justify-center mx-auto mb-4">
                {icons[i]}
              </div>
              <h3 className="font-display font-bold text-navy dark:text-white text-lg mb-2">
                {t(`items.${i}.title`)}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {t(`items.${i}.description`)}
              </p>
            </div></ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
