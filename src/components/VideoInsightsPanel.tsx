import React, { useState, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  X,
  Activity,
  Award,
  Zap,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { formatViewCount } from '../utils/formatUtils';

export type EngagementTimeRange = 'playback' | '24h' | '7d' | '30d';

interface VideoInsightsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  videoTitle?: string;
  duration?: number;
  currentTime?: number;
  likes?: number;
  dislikes?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  onToggleLike?: () => void;
  onToggleDislike?: () => void;
  watchTimeHours?: number;
  completionRate?: number;
  viewsCount?: number;
}

export const VideoInsightsPanel: React.FC<VideoInsightsPanelProps> = ({
  isOpen,
  onClose,
  videoTitle,
  duration = 300,
  currentTime = 0,
  likes = 1420,
  dislikes = 18,
  isLiked = false,
  isDisliked = false,
  onToggleLike,
  onToggleDislike,
  watchTimeHours = 0,
  completionRate = 0,
  viewsCount = 1,
}) => {
  const [timeRange, setTimeRange] = useState<EngagementTimeRange>('playback');

  // Compute live approval sentiment percentage
  const totalReactions = (likes || 0) + (dislikes || 0);
  const approvalRate = totalReactions > 0 
    ? Math.round(((likes || 0) / totalReactions) * 1000) / 10 
    : 100;

  // Generate dynamic time-series engagement data reflecting actual current likes and dislikes
  const chartData = useMemo(() => {
    const curLikes = likes ?? 1420;
    const curDislikes = dislikes ?? 18;

    if (timeRange === 'playback') {
      const totalSecs = Math.max(60, duration || 300);
      const steps = 7;
      const stepSecs = Math.floor(totalSecs / (steps - 1));

      return Array.from({ length: steps }).map((_, index) => {
        const sec = index * stepSecs;
        const mins = Math.floor(sec / 60);
        const remainder = sec % 60;
        const timeLabel = `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
        const progress = (index + 1) / steps;
        const curveFactor = Math.pow(progress, 0.85);
        const pointLikes = Math.max(0, Math.round(curLikes * curveFactor));
        const pointDislikes = Math.max(0, Math.round(curDislikes * Math.pow(progress, 0.95)));
        const isCurrentOrFinal = index === steps - 1;
        const activeLikes = isCurrentOrFinal ? curLikes : pointLikes;
        const activeDislikes = isCurrentOrFinal ? curDislikes : pointDislikes;
        const pointTotal = activeLikes + activeDislikes;
        const sentiment = pointTotal > 0 ? Math.round((activeLikes / pointTotal) * 100) : 100;

        return {
          time: timeLabel,
          likes: activeLikes,
          dislikes: activeDislikes,
          sentiment,
          isCurrent: isCurrentOrFinal,
        };
      });
    }

    if (timeRange === '7d') {
      const days = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];
      return days.map((day, idx) => {
        const progress = (idx + 1) / days.length;
        const activeLikes = idx === days.length - 1 ? curLikes : Math.round(curLikes * Math.pow(progress, 0.65));
        const activeDislikes = idx === days.length - 1 ? curDislikes : Math.round(curDislikes * Math.pow(progress, 0.7));
        const pointTotal = activeLikes + activeDislikes;
        const sentiment = pointTotal > 0 ? Math.round((activeLikes / pointTotal) * 100) : 100;

        return {
          time: day,
          likes: activeLikes,
          dislikes: activeDislikes,
          sentiment,
          isCurrent: idx === days.length - 1,
        };
      });
    }

    const weeks = ['W1', 'W2', 'W3', 'W4', 'Current'];
    return weeks.map((w, idx) => {
      const progress = (idx + 1) / weeks.length;
      const activeLikes = idx === weeks.length - 1 ? curLikes : Math.round(curLikes * Math.pow(progress, 0.5));
      const activeDislikes = idx === weeks.length - 1 ? curDislikes : Math.round(curDislikes * Math.pow(progress, 0.55));
      const pointTotal = activeLikes + activeDislikes;
      const sentiment = pointTotal > 0 ? Math.round((activeLikes / pointTotal) * 100) : 100;

      return {
        time: w,
        likes: activeLikes,
        dislikes: activeDislikes,
        sentiment,
        isCurrent: idx === weeks.length - 1,
      };
    });
  }, [timeRange, duration, likes, dislikes]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Video Insights"
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div 
        className="w-full max-w-xl sm:max-w-2xl bg-zinc-950/95 border border-zinc-800 rounded-2xl shadow-2xl p-4 sm:p-5 text-white max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80 mb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 text-blue-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                  Video Insights
                </h3>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 shrink-0">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate">
                {videoTitle || 'Broadcast Story'} · Performance Overview
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
            aria-label="Close Video Insights"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Engagement Metrics Summary */}
        <div className="grid grid-cols-3 gap-3 mb-5">
           <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
             <div className="text-zinc-400 text-[10px] uppercase font-bold mb-1">Watch Time</div>
             <div className="text-sm font-black text-white">{watchTimeHours.toFixed(1)} hrs</div>
           </div>
           <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
             <div className="text-zinc-400 text-[10px] uppercase font-bold mb-1">Like/View Ratio</div>
             <div className="text-sm font-black text-white">{viewsCount > 0 ? ((likes || 0) / viewsCount).toFixed(2) : '0.00'}</div>
           </div>
           <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
             <div className="text-zinc-400 text-[10px] uppercase font-bold mb-1">Completion</div>
             <div className="text-sm font-black text-white">{completionRate.toFixed(1)}%</div>
           </div>
        </div>

        {/* Engagement Chart */}
        <div className="h-64 sm:h-72 w-full mb-5 bg-zinc-900 rounded-xl p-3 border border-zinc-800">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#71717a" 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#3f3f46' }}
              />
              <YAxis 
                stroke="#71717a" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => formatViewCount(val, { withSuffix: true })}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const lVal = payload.find((p) => p.dataKey === 'likes')?.value as number || 0;
                    const dVal = payload.find((p) => p.dataKey === 'dislikes')?.value as number || 0;
                    const tot = lVal + dVal;
                    const sRatio = tot > 0 ? Math.round((lVal / tot) * 100) : 100;
                    return (
                      <div className="bg-zinc-950/95 border border-zinc-700 rounded-xl p-2.5 shadow-2xl text-xs backdrop-blur-md">
                        <p className="font-bold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-zinc-400" />
                          <span>Timeline: {label}</span>
                        </p>
                        <div className="flex items-center justify-between gap-4 py-0.5 text-blue-400 font-mono font-bold">
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3" /> Likes:
                          </span>
                          <span>{formatViewCount(lVal, { withSuffix: false })}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-0.5 text-red-400 font-mono font-bold">
                          <span className="flex items-center gap-1">
                            <ThumbsDown className="w-3 h-3" /> Dislikes:
                          </span>
                          <span>{formatViewCount(dVal, { withSuffix: false })}</span>
                        </div>
                        <div className="mt-1 pt-1 border-t border-zinc-800 flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                          <span>Positive Sentiment:</span>
                          <span className="font-bold">{sRatio}%</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend 
                verticalAlign="top"
                align="right"
                height={28}
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingBottom: '4px' }}
              />
              <Line
                type="monotone"
                dataKey="likes"
                name="Likes"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#60a5fa', stroke: '#1d4ed8', strokeWidth: 1.5 }}
                activeDot={{ r: 5.5, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 2 }}
                animationDuration={600}
              />
              <Line
                type="monotone"
                dataKey="dislikes"
                name="Dislikes"
                stroke="#ef4444"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#f87171', stroke: '#b91c1c', strokeWidth: 1.5 }}
                activeDot={{ r: 5.5, fill: '#ef4444', stroke: '#ffffff', strokeWidth: 2 }}
                animationDuration={600}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Insight & Sentiment Callout Footer */}
        <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5 truncate">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">
              {approvalRate >= 90 
                ? 'High audience resonance: Audience overwhelmingly likes this video.' 
                : 'Balanced audience reception: Engagement is actively growing over time.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-bold text-xs transition-colors cursor-pointer shrink-0 ml-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
