import { useTranslations } from "next-intl";

type Props = {
  id: string;
  count: number;
  ns?: "keywords" | "geoTools";
};

export default function KeywordFeatures({ id, count, ns = "keywords" }: Props) {
  const t = useTranslations(`${ns}.${id}`);

  const features = Array.from({ length: count }, (_, i) => ({
    title: t(`features.${i}.title`),
    description: t(`features.${i}.description`),
  }));

  return (
    <section className="py-16 bg-white dark:bg-[#0B1120]">
      <div className="max-w-[1100px] mx-auto px-6">
        <h2 className="text-2xl md:text-[34px] font-display font-extrabold text-navy dark:text-white text-center mb-4 tracking-[-0.5px]">
          {t("features_title")}
        </h2>
        <p className="text-gray-500 text-center max-w-[560px] mx-auto mb-12">
          {t("features_subtitle")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feat, i) => (
            <div
              key={i}
              className="p-6 rounded-[16px] border border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.03] hover:border-orange/30 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-[10px] bg-orange/10 flex items-center justify-center mb-4">
                <span className="text-orange font-bold text-lg">{i + 1}</span>
              </div>
              <h3 className="text-lg font-bold text-navy dark:text-white mb-2">
                {feat.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
