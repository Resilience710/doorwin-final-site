/** Website Overview — GA4 + Search Console birleşik özet */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users, Eye, MousePointerClick, Search, TrendingUp, TrendingDown,
  ArrowUpRight, Clock,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface GAData {
  totals: {
    users: number; newUsers: number; sessions: number; pageviews: number;
    avgSessionDuration: number; bounceRate: number;
  };
  daily: Array<{ date: string; users: number; sessions: number; pageviews: number }>;
  topPages: Array<{ path: string; views: number }>;
  topCountries: Array<{ country: string; users: number; percentage: number }>;
}

interface GSCData {
  totals: { clicks: number; impressions: number; ctr: number; position: number };
  daily: Array<{ date: string; clicks: number; impressions: number }>;
  topQueries: Array<{ query: string; clicks: number; impressions: number; position: number }>;
}

type TimeRange = '7' | '30' | '90' | 'all';

const RANGE_LABELS: Record<TimeRange, string> = {
  '7': 'son 7 gün',
  '30': 'son 30 gün',
  '90': 'son 90 gün',
  all: 'tüm zamanlar',
};

function getGaDays(range: TimeRange): number {
  if (range === 'all') return 3650;
  return parseInt(range, 10);
}

function getGscDays(range: TimeRange): number {
  if (range === 'all') return 480;
  return parseInt(range, 10);
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}dk ${r}sn`;
}

export default function WebsiteOverviewPage() {
  const [ga, setGa] = useState<GAData | null>(null);
  const [gsc, setGsc] = useState<GSCData | null>(null);
  const [gaError, setGaError] = useState<string | null>(null);
  const [gscError, setGscError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<TimeRange>('30');

  useEffect(() => {
    setLoading(true);
    setGaError(null);
    setGscError(null);
    Promise.all([
      fetch(`/api/admin/dashboard/site-analytics?days=${getGaDays(range)}`, { credentials: 'include' })
        .then((r) => r.json())
        .then((j) => { if (j.success) setGa(j.data); else setGaError(j.error); }),
      fetch(`/api/admin/dashboard/search-console?days=${getGscDays(range)}`, { credentials: 'include' })
        .then((r) => r.json())
        .then((j) => { if (j.success) setGsc(j.data); else setGscError(j.error); }),
    ]).finally(() => setLoading(false));
  }, [range]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-[#3A86FF] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Website Genel Bakış</h1>
          <p className="text-sm text-gray-500 mt-1">
            Analytics ve Search Console verileri — {RANGE_LABELS[range]}
            {range === 'all' ? ' (Search Console azami 16 ay)' : ''}
          </p>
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

      {/* GA4 KPI */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Google Analytics</h2>
          <Link href="/admin/dashboard/website/analytics" className="text-xs text-[#3A86FF] hover:underline flex items-center gap-1">
            Detay <ArrowUpRight size={12} />
          </Link>
        </div>
        {ga ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KPI label="Kullanıcı" value={ga.totals.users.toLocaleString('tr-TR')} icon={<Users size={16} />} color="#FF6B2C" />
            <KPI label="Yeni Kullanıcı" value={ga.totals.newUsers.toLocaleString('tr-TR')} icon={<Users size={16} />} color="#3A86FF" />
            <KPI label="Oturum" value={ga.totals.sessions.toLocaleString('tr-TR')} icon={<MousePointerClick size={16} />} color="#00C9A7" />
            <KPI label="Sayfa Görüntüleme" value={ga.totals.pageviews.toLocaleString('tr-TR')} icon={<Eye size={16} />} color="#FBBF24" />
            <KPI label="Ort. Süre" value={formatDuration(ga.totals.avgSessionDuration)} icon={<Clock size={16} />} color="#A78BFA" />
            <KPI label="Bounce Rate" value={`%${(ga.totals.bounceRate * 100).toFixed(1)}`} icon={<TrendingDown size={16} />} color="#EF4444" />
          </div>
        ) : (
          <ConfigCard
            title="Google Analytics Yapılandırılmamış"
            error={gaError ?? ''}
            steps={[
              'analytics.google.com → Admin → Property Settings',
              'Property ID\'yi kopyala',
              'Seçenek 1: Admin → Property Access Management → servis hesabını Viewer ekle',
              'Seçenek 2: OAuth Client ID oluştur, ardından npm run google:oauth çalıştır',
              '.env.local\'a GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET ve GA4_PROPERTY_ID ekle',
              'Sunucuyu yeniden başlat',
            ]}
          />
        )}
      </div>

      {/* GSC KPI */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Google Search Console</h2>
          <Link href="/admin/dashboard/website/search" className="text-xs text-[#3A86FF] hover:underline flex items-center gap-1">
            Detay <ArrowUpRight size={12} />
          </Link>
        </div>
        {gsc ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPI label="Tıklama" value={gsc.totals.clicks.toLocaleString('tr-TR')} icon={<MousePointerClick size={16} />} color="#3A86FF" />
            <KPI label="Gösterim" value={gsc.totals.impressions.toLocaleString('tr-TR')} icon={<Eye size={16} />} color="#FF6B2C" />
            <KPI label="CTR" value={`%${(gsc.totals.ctr * 100).toFixed(2)}`} icon={<TrendingUp size={16} />} color="#00C9A7" />
            <KPI label="Ort. Pozisyon" value={gsc.totals.position.toFixed(1)} icon={<Search size={16} />} color="#A78BFA" />
          </div>
        ) : (
          <ConfigCard
            title="Search Console Yapılandırılmamış"
            error={gscError ?? ''}
            steps={[
              'search.google.com/search-console → Siteni seç',
              'Ayarlar → Kullanıcılar ve izinler',
              'Seçenek 1: Servis hesabını property kullanıcılarına ekle',
              'Seçenek 2: OAuth Client ID oluştur, ardından npm run google:oauth çalıştır',
              '.env.local\'a GSC_SITE_URL=https://doorwin.app/ ekle',
              '(veya domain property kullanıyorsan: GSC_SITE_URL=sc-domain:doorwin.app)',
            ]}
          />
        )}
      </div>

      {/* Graphs Row */}
      {(ga || gsc) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {ga && ga.daily.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Günlük Kullanıcı</h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={ga.daily.map((d) => ({ ...d, label: new Date(d.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }) }))}>
                  <defs>
                    <linearGradient id="gaUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF6B2C" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#FF6B2C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                  <Area type="monotone" dataKey="users" name="Kullanıcı" stroke="#FF6B2C" strokeWidth={2} fill="url(#gaUsers)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {gsc && gsc.daily.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Arama Gösterim ve Tıklama</h3>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={gsc.daily.map((d) => ({ ...d, label: new Date(d.date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }) }))}>
                  <defs>
                    <linearGradient id="gscImp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3A86FF" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3A86FF" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gscClk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00C9A7" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00C9A7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB' }} />
                  <Area type="monotone" dataKey="impressions" name="Gösterim" stroke="#3A86FF" strokeWidth={2} fill="url(#gscImp)" />
                  <Area type="monotone" dataKey="clicks" name="Tıklama" stroke="#00C9A7" strokeWidth={2} fill="url(#gscClk)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {gsc && gsc.topQueries.length > 0 && (
          <TableCard
            title="En Çok Aranan Sorgular"
            href="/admin/dashboard/website/search"
            rows={gsc.topQueries.slice(0, 8).map((q) => ({
              left: q.query,
              leftSub: `Poz: ${q.position.toFixed(1)} • ${q.impressions.toLocaleString('tr-TR')} gösterim`,
              right: q.clicks.toLocaleString('tr-TR'),
              rightSub: 'tıklama',
            }))}
          />
        )}
        {ga && ga.topPages.length > 0 && (
          <TableCard
            title="En Çok Ziyaret Edilen Sayfalar"
            href="/admin/dashboard/website/analytics"
            rows={ga.topPages.slice(0, 8).map((p) => ({
              left: p.path,
              leftSub: 'sayfa',
              right: p.views.toLocaleString('tr-TR'),
              rightSub: 'görüntüleme',
            }))}
          />
        )}
      </div>
    </div>
  );
}

function KPI({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15`, color }}>
          {icon}
        </div>
        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-lg font-bold text-gray-900 dark:text-white font-display">{value}</p>
    </div>
  );
}

function ConfigCard({ title, error, steps }: { title: string; error: string; steps: string[] }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-xs text-red-500 mb-3">{error}</p>
      <ol className="text-xs text-gray-600 dark:text-gray-400 space-y-1 list-decimal list-inside">
        {steps.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s.replace(/<b>/g, '<b class="text-gray-900 dark:text-white">') }} />)}
      </ol>
    </div>
  );
}

function TableCard({
  title, href, rows,
}: {
  title: string;
  href: string;
  rows: Array<{ left: string; leftSub: string; right: string; rightSub: string }>;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
        <Link href={href} className="text-xs text-[#3A86FF] hover:underline flex items-center gap-1">
          Tümü <ArrowUpRight size={12} />
        </Link>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-gray-800">
        {rows.map((row, i) => (
          <div key={i} className="px-5 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{row.left}</p>
              <p className="text-xs text-gray-500 truncate">{row.leftSub}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-semibold text-[#FF6B2C]">{row.right}</p>
              <p className="text-xs text-gray-400">{row.rightSub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
