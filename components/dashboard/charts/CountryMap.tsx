/** Choropleth world map for country-based data */
'use client';

import { useState, useMemo } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import type { CountryData } from '@/types/analytics';

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

interface CountryMapProps {
  data: CountryData[];
  title?: string;
  valueLabel?: string;
  valuePrefix?: string;
}

// ISO 3166-1 alpha-2 to numeric mapping for matching topojson
const COUNTRY_MAP: Record<string, string> = {
  US: '840', TR: '792', DE: '276', GB: '826', FR: '250',
  CA: '124', BR: '076', JP: '392', KR: '410', IN: '356',
  AU: '036', NL: '528', ES: '724', IT: '380', MX: '484',
  PL: '616', SE: '752', SA: '682', AE: '784', ID: '360',
};

export default function CountryMap({ data, title = 'Ülke Bazlı İndirme', valueLabel = 'İndirmeler', valuePrefix = '' }: CountryMapProps) {
  const [tooltip, setTooltip] = useState<{ name: string; value: string; x: number; y: number } | null>(null);

  const maxValue = useMemo(() => Math.max(...data.map((d) => d.downloads), 1), [data]);
  const dataMap = useMemo(() => {
    const map = new Map<string, CountryData>();
    data.forEach((d) => {
      const numericCode = COUNTRY_MAP[d.countryCode];
      if (numericCode) map.set(numericCode, d);
    });
    return map;
  }, [data]);

  const getColor = (numericCode: string): string => {
    const entry = dataMap.get(numericCode);
    if (!entry) return '#E5E7EB';
    const intensity = entry.downloads / maxValue;
    if (intensity > 0.5) return '#FF6B2C';
    if (intensity > 0.25) return '#FF8F5E';
    if (intensity > 0.1) return '#FFB088';
    if (intensity > 0) return '#FFD4BF';
    return '#E5E7EB';
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 relative">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
      <div className="relative">
        <ComposableMap
          projectionConfig={{ scale: 147, center: [0, 20] }}
          style={{ width: '100%', height: 'auto' }}
        >
          <ZoomableGroup>
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const numCode = geo.id;
                  const entry = dataMap.get(numCode);
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getColor(numCode)}
                      stroke="#FFF"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: 'none' },
                        hover: { fill: '#FF6B2C', outline: 'none', cursor: 'pointer' },
                        pressed: { outline: 'none' },
                      }}
                      onMouseEnter={(evt) => {
                        const name = geo.properties.name;
                        const value = entry ? `${valuePrefix}${entry.downloads.toLocaleString()}` : 'Veri yok';
                        setTooltip({ name, value, x: evt.clientX, y: evt.clientY });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="fixed z-50 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg pointer-events-none"
            style={{ left: tooltip.x + 10, top: tooltip.y - 40 }}
          >
            <p className="font-semibold">{tooltip.name}</p>
            <p>{valueLabel}: {tooltip.value}</p>
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-2 mt-3 justify-center">
          <span className="text-xs text-gray-400">Düşük</span>
          {['#FFD4BF', '#FFB088', '#FF8F5E', '#FF6B2C'].map((color) => (
            <div key={color} className="w-6 h-3 rounded-sm" style={{ backgroundColor: color }} />
          ))}
          <span className="text-xs text-gray-400">Yüksek</span>
        </div>
      </div>
    </div>
  );
}
