import React, { useState, useEffect, useMemo } from 'react';
import {
  Megaphone,
  Shield,
  ShieldCheck,
  Ban,
  Plus,
  X,
  Check,
  RotateCcw,
  Sparkles,
  EyeOff,
  Tv,
  Sliders,
  ArrowUpRight,
  BarChart3,
} from 'lucide-react';
import { BackButton } from './BackButton';
import { ChannelSponsoredAdsManager } from './ChannelSponsoredAdsManager';
import { AdSpacePerformanceDashboard } from './AdSpacePerformanceDashboard';
import {
  getBlockedAdCategories,
  setBlockedAdCategories,
  getBlockedAdKeywords,
  setBlockedAdKeywords,
  getSponsoredAdsEnabled,
  setSponsoredAdsEnabled,
  getSessionGoAdFree,
  setSessionGoAdFree,
  getSponsoredRotationSecs,
  setSponsoredRotationSecs,
  getSponsoredRotationMode,
  setSponsoredRotationMode,
  SponsoredRotationMode,
  getSponsoredPlacements,
  setSponsoredPlacements,
  resetAllAdSettings,
  POPULAR_BLOCKABLE_CATEGORIES,
  SponsoredPlacementsConfig,
} from '../utils/adSettingsUtils';
import {
  MAX_ADS_PER_CHANNEL,
  getChannelAdSummary,
  CHANNEL_SPONSORED_ADS_EVENT,
  CHANNEL_ADSPACE_CONFIG_EVENT,
} from '../utils/channelSponsoredAdUtils';
import { Channel } from '../types';

interface SponsoredAdSettingsPageProps {
  channels?: Channel[];
  currentUserRole?: string;
  onBack?: () => void;
  onNavigate?: (section: string) => void;
}

