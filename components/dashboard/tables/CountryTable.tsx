/** Country-based data table */
'use client';

import type { CountryData } from '@/types/analytics';

interface CountryTableProps {
  data: CountryData[];
  valueLabel?: string;
  valueKey?: 'downloads';
}

export default function CountryTable({ data, valueLabel = 'İndirmeler' }: CountryTableProps) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">En Çok İndirilen Ülkeler</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Ülke</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{valueLabel}</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Pay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {data.map((row, i) => (
              <tr key={row.countryCode} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-5 py-3 text-gray-400 font-medium">{i + 1}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getFlag(row.countryCode)}</span>
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{row.country}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-right font-semibold text-gray-900 dark:text-white">{row.downloads.toLocaleString()}</td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="w-16 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-[#FF6B2C] rounded-full" style={{ width: `${row.percentage}%` }} />
                    </div>
                    <span className="text-gray-500 text-xs w-10 text-right">{row.percentage}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getFlag(code: string): string {
  const codePoints = code
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
