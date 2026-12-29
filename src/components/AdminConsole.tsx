import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Flame,
  MapPin,
  Compass,
  BarChart2,
  Activity,
  Sparkles,
  Download,
  Copy,
  Check,
  Send,
  AlertTriangle,
  Layers,
  Globe,
  Tv,
  Eye,
  RefreshCw,
  Filter,
  X,
  ChevronRight,
  ArrowUpRight,
  FileText,
  CheckCircle2,
  Clock,
  Users,
  ShieldCheck,
  Zap,
  Play,
  Maximize2,
  Radio,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { Channel, Video } from '../types';
import {
  SearchQueryItem,
  SearchCategory,
  getStoredSearchQueries,
  saveStoredSearchQueries,
  trackSearchQuery,
  CATEGORY_COLORS,
} from '../services/searchAnalyticsService';
import {
  RegionalSearchDemand,
  ContentOpportunityStory,
  InterestTrendPoint,
  CategoryInterestShare,
  DispatchedStoryAssignment,
  INITIAL_REGIONAL_DEMANDS,
  INITIAL_CREATOR_OPPORTUNITIES,
  HOURLY_INTEREST_CURVE,
  DAILY_INTEREST_TRENDS,
  getStoredRegionalDemands,
  saveStoredRegionalDemands,
  getStoredStoryAssignments,
  dispatchStoryToCreator,
  generateNewsroomEditorialBrief,
  exportRegionalDemandsCSV,
  syncRegionalDemandsToFirestore,
} from '../services/regionalDemandService';

interface AdminConsoleProps {
  currentUser?: any;
  channels?: Channel[];
  videos?: Video[];
  onNavigate?: (section: any) => void;
  onUpdateGlobalSettings?: (settings: any) => void;
}

