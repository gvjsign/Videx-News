import React, { useState, useEffect, useMemo } from 'react';
import {
  Megaphone,
  Plus,
  Trash2,
  Edit3,
  Search,
  Upload,
  Sparkles,
  X,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Lock,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { SponsoredAdPlaceholder } from '../data/sponsoredAdPlaceholders';
import {
  MAX_ADS_PER_CHANNEL,
  ChannelAdSpaceConfig,
  getChannelAdSpaceConfig,
  updateChannelAdSpaceConfig,
  getChannelAds,
  addChannelAd,
  updateChannelAd,
  deleteChannelAd,
  resetChannelAds,
  CHANNEL_SPONSORED_ADS_EVENT,
  CHANNEL_ADSPACE_CONFIG_EVENT,
} from '../utils/channelSponsoredAdUtils';
import { compressImage } from '../utils/imageUtils';

interface ChannelSponsoredAdsManagerProps {
  channelId?: string;
  channelName?: string;
  canManageChannelConfig?: boolean;
  onOpenChannelManagement?: () => void;
  onSelectAsActiveSponsor?: (ad: SponsoredAdPlaceholder) => void;
  className?: string;
}

const AD_CATEGORIES = [
  'General Sponsor',
  'Cloud & AI Infrastructure',
  'Clean Energy & Utilities',
  'Agriculture & Agri-Tech',
  'Healthcare & Wellness',
  'Real Estate & Construction',
  'FinTech & Banking',
  'EV & Mobility',
  'Education & Grants',
  'Regional Commerce',
];

export const ChannelSponsoredAdsManager: React.FC<ChannelSponsoredAdsManagerProps> = ({
  channelId = 'ch-default',
  channelName = 'Channel Station',
  canManageChannelConfig = false,
  onOpenChannelManagement,
  onSelectAsActiveSponsor,
  className = '',
}) => {
  const [config, setConfig] = useState<ChannelAdSpaceConfig>(() => getChannelAdSpaceConfig(channelId));
  const [ads, setAds] = useState<SponsoredAdPlaceholder[]>(() => getChannelAds(channelId, channelName));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add / Edit modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<SponsoredAdPlaceholder | null>(null);
  const [deletingAdId, setDeletingAdId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Compact form fields
  const [formSlotNumber, setFormSlotNumber] = useState<number>(1);
  const [formTitle, setFormTitle] = useState('');
  const [formAdvertiser, setFormAdvertiser] = useState('');
  const [formCategory, setFormCategory] = useState('General Sponsor');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formTargetUrl, setFormTargetUrl] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Sync whenever channelId or storage changes
  useEffect(() => {
    const sync = () => {
      setConfig(getChannelAdSpaceConfig(channelId));
      setAds(getChannelAds(channelId, channelName));
    };
    sync();
    window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, sync);
    window.addEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, sync);
      window.removeEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [channelId, channelName]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const activeCount = useMemo(
    () => (config.enabled ? ads.slice(0, config.maxAds).filter((a) => a.isActive).length : 0),
    [ads, config.enabled, config.maxAds]
  );

  const isAtLimit = ads.length >= config.maxAds;
  const capacityPercent = config.maxAds > 0 ? Math.min(100, Math.round((ads.length / config.maxAds) * 100)) : 100;

  const filteredAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...ads]
      .filter((ad) => {
        if (statusFilter === 'active' && !ad.isActive) return false;
        if (statusFilter === 'paused' && ad.isActive) return false;
        if (!q) return true;
        return (
          ad.title.toLowerCase().includes(q) ||
          ad.advertiser.toLowerCase().includes(q) ||
          ad.category.toLowerCase().includes(q) ||
          String(ad.slotNumber).includes(q)
        );
      })
      .sort((a, b) => a.slotNumber - b.slotNumber);
  }, [ads, searchQuery, statusFilter]);

  // Channel Management Config Handlers
  const handleToggleChannelAdSpace = (enabled: boolean) => {
    const updated = updateChannelAdSpaceConfig(channelId, { enabled });
    setConfig(updated);
    showToast(enabled ? `AdSpace enabled for ${channelName}` : `AdSpace paused for ${channelName}`);
  };

  const handleUpdateMaxAds = (value: number) => {
    const clamped = Math.max(0, Math.min(MAX_ADS_PER_CHANNEL, Math.round(value)));
    const updated = updateChannelAdSpaceConfig(channelId, { maxAds: clamped });
    setConfig(updated);
  };

  const handleUpdateRotationSecs = (secs: number) => {
    const updated = updateChannelAdSpaceConfig(channelId, { rotationSeconds: secs });
    setConfig(updated);
    showToast(`Rotation set to ${secs}s for ${channelName}`);
  };

  // Ad CRUD Handlers
  const openAddModal = () => {
    if (!canManageChannelConfig) return;
    if (isAtLimit) {
      showToast(`Limit reached (${ads.length}/${config.maxAds} ads). Increase limit up to ${MAX_ADS_PER_CHANNEL}.`);
      return;
    }
    const usedSlots = new Set(ads.map((a) => a.slotNumber));
    let nextSlot = 1;
    while (usedSlots.has(nextSlot) && nextSlot < MAX_ADS_PER_CHANNEL) nextSlot += 1;

    setEditingAd(null);
    setFormSlotNumber(nextSlot);
    setFormTitle('');
    setFormAdvertiser('');
    setFormCategory('General Sponsor');
    setFormImageUrl('https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1200&auto=format&fit=crop&q=80');
    setFormTargetUrl('https://videx.news/sponsors');
    setFormIsActive(true);
    setIsFormOpen(true);
  };

  const openEditModal = (ad: SponsoredAdPlaceholder) => {
    if (!canManageChannelConfig) return;
    setEditingAd(ad);
    setFormSlotNumber(ad.slotNumber);
    setFormTitle(ad.title);
    setFormAdvertiser(ad.advertiser);
    setFormCategory(ad.category || 'General Sponsor');
    setFormImageUrl(ad.imageUrl);
    setFormTargetUrl(ad.targetUrl || 'https://videx.news/sponsors');
    setFormIsActive(ad.isActive);
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    try {
      const compressed = await compressImage(file, 1280, 720, 0.82);
      setFormImageUrl(compressed);
      showToast('Image uploaded');
    } catch {
      showToast('Could not process image file');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSaveAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAdvertiser.trim()) {
      showToast('Enter both ad title and advertiser name');
      return;
    }

    if (editingAd) {
      const updated = updateChannelAd(
        channelId,
        editingAd.id,
        {
          slotNumber: Math.min(MAX_ADS_PER_CHANNEL, Math.max(1, formSlotNumber)),
          title: formTitle.trim(),
          advertiser: formAdvertiser.trim(),
          category: formCategory,
          imageUrl: formImageUrl.trim(),
          targetUrl: formTargetUrl.trim() || 'https://videx.news/sponsors',
          isActive: formIsActive,
          channelScope: channelName,
        },
        channelName
      );
      if (updated) {
        setAds(getChannelAds(channelId, channelName));
        showToast(`Updated Slot #${updated.slotNumber}`);
      }
    } else {
      const res = addChannelAd(channelId, channelName, {
        slotNumber: Math.min(MAX_ADS_PER_CHANNEL, Math.max(1, formSlotNumber)),
        title: formTitle.trim(),
        advertiser: formAdvertiser.trim(),
        category: formCategory,
        imageUrl: formImageUrl.trim(),
        targetUrl: formTargetUrl.trim() || 'https://videx.news/sponsors',
        isActive: formIsActive,
      });
      if (res.error) {
        showToast(res.error);
        return;
      }
      setAds(getChannelAds(channelId, channelName));
      showToast(`Added Slot #${res.ad?.slotNumber} to ${channelName}`);
    }

    setIsFormOpen(false);
    setEditingAd(null);
  };

  const handleToggleAdActive = (ad: SponsoredAdPlaceholder) => {
    if (!canManageChannelConfig) return;
    updateChannelAd(channelId, ad.id, { isActive: !ad.isActive }, channelName);
    setAds(getChannelAds(channelId, channelName));
    showToast(`Slot #${ad.slotNumber} ${!ad.isActive ? 'activated' : 'paused'}`);
  };

  const handleDeleteAd = (adId: string) => {
    if (!canManageChannelConfig) return;
    deleteChannelAd(channelId, adId, channelName);
    setAds(getChannelAds(channelId, channelName));
    setDeletingAdId(null);
    showToast('Ad slot removed');
  };

  const handleResetDefaults = () => {
    if (!canManageChannelConfig) return;
    const starter = resetChannelAds(channelId, channelName);
    setAds(starter);
    setConfirmReset(false);
    showToast(`Reset ${channelName} to ${starter.length} starter ads`);
  };

  const handleSetLive = (ad: SponsoredAdPlaceholder) => {
    if (onSelectAsActiveSponsor) {
      onSelectAsActiveSponsor(ad);
      return;
    }
    window.dispatchEvent(
      new CustomEvent('videx_set_active_sponsor', {
        detail: {
          id: ad.id,
          title: ad.title,
          advertiser: ad.advertiser,
          category: ad.category,
          mediaUrl: ad.imageUrl,
          targetUrl: ad.targetUrl,
          ctaText: ad.ctaText,
          description: ad.description,
          badge: ad.badge,
        },
      })
    );
    showToast(`"${ad.advertiser}" set as active sponsor`);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[150] bg-zinc-900 text-white px-4 py-2.5 rounded-xl shadow-xl border border-zinc-700 flex items-center gap-2.5 text-xs font-semibold">
          <span>{toastMessage}</span>
          <button type="button" onClick={() => setToastMessage(null)} className="text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Channel AdSpace Control Summary */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-blue-600/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Megaphone className="w-3.5 h-3.5" />
                {channelName}
              </span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold font-mono ${
                  config.enabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'
                }`}
              >
                {config.enabled ? 'AdSpace ON' : 'AdSpace OFF'}
              </span>
              <span className="px-2 py-0.5 rounded-lg text-[11px] font-bold font-mono bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                {ads.length} / {config.maxAds} Ads (Max {MAX_ADS_PER_CHANNEL})
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Each channel supports up to <strong>{MAX_ADS_PER_CHANNEL} Ads</strong>. Slot capacity and activation are controlled by Channel Management.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {canManageChannelConfig ? (
              <>
                <button
                  type="button"
                  id="btn-add-channel-ad"
                  onClick={openAddModal}
                  disabled={isAtLimit}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Ad ({ads.length}/{config.maxAds})</span>
                </button>
                {confirmReset ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleResetDefaults}
                      className="px-2.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition cursor-pointer"
                    title="Reset channel ads to starter slots"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </>
            ) : (
              onOpenChannelManagement && (
                <button
                  type="button"
                  onClick={onOpenChannelManagement}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Open Channel Management</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )
            )}
          </div>
        </div>

        {/* Capacity Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            <span>
              Active in Rotation: <strong className="text-zinc-900 dark:text-white">{activeCount}</strong> • Rotation: <strong className="text-zinc-900 dark:text-white">{config.rotationSeconds}s</strong>
            </span>
            <span className="font-mono">
              {ads.length} / {config.maxAds} slots used
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                capacityPercent >= 95 ? 'bg-red-500' : capacityPercent >= 75 ? 'bg-amber-500' : 'bg-blue-600'
              }`}
              style={{ width: `${capacityPercent}%` }}
            />
          </div>
        </div>

        {/* Channel Management Governance Bar */}
        {canManageChannelConfig ? (
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* 1. Channel AdSpace Enable/Disable */}
            <label className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">Channel AdSpace</span>
                <span className="text-[11px] text-zinc-500">Enable ads on this channel</span>
              </div>
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => handleToggleChannelAdSpace(e.target.checked)}
                className="w-4 h-4 accent-blue-600 cursor-pointer"
              />
            </label>

            {/* 2. Channel Max Ads Limit (0 - 100) */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-900 dark:text-white flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-blue-500" />
                  Max Ads Limit
                </span>
                <input
                  type="number"
                  min={0}
                  max={MAX_ADS_PER_CHANNEL}
                  value={config.maxAds}
                  onChange={(e) => handleUpdateMaxAds(Number(e.target.value))}
                  aria-label="Max ads for channel"
                  className="w-16 px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-right font-mono font-bold text-xs text-zinc-900 dark:text-white"
                />
              </div>
              <input
                type="range"
                min={0}
                max={MAX_ADS_PER_CHANNEL}
                value={config.maxAds}
                onChange={(e) => handleUpdateMaxAds(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {/* 3. Channel Rotation Speed */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
              <span className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                Rotation Interval
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[10, 15, 30, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleUpdateRotationSecs(sec)}
                    className={`py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      config.rotationSeconds === sec
                        ? 'bg-blue-600 text-white'
                        : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                Ad slot allocation (up to {MAX_ADS_PER_CHANNEL} Ads/channel) and channel ad editing are managed exclusively in <strong>Channel Management</strong>.
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Simple Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Search ${channelName} ads by slot #, advertiser, or title...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-semibold shrink-0">
          {(['all', 'active', 'paused'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1 rounded-lg capitalize transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs font-bold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Ad Slots Grid */}
      {filteredAds.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-center space-y-2 bg-zinc-50/50 dark:bg-zinc-900/40">
          <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">No ads found for this filter</p>
          <p className="text-xs text-zinc-500">
            {canManageChannelConfig
              ? `Add up to ${config.maxAds} ads for ${channelName}.`
              : 'Channel Management has not added matching ads for this channel.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredAds.map((ad, idx) => {
            const withinCap = idx < config.maxAds;
            return (
              <div
                key={ad.id}
                className={`rounded-2xl border bg-white dark:bg-zinc-900 overflow-hidden flex flex-col justify-between transition ${
                  ad.isActive && withinCap && config.enabled
                    ? 'border-zinc-200 dark:border-zinc-800'
                    : 'border-zinc-200/70 dark:border-zinc-800/70 opacity-75'
                }`}
              >
                <div className="relative aspect-video bg-zinc-950 overflow-hidden">
                  <img src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                  <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-black/80 text-amber-400 font-mono text-[10px] font-bold">
                      Slot #{ad.slotNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        !withinCap
                          ? 'bg-red-600/90 text-white'
                          : ad.isActive && config.enabled
                          ? 'bg-emerald-600/90 text-white'
                          : 'bg-zinc-700/90 text-zinc-200'
                      }`}
                    >
                      {!withinCap ? 'Over Cap' : ad.isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300 block truncate">
                      {ad.advertiser}
                    </span>
                    <h4 className="text-xs font-bold truncate" title={ad.title}>
                      {ad.title}
                    </h4>
                  </div>
                </div>

                <div className="p-3 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-zinc-950/60 border-t border-zinc-100 dark:border-zinc-800">
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{ad.category}</span>

                  <div className="flex items-center gap-1 shrink-0">
                    {canManageChannelConfig && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleAdActive(ad)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                            ad.isActive
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {ad.isActive ? 'On' : 'Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(ad)}
                          className="p-1.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-zinc-700 dark:text-zinc-300 cursor-pointer"
                          title="Edit Ad"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAdId(ad.id)}
                          className="p-1.5 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 hover:bg-red-100 dark:hover:bg-red-900/40 text-zinc-700 dark:text-zinc-300 hover:text-red-500 cursor-pointer"
                          title="Delete Ad"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSetLive(ad)}
                      className="px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Preview as active sponsor"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Live</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Simplified Add / Edit Ad Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[140] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                {editingAd ? `Edit Ad Slot #${editingAd.slotNumber}` : `Add Ad to ${channelName}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingAd(null);
                }}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAd} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                    Slot (1-{MAX_ADS_PER_CHANNEL})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={MAX_ADS_PER_CHANNEL}
                    value={formSlotNumber}
                    onChange={(e) => setFormSlotNumber(parseInt(e.target.value, 10) || 1)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono font-bold text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                    Advertiser *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Sponsor brand name"
                    value={formAdvertiser}
                    onChange={(e) => setFormAdvertiser(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Ad Title *</label>
                <input
                  type="text"
                  required
                  placeholder="Headline for this ad slot"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  >
                    {AD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">Target URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formTargetUrl}
                    onChange={(e) => setFormTargetUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block">Ad Creative Image</label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    placeholder="Image URL (https://...)"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-mono"
                  />
                  <label className="px-3 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold flex items-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingImage ? '...' : 'Upload'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploadingImage} />
                  </label>
                </div>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Active in Channel Rotation</span>
                <input
                  type="checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 cursor-pointer"
                />
              </label>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditingAd(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                >
                  {editingAd ? 'Save Ad' : 'Add Ad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingAdId && (
        <div className="fixed inset-0 z-[145] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-sm rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Delete this ad slot?</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              This frees up 1 slot in {channelName}&apos;s {config.maxAds}-ad allocation.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDeletingAdId(null)}
                className="flex-1 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAd(deletingAdId)}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
