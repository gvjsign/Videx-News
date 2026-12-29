import React, { useState, useEffect, useMemo } from 'react';
import {
  ImageIcon,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Radio,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
  Zap,
  Sliders,
  Eye,
  SlidersHorizontal,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Copy,
  TrendingUp,
} from 'lucide-react';
import { AdminBannerConfig, Channel } from '../../types';
import { getStoredGlobalSettings, SETTINGS_STORAGE_KEY, recordAuditLog } from './AdminSettingsTab';

export const ADMIN_BANNERS_STORAGE_KEY = 'videx_admin_banner_configs';
export const PROMOTIONAL_BANNERS_STORAGE_KEY = 'videx_active_promotional_banners';

export const DEFAULT_ADMIN_BANNERS: AdminBannerConfig[] = [
  {
    id: 'banner-promo-1',
    title: 'Andhra Pradesh 26 District Broadcast Hub & Live News Network',
    imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/channels/ap-state-news',
    isActive: true,
    category: 'District',
    priority: 1,
    syncToTicker: true,
    tickerHeadline: 'AP State News Network: 26 District desks broadcasting 24/7 on Videx Network',
    createdAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 'banner-promo-2',
    title: 'Videx Mobile Live Stream & 4K News Telecast App Available Now',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/downloads/mobile-app',
    isActive: true,
    category: 'Promotional',
    priority: 2,
    syncToTicker: true,
    tickerHeadline: 'Download Videx Mobile 4K App for instant local news and election dispatches',
    createdAt: '2026-10-02T12:30:00.000Z',
  },
  {
    id: 'banner-promo-3',
    title: 'Visakhapatnam Deepwater Marine Corridor & IT Summit 2026',
    imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/specials/vizag-corridor-summit',
    isActive: true,
    category: 'Sponsor',
    priority: 3,
    syncToTicker: false,
    tickerHeadline: 'Vizag Global Tech Summit: Marine logistics & IT corridor exhibition starts tomorrow',
    createdAt: '2026-10-03T09:15:00.000Z',
  },
  {
    id: 'banner-promo-4',
    title: '24/7 AI Deepfake Verification & Citizen Fact-Check Portal',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/fact-check',
    isActive: true,
    category: 'Emergency',
    priority: 4,
    syncToTicker: true,
    tickerHeadline: 'AI Fact-Check Portal: Verify viral video provenance with authenticated watermarking',
    createdAt: '2026-10-04T14:45:00.000Z',
  },
  {
    id: 'banner-promo-5',
    title: 'Godavari Agri-Tech & Delta Irrigation Modernization Bulletin',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/agriculture/godavari-delta',
    isActive: false,
    category: 'Promotional',
    priority: 5,
    syncToTicker: false,
    tickerHeadline: 'Godavari Delta: Modern irrigation automation upgrades completed for 250 mandals',
    createdAt: '2026-10-05T08:00:00.000Z',
  },
];

interface AdminBannerManagementProps {
  channels?: Channel[];
  onNavigate?: (section: any) => void;
  onShowToast?: (msg: string) => void;
}

