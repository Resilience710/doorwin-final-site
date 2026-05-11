import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import ScrollReveal from "./ScrollReveal";

const gradients = [
  "bg-gradient-to-br from-orange to-orange-light",
  "bg-gradient-to-br from-blue to-blue-light",
  "bg-gradient-to-br from-teal to-[#4DE8CC]",
];

const thumbIcons = [
  <svg key="0" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/></svg>,
  <svg key="1" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10"/></svg>,
  <svg key="2" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>,
];

export default function BlogPreview() {
  const t = useTranslations("blogPreview");

  return (
    <section className="py-[100px]" id="blog">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-orange/[0.08] text-orange mb-4">
              {t("tag")}
            </div>
            <h2 className="text-[32px] md:text-[44px] font-extrabold text-navy tracking-[-1px]">
              {t("title")}
            </h2>
          </div>
          <Link href="/blog" className="inline-flex items-center gap-2.5 px-6 py-3 rounded-[14px] border-2 border-gray-200 bg-white text-navy text-sm font-bold no-underline hover:border-navy hover:-translate-y-0.5 hover:shadow transition-all">
            {t("all_posts")}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => {
            const slug = t(`posts.${i}.slug`);
            return (
              <ScrollReveal key={i} delay={i * 100}>
                <Link href={{ pathname: "/blog/[slug]", params: { slug } }} className="group block rounded-[16px] overflow-hidden border border-gray-100 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-lg no-underline">
                  <div className="h-[200px] relative overflow-hidden">
                    <div className={`w-full h-full flex items-center justify-center ${gradients[i]}`}>
                      {thumbIcons[i]}
                    </div>
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] font-bold uppercase tracking-[0.5px] text-orange">
                      {t(`posts.${i}.category`)}
                    </span>
                  </div>
                  <div className="p-6">
                    <div className="text-[12px] text-gray-400 mb-2">{t(`posts.${i}.date`)}</div>
                    <h3 className="text-[17px] font-bold text-navy mb-2 leading-[1.35] group-hover:text-orange transition-colors">{t(`posts.${i}.title`)}</h3>
                    <p className="text-[13px] text-gray-500 leading-[1.6]">{t(`posts.${i}.description`)}</p>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
