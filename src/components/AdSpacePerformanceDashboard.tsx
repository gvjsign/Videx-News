import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, ArrowUpRight, Download, EyeOff } from 'lucide-react';
import { Channel } from '../types';
import { SponsoredAdPlaceholder } from '../data/sponsoredAdPlaceholders';
import {
  SponsoredPlacementsConfig,
  getSponsoredPlacements,
  getSponsoredAdsEnabled,
  getSessionGoAdFree,
  setSessionGoAdFree,
} from '../utils/adSettingsUtils';
import {
  getChannelAds,
  getChannelAdSpaceConfig,
  CHANNEL_SPONSORED_ADS_EVENT,
  CHANNEL_ADSPACE_CONFIG_EVENT,
} from '../utils/channelSponsoredAdUtils';

interface AdSpacePerformanceDashboardProps {
  channels: Channel[];
  selectedChannel: Channel;
  onSelectChannelId?: (channelId: string) => void;
  onSwitchToChannelsTab?: () => void;
  onSwitchToPreferencesTab?: () => void;
}

type TimeframeOption = '7d' | '14d' | '30d' | '90d';
type ScopeOption = 'selected' | 'all';

const PLACEMENT_WEIGHTS: Array<{
  key: keyof SponsoredPlacementsConfig;
  name: string;
  impressionShare: number;
  ctrMultiplier: number;
}> = [
  { key: 'sidebar', name: 'Sidebar Card', impressionShare: 0.46, ctrMultiplier: 1.05 },
  { key: 'playerOverlay', name: 'Player Overlay', impressionShare: 0.34, ctrMultiplier: 1.18 },
  { key: 'fixedFloating', name: 'Floating Card', impressionShare: 0.2, ctrMultiplier: 0.78 },
];

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

interface DailyEfficiencyPoint {
  dateLabel: string;
  fullDate: string;
  impressions: number;
  clicks: number;
  ctr: number;
}

const DailyEfficiencyTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload?: DailyEfficiencyPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl bg-slate-950/95 border border-slate-700 px-3.5 py-2.5 shadow-xl text-xs space-y-1.5 min-w-[190px]">
      <div className="font-bold text-white border-b border-slate-800 pb-1">
        {point.fullDate}
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-blue-400 font-medium">Impressions</span>
        <span className="font-mono tabular-nums font-bold text-white">
          {point.impressions.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-emerald-400 font-medium">Clicks</span>
        <span className="font-mono tabular-nums font-bold text-white">
          {point.clicks.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
        <span className="text-amber-400 font-medium">Efficiency (CTR)</span>
        <span className="font-mono tabular-nums font-bold text-amber-300">
          {point.ctr.toFixed(2)}%
        </span>
      </div>
    </div>
  );
};

