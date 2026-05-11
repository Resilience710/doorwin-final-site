import { useTranslations } from "next-intl";

type Props = {
  id: string;
  count: number;
  ns?: "keywords" | "geoTools";
};

export default function KeywordFAQ({ id, count, ns = "keywords" }: Props) {
  const t = useTranslations(`${ns}.${id}`);

  const faqs = Array.from({ length: count }, (_, i) => ({
    question: t(`faq.${i}.question`),
    answer: t(`faq.${i}.answer`),
  }));

  return (
    <section className="py-16 bg-gray-50/50 dark:bg-[#0D1525]">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="text-2xl md:text-[32px] font-display font-extrabold text-navy dark:text-white text-center mb-10 tracking-[-0.5px]">
          {t("faq_title")}
        </h2>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <details
              key={i}
              className="group border border-gray-200 dark:border-white/10 rounded-[12px] overflow-hidden bg-white dark:bg-white/[0.03]"
            >
              <summary className="flex items-center justify-between p-5 cursor-pointer font-semibold text-navy dark:text-white hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                {faq.question}
                <svg
                  className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform shrink-0 ml-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="px-5 pb-5 text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
