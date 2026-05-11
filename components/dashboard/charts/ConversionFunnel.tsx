/** Conversion funnel visualization */
'use client';

import { Eye, FileText, Download } from 'lucide-react';

interface ConversionFunnelProps {
  storeViews: number;
  productPageViews: number;
  downloads: number;
}

export default function ConversionFunnel({ storeViews, productPageViews, downloads }: ConversionFunnelProps) {
  const steps = [
    { label: 'Mağaza Görüntülenme', value: storeViews, icon: <Eye size={20} />, color: '#3A86FF' },
    { label: 'Ürün Sayfası Görüntülenme', value: productPageViews, icon: <FileText size={20} />, color: '#FF6B2C' },
    { label: 'İndirmeler', value: downloads, icon: <Download size={20} />, color: '#00C9A7' },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-6">Dönüşüm Hunisi</h3>
      <div className="space-y-4">
        {steps.map((step, i) => {
          const widthPct = storeViews > 0 ? (step.value / storeViews) * 100 : 0;
          const convRate = i > 0 ? ((step.value / steps[i - 1].value) * 100).toFixed(1) : '100';
          return (
            <div key={step.label}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${step.color}20`, color: step.color }}>
                    {step.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{step.label}</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-gray-900 dark:text-white font-display">{step.value.toLocaleString()}</span>
                  {i > 0 && (
                    <span className="text-xs text-gray-500 ml-2">({convRate}%)</span>
                  )}
                </div>
              </div>
              <div className="w-full h-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${widthPct}%`, backgroundColor: step.color }}
                />
              </div>
              {i < steps.length - 1 && (
                <div className="flex justify-center my-2">
                  <div className="w-px h-4 bg-gray-200 dark:bg-gray-700" />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
        <span className="text-xs text-gray-500">Genel Dönüşüm Oranı</span>
        <p className="text-2xl font-bold text-[#FF6B2C] font-display">
          {storeViews > 0 ? ((downloads / storeViews) * 100).toFixed(1) : 0}%
        </p>
      </div>
    </div>
  );
}
