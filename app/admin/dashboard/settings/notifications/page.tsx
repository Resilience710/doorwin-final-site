/** Notification settings page */
'use client';

import { useState, useCallback, useEffect } from 'react';
import NotificationCenter from '@/components/dashboard/NotificationCenter';
import NotificationSettings from '@/components/dashboard/NotificationSettings';
import type { Notification } from '@/types/analytics';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    fetch('/api/admin/dashboard/notifications')
      .then((res) => res.json())
      .then((json) => { if (json.success) setNotifications(json.data); })
      .catch(() => {});
  }, []);

  const handleMarkRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const handleDelete = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-display">Bildirimler</h1>
        <p className="text-sm text-gray-500 mt-1">Uyarıları ve bildirim tercihlerini yönetin</p>
      </div>

      <NotificationCenter
        notifications={notifications}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
        onDelete={handleDelete}
      />

      <NotificationSettings />
    </div>
  );
}
