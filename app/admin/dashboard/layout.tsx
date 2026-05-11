/** Dashboard layout — Supabase Auth gate + sidebar + topbar + filters */
"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/dashboard/Sidebar";
import TopBar from "@/components/dashboard/TopBar";
import FilterBar from "@/components/dashboard/filters/FilterBar";
import { FilterProvider } from "@/components/dashboard/filters/FilterContext";
import { DashboardModeProvider } from "@/components/dashboard/DashboardModeContext";
import { useAnalytics } from "@/lib/hooks/useAnalytics";
import { Toaster } from "react-hot-toast";
import { Lock, Eye, EyeOff } from "lucide-react";

// ─── Login Screen ─────────────────────────────────────────────────

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        onLogin();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "E-posta veya şifre hatalı");
      }
    } catch {
      setError("Bağlantı hatası");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D1B2A] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#FF6B2C] flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">D</div>
          <h1 className="text-2xl font-bold text-white font-display">Doorwin Analytics</h1>
          <p className="text-sm text-gray-400 mt-1">Devam etmek için giriş yapın</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">E-posta</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#FF6B2C] transition-colors"
                placeholder="admin@doorwin.app"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Şifre</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-[#FF6B2C] transition-colors pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#E85A1E] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Lock size={14} />
                  Giriş Yap
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Dashboard Inner ──────────────────────────────────────────────

function DashboardInner({
  children,
  onUnauthorized,
}: {
  children: React.ReactNode;
  onUnauthorized: () => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { notifications, refresh, loading, error, freshness } = useAnalytics();
  const [refreshKey, setRefreshKey] = useState(0);
  const pathname = usePathname();
  const showGlobalFilters = !pathname.startsWith('/admin/dashboard/website');

  // If analytics call returns 401, send user back to login.
  useEffect(() => {
    if (error && error.includes("401")) {
      onUnauthorized();
    }
  }, [error, onUnauthorized]);

  const lastUpdated = loading ? "yükleniyor..." : "az önce";

  const handleRefresh = useCallback(() => {
    refresh();
    setRefreshKey((k) => k + 1);
  }, [refresh]);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onMenuClick={() => setMobileMenuOpen(true)}
          notifications={notifications}
          lastUpdated={lastUpdated}
          onRefresh={handleRefresh}
          freshness={freshness}
        />

        {showGlobalFilters && (
          <div className="px-4 lg:px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <FilterBar />
          </div>
        )}

        <main className="flex-1 px-4 lg:px-6 py-6" key={refreshKey}>
          {children}
        </main>
      </div>
    </div>
  );
}

// ─── Layout with server-verified auth gate ────────────────────────

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  // null = checking, true = authed, false = show login
  const [authState, setAuthState] = useState<null | boolean>(null);

  const verifyAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth/verify", {
        credentials: "include",
        cache: "no-store",
      });
      setAuthState(res.ok);
    } catch {
      setAuthState(false);
    }
  }, []);

  useEffect(() => {
    verifyAuth();
  }, [verifyAuth]);

  if (authState === null) {
    return (
      <div className="min-h-screen bg-[#0D1B2A] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/30 border-t-[#FF6B2C] rounded-full animate-spin" />
      </div>
    );
  }

  if (authState === false) {
    return <LoginScreen onLogin={() => setAuthState(true)} />;
  }

  return (
    <DashboardModeProvider>
      <FilterProvider>
        <DashboardInner onUnauthorized={() => setAuthState(false)}>
          {children}
        </DashboardInner>
        <Toaster position="top-right" />
      </FilterProvider>
    </DashboardModeProvider>
  );
}
