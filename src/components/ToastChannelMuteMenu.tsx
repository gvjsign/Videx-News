import React, { useState, useMemo } from 'react';
import {
  Bell,
  BellOff,
  Search,
  X,
  SlidersHorizontal,
  Radio,
  CheckCheck,
  VolumeX,
  ShieldAlert,
  Activity,
  ArrowUpDown,
  Tag
} from 'lucide-react';
import { Channel, Video, MuteCategory } from '../types';
import { formatTimeAgo } from '../utils/dateUtils';

export type ToastChannelSortMode = 'recently-blocked' | 'recently-active';
export type ToastChannelFilterTab = 'all' | 'muted' | 'unmuted';

export interface ToastChannelMuteMenuProps {
  channels: Channel[];
  videos: Video[];
  mutedChannelCategories: Record<string, MuteCategory[]>;
  mutedChannelTimestamps: Record<string, number>;
  lastBlockedChannelId: string | null;
  isMuteButtonShaking: boolean;
  activeChannel?: Channel | null;
  onToggleMute: (channelId: string, channelName?: string, category?: MuteCategory) => void;
  onToggleLiveNotifications?: (enable: boolean) => void;
  onToggleAllLiveAlerts?: (enable: boolean) => void;
  onUnmuteAll?: () => void;
  onClose: () => void;
  variant?: 'popover' | 'inline';
  autoDismissOnToggle?: boolean;
}

