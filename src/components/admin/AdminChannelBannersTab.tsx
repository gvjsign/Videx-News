import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ImageIcon,
  Upload,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  ChevronsDown,
  Check,
  Search,
  Grid,
  Sparkles,
  CheckCircle2,
  Tv,
  Trash2,
  Eye,
  RefreshCw,
  X,
  MapPin,
  Monitor,
  Smartphone,
  SlidersHorizontal,
  Maximize2,
  Filter,
  CheckSquare,
  Clock,
  RotateCw,
  Play,
  Pause,
  Shuffle,
  Save,
  Power,
  Users,
} from 'lucide-react';
import { Channel } from '../../types';
import { CHANNEL_100_BANNERS, ChannelBannerItem } from '../../data/channelBanners';
import { compressImage } from '../../utils/imageUtils';

interface AdminChannelBannersTabProps {
  channels?: Channel[];
  onUpdateChannel?: (channel: Channel) => void;
  onSelectChannel?: (channelId: string) => void;
}

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export const AdminChannelBannersTab: React.FC<AdminChannelBannersTabProps> = ({
  channels = [],
  onUpdateChannel,
  onSelectChannel,
}) => {
  // District channels sorted in alphabetical order (A-Z)
  const districtChannels = useMemo(() => {
    return channels
      .filter((c) => {
        const name = (c.name || '').toLowerCase();
        return !name.includes('state news') && !name.includes('ap state');
      })
      .sort((a, b) => {
        const distA = a.locationInfo?.district || a.name || '';
        const distB = b.locationInfo?.district || b.name || '';
        return distA.localeCompare(distB, undefined, { sensitivity: 'base' });
      });
  }, [channels]);

  // Helper to determine channel state accurately
  const getChannelState = (c: Channel) => {
    if (
      c.id === 'ch-district-westgodavari' ||
      (c.name || '').toLowerCase().includes('west godavari') ||
      (c.locationInfo?.district || '').toLowerCase().includes('west godavari')
    ) {
      return 'Andhra Pradesh';
    }
    return c.locationInfo?.state || 'Andhra Pradesh';
  };

  // Available states extracted from district channels in alphabetical order (A-Z)
  const availableStates = useMemo(() => {
    const stateCounts = new Map<string, number>();
    districtChannels.forEach((c) => {
      const stateName = getChannelState(c);
      stateCounts.set(stateName, (stateCounts.get(stateName) || 0) + 1);
    });
    return Array.from(stateCounts.entries())
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => a.state.localeCompare(b.state, undefined, { sensitivity: 'base' }));
  }, [districtChannels]);

  // State filter for banners selector
  const [selectedState, setSelectedState] = useState<string>('all');

  // Channels filtered by selected state in alphabetical order (A-Z)
  const channelsInSelectedState = useMemo(() => {
    const base =
      selectedState === 'all'
        ? districtChannels
        : districtChannels.filter(
            (c) => getChannelState(c).toLowerCase() === selectedState.toLowerCase()
          );
    return [...base].sort((a, b) => {
      const distA = a.locationInfo?.district || a.name || '';
      const distB = b.locationInfo?.district || b.name || '';
      return distA.localeCompare(distB, undefined, { sensitivity: 'base' });
    });
  }, [districtChannels, selectedState]);

  // Selected Channel for Customization (defaults to first district channel)
  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => {
    return districtChannels[0]?.id || channels[0]?.id || 'ch-district-westgodavari';
  });
  const [bannerUpdateCount, setBannerUpdateCount] = useState<number>(0);

  const selectedChannel = useMemo(() => {
    const ch =
      channels.find((c) => c.id === selectedChannelId) ||
      channelsInSelectedState[0] ||
      districtChannels[0] ||
      channels[0];
    if (ch && typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_channel_banner_${ch.id}`);
      if (saved) {
        return { ...ch, bannerUrl: saved };
      }
    }
    return ch;
  }, [channels, channelsInSelectedState, districtChannels, selectedChannelId, bannerUpdateCount]);

  const handleStateChange = (stateVal: string) => {
    setSelectedState(stateVal);
    const filtered =
      stateVal === 'all'
        ? districtChannels
        : districtChannels.filter((c) => getChannelState(c).toLowerCase() === stateVal.toLowerCase());
    if (filtered.length > 0 && !filtered.some((c) => c.id === selectedChannelId)) {
      setSelectedChannelId(filtered[0].id);
    }
  };

  // Preview & Viewport State
  const [viewportMode, setViewportMode] = useState<ViewportMode>('desktop');
  const [showChannelOverlay, setShowChannelOverlay] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showBannerGalleryModal, setShowBannerGalleryModal] = useState<boolean>(false);
  const [gallerySearch, setGallerySearch] = useState<string>('');
  const [galleryCategory, setGalleryCategory] = useState<string>('All');
  const [batchModalBanner, setBatchModalBanner] = useState<ChannelBannerItem | null>(null);

  // Staged Upload State (Pending Save)
  const [pendingUploadedBanner, setPendingUploadedBanner] = useState<{
    channelId: string;
    dataUrl: string;
    fileName?: string;
  } | null>(null);
  const [isSavingBanner, setIsSavingBanner] = useState<boolean>(false);
  const [inactiveBannerIds, setInactiveBannerIds] = useState<Set<number>>(new Set());

  const toggleBannerActivation = (id: number) => {
    setInactiveBannerIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // 1-Minute Auto-Rotation State (60 seconds per rotation)
  const ROTATION_SECONDS = 60; // 1 minute = 60 seconds
  const [isAutoRotate10m, setIsAutoRotate10m] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('videx_channel_autorotate_10m');
      return saved !== null ? saved === 'true' : true;
    }
    return true;
  });

  const [rotationScope, setRotationScope] = useState<'all' | 'selected'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('videx_channel_rotation_scope');
      return (saved as 'all' | 'selected') || 'all';
    }
    return 'all';
  });

  const [currentThemeIndex, setCurrentThemeIndex] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('videx_channel_theme_index');
      if (saved) return parseInt(saved, 10) || 0;
      // Deterministic slot for "resume from where it started"
      const slot = Math.floor(Date.now() / 60000);
      return slot % CHANNEL_100_BANNERS.length;
    }
    return 0;
  });

  // Calculate remaining seconds in current 1-minute cycle
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    const mod = nowSec % ROTATION_SECONDS;
    return ROTATION_SECONDS - mod;
  });

  const galleryGridScrollRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Format MM:SS for countdown timer
  const formatCountdown = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const percentElapsed = Math.min(
    100,
    Math.max(0, ((ROTATION_SECONDS - secondsRemaining) / ROTATION_SECONDS) * 100)
  );

  // Trigger Rotate Banner function
  const triggerRotateBanner = (explicitIndex?: number) => {
    let nextIdx = 0;
    if (explicitIndex !== undefined) {
      nextIdx = explicitIndex;
    } else {
      // Clock-aligned index: Use current minute since epoch for "resume from where it started"
      nextIdx = Math.floor(Date.now() / 60000) % CHANNEL_100_BANNERS.length;
    }

    const nextBanner = CHANNEL_100_BANNERS[nextIdx];
    if (!nextBanner || !onUpdateChannel) return;

    setCurrentThemeIndex(nextIdx);
    if (typeof window !== 'undefined') {
      localStorage.setItem('videx_channel_theme_index', String(nextIdx));
      localStorage.setItem('videx_active_banner_url', nextBanner.url);
    }

    if (rotationScope === 'all') {
      districtChannels.forEach((ch) => {
        onUpdateChannel({ ...ch, bannerUrl: nextBanner.url });
      });
      showToast(`⚡ 1-Min Rotation: Applied Theme #${nextBanner.id} "${nextBanner.title}" to all ${districtChannels.length} channels`);
    } else if (selectedChannel) {
      onUpdateChannel({ ...selectedChannel, bannerUrl: nextBanner.url });
      showToast(`⚡ 1-Min Rotation: Applied Theme #${nextBanner.id} "${nextBanner.title}" to ${selectedChannel.name}`);
    }

    // Reset countdown to full 1 minute
    setSecondsRemaining(ROTATION_SECONDS);

    // Broadcast event for live channel pages
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('videx-channel-banner-rotate-1m', {
          detail: { banner: nextBanner, index: nextIdx }
        })
      );
    }
  };

  // 1-Minute interval timer for auto-rotation
  useEffect(() => {
    if (!isAutoRotate10m) return;

    const syncRotation = () => {
      // Deterministic clock-aligned slot (e.g. 2:32, 2:33)
      const now = Date.now();
      const slotIndex = Math.floor(now / 60000) % CHANNEL_100_BANNERS.length;
      
      // Update countdown to top of next minute
      const nowSec = Math.floor(now / 1000);
      setSecondsRemaining(60 - (nowSec % 60));

      if (slotIndex !== currentThemeIndex) {
        triggerRotateBanner(slotIndex);
      }
    };

    syncRotation();
    const interval = setInterval(syncRotation, 1000);
    return () => clearInterval(interval);
  }, [isAutoRotate10m, rotationScope, currentThemeIndex, selectedChannel, districtChannels]);

  const handleApplyBanner = (bannerItem: ChannelBannerItem, targetChannelId?: string) => {
    const targetId = targetChannelId || selectedChannel?.id;
    if (!targetId || !onUpdateChannel) return;

    const targetCh = channels.find((c) => c.id === targetId);
    if (!targetCh) return;

    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_channel_banner_${targetCh.id}`, bannerItem.url);
      localStorage.setItem(`videx_channel_banner_manual_${targetCh.id}`, 'true');
      window.dispatchEvent(
        new CustomEvent('videx-channel-banner-changed', {
          detail: { channelId: targetCh.id, bannerUrl: bannerItem.url },
        })
      );
    }
    setBannerUpdateCount((c) => c + 1);

    const updated = { ...targetCh, bannerUrl: bannerItem.url };
    onUpdateChannel(updated);
    showToast(`✓ Applied theme #${bannerItem.id} "${bannerItem.title}" to ${targetCh.name}`);
  };

  const handleApplyToAllDistricts = (bannerItem: ChannelBannerItem, scope: 'state' | 'all') => {
    if (!onUpdateChannel) return;
    const targets = scope === 'state' && selectedState !== 'all' ? channelsInSelectedState : districtChannels;
    targets.forEach((ch) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`videx_channel_banner_${ch.id}`, bannerItem.url);
        localStorage.setItem(`videx_channel_banner_manual_${ch.id}`, 'true');
      }
      onUpdateChannel({ ...ch, bannerUrl: bannerItem.url });
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('videx-channel-banner-changed', {
          detail: { bannerUrl: bannerItem.url, scope },
        })
      );
    }
    setBannerUpdateCount((c) => c + 1);
    const label =
      scope === 'state' && selectedState !== 'all'
        ? `all ${targets.length} stations in ${selectedState}`
        : `all ${districtChannels.length} regional stations nationwide`;
    showToast(`✓ Applied theme #${bannerItem.id} "${bannerItem.title}" to ${label}`);
    setBatchModalBanner(null);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const targetChannel = selectedChannel || districtChannels[0];
    if (!targetChannel) return;

    try {
      showToast(`⏳ Processing and optimizing image for ${targetChannel.name}...`);
      const dataUrl = await compressImage(file, 1920, 1080, 0.85);
      if (!dataUrl) {
        showToast('⚠️ Could not process image file.');
        return;
      }

      setPendingUploadedBanner({
        channelId: targetChannel.id,
        dataUrl,
        fileName: file.name,
      });

      showToast(`📷 Image uploaded! Review preview below and click "Save Banner" to apply.`);
    } catch (err) {
      console.error('Failed to process image upload', err);
      showToast('⚠️ Could not process image. Please try another file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSavePendingBanner = (explicitChannel?: Channel) => {
    const targetChannel =
      explicitChannel ||
      (pendingUploadedBanner ? channels.find((c) => c.id === pendingUploadedBanner.channelId) : null) ||
      selectedChannel;
    if (!targetChannel) return;

    setIsSavingBanner(true);
    const bannerToSave =
      pendingUploadedBanner && pendingUploadedBanner.channelId === targetChannel.id
        ? pendingUploadedBanner.dataUrl
        : (targetChannel.bannerUrl || CHANNEL_100_BANNERS[0].url);

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`videx_channel_banner_${targetChannel.id}`, bannerToSave);
        localStorage.setItem(`videx_channel_banner_manual_${targetChannel.id}`, 'true');
        window.dispatchEvent(
          new CustomEvent('videx-channel-banner-changed', {
            detail: { channelId: targetChannel.id, bannerUrl: bannerToSave },
          })
        );
      }

      setBannerUpdateCount((c) => c + 1);

      if (onUpdateChannel) {
        onUpdateChannel({ ...targetChannel, bannerUrl: bannerToSave });
      }

      setPendingUploadedBanner(null);
      showToast(`✅ Successfully saved and published banner for ${targetChannel.name}!`);
    } catch (err) {
      console.error('Failed to save banner', err);
      showToast('⚠️ Failed to save banner.');
    } finally {
      setIsSavingBanner(false);
    }
  };

  const handleDiscardPendingBanner = () => {
    setPendingUploadedBanner(null);
    showToast('Discarded uploaded image preview');
  };

  const handleResetBanner = () => {
    if (!selectedChannel || !onUpdateChannel) return;
    const defaultBanner = CHANNEL_100_BANNERS[0].url;
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`videx_channel_banner_${selectedChannel.id}`);
      localStorage.removeItem(`videx_channel_banner_manual_${selectedChannel.id}`);
      window.dispatchEvent(
        new CustomEvent('videx-channel-banner-changed', {
          detail: { channelId: selectedChannel.id, bannerUrl: defaultBanner },
        })
      );
    }
    setBannerUpdateCount((c) => c + 1);
    onUpdateChannel({ ...selectedChannel, bannerUrl: defaultBanner });
    showToast(`✓ Reset banner to default theme for ${selectedChannel.name}`);
  };



  const categories = useMemo(() => {
    const cats = Array.from(new Set(CHANNEL_100_BANNERS.map((b) => b.category)));
    return ['All', ...cats];
  }, []);

  const [showInactiveThemes, setShowInactiveThemes] = useState<boolean>(false);

  const filteredGalleryBanners = useMemo(() => {
    return CHANNEL_100_BANNERS.filter((banner) => {
      if (!showInactiveThemes && inactiveBannerIds.has(banner.id)) return false;
      const matchesCat = galleryCategory === 'All' || banner.category === galleryCategory;
      const q = gallerySearch.toLowerCase().trim();
      const matchesQuery =
        !q ||
        banner.title.toLowerCase().includes(q) ||
        banner.category.toLowerCase().includes(q) ||
        banner.id.toString() === q.replace('#', '');
      return matchesCat && matchesQuery;
    });
  }, [galleryCategory, gallerySearch, inactiveBannerIds, showInactiveThemes]);

  return (
    <div id="admin-channel-banners-tab" className="space-y-8 w-full max-w-7xl mx-auto pb-16 min-w-0 overflow-hidden">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 px-5 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-bold text-sm shadow-2xl flex items-center gap-3 border border-zinc-700/40 animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
          <button
            onClick={() => setToastMsg(null)}
            className="ml-2 p-1 hover:bg-white/10 rounded-full cursor-pointer"
            aria-label="Dismiss toast"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Header & Action Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
              <ImageIcon className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Channel Banners & Themes
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
              100 HD Themes
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              1-Min Auto-Rotation
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
            Preview, customize, and deploy curated high-definition header artwork across regional broadcasting channels with automatic 1-minute theme rotation.
          </p>
        </div>

        {/* Global Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel?.id && (
            <button
              type="button"
              id="admin-header-save-banner-btn"
              onClick={() => handleSavePendingBanner()}
              disabled={isSavingBanner}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer animate-pulse"
              title="Save newly uploaded banner"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingBanner ? 'Saving...' : 'Save Banner'}</span>
            </button>
          )}

          <label
            id="admin-upload-new-banner-btn"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            title={`Upload new image for ${selectedChannel?.name || 'selected channel'}`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload New Image</span>
            <input
              id="admin-upload-new-banner-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleBannerUpload}
            />
          </label>

          <button
            type="button"
            onClick={() => setShowBannerGalleryModal(true)}
            className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer border border-zinc-200 dark:border-zinc-700"
          >
            <Layers className="w-4 h-4" />
            <span>Open 100 Themes Directory</span>
          </button>
        </div>
      </div>

      {/* 1-Minute Auto-Rotation Control Center */}
      <div className="bg-gradient-to-r from-amber-500/10 via-blue-500/10 to-indigo-500/10 dark:from-amber-950/30 dark:via-blue-950/30 dark:to-indigo-950/30 border border-amber-300/50 dark:border-amber-700/40 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div
              className={`p-2.5 rounded-xl border shrink-0 transition-colors ${
                isAutoRotate10m
                  ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border-zinc-200 dark:border-zinc-700'
              }`}
            >
              <Clock className={`w-5 h-5 ${isAutoRotate10m ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <span>Channel Banners & Themes Rotation</span>
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    isAutoRotate10m
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isAutoRotate10m ? 'bg-emerald-500 animate-ping' : 'bg-zinc-400'
                    }`}
                  />
                  {isAutoRotate10m ? 'Rotating Every 1 Minute' : 'Rotation Paused'}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 max-w-xl">
                Automatically transitions channel artwork & themes across the 100 curated HD library every 1 minute.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Countdown Badge */}
            {isAutoRotate10m && (
              <div className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-zinc-800/90 border border-amber-300 dark:border-amber-700/50 shadow-2xs flex items-center gap-2">
                <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">Next In:</span>
                <span className="font-mono text-sm font-black text-amber-600 dark:text-amber-400">
                  {formatCountdown(secondsRemaining)}
                </span>
              </div>
            )}

            {/* Scope select */}
            <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setRotationScope('all');
                  localStorage.setItem('videx_channel_rotation_scope', 'all');
                }}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  rotationScope === 'all'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
                title="Apply 1-minute banner rotation to all stations nationwide"
              >
                All Stations ({districtChannels.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setRotationScope('selected');
                  localStorage.setItem('videx_channel_rotation_scope', 'selected');
                }}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  rotationScope === 'selected'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                }`}
                title="Apply 1-minute banner rotation to the active channel only"
              >
                Active Only
              </button>
            </div>

            {/* Manual Rotate Now Button */}
            <button
              type="button"
              onClick={() => triggerRotateBanner()}
              className="px-3.5 py-2 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
              title="Instantly rotate to next theme now without waiting 1 minute"
            >
              <RotateCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Rotate Now</span>
            </button>

            {/* Main Toggle Switch */}
            <button
              type="button"
              onClick={() => {
                const next = !isAutoRotate10m;
                setIsAutoRotate10m(next);
                localStorage.setItem('videx_channel_autorotate_10m', String(next));
                localStorage.setItem('videx_channel_autorotate', String(next));
                showToast(
                  next
                    ? '✓ 1-Minute Banner & Theme Rotation activated!'
                    : 'Banner rotation paused.'
                );
              }}
              className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                isAutoRotate10m ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
              role="switch"
              aria-checked={isAutoRotate10m}
              title="Toggle 1-minute banner auto-rotation"
            >
              <span
                className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-xs ${
                  isAutoRotate10m ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 1-minute progress bar */}
        {isAutoRotate10m && (
          <div className="mt-3.5 pt-3 border-t border-amber-200/40 dark:border-amber-700/20 flex items-center gap-3">
            <div className="flex-1 bg-zinc-200/80 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-blue-600 h-full transition-all duration-1000 rounded-full"
                style={{ width: `${percentElapsed}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">
              1-Min Cycle ({Math.round(percentElapsed)}%)
            </span>
          </div>
        )}
      </div>

      {/* Target Channel Station Selector Bar */}
      <div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* State Filter */}
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-zinc-500 shrink-0" />
            <label htmlFor="banners-state-filter" className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              State:
            </label>
            <select
              id="banners-state-filter"
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All States ({districtChannels.length} stations)</option>
              {availableStates.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state} ({s.count})
                </option>
              ))}
            </select>
          </div>

          <div className="h-4 w-px bg-zinc-300 dark:bg-zinc-700 hidden sm:block" />

          {/* Target Station Select */}
          <div className="flex items-center gap-2">
            <Tv className="w-4 h-4 text-zinc-500 shrink-0" />
            <label htmlFor="banners-target-station-select" className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Channel:
            </label>
            <select
              id="banners-target-station-select"
              value={selectedChannelId}
              onChange={(e) => setSelectedChannelId(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-900 dark:text-zinc-100 outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/20 max-w-[260px]"
            >
              {channelsInSelectedState.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Channel quick action */}
        {selectedChannel && onSelectChannel && (
          <button
            type="button"
            onClick={() => onSelectChannel(selectedChannel.id)}
            className="px-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Public Channel Page</span>
          </button>
        )}
      </div>

      {/* Cinematic Banner Canvas Preview */}
      {selectedChannel && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs">
          {/* Canvas Top Utility Bar */}
          <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/70 dark:bg-zinc-950/40">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Live Preview
              </span>
              <span className="text-xs text-zinc-400">•</span>
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {selectedChannel.name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Overlay Toggle */}
              <button
                type="button"
                onClick={() => setShowChannelOverlay(!showChannelOverlay)}
                className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                  showChannelOverlay
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900'
                    : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700'
                }`}
                title="Toggle channel branding overlay in preview"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Branding Overlay</span>
              </button>

              {/* Viewport Width Toggles */}
              <div className="flex items-center bg-zinc-200/80 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-300/60 dark:border-zinc-700">
                <button
                  type="button"
                  onClick={() => setViewportMode('desktop')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewportMode === 'desktop'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                  title="Desktop Ultra-Wide"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('tablet')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewportMode === 'tablet'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                  title="Tablet Screen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode('mobile')}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    viewportMode === 'mobile'
                      ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs'
                      : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                  title="Mobile Viewport"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Staged Upload Notification Bar */}
          {pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id && (
            <div className="mx-4 sm:mx-6 mt-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-blue-500/10 to-emerald-500/15 border-2 border-emerald-500 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md animate-bounce">
                  <Save className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-sm text-zinc-900 dark:text-white">
                      New Banner Uploaded — Ready to Save
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-600 text-white tracking-wider">
                      Draft Preview
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    {pendingUploadedBanner.fileName ? `${pendingUploadedBanner.fileName} • ` : ''}Previewing image for <strong>{selectedChannel.name}</strong>. Click <strong>Save Banner</strong> to commit changes.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  id="btn-save-uploaded-channel-banner"
                  onClick={() => handleSavePendingBanner()}
                  disabled={isSavingBanner}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingBanner ? 'Saving...' : 'Save Banner'}</span>
                </button>
                <button
                  type="button"
                  id="btn-discard-uploaded-channel-banner"
                  onClick={handleDiscardPendingBanner}
                  disabled={isSavingBanner}
                  className="px-3.5 py-2.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Discard</span>
                </button>
              </div>
            </div>
          )}

          {/* Banner Container */}
          <div className="p-4 sm:p-6 flex justify-center bg-zinc-100 dark:bg-zinc-950/70">
            <div
              className={`relative overflow-hidden rounded-xl border border-zinc-300 dark:border-zinc-800 bg-zinc-900 transition-all duration-300 shadow-sm ${
                viewportMode === 'mobile'
                  ? 'w-[360px] h-36 sm:h-40'
                  : viewportMode === 'tablet'
                  ? 'w-[720px] h-48 sm:h-52'
                  : 'w-full h-56 sm:h-64 md:h-72'
              }`}
            >
              {pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id && (
                <div className="absolute top-3 left-3 z-30 px-2.5 py-1 rounded-full bg-emerald-600/90 backdrop-blur-xs text-white font-black text-xs shadow-lg flex items-center gap-1.5 animate-pulse">
                  <Save className="w-3.5 h-3.5" />
                  <span>Unsaved Upload Preview</span>
                </div>
              )}

              {/* Blurred background layer outside / underneath the framed image */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img
                  src={
                    pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id
                      ? pendingUploadedBanner.dataUrl
                      : (selectedChannel.bannerUrl || CHANNEL_100_BANNERS[0].url)
                  }
                  alt=""
                  className="w-full h-full object-cover filter blur-xl scale-110 opacity-70"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-lg" />
              </div>

              {/* Framed Sharp Inner Image */}
              <div className="absolute inset-2 sm:inset-3 rounded-xl sm:rounded-2xl border-2 border-white/90 dark:border-zinc-800/90 shadow-[0_10px_30px_rgba(0,0,0,0.5)] pointer-events-none z-10 overflow-hidden flex items-center justify-center bg-black/40">
                <div className="absolute inset-0 border border-black/20 dark:border-white/20 rounded-lg sm:rounded-xl pointer-events-none z-20" />
                <img
                  src={
                    pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id
                      ? pendingUploadedBanner.dataUrl
                      : (selectedChannel.bannerUrl || CHANNEL_100_BANNERS[0].url)
                  }
                  alt={`${selectedChannel.name} Header Banner`}
                  className="w-full h-full object-cover object-center select-none"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Realistic Channel Overlay Simulation */}
              {showChannelOverlay && (
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between text-white select-none">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-white/80 bg-blue-600 flex items-center justify-center font-bold text-sm sm:text-base text-white shadow-md">
                      {selectedChannel.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-sm sm:text-base flex items-center gap-1.5 drop-shadow-sm">
                        <span>{selectedChannel.name}</span>
                        {selectedChannel.isVerified && (
                          <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-white/80 inline-flex items-center gap-1" title="Subscribers" aria-label="Subscribers">
                        <Users className="w-3.5 h-3.5 shrink-0" />
                        <span>{selectedChannel.subscribers || '100K'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-xs text-white">
                      Subscribed
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Canvas Bottom Action Bar */}
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Recommended Aspect Ratio: 16:9 or 21:9 Ultra-Wide (min. 1920 × 1080px)
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Save Banner Button */}
              <button
                type="button"
                id="btn-save-channel-banner-action"
                onClick={() => handleSavePendingBanner()}
                disabled={isSavingBanner}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                  pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id
                    ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white ring-2 ring-emerald-400/80 shadow-md animate-pulse'
                    : 'bg-emerald-600/90 hover:bg-emerald-600 text-white'
                }`}
                title={`Save current banner for ${selectedChannel.name}`}
              >
                <Save className="w-3.5 h-3.5" />
                <span>
                  {isSavingBanner
                    ? 'Saving...'
                    : pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id
                    ? 'Save Banner *'
                    : 'Save Banner'}
                </span>
              </button>

              <label
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                title={`Upload new image for ${selectedChannel.name}`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleBannerUpload}
                />
              </label>

              {pendingUploadedBanner && pendingUploadedBanner.channelId === selectedChannel.id && (
                <button
                  type="button"
                  onClick={handleDiscardPendingBanner}
                  className="px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                  title="Discard uploaded draft"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Discard</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResetBanner}
                className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Reset banner to default"
              >
                <Trash2 className="w-3.5 h-3.5 text-zinc-500" />
                <span>Reset to Default</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const currBanner = CHANNEL_100_BANNERS.find((b) => b.url === selectedChannel.bannerUrl);
                  if (currBanner) setBatchModalBanner(currBanner);
                }}
                className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Deploy to All Stations</span>
              </button>
            </div>
          </div>
        </div>
      )}



      {/* Embedded Directory Grid Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <Grid className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Full Themes Catalog</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Browse the curated repository organized across modern broadcasting aesthetics.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by title or #ID..."
              value={gallerySearch}
              onChange={(e) => setGallerySearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {gallerySearch && (
              <button
                onClick={() => setGallerySearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? CHANNEL_100_BANNERS.length
                : CHANNEL_100_BANNERS.filter((b) => b.category === cat).length;
            const isSelected = galleryCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Themes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full min-w-0">
          {filteredGalleryBanners.slice(0, 32).map((bannerItem) => {
            const isActive = selectedChannel?.bannerUrl === bannerItem.url;
            return (
              <div
                key={bannerItem.id}
                className={`rounded-xl overflow-hidden border transition-all bg-zinc-50 dark:bg-zinc-900/40 flex flex-col ${
                  isActive
                    ? 'border-blue-600 ring-2 ring-blue-500/20'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="relative h-28 w-full overflow-hidden bg-zinc-900">
                  <img
                    src={bannerItem.url}
                    alt={bannerItem.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    <span className="px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-bold text-white">
                      #{bannerItem.id}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-900/70 text-[10px] font-medium text-zinc-200">
                      {bannerItem.category}
                    </span>
                  </div>

                  {isActive && (
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs">
                      <Check className="w-3 h-3" />
                      <span>Active</span>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                      {bannerItem.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApplyBanner(bannerItem)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                          : 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {isActive ? 'Applied' : 'Apply'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBatchModalBanner(bannerItem)}
                      className="px-2 py-1 rounded-md bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium cursor-pointer"
                      title="Batch deploy to stations"
                    >
                      Deploy
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredGalleryBanners.length > 32 && (
          <div className="text-center pt-2">
            <button
              onClick={() => setShowBannerGalleryModal(true)}
              className="px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-bold cursor-pointer transition-colors"
            >
              View All {filteredGalleryBanners.length} Themes in Directory Explorer
            </button>
          </div>
        )}
      </div>

      {/* Batch Deploy Modal */}
      {batchModalBanner && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setBatchModalBanner(null)}
        >
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                  Batch Deploy Artwork
                </h3>
              </div>
              <button
                onClick={() => setBatchModalBanner(null)}
                className="text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="relative h-28 w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <img
                  src={batchModalBanner.url}
                  alt={batchModalBanner.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-2 left-2 text-white">
                  <div className="text-xs font-bold">{batchModalBanner.title}</div>
                  <div className="text-[10px] text-zinc-300">Theme #{batchModalBanner.id} • {batchModalBanner.category}</div>
                </div>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-1">
                Choose which broadcasting channels should receive this header artwork:
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleApplyBanner(batchModalBanner);
                  setBatchModalBanner(null);
                }}
                className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white">
                    Apply only to {selectedChannel?.name}
                  </div>
                  <div className="text-[11px] text-zinc-500">Single station update</div>
                </div>
                <Check className="w-4 h-4 text-blue-600" />
              </button>

              {selectedState !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleApplyToAllDistricts(batchModalBanner, 'state')}
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-left transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-white">
                      Apply to all {channelsInSelectedState.length} stations in {selectedState}
                    </div>
                    <div className="text-[11px] text-zinc-500">State-wide deployment</div>
                  </div>
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                </button>
              )}

              <button
                type="button"
                onClick={() => handleApplyToAllDistricts(batchModalBanner, 'all')}
                className="w-full p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100/50 text-left transition-colors flex items-center justify-between cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-blue-900 dark:text-blue-200">
                    Apply to all {districtChannels.length} regional stations
                  </div>
                  <div className="text-[11px] text-blue-700/70 dark:text-blue-300/70">Full network batch rollout</div>
                </div>
                <Layers className="w-4 h-4 text-blue-600" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full 100 Themes Directory Modal */}
      {showBannerGalleryModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setShowBannerGalleryModal(false)}
        >
          <div
            className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 bg-zinc-50/80 dark:bg-zinc-950/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-600 text-white">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                    100 HD Thematic Banners Directory
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Target station: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{selectedChannel?.name}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowBannerGalleryModal(false)}
                className="w-8 h-8 rounded-lg bg-zinc-200/80 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Toolbar */}
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 space-y-3 bg-white dark:bg-zinc-900">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search themes..."
                    value={gallerySearch}
                    onChange={(e) => setGallerySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="text-xs font-medium text-zinc-500">
                  Showing {filteredGalleryBanners.length} of {CHANNEL_100_BANNERS.length} themes
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      galleryCategory === cat
                        ? 'bg-blue-600 text-white'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Grid */}
            <div ref={galleryGridScrollRef} className="p-4 sm:p-6 flex-1 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full min-w-0">
                {filteredGalleryBanners.map((bannerItem) => {
                  const isActive = selectedChannel?.bannerUrl === bannerItem.url;
                  return (
                    <div
                      key={bannerItem.id}
                      className={`rounded-xl overflow-hidden border transition-all bg-zinc-50 dark:bg-zinc-900/40 flex flex-col ${
                        isActive
                          ? 'border-blue-600 ring-2 ring-blue-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="relative h-28 w-full overflow-hidden bg-zinc-900">
                        <img
                          src={bannerItem.url}
                          alt={bannerItem.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <div className="absolute top-2 left-2 flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-black/60 text-[10px] font-bold text-white">
                            #{bannerItem.id}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-900/70 text-[10px] font-medium text-zinc-200">
                            {bannerItem.category}
                          </span>
                        </div>

                        {isActive && (
                          <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-xs">
                            <Check className="w-3 h-3" />
                            <span>Active</span>
                          </div>
                        )}
                      </div>

                      <div className="p-3 bg-white dark:bg-zinc-900 flex items-center justify-between gap-2 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="min-w-0">
                          <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {bannerItem.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleApplyBanner(bannerItem)}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                : 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400'
                            }`}
                          >
                            {isActive ? 'Applied' : 'Apply'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between text-xs text-zinc-500">
              <div>Total Curated Banners: {CHANNEL_100_BANNERS.length}</div>
              <button
                onClick={() => setShowBannerGalleryModal(false)}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-semibold rounded-lg cursor-pointer transition-colors"
              >
                Close Directory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
