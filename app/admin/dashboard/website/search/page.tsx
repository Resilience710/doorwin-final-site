/** Google Search Console detay sayfası */
'use client';

import { useEffect, useState } from 'react';
import {
  Search, MousePointerClick, Eye, TrendingUp, Globe, Smartphone, Monitor, Tablet,
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';

interface SCData {
  totals: { clicks: number; impressions: number; ctr: number; position: number };
  daily: Array<{ date: string; clicks: number; impressions: number; ctr: number; position: number }>;
  topQueries: Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>;
  topPages: Array<{ page: string; clicks: number; impressions: number; ctr: number; position: number }>;
  topCountries: Array<{ country: string; clicks: number; impressions: number }>;
  devices: Array<{ device: string; clicks: number; impressions: number }>;
}

type TimeRange = '7' | '28' | '90' | 'all';

function getDays(range: TimeRange): number {
  if (range === 'all') return 480;
  return parseInt(range, 10);
}

function DeviceIcon({ device }: { device: string }) {
  const d = device.toLowerCase();
  if (d.includes('mobile')) return <Smartphone size={16} />;
  if (d.includes('tablet')) return <Tablet size={16} />;
  return <Monitor size={16} />;
}

export default function SearchConsolePage() {
  const [data, setData] = useState<SCData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<TimeRange>('28');

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/admin/dashboard/search-console?days=${getDays(range)}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setData(j.data);
        else setError(j.error);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [range]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-[#3A86FF] rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Arama Konsolu</h1>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <h3 className="text-sm font-semibold text-red-500 mb-2">Search Console yapılandırılmamış</h3>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-xs space-y-2">
            <p className="text-gray-700 dark:text-gray-300 font-semibold">Yapılması gerekenler:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-600 dark:text-gray-400">
              <li>
                <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="text-[#3A86FF] underline">
                  search.google.com/search-console
                </a> açın
              </li>
              <li>Siteni seç → <b>Ayarlar</b> → <b>Kullanıcılar ve izinler</b></li>
              <li>Seçenek 1: Servis hesabını ekleyin</li>
              <li>Seçenek 2: Google Cloud Console → Credentials → <b>OAuth Client ID</b> oluşturun</li>
              <li>Terminalde <b>npm run google:oauth</b> çalıştırıp kendi Google hesabınızla izin verin</li>
              <li>.env.local dosyasına ekle: <b>GSC_SITE_URL=https://doorwin.app/</b></li>
              <li>Sunucuyu yeniden başlat</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  const dailyData = data.daily.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }),
    ctr: d.ctr * 100,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Arama Konsolu</h1>
          <p className="text-sm text-gray-500 mt-1">Google Search Console — organik arama verileri</p>
        </div>
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {([['7', '7 Gün'], ['28', '28 Gün'], ['90', '90 Gün'], ['all', 'Tümü']] as [TimeRange, string][]).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setRange(val)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                range === val ? 'bg-[#3A86FF] text-white' : 'bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI label="Toplam Tıklama" value={data.totals.clicks.toLocaleString('tr-TR')} icon={<MousePointerClick size={18} />} color="#3A86FF" />
        <KPI label="Toplam Gösterim" value={data.totals.impressions.toLocaleString('tr-TR')} icon={<Eye size={18} />} color="#FF6B2C" />
        <KPI label="Ortalama CTR" value={`%${(data.totals.ctr * 100).toFixed(2)}`} icon={<TrendingUp size={18} />} color="#00C9A7" />
        <KPI label="Ortalama Pozisyon" value={data.totals.position.toFixed(1)} icon={<Search size={18} />} color="#A78BFA" />
      </div>

      {/* Günlük Trend */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Tıklama ve Gösterim Trendi</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="scImp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3A86FF" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3A86FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="scClk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00C9A7" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00C9A7" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area yAxisId="left" type="monotone" dataKey="impressions" name="Gösterim" stroke="#3A86FF" strokeWidth={2} fill="url(#scImp)" />
            <Area yAxisId="right" type="monotone" dataKey="clicks" name="Tıklama" stroke="#00C9A7" strokeWidth={2} fill="url(#scClk)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Pozisyon Trendi */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Ortalama Pozisyon Trendi</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <YAxis reversed tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} formatter={(v: number) => v.toFixed(1)} />
            <Line type="monotone" dataKey="position" name="Pozisyon" stroke="#A78BFA" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        <p className="text-xs text-gray-400 mt-2 text-center">Daha düşük pozisyon = daha iyi (1 = üstte)</p>
      </div>

      {/* Top Queries */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">En Çok Aranan Sorgular</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Sorgu</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Tıklama</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Gösterim</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">CTR</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Pozisyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {data.topQueries.map((q, i) => (
                <tr key={q.query + i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-5 py-3 text-gray-700 dark:text-gray-300 font-medium max-w-xs truncate">{q.query}</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#3A86FF]">{q.clicks.toLocaleString('tr-TR')}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{q.impressions.toLocaleString('tr-TR')}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">%{(q.ctr * 100).toFixed(1)}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{q.position.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Pages */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">En İyi Sayfalar</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Sayfa</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Tıklama</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Gösterim</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">CTR</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Pozisyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {data.topPages.map((p, i) => (
                <tr key={p.page + i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-5 py-3 text-gray-700 dark:text-gray-300 font-medium max-w-md truncate">{p.page}</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#3A86FF]">{p.clicks.toLocaleString('tr-TR')}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{p.impressions.toLocaleString('tr-TR')}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">%{(p.ctr * 100).toFixed(1)}</td>
                  <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-400">{p.position.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ülkeler + Cihazlar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
            <Globe size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Ülkeler</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-80 overflow-y-auto">
            {data.topCountries.map((c, i) => (
              <div key={c.country + i} className="px-5 py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 uppercase">{c.country}</span>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{c.clicks.toLocaleString('tr-TR')} tıklama</p>
                  <p className="text-xs text-gray-400">{c.impressions.toLocaleString('tr-TR')} gösterim</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Cihazlar</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {data.devices.map((d) => (
              <div key={d.device} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DeviceIcon device={d.device} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{d.device}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{d.clicks.toLocaleString('tr-TR')}</p>
                  <p className="text-xs text-gray-400">{d.impressions.toLocaleString('tr-TR')} gösterim</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function KPI({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      </div>
      <p className="text-xl font-bold text-gray-900 dark:text-white font-display">{value}</p>
    </div>
  );
}
