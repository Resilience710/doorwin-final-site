/** Site Analytics (GA4) sayfası */
'use client';

import { useState, useEffect } from 'react';
import { Users, UserPlus, MousePointerClick, Eye, Clock, TrendingDown, Globe, Smartphone, Monitor, Tablet } from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  AreaChart, Area,
} from 'recharts';

interface SiteAnalyticsData {
  totals: {
    users: number;
    newUsers: number;
    sessions: number;
    pageviews: number;
    avgSessionDuration: number;
    bounceRate: number;
  };
  daily: Array<{ date: string; users: number; sessions: number; pageviews: number }>;
  topPages: Array<{ path: string; views: number; avgDuration: number }>;
  topCountries: Array<{ country: string; users: number; percentage: number }>;
  topSources: Array<{ source: string; users: number; percentage: number }>;
  devices: Array<{ device: string; users: number; percentage: number }>;
}

type TimeRange = '7' | '30' | '90' | 'all';

function getDays(range: TimeRange): number {
  if (range === 'all') return 3650;
  return parseInt(range, 10);
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}dk ${s}sn`;
}

function DeviceIcon({ device }: { device: string }) {
  const lower = device.toLowerCase();
  if (lower.includes('mobile')) return <Smartphone size={16} />;
  if (lower.includes('tablet')) return <Tablet size={16} />;
  return <Monitor size={16} />;
}

export default function SiteAnalyticsPage() {
  const [data, setData] = useState<SiteAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [range, setRange] = useState<TimeRange>('30');

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`/api/admin/dashboard/site-analytics?days=${getDays(range)}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((json) => {
        if (!json.success) {
          setError(json.error);
          setConfigured(json.configured ?? false);
        } else {
          setData(json.data);
          setConfigured(true);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [range]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Site Analitiği</h1>
          <p className="text-sm text-gray-500 mt-1">GA4 üzerinden site trafiği verileri</p>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-[#FF6B2C] rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!configured || error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Site Analitiği</h1>
          <p className="text-sm text-gray-500 mt-1">GA4 üzerinden site trafiği verileri</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">GA4 Yapılandırma Gerekli</h3>
          <p className="text-sm text-red-500 mb-4">{error}</p>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-xs space-y-2 font-mono">
            <p className="text-gray-700 dark:text-gray-300 font-semibold mb-2">Yapılması gerekenler:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-600 dark:text-gray-400">
              <li>analytics.google.com → Admin → Property Settings → <b>Property ID</b>&apos;yi kopyala</li>
              <li>Seçenek 1: Servis hesabını <b>Viewer</b> olarak ekle</li>
              <li>Seçenek 2: Google Cloud Console → Credentials → <b>OAuth Client ID</b> oluştur</li>
              <li>Terminalde <b>npm run google:oauth</b> çalıştırıp kendi Google hesabınızla izin verin</li>
              <li>.env.local dosyasında <b>GOOGLE_OAUTH_CLIENT_ID</b> ve <b>GOOGLE_OAUTH_CLIENT_SECRET</b> alanlarını doldurun</li>
              <li><b>GA4_PROPERTY_ID=xxxxx</b> satırını koruyun</li>
              <li>Sunucuyu yeniden başlat</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const dailyData = data.daily.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }),
  }));

  const kpis = [
    { label: 'Toplam Kullanıcı', value: data.totals.users.toLocaleString('tr-TR'), icon: <Users size={18} />, color: '#FF6B2C' },
    { label: 'Yeni Kullanıcı', value: data.totals.newUsers.toLocaleString('tr-TR'), icon: <UserPlus size={18} />, color: '#3A86FF' },
    { label: 'Oturum', value: data.totals.sessions.toLocaleString('tr-TR'), icon: <MousePointerClick size={18} />, color: '#00C9A7' },
    { label: 'Sayfa Görüntüleme', value: data.totals.pageviews.toLocaleString('tr-TR'), icon: <Eye size={18} />, color: '#FBBF24' },
    { label: 'Ort. Oturum', value: formatDuration(data.totals.avgSessionDuration), icon: <Clock size={18} />, color: '#A78BFA' },
    { label: 'Bounce Rate', value: `%${(data.totals.bounceRate * 100).toFixed(1)}`, icon: <TrendingDown size={18} />, color: '#EF4444' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Site Analitiği</h1>
          <p className="text-sm text-gray-500 mt-1">Google Analytics 4 verileri</p>
        </div>
        <div className="flex rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {([['7', '7 Gün'], ['30', '30 Gün'], ['90', '90 Gün'], ['all', 'Tümü']] as [TimeRange, string][]).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setRange(val)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                range === val ? 'bg-[#FF6B2C] text-white' : 'bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${kpi.color}15`, color: kpi.color }}>
                {kpi.icon}
              </div>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{kpi.label}</span>
            </div>
            <p className="text-xl font-bold text-gray-900 dark:text-white font-display">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Günlük Trend */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Günlük Kullanıcı ve Oturum</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="usersGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF6B2C" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#FF6B2C" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="sessionsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3A86FF" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3A86FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="users" name="Kullanıcı" stroke="#FF6B2C" strokeWidth={2} fill="url(#usersGrad)" />
            <Area type="monotone" dataKey="sessions" name="Oturum" stroke="#3A86FF" strokeWidth={2} fill="url(#sessionsGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Günlük Sayfa Görüntüleme</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
            <Line type="monotone" dataKey="pageviews" name="Sayfa Görüntüleme" stroke="#00C9A7" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Sayfalar + Ülkeler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">En Çok Ziyaret Edilen Sayfalar</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-96 overflow-y-auto">
            {data.topPages.map((page, i) => (
              <div key={page.path + i} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{page.path}</p>
                  <p className="text-xs text-gray-500">Ort. süre: {formatDuration(page.avgDuration)}</p>
                </div>
                <span className="text-sm font-semibold text-[#FF6B2C] shrink-0">{page.views.toLocaleString('tr-TR')}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
            <Globe size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">En Çok Ziyaret Edilen Ülkeler</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-96 overflow-y-auto">
            {data.topCountries.map((c, i) => (
              <div key={c.country + i} className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{c.country || '(bilinmiyor)'}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#3A86FF]" style={{ width: `${c.percentage}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white w-12 text-right">{c.users.toLocaleString('tr-TR')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Kaynaklar + Cihazlar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Trafik Kaynakları</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {data.topSources.map((s, i) => (
              <div key={s.source + i} className="px-5 py-3 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{s.source}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">%{s.percentage}</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white w-14 text-right">{s.users.toLocaleString('tr-TR')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Cihaz Kategorileri</h3>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {data.devices.map((d) => (
              <div key={d.device} className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DeviceIcon device={d.device} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">{d.device}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-[#00C9A7]" style={{ width: `${d.percentage}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white w-12 text-right">%{d.percentage}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
