"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import ScrollReveal from "./ScrollReveal";

const SLIDES = [
  { image: "/screenshots/window-drawing.png", key: "window_drawing" },
  { image: "/screenshots/door-drawing.png", key: "door_drawing" },
  { image: "/screenshots/color-select.png", key: "color_select" },
  { image: "/screenshots/colored-window.png", key: "colored_window" },
  { image: "/screenshots/price-estimate.png", key: "price_estimate" },
  { image: "/screenshots/export-pdf.png", key: "export_pdf" },
  { image: "/screenshots/price-settings.png", key: "price_settings" },
  { image: "/screenshots/settings-menu.png", key: "settings_menu" },
];

export default function AppGallery() {
  const t = useTranslations("gallery");
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const next = useCallback(() => setActive((i) => (i + 1) % SLIDES.length), []);
  const prev = useCallback(() => setActive((i) => (i - 1 + SLIDES.length) % SLIDES.length), []);

  // Auto-advance every 4 seconds
  useEffect(() => {
    const timer = setInterval(next, 4000);
    return () => clearInterval(timer);
  }, [next, active]);

  function handleTouchStart(e: React.TouchEvent) {
    setTouchStart(e.touches[0].clientX);
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev();
    }
  }

  return (
    <section className="py-[80px] bg-white dark:bg-[#0B1120]" id="galeri">
      <div className="max-w-[1200px] mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-blue/[0.08] text-blue mb-4">
              {t("tag")}
            </div>
            <h2 className="text-[32px] md:text-[40px] font-display font-extrabold text-navy dark:text-white tracking-[-1px]">
              {t("title")}
            </h2>
            <p className="text-[17px] text-gray-500 max-w-[500px] mx-auto mt-3 leading-[1.7]">
              {t("description")}
            </p>
          </div>
        </ScrollReveal>

        {/* Carousel */}
        <div
          className="relative max-w-[320px] mx-auto"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Phone frame */}
          <div className="relative mx-auto bg-navy dark:bg-gray-900 rounded-[40px] p-3 shadow-[0_20px_60px_rgba(13,27,42,0.25)]">
            <div className="w-full rounded-[30px] overflow-hidden bg-white relative" style={{ aspectRatio: "9/19.5" }}>
              {SLIDES.map((slide, i) => (
                <div
                  key={slide.key}
                  className={`absolute inset-0 transition-all duration-500 ${
                    i === active
                      ? "opacity-100 scale-100"
                      : i === (active + 1) % SLIDES.length
                      ? "opacity-0 scale-95 translate-x-full"
                      : "opacity-0 scale-95 -translate-x-full"
                  }`}
                >
                  <Image
                    src={slide.image}
                    alt={t(`slides.${slide.key}.title`)}
                    fill
                    className="object-cover object-top"
                    sizes="320px"
                    quality={95}
                    priority={i === 0}
                  />
                </div>
              ))}
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-navy dark:bg-gray-900 rounded-b-[16px] z-10" />
            </div>
          </div>

          {/* Nav arrows */}
          <button
            onClick={prev}
            className="absolute left-[-48px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-[#131C31] border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-orange hover:border-orange transition-all cursor-pointer shadow-sm"
            aria-label="Previous"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            onClick={next}
            className="absolute right-[-48px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-[#131C31] border border-gray-200 dark:border-white/10 flex items-center justify-center text-gray-500 hover:text-orange hover:border-orange transition-all cursor-pointer shadow-sm"
            aria-label="Next"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Caption */}
        <div className="text-center mt-8">
          <h3 className="text-lg font-display font-bold text-navy dark:text-white mb-1">
            {t(`slides.${SLIDES[active].key}.title`)}
          </h3>
          <p className="text-sm text-gray-500">
            {t(`slides.${SLIDES[active].key}.subtitle`)}
          </p>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`rounded-full transition-all cursor-pointer border-none ${
                i === active
                  ? "w-8 h-2.5 bg-orange"
                  : "w-2.5 h-2.5 bg-gray-300 dark:bg-gray-600 hover:bg-orange/50"
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
