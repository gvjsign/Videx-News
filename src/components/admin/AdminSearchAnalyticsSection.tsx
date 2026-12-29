import React, { useState, useEffect, useMemo } from 'react';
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
} from 'recharts';
import {
  Search,
  TrendingUp,
  TrendingDown,
  Flame,
  Download,
  RotateCcw,
  Sparkles,
  Filter,
  BarChart2,
  AlertTriangle,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Plus,
  ArrowUpRight,
  Activity,
  Layers,
  X,
  Compass,
  FileText,
  PlayCircle,
  Eye,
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

interface AdminSearchAnalyticsSectionProps {
  onPerformSearch?: (query: string) => void;
  onNavigate?: (page: string) => void;
}

type TimeframeOption = '24h' | '7d' | '30d' | 'all';
type ViewMode = 'table' | 'charts' | 'gaps' | 'districts';

export const AdminSearchAnalyticsSection: React.FC<AdminSearchAnalyticsSectionProps> = ({
  onPerformSearch,
  onNavigate,
}) => {
  const [queries, setQueries] = useState<SearchQueryItem[]>(() => getStoredSearchQueries());
  const [filterText, setFilterText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeframeOption>('7d');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New query simulation modal
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simQuery, setSimQuery] = useState('');
  const [simCategory, setSimCategory] = useState<SearchCategory>('District News');
  const [simDistrict, setSimDistrict] = useState('Visakhapatnam');
  const [simResultsCount, setSimResultsCount] = useState<number>(12);

  // Assignment Modal for Demand Gaps
  const [assignedQuery, setAssignedQuery] = useState<SearchQueryItem | null>(null);
  const [assigneeNotes, setAssigneeNotes] = useState('');
  const [assignToast, setAssignToast] = useState(false);

  // Listen for real-time query updates
  useEffect(() => {
    const handleUpdate = (e: any) => {
      if (e.detail) {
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

  // Filtered queries based on search and category
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      const matchesText =
        filterText.trim() === '' ||
        q.query.toLowerCase().includes(filterText.toLowerCase()) ||
        q.topOriginDistrict.toLowerCase().includes(filterText.toLowerCase()) ||
        q.category.toLowerCase().includes(filterText.toLowerCase());

      const matchesCat = selectedCategory === 'all' || q.category === selectedCategory;

      return matchesText && matchesCat;
    });
  }, [queries, filterText, selectedCategory]);

  // Key performance metrics
  const metrics = useMemo(() => {
    const totalVolume = queries.reduce((acc, q) => acc + q.count, 0);
    const uniqueTerms = queries.length;
    const zeroResultsQueries = queries.filter((q) => q.resultsCount === 0);
    const zeroResultVolume = zeroResultsQueries.reduce((acc, q) => acc + q.count, 0);
    const zeroResultRate = totalVolume > 0 ? ((zeroResultVolume / totalVolume) * 100).toFixed(1) : '0.0';
    
    // Average CTR across queries that have results
    const queriesWithResults = queries.filter((q) => q.resultsCount > 0);
    const avgCtr =
      queriesWithResults.length > 0
        ? (queriesWithResults.reduce((acc, q) => acc + q.ctr, 0) / queriesWithResults.length).toFixed(1)
        : '0.0';

    const surgingCount = queries.filter((q) => q.isSurging || q.trendChange >= 40).length;

    return {
      totalVolume,
      uniqueTerms,
      zeroResultRate,
      avgCtr,
      surgingCount,
      demandGapsCount: zeroResultsQueries.length,
    };
  }, [queries]);

  // Category distribution data for bar chart
  const categoryData = useMemo(() => {
    const map = new Map<SearchCategory, number>();
    queries.forEach((q) => {
      map.set(q.category, (map.get(q.category) || 0) + q.count);
    });

    return Array.from(map.entries())
      .map(([cat, count]) => ({
        category: cat,
        count,
        fill: CATEGORY_COLORS[cat] || '#64748b',
      }))
      .sort((a, b) => b.count - a.count);
  }, [queries]);

  // Zero-Result Demand Gaps
  const demandGapQueries = useMemo(() => {
    return queries.filter((q) => q.resultsCount === 0).sort((a, b) => b.count - a.count);
  }, [queries]);

  // Queries grouped by District
  const districtGroups = useMemo(() => {
    const map = new Map<string, SearchQueryItem[]>();
    queries.forEach((q) => {
      const dist = q.topOriginDistrict || 'General AP';
      if (!map.has(dist)) map.set(dist, []);
      map.get(dist)!.push(q);
    });
    return Array.from(map.entries()).sort((a, b) => {
      const sumA = a[1].reduce((sum, item) => sum + item.count, 0);
      const sumB = b[1].reduce((sum, item) => sum + item.count, 0);
      return sumB - sumA;
    });
  }, [queries]);

  // Top Search Terms for bar chart
  const topTermsData = useMemo(() => {
    return [...queries]
      .sort((a, b) => b.count - a.count)
      .slice(0, 12)
      .map((q) => ({
        term: q.query.length > 22 ? q.query.substring(0, 20) + '...' : q.query,
        fullTerm: q.query,
        count: q.count,
        fill: CATEGORY_COLORS[q.category] || '#64748b',
      }));
  }, [queries]);

  // Handle copying a query to clipboard
  const handleCopyQuery = (q: SearchQueryItem) => {
    navigator.clipboard.writeText(q.query);
    setCopiedId(q.id);
    showToast(`Copied search query: "${q.query}"`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Handle testing/launching a search query
  const handleTestSearch = (searchTerm: string) => {
    if (onPerformSearch) {
      onPerformSearch(searchTerm);
    } else if (onNavigate) {
      onNavigate('home');
    }
    showToast(`Navigating to search for: "${searchTerm}"`);
  };

  // Handle submitting a simulated query
  const handleSimulateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simQuery.trim()) return;

    await trackSearchQuery(simQuery.trim(), simResultsCount, simDistrict);
    setQueries(getStoredSearchQueries());
    setIsSimulateModalOpen(false);
    showToast(`Logged search query: "${simQuery.trim()}" (${simResultsCount} results)`);
    setSimQuery('');
  };

  // Handle assigning story from demand gap
  const handleAssignStory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedQuery) return;
    setAssignToast(true);
    setTimeout(() => {
      setAssignToast(false);
      setAssignedQuery(null);
      setAssigneeNotes('');
      showToast(`Coverage assigned for "${assignedQuery.query}" to ${assignedQuery.topOriginDistrict} reporter desk`);
    }, 1200);
  };

  // Categories list
  const allCategories: Array<{ id: string; label: string }> = [
    { id: 'all', label: 'All Categories' },
    { id: 'District News', label: 'District News' },
    { id: 'Politics', label: 'Politics' },
    { id: 'Agriculture', label: 'Agriculture' },
    { id: 'Infrastructure', label: 'Infrastructure' },
    { id: 'Jobs & Education', label: 'Jobs & Education' },
    { id: 'Weather & Alerts', label: 'Weather & Alerts' },
    { id: 'Crime & Safety', label: 'Crime & Safety' },
    { id: 'Technology', label: 'Technology' },
  ];

  return (
    <div id="search-query-analytics" className="space-y-6 pt-4">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 dark:border-zinc-200 text-xs font-bold animate-in fade-in slide-in-from-bottom-3">
          <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 shadow-sm p-5 sm:p-7 relative overflow-hidden space-y-6">
        {/* Subtle Background Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <Search className="w-3 h-3 text-red-500" />
                Audience Intelligence
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Telemetry
              </span>
              <span className="text-xs text-zinc-400 font-mono">26 AP Districts Monitored</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2.5">
              <span>Search Queries Analytics</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700">
                Popular Search Terms
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-3xl">
              Track what Telangana citizens and viewers are searching for in real time, monitor breakout topics, identify zero-result content demand gaps, and optimize district reporter dispatch.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              id="btn-admin-log-test-search"
              onClick={() => setIsSimulateModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
              title="Log a custom test search query"
            >
              <Plus className="w-3.5 h-3.5 text-red-500" />
              <span>Log Test Query</span>
            </button>

            <button
              id="btn-admin-export-search-csv"
              onClick={() => {
                exportSearchQueriesCSV(filteredQueries);
                showToast('Exported search queries analytics to CSV file.');
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
              title="Download queries as CSV spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              id="btn-admin-reset-search-queries"
              onClick={() => {
                if (window.confirm('Reset search analytics to default popular terms?')) {
                  const r = resetSearchQueries();
                  setQueries(r);
                  showToast('Search queries telemetry reset to default dataset.');
                }
              }}
              className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              title="Reset search telemetry to verified baseline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 4 Executive KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Searches Logged */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border border-red-500/20 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
              <span>Total Search Queries</span>
              <Search className="w-4 h-4 text-red-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2 tracking-tight">
              {metrics.totalVolume.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+26.4% query surge this week</span>
            </div>
          </div>

          {/* Unique Search Terms */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/20 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
              <span>Unique Search Terms</span>
              <Compass className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2 tracking-tight">
              {metrics.uniqueTerms} Topics
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs text-blue-600 dark:text-blue-400 font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{metrics.surgingCount} breakout viral trends</span>
            </div>
          </div>

          {/* Zero-Result Rate / Content Gaps */}
          <div
            onClick={() => setViewMode('gaps')}
            className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 shadow-xs cursor-pointer hover:border-amber-500/40 transition-all group"
            title="Click to inspect zero-result search terms"
          >
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
              <span>Zero-Result Rate</span>
              <AlertTriangle className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-2 tracking-tight">
              {metrics.zeroResultRate}%
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                {metrics.demandGapsCount} unaddressed stories
              </span>
              <span className="text-xs underline text-amber-600 dark:text-amber-400 font-bold">
                View Gaps →
              </span>
            </div>
          </div>

          {/* Average Search-to-Watch Conversion */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
              <span>Avg Search-to-Watch CTR</span>
              <PlayCircle className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2 tracking-tight">
              {metrics.avgCtr}%
            </div>
            <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Activity className="w-3.5 h-3.5" />
              <span>High viewer search intent</span>
            </div>
          </div>
        </div>

        {/* Navigation View Switcher & Filters Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
          {/* View Modes */}
          <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Popular Terms ({filteredQueries.length})</span>
            </button>

            <button
              onClick={() => setViewMode('charts')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'charts'
                  ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Trends & Graphs</span>
            </button>

            <button
              onClick={() => setViewMode('gaps')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'gaps'
                  ? 'bg-white dark:bg-zinc-900 text-amber-600 dark:text-amber-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Content Demand Gaps ({demandGapQueries.length})</span>
            </button>

            <button
              onClick={() => setViewMode('districts')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                viewMode === 'districts'
                  ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-blue-500" />
              <span>District Origins</span>
            </button>
          </div>

          {/* Timeframe Selector & Keyword Search Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search filter input */}
            <div className="relative min-w-[220px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter search queries..."
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              {filterText && (
                <button
                  onClick={() => setFilterText('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Timeframe buttons */}
            <div className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-bold">
              <button
                onClick={() => setSelectedTimeframe('24h')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  selectedTimeframe === '24h'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                24h
              </button>
              <button
                onClick={() => setSelectedTimeframe('7d')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  selectedTimeframe === '7d'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                7d
              </button>
              <button
                onClick={() => setSelectedTimeframe('30d')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  selectedTimeframe === '30d'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                30d
              </button>
              <button
                onClick={() => setSelectedTimeframe('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  selectedTimeframe === 'all'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                All
              </button>
            </div>
          </div>
        </div>

        {/* Category Horizontal Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
          {allCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const categoryCount =
              cat.id === 'all'
                ? queries.length
                : queries.filter((q) => q.category === cat.id).length;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? 'bg-red-700/60 text-white'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {categoryCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: POPULAR TERMS TABLE */}
        {/* ========================================================================= */}
        {viewMode === 'table' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 px-1">
              <span>
                Showing <strong>{filteredQueries.length}</strong> search queries (ranked by search volume)
              </span>
              <span className="font-mono">Real-time sync with user searches</span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-950/80 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">Rank</th>
                    <th className="py-3 px-4">Search Term & Keyword</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4 text-right">Search Volume</th>
                    <th className="py-3 px-4 text-center">Trend</th>
                    <th className="py-3 px-4 text-center">CTR</th>
                    <th className="py-3 px-4 text-center">Videos Found</th>
                    <th className="py-3 px-4">Top Origin District</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                  {filteredQueries.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-zinc-400">
                        <Search className="w-8 h-8 mx-auto mb-2 opacity-40 text-zinc-400" />
                        <p className="font-bold text-sm text-zinc-600 dark:text-zinc-300">No search queries match your criteria</p>
                        <p className="text-xs text-zinc-400 mt-1">Try clearing the search text or selecting "All Categories".</p>
                      </td>
                    </tr>
                  ) : (
                    filteredQueries.map((q, idx) => {
                      const isGold = idx === 0;
                      const isSilver = idx === 1;
                      const isBronze = idx === 2;
                      const isZeroResult = q.resultsCount === 0;
                      const catColor = CATEGORY_COLORS[q.category] || '#64748b';

                      return (
                        <tr
                          key={q.id}
                          className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors group"
                        >
                          {/* Rank */}
                          <td className="py-3.5 px-4 text-center">
                            {isGold ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-zinc-950 font-black text-xs shadow-xs">
                                1
                              </span>
                            ) : isSilver ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-300 text-zinc-900 font-black text-xs shadow-xs">
                                2
                              </span>
                            ) : isBronze ? (
                              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/80 text-white font-black text-xs shadow-xs">
                                3
                              </span>
                            ) : (
                              <span className="font-mono text-zinc-400 font-bold">
                                #{idx + 1}
                              </span>
                            )}
                          </td>

                          {/* Search Term */}
                          <td className="py-3.5 px-4 font-semibold text-zinc-900 dark:text-white">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                                {q.query}
                              </span>
                              {q.isSurging && (
                                <span className="px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 text-xs font-black uppercase tracking-wider flex items-center gap-0.5 shrink-0">
                                  <Flame className="w-2.5 h-2.5" />
                                  Surging
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-400 font-normal mt-0.5 flex items-center gap-2">
                              <span>Last queried {q.lastSearchedAt}</span>
                              <span>•</span>
                              <span>~{q.avgLatencyMs}ms latency</span>
                            </div>
                          </td>

                          {/* Category Badge */}
                          <td className="py-3.5 px-4">
                            <span
                              className="px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 shadow-2xs"
                              style={{
                                backgroundColor: `${catColor}15`,
                                color: catColor,
                                border: `1px solid ${catColor}35`,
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
                            <div className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                              {q.count.toLocaleString('en-IN')}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {q.uniqueUsers.toLocaleString('en-IN')} unique citizens
                            </div>
                          </td>

                          {/* Trend Change */}
                          <td className="py-3.5 px-4 text-center">
                            {q.trendChange > 0 ? (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                                <TrendingUp className="w-3 h-3" />
                                +{q.trendChange}%
                              </span>
                            ) : q.trendChange < 0 ? (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-bold text-xs">
                                <TrendingDown className="w-3 h-3" />
                                {q.trendChange}%
                              </span>
                            ) : (
                              <span className="text-zinc-400 font-mono text-xs">0.0%</span>
                            )}
                          </td>

                          {/* Click-Through Rate */}
                          <td className="py-3.5 px-4 text-center">
                            {isZeroResult ? (
                              <span className="text-xs font-bold text-zinc-400">0%</span>
                            ) : (
                              <div className="inline-flex flex-col items-center">
                                <span className="font-bold text-zinc-800 dark:text-zinc-200">
                                  {q.ctr}%
                                </span>
                                <div className="w-12 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-1">
                                  <div
                                    className="h-full bg-emerald-500 rounded-full"
                                    style={{ width: `${Math.min(100, q.ctr)}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </td>

                          {/* Video Results Count */}
                          <td className="py-3.5 px-4 text-center">
                            {isZeroResult ? (
                              <button
                                onClick={() => setAssignedQuery(q)}
                                className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-extrabold text-xs hover:bg-amber-200 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                title="0 videos found - Click to assign story to reporters"
                              >
                                <AlertTriangle className="w-2.5 h-2.5 text-amber-600" />
                                <span>0 Videos (Gap)</span>
                              </button>
                            ) : (
                              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                                {q.resultsCount} videos
                              </span>
                            )}
                          </td>

                          {/* Top Origin District */}
                          <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">
                            <div className="flex items-center gap-1 font-medium">
                              <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                              <span className="truncate max-w-[140px]">{q.topOriginDistrict}</span>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Copy term */}
                              <button
                                onClick={() => handleCopyQuery(q)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                title="Copy search query"
                              >
                                {copiedId === q.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {/* Test search in app */}
                              <button
                                onClick={() => handleTestSearch(q.query)}
                                className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 text-zinc-700 dark:text-zinc-300 font-bold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                                title="Test search on platform"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>Search</span>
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
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: CHARTS & TRENDS */}
        {/* ========================================================================= */}
        {viewMode === 'charts' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top Row: Time series volume graph */}
            <div className="p-5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-red-500" />
                    Search Queries Volume Trend ({selectedTimeframe === '24h' ? 'Hourly' : 'Daily'})
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Total citizen query requests and unique active searchers over time.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <span className="text-zinc-600 dark:text-zinc-300">Total Searches</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="text-zinc-600 dark:text-zinc-300">Unique Users</span>
                  </div>
                </div>
              </div>

              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={selectedTimeframe === '24h' ? SEARCH_HOURLY_TREND : SEARCH_DAILY_TREND}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorSearches" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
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
                      }}
                      formatter={(val: any) => [Number(val).toLocaleString('en-IN'), '']}
                    />
                    <Area
                      type="monotone"
                      dataKey="searches"
                      name="Total Queries"
                      stroke="#ef4444"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorSearches)"
                    />
                    <Area
                      type="monotone"
                      dataKey="uniqueUsers"
                      name="Unique Citizens"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorUsers)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bottom Row: Category Distribution Bar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-emerald-500" />
                      Search Volume by News Category
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Aggregation of citizen search queries distributed by topic and vertical.
                    </p>
                  </div>
                </div>

                <div className="h-60 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis
                        dataKey="category"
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
                        formatter={(val: any) => [`${Number(val).toLocaleString('en-IN')} searches`, 'Volume']}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Popular Search Terms Bar Chart */}
              <div className="p-5 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Top Popular Search Terms
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Most frequent keyword phrases typed by citizens over the last 30 days.
                    </p>
                  </div>
                </div>

                <div className="h-60 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topTermsData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis
                        dataKey="term"
                        stroke="#888888"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        angle={-45}
                        textAnchor="end"
                        interval={0}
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
                        formatter={(val: any, name: any, props: any) => [
                          `${Number(val).toLocaleString('en-IN')} searches`,
                          props.payload.fullTerm
                        ]}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {topTermsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: CONTENT DEMAND GAPS (ZERO RESULTS) */}
        {/* ========================================================================= */}
        {viewMode === 'gaps' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <h4 className="font-extrabold text-amber-900 dark:text-amber-200 text-sm">
                  Citizen Demand with Zero Published Videos
                </h4>
                <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                  These high-volume search terms returned <strong>0 video results</strong> on the platform. This indicates unmet public interest. Admins can assign these topics as priority coverage stories for district reporters and media creators.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {demandGapQueries.length === 0 ? (
                <div className="col-span-2 py-8 text-center text-zinc-400">
                  <Check className="w-8 h-8 mx-auto text-emerald-500 mb-1" />
                  <p className="font-bold text-zinc-700 dark:text-zinc-200">No Content Demand Gaps Found</p>
                  <p className="text-xs text-zinc-400">All popular search queries currently return matching videos.</p>
                </div>
              ) : (
                demandGapQueries.map((gap, idx) => (
                  <div
                    key={gap.id}
                    className="p-4 bg-white dark:bg-zinc-950/70 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 shadow-xs space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-black uppercase">
                          Gap Priority #{idx + 1}
                        </span>
                        <span className="text-xs font-mono font-bold text-zinc-500 dark:text-zinc-400">
                          {gap.count.toLocaleString('en-IN')} searches
                        </span>
                      </div>

                      <h4 className="text-base font-extrabold text-zinc-900 dark:text-white mt-2 tracking-tight">
                        "{gap.query}"
                      </h4>

                      <div className="flex items-center gap-2 mt-2 flex-wrap text-xs">
                        <span className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                          {gap.category}
                        </span>
                        <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                          <MapPin className="w-3 h-3 text-red-500" />
                          {gap.topOriginDistrict}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          +{gap.trendChange}% surge
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                      <span className="text-xs text-zinc-400">
                        {gap.uniqueUsers.toLocaleString('en-IN')} citizens looking for coverage
                      </span>
                      <button
                        onClick={() => setAssignedQuery(gap)}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Dispatch Reporter</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 4: DISTRICT ORIGIN DISTRIBUTION */}
        {/* ========================================================================= */}
        {viewMode === 'districts' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
              <span>Searches grouped by Telangana geographical origin</span>
              <span>26 AP Stations</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {districtGroups.map(([district, distQueries]) => {
                const totalDistCount = distQueries.reduce((sum, item) => sum + item.count, 0);

                return (
                  <div
                    key={district}
                    className="p-4 bg-zinc-50 dark:bg-zinc-950/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-1.5 font-bold text-sm text-zinc-900 dark:text-white">
                        <MapPin className="w-4 h-4 text-red-500" />
                        <span>{district}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-lg">
                        {totalDistCount.toLocaleString('en-IN')} searches
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Top Queries:
                      </div>
                      {distQueries.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850 transition-colors"
                        >
                          <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate pr-2">
                            {item.query}
                          </span>
                          <span className="font-mono text-zinc-500 dark:text-zinc-400 shrink-0 text-xs">
                            {item.count.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: SIMULATE / LOG CUSTOM TEST SEARCH QUERY */}
      {/* ========================================================================= */}
      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-md w-full p-6 text-zinc-900 dark:text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400">
                  <Search className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight">Log Test Search Query</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Simulate real-time citizen search requests in telemetry.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSimulateModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Search Query Phrase
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Polavaram left canal water release date"
                  value={simQuery}
                  onChange={(e) => {
                    setSimQuery(e.target.value);
                    if (e.target.value) {
                      setSimCategory(detectCategoryFromQuery(e.target.value));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    News Category
                  </label>
                  <select
                    value={simCategory}
                    onChange={(e) => setSimCategory(e.target.value as SearchCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="District News">District News</option>
                    <option value="Politics">Politics</option>
                    <option value="Agriculture">Agriculture</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Jobs & Education">Jobs & Education</option>
                    <option value="Weather & Alerts">Weather & Alerts</option>
                    <option value="Crime & Safety">Crime & Safety</option>
                    <option value="Technology">Technology</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                    Origin District
                  </label>
                  <select
                    value={simDistrict}
                    onChange={(e) => setSimDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="Visakhapatnam">Visakhapatnam</option>
                    <option value="Vijayawada (NTR District)">Vijayawada (NTR District)</option>
                    <option value="Guntur">Guntur</option>
                    <option value="East Godavari">East Godavari</option>
                    <option value="West Godavari">West Godavari</option>
                    <option value="Tirupati">Tirupati</option>
                    <option value="Kakinada">Kakinada</option>
                    <option value="Kurnool">Kurnool</option>
                    <option value="Anakapalli">Anakapalli</option>
                    <option value="Srikakulam">Srikakulam</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Results Returned (Set 0 to test Demand Gap)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={simResultsCount}
                    onChange={(e) => setSimResultsCount(parseInt(e.target.value, 10) || 0)}
                    className="w-24 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-mono focus:ring-2 focus:ring-red-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setSimResultsCount(0)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-200 transition-colors cursor-pointer"
                  >
                    Set as 0 (Demand Gap)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsSimulateModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Check className="w-4 h-4" />
                  <span>Log Search Query</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: DISPATCH REPORTER / ASSIGN STORY FROM DEMAND GAP */}
      {/* ========================================================================= */}
      {assignedQuery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-md w-full p-6 text-zinc-900 dark:text-white space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight">Assign Coverage Story</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Dispatch district bureau to create content for unmet search demand.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAssignedQuery(null)}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs space-y-1">
              <div className="text-zinc-500">Unanswered Citizen Query:</div>
              <div className="font-extrabold text-sm text-zinc-900 dark:text-white">
                "{assignedQuery.query}"
              </div>
              <div className="text-zinc-400 flex items-center gap-2 pt-1">
                <span>Station: <strong>{assignedQuery.topOriginDistrict}</strong></span>
                <span>•</span>
                <span>Demand: <strong>{assignedQuery.count.toLocaleString('en-IN')} searches</strong></span>
              </div>
            </div>

            <form onSubmit={handleAssignStory} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Assignment Editorial Notes & Priority
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Please send a local camera reporter to interview the hospital administration or verify official government gazette."
                  value={assigneeNotes}
                  onChange={(e) => setAssigneeNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setAssignedQuery(null)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-700 dark:text-zinc-300 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignToast}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {assignToast ? (
                    <span>Dispatching...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirm Assignment</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
