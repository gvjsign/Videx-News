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
  RefreshCw,
  Zap,
  Eye,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Tag,
  Megaphone,
  MousePointerClick,
  BarChart2,
  DollarSign,
  Copy,
  Check,
  Globe,
  Sparkles
} from 'lucide-react';
import { AdminBannerConfig } from '../types';
import { getStoredGlobalSettings, SETTINGS_STORAGE_KEY } from './admin/AdminSettingsTab';

export const ADMIN_BANNERS_STORAGE_KEY = 'videx_admin_banner_configs';

const DEFAULT_BANNER_ADS: (AdminBannerConfig & { clicks?: number; impressions?: number; ctr?: number })[] = [
  {
    id: 'banner-ad-1',
    title: 'Andhra Pradesh 26 District Broadcast Hub & Live News Network',
    imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/channels/ap-state-news',
    isActive: true,
    category: 'District',
    priority: 1,
    syncToTicker: true,
    tickerHeadline: 'AP State News Network: 26 District desks broadcasting 24/7 on Videx Network',
    createdAt: '2026-10-01T10:00:00.000Z',
    clicks: 1420,
    impressions: 48500,
    ctr: 2.93,
  },
  {
    id: 'banner-ad-2',
    title: 'Videx Mobile Live Stream & 4K News Telecast App Available Now',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/downloads/mobile-app',
    isActive: true,
    category: 'Promotional',
    priority: 2,
    syncToTicker: true,
    tickerHeadline: 'Download Videx Mobile 4K App for instant local news and election dispatches',
    createdAt: '2026-10-02T12:30:00.000Z',
    clicks: 3890,
    impressions: 112000,
    ctr: 3.47,
  },
  {
    id: 'banner-ad-3',
    title: 'Visakhapatnam Deepwater Marine Corridor & IT Summit 2026',
    imageUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/specials/vizag-corridor-summit',
    isActive: true,
    category: 'Sponsor',
    priority: 3,
    syncToTicker: false,
    tickerHeadline: 'Vizag Global Tech Summit: Marine logistics & IT corridor exhibition starts tomorrow',
    createdAt: '2026-10-03T09:15:00.000Z',
    clicks: 940,
    impressions: 28400,
    ctr: 3.31,
  },
  {
    id: 'banner-ad-4',
    title: '24/7 AI Deepfake Verification & Citizen Fact-Check Portal',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/fact-check',
    isActive: true,
    category: 'Emergency',
    priority: 4,
    syncToTicker: true,
    tickerHeadline: 'AI Fact-Check Portal: Verify viral video provenance with authenticated watermarking',
    createdAt: '2026-10-04T14:45:00.000Z',
    clicks: 2150,
    impressions: 64200,
    ctr: 3.35,
  },
  {
    id: 'banner-ad-5',
    title: 'Godavari Agri-Tech & Delta Irrigation Modernization Bulletin',
    imageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1600&auto=format&fit=crop&q=80',
    targetUrl: 'https://videx.news/agriculture/godavari-delta',
    isActive: false,
    category: 'Promotional',
    priority: 5,
    syncToTicker: false,
    tickerHeadline: 'Godavari Delta: Modern irrigation automation upgrades completed for 250 mandals',
    createdAt: '2026-10-05T08:00:00.000Z',
    clicks: 620,
    impressions: 19800,
    ctr: 3.13,
  },
];

interface BannerAdsPageProps {
  onNavigate?: (section: string) => void;
}