export const AdminBannerManagement: React.FC<AdminBannerManagementProps> = ({
  channels = [],
  onNavigate,
  onShowToast,
}) => {
  // 1. Banner configurations state (localStorage backed)
  const [banners, setBanners] = useState<AdminBannerConfig[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(ADMIN_BANNERS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.warn('Error reading admin banners from localStorage:', e);
      }
    }
    return DEFAULT_ADMIN_BANNERS;
  });

  // 2. Global settings state for User Settings Banner Management master toggle
  const [userSettingsBannerEnabled, setUserSettingsBannerEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const global = getStoredGlobalSettings();
        return global.userSettingsBannerManagementEnabled ?? true;
      } catch {}
    }
    return true;
  });

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'ticker'>('all');

  // Modal states for Create / Edit
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdminBannerConfig | null>(null);
  const [previewingBanner, setPreviewingBanner] = useState<AdminBannerConfig | null>(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formTargetUrl, setFormTargetUrl] = useState('');
  const [formCategory, setFormCategory] = useState<AdminBannerConfig['category']>('Promotional');
  const [formPriority, setFormPriority] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [formSyncToTicker, setFormSyncToTicker] = useState<boolean>(true);
  const [formTickerHeadline, setFormTickerHeadline] = useState('');

  const toast = (msg: string) => {
    if (onShowToast) {
      onShowToast(msg);
    }
  };

  // Sync banner configurations with Global Ticker and Promotional storage
  const syncBannersWithTickerAndStorage = (updatedList: AdminBannerConfig[]) => {
    try {
      localStorage.setItem(ADMIN_BANNERS_STORAGE_KEY, JSON.stringify(updatedList));

      // 1. Extract active promotional banners for global placement
      const activePromos = updatedList.filter((b) => b.isActive);
      localStorage.setItem(PROMOTIONAL_BANNERS_STORAGE_KEY, JSON.stringify(activePromos));

      // 2. Sync to Global Ticker (customAnnouncements) in GlobalAppSettings
      const global = getStoredGlobalSettings();
      const existingAnnouncements = global.customAnnouncements || [];

      // Remove previous admin banner ticker items
      const nonBannerAnnouncements = existingAnnouncements.filter(
        (item) => !item.id.startsWith('admin-banner-ticker-')
      );

      // Create new ticker items from active banners that have syncToTicker enabled
      const newTickerItems = updatedList
        .filter((b) => b.isActive && b.syncToTicker)
        .map((b) => ({
          id: `admin-banner-ticker-${b.id}`,
          headline: b.tickerHeadline?.trim() || b.title,
          category: b.category,
          timestamp: 'Live Promo',
          urgency: (b.category === 'Emergency' ? 'critical' : 'trending') as any,
          url: b.targetUrl,
        }));

      const combinedAnnouncements = [...newTickerItems, ...nonBannerAnnouncements];
      const updatedGlobal = {
        ...global,
        customAnnouncements: combinedAnnouncements,
        lastUpdatedAt: new Date().toISOString(),
      };

      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedGlobal));
      window.dispatchEvent(
        new CustomEvent('videx_global_settings_changed', { detail: updatedGlobal })
      );
      window.dispatchEvent(
        new CustomEvent('videx_admin_banners_updated', { detail: updatedList })
      );
    } catch (e) {
      console.error('Error syncing admin banners with ticker/storage:', e);
    }
  };

  // Master Admin Switch: Toggle whether User Settings allows channel banner management
  const handleToggleUserSettingsBannerControl = (enabled: boolean) => {
    setUserSettingsBannerEnabled(enabled);
    try {
      const global = getStoredGlobalSettings();
      const updatedGlobal = {
        ...global,
        userSettingsBannerManagementEnabled: enabled,
        lastUpdatedAt: new Date().toISOString(),
      };
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedGlobal));
      window.dispatchEvent(
        new CustomEvent('videx_global_settings_changed', { detail: updatedGlobal })
      );
      recordAuditLog(
        'TOGGLE_USER_SETTINGS_BANNERS',
        'User Settings Banner Management',
        `Admin toggled User Settings Channel Banner Management to: ${enabled ? 'ENABLED' : 'DISABLED'}`
      );
      toast(
        enabled
          ? '✓ Channel Banner Management & 1-minute rotation queue is now ENABLED in User Settings'
          : '⚠️ Channel Banner Management in User Settings is now RESTRICTED by Admin Control'
      );
    } catch (e) {
      console.error('Error updating user settings banner control:', e);
    }
  };

  // Toggle active status for single banner
  const handleToggleActive = (id: string) => {
    const nextList = banners.map((b) => {
      if (b.id === id) {
        return { ...b, isActive: !b.isActive };
      }
      return b;
    });
    setBanners(nextList);
    syncBannersWithTickerAndStorage(nextList);
    const target = nextList.find((b) => b.id === id);
    toast(`Banner "${target?.title.slice(0, 30)}..." is now ${target?.isActive ? 'ACTIVE' : 'INACTIVE'}`);
  };

  // Toggle sync to ticker for single banner
  const handleToggleSyncToTicker = (id: string) => {
    const nextList = banners.map((b) => {
      if (b.id === id) {
        return { ...b, syncToTicker: !b.syncToTicker };
      }
      return b;
    });
    setBanners(nextList);
    syncBannersWithTickerAndStorage(nextList);
    const target = nextList.find((b) => b.id === id);
    toast(
      target?.syncToTicker
        ? `✓ Synced banner headline to live breaking news ticker!`
        : `Removed banner headline from breaking news ticker.`
    );
  };

  // Delete banner
  const handleDelete = (id: string) => {
    const target = banners.find((b) => b.id === id);
    if (!window.confirm(`Are you sure you want to delete banner "${target?.title}"?`)) return;
    const nextList = banners.filter((b) => b.id !== id);
    setBanners(nextList);
    syncBannersWithTickerAndStorage(nextList);
    toast('Banner configuration deleted successfully.');
  };

  // Reset to verified default banners
  const handleResetToDefaults = () => {
    if (window.confirm('Reset all banner configurations to default broadcast presets?')) {
      setBanners(DEFAULT_ADMIN_BANNERS);
      syncBannersWithTickerAndStorage(DEFAULT_ADMIN_BANNERS);
      toast('Reset banners to verified system presets.');
    }
  };

  // Open Create Modal
  const openCreateModal = () => {
    setFormTitle('');
    setFormImageUrl('');
    setFormTargetUrl('');
    setFormCategory('Promotional');
    setFormPriority(banners.length + 1);
    setFormIsActive(true);
    setFormSyncToTicker(true);
    setFormTickerHeadline('');
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (banner: AdminBannerConfig) => {
    setEditingBanner(banner);
    setFormTitle(banner.title);
    setFormImageUrl(banner.imageUrl);
    setFormTargetUrl(banner.targetUrl);
    setFormCategory(banner.category);
    setFormPriority(banner.priority || 1);
    setFormIsActive(banner.isActive);
    setFormSyncToTicker(banner.syncToTicker ?? true);
    setFormTickerHeadline(banner.tickerHeadline || banner.title);
  };

  // Save new banner
  const handleSaveNewBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formImageUrl.trim() || !formTargetUrl.trim()) {
      alert('Please fill in Title, Image URL, and Target URL.');
      return;
    }

    const newBanner: AdminBannerConfig = {
      id: `banner-${Date.now()}`,
      title: formTitle.trim(),
      imageUrl: formImageUrl.trim(),
      targetUrl: formTargetUrl.trim(),
      isActive: formIsActive,
      category: formCategory,
      priority: formPriority,
      syncToTicker: formSyncToTicker,
      tickerHeadline: formTickerHeadline.trim() || formTitle.trim(),
      createdAt: new Date().toISOString(),
    };

    const nextList = [newBanner, ...banners];
    setBanners(nextList);
    syncBannersWithTickerAndStorage(nextList);
    setIsCreateModalOpen(false);
    toast(`✓ Created and published banner: "${newBanner.title}"`);
  };

  // Save edited banner
  const handleSaveEditedBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner) return;
    if (!formTitle.trim() || !formImageUrl.trim() || !formTargetUrl.trim()) {
      alert('Please fill in Title, Image URL, and Target URL.');
      return;
    }

    const nextList = banners.map((b) => {
      if (b.id === editingBanner.id) {
        return {
          ...b,
          title: formTitle.trim(),
          imageUrl: formImageUrl.trim(),
          targetUrl: formTargetUrl.trim(),
          category: formCategory,
          priority: formPriority,
          isActive: formIsActive,
          syncToTicker: formSyncToTicker,
          tickerHeadline: formTickerHeadline.trim() || formTitle.trim(),
        };
      }
      return b;
    });

    setBanners(nextList);
    syncBannersWithTickerAndStorage(nextList);
    setEditingBanner(null);
    toast(`✓ Updated banner: "${formTitle.trim()}"`);
  };

  // Filtered banners
  const filteredBanners = useMemo(() => {
    return banners.filter((b) => {
      const matchCat = categoryFilter === 'all' || b.category === categoryFilter;
      const matchStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'active'
          ? b.isActive
          : statusFilter === 'inactive'
          ? !b.isActive
          : b.syncToTicker && b.isActive;

      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.targetUrl.toLowerCase().includes(q) ||
        (b.tickerHeadline && b.tickerHeadline.toLowerCase().includes(q));

      return matchCat && matchStatus && matchSearch;
    });
  }, [banners, categoryFilter, statusFilter, searchQuery]);

  const activeCount = banners.filter((b) => b.isActive).length;
  const tickerSyncedCount = banners.filter((b) => b.isActive && b.syncToTicker).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full max-w-full min-w-0 overflow-hidden">
      {/* 1. ADMIN MASTER CONTROLS & KPI HEADER */}
      <div className="bg-gradient-to-r from-zinc-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-blue-900/40 shadow-xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-black uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Admin Operations • Central Banner Management</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Promotional Banners & Global Ticker Engine
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Create, update, and govern system-wide promotional banners. Synchronize verified banner dispatches directly with the high-speed breaking news ticker and control whether creators can configure 1-minute rotating banners in User Settings.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Banner</span>
            </button>

            <button
              type="button"
              onClick={() => {
                syncBannersWithTickerAndStorage(banners);
                toast('✓ Re-synchronized all active banners with live ticker and CDN cache!');
              }}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
              title="Force sync active banner headlines to breaking news marquee"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Force Sync Ticker</span>
            </button>

            <button
              type="button"
              onClick={handleResetToDefaults}
              className="px-3.5 py-2.5 bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/30 text-zinc-300 hover:text-red-300 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              title="Reset banners to station defaults"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* 2. ADMIN FEATURE CONTROL: USER SETTINGS BANNER MANAGEMENT */}
        <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className={`p-2.5 rounded-xl shrink-0 ${userSettingsBannerEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-black text-white">
                  User Settings Channel Banner Management Control
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${userSettingsBannerEnabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-red-500/20 text-red-300 border border-red-500/40'}`}>
                  {userSettingsBannerEnabled ? 'ENABLED BY ADMIN' : 'RESTRICTED BY ADMIN'}
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-0.5">
                Controls whether channel owners and creators can manage, add, and activate 1-minute rotating banners inside the <strong>User Settings</strong> section.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('settings-channel-banners')}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Preview User Settings Banner Management page"
              >
                <span>Inspect User Settings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleToggleUserSettingsBannerControl(!userSettingsBannerEnabled)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 shadow-md ${
                userSettingsBannerEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                  : 'bg-zinc-700 hover:bg-zinc-600 text-zinc-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{userSettingsBannerEnabled ? 'Active in Settings' : 'Enable in Settings'}</span>
            </button>
          </div>
        </div>

        {/* KPI Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-zinc-400 block">Total Configured</span>
            <div className="text-xl font-black font-mono text-white mt-0.5">{banners.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-emerald-400 block">Active Banners</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">{activeCount} / {banners.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-amber-400 block">Live Ticker Synced</span>
            <div className="text-xl font-black font-mono text-amber-400 mt-0.5">{tickerSyncedCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-blue-400 block">User Settings Access</span>
            <div className="text-xs font-black font-mono text-blue-300 mt-1 uppercase">
              {userSettingsBannerEnabled ? 'UNLOCKED' : 'LOCKED'}
            </div>
          </div>
        </div>
      </div>

      {/* 3. SEARCH & FILTERS BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search banners by title, category, target URL, or ticker headline..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200 outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="Promotional">Promotional</option>
            <option value="District">District</option>
            <option value="Sponsor">Sponsor</option>
            <option value="Emergency">Emergency</option>
            <option value="General">General</option>
          </select>

          {/* Status Filter */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'inactive', label: 'Inactive' },
              { id: 'ticker', label: 'Ticker' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id as any)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. BANNERS CARDS GRID */}
      {filteredBanners.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-3">
          <ImageIcon className="w-12 h-12 text-zinc-400 mx-auto" />
          <h4 className="font-bold text-base text-zinc-900 dark:text-white">No Banners Found</h4>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            No banner configurations match the selected criteria. Clear filters or add a new promotional banner configuration.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Create Banner
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 w-full min-w-0">
          {filteredBanners.map((banner) => (
            <div
              key={banner.id}
              className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all duration-200 bg-white dark:bg-zinc-900 ${
                banner.isActive
                  ? 'border-zinc-300 dark:border-zinc-700 shadow-md ring-1 ring-blue-500/20'
                  : 'border-zinc-200 dark:border-zinc-800 opacity-75'
              }`}
            >
              <div>
                {/* Banner Image Preview Header */}
                <div className="relative h-44 w-full bg-zinc-950 overflow-hidden group">
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80';
                    }}
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-between p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/20">
                        {banner.category}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {banner.syncToTicker && banner.isActive && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-zinc-950 flex items-center gap-1 shadow-sm"
                            title="Synced to Breaking News Ticker"
                          >
                            <Zap className="w-2.5 h-2.5 fill-zinc-950" />
                            <span>Ticker Synced</span>
                          </span>
                        )}

                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            banner.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500'
                          }`}
                          title={banner.isActive ? 'Active' : 'Inactive'}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewingBanner(banner)}
                          className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview</span>
                        </button>

                        <a
                          href={banner.targetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Visit URL</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Banner Content Body */}
                <div className="p-4 space-y-3">
                  <div>
                    <h4 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white line-clamp-2 leading-snug">
                      {banner.title}
                    </h4>
                    <p className="text-[11px] text-zinc-400 font-mono truncate mt-1">
                      Target: {banner.targetUrl}
                    </p>
                  </div>

                  {/* Ticker Headline Preview */}
                  {banner.tickerHeadline && (
                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/60 text-xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                        <Radio className="w-3 h-3" />
                        <span>Ticker Headline Dispatch:</span>
                      </span>
                      <p className="text-[11px] text-zinc-700 dark:text-zinc-300 italic line-clamp-2">
                        "{banner.tickerHeadline}"
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(banner.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                      banner.isActive
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {banner.isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    <span>{banner.isActive ? 'Active' : 'Paused'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleSyncToTicker(banner.id)}
                    className={`p-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                      banner.syncToTicker && banner.isActive
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700'
                    }`}
                    title={banner.syncToTicker ? 'Headline synced to breaking news ticker' : 'Sync headline to ticker'}
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(banner)}
                    className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Edit banner configuration"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(banner.id)}
                    className="p-2 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    title="Delete banner configuration"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. CREATE BANNER MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                    Create New Banner Configuration
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Add promotional graphic and sync with global news ticker
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewBanner} className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Banner Title / Campaign Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amaravati High-Speed Rail Corridor Live Coverage"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Banner Image URL (16:9 Recommended) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Target Destination URL (Clicks redirect here) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://videx.news/..."
                  value={formTargetUrl}
                  onChange={(e) => setFormTargetUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white outline-none cursor-pointer"
                  >
                    <option value="Promotional">Promotional</option>
                    <option value="District">District</option>
                    <option value="Sponsor">Sponsor</option>
                    <option value="Emergency">Emergency</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Display Priority (1 = Top)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formPriority}
                    onChange={(e) => setFormPriority(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              {/* Ticker Sync Options */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      Sync with Global Breaking News Ticker
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formSyncToTicker}
                    onChange={(e) => setFormSyncToTicker(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {formSyncToTicker && (
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Ticker Marquee Headline (Defaults to Title)
                    </label>
                    <input
                      type="text"
                      placeholder="Special headline displayed in the top scrolling bar..."
                      value={formTickerHeadline}
                      onChange={(e) => setFormTickerHeadline(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                )}
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">
                  Activate Banner Immediately
                </span>
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md cursor-pointer"
                >
                  Save & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EDIT BANNER MODAL */}
      {editingBanner && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                    Edit Banner Configuration
                  </h3>
                  <p className="text-xs text-zinc-500">ID: {editingBanner.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedBanner} className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Banner Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Image URL *
                </label>
                <input
                  type="url"
                  required
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Target Destination URL *
                </label>
                <input
                  type="url"
                  required
                  value={formTargetUrl}
                  onChange={(e) => setFormTargetUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white outline-none cursor-pointer"
                  >
                    <option value="Promotional">Promotional</option>
                    <option value="District">District</option>
                    <option value="Sponsor">Sponsor</option>
                    <option value="Emergency">Emergency</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Display Priority
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={formPriority}
                    onChange={(e) => setFormPriority(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>
              </div>

              {/* Ticker Sync */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">
                      Sync with Global Breaking News Ticker
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formSyncToTicker}
                    onChange={(e) => setFormSyncToTicker(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {formSyncToTicker && (
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Ticker Marquee Headline
                    </label>
                    <input
                      type="text"
                      value={formTickerHeadline}
                      onChange={(e) => setFormTickerHeadline(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">Active Status</span>
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. PREVIEW LIGHTBOX MODAL */}
      {previewingBanner && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl space-y-4 p-5 sm:p-6 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div>
                <span className="text-xs uppercase font-bold text-blue-400 block">{previewingBanner.category} Banner</span>
                <h3 className="text-base sm:text-lg font-black">{previewingBanner.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewingBanner(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video max-h-[55vh] flex items-center justify-center">
              <img
                src={previewingBanner.imageUrl}
                alt={previewingBanner.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-zinc-400 font-mono">
                Redirect URL: <span className="text-blue-400">{previewingBanner.targetUrl}</span>
              </div>
              <a
                href={previewingBanner.targetUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
              >
                <span>Test Live Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
