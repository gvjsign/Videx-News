import React, { useState, useRef } from 'react';
import {
  ShieldAlert,
  DollarSign,
  Tv,
  Activity,
  ImageIcon,
  Mic,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Zap,
  Search,
  TrendingUp,
} from 'lucide-react';
import { Channel, Video } from '../types';
import { AdminUsersTab } from './admin/AdminUsersTab';
import { AdminFinanceTab } from './admin/AdminFinanceTab';
import { AdminChannelsTab } from './admin/AdminChannelsTab';
import { AdminAuditTab } from './admin/AdminAuditTab';
import { AdminChannelBannersTab } from './admin/AdminChannelBannersTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';
import { FirebaseAnalyticsTab } from './FirebaseAnalyticsTab';
import { AdminSearchTrendsTab } from './admin/AdminSearchTrendsTab';

interface AdminOverviewPageProps {
  currentUser?: any;
  currentUserRole?: string;
  channels?: Channel[];
  videos?: Video[];
  initialTab?: AdminTab;
  onNavigate?: (page: string) => void;
  onSwitchVersion?: (version: 'admin' | 'user') => void;
  onSelectChannel?: (channelId: string) => void;
  onSelectVideo?: (video: Video) => void;
  onUpdateChannel?: (channel: Channel) => void;
  onDeleteVideo?: (videoId: string) => void;
  onToggleSubscribe?: (channelId: string) => void;
  onResetChannels?: () => void;
  onOpenCreateChannel?: () => void;
  onPerformSearch?: (query: string) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
}

