import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";

const avatarGradients = [
  "bg-gradient-to-br from-orange to-orange-light",
  "bg-gradient-to-br from-blue to-blue-light",
  "bg-gradient-to-br from-teal to-[#4DE8CC]",
];

const initials = ["M", "A", "R"];

export default function Testimonials() {
  const t = useTranslations("testimonials");

  return (
    <section className="py-[100px] bg-gray-50">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-teal/[0.08] text-teal mb-4">
            {t("tag")}
          </div>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-navy tracking-[-1px]">
            {t("title")}
          </h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <ScrollReveal key={i} delay={i * 100}>
              <div className="bg-white rounded-[16px] p-8 border border-gray-100 transition-all duration-300 hover:shadow">
                {/* Stars */}
                <div className="text-[#FBBF24] text-base mb-4 tracking-[2px]">
                  {"\u2733\u2733\u2733\u2733\u2733"}
                </div>

                <p className="text-sm text-gray-600 leading-[1.7] mb-5 italic">
                  &ldquo;{t(`items.${i}.text`)}&rdquo;
                </p>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-[42px] h-[42px] rounded-[12px] flex items-center justify-center font-bold text-base text-white ${avatarGradients[i]}`}
                  >
                    {initials[i]}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-navy">
                      {t(`items.${i}.name`)}
                    </div>
                    <div className="text-[12px] text-gray-400">
                      {t(`items.${i}.role`)}
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
