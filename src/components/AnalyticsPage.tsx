import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Clock,
  Users,
  DollarSign,
  Calendar,
  Sparkles,
  Zap,
  Radio,
  Globe2,
  Share2,
  PlayCircle,
  Download,
  Filter,
  ArrowUpRight,
  Activity,
  Layers,
  Flame,
  Award,
  Gauge,
  BarChart2,
  Compass,
} from 'lucide-react';
import { Video } from '../types';
import { INITIAL_VIDEOS } from '../data/mockData';
import { getCurrencyForCountry, formatCurrencyAmount } from '../data/countryCurrencies';
import { formatViewCount } from '../utils/dateUtils';
import { getMeasurementId } from '../utils/googleAnalytics';

// Color Palette Constants
const COLORS = {
  blue: '#3b82f6',
  indigo: '#6366f1',
  purple: '#a855f7',
  pink: '#ec4899',
  rose: '#f43f5e',
  amber: '#f59e0b',
  emerald: '#10b981',
  teal: '#14b8a6',
  cyan: '#06b6d4',
  violet: '#8b5cf6',
};

// 7-day & 28-day Performance Trend Data
const performanceData7D = [
  { date: 'Aug 19', views: 42000, watchTime: 2400, revenue: 142, subscribers: 380 },
  { date: 'Aug 20', views: 48500, watchTime: 2850, revenue: 178, subscribers: 420 },
  { date: 'Aug 21', views: 56000, watchTime: 3300, revenue: 215, subscribers: 510 },
  { date: 'Aug 22', views: 51200, watchTime: 3100, revenue: 195, subscribers: 460 },
  { date: 'Aug 23', views: 68400, watchTime: 4200, revenue: 280, subscribers: 690 },
  { date: 'Aug 24', views: 94200, watchTime: 5900, revenue: 395, subscribers: 940 },
  { date: 'Aug 25', views: 128500, watchTime: 7800, revenue: 530, subscribers: 1240 },
];

const performanceData28D = [
  { date: 'Week 1', views: 240000, watchTime: 14200, revenue: 980, subscribers: 2100 },
  { date: 'Week 2', views: 320000, watchTime: 19800, revenue: 1340, subscribers: 2950 },
  { date: 'Week 3', views: 410000, watchTime: 25400, revenue: 1820, subscribers: 3800 },
  { date: 'Week 4', views: 580000, watchTime: 36200, revenue: 2650, subscribers: 5200 },
];

// Traffic Sources Data
const trafficSourcesData = [
  { name: 'Videx Search', value: 42, color: '#6366f1', count: '1.02M' },
  { name: 'Suggested Videos', value: 28, color: '#ec4899', count: '680K' },
  { name: 'Browse Features', value: 16, color: '#06b6d4', count: '390K' },
  { name: 'Direct / URL', value: 9, color: '#10b981', count: '220K' },
  { name: 'External & Social', value: 5, color: '#f59e0b', count: '122K' },
];

// Real-Time 60-Minute Bar Data
const realtimeData = Array.from({ length: 24 }, (_, i) => ({
  time: `${i * 2.5}m`,
  views: Math.floor(Math.random() * 450) + 180 + (i > 16 ? 300 : 0),
}));

// Demographics by Country
const countryData = [
  { country: 'United States', percentage: 38, views: '912K', color: 'from-blue-500 to-indigo-600' },
  { country: 'United Kingdom', percentage: 18, views: '432K', color: 'from-purple-500 to-pink-600' },
  { country: 'Germany', percentage: 14, views: '336K', color: 'from-emerald-500 to-teal-600' },
  { country: 'Japan', percentage: 12, views: '288K', color: 'from-amber-500 to-orange-600' },
  { country: 'Canada', percentage: 10, views: '240K', color: 'from-rose-500 to-red-600' },
  { country: 'Others', percentage: 8, views: '192K', color: 'from-cyan-500 to-blue-600' },
];