export const ToastChannelMuteMenu: React.FC<ToastChannelMuteMenuProps> = ({
  channels,
  videos,
  mutedChannelCategories,
  mutedChannelTimestamps,
  lastBlockedChannelId,
  isMuteButtonShaking,
  activeChannel,
  onToggleMute,
  onToggleLiveNotifications,
  onToggleAllLiveAlerts,
  onUnmuteAll,
  onClose,
  variant = 'popover',
  autoDismissOnToggle = false,
}) => {
  const [sortMode, setSortMode] = useState<ToastChannelSortMode>(() => {
    try {
      const saved = localStorage.getItem('videx_toast_mute_sort_mode');
      return saved === 'recently-active' ? 'recently-active' : 'recently-blocked';
    } catch {
      return 'recently-blocked';
    }
  });

  const [filterTab, setFilterTab] = useState<ToastChannelFilterTab>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');

  // News Category Alert Mutes State (Politics, Sports, Tech, etc.)
  const [mutedNewsCategories, setMutedNewsCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_muted_news_categories');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const handleToggleCategoryMute = (cat: string) => {
    setMutedNewsCategories(prev => {
      const exists = prev.includes(cat);
      const next = exists ? prev.filter(c => c !== cat) : [...prev, cat];
      try {
        localStorage.setItem('videx_muted_news_categories', JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('videx_muted_news_categories_updated', { detail: { muted: next } }));
      } catch {}
      return next;
    });
  };

  const handleSetSortMode = (mode: ToastChannelSortMode) => {
    setSortMode(mode);
    try {
      localStorage.setItem('videx_toast_mute_sort_mode', mode);
    } catch (e) {
      console.warn('Failed to save toast sort mode', e);
    }
  };

  const handleUnmuteAll = () => {
    if (onUnmuteAll) {
      onUnmuteAll();
      if (autoDismissOnToggle) {
        onClose();
      }
    }
  };

  // Check if live alerts are globally silenced via special key or all channels
  const isGlobalLiveMuted = useMemo(() => {
    return (
      (mutedChannelCategories['__GLOBAL__'] || []).includes('live_alerts') ||
      (mutedChannelCategories['global'] || []).includes('live_alerts')
    );
  }, [mutedChannelCategories]);

  // Count how many channels currently have 'live_alerts' disabled (muted)
  const liveDisabledCount = useMemo(() => {
    return channels.filter((c) => (mutedChannelCategories[c.id] || []).includes('live_alerts')).length;
  }, [channels, mutedChannelCategories]);

  // Live notifications are considered enabled when not explicitly silenced globally or for all channels
  const isLiveGloballyEnabled = useMemo(() => {
    if (isGlobalLiveMuted) return false;
    if (channels.length === 0) return true;
    return liveDisabledCount < channels.length;
  }, [isGlobalLiveMuted, channels.length, liveDisabledCount]);

  const handleToggleGlobalLive = () => {
    const nextEnable = !isLiveGloballyEnabled;
    const toggleHandler = onToggleLiveNotifications || onToggleAllLiveAlerts;
    if (toggleHandler) {
      toggleHandler(nextEnable);
    } else {
      channels.forEach((ch) => {
        const isLiveMuted = (mutedChannelCategories[ch.id] || []).includes('live_alerts');
        if (nextEnable && isLiveMuted) {
          onToggleMute(ch.id, ch.name, 'live_alerts');
        } else if (!nextEnable && !isLiveMuted) {
          onToggleMute(ch.id, ch.name, 'live_alerts');
        }
      });
    }
  };

  // Compute the most recent activity timestamp for each channel from videos
  const channelLatestActivityMap = useMemo(() => {
    const map = new Map<string, number>();
    videos.forEach((v) => {
      const chId = v.channelId;
      const ts = v.uploadTimestamp || (v.uploadedAt ? new Date(v.uploadedAt).getTime() : 0) || Date.now() - 3600000;
      if (chId) {
        const prev = map.get(chId) || 0;
        if (ts > prev) map.set(chId, ts);
      }
      if (v.channelName) {
        const prev = map.get(v.channelName) || 0;
        if (ts > prev) map.set(v.channelName, ts);
      }
    });
    return map;
  }, [videos]);

  // Sort and filter the channels
  const processedChannels = useMemo(() => {
    let list = [...channels];

    if (searchFilter.trim()) {
      const q = searchFilter.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.handle && c.handle.toLowerCase().includes(q))
      );
    }

    const getMutedCount = (id: string) => (mutedChannelCategories[id] || []).length;
    const getLastBlockTs = (id: string) => mutedChannelTimestamps[id] || 0;

    if (filterTab === 'muted') {
      list = list.filter((c) => getMutedCount(c.id) > 0);
    } else if (filterTab === 'unmuted') {
      list = list.filter((c) => getMutedCount(c.id) === 0);
    }

    list.sort((a, b) => {
      const aMuted = getMutedCount(a.id) > 0;
      const bMuted = getMutedCount(b.id) > 0;

      if (sortMode === 'recently-blocked') {
        if (aMuted && !bMuted) return -1;
        if (!aMuted && bMuted) return 1;
        const aBlockTs = getLastBlockTs(a.id);
        const bBlockTs = getLastBlockTs(b.id);
        if (aBlockTs !== bBlockTs) return bBlockTs - aBlockTs;
      } else {
        const aTs = channelLatestActivityMap.get(a.id) || channelLatestActivityMap.get(a.name) || 0;
        const bTs = channelLatestActivityMap.get(b.id) || channelLatestActivityMap.get(b.name) || 0;
        if (aTs !== bTs) return bTs - aTs;
      }
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [channels, mutedChannelCategories, mutedChannelTimestamps, filterTab, searchFilter, sortMode, channelLatestActivityMap]);

  const mutedCount = useMemo(() => {
    return channels.filter((c) => (mutedChannelCategories[c.id] || []).length > 0).length;
  }, [channels, mutedChannelCategories]);

  const unmutedCount = channels.length - mutedCount;

  return (
    <div className={`${variant === 'popover' ? 'absolute right-0 top-11 w-80 sm:w-96 bg-zinc-900 dark:bg-zinc-50 border border-zinc-800 dark:border-zinc-200 shadow-2xl rounded-2xl p-3.5 z-50 animate-in fade-in zoom-in-95 duration-200' : 'w-full bg-zinc-900/90 dark:bg-zinc-100/90 backdrop-blur-md rounded-2xl p-3 border border-zinc-800 dark:border-zinc-300'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-800 dark:border-zinc-200">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-400 dark:text-amber-600 flex items-center justify-center font-bold">
            <BellOff className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white dark:text-zinc-900">Toast Notifications Filter &amp; Mute</h3>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500">Silence topics or specific channels</p>
          </div>
        </div>

        {variant === 'popover' && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white dark:hover:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
            title="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Global Live Notifications Master Switch */}
      <div className="p-2.5 rounded-xl bg-zinc-950/60 dark:bg-zinc-200/60 border border-zinc-800 dark:border-zinc-300 mb-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Radio className={`w-4 h-4 shrink-0 ${isLiveGloballyEnabled ? 'text-emerald-400 animate-pulse' : 'text-zinc-500'}`} />
          <div className="min-w-0">
            <div className="text-xs font-bold text-white dark:text-zinc-900 truncate">Global Live Alerts</div>
            <div className="text-[10px] text-zinc-400 dark:text-zinc-500">
              {isLiveGloballyEnabled ? 'Broadcasting live alerts' : 'Live alerts muted'}
            </div>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isLiveGloballyEnabled}
          onClick={handleToggleGlobalLive}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
            isLiveGloballyEnabled ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-zinc-700'
          }`}
          title={isLiveGloballyEnabled ? 'Mute all live alerts globally' : 'Enable live alerts globally'}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
              isLiveGloballyEnabled ? 'translate-x-4' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* SPECIFIC NEWS CATEGORY ALERT MUTES (Politics, Sports, Tech, etc.) */}
      <div className="space-y-2 py-2 mb-2.5 border-t border-b border-zinc-800 dark:border-zinc-200">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-300 dark:text-zinc-700">
          <span className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-purple-400" />
            <span>News Category Alert Mutes</span>
          </span>
          <span className="text-[10px] text-zinc-400 font-normal">Filter by topic</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {['Politics', 'Sports', 'Technology', 'Science', 'Business', 'Weather', 'Culture', 'World'].map(cat => {
            const isMuted = mutedNewsCategories.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleToggleCategoryMute(cat)}
                className={`flex items-center justify-between px-2 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  isMuted 
                    ? 'bg-red-950/70 text-red-300 border-red-800/70 shadow-xs' 
                    : 'bg-zinc-800/60 dark:bg-zinc-200 text-zinc-300 dark:text-zinc-700 border-zinc-700 dark:border-zinc-300 hover:bg-zinc-800'
                }`}
                title={isMuted ? `Unmute ${cat} notifications` : `Mute ${cat} notifications`}
              >
                <span className="truncate">{cat}</span>
                <span className={`text-[8px] font-black uppercase px-1 py-0.5 rounded ${isMuted ? 'bg-red-900 text-white' : 'bg-zinc-900 text-zinc-400'}`}>
                  {isMuted ? 'Muted' : 'Active'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort Mode Selector */}
      <div className="space-y-1.5 mb-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-zinc-300 dark:text-zinc-700">
          <span>Sort Channels By</span>
          <span className="text-zinc-400 font-normal">
            {sortMode === 'recently-blocked' ? 'Muted First' : 'Activity First'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-zinc-950/60 dark:bg-zinc-200/60 rounded-xl border border-zinc-800/80 dark:border-zinc-300/80">
          <button
            type="button"
            onClick={() => handleSetSortMode('recently-blocked')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortMode === 'recently-blocked'
                ? 'bg-amber-500/25 text-amber-300 dark:text-amber-700 shadow-xs border border-amber-500/40'
                : 'text-zinc-400 dark:text-zinc-600 hover:text-zinc-200 dark:hover:text-zinc-800 hover:bg-zinc-800/40 dark:hover:bg-zinc-300/40'
            }`}
            title="Sort by Most Recently Blocked / Muted channels"
          >
            <ShieldAlert className="w-3 h-3 text-amber-400 dark:text-amber-600 shrink-0" />
            <span className="truncate">Most Recently Blocked</span>
          </button>

          <button
            type="button"
            onClick={() => handleSetSortMode('recently-active')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              sortMode === 'recently-active'
                ? 'bg-blue-500/25 text-blue-300 dark:text-blue-700 shadow-xs border border-blue-500/40'
                : 'text-zinc-400 dark:text-zinc-600 hover:text-zinc-200 dark:hover:text-zinc-800 hover:bg-zinc-800/40 dark:hover:bg-zinc-300/40'
            }`}
            title="Sort by Most Recently Active broadcast channels"
          >
            <Activity className="w-3 h-3 text-blue-400 dark:text-blue-600 shrink-0" />
            <span className="truncate">Most Recently Active</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Box */}
      <div className="space-y-1.5 mb-2">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 flex-1">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-2 py-0.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                filterTab === 'all'
                  ? 'bg-zinc-700 text-white dark:bg-zinc-300 dark:text-zinc-900'
                  : 'text-zinc-400 hover:bg-zinc-800 dark:hover:bg-zinc-200'
              }`}
            >
              All ({channels.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('muted')}
              className={`px-2 py-0.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                filterTab === 'muted'
                  ? 'bg-amber-500/30 text-amber-300 dark:text-amber-700'
                  : 'text-zinc-400 hover:bg-zinc-800 dark:hover:bg-zinc-200'
              }`}
            >
              Muted ({mutedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('unmuted')}
              className={`px-2 py-0.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                filterTab === 'unmuted'
                  ? 'bg-blue-500/30 text-blue-300 dark:text-blue-700'
                  : 'text-zinc-400 hover:bg-zinc-800 dark:hover:bg-zinc-200'
              }`}
            >
              Active ({unmutedCount})
            </button>
          </div>

          {mutedCount > 0 && onUnmuteAll && (
            <button
              type="button"
              onClick={handleUnmuteAll}
              className="text-xs font-bold text-amber-400 dark:text-amber-600 hover:underline shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded cursor-pointer"
              title="Unmute all muted channels"
            >
              <Bell className="w-2.5 h-2.5" />
              <span>Unmute All</span>
            </button>
          )}
        </div>

        {/* Search filter input */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search channels..."
            className="w-full h-7 pl-7 pr-6 text-xs bg-zinc-950/70 dark:bg-zinc-200/70 border border-zinc-800 dark:border-zinc-300 rounded-lg text-zinc-200 dark:text-zinc-800 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
          {searchFilter && (
            <button
              type="button"
              onClick={() => setSearchFilter('')}
              className="absolute right-1.5 p-0.5 text-zinc-400 hover:text-white dark:hover:text-zinc-900 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Channel List with Individual Toggle Switches */}
      <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 divide-y divide-zinc-800/40 dark:divide-zinc-200/40">
        {processedChannels.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500">
            {searchFilter ? 'No matching channels found' : 'No channels in this view'}
          </div>
        ) : (
          processedChannels.map((ch) => {
            const mutedCats = mutedChannelCategories[ch.id] || [];
            const isMuted = mutedCats.length > 0;
            const isFullyMuted = mutedCats.length === 2;
            const isLiveAlertsMuted = mutedCats.includes('live_alerts');
            const isLiveAlertsEnabled = !isLiveAlertsMuted;
            const isUploadsMuted = mutedCats.includes('standard_uploads');

            const isChannelShaking =
              isMuteButtonShaking &&
              (lastBlockedChannelId === ch.id || (!lastBlockedChannelId && isMuted));
            const activeTs = channelLatestActivityMap.get(ch.id) || channelLatestActivityMap.get(ch.name);

            return (
              <div
                key={ch.id}
                className={`pt-2 pb-2 flex flex-col gap-2 transition-colors rounded-xl px-2.5 group ${
                  isChannelShaking
                    ? 'animate-mute-blocked-shake bg-amber-500/25 text-amber-300 dark:text-amber-700 border border-amber-400'
                    : isMuted
                    ? 'bg-amber-500/10 hover:bg-amber-500/15'
                    : 'hover:bg-zinc-800/60 dark:hover:bg-zinc-200/60'
                }`}
              >
                {/* Channel Info Row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="relative shrink-0">
                      <div className="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center font-black text-xs border border-zinc-700 dark:border-zinc-300 select-none">
                        {ch.name.charAt(0)}
                      </div>
                      {isMuted && (
                        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center border border-zinc-900 dark:border-white shadow-sm">
                          <VolumeX className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold truncate text-zinc-100 dark:text-zinc-900">
                          {ch.name}
                        </span>
                        {ch.isVerified && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" title="Verified Channel" />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                        {isMuted ? (
                          <span className="text-amber-400 dark:text-amber-600 font-bold flex items-center gap-0.5 truncate">
                            <ShieldAlert className="w-3 h-3 shrink-0" />
                            {isFullyMuted ? 'Muted All Updates' : isLiveAlertsMuted ? 'Live Muted' : 'Uploads Muted'}
                          </span>
                        ) : activeTs ? (
                          <span className="truncate">Active {formatTimeAgo(activeTs)}</span>
                        ) : (
                          <span className="truncate">{ch.handle || ch.subscribers}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Main Mute Toggle (All or Nothing) */}
                  <button
                    type="button"
                    onClick={() => onToggleMute(ch.id, ch.name)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 active:scale-95 border ${
                      isFullyMuted
                        ? 'bg-amber-500 text-zinc-950 border-amber-600 shadow-sm'
                        : isMuted
                        ? 'bg-amber-500/30 text-amber-300 dark:text-amber-700 border-amber-500/40'
                        : 'bg-zinc-800 hover:bg-zinc-700 dark:bg-zinc-200 dark:hover:bg-zinc-300 text-zinc-300 dark:text-zinc-700 border-zinc-700 dark:border-zinc-300'
                    }`}
                    title={isFullyMuted ? `Unmute all updates from ${ch.name}` : `Mute all updates from ${ch.name}`}
                  >
                    {isFullyMuted ? (
                      <>
                        <BellOff className="w-3 h-3 shrink-0" />
                        <span>Unmute All</span>
                      </>
                    ) : (
                      <>
                        <Bell className="w-3 h-3 shrink-0" />
                        <span>{isMuted ? 'Mute All' : 'Mute'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Channel Category Toggle Switches Row */}
                <div className="flex flex-col gap-1.5 mt-0.5 pl-9">
                  {/* Live Notifications Toggle Switch */}
                  <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-zinc-950/40 dark:bg-zinc-200/40 border border-zinc-800/60 dark:border-zinc-300/60">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Radio
                        className={`w-3 h-3 shrink-0 ${
                          isLiveAlertsEnabled
                            ? 'text-emerald-400 dark:text-emerald-600 animate-pulse'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      />
                      <span className="text-[11px] font-semibold text-zinc-200 dark:text-zinc-800 truncate">
                        Live Notifications
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[9px] font-black uppercase ${
                          isLiveAlertsEnabled
                            ? 'text-emerald-400 dark:text-emerald-600'
                            : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {isLiveAlertsEnabled ? 'ON' : 'OFF'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        id={`toggle-switch-live-${ch.id}`}
                        aria-checked={isLiveAlertsEnabled}
                        aria-label={`Toggle Live notifications for ${ch.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleMute(ch.id, ch.name, 'live_alerts');
                        }}
                        className={`relative inline-flex h-4 w-7.5 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                          isLiveAlertsEnabled
                            ? 'bg-emerald-500 dark:bg-emerald-600 shadow-[0_0_6px_rgba(16,185,129,0.3)]'
                            : 'bg-zinc-700 dark:bg-zinc-400'
                        }`}
                        title={
                          isLiveAlertsEnabled
                            ? `Disable Live notifications for ${ch.name}`
                            : `Enable Live notifications for ${ch.name}`
                        }
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            isLiveAlertsEnabled ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Standard Uploads Toggle Switch */}
                  <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-zinc-950/20 dark:bg-zinc-200/20 border border-zinc-800/40 dark:border-zinc-300/40">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCheck
                        className={`w-3 h-3 shrink-0 ${
                          !isUploadsMuted
                            ? 'text-blue-400 dark:text-blue-600'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      />
                      <span className="text-[11px] font-semibold text-zinc-300 dark:text-zinc-700 truncate">
                        Upload Alerts
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[9px] font-black uppercase ${
                          !isUploadsMuted
                            ? 'text-blue-400 dark:text-blue-600'
                            : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {!isUploadsMuted ? 'ON' : 'OFF'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        id={`toggle-switch-uploads-${ch.id}`}
                        aria-checked={!isUploadsMuted}
                        aria-label={`Toggle upload notifications for ${ch.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleMute(ch.id, ch.name, 'standard_uploads');
                        }}
                        className={`relative inline-flex h-4 w-7.5 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                          !isUploadsMuted
                            ? 'bg-blue-500 dark:bg-blue-600'
                            : 'bg-zinc-700 dark:bg-zinc-400'
                        }`}
                        title={
                          !isUploadsMuted
                            ? `Disable upload notifications for ${ch.name}`
                            : `Enable upload notifications for ${ch.name}`
                        }
                      >
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            !isUploadsMuted ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-2 mt-2 border-t border-zinc-800/80 dark:border-zinc-200/80 flex items-center justify-between text-xs text-zinc-400 dark:text-zinc-500">
        <span className="truncate">
          {sortMode === 'recently-blocked'
            ? 'Showing recently blocked channels at top'
            : 'Showing most recently broadcast channels first'}
        </span>
        <span className="font-mono">{processedChannels.length} shown</span>
      </div>
    </div>
  );
};
