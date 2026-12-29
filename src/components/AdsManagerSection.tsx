import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Megaphone,
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  TrendingUp,
  BarChart3,
  DollarSign,
  Tv,
  CheckCircle2,
  ExternalLink,
  Layers,
  Sliders,
  Copy,
  LayoutGrid,
  List,
  Flame,
  Globe,
  Clock,
  Radio,
  X,
  Volume2,
  VolumeX,
  Smartphone,
  Monitor,
  Check,
  Zap,
  Info,
  Shield,
  ChevronRight,
  Maximize2,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import { VidexAd, Channel } from '../types';
import {
  getStoredVidexAds,
  saveStoredVidexAds,
  addSampleRealEstateMotionAd,
  toggleAdMotion,
  recheckAndGetActiveAd,
  resetToAiVideoAds,
  getAdFrequencyStatus,
  resetAdCooldown,
  isGlobalAdsEnabled,
  isAdsEnabledForFreeUsers,
  setAdsEnabledForFreeUsers,
  isAdsEnabledForPaidUsers,
  setAdsEnabledForPaidUsers,
  AD_TARGET_CATEGORIES,
} from '../data/ads';
import { UploadAdModal } from './UploadAdModal';

interface AdsManagerSectionProps {
  currentUser?: any;
  channel?: Channel;
  userChannels?: Channel[];
  onNavigate?: (section: string) => void;
}

