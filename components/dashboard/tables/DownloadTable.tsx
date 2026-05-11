/** Download data table with daily breakdown */
'use client';

import type { DailyData } from '@/types/analytics';

interface DownloadTableProps {
  data: DailyData[];
}

export default function DownloadTable({ data }: DownloadTableProps) {
  const reversed = [...data].reverse();

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Günlük İndirmeler</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800">
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Tarih</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">iOS</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Android</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Toplam</th>
              <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Değişim</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {reversed.slice(0, 30).map((row, i) => {
              const prevTotal = i < reversed.length - 1 ? reversed[i + 1].total : row.total;
              const change = prevTotal > 0 ? ((row.total - prevTotal) / prevTotal) * 100 : 0;
              return (
                <tr key={row.date} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3 text-gray-700 dark:text-gray-300 font-medium">
                    {new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{row.ios.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{row.android.toLocaleString()}</td>
                  <td className="px-5 py-3 text-right font-semibold text-gray-900 dark:text-white">{row.total.toLocaleString()}</td>
                  <td className={`px-5 py-3 text-right font-medium ${change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
