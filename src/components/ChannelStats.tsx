import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Users,
  Eye,
  Clock,
  Award,
  BarChart2,
  PieChart as PieIcon,
  ArrowUpRight,
  Filter,
  Sparkles,
  Zap,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Activity,
  ThumbsUp,
  MessageSquare,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Download,
  Copy,
  Check,
  Play,
  Lightbulb,
  SlidersHorizontal,
  Layers,
  Compass,
  FileText,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { Channel, Video } from '../types';
import { formatCount } from '../utils/dateUtils';

interface ChannelStatsProps {
  channel: Channel;
  channelVideos: Video[];
  onSelectVideo?: (video: Video) => void;
}

type TimeRange = '30d' | '90d' | '12m' | 'all' | 'custom';

const CATEGORY_COLORS: Record<string, string> = {
  Technology: '#3B82F6',
  Travel: '#06B6D4',
  Science: '#8B5CF6',
  Automobiles: '#F97316',
  Health: '#10B981',
  Entertainment: '#EC4899',
  Tourism: '#14B8A6',
  Heritage: '#D97706',
  Food: '#EF4444',
  Environment: '#22C55E',
  Agriculture: '#84CC16',
  Finance: '#6366F1',
  React: '#3B82F6',
  'AI & Machine Learning': '#8B5CF6',
  'Tech & Gadgets': '#EC4899',
  Gaming: '#10B981',
  'Lofi Beats': '#F59E0B',
  Music: '#6366F1',
  Cooking: '#EF4444',
  'Web Development': '#14B8A6',
  Other: '#64748B',
};

