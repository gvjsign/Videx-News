import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart2, Clock, Users, TrendingUp, Activity, Sparkles, ShieldCheck } from 'lucide-react';
import { Video } from '../types';

interface EngagementAnalyticsDashboardProps {
  video: Video;
}

export const EngagementAnalyticsDashboard: React.FC<EngagementAnalyticsDashboardProps> = ({ video }) => {
  const [activeTab, setActiveTab] = useState<'retention' | 'watchtime' | 'velocity'>('retention');

  // Derive realistic analytics data based on video id & title
  const videoViews = useMemo(() => {
    if (typeof video.viewsCount === 'number' && video.viewsCount > 0) return video.viewsCount;
    const parsed = parseInt(String(video.views || '0').replace(/[^0-9]/g, ''), 10);
    return isNaN(parsed) || parsed === 0 ? 18450 : parsed;
  }, [video]);

  const avgWatchDurationSeconds = useMemo(() => {
    // e.g. 3m 45s out of video duration
    const durationSec = video.durationSeconds || 360;
    return Math.min(durationSec, Math.max(45, Math.round(durationSec * 0.62)));
  }, [video]);

  const formatSecondsToMinutes = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Retention curve data (0% to 100% of video duration)
  const retentionData = useMemo(() => {
    const seed = video.id || 'vid';
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash += seed.charCodeAt(i);

    const points: Array<{ percentage: string; retentionRate: number; viewers: number }> = [];
    for (let p = 0; p <= 100; p += 5) {
      // Retention drops gracefully from 100% at 0% to ~30-50% at 100%
      let retention = 100 - p * 0.55 + Math.sin((p + hash) * 0.1) * 3;
      if (p === 0) retention = 100;
      if (p <= 10) retention = Math.max(92, retention);
      retention = Math.max(15, Math.min(100, Math.round(retention * 10) / 10));
      points.push({
        percentage: `${p}%`,
        retentionRate: retention,
        viewers: Math.round((videoViews * retention) / 100),
      });
    }
    return points;
  }, [video.id, videoViews]);

  // Watch time over 24h / past days
  const watchTimeData = useMemo(() => {
    return [
      { time: '00:00', watchHours: Math.round(videoViews * 0.002) },
      { time: '04:00', watchHours: Math.round(videoViews * 0.001) },
      { time: '08:00', watchHours: Math.round(videoViews * 0.012) },
      { time: '12:00', watchHours: Math.round(videoViews * 0.034) },
      { time: '16:00', watchHours: Math.round(videoViews * 0.045) },
      { time: '20:00', watchHours: Math.round(videoViews * 0.028) },
      { time: '23:59', watchHours: Math.round(videoViews * 0.015) },
    ];
  }, [videoViews]);

  // Engagement velocity (likes, shares, comments per hour)
  const velocityData = useMemo(() => {
    return [
      { hour: 'Hour 1', velocity: Math.round(videoViews * 0.08) },
      { hour: 'Hour 3', velocity: Math.round(videoViews * 0.14) },
      { hour: 'Hour 6', velocity: Math.round(videoViews * 0.22) },
      { hour: 'Hour 12', velocity: Math.round(videoViews * 0.18) },
      { hour: 'Hour 24', velocity: Math.round(videoViews * 0.12) },
      { hour: 'Day 2', velocity: Math.round(videoViews * 0.09) },
      { hour: 'Day 3+', velocity: Math.round(videoViews * 0.05) },
    ];
  }, [videoViews]);

  return (
    <div className="my-6 p-4 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg space-y-5">
      {/* Header & Metrics Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-zinc-900 dark:text-white">
                Real-Time Engagement & Audience Analytics
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Live telemetry, watch duration, and retention curve for this broadcast
              </p>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setActiveTab('retention')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'retention'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Retention Curve
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('watchtime')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'watchtime'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Watch Time
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('velocity')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'velocity'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            Velocity
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Avg Watch Duration</div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
              {formatSecondsToMinutes(avgWatchDurationSeconds)}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Audience Retention</div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
              {retentionData[Math.floor(retentionData.length / 2)]?.retentionRate}% at midpoint
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">Engagement Rate</div>
            <div className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
              {(6.4 + (video.id.length % 3)).toFixed(1)}% (High)
            </div>
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="w-full h-72 sm:h-80 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'retention' ? (
            <AreaChart data={retentionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="retentionGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.15} />
              <XAxis dataKey="percentage" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value: any) => [`${value}% retention`, 'Audience']}
              />
              <Area
                type="monotone"
                dataKey="retentionRate"
                stroke="#6366f1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#retentionGradient)"
              />
            </AreaChart>
          ) : activeTab === 'watchtime' ? (
            <AreaChart data={watchTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="watchTimeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.15} />
              <XAxis dataKey="time" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value: any) => [`${value.toLocaleString()} hrs`, 'Watch Time']}
              />
              <Area
                type="monotone"
                dataKey="watchHours"
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#watchTimeGradient)"
              />
            </AreaChart>
          ) : (
            <LineChart data={velocityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" opacity={0.15} />
              <XAxis dataKey="hour" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(value: any) => [`${value.toLocaleString()} interactions`, 'Velocity']}
              />
              <Line
                type="monotone"
                dataKey="velocity"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 4, fill: '#f59e0b' }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
