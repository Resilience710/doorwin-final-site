"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter, type Locale } from "@/i18n/routing";
import { routing } from "@/i18n/routing";
import { DoorwinLogo, GlobeIcon } from "./icons";
import ThemeToggle from "./ThemeToggle";

const localeLabels: Record<string, string> = { tr: "TR", en: "EN" };
const localeFlags: Record<string, string> = { tr: "\u{1F1F9}\u{1F1F7}", en: "\u{1F1EC}\u{1F1E7}" };

export default function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const close = () => setLangOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [langOpen]);

  function switchLocale(newLocale: Locale) {
    router.replace(pathname as "/", { locale: newLocale });
    setLangOpen(false);
  }

  /**
   * Navigate to a section on the homepage.
   * If already on homepage, smooth-scroll. Otherwise, navigate to /#hash.
   */
  function goToSection(hash: string) {
    setMobileOpen(false);
    const isHome = pathname === "/" || (pathname as string) === "";
    if (isHome) {
      const el = document.getElementById(hash);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    } else {
      // Navigate to home, then scroll after page loads
      router.push(`/` as "/");
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: y, behavior: "smooth" });
        }
      }, 300);
    }
  }

  function scrollToCTA() {
    goToSection("cta-section");
  }

  const otherLocales = routing.locales.filter((l) => l !== locale);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] bg-white/85 dark:bg-[#0B1120]/90 backdrop-blur-[20px] border-b transition-all duration-300 ${scrolled ? "border-black/[0.04] dark:border-white/[0.06] shadow-[0_2px_20px_rgba(0,0,0,0.06)]" : "border-transparent"}`}>
      <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between h-[72px]">
        <Link href="/" className="flex items-center gap-2.5 no-underline text-navy dark:text-white">
          <DoorwinLogo className="w-14 h-14" size={56} />
          <span className="font-display font-bold text-[22px]">Doorwin</span>
        </Link>

        <ul className="hidden md:flex items-center gap-8 list-none">
          <li>
            <Link href="/" className="text-gray-600 dark:text-gray-300 text-[15px] font-medium hover:text-orange transition-colors">
              {t("home")}
            </Link>
          </li>
          <li>
            <button onClick={() => goToSection("ozellikler")} className="text-gray-600 dark:text-gray-300 text-[15px] font-medium hover:text-orange transition-colors bg-transparent border-none cursor-pointer">
              {t("features")}
            </button>
          </li>
          <li>
            <button onClick={() => goToSection("nasil-calisir")} className="text-gray-600 dark:text-gray-300 text-[15px] font-medium hover:text-orange transition-colors bg-transparent border-none cursor-pointer">
              {t("how_it_works")}
            </button>
          </li>
          <li>
            <Link href="/blog" className="text-gray-600 dark:text-gray-300 text-[15px] font-medium hover:text-orange transition-colors">
              {t("blog")}
            </Link>
          </li>
          <li>
            <Link href="/iletisim" className="text-gray-600 dark:text-gray-300 text-[15px] font-medium hover:text-orange transition-colors">
              {t("contact")}
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setLangOpen(!langOpen); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.06] text-[13px] font-semibold text-gray-600 dark:text-gray-300 cursor-pointer hover:border-orange hover:text-orange transition-all" aria-label="Change language">
              <GlobeIcon />
              <span>{localeFlags[locale]} {localeLabels[locale]}</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform ${langOpen ? "rotate-180" : ""}`}><polyline points="6 9 12 15 18 9" /></svg>
            </button>
            {langOpen && (
              <div className="absolute top-full right-0 mt-2 bg-white dark:bg-[#131C31] border border-gray-200 dark:border-white/10 rounded-lg shadow-lg overflow-hidden min-w-[120px] z-50">
                {otherLocales.map((l) => (
                  <button key={l} onClick={() => switchLocale(l as Locale)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-gray-600 hover:bg-orange/[0.06] hover:text-orange transition-colors cursor-pointer bg-transparent border-none text-left">
                    <span>{localeFlags[l]}</span><span>{localeLabels[l]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button onClick={scrollToCTA} className="hidden sm:block px-[22px] py-2.5 rounded-sm border-none bg-orange text-white font-semibold text-sm cursor-pointer hover:bg-orange-dark hover:-translate-y-px hover:shadow-orange transition-all">
            {t("download")}
          </button>
        </div>

        <button className="md:hidden flex flex-col gap-[5px] bg-transparent border-none cursor-pointer p-1" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          <span className={`block w-6 h-0.5 bg-navy rounded transition-all ${mobileOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
          <span className={`block w-6 h-0.5 bg-navy rounded transition-all ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block w-6 h-0.5 bg-navy rounded transition-all ${mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4">
          <ul className="flex flex-col gap-4 list-none">
            <li><Link href="/" className="text-gray-600 font-medium" onClick={() => setMobileOpen(false)}>{t("home")}</Link></li>
            <li><button onClick={() => goToSection("ozellikler")} className="text-gray-600 font-medium bg-transparent border-none cursor-pointer text-left">{t("features")}</button></li>
            <li><button onClick={() => goToSection("nasil-calisir")} className="text-gray-600 font-medium bg-transparent border-none cursor-pointer text-left">{t("how_it_works")}</button></li>
            <li><Link href="/blog" className="text-gray-600 font-medium" onClick={() => setMobileOpen(false)}>{t("blog")}</Link></li>
            <li><Link href="/iletisim" className="text-gray-600 font-medium" onClick={() => setMobileOpen(false)}>{t("contact")}</Link></li>
            <li className="flex gap-2 pt-2 border-t border-gray-100">
              {routing.locales.map((l) => (
                <button key={l} onClick={() => { switchLocale(l as Locale); setMobileOpen(false); }} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer border ${l === locale ? "bg-orange text-white border-orange" : "bg-white text-gray-600 border-gray-200 hover:border-orange"}`}>
                  {localeFlags[l]} {localeLabels[l]}
                </button>
              ))}
            </li>
            <li><button onClick={scrollToCTA} className="w-full px-5 py-2.5 rounded-sm bg-orange text-white font-semibold text-sm border-none cursor-pointer">{t("download")}</button></li>
          </ul>
        </div>
      )}
    </nav>
  );
}