export const SponsoredAdSettingsPage: React.FC<SponsoredAdSettingsPageProps> = ({
  channels = [],
  currentUserRole = 'user',
  onBack,
  onNavigate,
}) => {
  const isChannelManager = currentUserRole === 'chief_admin' || currentUserRole === 'admin';

  // 3-tab layout: per-channel AdSpace (up to 100 ads), Recharts performance dashboard & viewer preferences
  const [activeTab, setActiveTab] = useState<'channels' | 'performance' | 'preferences'>('channels');

  // Available channels (fallback if none passed)
  const selectableChannels = useMemo(() => {
    const valid = channels.filter((c) => c && c.id && c.name);
    if (valid.length > 0) return valid;
    return [
      {
        id: 'ch-default',
        name: 'Primary Broadcast Channel',
        handle: '@videxnews',
      } as Channel,
    ];
  }, [channels]);

  const [selectedChannelId, setSelectedChannelId] = useState<string>(() => selectableChannels[0]?.id || 'ch-default');
  const [summaryVersion, setSummaryVersion] = useState(0);

  // Sync selected channel if list changes
  useEffect(() => {
    if (!selectableChannels.some((c) => c.id === selectedChannelId) && selectableChannels[0]) {
      setSelectedChannelId(selectableChannels[0].id);
    }
  }, [selectableChannels, selectedChannelId]);

  const selectedChannel = useMemo(
    () => selectableChannels.find((c) => c.id === selectedChannelId) || selectableChannels[0],
    [selectableChannels, selectedChannelId]
  );

  // Global / Session viewer preferences
  const [adsEnabled, setAdsEnabled] = useState<boolean>(() => getSponsoredAdsEnabled());
  const [goAdFree, setGoAdFree] = useState<boolean>(() => getSessionGoAdFree());
  const [blockedCategories, setLocalBlockedCategories] = useState<string[]>(() => getBlockedAdCategories());
  const [blockedKeywords, setLocalBlockedKeywords] = useState<string[]>(() => getBlockedAdKeywords());
  const [keywordInput, setKeywordInput] = useState('');
  const [rotationSecs, setLocalRotationSecs] = useState<number>(() => getSponsoredRotationSecs());
  const [rotationMode, setLocalRotationMode] = useState<SponsoredRotationMode>(() => getSponsoredRotationMode());
  const [placements, setLocalPlacements] = useState<SponsoredPlacementsConfig>(() => getSponsoredPlacements());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const handleGoAdFreeChanged = (e: any) => {
      setGoAdFree(typeof e?.detail === 'boolean' ? e.detail : getSessionGoAdFree());
    };
    const handleChannelAdUpdates = () => setSummaryVersion((v) => v + 1);

    window.addEventListener('videx_go_ad_free_changed', handleGoAdFreeChanged);
    window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, handleChannelAdUpdates);
    window.addEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, handleChannelAdUpdates);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', handleGoAdFreeChanged);
      window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, handleChannelAdUpdates);
      window.removeEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, handleChannelAdUpdates);
    };
  }, []);

  const handleToggleGoAdFree = (enabled: boolean) => {
    setGoAdFree(enabled);
    setSessionGoAdFree(enabled);
    showToast(
      enabled
        ? 'Go Ad-Free active for this session — AdSpace banners hidden'
        : 'Standard AdSpace banners restored for this session'
    );
  };

  const handleToggleAdsEnabled = (enabled: boolean) => {
    setAdsEnabled(enabled);
    setSponsoredAdsEnabled(enabled);
    showToast(enabled ? 'Sponsored Ads enabled' : 'Sponsored Ads paused');
  };

  const handleToggleCategoryBlock = (catId: string) => {
    const exists = blockedCategories.some((c) => c.toLowerCase() === catId.toLowerCase());
    const next = exists
      ? blockedCategories.filter((c) => c.toLowerCase() !== catId.toLowerCase())
      : [...blockedCategories, catId];
    setLocalBlockedCategories(next);
    setBlockedAdCategories(next);
  };

  const handleAddKeyword = () => {
    const clean = keywordInput.trim().toLowerCase();
    if (!clean || blockedKeywords.includes(clean)) {
      setKeywordInput('');
      return;
    }
    const next = [...blockedKeywords, clean];
    setLocalBlockedKeywords(next);
    setBlockedAdKeywords(next);
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw: string) => {
    const next = blockedKeywords.filter((k) => k !== kw);
    setLocalBlockedKeywords(next);
    setBlockedAdKeywords(next);
  };

  const handleResetAll = () => {
    resetAllAdSettings();
    setAdsEnabled(true);
    setGoAdFree(false);
    setLocalBlockedCategories([]);
    setLocalBlockedKeywords([]);
    setLocalRotationSecs(15);
    setLocalRotationMode('timed');
    setLocalPlacements({ sidebar: true, playerOverlay: true, fixedFloating: true });
    showToast('Viewer ad preferences reset to defaults');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16 select-none">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-xl shadow-2xl font-bold text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Simplified Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BackButton onClick={onBack || (() => onNavigate?.('home'))} />
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">AdSpace Settings</h1>
              <p className="text-xs text-slate-400">
                Up to {MAX_ADS_PER_CHANNEL} Ads per channel • Controlled by Channel Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onNavigate && (
              <button
                type="button"
                id="btn-open-channel-management-from-adspace"
                onClick={() => onNavigate('admin-channels')}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Tv className="w-3.5 h-3.5" />
                <span>Channel Management</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleResetAll}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold rounded-xl border border-slate-700 flex items-center gap-1.5 cursor-pointer"
              title="Reset viewer ad settings"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        {/* Session-Scoped Go Ad-Free Toggle */}
        <section
          id="go-ad-free-section"
          className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
            goAdFree
              ? 'bg-emerald-950/35 border-emerald-700/70'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                goAdFree
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800 text-amber-400 border border-slate-700'
              }`}
            >
              {goAdFree ? <EyeOff className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white">Go Ad-Free</h2>
                <span
                  id="go-ad-free-status-badge"
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                    goAdFree
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {goAdFree ? 'Ad-Free Session Active' : 'Standard Session'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Disable AdSpace banners and interstitial ad mockups for your current session.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center gap-3 cursor-pointer shrink-0 self-end sm:self-auto">
            <span className="text-xs font-bold text-slate-300">{goAdFree ? 'Enabled' : 'Off'}</span>
            <span className="relative inline-flex items-center">
              <input
                id="toggle-go-ad-free"
                type="checkbox"
                checked={goAdFree}
                onChange={(e) => handleToggleGoAdFree(e.target.checked)}
                aria-label="Go Ad-Free for current session"
                className="sr-only peer"
              />
              <div className="w-12 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
            </span>
          </label>
        </section>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 text-xs font-bold overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('channels')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'channels'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Tv className="w-4 h-4" />
            <span>Channel AdSpace (Up to {MAX_ADS_PER_CHANNEL} Ads)</span>
          </button>

          <button
            type="button"
            id="tab-adspace-performance"
            onClick={() => setActiveTab('performance')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'performance'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Performance Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'preferences'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Display &amp; Filters</span>
          </button>
        </div>

        {/* TAB 1: Per-Channel AdSpace (Up to 100 Ads per Channel) */}
        {activeTab === 'channels' && (
          <div className="space-y-4">
            {/* Simple Channel Selector */}
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label htmlFor="select-adspace-channel" className="text-xs font-bold text-white block">
                  Select Channel
                </label>
                <p className="text-[11px] text-slate-400">
                  Each channel has an independent AdSpace quota of up to {MAX_ADS_PER_CHANNEL} ads controlled via Channel Management.
                </p>
              </div>
              <select
                id="select-adspace-channel"
                value={selectedChannel?.id || 'ch-default'}
                onChange={(e) => setSelectedChannelId(e.target.value)}
                key={summaryVersion}
                className="sm:min-w-[280px] px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-white outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                {selectableChannels.map((ch) => {
                  const s = getChannelAdSummary(ch.id, ch.name);
                  return (
                    <option key={ch.id} value={ch.id}>
                      {ch.name} — {s.total}/{s.maxAds} Ads ({s.enabled ? 'ON' : 'OFF'})
                    </option>
                  );
                })}
              </select>
            </div>

            <ChannelSponsoredAdsManager
              channelId={selectedChannel?.id || 'ch-default'}
              channelName={selectedChannel?.name || 'Channel Station'}
              canManageChannelConfig={isChannelManager}
              onOpenChannelManagement={onNavigate ? () => onNavigate('admin-channels') : undefined}
            />
          </div>
        )}

        {/* TAB 2: Recharts Performance Dashboard */}
        {activeTab === 'performance' && selectedChannel && (
          <AdSpacePerformanceDashboard
            channels={selectableChannels}
            selectedChannel={selectedChannel}
            onSelectChannelId={(id) => setSelectedChannelId(id)}
            onSwitchToChannelsTab={() => setActiveTab('channels')}
            onSwitchToPreferencesTab={() => setActiveTab('preferences')}
          />
        )}

        {/* TAB 3: Simplified Viewer Display & Filters */}
        {activeTab === 'preferences' && (
          <div className="space-y-4">
            {/* Display & Rotation */}
            <section className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400">
                    {adsEnabled ? <ShieldCheck className="w-5 h-5" /> : <Ban className="w-5 h-5 text-red-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Display Sponsored Ads</h3>
                    <p className="text-xs text-slate-400">Show channel sponsor banners while browsing.</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={adsEnabled}
                  onChange={(e) => handleToggleAdsEnabled(e.target.checked)}
                  className="w-5 h-5 accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">Default Rotation Speed</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {[10, 15, 30, 60].map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setLocalRotationSecs(sec);
                          setSponsoredRotationSecs(sec);
                          setLocalRotationMode('timed');
                          setSponsoredRotationMode('timed');
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          rotationMode === 'timed' && rotationSecs === sec
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setLocalRotationMode('per_refresh');
                        setSponsoredRotationMode('per_refresh');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        rotationMode === 'per_refresh'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      Per Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLocalRotationMode('manual');
                        setSponsoredRotationMode('manual');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        rotationMode === 'manual'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      Manual
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">Ad Placements</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'sidebar' as const, label: 'Sidebar' },
                      { key: 'playerOverlay' as const, label: 'Player Overlay' },
                      { key: 'fixedFloating' as const, label: 'Floating Card' },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={placements[item.key]}
                          onChange={(e) => {
                            const next = { ...placements, [item.key]: e.target.checked };
                            setLocalPlacements(next);
                            setSponsoredPlacements(next);
                          }}
                          className="accent-amber-500"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Compact Blocked Categories & Keywords */}
            <section className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-red-400" />
                  <span>Blocked Categories &amp; Keywords</span>
                </h3>
                {(blockedCategories.length > 0 || blockedKeywords.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalBlockedCategories([]);
                      setBlockedAdCategories([]);
                      setLocalBlockedKeywords([]);
                      setBlockedAdKeywords([]);
                    }}
                    className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {POPULAR_BLOCKABLE_CATEGORIES.map((cat) => {
                  const isBlocked = blockedCategories.some((c) => c.toLowerCase() === cat.id.toLowerCase());
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleToggleCategoryBlock(cat.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                        isBlocked
                          ? 'bg-red-950/50 border-red-700 text-red-200'
                          : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{cat.label}</span>
                      <span className="text-[10px] font-mono uppercase ml-2">
                        {isBlocked ? 'Blocked' : 'Allow'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add keyword to hide (e.g. crypto, casino)..."
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddKeyword();
                      }
                    }}
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    disabled={!keywordInput.trim()}
                    className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-45 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Block</span>
                  </button>
                </div>

                {blockedKeywords.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {blockedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-950/70 border border-orange-800 text-orange-200 text-xs font-semibold"
                      >
                        <span>{kw}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyword(kw)}
                          className="text-orange-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default SponsoredAdSettingsPage;