export type AdminTab = 'users' | 'finance' | 'channels' | 'banners' | 'audit' | 'analytics' | 'insights' | 'trends' | 'settings';

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({
  currentUser,
  currentUserRole = 'chief_admin',
  channels = [],
  videos = [],
  initialTab = 'users',
  onNavigate,
  onSwitchVersion,
  onSelectChannel,
  onSelectVideo,
  onUpdateChannel,
  onOpenCreateChannel,
  onPerformSearch,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollNav = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const amount = direction === 'left' ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab);
    if (onNavigate) {
      const secMap: Record<AdminTab, string> = {
        users: 'admin-users',
        finance: 'admin-finance',
        channels: 'admin-channels',
        banners: 'admin-banners',
        audit: 'admin-audit',
        analytics: 'admin-analytics',
        trends: 'admin-trends',
        insights: 'admin-trends',
        settings: 'admin-settings',
      };
      onNavigate(secMap[tab] || 'admin-users');
    }
  };

  // Allow chief_admin and admin
  const isAuthorized = currentUserRole === 'chief_admin' || currentUserRole === 'admin';

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
        <div className="p-4 rounded-3xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 mb-4 border border-red-200 dark:border-red-800">
          <ShieldAlert className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">Access Restricted</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">
          The administrative console and financial controls require superuser credentials.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full px-2 sm:px-4 lg:px-6 py-4 animate-in fade-in duration-300 space-y-5">
      {/* Expanded Navigation Bar - All Admin Console Buttons in a Single Line */}
      <div className="relative w-full flex items-center bg-zinc-100/95 dark:bg-zinc-850/95 p-1.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs">
        <button
          type="button"
          onClick={() => scrollNav('left')}
          className="hidden md:flex items-center justify-center w-8 h-8 rounded-xl bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 shrink-0 transition-colors mr-1 cursor-pointer"
          title="Scroll Left"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollContainerRef}
          id="admin-console-navigation-bar"
          className="flex-1 flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth flex-nowrap [&::-webkit-scrollbar]:hidden"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <button
            id="btn-admin-tab-users"
            onClick={() => handleTabChange('users')}
            title="City Reporters"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'users'
                ? 'bg-transparent text-red-600 dark:text-red-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <Mic className="w-4 h-4 shrink-0 text-red-500" />
            <span>City Reporters</span>
          </button>

          <button
            id="btn-admin-tab-finance"
            onClick={() => handleTabChange('finance')}
            title="Finance & Payouts"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'finance'
                ? 'bg-transparent text-emerald-600 dark:text-emerald-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <DollarSign className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>Finance & Payouts</span>
            <span className="inline-flex px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-black shrink-0">
              ₹
            </span>
          </button>

          <button
            id="btn-admin-tab-channels"
            onClick={() => handleTabChange('channels')}
            title="District Channels"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'channels'
                ? 'bg-transparent text-blue-600 dark:text-blue-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <Tv className="w-4 h-4 shrink-0 text-blue-500" />
            <span>District Channels</span>
          </button>

          <button
            id="btn-admin-tab-banners"
            onClick={() => handleTabChange('banners')}
            title="Banners & Themes"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'banners'
                ? 'bg-transparent text-indigo-600 dark:text-indigo-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <ImageIcon className="w-4 h-4 shrink-0 text-indigo-500" />
            <span>Banners & Themes</span>
            <span className="inline-flex px-1.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-black shrink-0">
              100 HD
            </span>
          </button>

          <button
            id="btn-admin-tab-audit"
            onClick={() => handleTabChange('audit')}
            title="Audit Logs"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'audit'
                ? 'bg-transparent text-purple-600 dark:text-purple-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <Activity className="w-4 h-4 shrink-0 text-purple-500" />
            <span>Audit Logs</span>
          </button>

          <button
            id="btn-admin-tab-analytics"
            onClick={() => handleTabChange('analytics')}
            title="Firebase Analytics & Telemetry"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'analytics'
                ? 'bg-transparent text-orange-600 dark:text-orange-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <Zap className="w-4 h-4 shrink-0 text-orange-500" />
            <span>Firebase Analytics</span>
            <span className="inline-flex px-1.5 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black shrink-0 animate-pulse">
              Live
            </span>
          </button>

          <button
            id="btn-admin-tab-trends"
            onClick={() => handleTabChange('trends')}
            title="Search Trends & Popular News Topics"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'trends' || activeTab === 'insights'
                ? 'bg-transparent text-cyan-600 dark:text-cyan-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0 text-cyan-500" />
            <span>Search Trends</span>
            <span className="inline-flex px-1.5 py-0.5 rounded-full bg-cyan-600 text-white text-[10px] font-black shrink-0">
              Recharts
            </span>
          </button>

          <button
            id="tab-admin-settings"
            onClick={() => handleTabChange('settings')}
            title="Settings"
            className={`flex-1 shrink-0 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer select-none whitespace-nowrap text-center ${
              activeTab === 'settings'
                ? 'bg-transparent text-rose-600 dark:text-rose-400 font-black'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-white/10 dark:hover:bg-zinc-700/20'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0 text-rose-500" />
            <span>Settings</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => scrollNav('right')}
          className="hidden md:flex items-center justify-center w-8 h-8 rounded-xl bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 shrink-0 transition-colors ml-1 cursor-pointer"
          title="Scroll Right"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-4 sm:p-6 min-h-[550px]">
        {activeTab === 'users' && (
          <AdminUsersTab channels={channels} />
        )}

        {activeTab === 'finance' && (
          <AdminFinanceTab channels={channels} />
        )}

        {activeTab === 'channels' && (
          <AdminChannelsTab
            channels={channels}
            onSelectChannel={onSelectChannel}
            onUpdateChannel={onUpdateChannel}
            onOpenCreateChannel={onOpenCreateChannel}
          />
        )}

        {activeTab === 'banners' && (
          <AdminChannelBannersTab
            channels={channels}
            onSelectChannel={onSelectChannel}
            onUpdateChannel={onUpdateChannel}
          />
        )}

        {activeTab === 'audit' && (
          <AdminAuditTab />
        )}

        {activeTab === 'analytics' && (
          <FirebaseAnalyticsTab />
        )}

        {(activeTab === 'trends' || activeTab === 'insights') && (
          <AdminSearchTrendsTab
            onPerformSearch={onPerformSearch}
            onNavigate={onNavigate}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsTab currentUser={currentUser} />
        )}
      </div>
    </div>
  );
};
