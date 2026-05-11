/** Dashboard üst bar — bildirimler ve kullanıcı menüsü */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, Bell, RefreshCw, User, LogOut, ChevronDown, Database } from 'lucide-react';
import type { Notification, DataFreshness } from '@/types/analytics';
import toast from 'react-hot-toast';
import FreshnessBadge from './FreshnessBadge';

interface TopBarProps {
  onMenuClick: () => void;
  notifications: Notification[];
  lastUpdated: string;
  onRefresh: () => void;
  freshness?: DataFreshness | null;
}

export default function TopBar({ onMenuClick, notifications, lastUpdated, onRefresh, freshness }: TopBarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleForceSync = async () => {
    if (syncing) return;
    setSyncing(true);
    const toastId = toast.loading('Verileri yeniden çekiyorum... (30-60 saniye)');
    try {
      const res = await fetch('/api/admin/sync?force=1', { method: 'POST', credentials: 'include' });
      const json = await res.json();
      if (json.status === 'completed') {
        toast.success(`${json.recordsSynced} kayıt senkronize edildi`, { id: toastId });
        onRefresh();
      } else {
        toast.error(`Senkronizasyon başarısız: ${json.error ?? 'bilinmeyen hata'}`, { id: toastId });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bağlantı hatası', { id: toastId });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 lg:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
          <Menu size={20} />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <span>Yönetim</span>
          <span>/</span>
          <span className="text-gray-900 dark:text-white font-medium">Panel</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {freshness && (
          <div className="hidden md:block">
            <FreshnessBadge freshness={freshness} />
          </div>
        )}

        <span className="hidden lg:block text-xs text-gray-400 mr-2">
          Güncelleme: {lastUpdated}
        </span>

        <Link
          href="/admin"
          className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#3A86FF]/10 text-[#3A86FF] hover:bg-[#3A86FF]/20 text-xs font-semibold transition-colors"
          title="Blog yazma paneline git"
        >
          Blog Yazma
        </Link>

        <button onClick={handleRefresh} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" title="Sayfayı yenile">
          <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
        </button>

        <button
          onClick={handleForceSync}
          disabled={syncing}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FF6B2C]/10 text-[#FF6B2C] hover:bg-[#FF6B2C]/20 text-xs font-semibold transition-colors disabled:opacity-50"
          title="App Store + Google Play verilerini yeniden çek"
        >
          <Database size={14} className={syncing ? 'animate-pulse' : ''} />
          {syncing ? 'Senkronize...' : 'Verileri Yenile'}
        </button>

        <div className="relative">
          <button
            onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }}
            className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#FF6B2C] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Bildirimler</h3>
                {unreadCount > 0 && (
                  <span className="text-xs bg-[#FF6B2C]/10 text-[#FF6B2C] px-2 py-0.5 rounded-full font-medium">{unreadCount} yeni</span>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-gray-400">Bildirim yok</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${!n.isRead ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}>
                      <div className="flex items-start gap-2">
                        {!n.isRead && <div className="w-2 h-2 rounded-full bg-[#3A86FF] mt-1.5 flex-shrink-0" />}
                        <div className={!n.isRead ? '' : 'ml-4'}>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{n.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(n.createdAt).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#FF6B2C] flex items-center justify-center text-white text-sm font-bold">A</div>
            <ChevronDown size={14} className="text-gray-400 hidden sm:block" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden py-1">
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                <p className="text-sm font-medium text-gray-900 dark:text-white">Yönetici</p>
                <p className="text-xs text-gray-500">admin@doorwin.app</p>
              </div>
              <a href="/admin/dashboard/settings/users" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                <User size={16} /> Kullanıcılar
              </a>
              <a href="/admin/dashboard/settings/notifications" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                <Bell size={16} /> Bildirimler
              </a>
              <button
                onClick={() => { sessionStorage.removeItem('dashboard_auth'); window.location.reload(); }}
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 w-full"
              >
                <LogOut size={16} /> Çıkış Yap
              </button>
            </div>
          )}
        </div>
      </div>

      {(showNotifications || showUserMenu) && (
        <div className="fixed inset-0 z-[-1]" onClick={() => { setShowNotifications(false); setShowUserMenu(false); }} />
      )}
    </header>
  );
}