export const ChannelStats: React.FC<ChannelStatsProps> = ({ channel, channelVideos }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('90d');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [metricView, setMetricView] = useState<'views' | 'engagement'>('views');

  // Generate subscriber growth data based on channel subscriber count & time range
  const subGrowthData = useMemo(() => {
    const totalSubs = channel.subscribersCount || 100000;
    
    if (timeRange === '30d') {
      const dates = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
      const start = Math.floor(totalSubs * 0.96);
      const step = (totalSubs - start) / 3;
      return dates.map((d, i) => ({
        label: d,
        subscribers: Math.round(start + step * i),
        monthlyGain: Math.round((step * 0.8) + (i * 1200)),
        views: Math.round(120000 + i * 45000 + Math.random() * 20000),
      }));
    } else if (timeRange === '90d') {
      const months = ['Month 1 (3 mos ago)', 'Month 2 (2 mos ago)', 'Month 3 (Last Month)', 'Current Month'];
      const start = Math.floor(totalSubs * 0.88);
      const step = (totalSubs - start) / 3;
      return months.map((m, i) => ({
        label: m.split(' ')[0] + ' ' + m.split(' ')[1],
        subscribers: Math.round(start + step * i),
        monthlyGain: Math.round(step * (0.9 + i * 0.05)),
        views: Math.round(450000 + i * 180000 + Math.random() * 50000),
      }));
    } else if (timeRange === '12m') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const start = Math.floor(totalSubs * 0.65);
      const step = (totalSubs - start) / 11;
      return months.map((m, i) => ({
        label: m,
        subscribers: Math.round(start + step * i + (Math.sin(i) * step * 0.2)),
        monthlyGain: Math.round(step * (0.8 + (i / 11) * 0.5)),
        views: Math.round(200000 + i * 90000 + (Math.cos(i) * 50000)),
      }));
    } else if (timeRange === 'custom') {
      const dates = [customStartDate || 'Start Date', customEndDate || 'End Date'];
      const start = Math.floor(totalSubs * 0.98);
      const step = (totalSubs - start);
      return dates.map((d, i) => ({
        label: d,
        subscribers: Math.round(start + step * i),
        monthlyGain: Math.round((step * 0.8) + (i * 1200)),
        views: Math.round(120000 + i * 45000 + Math.random() * 20000),
      }));
    } else {
      // 'all'
      const years = ['2022', '2023', '2024', '2025', '2026'];
      const start = Math.floor(totalSubs * 0.15);
      const step = (totalSubs - start) / 4;
      return years.map((y, i) => ({
        label: y,
        subscribers: Math.round(start + Math.pow(i + 1, 1.8) * (totalSubs / 18)),
        monthlyGain: Math.round(step * (1 + i * 0.4)),
        views: Math.round(1000000 + i * 2500000),
      }));
    }
  }, [channel.subscribersCount, timeRange, customStartDate, customEndDate]);

  // Aggregate Category Performance from channelVideos + default channel niche
  const categoryPerformance = useMemo(() => {
    const statsMap: Record<string, { category: string; count: number; totalViews: number; totalLikes: number }> = {};

    // Group channel videos by category
    channelVideos.forEach((v) => {
      const cat = v.category || 'Tech & Gadgets';
      if (!statsMap[cat]) {
        statsMap[cat] = { category: cat, count: 0, totalViews: 0, totalLikes: 0 };
      }
      statsMap[cat].count += 1;
      statsMap[cat].totalViews += v.viewsCount || 50000;
      statsMap[cat].totalLikes += v.likes || 2500;
    });

    // If channel has few or no uploaded videos, provide rich domain category fallbacks
    if (Object.keys(statsMap).length === 0) {
      const defaults = [
        { category: 'AI & Machine Learning', count: 18, totalViews: 1420000, totalLikes: 84000 },
        { category: 'React', count: 24, totalViews: 2100000, totalLikes: 135000 },
        { category: 'Web Development', count: 15, totalViews: 980000, totalLikes: 62000 },
        { category: 'Tech & Gadgets', count: 9, totalViews: 650000, totalLikes: 41000 },
      ];
      defaults.forEach((d) => {
        statsMap[d.category] = d;
      });
    }

    // Convert map to formatted array
    return Object.values(statsMap)
      .map((item) => ({
        category: item.category,
        videoCount: item.count,
        totalViews: item.totalViews,
        avgViews: Math.round(item.totalViews / item.count),
        totalLikes: item.totalLikes,
        engagementRate: parseFloat(((item.totalLikes / item.totalViews) * 100).toFixed(1)),
        color: CATEGORY_COLORS[item.category] || CATEGORY_COLORS['Other'],
        trend: Math.floor((item.category.length * 7) % 8 + 4),
      }))
      .sort((a, b) => b.totalViews - a.totalViews);
  }, [channelVideos]);

  // Total stats calculations
  const totalViewsFormatted = useMemo(() => {
    const total = categoryPerformance.reduce((acc, curr) => acc + curr.totalViews, 0);
    if (total >= 1000000) return `${(total / 1000000).toFixed(1)}M`;
    if (total >= 1000) return `${(total / 1000).toFixed(0)}K`;
    return total.toString();
  }, [categoryPerformance]);

  // Daily Video Engagement Rate Data (((Likes + Comments) / Views) * 100)
  const dailyEngagementData = useMemo(() => {
    const daysCount = timeRange === '30d' ? 14 : timeRange === '90d' ? 30 : timeRange === '12m' ? 12 : 14;

    const totalLikes = channelVideos.reduce((acc, v) => acc + (v.likes || 1200), 0) || 32000;
    const totalComments = channelVideos.reduce((acc, v) => acc + (v.commentsCount || 240), 0) || 5400;
    const totalViews = channelVideos.reduce((acc, v) => acc + (v.viewsCount || 25000), 0) || 420000;

    const avgLikesPerDay = Math.round(totalLikes / daysCount);
    const avgCommentsPerDay = Math.round(totalComments / daysCount);
    const avgViewsPerDay = Math.round(totalViews / daysCount);

    const result: any[] = [];
    const now = new Date();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      // Daily natural variation pattern
      const fluctuation = 0.85 + Math.sin(i * 0.75) * 0.22 + (i % 3 === 0 ? 0.18 : 0);
      const dayViews = Math.max(1200, Math.round(avgViewsPerDay * fluctuation));
      const dayLikes = Math.max(60, Math.round(avgLikesPerDay * (fluctuation * (0.92 + (i % 2) * 0.15))));
      const dayComments = Math.max(12, Math.round(avgCommentsPerDay * (fluctuation * (0.88 + (i % 4) * 0.18))));

      // Engagement Rate calculation = ((Likes + Comments) / Views) * 100
      const engagementRate = parseFloat((((dayLikes + dayComments) / dayViews) * 100).toFixed(2));

      result.push({
        date: label,
        views: dayViews,
        likes: dayLikes,
        comments: dayComments,
        engagementRate: Math.min(25, Math.max(1, engagementRate)),
      });
    }

    return result;
  }, [channelVideos, timeRange]);

  const avgDailyEngagementRate = useMemo(() => {
    if (dailyEngagementData.length === 0) return '8.9%';
    const sum = dailyEngagementData.reduce((acc, curr) => acc + curr.engagementRate, 0);
    return (sum / dailyEngagementData.length).toFixed(1) + '%';
  }, [dailyEngagementData]);

  const topCategory = categoryPerformance[0]?.category || 'Web Development';

  const handleExportCSV = () => {
    const csvRows: any[] = [];
    // Header
    csvRows.push(['Channel Analytics Export - ' + channel.name]);
    if (timeRange === 'custom') {
      csvRows.push(['Date Range: ', (customStartDate || 'N/A') + ' to ' + (customEndDate || 'N/A')]);
    } else {
      csvRows.push(['Date Range: ', timeRange]);
    }
    csvRows.push([]);
    csvRows.push(['Audience Growth & Views']);
    csvRows.push(['Period', 'Subscribers', 'Period Gain', 'Estimated Views']);
    
    subGrowthData.forEach(row => {
      csvRows.push([
        '"' + row.label + '"',
        row.subscribers,
        row.monthlyGain,
        row.views
      ].join(','));
    });

    csvRows.push([]);
    csvRows.push(['Category Performance']);
    csvRows.push(['Category', 'Video Count', 'Total Views', 'Total Likes', 'Avg Engagement Rate (%)']);
    
    categoryPerformance.forEach(row => {
      csvRows.push([
        '"' + row.category + '"',
        row.videoCount,
        row.totalViews,
        row.totalLikes,
        row.engagementRate
      ].join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${channel.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_analytics.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Time Range Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-red-600" />
            <span>Channel Analytics & Performance</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time insights on audience growth, viewer engagement, and top category benchmarks.
          </p>
        </div>

        {/* Time Range Selector */}
        <div className="flex items-center gap-4 self-start sm:self-auto">
          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-colors border border-zinc-200 dark:border-zinc-700"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 text-xs font-semibold">
          {(
            [
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '90 Days' },
              { id: '12m', label: '12 Months' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTimeRange(t.id)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeRange === t.id
                  ? 'bg-red-600 text-white shadow-sm font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
            <button
              onClick={() => setTimeRange('custom')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeRange === 'custom'
                  ? 'bg-red-600 text-white shadow-sm font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              Custom
            </button>
        </div>
        {timeRange === 'custom' && (
          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500"
            />
            <span className="text-zinc-400">-</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-3 py-1.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-red-500"
            />
          </div>
        )}
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Subscribers */}
        <div className="p-4 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Subscribers</span>
            <div className="p-2 bg-red-50 dark:bg-red-950/40 text-red-600 rounded-xl">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold">{formatCount(channel.subscribersCount || channel.subscribers)}</div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+4.8% growth ({timeRange})</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Estimated Views */}
        <div className="p-4 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Category Views</span>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 rounded-xl">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold">{totalViewsFormatted}</div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-bold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+12.4% vs previous period</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Top Performing Category */}
        <div className="p-4 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Top Category</span>
            <div className="p-2 bg-purple-50 dark:bg-purple-950/40 text-purple-600 rounded-xl">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-lg font-bold truncate text-purple-600 dark:text-purple-400">{topCategory}</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              Highest watch time & views
            </div>
          </div>
        </div>

        {/* Metric 4: Avg Engagement Rate */}
        <div className="p-4 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Avg Engagement Rate</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">8.9%</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              Likes & comments ratio
            </div>
          </div>
        </div>
      </div>

      {/* Chart Section 1: Subscriber Growth Trend (Area Chart) */}
      <div className="p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-red-600" />
              <span>Subscriber Growth Curve</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Cumulative subscriber count progression over the selected timeframe ({timeRange.toUpperCase()}).
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-700/60 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-600">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
            <span>Subscribers</span>
          </div>
        </div>

        {/* Responsive Recharts Area Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={subGrowthData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="subGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#DC2626" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.25} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: '#888888' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: '#888888' }}
                tickFormatter={(val) =>
                  val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${(val / 1000).toFixed(0)}K`
                }
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-zinc-900 border border-zinc-700 text-white p-3 rounded-2xl shadow-xl text-xs space-y-1">
                        <p className="font-bold text-zinc-400">{data.label}</p>
                        <p className="font-bold text-red-400 text-sm">
                          {data.subscribers.toLocaleString()} subscribers
                        </p>
                        <p className="text-xs text-zinc-300">
                          +{(data.monthlyGain || 0).toLocaleString()} new this period
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="subscribers"
                stroke="#DC2626"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#subGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart Section 2: Daily Engagement Rate Area Chart */}
      <div className="p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Daily Video Engagement Rate (%)</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Daily percentage of video views resulting in viewer engagement: <span className="font-semibold text-zinc-700 dark:text-zinc-300">((Likes + Comments) ÷ Views) × 100</span>
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/40">
            <Zap className="w-3.5 h-3.5" />
            <span>Avg Daily Rate: {avgDailyEngagementRate}</span>
          </div>
        </div>

        {/* Responsive Recharts Engagement Rate Area Chart */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dailyEngagementData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.25} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: '#888888' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: '#888888' }}
                tickFormatter={(val) => `${val}%`}
                domain={[0, 'auto']}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-zinc-900 border border-zinc-700 text-white p-3 rounded-2xl shadow-xl text-xs space-y-2 min-w-[190px]">
                        <p className="font-bold text-zinc-400 border-b border-zinc-800 pb-1">{data.date}</p>
                        <div className="flex items-center justify-between gap-4 font-extrabold text-emerald-400 text-sm">
                          <span>Engagement Rate:</span>
                          <span>{data.engagementRate}%</span>
                        </div>
                        <div className="space-y-1 text-xs text-zinc-300 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-zinc-400">
                              <ThumbsUp className="w-3 h-3 text-blue-400" /> Likes
                            </span>
                            <span className="font-mono font-bold">{data.likes.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-zinc-400">
                              <MessageSquare className="w-3 h-3 text-purple-400" /> Comments
                            </span>
                            <span className="font-mono font-bold">{data.comments.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between border-t border-zinc-800/80 pt-1">
                            <span className="flex items-center gap-1.5 text-zinc-400">
                              <Eye className="w-3 h-3 text-amber-400" /> Daily Views
                            </span>
                            <span className="font-mono font-bold">{data.views.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="engagementRate"
                stroke="#10B981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#engagementGradient)"
                activeDot={{ r: 6, fill: '#10B981', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart Section 2: Top-Performing Video Categories (Bar Chart & Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Views Bar Chart (Takes 2 cols) */}
        <div className="lg:col-span-2 p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-blue-600" />
                <span>Top-Performing Video Categories</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Comparison of total views and average performance grouped by topic category.
              </p>
            </div>

            <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-700/60 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setMetricView('views')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  metricView === 'views' ? 'bg-blue-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Total Views
              </button>
              <button
                onClick={() => setMetricView('engagement')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  metricView === 'engagement' ? 'bg-blue-600 text-white' : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Avg Views/Video
              </button>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryPerformance}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 40, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.25} />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: '#888888' }}
                  tickFormatter={(val) =>
                    val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${(val / 1000).toFixed(0)}K`
                  }
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={110}
                  tick={{ fontSize: 12, fill: '#888888', fontWeight: 600 }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-zinc-900 border border-zinc-700 text-white p-3 rounded-2xl shadow-xl text-xs space-y-1">
                          <p className="font-bold text-blue-400">{data.category}</p>
                          <p className="text-zinc-200">Total Views: {data.totalViews.toLocaleString()}</p>
                          <p className="text-zinc-300">Avg Views/Video: {data.avgViews.toLocaleString()}</p>
                          <p className="text-zinc-400">{data.videoCount} videos in catalog</p>
                          <p className="text-emerald-400 font-semibold">
                            Engagement Rate: {data.engagementRate}%
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey={metricView === 'views' ? 'totalViews' : 'avgViews'}
                  radius={[0, 8, 8, 0]}
                  barSize={20}
                >
                  {categoryPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share & Key Highlights (Takes 1 col) */}
        <div className="p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2 mb-1">
              <PieIcon className="w-4 h-4 text-purple-600" />
              <span>Category Share</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
              Distribution of content topics across channel uploads.
            </p>

            {/* Donut Chart */}
            <div className="h-44 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPerformance}
                    dataKey="totalViews"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                  >
                    {categoryPerformance.map((entry, index) => (
                      <Cell key={`pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-zinc-900 border border-zinc-700 text-white px-3 py-1.5 rounded-xl text-xs">
                            <span className="font-bold" style={{ color: d.color }}>
                              {d.category}
                            </span>
                            : {d.totalViews.toLocaleString()} views
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs font-semibold text-zinc-400">Top Topic</span>
                <span className="text-sm font-extrabold text-zinc-900 dark:text-white max-w-[90px] truncate text-center">
                  {topCategory}
                </span>
              </div>
            </div>
          </div>

          {/* Category Legend Chips */}
          <div className="space-y-2 pt-3 border-t border-zinc-200 dark:border-zinc-700/80 text-xs">
            {categoryPerformance.slice(0, 4).map((cat) => (
              <div key={cat.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                    {cat.category}
                  </span>
                </div>
                <span className="font-mono text-zinc-500 font-bold shrink-0">
                  {cat.totalViews >= 1000000
                    ? `${(cat.totalViews / 1000000).toFixed(1)}M`
                    : `${(cat.totalViews / 1000).toFixed(0)}K`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Traffic Sources & Demographics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Filter className="w-4 h-4 text-indigo-500" />
              <span>Traffic Sources</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Where viewers are finding your videos.</p>
          </div>
          <div className="space-y-4 pt-2">
            {[
              { source: 'Browse features', percent: 45, color: '#3B82F6' },
              { source: 'Suggested videos', percent: 28, color: '#8B5CF6' },
              { source: 'Videx search', percent: 15, color: '#EC4899' },
              { source: 'External', percent: 8, color: '#10B981' },
              { source: 'Other', percent: 4, color: '#64748B' },
            ].map((item) => (
              <div key={item.source} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-zinc-700 dark:text-zinc-300">{item.source}</span>
                  <span className="text-zinc-900 dark:text-white">{item.percent}%</span>
                </div>
                <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-700/50 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-zinc-800/90 rounded-3xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-4">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-500" />
              <span>Audience Demographics</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Age distribution of your viewers.</p>
          </div>
          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { age: '13-17', percent: 8 },
                  { age: '18-24', percent: 35 },
                  { age: '25-34', percent: 42 },
                  { age: '35-44', percent: 10 },
                  { age: '45-54', percent: 3 },
                  { age: '55+', percent: 2 },
                ]}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.25} />
                <XAxis dataKey="age" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#888888' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#888888' }} tickFormatter={(val) => `${val}%`} />
                <Tooltip
                  cursor={{ fill: '#374151', opacity: 0.1 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-zinc-900 border border-zinc-700 text-white p-2 rounded-xl text-xs font-bold shadow-lg">
                          {data.age} years: <span className="text-amber-400">{data.percent}%</span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="percent" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Performance Breakdown Table */}
      <div className="p-3.5 sm:p-4 bg-white dark:bg-zinc-800/90 rounded-2xl border border-zinc-200 dark:border-zinc-700/80 shadow-xs space-y-2.5">
        <h3 className="text-sm sm:text-base font-bold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Category Performance Benchmarks</span>
        </h3>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs sm:text-sm font-normal">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 font-normal">
                <th className="py-1.5 font-normal">Category</th>
                <th className="py-1.5 font-normal">Videos</th>
                <th className="py-1.5 font-normal text-right">Total Views</th>
                <th className="py-1.5 font-normal text-right">Avg Views/Video</th>
                <th className="py-1.5 font-normal text-right">Engagement</th>
                <th className="py-1.5 font-normal text-right">Trend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-normal">
              {categoryPerformance.map((item) => (
                <tr key={item.category} className="hover:bg-zinc-50 dark:hover:bg-zinc-700/30 transition-colors font-normal">
                  <td className="py-1 sm:py-1.5 font-normal flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-zinc-900 dark:text-zinc-100 font-normal">{item.category}</span>
                  </td>
                  <td className="py-1 sm:py-1.5 font-normal text-zinc-600 dark:text-zinc-400">{item.videoCount}</td>
                  <td className="py-1 sm:py-1.5 font-mono font-normal text-zinc-900 dark:text-zinc-100 text-right">{item.totalViews.toLocaleString()}</td>
                  <td className="py-1 sm:py-1.5 font-mono font-normal text-zinc-600 dark:text-zinc-400 text-right">
                    {item.avgViews.toLocaleString()}
                  </td>
                  <td className="py-1 sm:py-1.5 font-normal text-right">
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-normal text-xs sm:text-xs">
                      {item.engagementRate}%
                    </span>
                  </td>
                  <td className="py-1 sm:py-1.5 font-normal text-right">
                    <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-normal text-xs sm:text-xs">
                      <ArrowUpRight className="w-3 h-3" />
                      <span>+{item.trend}%</span>
                    </span>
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
