/** Notification preferences settings component — backed by Supabase */
"use client";

import { useEffect, useState } from "react";
import { Bell, TrendingUp, TrendingDown, AlertTriangle, Star, Award, Save, Mail } from "lucide-react";
import { publicEnv } from "@/lib/env";
import type { NotificationType } from "@/types/analytics";
import toast from "react-hot-toast";

interface NotificationSetting {
  type: NotificationType;
  label: string;
  description: string;
  enabled: boolean;
  threshold: number | null;
}

const iconFor: Record<NotificationType, React.ReactNode> = {
  DOWNLOAD_SPIKE: <TrendingUp size={18} className="text-emerald-500" />,
  REVENUE_SPIKE: <TrendingUp size={18} className="text-blue-500" />,
  RATING_DROP: <TrendingDown size={18} className="text-red-500" />,
  BAD_REVIEW: <Star size={18} className="text-yellow-500" />,
  MILESTONE: <Award size={18} className="text-purple-500" />,
  ANOMALY: <AlertTriangle size={18} className="text-orange-500" />,
};

const defaultSettings: NotificationSetting[] = [
  { type: "DOWNLOAD_SPIKE", label: "İndirme Artışı", description: "Günlük indirmeler önemli ölçüde arttığında uyar", enabled: true, threshold: 20 },
  { type: "REVENUE_SPIKE", label: "Gelir Artışı", description: "Günlük gelir önemli ölçüde arttığında uyar", enabled: true, threshold: 25 },
  { type: "RATING_DROP", label: "Puan Düşüşü", description: "Ortalama puan eşik değerinin altına düştüğünde uyar", enabled: true, threshold: 4.0 },
  { type: "BAD_REVIEW", label: "Olumsuz Yorum", description: "1-2 yıldızlı yorum yapıldığında uyar", enabled: true, threshold: null },
  { type: "MILESTONE", label: "Hedefe Ulaşıldı", description: "İndirme hedefine ulaşıldığında uyar", enabled: true, threshold: null },
  { type: "ANOMALY", label: "Anormallik Tespiti", description: "Beklenmedik düşüş veya artışlarda uyar", enabled: false, threshold: 30 },
];

export default function NotificationSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load from Supabase on mount
  useEffect(() => {
    fetch("/api/admin/dashboard/notification-settings", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.settings) && data.settings.length > 0) {
          // Merge with defaults so new notification types show up
          setSettings((prev) =>
            prev.map((d) => {
              const stored = data.settings.find((s: NotificationSetting) => s.type === d.type);
              return stored ? { ...d, ...stored } : d;
            })
          );
        }
        if (typeof data?.email_enabled === "boolean") setEmailEnabled(data.email_enabled);
        if (typeof data?.email_address === "string") setEmailAddress(data.email_address);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const toggle = (type: NotificationType) => {
    setSettings((prev) => prev.map((s) => (s.type === type ? { ...s, enabled: !s.enabled } : s)));
  };

  const updateThreshold = (type: NotificationType, value: number | null) => {
    setSettings((prev) => prev.map((s) => (s.type === type ? { ...s, threshold: value } : s)));
  };

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/dashboard/notification-settings", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings,
          email_enabled: emailEnabled,
          email_address: emailAddress,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Kaydedilemedi");
      } else {
        toast.success("Bildirim ayarları kaydedildi");
      }
    } catch {
      toast.error("Ağ hatası");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8 text-center text-sm text-gray-400">
        Yükleniyor...
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Bildirim Tercihleri</h3>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FF6B2C] text-white text-sm font-medium hover:bg-[#E85A1E] transition-colors disabled:opacity-50"
        >
          <Save size={14} /> {saving ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>

      {/* Email delivery section */}
      <div className="px-5 py-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-3">
          <Mail size={16} className="text-gray-500" />
          <span className="text-sm font-semibold text-gray-900 dark:text-white">E-posta Teslimi</span>
          <button
            onClick={() => setEmailEnabled(!emailEnabled)}
            className={`ml-auto relative w-10 h-6 rounded-full transition-colors ${emailEnabled ? "bg-[#FF6B2C]" : "bg-gray-300 dark:bg-gray-700"}`}
            aria-label="Toggle email delivery"
          >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${emailEnabled ? "left-[18px]" : "left-0.5"}`} />
          </button>
        </div>
        {emailEnabled && (
          <input
            type="email"
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            placeholder="E-posta adresi"
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
          />
        )}
        {emailEnabled && !publicEnv.resendConfigured && (
          <p className="text-xs text-gray-400 mt-2">
            Not: E-posta gönderimi aktif olması için sunucuda <code>RESEND_API_KEY</code> ayarlanmalıdır.
          </p>
        )}
      </div>

      <div className="divide-y divide-gray-50 dark:divide-gray-800">
        {settings.map((s) => (
          <div key={s.type} className="px-5 py-4 flex items-center gap-4">
            <div className="shrink-0">{iconFor[s.type]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{s.label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.description}</p>
            </div>
            {s.threshold !== null && (
              <div className="shrink-0 flex items-center gap-1">
                <span className="text-xs text-gray-400">Eşik:</span>
                <input
                  type="number"
                  value={s.threshold ?? ""}
                  onChange={(e) => updateThreshold(s.type, e.target.value ? parseFloat(e.target.value) : null)}
                  className="w-16 px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-center"
                  disabled={!s.enabled}
                />
                <span className="text-xs text-gray-400">%</span>
              </div>
            )}
            <button
              onClick={() => toggle(s.type)}
              className={`relative w-10 h-6 rounded-full transition-colors ${s.enabled ? "bg-[#FF6B2C]" : "bg-gray-300 dark:bg-gray-700"}`}
            >
              <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${s.enabled ? "left-[18px]" : "left-0.5"}`} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