export const AdsManagerSection: React.FC<AdsManagerSectionProps> = ({
  currentUser,
  channel,
  userChannels = [],
  onNavigate,
}) => {
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);

  // Initialize active channel
  useEffect(() => {
    if (!activeChannelId && channel) {
      setActiveChannelId(channel.id);
    } else if (!activeChannelId && userChannels.length > 0) {
      setActiveChannelId(userChannels[0].id);
    }
  }, [channel, userChannels, activeChannelId]);

  const activeChannel = userChannels.find(c => c.id === activeChannelId) || channel;

  const [ads, setAds] = useState<VidexAd[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused' | 'motion' | '16:9'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'title' | 'category' | 'duration'>('newest');

  // Modal states
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [previewAd, setPreviewAd] = useState<VidexAd | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(true);
  const [previewMuted, setPreviewMuted] = useState(true);
  const [previewTimeLeft, setPreviewTimeLeft] = useState(15);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [isExpandedCinema, setIsExpandedCinema] = useState(false);
  const directAdFileInputRef = useRef<HTMLInputElement | null>(null);
  const [targetUploadAdId, setTargetUploadAdId] = useState<string | null>(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Frequency cooldown info
  const [freqInfo, setFreqInfo] = useState(() => getAdFrequencyStatus());

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleDirectFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetUploadAdId) return;
    const isVideo =
      file.type.startsWith('video/') ||
      file.name.endsWith('.mp4') ||
      file.name.endsWith('.webm') ||
      file.name.endsWith('.mov') ||
      file.name.endsWith('.mkv');
    const isImage =
      file.type.startsWith('image/') ||
      file.name.endsWith('.png') ||
      file.name.endsWith('.jpg') ||
      file.name.endsWith('.jpeg') ||
      file.name.endsWith('.webp');

    if (!isVideo && !isImage) {
      showToast('Please select a valid media file (Video: MP4, WebM, MOV or Image: PNG, JPG, WebP).');
      return;
    }

    const blobUrl = URL.createObjectURL(file);
    const updated = ads.map((a) =>
      a.id === targetUploadAdId
        ? {
            ...a,
            mediaUrl: blobUrl,
            desktopMediaUrl: blobUrl,
            type: isVideo ? ('video' as const) : ('image' as const),
          }
        : a
    );
    setAds(updated);
    saveStoredVidexAds(updated);
    const targetAd = ads.find((a) => a.id === targetUploadAdId);
    showToast(`New media uploaded to "${targetAd?.title || 'Ad'}"!`);
    if (e.target) e.target.value = '';
    setTargetUploadAdId(null);
  };

  // Load and subscribe to ads updates
  const loadAds = () => {
    const raw = getStoredVidexAds();
    const stored = raw.map((a) => ({
      ...a,
      isFreeAd: false,
      freeActiveUntil: undefined,
      activatedOnWeekend: undefined,
      budget: a.budget && a.budget > 0 ? a.budget : 5000,
      badge: (a.badge && a.badge.toLowerCase().includes('free')) ? 'SPONSORED' : (a.badge || 'SPONSORED'),
    }));
    setAds(stored);
    setFreqInfo(getAdFrequencyStatus());
  };

  useEffect(() => {
    loadAds();

    const handleUpdate = () => {
      loadAds();
    };

    window.addEventListener('videx_ads_updated', handleUpdate);
    window.addEventListener('videx_ad_frequency_updated', handleUpdate);

    return () => {
      window.removeEventListener('videx_ads_updated', handleUpdate);
      window.removeEventListener('videx_ad_frequency_updated', handleUpdate);
    };
  }, []);

  // Countdown timer for live preview simulation
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (previewAd && previewPlaying) {
      timer = setInterval(() => {
        setPreviewTimeLeft((prev) => {
          if (prev <= 1) {
            return previewAd.duration || 15;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [previewAd, previewPlaying]);

  // Aggregate KPI metrics
  const metrics = useMemo(() => {
    const total = ads.length;
    const active = ads.filter((a) => a.isActive).length;
    const motionCount = ads.filter((a) => a.isMotionAd).length;
    
    // Seeded performance calculations based on ad IDs for realism
    let totalImpressions = 0;
    let totalClicks = 0;
    ads.forEach((ad, idx) => {
      const seed = (idx + 1) * 3782 + ad.title.length * 142;
      const impressions = (seed % 95000) + 12000;
      const clicks = Math.round(impressions * (0.025 + ((seed % 30) / 1000)));
      totalImpressions += impressions;
      totalClicks += clicks;
    });

    const avgCtr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';
    const estSpendINR = Math.round(totalImpressions * 0.045);

    return {
      total,
      active,
      paused: total - active,
      motionCount,
      totalImpressions,
      totalClicks,
      avgCtr,
      estSpendINR,
    };
  }, [ads]);

  // CTR Alert Threshold state & monitoring
  const [ctrAlertThreshold, setCtrAlertThreshold] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('videx_ads_ctr_alert_threshold');
      return saved ? Number(saved) : 2.5;
    } catch {
      return 2.5;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('videx_ads_ctr_alert_threshold', String(ctrAlertThreshold));
    } catch {}
  }, [ctrAlertThreshold]);

  useEffect(() => {
    if (ads.length === 0) return;
    const lowCtrCampaigns = ads.filter((ad, idx) => {
      if (!ad.isActive) return false;
      const seed = (idx + 1) * 3782 + ad.title.length * 142;
      const impressions = (seed % 95000) + 12000;
      const clicks = Math.round(impressions * (0.025 + ((seed % 30) / 1000)));
      const ctr = Number(((clicks / impressions) * 100).toFixed(2));
      return ctr < ctrAlertThreshold;
    });

    if (lowCtrCampaigns.length > 0) {
      const target = lowCtrCampaigns[0];
      const seed = (ads.indexOf(target) + 1) * 3782 + target.title.length * 142;
      const impressions = (seed % 95000) + 12000;
      const clicks = Math.round(impressions * (0.025 + ((seed % 30) / 1000)));
      const ctr = ((clicks / impressions) * 100).toFixed(2);
      
      const alertKey = `videx_ctr_alert_sent_${target.id}_${ctrAlertThreshold}`;
      if (!sessionStorage.getItem(alertKey)) {
        sessionStorage.setItem(alertKey, 'true');
        showToast(`⚠️ Low CTR Alert: Campaign "${target.title}" CTR is ${ctr}% (Below ${ctrAlertThreshold}% threshold)`);
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: `⚠️ Low CTR Alert: Campaign "${target.title}" CTR is ${ctr}% (Below ${ctrAlertThreshold}% threshold)`,
          })
        );
      }
    }
  }, [ads, ctrAlertThreshold]);

  // Categories present in ads
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    ads.forEach((a) => {
      if (a.category) set.add(a.category);
    });
    return Array.from(set).sort();
  }, [ads]);

  // Filter and sort ads
  const filteredAds = useMemo(() => {
    let list = [...ads];

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.advertiser.toLowerCase().includes(q) ||
          (a.category && a.category.toLowerCase().includes(q)) ||
          (a.badge && a.badge.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter((a) => a.category === selectedCategory);
    }

    // Status filter
    if (statusFilter === 'active') {
      list = list.filter((a) => a.isActive);
    } else if (statusFilter === 'paused') {
      list = list.filter((a) => !a.isActive);
    } else if (statusFilter === 'motion') {
      list = list.filter((a) => a.isMotionAd);
    } else if (statusFilter === '16:9') {
      list = list.filter((a) => (a.aspectRatio || '16:9') === '16:9');
    }

    // Sort
    if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'category') {
      list.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
    } else if (sortBy === 'duration') {
      list.sort((a, b) => (a.duration || 15) - (b.duration || 15));
    }

    return list;
  }, [ads, searchQuery, selectedCategory, statusFilter, sortBy]);

  // Toggle active status for an ad
  const handleToggleActive = (adId: string) => {
    const updated = ads.map((a) => {
      if (a.id === adId) {
        const nextState = !a.isActive;
        showToast(nextState ? `Campaign "${a.title}" activated` : `Campaign "${a.title}" paused`);
        return { ...a, isActive: nextState };
      }
      return a;
    });
    setAds(updated);
    saveStoredVidexAds(updated);
  };

  // Toggle motion effect
  const handleToggleMotion = (adId: string) => {
    const updated = toggleAdMotion(adId);
    setAds(updated);
    const target = updated.find((a) => a.id === adId);
    showToast(target?.isMotionAd ? 'Motion Graphics enabled for campaign' : 'Motion Graphics disabled');
  };

  // Delete ad
  const handleDeleteAd = (adId: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete campaign "${title}"?`)) {
      const updated = ads.filter((a) => a.id !== adId);
      setAds(updated);
      saveStoredVidexAds(updated);
      showToast('Campaign deleted successfully');
    }
  };

  // Duplicate ad
  const handleDuplicateAd = (ad: VidexAd) => {
    const newAd: VidexAd = {
      ...ad,
      id: `videx-ad-copy-${Date.now()}`,
      title: `${ad.title} (Copy)`,
      isActive: true,
    };
    const updated = [newAd, ...ads];
    setAds(updated);
    saveStoredVidexAds(updated);
    showToast(`Created duplicate campaign: "${newAd.title}"`);
  };

  // Add sample real estate campaign
  const handleAddSampleAd = () => {
    const newAd = addSampleRealEstateMotionAd(Math.floor(Math.random() * 5));
    loadAds();
    showToast(`Added Featured Campaign: "${newAd.title}"`);
  };

  // Reset to default library
  const handleResetDefaults = () => {
    if (window.confirm('Reset all campaigns back to the standard 100 AI Video Ads library?')) {
      const defaults = resetToAiVideoAds();
      setAds(defaults);
      showToast('Campaigns restored to default 100 AI Video Ads library');
    }
  };


  // Open live preview modal
  const handleOpenPreview = (ad: VidexAd) => {
    setPreviewAd(ad);
    setPreviewPlaying(true);
    setPreviewMuted(true);
    setPreviewTimeLeft(ad.duration || 15);
    setPreviewDevice('desktop');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="user-profile-ads-manager">
      {/* 1. HEADER & KPI METRICS CARDS */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-6 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-6">
        {/* Header Left */}
        <div className="shrink-0 xl:mt-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              User Settings
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            {onNavigate && (
              <button 
                onClick={() => onNavigate('settings')}
                className="p-1 -ml-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Go back to settings"
              >
                <ArrowLeft className="w-6 h-6 text-zinc-600 dark:text-zinc-400" />
              </button>
            )}
            <Megaphone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            Ads Manager
          </h2>
          
          {userChannels.length > 0 ? (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 max-w-[280px]">
                <select
                  value={activeChannelId || ''}
                  onChange={(e) => setActiveChannelId(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-xs"
                >
                  {userChannels.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.handle}
                    </option>
                  ))}
                </select>
              </div>
              <button
                id="btn-upload-desktop-ad"
                onClick={() => {
                  setEditingAdId(null);
                  setIsUploadModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 w-fit bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                title="Upload 16:9 desktop video or image ad campaign"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Ad Campaign</span>
              </button>
            </div>
          ) : activeChannel ? (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                <span>{activeChannel.name}</span>
                <span className="text-zinc-500 dark:text-zinc-400 font-normal">{activeChannel.handle}</span>
              </div>
              <button
                id="btn-upload-desktop-ad"
                onClick={() => {
                  setEditingAdId(null);
                  setIsUploadModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 w-fit bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                title="Upload 16:9 desktop video or image ad campaign"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Ad Campaign</span>
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Sponsor / Advertiser Mode
              </div>
              <button
                id="btn-upload-desktop-ad"
                onClick={() => {
                  setEditingAdId(null);
                  setIsUploadModalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                title="Upload 16:9 desktop video or image ad campaign"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Desktop Ad</span>
              </button>
            </div>
          )}
        </div>

        {/* Header Right: KPI Metrics Grid */}
        <div className="flex-1 max-w-4xl w-full">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Metric 1: Total Impressions */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold mb-2">
                <span>Total Impressions</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <div className="text-sm sm:text-base font-black text-zinc-900 dark:text-white tracking-tight">
                {metrics.totalImpressions.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>+14.8% vs previous period</span>
              </div>
            </div>

            {/* Metric 2: Ad Clicks & CTR */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold mb-2">
                <span>Clicks & CTR</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-sm sm:text-base font-black text-zinc-900 dark:text-white tracking-tight flex items-baseline gap-2">
                <span>{metrics.totalClicks.toLocaleString()}</span>
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">({metrics.avgCtr}% CTR)</span>
              </div>
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Avg. Cost Per Click: ₹0.74
              </div>
            </div>

            {/* Metric 3: Active Campaigns */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold mb-2">
                <span>Active Campaigns</span>
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="text-sm sm:text-base font-black text-zinc-900 dark:text-white tracking-tight flex items-baseline gap-2">
                <span>{metrics.active} Active</span>
                <span className="text-xs text-zinc-400 font-semibold">/ {metrics.total} total</span>
              </div>
              <div className="mt-1 text-xs text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
                <Zap className="w-3 h-3" />
                <span>{metrics.motionCount} with Motion Graphics FX</span>
              </div>
            </div>

            {/* Metric 4: Estimated Value / Spend */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-semibold mb-2">
                <span>Campaign Value</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-sm sm:text-base font-black text-zinc-900 dark:text-white tracking-tight">
                ₹{metrics.estSpendINR.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                <span>Avg. CPM: ₹45.00</span>
                <button
                  onClick={() => {
                    resetAdCooldown();
                    setFreqInfo(getAdFrequencyStatus());
                    showToast('Playback cooldown timer reset! Ads can trigger on next video.');
                  }}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Reset Timer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. TOOLBAR: SEARCH, CATEGORY FILTER, STATUS FILTER, SORT & VIEW TOGGLE */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search campaigns by title, sponsor, category or badge..."
              className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs sm:text-sm font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-zinc-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <div className="relative shrink-0 w-full sm:w-60">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full pl-4 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all shadow-2xs appearance-none"
            >
              <option value="all">🎯 All Categories ({availableCategories.length})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
              ▼
            </div>
          </div>

          {/* Sort Selector */}
          <div className="relative shrink-0 w-full sm:w-44">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-4 pr-8 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-all shadow-2xs appearance-none"
            >
              <option value="newest">Sort: Default Order</option>
              <option value="title">Sort: Alphabetical</option>
              <option value="category">Sort: Category</option>
              <option value="duration">Sort: Duration (Shortest)</option>
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400 text-xs">
              ▼
            </div>
          </div>

          {/* View Mode Switcher (Grid / Table) */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shrink-0 self-end sm:self-auto">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
              title="Grid Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs font-bold'
                  : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
              }`}
              title="Dense Spreadsheet Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CTR Alert Threshold Configuration Bar */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-zinc-900 dark:text-white block">
                CTR Performance Alert Threshold: <span className="text-amber-600 dark:text-amber-400 font-black">{ctrAlertThreshold}%</span>
              </span>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Automatic toast notifications trigger when active campaign CTR drops below this value.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {[1.5, 2.0, 2.5, 3.0, 3.5].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setCtrAlertThreshold(val);
                  showToast(`✓ CTR Alert Threshold set to ${val}%`);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                  ctrAlertThreshold === val
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'all', label: `All Campaigns (${ads.length})` },
            { id: 'active', label: `Active (${metrics.active})` },
            { id: 'paused', label: `Paused (${metrics.paused})` },
            { id: 'motion', label: `Motion FX (${metrics.motionCount})` },
            { id: '16:9', label: '16:9 Landscape' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            onClick={() => {
              setEditingAdId(null);
              setIsUploadModalOpen(true);
            }}
            className="ml-auto px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-full transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
            title="Upload new desktop ad"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Ad</span>
          </button>
        </div>
      </div>

      {/* 4. CAMPAIGNS CONTENT (GRID OR TABLE) */}
      {filteredAds.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
            <Megaphone className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No campaigns found</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
              No advertising campaigns matched your search or filters. Try clearing your filters or upload a new desktop ad campaign.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <button
              onClick={() => {
                setEditingAdId(null);
                setIsUploadModalOpen(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Desktop Ad Campaign</span>
            </button>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredAds.map((ad, idx) => {
            const seed = (idx + 1) * 4120 + ad.title.length * 99;
            const impressions = (seed % 80000) + 14000;
            const clicks = Math.round(impressions * 0.042);
            const ctr = ((clicks / impressions) * 100).toFixed(2);

            return (
              <div
                key={ad.id}
                className={`bg-white dark:bg-zinc-900 border rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group ${
                  ad.isActive
                    ? 'border-zinc-200/90 dark:border-zinc-800'
                    : 'border-zinc-200/60 dark:border-zinc-800/60 opacity-80'
                }`}
              >
                {/* Media Preview Aspect Banner */}
                <div className="relative aspect-video bg-black overflow-hidden group/media cursor-pointer" onClick={() => handleOpenPreview(ad)}>
                  <video
                    src={ad.mediaUrl}
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover group-hover/media:scale-105 transition-transform duration-500"
                    onMouseEnter={(e) => (e.currentTarget as HTMLVideoElement).play().catch(() => {})}
                    onMouseLeave={(e) => (e.currentTarget as HTMLVideoElement).pause()}
                  />

                  {/* Top Left: Category Pill */}
                  <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg text-white font-bold text-xs flex items-center gap-1 border border-white/10 shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                    <span className="truncate max-w-[130px]">{ad.category || 'General'}</span>
                  </div>

                  {/* Top Right: Upload Button, Aspect Ratio & Duration */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      id={`btn-thumb-upload-ad-${ad.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingAdId(ad.id);
                        setIsUploadModalOpen(true);
                      }}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 backdrop-blur-md transition-colors cursor-pointer border border-blue-400/30 shadow-md active:scale-95"
                      title={`Upload or replace media for "${ad.title}"`}
                    >
                      <Upload className="w-3.5 h-3.5 text-white" />
                      <span>Upload Ad</span>
                    </button>
                    <span className="bg-black/80 backdrop-blur-md px-2 py-1 rounded-md text-white font-mono font-bold text-xs border border-white/15">
                      {ad.duration || 15}s
                    </span>
                    <span className="bg-blue-600/90 backdrop-blur-md px-2 py-1 rounded-md text-white font-bold text-xs uppercase shadow-xs">
                      {ad.aspectRatio || '16:9'}
                    </span>
                  </div>

                  {/* Center Play Overlay Icon on Hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/media:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <div className="w-11 h-11 rounded-full bg-white/90 text-zinc-900 flex items-center justify-center shadow-xl">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>

                  {/* Bottom Bar on Video: Sponsor */}
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-6 text-white flex items-end justify-between pointer-events-none">
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        {ad.badge || 'SPONSORED'}
                      </div>
                      <div className="text-xs font-extrabold truncate">{ad.advertiser}</div>
                    </div>
                    {ad.discountCode && (
                      <span className="px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/60 text-emerald-300 font-mono text-xs rounded font-bold shrink-0">
                        Code: {ad.discountCode}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white line-clamp-1 leading-snug">
                        {ad.title}
                      </h4>
                      {/* Active Status Switch */}
                      <button
                        type="button"
                        onClick={() => handleToggleActive(ad.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 shrink-0 transition-all cursor-pointer ${
                          ad.isActive
                            ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700'
                        }`}
                        title={ad.isActive ? 'Click to Pause Campaign' : 'Click to Activate Campaign'}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${ad.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`} />
                        <span>{ad.isActive ? 'Active' : 'Paused'}</span>
                      </button>
                    </div>

                    {ad.description && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                        {ad.description}
                      </p>
                    )}

                    {/* Performance Row */}
                    <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-100 dark:border-zinc-800/80 text-center">
                      <div>
                        <div className="text-xs text-zinc-400 font-semibold uppercase">Views</div>
                        <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                          {impressions > 1000 ? `${(impressions / 1000).toFixed(1)}k` : impressions}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-zinc-400 font-semibold uppercase">Clicks</div>
                        <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200">{clicks}</div>
                      </div>
                      <div>
                        <div className="text-xs text-zinc-400 font-semibold uppercase">CTR</div>
                        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{ctr}%</div>
                      </div>
                    </div>

                    {/* Budget & Landing Page Link */}
                    <div className="flex items-center justify-between text-xs pt-0.5 text-zinc-500 dark:text-zinc-400">
                      <div className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                        <span className="text-zinc-400 text-xs">Budget:</span>
                        <span className="font-bold text-amber-600 dark:text-amber-400 text-xs">
                          {ad.currency === 'USD' ? '$' : '₹'}{(ad.budget || 5000).toLocaleString()}
                        </span>
                        {ad.dailyBudget && (
                          <span className="text-xs text-zinc-400 font-normal">
                            ({ad.currency === 'USD' ? '$' : '₹'}{ad.dailyBudget.toLocaleString()}/d)
                          </span>
                        )}
                      </div>
                      {ad.targetUrl && (
                        <a
                          href={ad.targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 max-w-[130px] truncate text-xs font-medium"
                          title={ad.targetUrl}
                        >
                          <span className="truncate">{ad.targetUrl.replace(/^https?:\/\/(www\.)?/, '')}</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom Controls */}
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                    {/* Motion graphics toggle */}
                    <button
                      onClick={() => handleToggleMotion(ad.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        ad.isMotionAd
                          ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}
                      title={ad.isMotionAd ? 'Motion FX Enabled' : 'Enable Motion FX'}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{ad.isMotionAd ? 'Motion FX' : 'Static'}</span>
                    </button>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Primary Ads Upload Button */}
                      <button
                        type="button"
                        id={`btn-card-upload-ad-${ad.id}`}
                        onClick={() => {
                          setEditingAdId(ad.id);
                          setIsUploadModalOpen(true);
                        }}
                        className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                        title={`Upload or replace ad creative for "${ad.title}"`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Ad</span>
                      </button>

                      {/* Quick direct file upload trigger */}
                      <button
                        type="button"
                        id={`btn-card-quick-file-${ad.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setTargetUploadAdId(ad.id);
                          directAdFileInputRef.current?.click();
                        }}
                        className="p-1.5 rounded-xl bg-zinc-100 hover:bg-blue-50 dark:bg-zinc-800 dark:hover:bg-blue-950/50 text-zinc-600 hover:text-blue-600 dark:text-zinc-300 dark:hover:text-blue-400 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
                        title={`Directly select file from computer for "${ad.title}"`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleOpenPreview(ad)}
                        className="p-1.5 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        title="Simulate Live Player Ad Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingAdId(ad.id);
                          setIsUploadModalOpen(true);
                        }}
                        className="p-1.5 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors cursor-pointer"
                        title="Edit Campaign Settings"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDuplicateAd(ad)}
                        className="p-1.5 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        title="Duplicate Campaign"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAd(ad.id, ad.title)}
                        className="p-1.5 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors cursor-pointer"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* DENSE TABLE SPREADSHEET VIEW */
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-950/70 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5">Campaign & Media</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Budget</th>
                  <th className="px-4 py-3.5">Duration</th>
                  <th className="px-4 py-3.5">Views / Clicks</th>
                  <th className="px-4 py-3.5">CTR</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 font-medium">
                {filteredAds.map((ad, idx) => {
                  const seed = (idx + 1) * 4120 + ad.title.length * 99;
                  const impressions = (seed % 80000) + 14000;
                  const clicks = Math.round(impressions * 0.042);
                  const ctr = ((clicks / impressions) * 100).toFixed(2);

                  return (
                    <tr key={ad.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                      {/* Media & Campaign Title */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-14 h-9 bg-black rounded-lg overflow-hidden shrink-0 cursor-pointer relative group"
                            onClick={() => handleOpenPreview(ad)}
                          >
                            <video src={ad.mediaUrl} muted playsInline className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center">
                              <Play className="w-3 h-3 text-white fill-current" />
                            </div>
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <div className="font-bold text-zinc-900 dark:text-white truncate">
                              {ad.title}
                            </div>
                            <div className="text-xs text-zinc-500 truncate flex items-center gap-1.5">
                              <span>by {ad.advertiser}</span>
                              {ad.badge && (
                                <span className="px-1.5 py-0.2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold text-xs rounded uppercase">
                                  {ad.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5 text-zinc-700 dark:text-zinc-300">
                        <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 font-bold text-xs">
                          {ad.category || 'General'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(ad.id)}
                          className={`px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                            ad.isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${ad.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'}`} />
                          <span>{ad.isActive ? 'Active' : 'Paused'}</span>
                        </button>
                      </td>

                      {/* Budget */}
                      <td className="px-4 py-3.5 text-xs text-zinc-800 dark:text-zinc-200">
                        <div className="font-bold text-amber-600 dark:text-amber-400">
                          {ad.currency === 'USD' ? '$' : '₹'}{(ad.budget || 5000).toLocaleString()}
                        </div>
                        {ad.dailyBudget && (
                          <div className="text-xs text-zinc-400">
                            {ad.currency === 'USD' ? '$' : '₹'}{ad.dailyBudget.toLocaleString()}/day
                          </div>
                        )}
                      </td>

                      {/* Duration & Aspect */}
                      <td className="px-4 py-3.5 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                        {ad.duration || 15}s • {ad.aspectRatio || '16:9'}
                      </td>

                      {/* Impressions & Clicks */}
                      <td className="px-4 py-3.5 text-xs text-zinc-700 dark:text-zinc-300">
                        <div className="font-bold">{impressions.toLocaleString()} views</div>
                        <div className="text-xs text-zinc-400">{clicks} clicks</div>
                      </td>

                      {/* CTR */}
                      <td className="px-4 py-3.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {ctr}%
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            id={`btn-table-upload-ad-${ad.id}`}
                            onClick={() => {
                              setEditingAdId(ad.id);
                              setIsUploadModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                            title={`Upload new creative or edit "${ad.title}"`}
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Upload Ad</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTargetUploadAdId(ad.id);
                              directAdFileInputRef.current?.click();
                            }}
                            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-blue-50 dark:bg-zinc-800 dark:hover:bg-blue-950 text-zinc-600 dark:text-zinc-300 hover:text-blue-600 cursor-pointer"
                            title="Directly select file from computer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenPreview(ad)}
                            className="p-1.5 rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
                            title="Preview Ad"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingAdId(ad.id);
                              setIsUploadModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60 cursor-pointer"
                            title="Edit Ad"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAd(ad.id, ad.title)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60 cursor-pointer"
                            title="Delete Ad"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. LIVE PLAYER PREVIEW MODAL */}
      {previewAd && (
        <div className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <Tv className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>Live Simulation: {previewAd.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                      Player Mode
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Sponsor: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{previewAd.advertiser}</span> • Category: {previewAd.category}
                  </p>
                </div>
              </div>

              {/* Controls: Device switch & Close */}
              <div className="flex items-center gap-2">
                <div className="bg-zinc-200 dark:bg-zinc-800 p-1 rounded-xl flex items-center text-xs font-bold">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-all bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs font-bold`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop (16:9)</span>
                  </button>
                </div>

                <button
                  onClick={() => setPreviewAd(null)}
                  className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Video Stage Frame */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-zinc-950 flex flex-col items-center justify-center">
              {/* Simulation Toolbar */}
              <div className={`w-full ${isExpandedCinema && previewDevice === 'desktop' ? 'max-w-5xl' : 'max-w-2xl'} mb-3 flex items-center justify-between text-xs text-zinc-300 bg-zinc-900/80 backdrop-blur-md p-2 rounded-xl border border-zinc-800 transition-all duration-300`}>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewPlaying(!previewPlaying)}
                    className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {previewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    <span>{previewPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    onClick={() => setPreviewTimeLeft(previewAd.duration || 15)}
                    className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                  <button
                    onClick={() => setPreviewMuted(!previewMuted)}
                    className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-white cursor-pointer"
                  >
                    {previewMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="font-mono text-xs text-amber-400 font-bold hidden sm:block">
                    Simulating Pre-Roll Video Ad Insertion
                  </div>
                  {previewDevice === 'desktop' && (
                    <button
                      onClick={() => setIsExpandedCinema(!isExpandedCinema)}
                      className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-xs"
                      title="Toggle Full 16:9 Cinema Widescreen Theater Mode"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>{isExpandedCinema ? 'Standard 16:9' : 'Full 16:9 Cinema'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Screen Container with aspect ratio */}
              <div
                className={`relative bg-black rounded-2xl overflow-hidden shadow-2xl border border-zinc-800 transition-all duration-300 ${
                  previewDevice === 'mobile'
                    ? 'w-full max-w-[320px] aspect-[9/16]'
                    : isExpandedCinema
                      ? 'w-full max-w-5xl aspect-video'
                      : 'w-full max-w-2xl aspect-video'
                }`}
              >
                <video
                  src={previewAd.mediaUrl}
                  autoPlay
                  muted={previewMuted}
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />

                {/* Top Left: Category badge */}
                <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-3 py-1 rounded-lg text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span>{previewAd.category || 'Featured'}</span>
                </div>

                {/* Top Right: Countdown timer */}
                <div className="absolute top-3 right-3 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-full text-white font-black text-xs flex items-center gap-1.5 border border-amber-500/40 shadow-xl">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />
                  <span className="text-amber-300">Ad · {previewTimeLeft}s</span>
                </div>

                {/* Bottom Overlay: Advertiser Sponsor Card & Skip Button */}
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3 pointer-events-none">
                  <div className="bg-black/85 backdrop-blur-md p-3 rounded-xl border border-white/15 text-white max-w-sm shadow-2xl pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="px-2 py-0.5 bg-blue-600 text-white font-black text-xs rounded tracking-wider uppercase">
                        {previewAd.badge || 'SPONSORED'}
                      </span>
                      {previewAd.discountCode && (
                        <span className="px-2 py-0.5 bg-emerald-500/30 border border-emerald-400/50 text-emerald-300 font-mono text-xs rounded font-bold">
                          Code: {previewAd.discountCode}
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-sm leading-tight text-white line-clamp-1 mb-0.5">
                      {previewAd.title}
                    </h4>
                    <p className="text-xs text-zinc-300 mb-2 line-clamp-1">
                      Sponsored by <span className="font-semibold text-white">{previewAd.advertiser}</span>
                    </p>
                    <a
                      href={previewAd.targetUrl || 'https://videx.news'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition-colors shadow-md"
                    >
                      <span>{previewAd.ctaText || 'Visit Site'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* Skip Button Simulation */}
                  <div className="pointer-events-auto shrink-0">
                    {previewTimeLeft <= (previewAd.duration || 15) - 5 ? (
                      <button
                        type="button"
                        id="btn-ads-manager-skip-ads"
                        onClick={() => setPreviewTimeLeft(0)}
                        className="px-3 py-1.5 bg-black/80 hover:bg-black text-white text-xs font-bold rounded-lg border border-white/20 transition-all flex items-center gap-1 cursor-pointer shadow-lg active:scale-95"
                        title="Skip Ads"
                      >
                        <span>Skip Ads</span>
                      </button>
                    ) : (
                      <div className="px-3 py-1.5 bg-black/70 text-zinc-400 text-xs font-bold rounded-lg border border-white/10 backdrop-blur-md">
                        Skip in {previewTimeLeft - ((previewAd.duration || 15) - 5)}s
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. UPLOAD & EDIT AD MODAL */}
      <UploadAdModal
        isOpen={isUploadModalOpen}
        onClose={() => {
          setIsUploadModalOpen(false);
          setEditingAdId(null);
        }}
        initialAdId={editingAdId}
        onAdSaved={(savedAd) => {
          loadAds();
          showToast(`Saved campaign: "${savedAd.title}"`);
        }}
      />

      {/* 7. FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-zinc-900 text-white rounded-2xl shadow-2xl border border-zinc-700 flex items-center gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* 8. DIRECT FILE INPUT FOR ONE-CLICK MEDIA UPLOAD */}
      <input
        ref={directAdFileInputRef}
        type="file"
        accept="video/*,image/*,.mp4,.webm,.mov,.mkv,.png,.jpg,.jpeg,.webp"
        onChange={handleDirectFileUpload}
        className="hidden"
      />
    </div>
  );
};
