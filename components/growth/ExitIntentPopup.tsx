"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { trackExitIntent, trackDownloadClick } from "@/lib/analytics";
import { appendUTM } from "@/lib/utm";

const COOKIE_NAME = "doorwin_popup_dismissed";
const COOKIE_HOURS = 24;
const SHOW_AFTER_SECONDS = 15;

function setCookie(name: string, hours: number) {
  const expires = new Date(Date.now() + hours * 60 * 60 * 1000).toUTCString();
  document.cookie = `${name}=1; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name: string): boolean {
  return document.cookie.split("; ").some((c) => c.startsWith(`${name}=`));
}

export default function ExitIntentPopup() {
  const t = useTranslations("exitPopup");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const dismiss = useCallback(() => {
    setShow(false);
    setCookie(COOKIE_NAME, COOKIE_HOURS);
    trackExitIntent("dismissed");
  }, []);

  const openPopup = useCallback(() => {
    if (getCookie(COOKIE_NAME) || show) return;
    setShow(true);
    trackExitIntent("shown");
  }, [show]);

  // Show after 15 seconds (if not dismissed before)
  useEffect(() => {
    if (getCookie(COOKIE_NAME)) return;
    const timer = setTimeout(() => openPopup(), SHOW_AFTER_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [openPopup]);

  // Desktop: real exit intent (mouse leaves viewport top)
  useEffect(() => {
    function handleMouseLeave(e: MouseEvent) {
      if (e.clientY <= 0) openPopup();
    }
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [openPopup]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;

    await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, source: "popup_15s" }),
    });

    setSubmitted(true);
    trackExitIntent("converted");
    setTimeout(() => {
      setShow(false);
      setCookie(COOKIE_NAME, COOKIE_HOURS);
    }, 2000);
  }

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={dismiss} />

      {/* Modal */}
      <div className="relative bg-white dark:bg-[#131C31] rounded-[20px] max-w-md w-full p-8 shadow-[0_24px_64px_rgba(0,0,0,0.2)] animate-fade-in-up">
        {/* Close */}
        <button
          onClick={dismiss}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer"
          aria-label="Close"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Icon */}
        <div className="w-14 h-14 rounded-[16px] bg-gradient-to-br from-orange to-orange-light flex items-center justify-center mb-5 mx-auto">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <path d="M9 10h18v16H9z" stroke="#fff" strokeWidth="2.2" />
            <line x1="18" y1="10" x2="18" y2="26" stroke="#fff" strokeWidth="1.8" />
            <line x1="9" y1="18" x2="27" y2="18" stroke="#fff" strokeWidth="1.8" />
          </svg>
        </div>

        <h3 className="text-xl font-display font-bold text-navy dark:text-white text-center mb-2">
          {t("title")}
        </h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          {t("description")}
        </p>

        {/* Download buttons */}
        <div className="flex gap-3 mb-4">
          <a
            href={appendUTM("https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306")}
            onClick={() => trackDownloadClick("ios", "popup_15s")}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-navy text-white text-sm font-semibold no-underline hover:bg-navy-light transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
            {t("download_ios")}
          </a>
          <a
            href={appendUTM("https://play.google.com/store/apps/details?id=com.doorwin.app")}
            onClick={() => trackDownloadClick("android", "popup_15s")}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-[12px] bg-navy text-white text-sm font-semibold no-underline hover:bg-navy-light transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.76c-.35.2-.76.22-1.12.06-.37-.16-.62-.48-.68-.87L1 20.5l6.7-6.7-6.7-6.7.38-2.45c.06-.39.31-.71.68-.87.36-.16.77-.14 1.12.06l17.64 10.2c.33.19.53.54.53.93s-.2.74-.53.93L3.18 23.76z"/></svg>
            {t("download_android")}
          </a>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
          <span className="text-xs text-gray-400 font-medium">{t("or")}</span>
          <div className="flex-1 h-px bg-gray-200 dark:bg-white/10" />
        </div>

        {/* Email form */}
        {submitted ? (
          <div className="flex items-center justify-center gap-2 text-teal py-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm font-semibold">{t("success")}</span>
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 text-center mb-3">{t("email_title")}</p>
            <form onSubmit={handleEmailSubmit} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("email_placeholder")}
                className="flex-1 min-w-0 px-4 py-2.5 rounded-lg text-sm border border-gray-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-white focus:border-orange focus:ring-2 focus:ring-orange/20 focus:outline-none"
                required
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-orange text-white text-sm font-semibold hover:bg-orange-dark transition-colors border-none cursor-pointer shrink-0"
              >
                {t("email_button")}
              </button>
            </form>
          </>
        )}

        {/* Close link */}
        <button
          onClick={dismiss}
          className="block w-full text-center text-xs text-gray-400 mt-4 hover:text-gray-600 transition-colors bg-transparent border-none cursor-pointer"
        >
          {t("close")}
        </button>
      </div>
    </div>
  );
}
