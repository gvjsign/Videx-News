import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Calendar, 
  BarChart2, 
  Info,
  RefreshCw,
  LayoutDashboard,
  Filter
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { collection, getDocs, query, where, orderBy, limit, Timestamp } from 'firebase/firestore';

interface SearchLog {
  id: string;
  query: string;
  queryId: string;
  timestamp: string;
  district: string;
}

interface AdminSearchInsightsProps {
  onBack?: () => void;
}

export const AdminSearchInsights: React.FC<AdminSearchInsightsProps> = () => {
  const [logs, setLogs] = useState<SearchLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<90 | 30 | 7 | 1>(30);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    if (!db) {
      setLogs([]);
      setLoading(false);
      return;
    }
    try {
      const logsRef = collection(db, 'search_logs');
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeframe);
      
      const q = query(
        logsRef,
        where('timestamp', '>=', startDate.toISOString()),
        orderBy('timestamp', 'desc')
      );

      const snapshot = await getDocs(q);
      const fetchedLogs = snapshot.docs.map(doc => doc.data() as SearchLog);
      setLogs(fetchedLogs);
    } catch (err) {
      console.error('Error fetching search insights:', err);
      setError('Failed to fetch search insights from Firestore. Ensure indexing is complete.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [timeframe]);

  // Data processing: Top 10 Queries
  const topQueriesData = useMemo(() => {
    const counts: Record<string, number> = {};
    logs.forEach(log => {
      counts[log.query] = (counts[log.query] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([query, count]) => ({ name: query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [logs]);

  // Data processing: Daily Volume Trends
  const trendData = useMemo(() => {
    const dailyVolume: Record<string, Record<string, number>> = {};
    const top10Names = topQueriesData.map(d => d.name);

    // Initialize dailyVolume with all dates in the timeframe
    const dates: string[] = [];
    const now = new Date();
    for (let i = timeframe - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dates.push(dateStr);
      dailyVolume[dateStr] = {};
      top10Names.forEach(name => {
        dailyVolume[dateStr][name] = 0;
      });
      dailyVolume[dateStr]['Total'] = 0;
    }

    logs.forEach(log => {
      const dateStr = log.timestamp.split('T')[0];
      if (dailyVolume[dateStr]) {
        dailyVolume[dateStr]['Total'] = (dailyVolume[dateStr]['Total'] || 0) + 1;
        if (top10Names.includes(log.query)) {
          dailyVolume[dateStr][log.query] = (dailyVolume[dateStr][log.query] || 0) + 1;
        }
      }
    });

    return dates.map(date => ({
      date: date.substring(5), // Show only MM-DD
      ...dailyVolume[date]
    }));
  }, [logs, topQueriesData, timeframe]);

  const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#71717a', '#6366f1', '#14b8a6'];

  if (loading && logs.length === 0) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px]">
        <RefreshCw className="w-8 h-8 text-red-500 animate-spin mb-4" />
        <p className="text-zinc-500 font-bold">Analyzing audience intelligence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-2.5">
            <Activity className="w-7 h-7 text-red-600" />
            Admin Search Insights
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Deep dive into what your citizens are searching for over the last {timeframe} days.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl border border-zinc-200 dark:border-zinc-700">
            {[
              { label: '90D', value: 90 },
              { label: '30D', value: 30 },
              { label: '7D', value: 7 },
              { label: '24H', value: 1 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTimeframe(opt.value as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  timeframe === opt.value
                    ? 'bg-transparent text-red-600 font-bold'
                    : 'bg-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            onClick={fetchLogs}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
          <div className="text-xs text-amber-800 dark:text-amber-300 font-medium">
            {error}
            <p className="mt-1 opacity-80">Data will populate automatically as users perform searches on the platform.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top 10 Search Queries Bar Chart */}
        <div className="lg:col-span-1 p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
          <h3 className="text-sm font-black uppercase tracking-wider text-zinc-400 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-500" />
            Top 10 Query Volume
          </h3>
          
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topQueriesData} layout="vertical" margin={{ left: -10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.1} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100} 
                  fontSize={10} 
                  tick={{ fill: '#888888', fontWeight: 'bold' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                  {topQueriesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            <div className="text-[10px] font-black uppercase text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-800">
              Live Query Breakdown
            </div>
            {topQueriesData.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-400 font-medium">
                No searches logged in this timeframe.
              </div>
            ) : (
              topQueriesData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 truncate">{item.name}</span>
                  </div>
                  <span className="text-[11px] font-mono font-black text-zinc-400 group-hover:text-red-500 transition-colors">
                    {item.count.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Volume Trend Line Chart */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Search Volume Trend
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
              <Activity className="w-3 h-3" />
              Real-time Firestore Stream
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis 
                  dataKey="date" 
                  fontSize={10} 
                  tick={{ fill: '#888888' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  fontSize={10} 
                  tick={{ fill: '#888888' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderRadius: '16px', border: 'none', color: '#fff', fontSize: '11px', padding: '12px' }}
                  itemStyle={{ padding: '2px 0' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '20px' }} />
                <Line 
                  type="monotone" 
                  dataKey="Total" 
                  stroke="#ef4444" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  name="Aggregate Volume"
                />
                {topQueriesData.slice(0, 5).map((q, idx) => (
                  <Line 
                    key={q.name}
                    type="monotone" 
                    dataKey={q.name} 
                    stroke={COLORS[idx % COLORS.length]} 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    name={q.name}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/40 flex items-center justify-center shrink-0">
              <LayoutDashboard className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-tight">Executive Summary</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Found {logs.length.toLocaleString()} search events across {topQueriesData.length} unique topics.
                {topQueriesData[0] && ` "${topQueriesData[0].name}" is currently leading with ${topQueriesData[0].count} requests.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
