/** Notification center component */
'use client';

import { useState } from 'react';
import { Bell, Check, Trash2, TrendingUp, TrendingDown, AlertTriangle, Star, Award, Activity } from 'lucide-react';
import type { Notification, NotificationType } from '@/types/analytics';

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case 'DOWNLOAD_SPIKE': return <TrendingUp size={16} className="text-emerald-500" />;
    case 'REVENUE_SPIKE': return <TrendingUp size={16} className="text-blue-500" />;
    case 'RATING_DROP': return <TrendingDown size={16} className="text-red-500" />;
    case 'BAD_REVIEW': return <Star size={16} className="text-yellow-500" />;
    case 'MILESTONE': return <Award size={16} className="text-purple-500" />;
    case 'ANOMALY': return <AlertTriangle size={16} className="text-orange-500" />;
    default: return <Activity size={16} className="text-gray-500" />;
  }
}

export default function NotificationCenter({ notifications, onMarkRead, onMarkAllRead, onDelete }: NotificationCenterProps) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Bildirimler</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-0.5 bg-[#FF6B2C]/10 text-[#FF6B2C] text-xs font-semibold rounded-full">{unreadCount}</span>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead} className="text-xs text-[#3A86FF] hover:underline font-medium">
            Tümünü okundu işaretle
          </button>
        )}
      </div>

      <div className="divide-y divide-gray-50 dark:divide-gray-800 max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="px-5 py-8 text-center text-sm text-gray-400">Henüz bildirim yok.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`px-5 py-3 flex items-start gap-3 transition-colors ${!n.isRead ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'}`}
            >
              <div className="mt-0.5">{getNotificationIcon(n.type)}</div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                  {n.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(n.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!n.isRead && (
                  <button onClick={() => onMarkRead(n.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800" title="Okundu işaretle">
                    <Check size={14} className="text-gray-400" />
                  </button>
                )}
                <button onClick={() => onDelete(n.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20" title="Sil">
                  <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
