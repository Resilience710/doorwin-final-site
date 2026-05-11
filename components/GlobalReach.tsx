import { useTranslations } from "next-intl";

const flags = [
  "\u{1F1F9}\u{1F1F7}",
  "\u{1F1FA}\u{1F1F8}",
  "\u{1F1E9}\u{1F1EA}",
  "\u{1F1EC}\u{1F1E7}",
  "\u{1F1E6}\u{1F1EA}",
  "\u{1F1EE}\u{1F1F3}",
];

const dots = [
  { top: "35%", left: "25%", color: "bg-orange text-orange" },
  { top: "30%", left: "50%", color: "bg-blue text-blue", delay: "-1s" },
  { top: "40%", left: "55%", color: "bg-orange text-orange", delay: "-2s" },
  { top: "50%", left: "60%", color: "bg-teal text-teal", delay: "-0.5s" },
  { top: "35%", left: "70%", color: "bg-orange text-orange", delay: "-1.5s" },
  { top: "65%", left: "75%", color: "bg-blue text-blue", delay: "-2.5s" },
  { top: "30%", left: "42%", color: "bg-teal text-teal", delay: "-3s" },
  { top: "55%", left: "35%", color: "bg-orange text-orange", delay: "-1.2s" },
];

export default function GlobalReach() {
  const t = useTranslations("globalReach");

  const countries: string[] = [0, 1, 2, 3, 4, 5].map((i) =>
    t(`countries.${i}`)
  );

  return (
    <section className="py-[100px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-[60px] items-center">
          {/* Left text */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-teal/[0.08] text-teal mb-4">
              {t("tag")}
            </div>
            <h2 className="text-[32px] md:text-[44px] font-extrabold text-navy mb-4 tracking-[-1px]">
              {t("title")}
            </h2>
            <p className="text-[17px] text-gray-500 max-w-[560px] leading-[1.7] mb-6">
              {t("description")}
            </p>
            <p className="text-sm text-gray-500 leading-[1.7] mb-6">
              {t("detail")}
            </p>
            <div className="flex flex-wrap gap-2">
              {countries.map((country, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-full bg-gray-50 border border-gray-200 text-[13px] font-semibold text-gray-600"
                >
                  {flags[i]} {country}
                </span>
              ))}
              <span className="px-4 py-2 rounded-full bg-orange border border-orange text-[13px] font-semibold text-white">
                {t("more")}
              </span>
            </div>
          </div>

          {/* Right map */}
          <div className="bg-gray-50 rounded-lg p-12 relative min-h-[380px] border border-gray-100 overflow-hidden">
            {/* Globe lines */}
            <svg
              viewBox="0 0 400 200"
              className="w-full h-full absolute inset-0 p-5 opacity-15"
            >
              <ellipse cx="200" cy="100" rx="190" ry="90" fill="none" stroke="#9CA3AF" strokeWidth="0.5" />
              <ellipse cx="200" cy="100" rx="140" ry="90" fill="none" stroke="#9CA3AF" strokeWidth="0.5" />
              <ellipse cx="200" cy="100" rx="80" ry="90" fill="none" stroke="#9CA3AF" strokeWidth="0.5" />
              <line x1="10" y1="100" x2="390" y2="100" stroke="#9CA3AF" strokeWidth="0.5" />
              <line x1="200" y1="10" x2="200" y2="190" stroke="#9CA3AF" strokeWidth="0.5" />
            </svg>

            {/* Map dots */}
            {dots.map((dot, i) => (
              <div
                key={i}
                className={`map-dot w-2.5 h-2.5 rounded-full absolute animate-map-pulse ${dot.color}`}
                style={{
                  top: dot.top,
                  left: dot.left,
                  animationDelay: dot.delay || "0s",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
