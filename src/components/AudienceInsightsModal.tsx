import React, { useState, useMemo, useEffect } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  X,
  TrendingUp,
  Eye,
  Clock,
  Users,
  BarChart2,
  Activity,
  Share2,
  Globe,
  Calendar,
  Sparkles,
  Filter,
  ArrowUpRight,
  Zap,
  Award,
  Play,
  Check,
  Download,
  RefreshCw,
  Layers,
  ShieldCheck,
  ChevronDown,
  Info,
  MapPin,
  FileSpreadsheet
} from 'lucide-react';
import { Video } from '../types';
import { formatCount } from '../utils/dateUtils';

export interface AudienceInsightsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  video?: Video | null;
  videos?: Video[];
  onSelectVideo?: (video: Video) => void;
}

const TRAFFIC_COLORS = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b'];
const GEO_COLORS = [
  '#ef4444', // Red (Amaravati & Vijayawada)
  '#3b82f6', // Blue (Visakhapatnam & Coastal)
  '#8b5cf6', // Purple (Hyderabad Metro)
  '#10b981', // Emerald (Godavari Districts)
  '#f59e0b', // Amber (Tirupati & Rayalaseema)
  '#06b6d4', // Cyan (Bengaluru & Chennai)
  '#ec4899', // Pink (United States NRI)
  '#64748b', // Slate (Middle East NRI)
];

interface GeographicDataPoint {
  region: string;
  location: string;
  country: string;
  viewers: number;
  watchTimeHours: number;
  percentage: number;
  avgDurationMins: number;
  color: string;
}

interface ViewPoint {
  date: string;
  dailyViews: number;
  cumulativeViews: number;
  watchTimeHrs: number;
  cumulativeWatchTimeHrs: number;
  avgDurationMins: number;
  engagementRate: number;
  velocityRate: number;
}