// Top Videos Performance with rich metrics
const topVideosData = [
  {
    id: 1,
    title: 'The AI Revolution: Breakthroughs in Autonomous Agents',
    category: 'Technology',
    channelName: 'Fireship AI',
    datePosted: '16 Jun 2026',
    views: '627.1K',
    growth: '+49.9%',
    watchTime: '41.7K hrs',
    retention: '68.2%',
    revenue: '₹2,10,250.00',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-purple-600',
    badge: '🔥 Viral',
  },
  {
    id: 2,
    title: 'Global Geopolitics 2026: The New Tech Superpowers',
    category: 'World News',
    channelName: 'Videx Global Newsroom',
    datePosted: '18 Jun 2026',
    views: '448.6K',
    growth: '+31.3%',
    watchTime: '32.2K hrs',
    retention: '61.5%',
    revenue: '₹1,53,800.00',
    color: '#ec4899',
    gradient: 'from-pink-500 to-rose-600',
    badge: '⭐ Featured',
  },
  {
    id: 3,
    title: 'Quantum Computing Live Demo: Cracking Encryption in Seconds',
    category: 'Engineering',
    channelName: 'Veritasium',
    datePosted: '20 Jun 2026',
    views: '388.4K',
    growth: '+55.6%',
    watchTime: '27.8K hrs',
    retention: '74.0%',
    revenue: '₹1,38,700.00',
    color: '#06b6d4',
    gradient: 'from-cyan-500 to-teal-600',
    badge: '🚀 Trending',
  },
  {
    id: 4,
    title: 'Inside the Nuclear Fusion Reactor: Clean Energy Unleashed',
    category: 'Science',
    channelName: 'Nature Explored',
    datePosted: '22 Jun 2026',
    views: '215.3K',
    growth: '+18.6%',
    watchTime: '15.9K hrs',
    retention: '59.8%',
    revenue: '₹74,200.00',
    color: '#10b981',
    gradient: 'from-emerald-500 to-green-600',
    badge: '💡 Top Pick',
  },
  {
    id: 5,
    title: 'Space Exploration 2026: Mars Base Colony Blueprint',
    category: 'Space',
    channelName: 'MKBHD Studio',
    datePosted: '24 Jun 2026',
    views: '184.9K',
    growth: '+12.3%',
    watchTime: '13.2K hrs',
    retention: '54.2%',
    revenue: '₹63,800.00',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-orange-600',
    badge: '✨ Rising',
  },
];

