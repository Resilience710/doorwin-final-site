import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { DoorwinLogo } from "./icons";
import NewsletterForm from "./growth/NewsletterForm";

export default function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="bg-navy text-white/50 pt-16 pb-8">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Newsletter bar */}
        <div className="border border-white/[0.08] rounded-[16px] p-6 md:p-8 mb-12 flex flex-col md:flex-row items-start md:items-center gap-6 bg-white/[0.02]">
          <div className="flex-1">
            <h4 className="text-white text-base font-bold mb-1">{t("newsletter_title")}</h4>
            <p className="text-white/40 text-sm">{t("newsletter_desc")}</p>
          </div>
          <div className="w-full md:w-auto md:min-w-[360px]">
            <NewsletterForm source="footer" variant="footer" />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr] gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <DoorwinLogo className="w-8 h-8" />
              <span className="font-display font-bold text-[22px] text-white">Doorwin</span>
            </div>
            <p className="text-sm leading-[1.7] max-w-[300px]">{t("brand_description")}</p>
          </div>

          <div>
            <h4 className="text-white text-sm font-bold mb-5 uppercase tracking-[1px]">{t("product")}</h4>
            <div className="flex flex-col gap-3">
              <a href="#ozellikler" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("product_features")}</a>
              <a href="#nasil-calisir" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("product_how")}</a>
              <Link href="/blog" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("company_blog")}</Link>
            </div>
          </div>

          <div>
            <h4 className="text-white text-sm font-bold mb-5 uppercase tracking-[1px]">{t("company")}</h4>
            <div className="flex flex-col gap-3">
              <Link href="/hakkimizda" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("company_about")}</Link>
              <Link href="/iletisim" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("company_contact")}</Link>
              <Link href="/gizlilik" className="text-white/40 text-sm no-underline hover:text-orange transition-colors">{t("company_privacy")}</Link>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[13px]">
          <span>&copy; 2026 Doorwin. {t("rights")}</span>
          <div className="flex gap-4">
            {[
              { label: "Instagram", icon: "\u2B59", href: "https://www.instagram.com/p/DWM7wesDSk9/" },
              { label: "Facebook", icon: "f", href: "https://www.facebook.com/people/DoorWin-Upvc-Aluminium/61581020262019/" },
              { label: "YouTube", icon: "\u25B6", href: "https://www.youtube.com/@DoorWinTr/shorts" },
            ].map((social) => (
              <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" title={social.label} className="w-9 h-9 rounded-[10px] bg-white/[0.06] flex items-center justify-center text-white/40 no-underline text-sm hover:bg-orange hover:text-white transition-all">
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