export const AudienceInsightsModal: React.FC<AudienceInsightsModalProps> = ({
  isOpen: propIsOpen = false,
  onClose: propOnClose,
  video: propVideo,
  videos = [],
  onSelectVideo,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState<boolean>(false);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [timeframe, setTimeframe] = useState<'7d' | '28d' | '90d' | 'lifetime'>('28d');
  const [activeMetricTab, setActiveMetricTab] = useState<'watch-time' | 'retention' | 'geographic' | 'traffic' | 'devices'>('watch-time');
  const [isExported, setIsExported] = useState<boolean>(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const isOpen = propIsOpen || internalIsOpen;

  // Listen to custom DOM events for global trigger
  useEffect(() => {
    const handleGlobalOpen = (e: any) => {
      if (e?.detail?.video) {
        setActiveVideo(e.detail.video);
      } else if (propVideo) {
        setActiveVideo(propVideo);
      } else if (videos && videos.length > 0) {
        setActiveVideo(videos[0]);
      }
      setInternalIsOpen(true);
    };

    window.addEventListener('videx_open_audience_insights' as any, handleGlobalOpen);
    window.addEventListener('videx_open_analytics_modal' as any, handleGlobalOpen);
    return () => {
      window.removeEventListener('videx_open_audience_insights' as any, handleGlobalOpen);
      window.removeEventListener('videx_open_analytics_modal' as any, handleGlobalOpen);
    };
  }, [propVideo, videos]);

  useEffect(() => {
    if (propVideo) {
      setActiveVideo(propVideo);
    } else if (!activeVideo && videos && videos.length > 0) {
      setActiveVideo(videos[0]);
    }
  }, [propVideo, videos, activeVideo]);

  const handleClose = () => {
    if (propOnClose) propOnClose();
    setInternalIsOpen(false);
  };

  const currentVideo = activeVideo || propVideo || (videos && videos[0]) || null;

  // Calculate views count from video object
  const videoViewsCount = useMemo(() => {
    if (!currentVideo) return 45000;
    if (typeof currentVideo.viewsCount === 'number' && currentVideo.viewsCount > 0) {
      return currentVideo.viewsCount;
    }
    if (typeof currentVideo.views === 'number') {
      return currentVideo.views;
    }
    const parsed = parseInt(String(currentVideo.views || '0').replace(/[^0-9]/g, ''), 10);
    return isNaN(parsed) || parsed === 0 ? 32400 : parsed;
  }, [currentVideo]);

  // Generate dynamic Views and Watch Time Over Time dataset based on current video and timeframe
  const viewsOverTimeData = useMemo(() => {
    const seed = (currentVideo?.id || 'video') + (currentVideo?.title || 'title') + timeframe;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const absHash = Math.abs(hash);

    let count = 7;
    if (timeframe === '7d') count = 7;
    else if (timeframe === '28d') count = 14;
    else if (timeframe === '90d') count = 12;
    else count = 16;

    const baseUnit = Math.max(120, Math.round(videoViewsCount / (count * 2.8)));

    let cumulative = 0;
    let cumulativeWatch = 0;
    const points: ViewPoint[] = [];
    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now);
      if (timeframe === '7d' || timeframe === '28d') {
        d.setDate(d.getDate() - i);
      } else if (timeframe === '90d') {
        d.setDate(d.getDate() - i * 7);
      } else {
        d.setMonth(d.getMonth() - i);
      }

      const dateLabel = timeframe === '7d' || timeframe === '28d'
        ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : timeframe === '90d'
        ? `Week ${count - i}`
        : d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      // Organic variation factor
      const varFactor = 0.6 + ((absHash + i * 37) % 80) / 100 + (i === Math.floor(count / 2) ? 0.9 : 0);
      const dailyViews = Math.round(baseUnit * varFactor);
      cumulative += dailyViews;

      // Realistic watch time in hours: average 2.5 - 4.5 minutes per view
      const avgMins = Number((2.8 + ((absHash + i * 19) % 20) / 10).toFixed(1));
      const watchHrs = Number(((dailyViews * avgMins) / 60).toFixed(1));
      cumulativeWatch += watchHrs;

      const engagement = Number((6.5 + ((absHash + i * 13) % 45) / 10).toFixed(1));
      const velocityRate = Math.round(dailyViews / 24);

      points.push({
        date: dateLabel,
        dailyViews,
        cumulativeViews: cumulative,
        watchTimeHrs: watchHrs,
        cumulativeWatchTimeHrs: Number(cumulativeWatch.toFixed(1)),
        avgDurationMins: avgMins,
        engagementRate: engagement,
        velocityRate,
      });
    }

    return points;
  }, [currentVideo, timeframe, videoViewsCount]);

  // Traffic Sources Breakdown for this video
  const trafficSourcesData = useMemo(() => {
    const seed = (currentVideo?.id || 'vid') + 'traffic';
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const h = Math.abs(hash);

    const p1 = 38 + (h % 12);
    const p2 = 24 + ((h >> 2) % 10);
    const p3 = 18 + ((h >> 4) % 8);
    const p4 = 12 + ((h >> 6) % 6);
    const p5 = Math.max(2, 100 - (p1 + p2 + p3 + p4));

    return [
      { name: 'Videx Search & Discovery', value: p1, color: TRAFFIC_COLORS[0] },
      { name: 'Suggested & Related Videos', value: p2, color: TRAFFIC_COLORS[1] },
      { name: 'External & Social Shares', value: p3, color: TRAFFIC_COLORS[2] },
      { name: 'Direct Links & Notifications', value: p4, color: TRAFFIC_COLORS[3] },
      { name: 'Channel Page & Playlists', value: p5, color: TRAFFIC_COLORS[4] },
    ];
  }, [currentVideo]);

  // Audience Retention Curve dataset (0:00 to video end)
  const retentionData = useMemo(() => [
    { second: '0:00', retention: 100, label: 'Video Start', benchmark: 100 },
    { second: '0:15', retention: 88, label: 'Hook & Headline', benchmark: 82 },
    { second: '0:30', retention: 76, label: 'Key Introduction', benchmark: 70 },
    { second: '1:00', retention: 68, label: 'Main Story Segment', benchmark: 59 },
    { second: '2:00', retention: 61, label: 'In-Depth Analysis', benchmark: 51 },
    { second: '3:00', retention: 54, label: 'Discussion & Evidence', benchmark: 44 },
    { second: '5:00', retention: 47, label: 'Expert Takeaways', benchmark: 38 },
    { second: 'End', retention: 38, label: 'CTA & Endscreen', benchmark: 31 },
  ], []);

  // Summary Metrics
  const summaryMetrics = useMemo(() => {
    const totalPeriodViews = viewsOverTimeData.reduce((acc, p) => acc + p.dailyViews, 0);
    const peakPoint = viewsOverTimeData.reduce((max, p) => (p.dailyViews > max.dailyViews ? p : max), viewsOverTimeData[0]);
    const avgDaily = Math.round(totalPeriodViews / (viewsOverTimeData.length || 1));
    const totalWatchTime = Number(viewsOverTimeData.reduce((acc, p) => acc + p.watchTimeHrs, 0).toFixed(1));
    const avgDuration = Number(
      (viewsOverTimeData.reduce((acc, p) => acc + p.avgDurationMins, 0) / (viewsOverTimeData.length || 1)).toFixed(1)
    );
    const avgEngagement = Number(
      (viewsOverTimeData.reduce((acc, p) => acc + p.engagementRate, 0) / (viewsOverTimeData.length || 1)).toFixed(1)
    );

    return {
      totalPeriodViews,
      peakPoint,
      avgDaily,
      totalWatchTime,
      avgDuration,
      avgEngagement,
    };
  }, [viewsOverTimeData]);

  // Viewer Geographic Distribution dataset
  const geographicData: GeographicDataPoint[] = useMemo(() => {
    const seed = (currentVideo?.id || 'vid') + 'geo';
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const h = Math.abs(hash);

    const baseShares = [
      { region: 'Amaravati & Vijayawada', location: 'Capital Region', country: 'Andhra Pradesh, India', pct: 36 + (h % 5), color: GEO_COLORS[0] },
      { region: 'Visakhapatnam & Coastal', location: 'Port & Tech Hub', country: 'Andhra Pradesh, India', pct: 19 + ((h >> 2) % 4), color: GEO_COLORS[1] },
      { region: 'Hyderabad Metro', location: 'Telangana Capital', country: 'Telangana, India', pct: 16 + ((h >> 4) % 3), color: GEO_COLORS[2] },
      { region: 'West & East Godavari', location: 'Delta Agricultural Belt', country: 'Andhra Pradesh, India', pct: 11 + ((h >> 6) % 3), color: GEO_COLORS[3] },
      { region: 'Tirupati & Rayalaseema', location: 'South AP & Temple City', country: 'Andhra Pradesh, India', pct: 8 + ((h >> 8) % 2), color: GEO_COLORS[4] },
      { region: 'Bengaluru & Chennai Metros', location: 'South India Diaspora', country: 'Karnataka / TN, India', pct: 5, color: GEO_COLORS[5] },
      { region: 'United States (NRI Diaspora)', location: 'Dallas, NJ, Bay Area', country: 'United States', pct: 3, color: GEO_COLORS[6] },
      { region: 'Gulf & Middle East', location: 'Dubai, UAE, Kuwait', country: 'Middle East', pct: 2, color: GEO_COLORS[7] },
    ];

    const totalPct = baseShares.reduce((acc, s) => acc + s.pct, 0);
    const totalWatch = summaryMetrics.totalWatchTime;

    return baseShares.map((item) => {
      const normalizedPct = Number(((item.pct / totalPct) * 100).toFixed(1));
      const viewers = Math.round((videoViewsCount * normalizedPct) / 100);
      const watchTime = Number(((totalWatch * normalizedPct) / 100).toFixed(1));
      const avgMins = Number(((watchTime * 60) / Math.max(1, viewers)).toFixed(2));
      return {
        region: item.region,
        location: item.location,
        country: item.country,
        viewers,
        watchTimeHours: watchTime,
        percentage: normalizedPct,
        avgDurationMins: Math.max(1.8, Math.min(8.5, avgMins || 3.2)),
        color: item.color,
      };
    });
  }, [currentVideo, videoViewsCount, summaryMetrics.totalWatchTime]);

  // Device Demographics
  const deviceData = useMemo(() => [
    { device: 'Mobile Smartphone', percentage: 68, views: Math.round(videoViewsCount * 0.68) },
    { device: 'Desktop & Laptop', percentage: 22, views: Math.round(videoViewsCount * 0.22) },
    { device: 'Smart TV & Console', percentage: 7, views: Math.round(videoViewsCount * 0.07) },
    { device: 'Tablet & iPad', percentage: 3, views: Math.round(videoViewsCount * 0.03) },
  ], [videoViewsCount]);

  // Export Data Button Handler: Downloads viewer geographic distribution and watch time data as CSV
  const handleExportDataCSV = () => {
    if (!currentVideo) return;

    const lines: string[] = [];

    // Header section
    lines.push('VIDEX NEWS CREATOR ANALYTICS EXPORT');
    lines.push(`"Video Title","${(currentVideo.title || 'Untitled Video').replace(/"/g, '""')}"`);
    lines.push(`"Video ID","${currentVideo.id || 'N/A'}"`);
    lines.push(`"Channel","${(currentVideo.channelName || 'Videx Creator').replace(/"/g, '""')}"`);
    lines.push(`"Timeframe","${timeframe}"`);
    lines.push(`"Total Views","${videoViewsCount.toLocaleString()}"`);
    lines.push(`"Total Watch Time","${summaryMetrics.totalWatchTime.toLocaleString()} Hours"`);
    lines.push(`"Avg View Duration","${summaryMetrics.avgDuration} Minutes"`);
    lines.push(`"Export Timestamp","${new Date().toISOString()}"`);
    lines.push('');

    // Section 1: Watch Time & Viewership Over Time
    lines.push('--- WATCH TIME & VIEWERSHIP OVER TIME ---');
    lines.push('Date,Daily Watch Time (Hours),Cumulative Watch Time (Hours),Daily Views,Cumulative Views,Avg View Duration (Mins),Engagement Rate (%)');
    viewsOverTimeData.forEach((p) => {
      lines.push(
        `"${p.date}",${p.watchTimeHrs},${p.cumulativeWatchTimeHrs},${p.dailyViews},${p.cumulativeViews},${p.avgDurationMins},${p.engagementRate}%`
      );
    });
    lines.push('');

    // Section 2: Viewer Geographic Distribution
    lines.push('--- VIEWER GEOGRAPHIC DISTRIBUTION ---');
    lines.push('Region / District,Location Hub,State / Country,Viewers Count,% of Total Audience,Watch Time (Hours),Avg Watch Time (Mins)');
    geographicData.forEach((g) => {
      lines.push(
        `"${g.region}","${g.location}","${g.country}",${g.viewers},${g.percentage}%,${g.watchTimeHours},${g.avgDurationMins}`
      );
    });
    lines.push('');

    // Section 3: Audience Retention Milestones
    lines.push('--- AUDIENCE RETENTION GRAPH DATA ---');
    lines.push('Timestamp,Retention Rate (%),Benchmark Rate (%),Viewer Milestone');
    retentionData.forEach((r) => {
      lines.push(`"${r.second}",${r.retention}%,${r.benchmark}%,"${r.label}"`);
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + lines.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const safeTitle = (currentVideo.title || 'video').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.setAttribute('download', `analytics_${safeTitle}_watchtime_geo_${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsExported(true);
    setExportFeedback(`CSV with Watch Time & Geographic Data exported!`);
    setTimeout(() => {
      setIsExported(false);
      setExportFeedback(null);
    }, 3500);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto"
      onClick={handleClose}
      id="analytics-modal-backdrop"
    >
      <div
        className="relative w-full max-w-5xl bg-zinc-900 border border-zinc-700/80 rounded-3xl shadow-2xl overflow-hidden text-zinc-100 max-h-[92vh] flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
        id="analytics-modal-container"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-zinc-950/80 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                  <span>Analytics</span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                    Creator Studio
                  </span>
                </h2>
              </div>
              <p className="text-xs text-zinc-400 truncate">
                Watch time metrics, audience retention curves, and viewer geographic distribution.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Export Data Button */}
            <button
              onClick={handleExportDataCSV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500/60 text-xs font-bold rounded-xl transition cursor-pointer active:scale-95 shadow-md shadow-indigo-600/20"
              title="Download Viewer Geographic Distribution & Watch Time Data as CSV"
              aria-label="Export Data as CSV"
            >
              {isExported ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span className="text-emerald-100 font-extrabold">Data Exported!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-white" />
                  <span>Export Data</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
              title="Close Analytics Modal"
              aria-label="Close Analytics Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Card Selector & Timeframe Bar */}
        <div className="p-4 sm:p-5 bg-zinc-900/90 border-b border-zinc-800/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shrink-0">
          {/* Active Video Header Info / Switcher */}
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={getVideoThumbnail(currentVideo?.thumbnailUrl || currentVideo?.thumbnail || (currentVideo as any)?.posterUrl)}
              onError={handleThumbnailError}
              alt=""
              className="w-16 h-10 rounded-xl object-cover border border-zinc-700 shrink-0 shadow-md"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white truncate max-w-md">
                {currentVideo?.title || 'Selected Creator Broadcast Video'}
              </h3>
              <p className="text-xs text-zinc-400 flex items-center gap-2">
                <span>{currentVideo?.channelName || 'Videx News'}</span>
                <span>•</span>
                <span className="text-emerald-400 font-bold">{videoViewsCount.toLocaleString()} total views</span>
              </p>
            </div>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-2xl border border-zinc-800 shrink-0 self-start sm:self-auto">
            {(['7d', '28d', '90d', 'lifetime'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  timeframe === t
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t === '7d' ? '7 Days' : t === '28d' ? '28 Days' : t === '90d' ? '90 Days' : 'Lifetime'}
              </button>
            ))}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          {/* Export Confirmation Toast */}
          {exportFeedback && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-600/70 rounded-2xl text-xs text-emerald-200 flex items-center justify-between gap-2 animate-in fade-in shadow-lg">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold">{exportFeedback}</span>
              </div>
              <span className="text-[10px] bg-emerald-900/60 px-2 py-0.5 rounded text-emerald-300 font-mono">
                CSV Ready
              </span>
            </div>
          )}

          {/* Top 4 Key Performance Indicator (KPI) Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {/* Total Watch Time */}
            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                <span>Watch Time</span>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
              </span>
              <div className="text-2xl font-black text-white">
                {summaryMetrics.totalWatchTime.toLocaleString()} <span className="text-xs font-normal text-zinc-400">hrs</span>
              </div>
              <span className="text-[11px] text-amber-400 font-bold">
                ~{(summaryMetrics.totalWatchTime / (viewsOverTimeData.length || 1)).toFixed(1)} hrs/day average
              </span>
            </div>

            {/* Average View Duration */}
            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                <span>Avg Duration</span>
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
              </span>
              <div className="text-2xl font-black text-white">
                {summaryMetrics.avgDuration} <span className="text-xs font-normal text-zinc-400">mins</span>
              </div>
              <span className="text-[11px] text-indigo-400 font-bold">
                High viewer completion
              </span>
            </div>

            {/* Total Period Views */}
            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                <span>Views in Period</span>
                <TrendingUp className="w-3.5 h-3.5 text-pink-400" />
              </span>
              <div className="text-2xl font-black text-white">
                {summaryMetrics.totalPeriodViews.toLocaleString()}
              </div>
              <span className="text-[11px] text-zinc-400 font-medium">
                Peak day: <strong className="text-pink-400">{summaryMetrics.peakPoint?.date || 'N/A'}</strong>
              </span>
            </div>

            {/* Viewer Engagement */}
            <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 space-y-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 flex items-center justify-between">
                <span>Engagement Rate</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              </span>
              <div className="text-2xl font-black text-white">
                {summaryMetrics.avgEngagement}%
              </div>
              <span className="text-[11px] text-emerald-400 font-bold">
                Likes, shares & comments
              </span>
            </div>
          </div>

          {/* Metric View Tabs Bar */}
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 overflow-x-auto no-scrollbar">
            {[
              { id: 'watch-time', label: 'Watch Time & Views', icon: Clock },
              { id: 'retention', label: 'Audience Retention Curve', icon: Activity },
              { id: 'geographic', label: 'Viewer Geographic Distribution', icon: Globe },
              { id: 'traffic', label: 'Traffic Sources', icon: TrendingUp },
              { id: 'devices', label: 'Devices', icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeMetricTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveMetricTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-zinc-800 text-white border border-zinc-700 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* MAIN RECHARTS GRAPH DISPLAY */}
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xl">
            {/* TAB 1: WATCH TIME & VIEWS */}
            {activeMetricTab === 'watch-time' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" /> Video Watch Time & Views Trajectory
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Total watch time (hours) accumulated daily and viewer velocity across the selected timeframe.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs flex-wrap">
                    <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Daily Watch Time (Hours)
                    </span>
                    <span className="flex items-center gap-1.5 text-indigo-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" /> Cumulative Hours
                    </span>
                    <span className="flex items-center gap-1.5 text-pink-400 font-bold">
                      <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" /> Daily Views
                    </span>
                  </div>
                </div>

                {/* Recharts Area & Line Chart */}
                <div className="h-[320px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={viewsOverTimeData} margin={{ top: 15, right: 15, left: -15, bottom: 5 }}>
                      <defs>
                        <linearGradient id="watchTimeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.8} />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 700 }}
                        dy={8}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 600 }}
                        tickFormatter={(v) => `${v}h`}
                        width={48}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          borderRadius: '16px',
                          border: '1px solid #27272a',
                          color: '#fff',
                          padding: '12px 16px',
                          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                        }}
                        formatter={(value: any, name: any) => {
                          if (name === 'Daily Watch Time') return [`${Number(value).toLocaleString()} hours`, '⏱️ Daily Watch Time'];
                          if (name === 'Cumulative Hours') return [`${Number(value).toLocaleString()} hours`, '📈 Cumulative Hours'];
                          if (name === 'Daily Views') return [`+${Number(value).toLocaleString()} views`, '⚡ Daily Views'];
                          return [value, name];
                        }}
                        labelFormatter={(label) => `🗓️ Timeframe: ${label}`}
                      />
                      <Area
                        type="monotone"
                        name="Daily Watch Time"
                        dataKey="watchTimeHrs"
                        stroke="#f59e0b"
                        strokeWidth={3}
                        fill="url(#watchTimeGrad)"
                        activeDot={{ r: 6, fill: '#fbbf24', stroke: '#fff', strokeWidth: 2 }}
                      />
                      <Line
                        type="monotone"
                        name="Cumulative Hours"
                        dataKey="cumulativeWatchTimeHrs"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        name="Daily Views"
                        dataKey="dailyViews"
                        stroke="#ec4899"
                        strokeWidth={2}
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* TAB 2: AUDIENCE RETENTION */}
            {activeMetricTab === 'retention' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-400" /> Audience Retention Curve
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Shows what percentage of viewers stayed watching at every point of the video compared to typical channel benchmarks.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800">
                      76.0% Retention at 0:30s (Above Average)
                    </span>
                  </div>
                </div>

                {/* Recharts AreaChart Retention */}
                <div className="h-[280px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={retentionData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                      <defs>
                        <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.8} />
                      <XAxis dataKey="second" stroke="#a1a1aa" fontSize={11} fontWeight={700} />
                      <YAxis stroke="#a1a1aa" fontSize={11} tickFormatter={(v) => `${v}%`} width={40} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff' }}
                        formatter={(val: any, _, item: any) => [`${val}% viewers watching (${item.payload.label})`, 'Retention Rate']}
                      />
                      <Area type="monotone" name="Your Retention" dataKey="retention" stroke="#10b981" strokeWidth={3} fill="url(#retentionGrad)" />
                      <Line type="monotone" name="Benchmark Average" dataKey="benchmark" stroke="#6b7280" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Milestone Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {retentionData.slice(0, 4).map((m) => (
                    <div key={m.second} className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-zinc-400">
                        <span>{m.second}</span>
                        <span className="text-emerald-400 font-extrabold">{m.retention}%</span>
                      </div>
                      <p className="text-xs font-semibold text-white truncate">{m.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: VIEWER GEOGRAPHIC DISTRIBUTION */}
            {activeMetricTab === 'geographic' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                      <Globe className="w-4 h-4 text-indigo-400" /> Viewer Geographic Distribution
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Geographic breakdown of audience viewership, watch time volume, and regional market share.
                    </p>
                  </div>
                  <button
                    onClick={handleExportDataCSV}
                    className="flex items-center gap-1.5 px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Export Geo CSV</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Left: Recharts Horizontal Bar Chart */}
                  <div className="lg:col-span-7 h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={geographicData}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#27272a" opacity={0.8} />
                        <XAxis type="number" stroke="#a1a1aa" fontSize={11} tickFormatter={(v) => `${v}%`} />
                        <YAxis
                          type="category"
                          dataKey="region"
                          stroke="#a1a1aa"
                          fontSize={11}
                          fontWeight={600}
                          width={110}
                          tick={{ fill: '#d4d4d8' }}
                        />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff' }}
                          formatter={(val: any, _, item: any) => [
                            `${val}% (${item.payload.viewers.toLocaleString()} viewers, ${item.payload.watchTimeHours}h watch time)`,
                            item.payload.country,
                          ]}
                        />
                        <Bar dataKey="percentage" radius={[0, 6, 6, 0]}>
                          {geographicData.map((entry, index) => (
                            <Cell key={`geo-cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Right: Regional Pie / Donut Chart */}
                  <div className="lg:col-span-5 h-[260px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={geographicData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={95}
                          paddingAngle={3}
                          dataKey="percentage"
                        >
                          {geographicData.map((entry, index) => (
                            <Cell key={`pie-cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff' }}
                          formatter={(val: any, _, item: any) => [`${val}% of total audience`, item.payload.region]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Geographic Data Table */}
                <div className="border border-zinc-800 rounded-2xl overflow-hidden">
                  <div className="bg-zinc-900 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-zinc-400 border-b border-zinc-800 flex items-center justify-between">
                    <span>Region / Location</span>
                    <span>Viewers & Watch Time</span>
                  </div>
                  <div className="divide-y divide-zinc-800/80 max-h-56 overflow-y-auto custom-scrollbar">
                    {geographicData.map((item) => (
                      <div key={item.region} className="px-4 py-2.5 flex items-center justify-between text-xs hover:bg-zinc-900/60 transition">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <div>
                            <p className="font-bold text-white">{item.region}</p>
                            <p className="text-[10px] text-zinc-400">{item.country}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-white">
                            {item.viewers.toLocaleString()} <span className="text-[10px] text-zinc-400">({item.percentage}%)</span>
                          </p>
                          <p className="text-[10px] text-amber-400 font-mono font-semibold">
                            {item.watchTimeHours} hrs watch time
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TRAFFIC SOURCES */}
            {activeMetricTab === 'traffic' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="h-[280px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trafficSourcesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {trafficSourcesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#09090b',
                          borderRadius: '12px',
                          border: '1px solid #27272a',
                          color: '#fff',
                        }}
                        formatter={(value: any) => [`${value}% of total views`, 'Traffic Share']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                    Traffic Sources Breakdown
                  </h4>
                  <div className="space-y-2">
                    {trafficSourcesData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="font-bold text-zinc-200">{item.name}</span>
                        </div>
                        <div className="font-mono font-black text-white">
                          {item.value}% <span className="text-[10px] text-zinc-500 font-bold">({Math.round((videoViewsCount * item.value) / 100).toLocaleString()} views)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: DEVICES */}
            {activeMetricTab === 'devices' && (
              <div className="space-y-4">
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-400" /> Playback Device Distribution
                </h4>
                <div className="h-[260px] w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deviceData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" opacity={0.8} />
                      <XAxis dataKey="device" stroke="#a1a1aa" fontSize={11} fontWeight={700} />
                      <YAxis stroke="#a1a1aa" fontSize={11} tickFormatter={(v) => `${v}%`} width={40} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#09090b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff' }}
                        formatter={(val: any) => [`${val}% (${Math.round((videoViewsCount * Number(val)) / 100).toLocaleString()} views)`, 'Playback Device']}
                      />
                      <Bar dataKey="percentage" fill="#a855f7" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Actionable Creator Insights / AI Recommendation Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-zinc-950 border border-indigo-800/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center shrink-0 text-indigo-300 mt-0.5">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h5 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span>Creator Recommendation: Geographic &amp; Watch Time Insights</span>
                </h5>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  36% of your viewership originates from Amaravati &amp; Vijayawada, with viewers staying for an average of {summaryMetrics.avgDuration} minutes. High retention at 0:30s indicates strong headline impact. Click <strong className="text-indigo-300">Export Data</strong> above to analyze full CSV records.
                </p>
              </div>
            </div>

            <button
              onClick={handleExportDataCSV}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition shadow-md shrink-0 flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Data (CSV)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
