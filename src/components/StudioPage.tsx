import React, { useState, useMemo } from 'react';
import { Video } from '../types';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
  ReferenceDot
} from 'recharts';
import {
  BarChart2,
  Clock,
  TrendingUp,
  Eye,
  Users,
  Award,
  Video as VideoIcon,
  Filter,
  Calendar,
  Sparkles,
  ArrowLeft,
  Play,
  ThumbsUp,
  MessageSquare,
  Share2,
  Bookmark,
  CheckCircle2,
  Zap,
  Smartphone,
  Monitor,
  Tv,
  ChevronRight,
  Search,
  Upload,
  Radio,
  Sliders,
  Activity
} from 'lucide-react';
import VidexNewsEditor from './VidexNewsEditor';

interface StudioPageProps {
  videos: Video[];
  onSelectVideo?: (video: Video, playlist?: any) => void;
  currentUser?: any;
  onUploadClick?: () => void;
  onLiveClick?: () => void;
  onNavigate?: (sec: any) => void;
}

export const StudioPage: React.FC<StudioPageProps> = ({
  videos = [],
  onSelectVideo,
  currentUser,
  onUploadClick,
  onLiveClick,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'video-analytics' | 'realtime' | 'graphics-studio'>('overview');
  const [timeRange, setTimeRange] = useState<'7d' | '28d' | 'all'>('28d');
  const [selectedVideoId, setSelectedVideoId] = useState<string>(videos[0]?.id || '');
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState('');

  const getNumViews = (v: Video): number => {
    if (typeof v.views === 'number') return v.views;
    if (typeof v.viewsCount === 'number') return v.viewsCount;
    const parsed = parseInt(String(v.views || 0).replace(/[^0-9]/g, ''), 10);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Compute total analytics metrics
  const totalWatchTime = useMemo(
    () => videos.reduce((acc, v) => acc + (v.watchTimeHours || Math.round(getNumViews(v) * 0.015)), 0),
    [videos]
  );
  const totalViews = useMemo(
    () => videos.reduce((acc, v) => acc + getNumViews(v), 0),
    [videos]
  );
  const avgEngagement = useMemo(
    () =>
      videos.length > 0
        ? (videos.reduce((acc, v) => acc + (v.engagementRate || 9.2), 0) / videos.length).toFixed(1)
        : '9.2',
    [videos]
  );

  // Selected video object
  const currentSelectedVideo = useMemo(
    () => videos.find((v) => v.id === selectedVideoId) || videos[0] || null,
    [videos, selectedVideoId]
  );

  // Recharts Chart Dataset: Top Performing Videos by Watch Time and Engagement
  const topChartData = useMemo(() => {
    return videos
      .map((v) => {
        const viewsNum = getNumViews(v);
        return {
          id: v.id,
          name: v.title.length > 20 ? v.title.slice(0, 20) + '...' : v.title,
          fullTitle: v.title,
          watchTimeHours: v.watchTimeHours || Math.round(viewsNum * 0.015),
          engagementRate: v.engagementRate || Number((Math.random() * 4 + 8).toFixed(1)),
          views: viewsNum,
        };
      })
      .sort((a, b) => b.watchTimeHours - a.watchTimeHours);
  }, [videos]);

  // General Engagement Trend Timeline
  const timelineData = [
    { day: 'Mon', watchTime: 240, engagement: 8.2, views: 3400 },
    { day: 'Tue', watchTime: 380, engagement: 9.1, views: 4200 },
    { day: 'Wed', watchTime: 520, engagement: 10.4, views: 6100 },
    { day: 'Thu', watchTime: 490, engagement: 9.8, views: 5800 },
    { day: 'Fri', watchTime: 710, engagement: 11.6, views: 8200 },
    { day: 'Sat', watchTime: 950, engagement: 12.4, views: 11400 },
    { day: 'Sun', watchTime: 1120, engagement: 13.1, views: 13800 },
  ];

  // Specific Video Viewer Retention Curve Data
  const retentionCurveData = useMemo(() => {
    if (!currentSelectedVideo) return [];
    const views = getNumViews(currentSelectedVideo);
    const seed = views % 10;

    return [
      { timestamp: '0:00', label: 'Start (0%)', retention: 100, benchmark: 100, note: 'Video Start' },
      { timestamp: '0:15', label: 'Hook (5%)', retention: 94 + (seed % 3), benchmark: 88, note: 'Intro Hook' },
      { timestamp: '0:30', label: 'Segment 1 (10%)', retention: 89, benchmark: 82, note: '30s Retention Benchmark' },
      { timestamp: '1:00', label: 'Topic Intro (20%)', retention: 84, benchmark: 75, note: 'Core Subject' },
      { timestamp: '1:45', label: 'Highlight (35%)', retention: 92 + (seed % 4), benchmark: 70, note: '⚡ Re-watch Spike!' },
      { timestamp: '2:30', label: 'Midpoint (50%)', retention: 79, benchmark: 63, note: 'Mid-point Retention' },
      { timestamp: '3:30', label: 'Deep Dive (70%)', retention: 73, benchmark: 54, note: 'Analysis Segment' },
      { timestamp: '4:15', label: 'Call to Action (85%)', retention: 68, benchmark: 46, note: 'End Screen CTA' },
      { timestamp: '5:00', label: 'Outro (100%)', retention: 58, benchmark: 36, note: 'Completed Playback' },
    ];
  }, [currentSelectedVideo]);

  // Selected Video Velocity & Engagement Time Series (First 24h)
  const videoVelocityData = [
    { hour: '1h', views: 420, likes: 62, comments: 14, shares: 8 },
    { hour: '3h', views: 1250, likes: 184, comments: 38, shares: 24 },
    { hour: '6h', views: 3400, likes: 410, comments: 85, shares: 52 },
    { hour: '12h', views: 7800, likes: 920, comments: 180, shares: 110 },
    { hour: '18h', views: 12400, likes: 1480, comments: 310, shares: 195 },
    { hour: '24h', views: 18600, likes: 2150, comments: 460, shares: 280 },
  ];

  // Traffic Source Breakdown for Selected Video
  const trafficSourcesData = [
    { name: 'Videx Search & Auto-complete', value: 42, color: '#ef4444' },
    { name: 'Recommended & Next Up', value: 32, color: '#3b82f6' },
    { name: 'District Ticker Banner', value: 14, color: '#f59e0b' },
    { name: 'External & Social Shares', value: 8, color: '#10b981' },
    { name: 'Direct / Channel Page', value: 4, color: '#8b5cf6' },
  ];

  // Device Demographics
  const deviceDemographics = [
    { device: 'Mobile App', percentage: 68, icon: Smartphone, color: '#ef4444' },
    { device: 'Desktop Web', percentage: 24, icon: Monitor, color: '#3b82f6' },
    { device: 'Smart TV & Cast', percentage: 8, icon: Tv, color: '#10b981' },
  ];

  // Filtered videos list for video selector
  const filteredVideosForSelector = useMemo(() => {
    if (!analyticsSearchQuery.trim()) return videos;
    const q = analyticsSearchQuery.toLowerCase();
    return videos.filter(
      (v) => v.title.toLowerCase().includes(q) || v.category?.toLowerCase().includes(q)
    );
  }, [videos, analyticsSearchQuery]);

  const handleInspectVideoAnalytics = (videoId: string) => {
    setSelectedVideoId(videoId);
    setActiveTab('video-analytics');
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 select-none">
      {/* Studio Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-850 to-red-950/40 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center shadow-lg shadow-red-600/30 shrink-0">
            <BarChart2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-extrabold text-slate-100">Videx Creator Studio</h1>
              <span className="bg-red-600/20 text-red-400 border border-red-500/30 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Analytics & Retention Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive viewer retention curves, second-by-second drop-off metrics, and audience engagement analysis.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end flex-wrap">
          {onUploadClick && (
            <button
              onClick={onUploadClick}
              className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Video</span>
            </button>
          )}
          {onLiveClick && (
            <button
              onClick={onLiveClick}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              <span>Go Live</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Navigation Tabs */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'overview'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Overview Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('video-analytics')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'video-analytics'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Video Analytics & Retention</span>
            <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500 text-black uppercase">
              NEW
            </span>
          </button>

          <button
            onClick={() => setActiveTab('realtime')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'realtime'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Real-time Velocity</span>
          </button>

          <button
            onClick={() => setActiveTab('graphics-studio')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'graphics-studio'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            <span>Graphics Studio</span>
            <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-fuchsia-500 text-black uppercase">
              PRO
            </span>
          </button>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800 shrink-0">
          <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2" />
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-3 py-1 text-xs font-bold rounded-xl transition cursor-pointer ${
              timeRange === '7d' ? 'bg-slate-800 text-white font-extrabold' : 'text-slate-400 hover:text-white'
            }`}
          >
            7 Days
          </button>
          <button
            onClick={() => setTimeRange('28d')}
            className={`px-3 py-1 text-xs font-bold rounded-xl transition cursor-pointer ${
              timeRange === '28d' ? 'bg-slate-800 text-white font-extrabold' : 'text-slate-400 hover:text-white'
            }`}
          >
            28 Days
          </button>
          <button
            onClick={() => setTimeRange('all')}
            className={`px-3 py-1 text-xs font-bold rounded-xl transition cursor-pointer ${
              timeRange === 'all' ? 'bg-slate-800 text-white font-extrabold' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Metric Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Watch Time (Hours)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {totalWatchTime.toLocaleString()} hrs
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +18.4% from last period
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Avg Engagement Rate</span>
            <TrendingUp className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-slate-100">{avgEngagement}%</div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +2.1% benchmark high
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Total Views</span>
            <Eye className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-slate-100">
            {totalViews.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +14.2% organic growth
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
            <span>Subscriber Gains</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-100">128,400</div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +1,240 new subscribers
          </div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recharts BarChart: Top-Performing Videos by Watch Time */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <Clock className="w-4 h-4 text-red-500" /> Top Uploads by Watch Time (Hours)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Measures total hours consumed per video title
                  </p>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full font-bold">
                  Watch Time
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={10}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                    />
                    <Bar dataKey="watchTimeHours" name="Watch Time (hrs)" fill="#ef4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recharts AreaChart: Engagement Rate & Retention */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500" /> Weekly Engagement & Retention
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Audience interactions, likes, and comment velocity
                  </p>
                </div>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full font-bold">
                  Engagement %
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorEng" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="engagement"
                      name="Engagement Rate (%)"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#colorEng)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" /> Video Performance Leaderboard
                </h2>
                <p className="text-xs text-slate-400">
                  Click any video to inspect its second-by-second viewer retention curve and drop-off metrics.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800">
              <div className="grid grid-cols-12 px-5 py-3 bg-slate-850 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <div className="col-span-5">Video Upload</div>
                <div className="col-span-2 text-center">Watch Time</div>
                <div className="col-span-2 text-center">Engagement</div>
                <div className="col-span-2 text-center">Total Views</div>
                <div className="col-span-1 text-right">Analytics</div>
              </div>

              {videos.map((v, idx) => (
                <div
                  key={v.id}
                  className="grid grid-cols-12 px-5 py-3.5 items-center hover:bg-slate-850/60 cursor-pointer transition text-xs group"
                >
                  <div
                    onClick={() => onSelectVideo?.(v)}
                    className="col-span-5 flex items-center gap-3 min-w-0"
                  >
                    <span className="font-extrabold text-slate-500 text-xs w-4 shrink-0">#{idx + 1}</span>
                    <img
                      src={getVideoThumbnail(v.thumbnailUrl || v.thumbnail)}
                      onError={handleThumbnailError}
                      alt={v.title}
                      className="w-16 aspect-video rounded-lg object-cover bg-slate-800 shrink-0"
                    />
                    <div className="min-w-0 pr-2">
                      <h3 className="font-bold text-slate-100 truncate group-hover:text-red-400 transition">
                        {v.title}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5 truncate">{v.category}</p>
                    </div>
                  </div>

                  <div className="col-span-2 text-center font-bold text-amber-400">
                    {v.watchTimeHours || Math.round(getNumViews(v) * 0.015)} hrs
                  </div>

                  <div className="col-span-2 text-center font-bold text-emerald-400">
                    {v.engagementRate || 9.2}%
                  </div>

                  <div className="col-span-2 text-center font-bold text-slate-200">
                    {typeof v.views === 'number' ? v.views.toLocaleString() : v.views}
                  </div>

                  <div className="col-span-1 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInspectVideoAnalytics(v.id);
                      }}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white transition cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold"
                      title="Inspect Video Analytics"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEDICATED VIDEO ANALYTICS & RETENTION DASHBOARD (RECHARTS INTEGRATION) */}
      {activeTab === 'video-analytics' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Video Selector Card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {currentSelectedVideo && (
                <img
                  src={getVideoThumbnail(currentSelectedVideo.thumbnailUrl || currentSelectedVideo.thumbnail)}
                  onError={handleThumbnailError}
                  alt={currentSelectedVideo.title}
                  className="w-24 aspect-video rounded-xl object-cover bg-slate-800 border border-slate-700 shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                  Active Video Deep Dive
                </span>
                <h2 className="text-base sm:text-lg font-black text-slate-100 truncate mt-1">
                  {currentSelectedVideo ? currentSelectedVideo.title : 'Select a Video'}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                  <span>Views: <strong className="text-slate-200">{getNumViews(currentSelectedVideo || ({} as any)).toLocaleString()}</strong></span>
                  <span>•</span>
                  <span>Category: <strong className="text-slate-200">{currentSelectedVideo?.category || 'News'}</strong></span>
                  <span>•</span>
                  <span>Avg Watch Time: <strong className="text-emerald-400">4m 12s (64.8%)</strong></span>
                </div>
              </div>
            </div>

            {/* Selector Dropdown */}
            <div className="w-full md:w-72 shrink-0 space-y-1.5">
              <label className="block text-xs font-bold text-slate-400">
                Select Video to Analyze:
              </label>
              <select
                value={selectedVideoId}
                onChange={(e) => setSelectedVideoId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-850 border border-slate-700 rounded-2xl text-xs text-slate-100 font-bold focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
              >
                {filteredVideosForSelector.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({getNumViews(v)} views)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* MAIN VIEWER RETENTION CURVE CHART (RECHARTS AREA & LINE CHART) */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-red-500" /> Audience Retention Curve (%)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Second-by-second percentage of viewers remaining during playback compared to channel baseline.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold shrink-0">
                <span className="flex items-center gap-1.5 text-red-400">
                  <span className="w-3 h-3 rounded-full bg-red-500" /> Selected Video
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-3 rounded-full bg-slate-600" /> Channel Average
                </span>
              </div>
            </div>

            {/* Retention Chart */}
            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={retentionCurveData} margin={{ top: 20, right: 20, left: -10, bottom: 10 }}>
                  <defs>
                    <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="timestamp" stroke="#64748b" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-950 border border-slate-700 p-3 rounded-2xl shadow-2xl space-y-1 text-xs">
                            <div className="font-extrabold text-red-400 flex items-center justify-between gap-4">
                              <span>Timestamp: {label} ({data.label})</span>
                              <span className="bg-red-500/20 px-2 py-0.5 rounded text-[10px] text-red-300">
                                {data.retention}% Viewers
                              </span>
                            </div>
                            <p className="text-slate-300 font-semibold">{data.note}</p>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1 border-t border-slate-800">
                              <span>Benchmark Avg: {data.benchmark}%</span>
                              <span className="text-emerald-400 font-bold">
                                +{(data.retention - data.benchmark).toFixed(1)}% vs channel
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="retention"
                    name="Viewer Retention %"
                    stroke="#ef4444"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#retentionGrad)"
                  />
                  <Line
                    type="monotone"
                    dataKey="benchmark"
                    name="Channel Benchmark"
                    stroke="#475569"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    dot={false}
                  />
                  {/* Key Moment Dot Markers */}
                  <ReferenceDot x="0:15" y={94} r={5} fill="#ef4444" stroke="#ffffff" strokeWidth={2} />
                  <ReferenceDot x="1:45" y={92} r={6} fill="#f59e0b" stroke="#ffffff" strokeWidth={2} />
                  <ReferenceDot x="4:15" y={68} r={5} fill="#10b981" stroke="#ffffff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Key Moments Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="bg-slate-850 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" /> Intro Hook (0:00 - 0:30)
                  </span>
                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-[10px] font-black">
                    89% Retained
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Top 10% performance. High initial engagement past the first 30 seconds.
                </p>
              </div>

              <div className="bg-slate-850 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <Zap className="w-3.5 h-3.5" /> Re-watch Spike (1:45)
                  </span>
                  <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] font-black">
                    +8% Replays
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Viewers frequently rewound to watch the breaking news statement again.
                </p>
              </div>

              <div className="bg-slate-850 p-3.5 rounded-2xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 text-blue-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Completion Rate
                  </span>
                  <span className="text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded text-[10px] font-black">
                    58% Full Watch
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-snug">
                  Exceeds standard 38% completion rate for long-form news reports.
                </p>
              </div>
            </div>
          </div>

          {/* SECONDARY RECHARTS CHARTS: VELOCITY & TRAFFIC SOURCES */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recharts ComposedChart: 24-Hour Velocity Breakdown */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-500" /> 24-Hour Post Upload Velocity
                </h3>
                <p className="text-[11px] text-slate-400">
                  Accumulated views vs engagement reaction growth over first day
                </p>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={videoVelocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#64748b" fontSize={11} />
                    <YAxis yAxisId="right" orientation="right" stroke="#ef4444" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#f8fafc',
                      }}
                    />
                    <Bar yAxisId="left" dataKey="views" name="Views" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Line yAxisId="right" type="monotone" dataKey="likes" name="Likes" stroke="#ef4444" strokeWidth={2.5} />
                    <Line yAxisId="right" type="monotone" dataKey="comments" name="Comments" stroke="#10b981" strokeWidth={2} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recharts PieChart: Traffic Sources Breakdown */}
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                  <Filter className="w-4 h-4 text-amber-500" /> Traffic Sources Breakdown
                </h3>
                <p className="text-[11px] text-slate-400">
                  Where viewers discovered this video across Videx platforms
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trafficSourcesData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {trafficSourcesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#334155',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#f8fafc',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2">
                  {trafficSourcesData.map((ts) => (
                    <div key={ts.name} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ts.color }} />
                        <span className="text-slate-300 font-medium truncate">{ts.name}</span>
                      </div>
                      <span className="font-extrabold text-slate-100 shrink-0">{ts.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* DEVICE & DEMOGRAPHICS FOOTER CARDS */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">
              Audience Hardware & Platform Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {deviceDemographics.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.device}
                    className="p-4 rounded-2xl bg-slate-850 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: `${item.color}20`, color: item.color }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-100">{item.device}</div>
                        <div className="text-xs text-slate-400">Primary Viewing Target</div>
                      </div>
                    </div>
                    <div className="text-lg font-black text-slate-100">{item.percentage}%</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REALTIME VELOCITY */}
      {activeTab === 'realtime' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live Stream Telemetry Active
                </span>
                <h2 className="text-xl font-extrabold text-slate-100 mt-2">Real-Time Viewer Concurrency</h2>
                <p className="text-xs text-slate-400">Updated every second across all Videx district feeds.</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-emerald-400">4,820</div>
                <div className="text-xs text-slate-400 font-semibold">Active Concurrent Viewers</div>
              </div>
            </div>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData}>
                  <defs>
                    <linearGradient id="realtimeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Area type="monotone" dataKey="views" name="Concurrent Viewers" stroke="#3b82f6" fill="url(#realtimeGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: GRAPHICS STUDIO */}
      {activeTab === 'graphics-studio' && (
        <div className="pt-2">
          <VidexNewsEditor />
        </div>
      )}
    </div>
  );
};

export default StudioPage;
