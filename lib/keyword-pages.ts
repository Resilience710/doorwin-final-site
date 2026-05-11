/**
 * Keyword landing page configuration.
 *
 * Each entry defines a SEO-optimized landing page targeting
 * specific search terms in the window & door industry.
 *
 * Pages render at the top-level slug: /<slug>
 * Translation keys live under `keywords.<id>` in messages/{en,tr}.json
 * The sitemap picks them up automatically via KEYWORD_PAGES export.
 */

export type KeywordPageConfig = {
  id: string;
  slug: string;
  icon: "calculator" | "design" | "measure" | "door" | "aluminum" | "upvc";
  faqCount: number;
  featureCount: number;
  showCalculator: boolean;
  priority: number;
};

export const KEYWORD_PAGES: KeywordPageConfig[] = [
  {
    id: "pvcWindowCalc",
    slug: "pvc-window-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.9,
  },
  {
    id: "upvcWindowCalc",
    slug: "upvc-window-calculator",
    icon: "upvc",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.9,
  },
  {
    id: "windowPriceCalc",
    slug: "window-price-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.95,
  },
  {
    id: "windowQuoteSoftware",
    slug: "window-quote-software",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.9,
  },
  {
    id: "windowDesignSoftware",
    slug: "window-design-software",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.9,
  },
  {
    id: "windowDesignApp",
    slug: "window-drawing-app",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "aluminiumWindowDesign",
    slug: "aluminium-window-design",
    icon: "aluminum",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "slidingWindowDesign",
    slug: "sliding-window-design",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "doorDesignSoftware",
    slug: "door-design-software",
    icon: "door",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "windowEstimationSoftware",
    slug: "window-estimation-software",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  // ── Preserved from previous rollout (still indexed under existing slugs) ──
  {
    id: "doorCostCalc",
    slug: "door-cost-calculator",
    icon: "door",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.85,
  },
  {
    id: "upvcDoorDesign",
    slug: "upvc-door-design",
    icon: "upvc",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "windowMeasurementGuide",
    slug: "window-measurement-guide",
    icon: "measure",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  // ── Long-tail guide pages ──
  {
    id: "howToCalculateWindowPrice",
    slug: "how-to-calculate-window-price",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  {
    id: "howToDrawWindow",
    slug: "how-to-draw-window",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  {
    id: "doubleGlazingCalc",
    slug: "double-glazing-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.8,
  },
  {
    id: "tripleGlazingCalc",
    slug: "triple-glazing-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: true,
    priority: 0.8,
  },
  {
    id: "lowEGlassCalc",
    slug: "low-e-glass-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  {
    id: "windowCostPerSqm",
    slug: "window-cost-per-square-meter",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  {
    id: "windowQuotationExample",
    slug: "window-quotation-example",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.7,
  },
  {
    id: "windowOfferTemplate",
    slug: "window-offer-template",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.7,
  },
  {
    id: "windowEstimationFormula",
    slug: "window-estimation-formula",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.75,
  },
  // ── Industry vertical pages ──
  {
    id: "softwareForManufacturers",
    slug: "window-software-for-manufacturers",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "softwareForInstallers",
    slug: "window-software-for-installers",
    icon: "measure",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "softwareForArchitects",
    slug: "window-software-for-architects",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "softwareForContractors",
    slug: "window-software-for-contractors",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "softwareForSales",
    slug: "window-software-for-sales",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  // ── App-focused pages ──
  {
    id: "windowCalculatorApp",
    slug: "window-calculator-app",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "windowDesignAppStandalone",
    slug: "window-design-app",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.85,
  },
  {
    id: "doorDesignApp",
    slug: "door-design-app",
    icon: "door",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "mobileWindowCalc",
    slug: "mobile-window-calculator",
    icon: "calculator",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
  {
    id: "offlineWindowSoftware",
    slug: "offline-window-software",
    icon: "design",
    faqCount: 4,
    featureCount: 4,
    showCalculator: false,
    priority: 0.8,
  },
];

export function getKeywordPageBySlug(slug: string): KeywordPageConfig | undefined {
  return KEYWORD_PAGES.find((p) => p.slug === slug);
}
