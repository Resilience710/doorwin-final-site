/** Dashboard sidebar navigasyon — App/Website mode toggle ile */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Download,
  DollarSign,
  Star,
  TrendingUp,
  Globe,
  Search,
  BarChart3,
  Bell,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Smartphone,
} from 'lucide-react';
import { useDashboardMode } from './DashboardModeContext';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const appNavItems: NavItem[] = [
  { label: 'Genel Bakış', href: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
  { label: 'İndirmeler', href: '/admin/dashboard/downloads', icon: <Download size={20} /> },
  { label: 'Gelir', href: '/admin/dashboard/revenue', icon: <DollarSign size={20} /> },
  { label: 'Yorumlar', href: '/admin/dashboard/reviews', icon: <Star size={20} /> },
  { label: 'Büyüme', href: '/admin/dashboard/growth', icon: <TrendingUp size={20} /> },
];

const websiteNavItems: NavItem[] = [
  { label: 'Genel Bakış', href: '/admin/dashboard/website', icon: <LayoutDashboard size={20} /> },
  { label: 'Site Analitiği', href: '/admin/dashboard/website/analytics', icon: <BarChart3 size={20} /> },
  { label: 'Arama Konsolu', href: '/admin/dashboard/website/search', icon: <Search size={20} /> },
];

const bottomNavItems: NavItem[] = [
  { label: 'Bildirimler', href: '/admin/dashboard/settings/notifications', icon: <Bell size={20} /> },
  { label: 'Kullanıcılar', href: '/admin/dashboard/settings/users', icon: <Users size={20} /> },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { mode, setMode } = useDashboardMode();

  const mainNavItems = mode === 'app' ? appNavItems : websiteNavItems;

  const isActive = (href: string) => {
    if (href === '/admin/dashboard') return pathname === href;
    if (href === '/admin/dashboard/website') return pathname === href;
    return pathname.startsWith(href);
  };

  const handleModeSwitch = (newMode: 'app' | 'website') => {
    setMode(newMode);
    // Mode değişince ilgili overview'a git
    const target = newMode === 'app' ? '/admin/dashboard' : '/admin/dashboard/website';
    router.push(target);
  };

  const navLink = (item: NavItem) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={onMobileClose}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
        ${isActive(item.href)
          ? 'bg-[#FF6B2C] text-white shadow-md'
          : 'text-gray-300 hover:bg-white/10 hover:text-white'
        }
        ${collapsed ? 'justify-center' : ''}
      `}
      title={collapsed ? item.label : undefined}
    >
      {item.icon}
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'} px-4 py-5 border-b border-white/10`}>
        {!collapsed && (
          <Link href={mode === 'app' ? '/admin/dashboard' : '/admin/dashboard/website'} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FF6B2C] flex items-center justify-center text-white font-bold text-sm">D</div>
            <span className="text-white font-display font-bold text-lg">Doorwin</span>
          </Link>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-[#FF6B2C] flex items-center justify-center text-white font-bold text-sm">D</div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-white/10 text-gray-400 hover:text-white hover:bg-white/20 transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Mode Toggle */}
      {!collapsed ? (
        <div className="px-3 pt-4">
          <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
            <button
              onClick={() => handleModeSwitch('app')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === 'app'
                  ? 'bg-[#FF6B2C] text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Smartphone size={14} />
              Uygulama
            </button>
            <button
              onClick={() => handleModeSwitch('website')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                mode === 'website'
                  ? 'bg-[#3A86FF] text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe size={14} />
              Website
            </button>
          </div>
        </div>
      ) : (
        <div className="px-3 pt-4 space-y-1">
          <button
            onClick={() => handleModeSwitch('app')}
            className={`w-full p-2 rounded-lg flex items-center justify-center transition-colors ${
              mode === 'app' ? 'bg-[#FF6B2C] text-white' : 'text-gray-400 hover:bg-white/10'
            }`}
            title="Uygulama"
          >
            <Smartphone size={16} />
          </button>
          <button
            onClick={() => handleModeSwitch('website')}
            className={`w-full p-2 rounded-lg flex items-center justify-center transition-colors ${
              mode === 'website' ? 'bg-[#3A86FF] text-white' : 'text-gray-400 hover:bg-white/10'
            }`}
            title="Website"
          >
            <Globe size={16} />
          </button>
        </div>
      )}

      {/* Main Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className={`text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 ${collapsed ? 'text-center' : 'px-3'}`}>
          {collapsed ? '...' : mode === 'app' ? 'Mobil Uygulama' : 'Web Sitesi'}
        </div>
        {mainNavItems.map(navLink)}
      </nav>

      {/* Bottom Nav */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        {bottomNavItems.map(navLink)}
        <button
          onClick={() => { sessionStorage.removeItem('dashboard_auth'); window.location.reload(); }}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={20} />
          {!collapsed && <span>Çıkış</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onMobileClose} />
      )}
      <aside
        className={`fixed top-0 left-0 h-full z-50 bg-[#0D1B2A] transform transition-transform duration-300 lg:hidden w-64
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <button onClick={onMobileClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X size={20} />
        </button>
        {sidebarContent}
      </aside>
      <aside className={`hidden lg:flex flex-col bg-[#0D1B2A] h-screen sticky top-0 transition-all duration-300 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
        {sidebarContent}
      </aside>
    </>
  );
}
