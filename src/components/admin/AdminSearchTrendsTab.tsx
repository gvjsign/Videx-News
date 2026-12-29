import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Flame,
  Download,
  RotateCcw,
  Sparkles,
  BarChart3,
  PieChart as PieIcon,
  AlertTriangle,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Plus,
  ArrowUpRight,
  Activity,
  X,
  Compass,
  PlayCircle,
  RefreshCw,
  Layers,
  Radio,
  Bell,
  BellRing,
  Send,
  Users,
  Volume2,
  CheckCircle2,
  Globe,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  SearchQueryItem,
  SearchCategory,
  getStoredSearchQueries,
  saveStoredSearchQueries,
  trackSearchQuery,
  resetSearchQueries,
  exportSearchQueriesCSV,
  SEARCH_HOURLY_TREND,
  SEARCH_DAILY_TREND,
  CATEGORY_COLORS,
  detectCategoryFromQuery,
} from '../../services/searchAnalyticsService';
import { NotificationItem } from '../../types';
import { db } from '../../lib/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';

interface AdminSearchTrendsTabProps {
  onPerformSearch?: (query: string) => void;
  onNavigate?: (page: string) => void;
}

type TimeframeOption = '24h' | '7d' | '30d';
type ChartView = 'volume' | 'categories' | 'velocity';

function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {}
}