type DashboardTab = 'summary' | 'queries' | 'trends' | 'regions' | 'opportunities';
type TimeframeFilter = '24h' | '7d' | '30d' | 'all';

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  currentUser,
  channels = [],
  videos = [],
  onNavigate,
}) => {
  // Navigation & Filtering State
  const [activeTab, setActiveTab] = useState<DashboardTab>('summary');
  const [timeframe, setTimeframe] = useState<TimeframeFilter>('24h');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('all');

  // Core Datasets State
  const [queries, setQueries] = useState<SearchQueryItem[]>(() => getStoredSearchQueries());
  const [regionalDemands, setRegionalDemands] = useState<RegionalSearchDemand[]>(() => getStoredRegionalDemands());
  const [opportunities, setOpportunities] = useState<ContentOpportunityStory[]>(INITIAL_CREATOR_OPPORTUNITIES);
  const [storyAssignments, setStoryAssignments] = useState<DispatchedStoryAssignment[]>(() => getStoredStoryAssignments());

  // Interactive Modals State
  const [selectedRegion, setSelectedRegion] = useState<RegionalSearchDemand | null>(null);
  const [dispatchModalStory, setDispatchModalStory] = useState<{ query: string; region: string; category: string } | null>(null);
  const [selectedChannelId, setSelectedChannelId] = useState<string>(channels[0]?.id || 'ch-home');
  const [dispatchNotes, setDispatchNotes] = useState<string>('');
  const [isSimulateOpen, setIsSimulateOpen] = useState<boolean>(false);
  const [simQueryInput, setSimQueryInput] = useState<string>('');
  const [simRegionInput, setSimRegionInput] = useState<string>('West Godavari');
  const [simCategoryInput, setSimCategoryInput] = useState<SearchCategory>('Agriculture');

  // Feedback State
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Listen to search events across the app in real time
  useEffect(() => {
    const handleAnalyticsUpdate = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setQueries(e.detail);
      } else {
        setQueries(getStoredSearchQueries());
      }
    };

    const handleRegionalUpdate = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setRegionalDemands(e.detail);
      } else {
        setRegionalDemands(getStoredRegionalDemands());
      }
    };

    const handleStoryDispatched = (e: any) => {
      setStoryAssignments(getStoredStoryAssignments());
    };

    window.addEventListener('videx_search_analytics_updated', handleAnalyticsUpdate);
    window.addEventListener('videx_recent_searches_updated', handleAnalyticsUpdate);
    window.addEventListener('videx_regional_demands_updated', handleRegionalUpdate);
    window.addEventListener('videx_story_dispatched', handleStoryDispatched);

    // Initial silent sync to Firestore for persistence
    syncRegionalDemandsToFirestore(getStoredRegionalDemands()).catch(() => {});

    return () => {
      window.removeEventListener('videx_search_analytics_updated', handleAnalyticsUpdate);
      window.removeEventListener('videx_recent_searches_updated', handleAnalyticsUpdate);
      window.removeEventListener('videx_regional_demands_updated', handleRegionalUpdate);
      window.removeEventListener('videx_story_dispatched', handleStoryDispatched);
    };
  }, []);

  // Filtered queries based on search text and category
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      const matchesText = !searchFilter.trim() || q.query.toLowerCase().includes(searchFilter.toLowerCase()) || q.topOriginDistrict.toLowerCase().includes(searchFilter.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory;
      return matchesText && matchesCategory;
    });
  }, [queries, searchFilter, selectedCategory]);

  // Filtered regional demands
  const filteredRegions = useMemo(() => {
    return regionalDemands.filter((r) => {
      const matchesState = selectedStateFilter === 'all' || r.state === selectedStateFilter;
      const matchesText = !searchFilter.trim() || r.regionName.toLowerCase().includes(searchFilter.toLowerCase()) || r.topQueries.some(q => q.toLowerCase().includes(searchFilter.toLowerCase()));
      return matchesState && matchesText;
    });
  }, [regionalDemands, selectedStateFilter, searchFilter]);

  // Top metric calculations
  const totalSearches = useMemo(() => {
    return regionalDemands.reduce((sum, r) => sum + r.totalSearches, 0);
  }, [regionalDemands]);

  const topSurgingQuery = useMemo(() => {
    if (queries.length === 0) return null;
    return [...queries].sort((a, b) => b.trendChange - a.trendChange)[0];
  }, [queries]);

  const highestDemandRegion = useMemo(() => {
    if (regionalDemands.length === 0) return null;
    return [...regionalDemands].sort((a, b) => b.intensityScore - a.intensityScore)[0];
  }, [regionalDemands]);

  const zeroResultGaps = useMemo(() => {
    return queries.filter((q) => q.resultsCount === 0);
  }, [queries]);

  // Category shares calculation
  const categoryShares: CategoryInterestShare[] = useMemo(() => {
    const counts: Record<string, number> = {};
    let total = 0;

    queries.forEach((q) => {
      counts[q.category] = (counts[q.category] || 0) + q.count;
      total += q.count;
    });

    return Object.entries(counts).map(([cat, count]) => ({
      category: cat as SearchCategory,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: CATEGORY_COLORS[cat as SearchCategory] || '#71717a',
      growthRate: Math.floor(Math.random() * 40) + 10,
    })).sort((a, b) => b.count - a.count);
  }, [queries]);

  // Trend data by timeframe
  const currentTrendPoints: InterestTrendPoint[] = useMemo(() => {
    return timeframe === '24h' ? HOURLY_INTEREST_CURVE : DAILY_INTEREST_TRENDS;
  }, [timeframe]);

  // Handlers
  const handleCopyBrief = () => {
    const brief = generateNewsroomEditorialBrief(regionalDemands, queries, opportunities);
    navigator.clipboard.writeText(brief);
    setIsCopied(true);
    showToast('✓ Newsroom Editorial Intelligence Brief copied to clipboard!');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleExportCSV = () => {
    exportRegionalDemandsCSV(regionalDemands);
    showToast('✓ Regional News Demand Summary exported (CSV downloaded)');
  };

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setQueries(getStoredSearchQueries());
      setRegionalDemands(getStoredRegionalDemands());
      setIsRefreshing(false);
      showToast('✓ Telemetry metrics re-synchronized with station telemetry database');
    }, 600);
  };

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchModalStory) return;

    const assignedChannel = channels.find(c => c.id === selectedChannelId) || { name: 'Tadepalligudem' };

    dispatchStoryToCreator({
      query: dispatchModalStory.query,
      region: dispatchModalStory.region,
      category: dispatchModalStory.category,
      assignedChannelId: selectedChannelId,
      assignedChannelName: assignedChannel.name,
      assigneeNotes: dispatchNotes.trim() || 'Cover urgent regional citizen demand with verified ground footage.',
      priority: 'P0 Critical',
    });

    showToast(`✓ Story dispatched to "${assignedChannel.name}" news desk!`);
    setDispatchModalStory(null);
    setDispatchNotes('');
  };

  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simQueryInput.trim()) return;

    await trackSearchQuery(simQueryInput.trim(), 0, simRegionInput);

    // Bump the region's total search count and intensity
    const current = getStoredRegionalDemands();
    const targetIdx = current.findIndex(r => r.regionName.toLowerCase().includes(simRegionInput.toLowerCase()));
    if (targetIdx >= 0) {
      current[targetIdx].totalSearches += 1;
      current[targetIdx].intensityScore = Math.min(100, current[targetIdx].intensityScore + 1);
      saveStoredRegionalDemands(current);
      setRegionalDemands([...current]);
    }

    setQueries(getStoredSearchQueries());
    setIsSimulateOpen(false);
    setSimQueryInput('');
    showToast(`✓ Simulated search query "${simQueryInput}" recorded for ${simRegionInput}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8 animate-in fade-in duration-300">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-2xl border border-zinc-800 dark:border-zinc-200 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EXECUTIVE HEADER & TELEMETRY CONTROLS */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-br from-zinc-900 via-zinc-950 to-black rounded-3xl p-6 sm:p-8 text-white border border-zinc-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                Live Citizen Telemetry
              </span>
              <span className="px-3 py-1 rounded-full bg-zinc-800/90 text-zinc-300 border border-zinc-700 text-[11px] font-mono font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Firestore DB: ai-studio-videxnews2
              </span>
              <span className="text-zinc-400 text-xs flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Real-time 30s polling
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Regional News Demand & Search Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl">
              Understand what citizens across Andhra Pradesh and Telangana are actively searching for. Identify unmet story demands, uncover geographic content deficits, and dispatch reporters to ground opportunities.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Timeframe Selector */}
            <div className="flex rounded-xl bg-zinc-800/90 p-1 border border-zinc-700">
              {(['24h', '7d', '30d', 'all'] as TimeframeFilter[]).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    timeframe === tf
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tf === '24h' ? '24 Hours' : tf === '7d' ? '7 Days' : tf === '30d' ? '30 Days' : 'All Time'}
                </button>
              ))}
            </div>

            <button
              onClick={handleCopyBrief}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center gap-2 border border-zinc-700 transition-all cursor-pointer shadow-xs active:scale-95"
              title="Copy editorial brief for newsroom dispatch"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Copied Brief' : 'Newsroom Brief'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold flex items-center gap-2 border border-zinc-700 transition-all cursor-pointer shadow-xs active:scale-95"
              title="Download full demand report as CSV"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => setIsSimulateOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-extrabold flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Simulate Search</span>
            </button>

            <button
              onClick={handleManualRefresh}
              className={`p-2.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition-all cursor-pointer ${
                isRefreshing ? 'animate-spin text-red-400' : ''
              }`}
              title="Refresh telemetry"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4 EXECUTIVE KPI METRIC CARDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Searches */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Citizen Searches Tracked
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Search className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              {totalSearches.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% velocity surge ({timeframe})</span>
            </div>
          </div>
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: '78%' }} />
          </div>
        </div>

        {/* Metric 2: Top Surging Query */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              #1 Breakout Query
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-base sm:text-lg font-black text-zinc-900 dark:text-white tracking-tight line-clamp-1" title={topSurgingQuery?.query}>
              "{topSurgingQuery?.query || 'Amaravati drone summit 2026'}"
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              <span className="font-bold text-red-600 dark:text-red-400">
                +{topSurgingQuery?.trendChange || 68.4}% Surge
              </span>
              <span>•</span>
              <span className="font-mono">{topSurgingQuery?.count.toLocaleString('en-IN') || '48,250'} hits</span>
            </div>
          </div>
          <div className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
            <MapPin className="w-3 h-3 text-red-500" />
            <span>Origin: {topSurgingQuery?.topOriginDistrict || 'Guntur / Amaravati'}</span>
          </div>
        </div>

        {/* Metric 3: Peak Demand Region */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Highest Regional Demand
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-lg font-black text-zinc-900 dark:text-white tracking-tight">
              {highestDemandRegion?.regionName.split('(')[0].trim() || 'West Godavari'}
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400 mt-1">
              <Zap className="w-3.5 h-3.5" />
              <span>{highestDemandRegion?.intensityScore || 96}/100 Intensity Score</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Demand Multiplier:</span>
            <span className="font-bold text-red-600 dark:text-red-400">{highestDemandRegion?.demandSurgeMultiplier || 4.8}x Surge</span>
          </div>
        </div>

        {/* Metric 4: Creator Demand Gaps */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Unmet Content Gaps
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              {zeroResultGaps.length} Priority Topics
            </div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-1">
              Searches with 0 video results published
            </div>
          </div>
          <button
            onClick={() => setActiveTab('opportunities')}
            className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer pt-0.5"
          >
            <span>View Creator Opportunities</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DASHBOARD TAB NAVIGATION BAR */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-zinc-200 dark:border-zinc-800 hide-scrollbar">
        {[
          { id: 'summary', label: 'Executive Summary', icon: Sparkles },
          { id: 'queries', label: 'Top Search Queries', icon: Search, badge: `${filteredQueries.length}` },
          { id: 'trends', label: 'User Interest Trends', icon: TrendingUp },
          { id: 'regions', label: 'Geographical Search Intensity', icon: MapPin, badge: `${regionalDemands.length} Regions` },
          { id: 'opportunities', label: 'Creator Opportunities & Dispatch', icon: FileText, badge: `${opportunities.length}` },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as DashboardTab)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isActive
                    ? 'bg-red-600 text-white'
                    : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: EXECUTIVE SUMMARY (COMBINED INTELLIGENCE) */}
      {/* ========================================================================= */}
      {activeTab === 'summary' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Top Row: Mini Charts & Regional Highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 2 Cols: Interest Trend Curve */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-red-600" />
                    <span>Real-Time Citizen Search Velocity</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Search query volume and unique citizen engagement {timeframe === '24h' ? 'throughout today' : 'over the past week'}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-red-600 dark:text-red-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    <span>Search Volume</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-bold text-blue-600 dark:text-blue-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    <span>Unique Citizens</span>
                  </span>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={currentTrendPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSearches" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="timeLabel" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')}`, '']}
                    />
                    <Area type="monotone" dataKey="searches" stroke="#ef4444" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSearches)" name="Searches" />
                    <Area type="monotone" dataKey="uniqueCitizens" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" name="Unique Citizens" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 1 Col: Category Demand Breakdown */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-emerald-600" />
                  <span>Category Demand Share</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Citizen interest distribution across news verticals
                </p>
              </div>

              <div className="space-y-3.5 my-auto">
                {categoryShares.slice(0, 5).map((share) => (
                  <div key={share.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: share.color }} />
                        {share.category}
                      </span>
                      <span className="font-mono text-zinc-500 dark:text-zinc-400 font-bold">
                        {share.percentage}% ({share.count.toLocaleString('en-IN')})
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${share.percentage}%`, backgroundColor: share.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setActiveTab('trends')}
                className="w-full py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>View Full Trends Analysis</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Middle Row: Geographical Intensity Cards (Top 3 Demands) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-zinc-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-red-600" />
                  <span>Top Regional News Demands (Geographical Intensity)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Districts with highest citizen search density and greatest creator coverage deficit
                </p>
              </div>
              <button
                onClick={() => setActiveTab('regions')}
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>All {regionalDemands.length} Regions</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {regionalDemands.slice(0, 3).map((region, idx) => (
                <div
                  key={region.id}
                  onClick={() => setSelectedRegion(region)}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer space-y-4 relative overflow-hidden group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 font-black text-xs flex items-center justify-center">
                          #{idx + 1}
                        </span>
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">{region.districtCode} • {region.state}</span>
                      </div>
                      <h4 className="text-base font-extrabold text-zinc-900 dark:text-white mt-1 group-hover:text-red-600 transition-colors">
                        {region.regionName}
                      </h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 font-mono text-xs font-extrabold">
                      {region.intensityScore}% Intensity
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>Creator Coverage Deficit:</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        Only {region.creatorCoverageScore}% covered
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full"
                        style={{ width: `${100 - region.creatorCoverageScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                      Demanded Citizen Queries:
                    </span>
                    <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                      {region.topQueries.slice(0, 2).map((q, qIdx) => (
                        <li key={qIdx} className="flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                          <span className="truncate">"{q}"</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-bold text-red-600 dark:text-red-400">
                    <span>Inspect Regional Demand</span>
                    <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Row: Quick Top 5 Queries Table preview */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Search className="w-4 h-4 text-red-600" />
                  <span>Top Searched Topics Across the Platform</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Real-time ranking of keywords with highest search volume and citizen demand
                </p>
              </div>
              <button
                onClick={() => setActiveTab('queries')}
                className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Query Database</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-100 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950/70 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">Rank</th>
                    <th className="py-3 px-4">Search Query</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Search Volume</th>
                    <th className="py-3 px-4 text-center">Trend Velocity</th>
                    <th className="py-3 px-4">Top Origin District</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                  {queries.slice(0, 5).map((q, idx) => (
                    <tr key={q.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-850/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-center text-zinc-500">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4 font-bold text-zinc-900 dark:text-white">
                        "{q.query}"
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-[11px]">
                          {q.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-zinc-900 dark:text-white">
                        {q.count.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        +{q.trendChange}%
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-300 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                        <span className="truncate max-w-[140px]">{q.topOriginDistrict}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {q.resultsCount === 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10.5px] font-bold">
                            ⚠️ 0 Videos (Gap)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-bold">
                            {q.resultsCount} Videos
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setDispatchModalStory({ query: q.query, region: q.topOriginDistrict, category: q.category })}
                          className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] transition-all cursor-pointer shadow-2xs"
                        >
                          Dispatch Story
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TOP SEARCH QUERIES */}
      {/* ========================================================================= */}
      {activeTab === 'queries' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter search queries or districts..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {['all', 'District News', 'Agriculture', 'Technology', 'Weather & Alerts', 'Jobs & Education', 'Infrastructure', 'Politics'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {cat === 'all' ? 'All Verticals' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Full Queries Table */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Showing <strong>{filteredQueries.length}</strong> top searched topics by citizens</span>
              <span className="font-mono">Ranked by overall search volume</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950/80 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-3.5 px-4 w-14 text-center">Rank</th>
                    <th className="py-3.5 px-4">Search Term & Citizen Query</th>
                    <th className="py-3.5 px-4">News Vertical</th>
                    <th className="py-3.5 px-4 text-right">Search Volume</th>
                    <th className="py-3.5 px-4 text-center">Trend Surge</th>
                    <th className="py-3.5 px-4 text-center">CTR %</th>
                    <th className="py-3.5 px-4 text-center">Content Availability</th>
                    <th className="py-3.5 px-4">Top Origin District</th>
                    <th className="py-3.5 px-4 text-right">Newsroom Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                  {filteredQueries.map((q, idx) => (
                    <tr key={q.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-850/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-center text-zinc-500">
                        #{idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-zinc-900 dark:text-white text-sm">
                          "{q.query}"
                        </div>
                        <div className="text-[11px] text-zinc-400 flex items-center gap-2 mt-0.5">
                          <span>{q.uniqueUsers.toLocaleString('en-IN')} unique citizens</span>
                          <span>•</span>
                          <span>{q.lastSearchedAt}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs">
                          {q.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-black text-sm text-zinc-900 dark:text-white">
                        {q.count.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${
                          q.trendChange > 50
                            ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}>
                          +{q.trendChange}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-zinc-700 dark:text-zinc-300">
                        {q.ctr}%
                      </td>
                      <td className="py-3 px-4 text-center">
                        {q.resultsCount === 0 ? (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-black">
                            ⚠️ Zero Videos (Opportunity)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-semibold">
                            {q.resultsCount} Videos Found
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-300">
                        <div className="flex items-center gap-1 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <span>{q.topOriginDistrict}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setDispatchModalStory({ query: q.query, region: q.topOriginDistrict, category: q.category })}
                          className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 ml-auto"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: USER INTEREST TRENDS */}
      {/* ========================================================================= */}
      {activeTab === 'trends' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Hourly/Daily Area Chart */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-red-600" />
                  <span>Citizen Search Curves ({timeframe === '24h' ? '24 Hours' : 'Past 7 Days'})</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Visualizes time-of-day demand spikes (6-9 AM morning civic bulletins, 7-10 PM prime time)
                </p>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={currentTrendPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="timeLabel" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')} Searches`, 'Demand']}
                    />
                    <Area type="monotone" dataKey="searches" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#curveFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Category Bar Chart */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-emerald-600" />
                  <span>Search Volume by News Vertical</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Breakdown of citizen interest across governance, infrastructure, and regional agriculture
                </p>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryShares} margin={{ top: 10, right: 10, left: -20, bottom: 35 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="category" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} angle={-25} textAnchor="end" interval={0} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')} Searches`, 'Volume']}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {categoryShares.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Deep Interest Vertical Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categoryShares.map((cat) => (
              <div
                key={cat.category}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">{cat.category}</h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    +{cat.growthRate}%
                  </span>
                </div>
                <div className="text-2xl font-black text-zinc-900 dark:text-white">
                  {cat.count.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-zinc-500">
                  Represents <strong>{cat.percentage}%</strong> of platform search interest
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: GEOGRAPHICAL SEARCH INTENSITY (REGIONAL NEWS DEMANDS) */}
      {/* ========================================================================= */}
      {activeTab === 'regions' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* State Filter Buttons */}
          <div className="flex items-center justify-between flex-wrap gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-500">Filter Region:</span>
              {['all', 'Andhra Pradesh', 'Telangana', 'National Desk'].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedStateFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedStateFilter === st
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {st === 'all' ? 'All Bureaus' : st}
                </button>
              ))}
            </div>

            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              Displaying {filteredRegions.length} Administrative Bureaus
            </div>
          </div>

          {/* Interactive Visual Regional Grid Map & Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRegions.map((region, idx) => (
              <div
                key={region.id}
                onClick={() => setSelectedRegion(region)}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer space-y-5 flex flex-col justify-between group relative overflow-hidden"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[11px] font-bold">
                          {region.districtCode}
                        </span>
                        <span className="text-xs font-semibold text-zinc-500">{region.state}</span>
                      </div>
                      <h4 className="text-lg font-black text-zinc-900 dark:text-white mt-1 group-hover:text-red-600 transition-colors">
                        {region.regionName}
                      </h4>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-xl bg-red-600 text-white font-mono text-xs font-extrabold shadow-sm block">
                        {region.intensityScore}%
                      </span>
                      <span className="text-[10px] uppercase font-bold text-red-500 tracking-wider mt-0.5 block">
                        {region.demandLevel}
                      </span>
                    </div>
                  </div>

                  {/* Intensity & Deficit Progress Meters */}
                  <div className="space-y-2 pt-1">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                        <span>Search Intensity Index:</span>
                        <span className="font-mono font-bold text-zinc-900 dark:text-white">{region.intensityScore} / 100</span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 rounded-full"
                          style={{ width: `${region.intensityScore}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                        <span>Creator Content Coverage:</span>
                        <span className={`font-mono font-bold ${
                          region.creatorCoverageScore < 40 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {region.creatorCoverageScore}% ({region.creatorCoverageScore < 40 ? 'High Deficit' : 'Balanced'})
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            region.creatorCoverageScore < 40 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${region.creatorCoverageScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Top Demanded Queries */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                      Citizen Search Demands:
                    </span>
                    <ul className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                      {region.topQueries.slice(0, 3).map((query, qIdx) => (
                        <li key={qIdx} className="flex items-center gap-1.5 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                          <span className="truncate">"{query}"</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                  <div className="text-xs text-zinc-500">
                    <strong>{region.totalSearches.toLocaleString('en-IN')}</strong> searches ({region.demandSurgeMultiplier}x surge)
                  </div>
                  <span className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Inspect <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: CREATOR OPPORTUNITIES & STORY DISPATCH */}
      {/* ========================================================================= */}
      {activeTab === 'opportunities' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-5 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-red-500/10 rounded-3xl border border-amber-300/40 dark:border-amber-900/40 flex items-start gap-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
              <Zap className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                Content Creator Action Center: High-Demand News Stories
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                These topics represent massive citizen search spikes with low or zero existing video content. Creating and broadcasting videos on these exact topics guarantees immediate audience discovery and viewer retention.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className={`px-2.5 py-1 rounded-xl text-xs font-black uppercase tracking-wider ${
                      opp.priority === 'P0 Critical'
                        ? 'bg-red-600 text-white'
                        : opp.priority === 'P1 High'
                        ? 'bg-amber-600 text-white'
                        : 'bg-blue-600 text-white'
                    }`}>
                      {opp.priority}
                    </span>
                    <span className="font-mono text-xs font-bold text-zinc-500 dark:text-zinc-400">
                      {opp.searchVolume.toLocaleString('en-IN')} searches (+{opp.growthRate}%)
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-zinc-900 dark:text-white leading-snug">
                    "{opp.title}"
                  </h4>

                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="px-2.5 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                      {opp.category}
                    </span>
                    <span className="flex items-center gap-1 text-zinc-500 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      {opp.region}
                    </span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">
                      {opp.videosAvailable === 0 ? '⚠️ 0 Existing Videos' : `${opp.videosAvailable} Existing Videos`}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-100 dark:border-zinc-800/80 space-y-1.5 text-xs">
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 block">
                      Recommended Editorial Angle:
                    </span>
                    <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {opp.recommendedAngle}
                    </p>
                    <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-500 flex-wrap gap-2">
                      <span>Suggested Format: <strong>{opp.suggestedFormat}</strong></span>
                      <span>Target Length: <strong>{opp.suggestedDuration}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {opp.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-[10.5px] px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => setDispatchModalStory({ query: opp.title, region: opp.region, category: opp.category })}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch to Newsroom</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* History of Dispatched Stories */}
          {storyAssignments.length > 0 && (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-xs space-y-4">
              <h4 className="text-base font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Recently Dispatched Newsroom Assignments</span>
              </h4>

              <div className="space-y-2">
                {storyAssignments.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs flex-wrap gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-zinc-900 dark:text-white">"{item.query}"</div>
                      <div className="text-[11px] text-zinc-500">
                        Assigned to <strong>{item.assignedChannelName || 'Tadepalligudem'}</strong> • {item.dispatchedAt}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold uppercase text-[10px]">
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* REGIONAL DRILLDOWN MODAL */}
      {/* ========================================================================= */}
      {selectedRegion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedRegion(null)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white leading-tight">
                    {selectedRegion.regionName}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Administrative Bureau • {selectedRegion.state} • {selectedRegion.populationCovered}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRegion(null)}
                className="p-2 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Intensity Metrics Matrix */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                <span className="text-[10.5px] uppercase font-bold text-zinc-400 block">Search Intensity</span>
                <span className="text-xl font-black text-red-600 dark:text-red-400">{selectedRegion.intensityScore}%</span>
              </div>
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                <span className="text-[10.5px] uppercase font-bold text-zinc-400 block">Demand Surge</span>
                <span className="text-xl font-black text-amber-600 dark:text-amber-400">{selectedRegion.demandSurgeMultiplier}x</span>
              </div>
              <div className="p-3.5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                <span className="text-[10.5px] uppercase font-bold text-zinc-400 block">Creator Coverage</span>
                <span className="text-xl font-black text-blue-600 dark:text-blue-400">{selectedRegion.creatorCoverageScore}%</span>
              </div>
            </div>

            {/* Top Demanded Citizen Queries */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">
                Top Citizen Search Queries in this District:
              </h4>
              <div className="space-y-1.5">
                {selectedRegion.topQueries.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-100 dark:border-zinc-700/60 flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-zinc-800 dark:text-zinc-200">"{q}"</span>
                    <button
                      onClick={() => {
                        setDispatchModalStory({ query: q, region: selectedRegion.regionName, category: selectedRegion.primaryCategory });
                        setSelectedRegion(null);
                      }}
                      className="text-red-600 dark:text-red-400 font-bold hover:underline cursor-pointer"
                    >
                      Assign Story
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Editorial Angles */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-white">
                Suggested Content Angles for Field Reporters:
              </h4>
              <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-300">
                {selectedRegion.suggestedStoryAngles.map((angle, aIdx) => (
                  <li key={aIdx} className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-start gap-2">
                    <span className="font-bold text-amber-600 dark:text-amber-400 shrink-0">#{aIdx + 1}</span>
                    <span>{angle}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modal Actions */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <span className="text-xs text-zinc-400">
                {selectedRegion.activeReportersCount} Active Reporters • {selectedRegion.videoCount} Published Videos
              </span>
              <button
                onClick={() => {
                  setDispatchModalStory({
                    query: selectedRegion.topQueries[0] || selectedRegion.regionName,
                    region: selectedRegion.regionName,
                    category: selectedRegion.primaryCategory,
                  });
                  setSelectedRegion(null);
                }}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Story Assignment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* STORY DISPATCH ASSIGNMENT MODAL */}
      {/* ========================================================================= */}
      {dispatchModalStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setDispatchModalStory(null)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-zinc-900 dark:text-white space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-red-600" />
                <h3 className="font-extrabold text-lg text-zinc-900 dark:text-white">
                  Dispatch Story to Newsroom
                </h3>
              </div>
              <button
                onClick={() => setDispatchModalStory(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Story Title / Demanded Query
                </label>
                <input
                  type="text"
                  required
                  value={dispatchModalStory.query}
                  onChange={(e) => setDispatchModalStory({ ...dispatchModalStory, query: e.target.value })}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                    Target Region / District
                  </label>
                  <input
                    type="text"
                    required
                    value={dispatchModalStory.region}
                    onChange={(e) => setDispatchModalStory({ ...dispatchModalStory, region: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                    News Vertical
                  </label>
                  <input
                    type="text"
                    required
                    value={dispatchModalStory.category}
                    onChange={(e) => setDispatchModalStory({ ...dispatchModalStory, category: e.target.value })}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Assign to Channel / Station Bureau
                </label>
                <select
                  value={selectedChannelId}
                  onChange={(e) => setSelectedChannelId(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium text-xs"
                >
                  {channels.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.handle || '@channel'})
                    </option>
                  ))}
                  <option value="ch-westgodavari">Tadepalligudem Bureau (@tadepalligudem)</option>
                  <option value="ch-amaravati">Amaravati Capital Desk (@amaravati)</option>
                  <option value="ch-visakhapatnam">Visakhapatnam Coastal Hub (@visakhapatnam)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Editorial Notes & Angle Guidelines
                </label>
                <textarea
                  rows={3}
                  value={dispatchNotes}
                  onChange={(e) => setDispatchNotes(e.target.value)}
                  placeholder="e.g. Conduct ground interviews with local farmers, inspect municipal drainage canals..."
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDispatchModalStory(null)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Confirm Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SIMULATE SEARCH QUERY MODAL */}
      {/* ========================================================================= */}
      {isSimulateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsSimulateOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-zinc-900 dark:text-white space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-lg text-zinc-900 dark:text-white">
                  Simulate Citizen Search Query
                </h3>
              </div>
              <button
                onClick={() => setIsSimulateOpen(false)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Test how new citizen searches dynamically impact regional demand intensity and telemetry rankings in real time.
            </p>

            <form onSubmit={handleSimulateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Citizen Search Term
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bhimavaram college admissions 2026"
                  value={simQueryInput}
                  onChange={(e) => setSimQueryInput(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Origin Region / District
                </label>
                <select
                  value={simRegionInput}
                  onChange={(e) => setSimRegionInput(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                >
                  <option value="West Godavari">West Godavari (Bhimavaram & Eluru)</option>
                  <option value="Amaravati">Amaravati & Vijayawada</option>
                  <option value="Visakhapatnam">Visakhapatnam</option>
                  <option value="East Godavari">East Godavari & Konaseema</option>
                  <option value="Hyderabad">Hyderabad & Cyberabad</option>
                  <option value="Rayalaseema">Rayalaseema (Tirupati & Kurnool)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  News Category
                </label>
                <select
                  value={simCategoryInput}
                  onChange={(e) => setSimCategoryInput(e.target.value as SearchCategory)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl font-medium"
                >
                  <option value="District News">District News</option>
                  <option value="Agriculture">Agriculture</option>
                  <option value="Technology">Technology</option>
                  <option value="Weather & Alerts">Weather & Alerts</option>
                  <option value="Jobs & Education">Jobs & Education</option>
                  <option value="Infrastructure">Infrastructure</option>
                  <option value="Politics">Politics</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsSimulateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Simulate Query
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
