import { useTranslations } from "next-intl";
import { ChevronUpIcon, ChevronDownIcon } from "./icons";

export default function DashboardPreview() {
  const t = useTranslations();

  const stats = [
    { label: "Toplam İndirme", value: "52.847", change: "+%12,4", up: true },
    { label: "Aylık Gelir", value: "$8.420", change: "+%23,1", up: true },
    { label: "Ort. Puan", value: "4,82", change: "+0,05", up: true },
    { label: "Dönüşüm Oranı", value: "%34,2", change: "-%1,8", up: false },
  ];

  const months = ["May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara", "Oca", "Şub", "Mar", "Nis"];

  return (
    <section className="py-[100px] bg-gradient-to-b from-navy to-[#142233] text-white overflow-hidden" id="dashboard">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-[1px] bg-white/[0.06] text-orange-light mb-4">
            Analitik Paneli
          </div>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-white mb-4 tracking-[-1px]">
            İşiniz bir bakışta
          </h2>
          <p className="text-[17px] text-white/50 max-w-[560px] mx-auto leading-[1.7]">
            İndirmeleri, geliri, puanlamaları ve büyümeyi — App Store ve Google Play&apos;den gerçek zamanlı verilerle tek bir panelde takip edin.
          </p>
        </div>

        {/* Dashboard Mockup */}
        <div className="max-w-[1000px] mx-auto bg-[#1A2B3E] rounded-[16px] border border-white/[0.06] overflow-hidden shadow-[0_40px_80px_rgba(0,0,0,0.4)]">
          {/* Top bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
              <div className="w-3 h-3 rounded-full bg-[#FEBC2E]" />
              <div className="w-3 h-3 rounded-full bg-[#28C840]" />
              <span className="text-white/60 text-[13px] font-semibold ml-3">
                Doorwin Analitik
              </span>
            </div>
            <div className="flex gap-1">
              {["Genel Bakış", "İndirmeler", "Gelir", "Yorumlar"].map((tab, i) => (
                <button
                  key={tab}
                  className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold border-none cursor-pointer ${
                    i === 0
                      ? "bg-white/[0.08] text-white"
                      : "bg-transparent text-white/40"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/[0.04] border border-white/[0.06] rounded-[12px] p-5"
                >
                  <div className="text-[12px] text-white/40 font-medium mb-2">
                    {stat.label}
                  </div>
                  <div className="font-display text-[26px] font-bold text-white">
                    {stat.value}
                  </div>
                  <div
                    className={`inline-flex items-center gap-1 text-[12px] font-semibold mt-1.5 px-2 py-0.5 rounded-md ${
                      stat.up
                        ? "text-teal bg-teal/10"
                        : "text-[#FF6B6B] bg-[#FF6B6B]/10"
                    }`}
                  >
                    {stat.up ? <ChevronUpIcon /> : <ChevronDownIcon />}
                    {stat.change}
                  </div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="bg-white/[0.04] border border-white/[0.06] rounded-[12px] p-6 min-h-[220px] relative">
              <div className="text-sm font-semibold text-white/70 mb-5">
                İndirme Trendi — Son 12 Ay
              </div>
              <svg
                className="w-full h-40"
                viewBox="0 0 900 160"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF6B2C" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#FF6B2C" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,140 L75,120 L150,130 L225,100 L300,90 L375,95 L450,70 L525,60 L600,65 L675,40 L750,30 L825,20 L900,10 L900,160 L0,160Z"
                  fill="url(#chartGrad)"
                />
                <polyline
                  points="0,140 75,120 150,130 225,100 300,90 375,95 450,70 525,60 600,65 675,40 750,30 825,20 900,10"
                  fill="none"
                  stroke="#FF6B2C"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {[
                  [0, 140], [75, 120], [150, 130], [225, 100], [300, 90],
                  [375, 95], [450, 70], [525, 60], [600, 65], [675, 40],
                  [750, 30], [825, 20], [900, 10],
                ].map(([cx, cy], i) => (
                  <circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={i === 11 ? 4 : 3}
                    fill="#FF6B2C"
                    stroke={i === 11 ? "#fff" : "none"}
                    strokeWidth={i === 11 ? 2 : 0}
                  />
                ))}
                {months.map((m, i) => (
                  <text
                    key={m}
                    x={i * 75 + (i === 11 ? 15 : 0)}
                    y={158}
                    fill="rgba(255,255,255,0.3)"
                    fontSize="11"
                    fontFamily="Inter, sans-serif"
                  >
                    {m}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
