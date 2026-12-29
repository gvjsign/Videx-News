import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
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
  Zap,
  Activity,
  Send,
  Trash2,
  Download,
  Copy,
  Check,
  Eye,
  Search,
  Share2,
  BellRing,
  Flame,
  Radio,
  Server,
  Play,
  Layers,
  Sparkles,
  Edit3,
  Save,
  X,
} from 'lucide-react';
import {
  logFirebaseAnalyticsEvent,
  getRecentAnalyticsEvents,
  clearRecentAnalyticsEvents,
  getFirebaseTelemetryInfo,
  updateFirebaseMeasurementId,
  FirebaseAnalyticsLogEntry,
  auth,
} from '../lib/firebase';

const EVENT_COLORS: Record<string, string> = {
  page_view: '#3b82f6',
  video_start: '#ec4899',
  short_view: '#8b5cf6',
  search: '#10b981',
  subscribe_channel: '#f59e0b',
  unsubscribe_channel: '#ef4444',
  share: '#06b6d4',
  firebase_analytics_test_ping: '#f97316',
  custom_event: '#6366f1',
};

export const FirebaseAnalyticsTab: React.FC = () => {
  const [events, setEvents] = useState<FirebaseAnalyticsLogEntry[]>([]);
  const [telemetryInfo, setTelemetryInfo] = useState(getFirebaseTelemetryInfo());
  const [copied, setCopied] = useState(false);
  const [customEventName, setCustomEventName] = useState('user_interaction');
  const [customEventParamKey, setCustomEventParamKey] = useState('category');
  const [customEventParamVal, setCustomEventParamVal] = useState('breaking_news');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isSending, setIsSending] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isEditingId, setIsEditingId] = useState(false);
  const [tempId, setTempId] = useState(telemetryInfo.measurementId || '');

  const currentUser = auth?.currentUser ?? null;

  // Load and subscribe to live Firebase analytics events
  useEffect(() => {
    setEvents(getRecentAnalyticsEvents());
    const info = getFirebaseTelemetryInfo();
    setTelemetryInfo(info);
    setTempId(info.measurementId || '');

    const handleNewEvent = (e: Event) => {
      const customEvent = e as CustomEvent<FirebaseAnalyticsLogEntry>;
      if (customEvent.detail) {
        setEvents((prev) => [customEvent.detail, ...prev.slice(0, 99)]);
      }
    };

    const handleUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<FirebaseAnalyticsLogEntry[]>;
      if (customEvent.detail) {
        setEvents([...customEvent.detail]);
      }
    };

    const handleConfigUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<any>;
      if (customEvent.detail) {
        setTelemetryInfo(customEvent.detail);
        setTempId(customEvent.detail.measurementId || '');
      }
    };

    window.addEventListener('videx_firebase_analytics_event', handleNewEvent);
    window.addEventListener('videx_firebase_analytics_updated', handleUpdate);
    window.addEventListener('videx_firebase_config_updated', handleConfigUpdate);

    return () => {
      window.removeEventListener('videx_firebase_analytics_event', handleNewEvent);
      window.removeEventListener('videx_firebase_analytics_updated', handleUpdate);
      window.removeEventListener('videx_firebase_config_updated', handleConfigUpdate);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyMeasurementId = () => {
    if (telemetryInfo.measurementId) {
      navigator.clipboard.writeText(telemetryInfo.measurementId);
      setCopied(true);
      showToast('Measurement ID copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveMeasurementId = async () => {
    const trimmed = tempId.trim();
    if (!trimmed) {
      showToast('⚠️ Please enter a valid Measurement ID (e.g., G-XXXXXXXXXX)');
      return;
    }
    const success = await updateFirebaseMeasurementId(trimmed);
    if (success) {
      setIsEditingId(false);
      showToast(`✅ Firebase Measurement ID updated to: ${trimmed}`);
      // Send confirmation ping
      await logFirebaseAnalyticsEvent('firebase_measurement_id_configured', {
        new_measurement_id: trimmed,
        configured_by: currentUser ? currentUser.email || currentUser.uid : 'admin',
      });
    } else {
      showToast('Failed to update measurement ID');
    }
  };

  const handleClearLogs = () => {
    clearRecentAnalyticsEvents();
    setEvents([]);
    showToast('Telemetry event log buffer cleared');
  };

  const handleDispatchTestEvent = async (eventName: string, params: Record<string, any>) => {
    setIsSending(true);
    await logFirebaseAnalyticsEvent(eventName, {
      ...params,
      user_id: currentUser ? currentUser.uid : 'anon_guest',
      client_timestamp: new Date().toISOString(),
      platform: 'web',
    });
    setIsSending(false);
    showToast(`Dispatched event "${eventName}" to Firebase Analytics`);
  };

  const handleSendCustomEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEventName.trim()) return;
    const params: Record<string, any> = {};
    if (customEventParamKey.trim()) {
      params[customEventParamKey.trim()] = customEventParamVal.trim();
    }
    await handleDispatchTestEvent(customEventName.trim(), params);
  };

  const handleExportEventsJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(events, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `firebase_analytics_events_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Exported Firebase Analytics logs to JSON');
  };

  // Event category aggregation for Recharts
  const eventCounts = events.reduce((acc, curr) => {
    acc[curr.eventName] = (acc[curr.eventName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(eventCounts).map(([name, count]) => ({
    name,
    count,
    fill: EVENT_COLORS[name] || '#6366f1',
  }));

  const filteredEvents = selectedFilter === 'all'
    ? events
    : events.filter((e) => e.eventName === selectedFilter);

  return (
    <div id="firebase-analytics-dashboard" className="space-y-8 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs sm:text-sm font-bold shadow-2xl border border-zinc-700 dark:border-zinc-300 animate-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="rounded-3xl border border-orange-200 dark:border-orange-900/60 bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent dark:from-orange-950/40 dark:via-zinc-900 dark:to-zinc-900 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/25 shrink-0">
              <Zap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                  Firebase Analytics Live Telemetry
                </h2>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-orange-100 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300 border border-orange-300 dark:border-orange-800">
                  <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                  Live Event Stream
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                  Firebase v11.x Web SDK
                </span>
              </div>
              
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              onClick={() => handleDispatchTestEvent('firebase_analytics_test_ping', { source: 'Firebase Tab Quick Ping' })}
              disabled={isSending}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-orange-600/20 transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>Send Test Ping</span>
            </button>
            <button
              onClick={handleExportEventsJSON}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs sm:text-sm transition-colors cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={handleClearLogs}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold text-xs sm:text-sm transition-colors cursor-pointer active:scale-95"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Bar Chart of Event Types */}
        <div className="lg:col-span-2 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Telemetry Event Volume by Type
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Live frequency distribution of dispatched Firebase Analytics telemetry tags
              </p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-400">
              Live Stream
            </span>
          </div>

          <div className="h-[260px] w-full pt-2">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#71717a" opacity={0.15} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a1a1aa', fontSize: 11, fontWeight: 700 }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#a1a1aa', fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(24, 24, 27, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${val} events`, 'Logged Count']}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                No events recorded yet. Click a quick dispatch button to stream telemetry.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Event Share Pie Chart */}
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 shadow-xs">
          <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Event Ratio
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Proportionate breakdown of activity
            </p>
          </div>

          <div className="h-[220px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={`pie-cell-${idx}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(24, 24, 27, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                Awaiting telemetry
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {chartData.map((item) => (
              <span
                key={item.name}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[11px]"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
                <span>{item.name}: <strong>{item.count}</strong></span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Quick Dispatch Station */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5 shadow-xs">
        <div>
          <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>Interactive Telemetry Dispatch Station</span>
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Test and trigger standard Videx News/news platform events to observe live ingestion in Firebase Analytics.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            onClick={() =>
              handleDispatchTestEvent('video_start', {
                video_id: 'sample-news-101',
                video_title: 'Breaking: Artificial Intelligence Summit Keynote',
                video_channel: 'Tech Wire Daily',
                video_category: 'Technology',
              })
            }
            className="flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-pink-200 dark:border-pink-900/50 bg-pink-50/50 dark:bg-pink-950/20 hover:bg-pink-100 dark:hover:bg-pink-900/40 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-pink-500 text-white flex items-center justify-center">
              <Play className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white mt-1">video_start</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Stream launch</span>
          </button>

          <button
            onClick={() =>
              handleDispatchTestEvent('search', {
                search_term: 'Green energy transition',
                results_count: 18,
              })
            }
            className="flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
              <Search className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white mt-1">search</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Query tracking</span>
          </button>

          <button
            onClick={() =>
              handleDispatchTestEvent('subscribe_channel', {
                channel_id: 'channel-bloomberg-news',
                channel_name: 'Bloomberg Television',
              })
            }
            className="flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center">
              <BellRing className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white mt-1">subscribe</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Channel follower</span>
          </button>

          <button
            onClick={() =>
              handleDispatchTestEvent('share', {
                content_type: 'video',
                item_name: 'SpaceX Starship Orbital Launch',
                method: 'twitter',
              })
            }
            className="flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-cyan-200 dark:border-cyan-900/50 bg-cyan-50/50 dark:bg-cyan-950/20 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-cyan-500 text-white flex items-center justify-center">
              <Share2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white mt-1">share</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Social share</span>
          </button>

          <button
            onClick={() =>
              handleDispatchTestEvent('short_view', {
                short_id: 'short-quantum-demo',
                short_title: '60 Seconds of Quantum Physics',
                channel_name: 'Veritasium',
              })
            }
            className="flex flex-col items-start gap-1 p-3.5 rounded-2xl border border-purple-200 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-950/20 hover:bg-purple-100 dark:hover:bg-purple-900/40 text-left transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-purple-500 text-white flex items-center justify-center">
              <Flame className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-bold text-zinc-900 dark:text-white mt-1">short_view</span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Reel impression</span>
          </button>
        </div>

        {/* Custom Event Form */}
        <form onSubmit={handleSendCustomEvent} className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={customEventName}
            onChange={(e) => setCustomEventName(e.target.value)}
            placeholder="Event Name (e.g. ad_click)"
            className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 text-xs sm:text-sm font-mono text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 flex-1"
          />
          <input
            type="text"
            value={customEventParamKey}
            onChange={(e) => setCustomEventParamKey(e.target.value)}
            placeholder="Param Key (e.g. category)"
            className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 text-xs sm:text-sm font-mono text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 w-full sm:w-36"
          />
          <input
            type="text"
            value={customEventParamVal}
            onChange={(e) => setCustomEventParamVal(e.target.value)}
            placeholder="Param Value"
            className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 text-xs sm:text-sm font-mono text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 w-full sm:w-40"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-900 text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0"
          >
            Send Custom
          </button>
        </form>
      </div>

      {/* Live Event Stream Log Feed */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Live Dispatched Events Stream
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Most recent telemetry events recorded in current browser session
              </p>
            </div>
          </div>

          {/* Filter Pill Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-zinc-500 mr-1">Filter:</span>
            {['all', 'page_view', 'video_start', 'search', 'subscribe_channel'].map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => setSelectedFilter(filterKey)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedFilter === filterKey
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {filterKey}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
          {filteredEvents.length > 0 ? (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50/90 dark:bg-zinc-800/90 backdrop-blur-sm text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-200 dark:border-zinc-700">
                <tr>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Event Name</th>
                  <th className="px-5 py-3">Parameters Payload</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60 font-mono">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-3 whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                      {evt.timestamp}
                    </td>
                    <td className="px-5 py-3 whitespace-nowrap">
                      <span
                        className="px-2.5 py-1 rounded-md text-[11px] font-bold text-white shadow-xs"
                        style={{ backgroundColor: EVENT_COLORS[evt.eventName] || '#6366f1' }}
                      >
                        {evt.eventName}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-700 dark:text-zinc-300 max-w-md truncate">
                      {evt.params ? JSON.stringify(evt.params) : '{}'}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                        <Check className="w-3 h-3" />
                        Piped to Firebase
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-10 text-center text-xs text-zinc-500 dark:text-zinc-400 space-y-2">
              <Activity className="w-8 h-8 mx-auto text-zinc-400 animate-bounce" />
              <p className="font-bold">No events matching filter "{selectedFilter}"</p>
              <p>Dispatched telemetry events will appear here in real-time.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