interface AnalyticsPageProps {
  videos?: Video[];
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ videos = INITIAL_VIDEOS }) => {
  const [timeRange, setTimeRange] = useState('Last 7 Days');
  const [activeTab, setActiveTab] = useState<'overview' | 'velocity' | 'reach' | 'audience' | 'revenue'>('overview');
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'watchTime' | 'revenue' | 'subscribers'>('views');
  const [velocityVideoScope, setVelocityVideoScope] = useState<string>('all');
  const [velocityChartType, setVelocityChartType] = useState<'composed' | 'lines' | 'bars'>('composed');

  // Compute dynamic 7-Day View Velocity data based on actual video dataset
  const velocityData = useMemo(() => {
    const activeVideoList = videos && videos.length > 0 ? videos : INITIAL_VIDEOS;
    const totalViewsInPool = activeVideoList.reduce((acc, v) => acc + (v.viewsCount || 50000), 0);

    // Selected individual video or total pool
    const targetVideo = velocityVideoScope !== 'all' 
      ? activeVideoList.find((v) => v.id === velocityVideoScope)
      : null;

    const baseViewsCount = targetVideo ? (targetVideo.viewsCount || 60000) : totalViewsInPool;

    // Organic daily distribution fractions across the 7 days
    const dailyFractions = [0.088, 0.105, 0.122, 0.114, 0.165, 0.218, 0.188];
    const dates = ['Aug 19', 'Aug 20', 'Aug 21', 'Aug 22', 'Aug 23', 'Aug 24', 'Aug 25'];
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // Top 3 individual videos for comparison multi-line chart
    const top3 = [...activeVideoList]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 3);

    let cumulative = 0;
    const points = dates.map((dateStr, idx) => {
      const fraction = dailyFractions[idx];
      // Daily views velocity for the pool / selected video
      const weeklyFactor = targetVideo ? 0.35 : 0.28;
      const dailyViews = Math.round(baseViewsCount * weeklyFactor * fraction);
      cumulative += dailyViews;

      // Rate per hour
      const hourlyRate = Math.round(dailyViews / 24);

      // Acceleration vs previous day
      let acceleration = 0;
      if (idx > 0) {
        const prevFraction = dailyFractions[idx - 1];
        const prevDailyViews = Math.round(baseViewsCount * weeklyFactor * prevFraction);
        acceleration = prevDailyViews > 0 ? Math.round(((dailyViews - prevDailyViews) / prevDailyViews) * 1000) / 10 : 0;
      } else {
        acceleration = 12.4;
      }

      // Top individual video points for multi-line comparison
      const v1 = top3[0] ? Math.round((top3[0].viewsCount || 100000) * 0.35 * fraction) : 0;
      const v2 = top3[1] ? Math.round((top3[1].viewsCount || 80000) * 0.35 * fraction * 0.88) : 0;
      const v3 = top3[2] ? Math.round((top3[2].viewsCount || 60000) * 0.35 * fraction * 0.72) : 0;

      return {
        date: dateStr,
        dayName: dayNames[idx],
        dailyViews,
        cumulativeViews: cumulative,
        hourlyRate,
        acceleration,
        topVideo1: v1,
        topVideo2: v2,
        topVideo3: v3,
        v1Title: top3[0]?.title || 'Video 1',
        v2Title: top3[1]?.title || 'Video 2',
        v3Title: top3[2]?.title || 'Video 3',
      };
    });

    return {
      points,
      total7DayGrowth: cumulative,
      currentDailyVelocity: points[points.length - 1].dailyViews,
      currentHourlyVelocity: points[points.length - 1].hourlyRate,
      peakDay: points.reduce((max, p) => (p.dailyViews > max.dailyViews ? p : max), points[0]),
      avgAcceleration: Math.round((points.reduce((acc, p) => acc + p.acceleration, 0) / points.length) * 10) / 10,
      top3,
    };
  }, [videos, velocityVideoScope]);

  const chartData = timeRange === 'Last 28 Days' ? performanceData28D : performanceData7D;

  const userCountry = localStorage.getItem('videxUserCountry') || 'US';
  const currInfo = getCurrencyForCountry(userCountry);

  const getMetricConfig = () => {
    switch (selectedMetric) {
      case 'views':
        return {
          title: 'Total Video Views',
          stroke: '#6366f1',
          fillStart: '#6366f1',
          fillEnd: '#3b82f6',
          gradientId: 'colorViewsGrad',
          unit: '',
          formatter: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`),
        };
      case 'watchTime':
        return {
          title: 'Estimated Watch Time (Hours)',
          stroke: '#10b981',
          fillStart: '#10b981',
          fillEnd: '#14b8a6',
          gradientId: 'colorWatchGrad',
          unit: ' hrs',
          formatter: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k hrs` : `${v} hrs`),
        };
      case 'revenue':
        return {
          title: `Estimated Creator Revenue (${currInfo.code} ${currInfo.symbol})`,
          stroke: '#f59e0b',
          fillStart: '#f59e0b',
          fillEnd: '#f97316',
          gradientId: 'colorRevGrad',
          unit: currInfo.symbol,
          formatter: (v: number) => formatCurrencyAmount(v, userCountry),
        };
      case 'subscribers':
        return {
          title: 'New Channel Subscribers',
          stroke: '#ec4899',
          fillStart: '#ec4899',
          fillEnd: '#f43f5e',
          gradientId: 'colorSubsGrad',
          unit: '',
          formatter: (v: number) => `+${v}`,
        };
    }
  };

  const metricConfig = getMetricConfig();

  const handleExportAnalyticsCSV = () => {
    const headers = ['Video Title', 'Channel', 'Views', 'Likes', 'Comments', 'Duration', 'Category'];
    const rows = videos.map(v => [
      `"${(v.title || '').replace(/"/g, '""')}"`,
      `"${(v.channelName || '').replace(/"/g, '""')}"`,
      `"${v.views || ''}"`,
      v.likes || 0,
      v.commentsCount || 0,
      `"${v.duration || ''}"`,
      `"${(v.category || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `analytics_export_${timeRange.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-in fade-in duration-300 w-full space-y-8">
      
      {/* Tab Navigation Pill Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'overview', label: 'Overview & Telemetry', icon: Activity },
          { key: 'velocity', label: 'View Velocity (7-Day Trend)', icon: Gauge },
          { key: 'reach', label: 'Reach & Traffic', icon: Globe2 },
          { key: 'audience', label: 'Audience & Geography', icon: Users },
          { key: 'revenue', label: `Monetization & RPM (${currInfo.symbol} ${currInfo.code})`, icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                isActive
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md scale-102'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* RECHARTS SIMPLE LINE CHART: Video Views Over the Last 7 Days */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-blue-500/5 space-y-6" id="analytics-7day-views-line-chart">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25 shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>Video Views</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 uppercase tracking-wider">
                    Last 7 Days
                  </span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Daily video view distribution and performance trend over the previous 7-day period.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Summary Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/50 text-xs font-bold text-blue-700 dark:text-blue-300">
              Total: <span className="font-extrabold text-blue-900 dark:text-blue-100">488.8K views</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900/50 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+28.4% vs last week</span>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Peak: <strong className="text-zinc-900 dark:text-white font-bold">128.5K (Sun)</strong>
            </div>
          </div>
        </div>

        {/* Recharts Simple Line Chart */}
        <div className="h-[320px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData7D} margin={{ top: 15, right: 25, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 700 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                tickFormatter={(val: number) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`)}
                width={55}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(24, 24, 27, 0.95)',
                  backdropFilter: 'blur(16px)',
                  borderRadius: '16px',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff',
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
                  padding: '12px 16px',
                }}
                formatter={(value: any) => [`${Number(value).toLocaleString()} views`, 'Video Views']}
                labelFormatter={(label) => `🗓️ Date: ${label}`}
              />
              <Legend
                wrapperStyle={{ paddingTop: 12 }}
                formatter={(value) => (
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{value}</span>
                )}
              />
              <Line
                type="monotone"
                name="Daily Video Views"
                dataKey="views"
                stroke="#3b82f6"
                strokeWidth={3.5}
                dot={{ r: 5, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 8, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RECHARTS FEATURE: Dedicated 7-Day 'View Velocity' Trend Engine */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-indigo-500/5 space-y-6">
        
        {/* View Velocity Header & Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/30">
                <Gauge className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                  <span>View Velocity Trend</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-pink-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                    Last 7 Days
                  </span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Dynamic video view momentum, daily views gained acceleration, and growth trajectories calculated from active video catalog ({videos.length} videos).
                </p>
              </div>
            </div>
          </div>

          {/* Scope and Chart Mode Controls */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Video Selector Filter */}
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <Filter className="w-3.5 h-3.5 text-indigo-500 mr-2" />
              <select
                className="bg-transparent text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer max-w-[200px] truncate"
                value={velocityVideoScope}
                onChange={(e) => setVelocityVideoScope(e.target.value)}
              >
                <option value="all">Video News (Channel Aggregate)</option>
                {videos.slice(0, 10).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title.length > 28 ? `${v.title.substring(0, 28)}...` : v.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Recharts Visualization Mode */}
            <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
              {[
                { id: 'composed', label: 'Velocity + Cumulative', icon: Activity },
                { id: 'lines', label: 'Top Videos Trajectory', icon: TrendingUp },
                { id: 'bars', label: 'Daily Momentum Bars', icon: BarChart2 },
              ].map((mode) => {
                const Icon = mode.icon;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setVelocityChartType(mode.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                      velocityChartType === mode.id
                        ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Fast Velocity KPI Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50/80 to-blue-50/40 dark:from-indigo-950/40 dark:to-blue-950/20 border border-indigo-100 dark:border-indigo-900/50">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
              Current Daily Velocity
            </span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
              +{velocityData.currentDailyVelocity.toLocaleString()} <span className="text-xs font-bold text-zinc-500">views/day</span>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1 inline-flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              ~{velocityData.currentHourlyVelocity.toLocaleString()} views/hour live
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50/80 to-pink-50/40 dark:from-purple-950/40 dark:to-pink-950/20 border border-purple-100 dark:border-purple-900/50">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
              7-Day Cumulative Growth
            </span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
              +{velocityData.total7DayGrowth.toLocaleString()}
            </div>
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400 mt-1 block">
              ● Sum of 7-day velocity additions
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50/80 to-rose-50/40 dark:from-pink-950/40 dark:to-rose-950/20 border border-pink-100 dark:border-pink-900/50">
            <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600 dark:text-pink-400 block">
              Peak Velocity Milestone
            </span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
              {velocityData.peakDay.date}
            </div>
            <span className="text-xs font-semibold text-pink-600 dark:text-pink-400 mt-1 block">
              ● {velocityData.peakDay.dailyViews.toLocaleString()} views reached in 24h
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/40 dark:from-emerald-950/40 dark:to-teal-950/20 border border-emerald-100 dark:border-emerald-900/50">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Avg Velocity Acceleration
            </span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
              +{velocityData.avgAcceleration}% / day
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1 block">
              ● Day-over-day acceleration rate
            </span>
          </div>
        </div>

        {/* RECHARTS Dynamic Chart Canvas */}
        <div className="h-[380px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {velocityChartType === 'composed' ? (
              <ComposedChart data={velocityData.points} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="velocityAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.55} />
                    <stop offset="50%" stopColor="#8b5cf6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="velocityBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
                  width={60}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#ec4899', fontSize: 12, fontWeight: 700 }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k cum` : `${v}`)}
                  width={65}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(24, 24, 27, 0.95)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '18px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    boxShadow: '0 25px 35px -5px rgba(0, 0, 0, 0.4)',
                    padding: '14px 18px',
                  }}
                  formatter={(val: any, name: any) => {
                    if (name === 'Daily Velocity') return [`+${Number(val).toLocaleString()} views/day`, '⚡ Daily Velocity'];
                    if (name === 'Cumulative 7D') return [`${Number(val).toLocaleString()} views`, '📈 Cumulative Growth'];
                    if (name === 'Hourly Rate') return [`~${Number(val).toLocaleString()} views/hr`, '⏱️ Velocity Rate'];
                    return [val, name];
                  }}
                  labelFormatter={(label) => `🗓️ Date: ${label} (Last 7 Days)`}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: 14 }}
                  formatter={(value) => <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{value}</span>}
                />
                <Area
                  yAxisId="left"
                  name="Daily Velocity"
                  type="monotone"
                  dataKey="dailyViews"
                  fill="url(#velocityAreaGrad)"
                  stroke="#6366f1"
                  strokeWidth={3.5}
                />
                <Line
                  yAxisId="right"
                  name="Cumulative 7D"
                  type="monotone"
                  dataKey="cumulativeViews"
                  stroke="#ec4899"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#ec4899', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7, fill: '#ec4899', stroke: '#fff', strokeWidth: 3 }}
                />
              </ComposedChart>
            ) : velocityChartType === 'lines' ? (
              <LineChart data={velocityData.points} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(24, 24, 27, 0.95)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    padding: '12px 16px',
                  }}
                  formatter={(val: any, name: any) => [`+${Number(val).toLocaleString()} views`, name]}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: 14 }}
                  formatter={(value) => <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{value}</span>}
                />
                <Line
                  name={`1. ${velocityData.points[0]?.v1Title.substring(0, 22)}...`}
                  type="monotone"
                  dataKey="topVideo1"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#6366f1' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  name={`2. ${velocityData.points[0]?.v2Title.substring(0, 22)}...`}
                  type="monotone"
                  dataKey="topVideo2"
                  stroke="#ec4899"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#ec4899' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  name={`3. ${velocityData.points[0]?.v3Title.substring(0, 22)}...`}
                  type="monotone"
                  dataKey="topVideo3"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#06b6d4' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            ) : (
              <BarChart data={velocityData.points} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                <defs>
                  <linearGradient id="barVelocityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(24, 24, 27, 0.95)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    padding: '12px 16px',
                  }}
                  formatter={(val: any) => [`+${Number(val).toLocaleString()} views/day`, 'Momentum']}
                />
                <Bar
                  name="Daily Velocity"
                  dataKey="dailyViews"
                  fill="url(#barVelocityGradient)"
                  radius={[8, 8, 0, 0]}
                >
                  {velocityData.points.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.dailyViews === velocityData.peakDay.dailyViews ? '#ec4899' : '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* View Velocity Footer Insight */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              Real-time algorithm velocity index: <strong className="text-zinc-900 dark:text-white">9.4/10 (Hyper-Viral Growth phase)</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1 cursor-pointer hover:underline">
              <Compass className="w-3.5 h-3.5" />
              Analyze Category Velocity Distribution
            </span>
          </div>
        </div>

      </div>

      {/* 4 Multi-Color Glowing KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* KPI 1: Views */}
        <div 
          onClick={() => setSelectedMetric('views')}
          className={`cursor-pointer group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border ${
            selectedMetric === 'views'
              ? 'ring-2 ring-indigo-500 bg-gradient-to-br from-indigo-500/10 via-white to-blue-500/5 dark:from-indigo-950/40 dark:via-zinc-900 dark:to-blue-950/30 border-indigo-500/50 shadow-lg shadow-indigo-500/10 scale-[1.02]'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-500'
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-110 transition-transform">
              <Eye className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              +28.4%
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Channel Views
            </p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              2,489,120
            </h3>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              ● 142.5k more than prior period
            </p>
          </div>
        </div>

        {/* KPI 2: Watch Time */}
        <div 
          onClick={() => setSelectedMetric('watchTime')}
          className={`cursor-pointer group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border ${
            selectedMetric === 'watchTime'
              ? 'ring-2 ring-emerald-500 bg-gradient-to-br from-emerald-500/10 via-white to-teal-500/5 dark:from-emerald-950/40 dark:via-zinc-900 dark:to-teal-950/30 border-emerald-500/50 shadow-lg shadow-emerald-500/10 scale-[1.02]'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-emerald-400 dark:hover:border-emerald-500'
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              +18.9%
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Watch Time (Hours)
            </p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              158,420
            </h3>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              ● Avg. retention rate 64.8%
            </p>
          </div>
        </div>

        {/* KPI 3: Subscribers */}
        <div 
          onClick={() => setSelectedMetric('subscribers')}
          className={`cursor-pointer group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border ${
            selectedMetric === 'subscribers'
              ? 'ring-2 ring-pink-500 bg-gradient-to-br from-pink-500/10 via-white to-rose-500/5 dark:from-pink-950/40 dark:via-zinc-900 dark:to-rose-950/30 border-pink-500/50 shadow-lg shadow-pink-500/10 scale-[1.02]'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-pink-400 dark:hover:border-pink-500'
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20 group-hover:scale-110 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-400">
              <TrendingUp className="w-3.5 h-3.5" />
              +32.6%
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Subscribers Gained
            </p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              +14,680
            </h3>
            <p className="text-xs font-semibold text-pink-600 dark:text-pink-400">
              ● 88.4% converted from Shorts & Live
            </p>
          </div>
        </div>

        {/* KPI 4: Revenue */}
        <div 
          onClick={() => setSelectedMetric('revenue')}
          className={`cursor-pointer group relative overflow-hidden rounded-3xl p-6 transition-all duration-300 border ${
            selectedMetric === 'revenue'
              ? 'ring-2 ring-amber-500 bg-gradient-to-br from-amber-500/10 via-white to-orange-500/5 dark:from-amber-950/40 dark:via-zinc-900 dark:to-orange-950/30 border-amber-500/50 shadow-lg shadow-amber-500/10 scale-[1.02]'
              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500'
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20 group-hover:scale-110 transition-transform">
              <DollarSign className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
              +41.2%
            </span>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Est. Partner Revenue
            </p>
            <h3 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              {formatCurrencyAmount(9843.71, userCountry)}
            </h3>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              ● RPM: {formatCurrencyAmount(3.94, userCountry)} / CPM: {formatCurrencyAmount(7.40, userCountry)}
            </p>
          </div>
        </div>

      </div>

      {/* Main Dynamic Chart & Live Velocity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2-Cols: Interactive Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-gradient-to-r from-indigo-500 to-pink-500 animate-pulse"></span>
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white tracking-tight">
                  {metricConfig.title}
                </h2>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Visualizing data points across {timeRange.toLowerCase()}
              </p>
            </div>

            {/* Metric Switcher Pills */}
            <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
              {[
                { id: 'views', label: 'Views', color: 'text-indigo-600' },
                { id: 'watchTime', label: 'Watch Hrs', color: 'text-emerald-600' },
                { id: 'revenue', label: 'Revenue', color: 'text-amber-600' },
                { id: 'subscribers', label: 'Subs', color: 'text-pink-600' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMetric(m.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all ${
                    selectedMetric === m.id
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Area Chart Container */}
          <div className="h-[360px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMetricGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={metricConfig.fillStart} stopOpacity={0.45}/>
                    <stop offset="50%" stopColor={metricConfig.fillEnd} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={metricConfig.fillStart} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                  tickFormatter={metricConfig.formatter}
                  width={60}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(24, 24, 27, 0.95)', 
                    backdropFilter: 'blur(12px)',
                    borderRadius: '16px', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    color: '#fff',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
                  }}
                  itemStyle={{ color: metricConfig.stroke, fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={selectedMetric} 
                  stroke={metricConfig.stroke} 
                  strokeWidth={3.5}
                  fillOpacity={1} 
                  fill="url(#colorMetricGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Machine learning forecasting predicts +34% higher views next week
            </span>
            <span className="font-bold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline">
              Download CSV Report
            </span>
          </div>
        </div>

        {/* Right 1-Col: Live 60-Minute Real-Time Stream */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                  Realtime Activity
                </h3>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                Live (60 min)
              </span>
            </div>
            <div className="text-3xl font-black text-zinc-900 dark:text-white">
              7,492 <span className="text-xs font-bold text-zinc-500">views</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Live updates every second across all broadcast streams
            </p>
          </div>

          {/* Mini Real-Time Bar Chart */}
          <div className="h-[200px] w-full my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={realtimeData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Tooltip
                  cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderRadius: '8px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="views" radius={[4, 4, 0, 0]}>
                  {realtimeData.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index > 18 ? '#ec4899' : '#6366f1'} 
                      opacity={0.7 + (index / 24) * 0.3}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">Peak hour velocity</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">+142 views/min</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500">Top concurrent stream</span>
              <span className="font-bold text-zinc-900 dark:text-white">AI Revolution (840)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Traffic Sources & Demographics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Donut Chart: Traffic Sources */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Traffic Sources
              </h3>
              <span className="p-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                <Globe2 className="w-4 h-4" />
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Where your viewers discover your content
            </p>
          </div>

          <div className="h-[220px] w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficSourcesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {trafficSourcesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#18181b', 
                    borderRadius: '12px', 
                    border: 'none', 
                    color: '#fff',
                    fontSize: '12px' 
                  }}
                  formatter={(val: number) => [`${val}%`, 'Share']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-zinc-900 dark:text-white">100%</span>
              <span className="text-xs uppercase font-bold text-zinc-400">Sources</span>
            </div>
          </div>

          <div className="space-y-2 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
            {trafficSourcesData.map((source, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: source.color }}></span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{source.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-zinc-400 text-xs">{source.count}</span>
                  <span className="font-bold text-zinc-900 dark:text-white">{source.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audience Geography Progress Bars */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Top Geographies
              </h3>
              <span className="p-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Audience concentration by regional territories
            </p>
          </div>

          <div className="space-y-4 flex-1">
            {countryData.map((c, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{c.country}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400">{c.views}</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{c.percentage}%</span>
                  </div>
                </div>
                <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${c.color} transition-all duration-500`}
                    style={{ width: `${c.percentage * 2.2}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-bold">
            <span>View All 84 Countries</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

        {/* Device & Engagement Highlights */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Engagement & Hardware
              </h3>
              <span className="p-1.5 rounded-xl bg-pink-50 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400">
                <Zap className="w-4 h-4" />
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Device consumption profiles & click performance
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/30 border border-indigo-100 dark:border-indigo-900/50">
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">Mobile Phones</div>
              <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">68.4%</div>
              <div className="text-xs text-zinc-500 mt-1">iOS & Android App</div>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/40 dark:to-rose-950/30 border border-pink-100 dark:border-pink-900/50">
              <div className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase">Desktop Web</div>
              <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">21.8%</div>
              <div className="text-xs text-zinc-500 mt-1">4K Monitors & TVs</div>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30 border border-amber-100 dark:border-amber-900/50">
              <div className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Impression CTR</div>
              <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">9.4%</div>
              <div className="text-xs text-emerald-600 font-semibold mt-1">▲ +2.1% higher</div>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30 border border-emerald-100 dark:border-emerald-900/50">
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Avg View Duration</div>
              <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1">14m 28s</div>
              <div className="text-xs text-emerald-600 font-semibold mt-1">▲ +1m 12s increase</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-amber-400" />
              <div>
                <div className="text-xs font-bold">Top 1% Creator Velocity</div>
                <div className="text-xs text-zinc-400">Awarded for news reporting</div>
              </div>
            </div>
            <span className="text-xs font-black text-indigo-400">Tier A+</span>
          </div>
        </div>

      </div>

      {/* Top Performing Videos Table with Colorful Badges & Progress */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-zinc-900 dark:text-white tracking-tight">
              Top Performing Dispatches & Videos
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Ranked by velocity, audience retention score, and ad revenue generated
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-sm font-bold text-zinc-700 dark:text-zinc-300 transition-colors flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              Filter by Category
            </button>
            <button className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50/80 dark:bg-zinc-950/50 text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Video & Category</th>
                <th className="px-6 py-4">Date Posted</th>
                <th className="px-6 py-4 text-right">Views</th>
                <th className="px-6 py-4 text-right">Growth</th>
                <th className="px-6 py-4 text-right">Watch Time</th>
                <th className="px-6 py-4 text-right">Retention</th>
                <th className="px-6 py-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800 text-zinc-700 dark:text-zinc-300">
              {topVideosData.map((vid) => (
                <tr key={vid.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${vid.gradient} flex items-center justify-center text-white font-black text-sm shadow-md shrink-0`}>
                        <PlayCircle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                            {vid.title}
                          </span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shrink-0">
                            {vid.badge}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300">{vid.channelName}</span>
                          <span>•</span>
                          <span>{vid.category}</span>
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap text-xs">
                    {vid.datePosted}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-zinc-900 dark:text-white">
                    {formatViewCount(vid.views)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                      <TrendingUp className="w-3 h-3" />
                      {vid.growth}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-zinc-600 dark:text-zinc-300">
                    {vid.watchTime}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex flex-col items-end">
                      <span className="font-bold text-zinc-900 dark:text-white text-xs">{vid.retention}</span>
                      <div className="w-16 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full mt-1 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full"
                          style={{ width: vid.retention }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-extrabold text-emerald-600 dark:text-emerald-400">
                    {vid.revenue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