export const BannerAdsPage: React.FC<BannerAdsPageProps> = ({ onNavigate }) => {
  const [banners, setBanners] = useState<(AdminBannerConfig & { clicks?: number; impressions?: number; ctr?: number })[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(ADMIN_BANNERS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((b: any, i: number) => ({
              ...b,
              clicks: b.clicks ?? (1200 + i * 340),
              impressions: b.impressions ?? (35000 + i * 12000),
              ctr: b.ctr ?? (2.5 + (i % 3) * 0.4),
            }));
          }
        }
      } catch (e) {
        console.warn('Error loading banner ads:', e);
      }
    }
    return DEFAULT_BANNER_ADS;
  });

  const [activeRotationIndex, setActiveRotationIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<AdminBannerConfig | null>(null);
  const [previewingBanner, setPreviewingBanner] = useState<AdminBannerConfig | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form inputs
  const [formTitle, setFormTitle] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formTargetUrl, setFormTargetUrl] = useState('');
  const [formCategory, setFormCategory] = useState<AdminBannerConfig['category']>('Promotional');
  const [formPriority, setFormPriority] = useState<number>(1);
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [formSyncToTicker, setFormSyncToTicker] = useState<boolean>(true);
  const [formTickerHeadline, setFormTickerHeadline] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const activeBanners = useMemo(() => banners.filter((b) => b.isActive), [banners]);

  // Auto rotation effect for active preview hero
  useEffect(() => {
    if (activeBanners.length === 0) return;
    const interval = setInterval(() => {
      setActiveRotationIndex((prev) => (prev + 1) % activeBanners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeBanners]);

  const currentHeroBanner = activeBanners[activeRotationIndex] || activeBanners[0] || banners[0];

  const saveAndSyncBanners = (list: typeof banners) => {
    setBanners(list);
    try {
      localStorage.setItem(ADMIN_BANNERS_STORAGE_KEY, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('videx_admin_banners_updated', { detail: list }));
    } catch (e) {
      console.error('Error saving banners:', e);
    }
  };

  const handleToggleActive = (id: string) => {
    const next = banners.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b));
    saveAndSyncBanners(next);
    const target = next.find((b) => b.id === id);
    showToast(`Banner "${target?.title.slice(0, 30)}..." set to ${target?.isActive ? 'ACTIVE' : 'PAUSED'}`);
  };

  const handleToggleTickerSync = (id: string) => {
    const next = banners.map((b) => (b.id === id ? { ...b, syncToTicker: !b.syncToTicker } : b));
    saveAndSyncBanners(next);
    const target = next.find((b) => b.id === id);
    showToast(target?.syncToTicker ? 'Synced banner headline to ticker marquee' : 'Unsynced banner from ticker');
  };

  const handleDeleteBanner = (id: string) => {
    if (!window.confirm('Delete this banner advertisement?')) return;
    const next = banners.filter((b) => b.id !== id);
    saveAndSyncBanners(next);
    showToast('Banner advertisement removed.');
  };

  const handleSimulateClick = (id: string) => {
    const next = banners.map((b) => (b.id === id ? { ...b, clicks: (b.clicks || 0) + 1 } : b));
    saveAndSyncBanners(next);
    showToast('⚡ Simulated ad click recorded (+1 click telemetry)');
  };

  const handleOpenAddModal = () => {
    setFormTitle('');
    setFormImageUrl('');
    setFormTargetUrl('');
    setFormCategory('Promotional');
    setFormPriority(banners.length + 1);
    setFormIsActive(true);
    setFormSyncToTicker(true);
    setFormTickerHeadline('');
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (b: AdminBannerConfig) => {
    setEditingBanner(b);
    setFormTitle(b.title);
    setFormImageUrl(b.imageUrl);
    setFormTargetUrl(b.targetUrl);
    setFormCategory(b.category);
    setFormPriority(b.priority || 1);
    setFormIsActive(b.isActive);
    setFormSyncToTicker(b.syncToTicker ?? true);
    setFormTickerHeadline(b.tickerHeadline || b.title);
  };

  const handleSaveNewBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formImageUrl.trim() || !formTargetUrl.trim()) return;

    const newB: AdminBannerConfig & { clicks?: number; impressions?: number; ctr?: number } = {
      id: `banner-${Date.now()}`,
      title: formTitle.trim(),
      imageUrl: formImageUrl.trim(),
      targetUrl: formTargetUrl.trim(),
      category: formCategory,
      priority: formPriority,
      isActive: formIsActive,
      syncToTicker: formSyncToTicker,
      tickerHeadline: formTickerHeadline.trim() || formTitle.trim(),
      createdAt: new Date().toISOString(),
      clicks: 0,
      impressions: 1,
      ctr: 0.0,
    };

    const next = [newB, ...banners];
    saveAndSyncBanners(next);
    setIsAddModalOpen(false);
    showToast(`Published new banner: "${newB.title}"`);
  };

  const handleSaveEditedBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBanner || !formTitle.trim() || !formImageUrl.trim() || !formTargetUrl.trim()) return;

    const next = banners.map((b) => {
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

    saveAndSyncBanners(next);
    setEditingBanner(null);
    showToast(`Updated banner: "${formTitle.trim()}"`);
  };

  const filteredBanners = useMemo(() => {
    return banners.filter((b) => {
      const matchCat = categoryFilter === 'all' || b.category === categoryFilter;
      const matchStatus = statusFilter === 'all' ? true : statusFilter === 'active' ? b.isActive : !b.isActive;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.targetUrl.toLowerCase().includes(q);
      return matchCat && matchStatus && matchSearch;
    });
  }, [banners, categoryFilter, statusFilter, searchQuery]);

  const totalImpressions = useMemo(() => banners.reduce((acc, b) => acc + (b.impressions || 0), 0), [banners]);
  const totalClicks = useMemo(() => banners.reduce((acc, b) => acc + (b.clicks || 0), 0), [banners]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 animate-in fade-in duration-300 pb-28 text-zinc-900 dark:text-zinc-100" id="banner-ads-page">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-8 right-6 z-[130] flex items-center gap-3 px-4 py-3 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-2xl shadow-2xl text-xs font-bold border border-zinc-700 animate-in slide-in-from-bottom-4">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-950 via-indigo-950 to-zinc-950 p-6 sm:p-10 text-white shadow-2xl border border-blue-900/40 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-black uppercase tracking-wider">
              <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Display & High-Impact Banner Ads Network</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Banner Advertisements Control & Showcase
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
              Manage high-visibility display banners, side rail promotional units, and breaking news marquee banner integrations across all 26 district news hubs.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Banner Ad</span>
            </button>
          </div>
        </div>

        {/* Real-time Telemetry Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10 text-xs">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-zinc-400 block">Total Banner Ads</span>
            <div className="text-xl font-black font-mono text-white mt-0.5">{banners.length}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-emerald-400 block">Active Banners</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">{activeBanners.length} / {banners.length}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-blue-400 block">Total Impressions</span>
            <div className="text-xl font-black font-mono text-blue-300 mt-0.5">{totalImpressions.toLocaleString()}</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-amber-400 block">Total Clicks</span>
            <div className="text-xl font-black font-mono text-amber-400 mt-0.5">{totalClicks.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Live Hero Banner Showcase Preview */}
      {currentHeroBanner && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                Live Broadcast Hero Banner Showcase
              </h3>
            </div>
            <div className="flex items-center gap-1">
              {activeBanners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveRotationIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    activeRotationIndex === idx ? 'bg-blue-600 w-6' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                  title={`View banner ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="relative h-56 sm:h-72 w-full rounded-2xl overflow-hidden group shadow-inner bg-zinc-950">
            <img
              src={currentHeroBanner.imageUrl}
              alt={currentHeroBanner.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-black/70 backdrop-blur-md text-white border border-white/20">
                  {currentHeroBanner.category}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-zinc-950">
                  Priority #{currentHeroBanner.priority}
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-lg sm:text-2xl font-black text-white drop-shadow-md">
                  {currentHeroBanner.title}
                </h2>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={currentHeroBanner.targetUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handleSimulateClick(currentHeroBanner.id)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Visit Destination</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleSimulateClick(currentHeroBanner.id)}
                    className="px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <MousePointerClick className="w-3.5 h-3.5 text-amber-300" />
                    <span>Simulate Ad Click</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search banner ads by title, category, or URL..."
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

          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'paused', label: 'Paused' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id as any)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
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

      {/* Banner Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
              {/* Banner Image Preview */}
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

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-between p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/20">
                      {banner.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {banner.syncToTicker && banner.isActive && (
                        <span
                          className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-zinc-950 flex items-center gap-1"
                          title="Synced to Ticker"
                        >
                          <Zap className="w-2.5 h-2.5 fill-zinc-950" />
                          <span>Ticker</span>
                        </span>
                      )}

                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          banner.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500'
                        }`}
                        title={banner.isActive ? 'Active' : 'Paused'}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewingBanner(banner)}
                      className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSimulateClick(banner.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600/90 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <MousePointerClick className="w-3 h-3" />
                      <span>+1 Click</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-4 space-y-3">
                <div>
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white line-clamp-2 leading-snug">
                    {banner.title}
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-mono truncate mt-1">
                    Destination: {banner.targetUrl}
                  </p>
                </div>

                {/* Telemetry Row */}
                <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 text-[11px] font-bold">
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase">Clicks</span>
                    <span className="text-blue-600 dark:text-blue-400">{(banner.clicks || 0).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[9px] uppercase">Impressions</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{(banner.impressions || 0).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="p-4 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleActive(banner.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1 ${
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
                  onClick={() => handleToggleTickerSync(banner.id)}
                  className={`p-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    banner.syncToTicker && banner.isActive
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700'
                  }`}
                  title="Toggle sync with breaking news ticker"
                >
                  <Zap className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(banner)}
                  className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  title="Edit banner"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteBanner(banner.id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  title="Delete banner"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-zinc-900 dark:text-white">
                    Create New Banner Advertisement
                  </h3>
                  <p className="text-xs text-zinc-500">Configure promotional graphic and target landing page</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewBanner} className="p-5 sm:p-6 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Banner Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amaravati High-Speed Rail Live Telecast"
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
                  Target Landing Page URL *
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
                    Priority Rating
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

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md cursor-pointer"
                >
                  Publish Banner Ad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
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
                    Edit Banner Advertisement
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
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Banner Image URL *
                </label>
                <input
                  type="url"
                  required
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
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
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEditingBanner(null)}
                  className="px-4 py-2 rounded-xl font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewingBanner && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h3 className="font-black text-lg text-zinc-900 dark:text-white">
                Banner Ad Preview: {previewingBanner.title}
              </h3>
              <button
                onClick={() => setPreviewingBanner(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-zinc-950 h-72">
              <img
                src={previewingBanner.imageUrl}
                alt={previewingBanner.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-6 flex flex-col justify-between">
                <span className="self-start px-3 py-1 rounded-full text-xs font-black uppercase bg-black/70 backdrop-blur-md text-white border border-white/20">
                  {previewingBanner.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white">{previewingBanner.title}</h2>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono pt-2">
              <span className="text-zinc-400">Target: {previewingBanner.targetUrl}</span>
              <a
                href={previewingBanner.targetUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Visit Destination</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