export const AdSpacePerformanceDashboard: React.FC<AdSpacePerformanceDashboardProps> = ({
  channels,
  selectedChannel,
  onSelectChannelId,
  onSwitchToChannelsTab,
  onSwitchToPreferencesTab,
}) => {
  const [scope, setScope] = useState<ScopeOption>('selected');
  const [timeframe, setTimeframe] = useState<TimeframeOption>('30d');
  const [visibleLines, setVisibleLines] = useState<{ impressions: boolean; clicks: boolean; ctr: boolean }>({
    impressions: true,
    clicks: true,
    ctr: false,
  });
  const [placements, setPlacements] = useState<SponsoredPlacementsConfig>(() => getSponsoredPlacements());
  const [adsEnabled, setAdsEnabled] = useState<boolean>(() => getSponsoredAdsEnabled());
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());
  const [dataRevision, setDataRevision] = useState(0);

  const handleToggleSessionAdFree = (enabled: boolean) => {
    setIsSessionAdFree(enabled);
    setSessionGoAdFree(enabled);
  };

  useEffect(() => {
    const sync = () => {
      setPlacements(getSponsoredPlacements());
      setAdsEnabled(getSponsoredAdsEnabled());
      setIsSessionAdFree(getSessionGoAdFree());
      setDataRevision((v) => v + 1);
    };

    const handleAdFreeChanged = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setIsSessionAdFree(typeof detail === 'boolean' ? detail : getSessionGoAdFree());
      setDataRevision((v) => v + 1);
    };

    window.addEventListener(CHANNEL_SPONSORED_ADS_EVENT, sync);
    window.addEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, sync);
    window.addEventListener('videx_sponsored_ad_settings_changed', sync);
    window.addEventListener('videx_go_ad_free_changed', handleAdFreeChanged);
    window.addEventListener('storage', sync);

    return () => {
      window.removeEventListener(CHANNEL_SPONSORED_ADS_EVENT, sync);
      window.removeEventListener(CHANNEL_ADSPACE_CONFIG_EVENT, sync);
      window.removeEventListener('videx_sponsored_ad_settings_changed', sync);
      window.removeEventListener('videx_go_ad_free_changed', handleAdFreeChanged);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Gather configured ads from either the selected channel or all channels
  const { scopedAds, activeSlotCount, totalSlotCap, activeChannelCount } = useMemo(() => {
    const targetChannels = scope === 'selected' ? [selectedChannel] : channels;
    const collected: Array<SponsoredAdPlaceholder & { channelLabel: string; channelEnabled: boolean }> = [];
    let activeSlots = 0;
    let totalCap = 0;
    let enabledChannels = 0;

    targetChannels.forEach((ch) => {
      const cfg = getChannelAdSpaceConfig(ch.id);
      const chAds = getChannelAds(ch.id, ch.name).slice(0, cfg.maxAds);
      if (cfg.enabled) enabledChannels += 1;
      totalCap += cfg.maxAds;
      chAds.forEach((ad) => {
        if (cfg.enabled && ad.isActive) activeSlots += 1;
        collected.push({
          ...ad,
          channelLabel: ch.name,
          channelEnabled: cfg.enabled,
        });
      });
    });

    return {
      scopedAds: collected,
      activeSlotCount: activeSlots,
      totalSlotCap: totalCap,
      activeChannelCount: enabledChannels,
    };
  }, [scope, selectedChannel, channels, dataRevision]);

  const timeframeFactor = timeframe === '7d' ? 0.28 : timeframe === '14d' ? 0.52 : timeframe === '30d' ? 1 : 2.65;

  // Aggregate totals
  const totals = useMemo(() => {
    const baseImpressions = scopedAds.reduce((sum, ad) => sum + (ad.impressions || 0), 0);
    const baseClicks = scopedAds.reduce((sum, ad) => sum + (ad.clicks || 0), 0);
    const impressions = Math.round(baseImpressions * timeframeFactor);
    const clicks = Math.round(baseClicks * timeframeFactor);
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const enabledPlacementsCount = Object.values(placements).filter(Boolean).length;

    return {
      impressions,
      clicks,
      ctr,
      enabledPlacementsCount,
    };
  }, [scopedAds, timeframeFactor, placements]);

  // Placement comparison dataset for Recharts BarChart
  const placementChartData = useMemo(() => {
    const totalShare =
      PLACEMENT_WEIGHTS.reduce((sum, item) => sum + (placements[item.key] ? item.impressionShare : 0), 0) || 1;

    return PLACEMENT_WEIGHTS.map((p) => {
      const isEnabled = placements[p.key];
      const normalizedShare = isEnabled ? p.impressionShare / totalShare : p.impressionShare * 0.15;
      const imp = Math.round(totals.impressions * normalizedShare);
      const clk = Math.round(totals.clicks * normalizedShare * p.ctrMultiplier);
      const ctr = imp > 0 ? Number(((clk / imp) * 100).toFixed(2)) : 0;

      return {
        placement: p.name,
        status: isEnabled && adsEnabled && !isSessionAdFree ? 'Active' : 'Paused',
        impressions: imp,
        clicks: clk,
        ctr,
      };
    });
  }, [totals, placements, adsEnabled, isSessionAdFree]);

  // Daily multi-metric time-series dataset (30 daily points for Last 30 Days)
  const trendChartData: DailyEfficiencyPoint[] = useMemo(() => {
    const dayCount = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    const avgDailyImp = dayCount > 0 ? totals.impressions / dayCount : 0;
    const avgDailyClk = dayCount > 0 ? totals.clicks / dayCount : 0;
    const anchor = new Date();
    const seedOffset = selectedChannel.id
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    return Array.from({ length: dayCount }, (_, i) => {
      const daysAgo = dayCount - 1 - i;
      const d = new Date(anchor);
      d.setDate(anchor.getDate() - daysAgo);

      const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const fullDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

      const weekday = d.getDay();
      const weekdayBoost = weekday === 0 || weekday === 6 ? 0.92 : 1.04;
      const impWave =
        (0.84 + Math.sin((i + seedOffset) * 0.45) * 0.14 + (i / dayCount) * 0.14) * weekdayBoost;
      const clkWave =
        (0.82 + Math.sin((i + seedOffset) * 0.45 + 0.5) * 0.16 + Math.cos(i * 0.6) * 0.08 + (i / dayCount) * 0.16) *
        weekdayBoost;

      const impressions = Math.max(0, Math.round(avgDailyImp * impWave));
      const clicks = Math.max(0, Math.round(avgDailyClk * clkWave));
      const ctr = impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;

      return {
        dateLabel,
        fullDate,
        impressions,
        clicks,
        ctr,
      };
    });
  }, [totals, timeframe, selectedChannel.id]);

  // Top performing individual ad slots
  const topAdSlots = useMemo(() => {
    return [...scopedAds]
      .map((ad) => {
        const imp = Math.round((ad.impressions || 0) * timeframeFactor);
        const clk = Math.round((ad.clicks || 0) * timeframeFactor);
        const ctr = imp > 0 ? (clk / imp) * 100 : 0;
        return {
          ...ad,
          scaledImpressions: imp,
          scaledClicks: clk,
          ctr,
        };
      })
      .sort((a, b) => b.scaledImpressions - a.scaledImpressions)
      .slice(0, 8);
  }, [scopedAds, timeframeFactor]);

  if (scopedAds.length === 0) {
    return (
      <section className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
        <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center mx-auto">
          <BarChart3 className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-bold text-white">No Ad Slots Configured Yet</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Configure ad slots for {scope === 'selected' ? selectedChannel.name : 'your channels'} to inspect impressions, clicks, and placement CTR performance.
        </p>
        {onSwitchToChannelsTab && (
          <button
            type="button"
            onClick={onSwitchToChannelsTab}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Configure Channel Ads</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </section>
    );
  }

  const handleExportCSV = () => {
    const headers = ['Date', 'Impressions', 'Clicks', 'CTR (%)'];
    const rows = trendChartData.map((p) => [
      `"${p.fullDate}"`,
      p.impressions,
      p.clicks,
      p.ctr.toFixed(2),
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ad_performance_${timeframe}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="adspace-performance-dashboard" className="space-y-4">
      {/* Control Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-white">Placement Performance Overview</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            <span>{scope === 'selected' ? selectedChannel.name : `${channels.length} Channels`}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{adsEnabled && !isSessionAdFree ? 'Delivery Active' : isSessionAdFree ? 'Paused (Ad-Free)' : 'Delivery Disabled'}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{totals.enabledPlacementsCount}/3 Placements Enabled</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Session Ad-Free Toggle Switch */}
          <label
            htmlFor="adspace-dashboard-ad-free-toggle"
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition select-none ${
              isSessionAdFree
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
            title="Enable or disable Ad-Free mode for this session"
          >
            <EyeOff className={`w-3.5 h-3.5 ${isSessionAdFree ? 'text-emerald-400' : 'text-slate-400'}`} />
            <span className="whitespace-nowrap">Ad-Free</span>
            <span className="relative inline-flex items-center ml-0.5">
              <input
                id="adspace-dashboard-ad-free-toggle"
                type="checkbox"
                role="switch"
                checked={isSessionAdFree}
                onChange={(e) => handleToggleSessionAdFree(e.target.checked)}
                aria-label="Toggle Ad-Free mode for current session"
                className="sr-only peer"
              />
              <span className="w-8 h-4.5 bg-slate-700 rounded-full peer peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/60 peer-checked:bg-emerald-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:w-3.5 after:h-3.5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-3.5" />
            </span>
          </label>

          {/* Scope Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setScope('selected')}
              className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer whitespace-nowrap ${
                scope === 'selected' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Selected Channel
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer whitespace-nowrap ${
                scope === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Channels
            </button>
          </div>

          {scope === 'selected' && channels.length > 1 && onSelectChannelId && (
            <select
              aria-label="Filter dashboard by channel"
              value={selectedChannel.id}
              onChange={(e) => onSelectChannelId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer max-w-[200px]"
            >
              {channels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name}
                </option>
              ))}
            </select>
          )}

          {/* Date Filtering Dropdown */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
            <span className="text-slate-400 font-medium">Date Range:</span>
            <select
              aria-label="Filter performance by date range"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as TimeframeOption)}
              className="bg-slate-900 text-white font-semibold outline-none cursor-pointer py-0.5 px-1 rounded border border-slate-700 focus:ring-1 focus:ring-blue-500"
            >
              <option value="7d">Last 7 Days</option>
              <option value="14d">Last 14 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>

          {/* Export CSV Button */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition border border-slate-700"
            title="Export performance metrics chart data as CSV"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4-Column KPI Strip (Flat Single-Elevation, Tabular Numerals) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs font-medium text-slate-400">Total Impressions</div>
          <div
            id="adspace-kpi-impressions"
            className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1"
          >
            {totals.impressions.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {timeframe === '7d' ? 'Last 7 days' : timeframe === '30d' ? 'Last 30 days' : 'Last 90 days'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs font-medium text-slate-400">Total Clicks</div>
          <div
            id="adspace-kpi-clicks"
            className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1"
          >
            {totals.clicks.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Verified outbound sponsor clicks
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs font-medium text-slate-400">Average CTR</div>
          <div
            id="adspace-kpi-ctr"
            className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono tabular-nums mt-1"
          >
            {totals.ctr.toFixed(2)}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Clicks / Total Impressions
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-xs font-medium text-slate-400">Configured Capacity</div>
          <div
            id="adspace-kpi-slots"
            className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums mt-1"
          >
            {activeSlotCount} / {totalSlotCap}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {activeChannelCount} active channel{activeChannelCount === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Multi-Metric Daily Impressions & Clicks LineChart */}
        <section
          id="adspace-daily-efficiency-chart"
          className="lg:col-span-7 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">
                Daily Impressions &amp; Clicks ({timeframe === '7d' ? 'Last 7 Days' : timeframe === '30d' ? 'Last 30 Days' : 'Last 90 Days'})
              </h3>
              <p className="text-xs text-slate-400">
                Daily impression delivery compared with click conversions to track ad efficiency
              </p>
            </div>

            {/* Interactive Metric Series Toggles */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs self-start">
              <button
                type="button"
                onClick={() =>
                  setVisibleLines((prev) =>
                    prev.impressions && !prev.clicks ? prev : { ...prev, impressions: !prev.impressions }
                  )
                }
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition ${
                  visibleLines.impressions
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                Impressions
              </button>
              <button
                type="button"
                onClick={() =>
                  setVisibleLines((prev) =>
                    prev.clicks && !prev.impressions ? prev : { ...prev, clicks: !prev.clicks }
                  )
                }
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition ${
                  visibleLines.clicks
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                Clicks
              </button>
              <button
                type="button"
                onClick={() => setVisibleLines((prev) => ({ ...prev, ctr: !prev.ctr }))}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition ${
                  visibleLines.ctr
                    ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                CTR %
              </button>
            </div>
          </div>

          <div className="h-[268px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendChartData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="dateLabel"
                  minTickGap={24}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="impressions"
                  tickFormatter={(v) => formatCompactNumber(Number(v))}
                  tick={{ fontSize: 11, fill: '#60a5fa' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="clicks"
                  orientation="right"
                  tickFormatter={(v) => formatCompactNumber(Number(v))}
                  tick={{ fontSize: 11, fill: '#34d399' }}
                  axisLine={false}
                  tickLine={false}
                />
                {visibleLines.ctr && (
                  <YAxis
                    yAxisId="ctr"
                    orientation="right"
                    hide={true}
                    domain={[0, 'auto']}
                  />
                )}
                <Tooltip content={<DailyEfficiencyTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                {visibleLines.impressions && (
                  <Line
                    yAxisId="impressions"
                    type="monotone"
                    dataKey="impressions"
                    name="Impressions"
                    stroke="#3b82f6"
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 5, fill: '#3b82f6', stroke: '#0f172a', strokeWidth: 2 }}
                  />
                )}
                {visibleLines.clicks && (
                  <Line
                    yAxisId="clicks"
                    type="monotone"
                    dataKey="clicks"
                    name="Clicks"
                    stroke="#10b981"
                    strokeWidth={2.25}
                    dot={false}
                    activeDot={{ r: 5, fill: '#10b981', stroke: '#0f172a', strokeWidth: 2 }}
                  />
                )}
                {visibleLines.ctr && (
                  <Line
                    yAxisId="ctr"
                    type="monotone"
                    dataKey="ctr"
                    name="CTR (%)"
                    stroke="#f59e0b"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    dot={false}
                    activeDot={{ r: 4, fill: '#f59e0b', stroke: '#0f172a', strokeWidth: 2 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Right: Performance by Configured Placement (BarChart) */}
        <section className="lg:col-span-5 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white">Performance by Placement</h3>
              <p className="text-xs text-slate-400">
                Sidebar, Player Overlay &amp; Floating Card breakdown
              </p>
            </div>
            {onSwitchToPreferencesTab && (
              <button
                type="button"
                onClick={onSwitchToPreferencesTab}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap"
              >
                Edit Placements
              </button>
            )}
          </div>

          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={placementChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="placement" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatCompactNumber(Number(v))}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value: any, name: any) => [Number(value).toLocaleString(), name]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                <Bar dataKey="impressions" name="Impressions" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="clicks" name="Clicks" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Placement Status Summary Rows */}
          <div className="divide-y divide-slate-800 border-t border-slate-800 pt-1 text-xs">
            {placementChartData.map((row) => (
              <div key={row.placement} className="py-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-slate-200 truncate">{row.placement}</span>
                  <span
                    className={`text-[11px] font-medium ${
                      row.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
                <div className="font-mono tabular-nums text-slate-300 shrink-0">
                  {formatCompactNumber(row.impressions)} imp · {row.clicks.toLocaleString()} clk · {row.ctr.toFixed(2)}%
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Top Performing Ad Slots Data Table */}
      <section className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Top Ad Slots</h3>
            <p className="text-xs text-slate-400">
              Showing top {topAdSlots.length} of {scopedAds.length} configured slots sorted by impressions
            </p>
          </div>
          {onSwitchToChannelsTab && (
            <button
              type="button"
              onClick={onSwitchToChannelsTab}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 cursor-pointer whitespace-nowrap"
            >
              Manage Slots
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Slot</th>
                <th className="px-5 py-2.5 font-semibold">Advertiser &amp; Campaign</th>
                <th className="px-5 py-2.5 font-semibold">Channel</th>
                <th className="px-5 py-2.5 font-semibold text-right">Impressions</th>
                <th className="px-5 py-2.5 font-semibold text-right">Clicks</th>
                <th className="px-5 py-2.5 font-semibold text-right">CTR</th>
                <th className="px-5 py-2.5 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {topAdSlots.map((ad) => (
                <tr key={ad.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-2.5 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    #{ad.slotNumber}
                  </td>
                  <td className="px-5 py-2.5 max-w-[260px]">
                    <div className="font-semibold text-white truncate">{ad.advertiser}</div>
                    <div className="text-[11px] text-slate-400 truncate">{ad.title}</div>
                  </td>
                  <td className="px-5 py-2.5 text-slate-300 whitespace-nowrap">
                    {ad.channelLabel}
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {ad.scaledImpressions.toLocaleString()}
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                    {ad.scaledClicks.toLocaleString()}
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono tabular-nums text-emerald-400 whitespace-nowrap">
                    {ad.ctr.toFixed(2)}%
                  </td>
                  <td className="px-5 py-2.5 text-right whitespace-nowrap">
                    <span className={ad.isActive && ad.channelEnabled ? 'text-emerald-400 font-semibold' : 'text-slate-400'}>
                      {ad.isActive && ad.channelEnabled ? 'Active' : 'Paused'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