export const AdminSearchTrendsTab: React.FC<AdminSearchTrendsTabProps> = ({
  onPerformSearch,
  onNavigate,
}) => {
  const [queries, setQueries] = useState<SearchQueryItem[]>(() => getStoredSearchQueries());
  const [filterText, setFilterText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeOption>('7d');
  const [activeChart, setActiveChart] = useState<ChartView>('volume');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // Get Trend Alerts Preference State for user's district
  const [userDistrictForAlerts, setUserDistrictForAlerts] = useState<string>(() => {
    return typeof window !== 'undefined' ? (localStorage.getItem('videx_user_district') || 'West Godavari') : 'West Godavari';
  });
  const [isTrendAlertsEnabled, setIsTrendAlertsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_trend_alerts_preference');
      return saved === 'true';
    } catch {}
    return false;
  });

  const handleToggleTrendAlerts = async () => {
    const nextVal = !isTrendAlertsEnabled;
    setIsTrendAlertsEnabled(nextVal);
    try {
      localStorage.setItem('videx_trend_alerts_preference', String(nextVal));
    } catch {}

    if (nextVal) {
      // Request browser push notification permission if enabling
      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          if (Notification.permission === 'default') {
            await Notification.requestPermission();
          }
        } catch {}
      }
      showToast(`🔔 Trend Alerts Enabled for ${userDistrictForAlerts}! You will receive desktop push alerts for high-velocity news.`);
    } else {
      showToast(`🔕 Trend Alerts Disabled.`);
    }
  };

  const [isRefreshing, setIsRefreshing] = useState(false);

  // Set of query IDs where a push notification has been triggered
  const [notifiedQueryIds, setNotifiedQueryIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('videx_trend_notified_queries');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {}
    return new Set<string>();
  });

  // Push Notification Trigger Modal State
  const [isNotifyModalOpen, setIsNotifyModalOpen] = useState(false);
  const [selectedNotifyQuery, setSelectedNotifyQuery] = useState<SearchQueryItem | null>(null);
  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyBody, setNotifyBody] = useState('');
  const [notifyPriority, setNotifyPriority] = useState<'breaking' | 'high_velocity' | 'trending'>('high_velocity');
  const [notifyAudience, setNotifyAudience] = useState<'all' | 'district' | 'category'>('all');
  const [notifyAllGlobalImpact, setNotifyAllGlobalImpact] = useState<boolean>(false);
  const [autoAlertOnFutureSpike, setAutoAlertOnFutureSpike] = useState(true);
  const [isSendingNotification, setIsSendingNotification] = useState(false);

  // Simulation modal for testing real search input
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simQuery, setSimQuery] = useState('');
  const [simDistrict, setSimDistrict] = useState('Hyderabad / Telangana');
  const [simResultsCount, setSimResultsCount] = useState<number>(14);

  // Sync with storage and custom window events
  useEffect(() => {
    const handleUpdate = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setQueries([...e.detail]);
      } else {
        setQueries(getStoredSearchQueries());
      }
    };
    window.addEventListener('videx_search_analytics_updated', handleUpdate);
    return () => window.removeEventListener('videx_search_analytics_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setQueries(getStoredSearchQueries());
      setIsRefreshing(false);
      showToast('Search trends data refreshed');
    }, 400);
  };

  // Filter queries based on search query text and category
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      const queryLower = q.query.toLowerCase();
      const districtLower = q.topOriginDistrict.toLowerCase();
      const catLower = q.category.toLowerCase();
      const searchTarget = filterText.trim().toLowerCase();

      const matchesSearch =
        searchTarget === '' ||
        queryLower.includes(searchTarget) ||
        districtLower.includes(searchTarget) ||
        catLower.includes(searchTarget);

      const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [queries, filterText, selectedCategory]);

  // Executive Metrics
  const metrics = useMemo(() => {
    const totalVolume = queries.reduce((acc, q) => acc + q.count, 0);
    const uniqueTerms = queries.length;
    const zeroResultsQueries = queries.filter((q) => q.resultsCount === 0);
    const zeroResultVolume = zeroResultsQueries.reduce((acc, q) => acc + q.count, 0);
    const zeroResultRate = totalVolume > 0 ? ((zeroResultVolume / totalVolume) * 100).toFixed(1) : '0.0';

    const queriesWithResults = queries.filter((q) => q.resultsCount > 0);
    const avgCtr =
      queriesWithResults.length > 0
        ? (queriesWithResults.reduce((acc, q) => acc + q.ctr, 0) / queriesWithResults.length).toFixed(1)
        : '0.0';

    const surgingQueries = queries.filter((q) => q.isSurging || q.trendChange >= 40);
    const topSurging = [...queries].sort((a, b) => b.trendChange - a.trendChange)[0];
    const mostPopular = [...queries].sort((a, b) => b.count - a.count)[0];

    return {
      totalVolume,
      uniqueTerms,
      zeroResultRate,
      avgCtr,
      surgingCount: surgingQueries.length,
      demandGapsCount: zeroResultsQueries.length,
      topSurging,
      mostPopular,
    };
  }, [queries]);

  // High Velocity Spikes list (trendChange >= 40%)
  const surgingSpikes = useMemo(() => {
    return queries
      .filter((q) => q.trendChange >= 40 || q.isSurging)
      .sort((a, b) => b.trendChange - a.trendChange);
  }, [queries]);

  // Top 10 Popular Queries Data for Bar Chart
  const top10ChartData = useMemo(() => {
    return [...queries]
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((q) => ({
        name: q.query.length > 20 ? q.query.substring(0, 18) + '...' : q.query,
        fullName: q.query,
        count: q.count,
        category: q.category,
        fill: CATEGORY_COLORS[q.category] || '#6366f1',
      }));
  }, [queries]);

  // Category Distribution for Donut / Pie Chart
  const categoryDistributionData = useMemo(() => {
    const map = new Map<SearchCategory, number>();
    queries.forEach((q) => {
      map.set(q.category, (map.get(q.category) || 0) + q.count);
    });

    const total = Array.from(map.values()).reduce((a, b) => a + b, 0);

    return Array.from(map.entries())
      .map(([cat, count]) => ({
        name: cat,
        value: count,
        percent: total > 0 ? ((count / total) * 100).toFixed(1) : '0',
        color: CATEGORY_COLORS[cat] || '#71717a',
      }))
      .sort((a, b) => b.value - a.value);
  }, [queries]);

  // Velocity / Growth Bar Chart (fastest growing search topics)
  const velocityChartData = useMemo(() => {
    return [...queries]
      .sort((a, b) => b.trendChange - a.trendChange)
      .slice(0, 8)
      .map((q) => ({
        name: q.query.length > 20 ? q.query.substring(0, 18) + '...' : q.query,
        fullName: q.query,
        growth: q.trendChange,
        count: q.count,
        category: q.category,
      }));
  }, [queries]);

  // Time Series Trend Data (Hourly or Daily based on selected timeframe)
  const timeSeriesData = useMemo(() => {
    if (selectedTimeframe === '24h') {
      return SEARCH_HOURLY_TREND;
    }
    if (selectedTimeframe === '30d') {
      return [
        { timeLabel: 'Week 1', searches: 210000, uniqueUsers: 145000, zeroResults: 6800 },
        { timeLabel: 'Week 2', searches: 248000, uniqueUsers: 172000, zeroResults: 7200 },
        { timeLabel: 'Week 3', searches: 285000, uniqueUsers: 198000, zeroResults: 8400 },
        { timeLabel: 'Week 4 (Current)', searches: 326000, uniqueUsers: 235000, zeroResults: 9900 },
      ];
    }
    return SEARCH_DAILY_TREND;
  }, [selectedTimeframe]);

  const handleCopy = (q: SearchQueryItem) => {
    navigator.clipboard.writeText(q.query);
    setCopiedId(q.id);
    showToast(`Copied search query: "${q.query}"`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExecuteSearch = (searchTerm: string) => {
    if (onPerformSearch) {
      onPerformSearch(searchTerm);
    } else if (onNavigate) {
      onNavigate('home');
    }
    showToast(`Filtering feed for: "${searchTerm}"`);
  };

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simQuery.trim()) return;

    await trackSearchQuery(simQuery.trim(), simResultsCount, simDistrict);
    setQueries(getStoredSearchQueries());
    setIsSimulateModalOpen(false);
    showToast(`Logged search query: "${simQuery.trim()}"`);
    setSimQuery('');
  };

  // System evaluation: determines if a query velocity spike qualifies as 'Urgent' or 'Global Impact'
  const systemEvaluation = useMemo(() => {
    if (!selectedNotifyQuery) {
      return {
        isQualified: false,
        classification: null as 'Urgent' | 'Global Impact' | null,
        isUrgent: false,
        isGlobal: false,
        reasons: [] as string[],
      };
    }
    const q = selectedNotifyQuery;
    const reasons: string[] = [];
    let isUrgent = false;
    let isGlobal = false;

    // 1. Urgent criteria: Severe Weather, Public Safety emergency, or critical velocity surge >= 70%
    if (q.category === 'Weather & Alerts') {
      isUrgent = true;
      reasons.push('Weather Emergency / Public Safety Alert Category');
    }
    if (q.trendChange >= 70) {
      isUrgent = true;
      reasons.push(`Critical velocity explosion (+${q.trendChange}% surge rate)`);
    }
    if (q.category === 'Crime & Safety' && q.trendChange >= 40) {
      isUrgent = true;
      reasons.push('Public Security alert velocity');
    }

    // 2. Global Impact criteria: High citizen volume (>30,000 queries), breakout news trend, or statewide political shift
    if (q.count >= 30000) {
      isGlobal = true;
      reasons.push(`High citizen search demand (${q.count.toLocaleString('en-IN')} queries)`);
    }
    if (q.isSurging) {
      isGlobal = true;
      reasons.push('System-flagged breakout surging news trend');
    }
    if (q.trendChange >= 45 && !isUrgent) {
      isGlobal = true;
      reasons.push(`High trend acceleration (+${q.trendChange}%)`);
    }
    if (q.category === 'Politics' && q.trendChange >= 40) {
      isGlobal = true;
      reasons.push('Statewide political development surge');
    }

    const isQualified = isUrgent || isGlobal;
    const classification: 'Urgent' | 'Global Impact' | null = isUrgent
      ? 'Urgent'
      : isGlobal
      ? 'Global Impact'
      : null;

    return {
      isQualified,
      classification,
      isUrgent,
      isGlobal,
      reasons,
    };
  }, [selectedNotifyQuery]);

  // Open 'Get Notified' Modal for a specific query
  const handleOpenNotifyModal = (q: SearchQueryItem) => {
    setSelectedNotifyQuery(q);

    // Evaluate qualification for Urgent or Global Impact
    const isUrgentSpike =
      q.category === 'Weather & Alerts' ||
      q.trendChange >= 70 ||
      (q.category === 'Crime & Safety' && q.trendChange >= 40);

    const isGlobalImpactSpike =
      q.count >= 30000 ||
      Boolean(q.isSurging) ||
      q.trendChange >= 45 ||
      (q.category === 'Politics' && q.trendChange >= 40);

    const isQualified = isUrgentSpike || isGlobalImpactSpike;

    setNotifyTitle(
      isUrgentSpike
        ? `🚨 URGENT ALERT: "${q.query}" (+${q.trendChange}% surge)`
        : isGlobalImpactSpike
        ? `🌐 GLOBAL IMPACT: "${q.query}" (+${q.trendChange}% surge)`
        : `⚡ Trending Search Spike: "${q.query}" (+${q.trendChange}% surge)`
    );

    setNotifyBody(
      `Unexpected search velocity spike detected across ${q.topOriginDistrict}. Over ${q.count.toLocaleString('en-IN')} citizens are actively searching for updates right now.`
    );

    setNotifyPriority(isUrgentSpike ? 'breaking' : 'high_velocity');

    // Automatically enable 'Notify All' toggle if evaluated as Global Impact or Urgent
    setNotifyAllGlobalImpact(isQualified);
    setNotifyAudience(isQualified ? 'all' : 'district');
    setIsNotifyModalOpen(true);
  };

  // Trigger Push Notification across channels (Browser Push + In-App Drawer + Firestore Log)
  const handleTriggerPushNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNotifyQuery) return;
    setIsSendingNotification(true);

    const q = selectedNotifyQuery;
    const effectiveAudience = notifyAllGlobalImpact ? 'all' : notifyAudience;
    const effectivePriority =
      notifyAllGlobalImpact && systemEvaluation.isUrgent ? 'breaking' : notifyPriority;

    const finalTitle =
      notifyTitle.trim() ||
      (notifyAllGlobalImpact
        ? `🌐 GLOBAL ALERT: "${q.query}"`
        : `⚡ Trending Search Alert: "${q.query}"`);

    const finalBody =
      notifyBody.trim() ||
      `Search query velocity spiked +${q.trendChange}% in ${q.topOriginDistrict}. Tap to see the latest coverage.`;

    // 1. Play subtle audio chime
    playNotificationChime();

    // 2. Trigger native browser Push Notification if supported
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') {
          perm = await Notification.requestPermission();
        }
        if (perm === 'granted') {
          const browserNotification = new Notification(finalTitle, {
            body: finalBody,
            icon: '/favicon.ico',
            tag: `trend-spike-${q.id}-${Date.now()}`,
            data: {
              query: q.query,
              category: q.category,
              district: q.topOriginDistrict,
              isGlobalImpact: notifyAllGlobalImpact && systemEvaluation.isGlobal,
              isUrgentOverride: notifyAllGlobalImpact,
            },
          });

          browserNotification.onclick = () => {
            window.focus();
            if (onPerformSearch) {
              onPerformSearch(q.query);
            } else {
              window.dispatchEvent(new CustomEvent('videx_perform_search', { detail: q.query }));
            }
            browserNotification.close();
          };
        }
      } catch (err) {
        console.warn('Native notification notice:', err);
      }
    }

    // 3. Dispatch In-App Notification (lights up bell in header and adds to notification drawer)
    const inAppItem: NotificationItem = {
      id: `notif-trend-${Date.now()}`,
      title: finalTitle,
      channelName: notifyAllGlobalImpact ? 'Global News Intelligence' : 'Trend Intelligence Alert',
      avatar: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=100&auto=format&fit=crop&q=80',
      timeAgo: 'Just now',
      thumbnailUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&auto=format&fit=crop&q=80',
      videoId: `search:${q.query}`,
      query: q.query,
      isUnread: true,
      urgency: effectivePriority,
      isGlobalImpact: notifyAllGlobalImpact && systemEvaluation.isGlobal,
      isUrgentOverride: notifyAllGlobalImpact,
    };

    window.dispatchEvent(new CustomEvent('videx_add_notification', { detail: inAppItem }));

    // 4. Persist to Firestore /notifications
    if (db) {
      try {
        const notifDocRef = doc(collection(db, 'notifications'));
        await setDoc(notifDocRef, {
          id: notifDocRef.id,
          title: finalTitle,
          message: finalBody,
          query: q.query,
          category: q.category,
          district: q.topOriginDistrict,
          velocitySurge: q.trendChange,
          searchCount: q.count,
          timestamp: new Date().toISOString(),
          isUnread: true,
          type: 'trend_velocity_spike',
          priority: effectivePriority,
          audience: effectiveAudience,
          notifyAllOverride: notifyAllGlobalImpact,
          isGlobalImpact: systemEvaluation.isGlobal || (notifyAllGlobalImpact && !systemEvaluation.isUrgent),
          isUrgent: systemEvaluation.isUrgent || (notifyAllGlobalImpact && systemEvaluation.isUrgent),
          systemClassification: systemEvaluation.classification || (notifyAllGlobalImpact ? 'Admin Override' : 'Standard'),
          autoReAlert: autoAlertOnFutureSpike,
        });
      } catch (err) {
        console.warn('Could not persist notification to Firestore:', err);
      }
    }

    // 5. Update local record of notified queries
    const updatedNotified = new Set(notifiedQueryIds);
    updatedNotified.add(q.id);
    setNotifiedQueryIds(updatedNotified);
    try {
      localStorage.setItem('videx_trend_notified_queries', JSON.stringify(Array.from(updatedNotified)));
    } catch (e) {}

    setIsSendingNotification(false);
    setIsNotifyModalOpen(false);

    if (notifyAllGlobalImpact) {
      showToast(
        `🚨 Broadcasted to ALL users platform-wide (${systemEvaluation.classification || 'Global Impact'} override)!`
      );
    } else {
      showToast(`🔔 Push notification broadcasted for "${q.query}" (+${q.trendChange}% spike)!`);
    }
  };

  const categoriesList: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Topics' },
    { id: 'Politics', label: 'Politics' },
    { id: 'Weather & Alerts', label: 'Weather & Alerts' },
    { id: 'Jobs & Education', label: 'Jobs & Education' },
    { id: 'District News', label: 'District News' },
    { id: 'Agriculture', label: 'Agriculture' },
    { id: 'Infrastructure', label: 'Infrastructure' },
    { id: 'Crime & Safety', label: 'Crime & Safety' },
    { id: 'Technology', label: 'Technology' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 dark:border-zinc-200 text-xs font-bold animate-in fade-in slide-in-from-bottom-2">
          <Sparkles className="w-4 h-4 text-red-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header & Controls Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-red-600" />
              Audience Trends
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Recharts Telemetry
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              Live Regional News Demand
            </span>
          </div>

          <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            Trending News Topics & Search Queries
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
            Visualize citizen search queries, analyze breakout news spikes, trigger push notifications for unexpected velocity surges, and guide editorial assignments.
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleToggleTrendAlerts}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs ${
              isTrendAlertsEnabled
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
            }`}
            title={`Toggle desktop push alerts for high-velocity news in ${userDistrictForAlerts}`}
          >
            {isTrendAlertsEnabled ? <BellRing className="w-4 h-4 animate-bounce" /> : <Bell className="w-4 h-4 text-red-500" />}
            <span>{isTrendAlertsEnabled ? `Trend Alerts ON (${userDistrictForAlerts})` : 'Get Trend Alerts'}</span>
          </button>

          <button
            onClick={() => setIsSimulateModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
            title="Log a simulated search query"
          >
            <Plus className="w-3.5 h-3.5 text-red-600" />
            <span>Simulate Search</span>
          </button>

          <button
            onClick={() => {
              exportSearchQueriesCSV(filteredQueries);
              showToast('Exported trending search analytics to CSV');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
            title="Export search data to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
            title="Refresh Search Trends"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset search queries data to default verified dataset?')) {
                const r = resetSearchQueries();
                setQueries(r);
                showToast('Reset search queries to default baseline');
              }
            }}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
            title="Reset to default dataset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Unexpected Velocity Spike Alert Banner */}
      {surgingSpikes.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-red-500/10 to-transparent border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <BellRing className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-black text-sm text-zinc-900 dark:text-white">
                  Unexpected Velocity Spikes Detected ({surgingSpikes.length} Trending Topics)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider">
                  Push Alert Ready
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Top surge: <strong className="text-zinc-900 dark:text-white">"{surgingSpikes[0].query}"</strong> has spiked unexpectedly by{' '}
                <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">+{surgingSpikes[0].trendChange}%</strong> in {surgingSpikes[0].topOriginDistrict}.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenNotifyModal(surgingSpikes[0])}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer select-none active:scale-95"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Get Notified & Push to Users</span>
            </button>
          </div>
        </div>
      )}

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Query Searches */}
        <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
            <span>Total Search Queries</span>
            <Search className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2 font-mono tabular-nums tracking-tight">
            {metrics.totalVolume.toLocaleString('en-IN')}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+28.2% search volume increase</span>
          </div>
        </div>

        {/* Top Trending News Topic */}
        <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
            <span>#1 Popular Search Topic</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-base sm:text-lg font-black text-zinc-900 dark:text-white mt-2 truncate">
            {metrics.mostPopular ? metrics.mostPopular.query : 'Amaravati Drone Summit'}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="text-zinc-500 dark:text-zinc-400 font-mono tabular-nums">
                {metrics.mostPopular ? metrics.mostPopular.count.toLocaleString('en-IN') : '0'}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                +{metrics.mostPopular ? metrics.mostPopular.trendChange : 0}%
              </span>
            </div>
            {metrics.mostPopular && (
              <button
                onClick={() => handleOpenNotifyModal(metrics.mostPopular!)}
                className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Bell className="w-3 h-3" />
                <span>Notify</span>
              </button>
            )}
          </div>
        </div>

        {/* Breakout / Surging Topics */}
        <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
            <span>Breakout Rising Topics</span>
            <TrendingUp className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 mt-2 font-mono tabular-nums tracking-tight">
            {metrics.surgingCount} Topics
          </div>
          <div className="flex items-center justify-between mt-2 text-xs">
            <span className="text-zinc-500 dark:text-zinc-400 truncate max-w-[140px]">
              {metrics.topSurging?.query}
            </span>
            {metrics.topSurging && (
              <button
                onClick={() => handleOpenNotifyModal(metrics.topSurging!)}
                className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <BellRing className="w-3 h-3" />
                <span>Alert Spike</span>
              </button>
            )}
          </div>
        </div>

        {/* Zero-Result Content Demand Gaps */}
        <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
            <span>Content Demand Gaps</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-2 font-mono tabular-nums tracking-tight">
            {metrics.demandGapsCount} Gaps ({metrics.zeroResultRate}%)
          </div>
          <div className="text-xs text-amber-700 dark:text-amber-400 mt-2 font-medium">
            Citizen queries with zero video results
          </div>
        </div>
      </div>

      {/* Main Charts & Visualizations Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recharts Main Visualizations (Takes 2 Columns) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart Header & Mode Tabs */}
          <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-red-600" />
                  <span>Search Query Trends & Trajectory</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Visualizing citizen interest surges and aggregate query velocity using Recharts.
                </p>
              </div>

              {/* Chart Switcher & Timeframe Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
                  <button
                    onClick={() => setActiveChart('volume')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeChart === 'volume'
                        ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Volume
                  </button>
                  <button
                    onClick={() => setActiveChart('categories')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeChart === 'categories'
                        ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Categories
                  </button>
                  <button
                    onClick={() => setActiveChart('velocity')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeChart === 'velocity'
                        ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Growth %
                  </button>
                </div>

                {/* Timeframe selector */}
                <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
                  {(['24h', '7d', '30d'] as TimeframeOption[]).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setSelectedTimeframe(tf)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedTimeframe === tf
                          ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                          : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {tf.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CHART 1: Volume Trend AreaChart */}
            {activeChart === 'volume' && (
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={timeSeriesData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="searchVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="userVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
                    <XAxis
                      dataKey="timeLabel"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                        padding: '10px 14px',
                      }}
                      formatter={(val: any) => [Number(val).toLocaleString('en-IN'), '']}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                      iconType="circle"
                    />
                    <Area
                      type="monotone"
                      dataKey="searches"
                      name="Search Queries"
                      stroke="#ef4444"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#searchVolumeGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="uniqueUsers"
                      name="Unique Citizens"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#userVolumeGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* CHART 2: Category Breakdown BarChart */}
            {activeChart === 'categories' && (
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryDistributionData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.12} vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      angle={-20}
                      textAnchor="end"
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')} queries`, 'Volume']}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={28}>
                      {categoryDistributionData.map((entry, index) => (
                        <Cell key={`cat-cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* CHART 3: Velocity & Growth Rate BarChart */}
            {activeChart === 'velocity' && (
              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={velocityChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.12} horizontal={false} />
                    <XAxis
                      type="number"
                      stroke="#888888"
                      fontSize={11}
                      tickFormatter={(val) => `+${val}%`}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="#888888"
                      fontSize={10}
                      width={120}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any, name: any, item: any) => [
                        `+${val}% surge (${item.payload.count.toLocaleString()} searches)`,
                        'Growth Velocity',
                      ]}
                    />
                    <Bar dataKey="growth" fill="#10b981" radius={[0, 6, 6, 0]} barSize={16}>
                      {velocityChartData.map((entry, index) => (
                        <Cell
                          key={`vel-cell-${index}`}
                          fill={entry.growth > 80 ? '#ef4444' : entry.growth > 40 ? '#f59e0b' : '#10b981'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Top 10 Most Searched Keywords (Horizontal Bar Chart) */}
          <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-500" />
                  Top 10 Most Popular Search Queries
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Ranked by cumulative search requests across all 26 monitored districts.
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={top10ChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.12} horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="#888888"
                    fontSize={10}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#888888"
                    fontSize={10}
                    width={110}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: any, item: any) => [
                      `${Number(val).toLocaleString('en-IN')} queries (${item.payload.category})`,
                      item.payload.fullName,
                    ]}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16}>
                    {top10ChartData.map((entry, index) => (
                      <Cell key={`top-cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Category Donut & News Intelligence (1 Column) */}
        <div className="space-y-6">
          {/* Category Share Donut Chart */}
          <div className="p-5 sm:p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4">
            <h3 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-purple-500" />
              Topic Category Breakdown
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Distribution of citizen searches by news vertical.
            </p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryDistributionData.map((entry, index) => (
                      <Cell key={`pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#ffffff',
                      fontSize: '11px',
                    }}
                    formatter={(val: any, name: any, item: any) => [
                      `${Number(val).toLocaleString('en-IN')} (${item.payload.percent}%)`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown rows */}
            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              {categoryDistributionData.slice(0, 6).map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                      {cat.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                    <span className="text-zinc-900 dark:text-zinc-100 font-bold">
                      {cat.percent}%
                    </span>
                    <span className="text-zinc-400 text-[11px]">
                      ({(cat.value / 1000).toFixed(0)}k)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Citizen Demand Gaps Lead Box */}
          <div className="p-5 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent rounded-3xl border border-amber-500/20 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Unmet Citizen Demand (0 Videos)</span>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-300">
              Citizens are actively searching for these topics, but no channel has published reporting yet:
            </p>

            <div className="space-y-2">
              {queries
                .filter((q) => q.resultsCount === 0)
                .slice(0, 3)
                .map((gap) => (
                  <div
                    key={gap.id}
                    onClick={() => handleExecuteSearch(gap.query)}
                    className="p-2.5 rounded-xl bg-white/70 dark:bg-zinc-800/80 border border-amber-200 dark:border-amber-900/50 hover:border-amber-400 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                        {gap.query}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 shrink-0 ml-2">
                        {gap.count.toLocaleString()} queries
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <MapPin className="w-3 h-3 text-red-500" />
                      <span>{gap.topOriginDistrict}</span>
                      <span>·</span>
                      <span className="text-red-500 font-semibold">0 Videos</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Filter Strip & Query Search Box */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categoriesList.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count =
                cat.id === 'all'
                  ? queries.length
                  : queries.filter((q) => q.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected
                        ? 'bg-red-700 text-white'
                        : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search trending topics..."
              className="w-full pl-8 pr-7 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            {filterText && (
              <button
                onClick={() => setFilterText('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Detailed Table of Search Queries */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-850 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="py-3 px-4 w-12 text-center">Rank</th>
                <th className="py-3 px-4">Search Query & Trending Topic</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Search Volume</th>
                <th className="py-3 px-4 text-center">Trend Velocity</th>
                <th className="py-3 px-4 text-center">Watch CTR</th>
                <th className="py-3 px-4 text-center">Videos Available</th>
                <th className="py-3 px-4">Origin District</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filteredQueries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-zinc-400">
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-40 text-zinc-400" />
                    <p className="font-bold text-sm text-zinc-600 dark:text-zinc-300">
                      No search topics match your filter
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      Clear your filter or choose "All Topics" to see all recorded searches.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredQueries.map((q, idx) => {
                  const isGold = idx === 0;
                  const isSilver = idx === 1;
                  const isBronze = idx === 2;
                  const isZeroResult = q.resultsCount === 0;
                  const catColor = CATEGORY_COLORS[q.category] || '#6366f1';
                  const isNotified = notifiedQueryIds.has(q.id);
                  const isSpiking = q.trendChange >= 40 || q.isSurging;

                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-850/60 transition-colors group"
                    >
                      {/* Rank */}
                      <td className="py-3.5 px-4 text-center">
                        {isGold ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-zinc-950 font-black text-xs shadow-2xs">
                            1
                          </span>
                        ) : isSilver ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-300 text-zinc-900 font-black text-xs shadow-2xs">
                            2
                          </span>
                        ) : isBronze ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/80 text-white font-black text-xs shadow-2xs">
                            3
                          </span>
                        ) : (
                          <span className="font-mono text-zinc-400 font-bold">
                            #{idx + 1}
                          </span>
                        )}
                      </td>

                      {/* Query Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-zinc-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                            {q.query}
                          </span>
                          {q.isSurging && (
                            <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-[10px] font-black uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                              <Flame className="w-2.5 h-2.5" />
                              Surging
                            </span>
                          )}
                          {isNotified && (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                              <Check className="w-2.5 h-2.5" />
                              Pushed
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5 flex items-center gap-2">
                          <span>Last searched {q.lastSearchedAt}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">~{q.avgLatencyMs}ms latency</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span
                          className="px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5"
                          style={{
                            backgroundColor: `${catColor}15`,
                            color: catColor,
                            border: `1px solid ${catColor}30`,
                          }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: catColor }}
                          />
                          {q.category}
                        </span>
                      </td>

                      {/* Search Volume */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm tabular-nums">
                          {q.count.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono tabular-nums">
                          {q.uniqueUsers.toLocaleString('en-IN')} citizens
                        </div>
                      </td>

                      {/* Trend Velocity */}
                      <td className="py-3.5 px-4 text-center">
                        {q.trendChange > 0 ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs font-mono tabular-nums">
                            <TrendingUp className="w-3 h-3" />
                            +{q.trendChange}%
                          </span>
                        ) : q.trendChange < 0 ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold text-xs font-mono tabular-nums">
                            <TrendingDown className="w-3 h-3" />
                            {q.trendChange}%
                          </span>
                        ) : (
                          <span className="text-zinc-400 font-mono text-xs tabular-nums">0.0%</span>
                        )}
                      </td>

                      {/* Watch CTR */}
                      <td className="py-3.5 px-4 text-center">
                        {isZeroResult ? (
                          <span className="text-xs text-zinc-400 font-mono">0%</span>
                        ) : (
                          <div className="inline-flex flex-col items-center">
                            <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono tabular-nums text-xs">
                              {q.ctr}%
                            </span>
                            <div className="w-12 h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${Math.min(100, q.ctr)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Video Results */}
                      <td className="py-3.5 px-4 text-center">
                        {isZeroResult ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-extrabold text-[11px] inline-flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            <span>0 Videos (Gap)</span>
                          </span>
                        ) : (
                          <span className="font-semibold text-zinc-700 dark:text-zinc-300 font-mono tabular-nums">
                            {q.resultsCount} videos
                          </span>
                        )}
                      </td>

                      {/* District Origin */}
                      <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                          <span className="truncate max-w-[130px]">{q.topOriginDistrict}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-nowrap">
                          {/* Get Notified / Trigger Push Notification Button */}
                          <button
                            id={`btn-get-notified-${q.id}`}
                            onClick={() => handleOpenNotifyModal(q)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer select-none whitespace-nowrap ${
                              isNotified
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                                : isSpiking
                                ? 'bg-amber-100 dark:bg-amber-950/60 hover:bg-amber-200 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 shadow-2xs'
                                : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                            }`}
                            title={
                              isNotified
                                ? `Notification sent to users for "${q.query}" (Click to broadcast again)`
                                : `Trigger push notification for users on velocity spike`
                            }
                          >
                            {isNotified ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                                <span>Notified</span>
                              </>
                            ) : (
                              <>
                                <BellRing
                                  className={`w-3 h-3 shrink-0 ${
                                    isSpiking ? 'text-amber-600 dark:text-amber-400 animate-pulse' : 'text-zinc-500'
                                  }`}
                                />
                                <span>Get Notified</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleCopy(q)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
                            title="Copy query text"
                          >
                            {copiedId === q.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          <button
                            onClick={() => handleExecuteSearch(q.query)}
                            className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 text-zinc-700 dark:text-zinc-300 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                            title="Filter feed by this query"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Filter Feed</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Push Notification Trigger Modal */}
      {isNotifyModalOpen && selectedNotifyQuery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                  <BellRing className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>Trigger Push Notification for Spike</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Broadcast a real-time push alert to active users for unexpected search velocity surges.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsNotifyModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Target Query Highlight Card */}
            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-zinc-900 dark:text-white truncate">
                    {selectedNotifyQuery.query}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-black font-mono tabular-nums">
                    +{selectedNotifyQuery.trendChange}% surge
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-2">
                  <span>{selectedNotifyQuery.topOriginDistrict}</span>
                  <span>·</span>
                  <span>{selectedNotifyQuery.category}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    {selectedNotifyQuery.count.toLocaleString('en-IN')} searches
                  </span>
                </div>
              </div>
            </div>

            <form onSubmit={handleTriggerPushNotification} className="space-y-4">
              {/* Push Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Push Notification Headline
                </label>
                <input
                  type="text"
                  required
                  value={notifyTitle}
                  onChange={(e) => setNotifyTitle(e.target.value)}
                  placeholder="Notification title..."
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Push Body */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Notification Body Message
                </label>
                <textarea
                  rows={3}
                  required
                  value={notifyBody}
                  onChange={(e) => setNotifyBody(e.target.value)}
                  placeholder="Notification body description..."
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                />
              </div>

              {/* System Assessment & "Notify All" Checkbox Toggle */}
              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  systemEvaluation.isQualified
                    ? systemEvaluation.classification === 'Urgent'
                      ? 'bg-red-50/80 dark:bg-red-950/30 border-red-200 dark:border-red-900/60 shadow-xs'
                      : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-850/80 border-zinc-200 dark:border-zinc-800'
                }`}
              >
                {/* Status Badge & Dynamic Assessment */}
                <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {systemEvaluation.isQualified ? (
                      systemEvaluation.classification === 'Urgent' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                          <ShieldAlert className="w-3 h-3" />
                          System Classification: Urgent Spike
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                          <Globe className="w-3 h-3 text-zinc-950" />
                          System Classification: Global Impact Spike
                        </span>
                      )
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <Radio className="w-3 h-3 text-zinc-500" />
                        System Classification: Standard Local Trend
                      </span>
                    )}
                  </div>

                  {systemEvaluation.reasons.length > 0 && (
                    <span className="text-[10px] font-mono font-bold text-zinc-500 dark:text-zinc-400">
                      {systemEvaluation.reasons[0]}
                    </span>
                  )}
                </div>

                {/* The 'Notify All' Checkbox Toggle */}
                <div className="flex items-start gap-3 pt-0.5">
                  <div className="flex items-center h-5">
                    <input
                      id="notify-all-global-impact-toggle"
                      type="checkbox"
                      checked={notifyAllGlobalImpact}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setNotifyAllGlobalImpact(checked);
                        if (checked) {
                          setNotifyAudience('all');
                          if (systemEvaluation.isUrgent) {
                            setNotifyPriority('breaking');
                          }
                        }
                      }}
                      className="w-4 h-4 rounded text-red-600 border-zinc-300 dark:border-zinc-600 focus:ring-red-500 cursor-pointer accent-red-600"
                    />
                  </div>
                  <label
                    htmlFor="notify-all-global-impact-toggle"
                    className="cursor-pointer select-none space-y-0.5 flex-1"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-black text-zinc-900 dark:text-white">
                        Notify All Users (Global Impact / Urgent Override)
                      </span>
                      {notifyAllGlobalImpact && (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                          BROADCAST TO ALL
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-snug">
                      {systemEvaluation.isQualified
                        ? `This spike is evaluated as ${systemEvaluation.classification}. Enable this checkbox to override regional limits and broadcast push notifications to ALL users platform-wide.`
                        : 'Enable this checkbox to manually escalate this localized search query into a platform-wide broadcast to all active users.'}
                    </p>
                  </label>
                </div>

                {/* Additional criteria pills if multiple reasons exist */}
                {systemEvaluation.reasons.length > 1 && (
                  <div className="mt-2.5 pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] uppercase font-bold text-zinc-400">Criteria met:</span>
                    {systemEvaluation.reasons.slice(1).map((r, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white/90 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/60 font-medium"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Priority & Audience Target Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={notifyPriority}
                    onChange={(e: any) => setNotifyPriority(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="breaking">🚨 Breaking (High Urgency)</option>
                    <option value="high_velocity">⚡ High Velocity Surge</option>
                    <option value="trending">📈 Trending News Topic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center justify-between">
                    <span>Audience Scope</span>
                    {notifyAllGlobalImpact && (
                      <span className="text-[9px] font-bold text-red-600 dark:text-red-400">
                        (Locked: All Users)
                      </span>
                    )}
                  </label>
                  <select
                    disabled={notifyAllGlobalImpact}
                    value={notifyAllGlobalImpact ? 'all' : notifyAudience}
                    onChange={(e: any) => setNotifyAudience(e.target.value)}
                    className={`w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 ${
                      notifyAllGlobalImpact
                        ? 'opacity-80 cursor-not-allowed bg-zinc-100 dark:bg-zinc-850'
                        : ''
                    }`}
                  >
                    <option value="all">
                      {notifyAllGlobalImpact
                        ? '🌐 All Users (Global Impact / Urgent Override)'
                        : '🌐 All Citizens & Viewers'}
                    </option>
                    <option value="district">📍 {selectedNotifyQuery.topOriginDistrict} Only</option>
                    <option value="category">🏷️ {selectedNotifyQuery.category} Readers</option>
                  </select>
                </div>
              </div>

              {/* Multi-Channel Distribution Badges */}
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-850/80 border border-zinc-200 dark:border-zinc-800 text-xs space-y-1.5">
                <div className="text-[11px] font-black uppercase text-zinc-400">
                  Notification Delivery Channels (Active)
                </div>
                <div className="flex items-center gap-2 flex-wrap text-zinc-600 dark:text-zinc-300 text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Browser Web Push
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    In-App Notification Drawer
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Cloud Firestore Realtime Sync
                  </span>
                </div>
              </div>

              {/* Auto Alert Checkbox */}
              <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoAlertOnFutureSpike}
                  onChange={(e) => setAutoAlertOnFutureSpike(e.target.checked)}
                  className="rounded border-zinc-300 text-red-600 focus:ring-red-500 w-3.5 h-3.5"
                />
                <span>Auto-re-alert if velocity increases by another +25% in the next 12 hours</span>
              </label>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsNotifyModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingNotification}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSendingNotification ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Broadcasting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Push Notification Now</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Simulation Modal */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-zinc-900 dark:text-white flex items-center gap-2">
                <Search className="w-4 h-4 text-red-600" />
                Simulate Citizen Search Query
              </h3>
              <button
                onClick={() => setIsSimulateModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Search Query Keyword
                </label>
                <input
                  type="text"
                  required
                  value={simQuery}
                  onChange={(e) => setSimQuery(e.target.value)}
                  placeholder="e.g. Hyderabad metro phase 2 tender"
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Origin District / Region
                </label>
                <select
                  value={simDistrict}
                  onChange={(e) => setSimDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="Hyderabad / Telangana">Hyderabad / Telangana</option>
                  <option value="Visakhapatnam">Visakhapatnam</option>
                  <option value="Vijayawada / NTR District">Vijayawada / NTR District</option>
                  <option value="Guntur / Amaravati">Guntur / Amaravati</option>
                  <option value="Tirupati">Tirupati</option>
                  <option value="Warangal">Warangal</option>
                  <option value="Kurnool">Kurnool</option>
                  <option value="Kakinada">Kakinada</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Videos Found (0 = Creates Demand Gap)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={simResultsCount}
                  onChange={(e) => setSimResultsCount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Log Search Query
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
