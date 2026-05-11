import { useTranslations } from "next-intl";
import type { GeoPageConfig } from "@/lib/geo-pages";
import { Link } from "@/i18n/routing";
import { KEYWORD_PAGES } from "@/lib/keyword-pages";

type Props = {
  config: GeoPageConfig;
};

export default function GeoMarketInfo({ config }: Props) {
  const t = useTranslations(`geo.${config.id}`);

  // Show 3 pillar tools — ids must match `tool_links.*` keys in geo messages
  const PILLAR_IDS = ["pvcWindowCalc", "windowDesignApp", "aluminiumWindowDesign"];
  const topTools = PILLAR_IDS
    .map((id) => KEYWORD_PAGES.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="py-16 bg-gray-50/50 dark:bg-[#0D1525]">
      <div className="max-w-4xl mx-auto px-6">
        {/* Market context */}
        <div className="mb-12">
          <h2 className="text-2xl md:text-[32px] font-display font-extrabold text-navy dark:text-white mb-6 tracking-[-0.5px]">
            {t("market_title")}
          </h2>
          <div className="prose-doorwin text-gray-600 dark:text-gray-400 leading-relaxed space-y-4">
            <p>{t("market_p1")}</p>
            <p>{t("market_p2")}</p>
          </div>
        </div>

        {/* Related tools */}
        <div>
          <h3 className="text-xl font-bold text-navy dark:text-white mb-6">
            {t("tools_title")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topTools.map((tool) => (
              <Link
                key={tool.slug}
                href={{ pathname: "/[slug]", params: { slug: tool.slug } }}
                className="block p-5 rounded-[14px] border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] hover:border-orange/40 hover:shadow-sm transition-all no-underline group"
              >
                <div className="text-sm font-bold text-navy dark:text-white group-hover:text-orange transition-colors mb-1">
                  {t(`tool_links.${tool.id}`)}
                </div>
                <div className="text-xs text-gray-400">
                  doorwin.app/{tool.slug}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
