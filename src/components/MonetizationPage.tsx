import React, { useState, useMemo, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Download,
  Plus,
  Trash2,
  ShoppingBag,
  Gift,
  Zap,
  Award,
  BarChart3,
  ArrowUpRight,
  Check,
  X,
  Wallet,
  Landmark,
  FileText,
  RefreshCw,
  Play,
  Users,
  Target,
  Percent,
  Coins,
  Receipt,
  HelpCircle,
  Clock,
  Layers,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  ExternalLink,
  MessageSquare,
  AlertCircle,
  Tag,
  Radio,
  Tv,
  Globe,
  Filter,
  Search,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Video, Channel } from '../types';
import { COUNTRIES } from '../data/countries';
import {
  getCurrencyForCountry,
  formatCurrencyAmount,
  CurrencyInfo,
} from '../data/countryCurrencies';
import {
  MONETIZATION_LOGS,
  MonetizationLogEntry,
} from '../data/monetizationLogs';

interface MonetizationPageProps {
  videos?: Video[];
  channels?: Channel[];
  activeCountry?: string;
  onSelectVideo?: (video: Video) => void;
  onNavigateToTab?: (tab: string) => void;
  onCountryChange?: (countryCode: string) => void;
  initialTab?: string;
}

interface MembershipTier {
  id: string;
  name: string;
  priceUsd: number;
  membersCount: number;
  color: string;
  badge: string;
  perks: string[];
  isPopular?: boolean;
}

export const MonetizationPage: React.FC<MonetizationPageProps> = ({
  videos = [],
  channels = [],
  activeCountry: propCountry,
  onSelectVideo,
  onNavigateToTab,
  onCountryChange,
  initialTab,
}) => {
  // Country selection (Default to US or stored country)
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(() => {
    return propCountry || localStorage.getItem('videxUserCountry') || 'US';
  });

  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState('');

  // Sync prop changes
  useEffect(() => {
    if (propCountry && propCountry !== selectedCountryCode) {
      setSelectedCountryCode(propCountry);
    }
  }, [propCountry]);

  const handleSelectCountry = (code: string) => {
    setSelectedCountryCode(code);
    localStorage.setItem('videxUserCountry', code);
    window.dispatchEvent(new Event('countryChange'));
    if (onCountryChange) onCountryChange(code);
    setCountryDropdownOpen(false);
    showToast(`Monetization Hub switched to ${getCountryName(code)} (${getCurrencyForCountry(code).code} ${getCurrencyForCountry(code).symbol})`);
  };

  const currentCountryObj = useMemo(() => {
    return COUNTRIES.find((c) => c.code === selectedCountryCode) || {
      code: 'US',
      name: 'United States',
    };
  }, [selectedCountryCode]);

  function getCountryName(code: string): string {
    const found = COUNTRIES.find((c) => c.code === code);
    return found ? found.name : code;
  }

  const currencyInfo: CurrencyInfo = useMemo(() => {
    return getCurrencyForCountry(selectedCountryCode);
  }, [selectedCountryCode]);

  const formatMoney = (usdAmount: number) => {
    return formatCurrencyAmount(usdAmount, selectedCountryCode);
  };

  // Navigation sub-tab
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'ads'
    | 'memberships'
    | 'superchats'
    | 'shopping'
    | 'sponsorships'
    | 'calculator'
    | 'payouts'
    | 'logs'
  >((initialTab as any) || 'overview');

  // Toast / Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Modal States
  const [showInstantPayoutModal, setShowInstantPayoutModal] = useState(false);
  const [instantPayoutAmount, setInstantPayoutAmount] = useState<number>(1420.0);
  const [payoutSuccess, setPayoutSuccess] = useState(false);
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);

  // Apply to Monitisation State
  const [appliedStatus, setAppliedStatus] = useState<boolean>(() => {
    return localStorage.getItem('videx_monetization_applied') === 'true';
  });
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyLegalName, setApplyLegalName] = useState('Chief Editor');
  const [applyPayoutType, setApplyPayoutType] = useState<'bank' | 'upi' | 'adsense'>('bank');
  const [applyAccountNum, setApplyAccountNum] = useState('');
  const [applyAgreed, setApplyAgreed] = useState(false);
  const [isApplySubmitting, setIsApplySubmitting] = useState(false);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyAgreed) return;
    setIsApplySubmitting(true);
    setTimeout(() => {
      localStorage.setItem('videx_monetization_applied', 'true');
      setAppliedStatus(true);
      setIsApplySubmitting(false);
      setShowApplyModal(false);
      showToast('Monetisation application submitted successfully! Under review.');
    }, 600);
  };

  // Time range filter for overview charts
  const [timeRange, setTimeRange] = useState<'7d' | '28d' | '90d' | '365d' | 'all'>('28d');

  // Log Table Filters
  const [logFilterCountry, setLogFilterCountry] = useState<string>('ALL'); // 'ALL' or specific country code
  const [logFilterStream, setLogFilterStream] = useState<string>('ALL');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');

  // Ad Settings State
  const [adSettings, setAdSettings] = useState({
    displayAds: true,
    skippableVideoAds: true,
    nonSkippableVideoAds: true,
    bumperAds: true,
    midrollAds: true,
    midrollAutoAi: true,
    rpmBooster: true,
    blockSensitiveCategories: true,
    frequencyCap: 'optimal', // 'conservative' | 'optimal' | 'aggressive'
  });

  // Membership Tiers State
  const [membershipTiers, setMembershipTiers] = useState<MembershipTier[]>([
    {
      id: 'tier-bronze',
      name: 'News Scout (Supporter)',
      priceUsd: 2.99,
      membersCount: 684,
      color: 'from-amber-600 to-amber-700',
      badge: '🥉',
      perks: [
        'Loyalty member badge next to comments',
        'Access to 8 custom community emojis',
        'Members-only community bulletin posts',
      ],
    },
    {
      id: 'tier-silver',
      name: 'Field Reporter (Insider)',
      priceUsd: 5.99,
      membersCount: 1420,
      color: 'from-zinc-400 to-zinc-600',
      badge: '🥈',
      isPopular: true,
      perks: [
        'All News Scout perks included',
        'Early access to full investigative reports (24h before public)',
        'Priority response in live chats & Q&As',
        'Exclusive monthly behind-the-scenes podcast',
      ],
    },
    {
      id: 'tier-gold',
      name: 'Executive Producer',
      priceUsd: 14.99,
      membersCount: 312,
      color: 'from-yellow-500 to-amber-600',
      badge: '🥇',
      perks: [
        'All Field Reporter perks included',
        'Name credit in video description & end screen',
        'Vote on upcoming investigative documentary topics',
        'Direct monthly Zoom editorial roundtable with journalists',
      ],
    },
  ]);

  // New Membership Tier Form State
  const [showAddTierModal, setShowAddTierModal] = useState(false);
  const [newTierName, setNewTierName] = useState('');
  const [newTierPrice, setNewTierPrice] = useState('');
  const [newTierPerk, setNewTierPerk] = useState('');
  const [newTierPerksList, setNewTierPerksList] = useState<string[]>([]);

  const handleAddMembershipTier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTierName || !newTierPrice) return;
    const newTier: MembershipTier = {
      id: `tier-${Date.now()}`,
      name: newTierName,
      priceUsd: Number(newTierPrice) || 4.99,
      membersCount: 0,
      color: 'from-red-600 to-rose-700',
      badge: '🎖️',
      perks: newTierPerksList.length > 0 ? newTierPerksList : ['Custom member badge', 'Supporter shoutouts'],
    };
    setMembershipTiers([...membershipTiers, newTier]);
    setNewTierName('');
    setNewTierPrice('');
    setNewTierPerksList([]);
    setShowAddTierModal(false);
    showToast(`New membership tier "${newTier.name}" published!`);
  };

  // Super Chat & Tips Settings
  const [superChatSettings, setSuperChatSettings] = useState({
    enabled: true,
    minSuperChatUsd: 1.0,
    minSuperStickerUsd: 2.0,
    superThanksEnabled: true,
    highlightColor: 'rainbow',
    soundAlert: true,
    customMessageMaxChars: 250,
    goalTargetUsd: 5000,
    goalCurrentUsd: 3420,
    goalTitle: 'Live Satellite Uplink Equipment Fund',
  });

  const [testTipAmount, setTestTipAmount] = useState<number>(10.0);

  // Merchandise Products
  const [merchItems, setMerchItems] = useState([
    {
      id: 'm-1',
      title: 'Videx Press Pass Embroidered Hoodie',
      priceUsd: 49.99,
      salesCount: 184,
      rating: 4.9,
      inStock: true,
      imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'm-2',
      title: 'Field Correspondent Thermal Coffee Tumbler',
      priceUsd: 24.99,
      salesCount: 312,
      rating: 4.8,
      inStock: true,
      imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&auto=format&fit=crop&q=80',
    },
    {
      id: 'm-3',
      title: 'Videx Newsroom Classic Heavyweight Tee',
      priceUsd: 29.99,
      salesCount: 420,
      rating: 4.7,
      inStock: true,
      imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&auto=format&fit=crop&q=80',
    },
  ]);

  const [showAddMerchModal, setShowAddMerchModal] = useState(false);
  const [newMerchTitle, setNewMerchTitle] = useState('');
  const [newMerchPrice, setNewMerchPrice] = useState('');
  const [newMerchImg, setNewMerchImg] = useState('');

  const handleAddMerch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchTitle || !newMerchPrice) return;
    const newItem = {
      id: `m-${Date.now()}`,
      title: newMerchTitle,
      priceUsd: Number(newMerchPrice) || 19.99,
      salesCount: 0,
      rating: 5.0,
      inStock: true,
      imageUrl: newMerchImg || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&auto=format&fit=crop&q=80',
    };
    setMerchItems([newItem, ...merchItems]);
    setNewMerchTitle('');
    setNewMerchPrice('');
    setNewMerchImg('');
    setShowAddMerchModal(false);
    showToast(`Product "${newItem.title}" linked to store!`);
  };

  // Calculator State
  const [calcMonthlyViews, setCalcMonthlyViews] = useState<number>(350000);
  const [calcSubscribers, setCalcSubscribers] = useState<number>(45000);
  const [calcRpm, setCalcRpm] = useState<number>(4.2);
  const [calcMembersPct, setCalcMembersPct] = useState<number>(1.5);

  const projectedAdRevenue = (calcMonthlyViews / 1000) * calcRpm;
  const projectedMembers = Math.round(calcSubscribers * (calcMembersPct / 100));
  const projectedMemberRevenue = projectedMembers * 5.99 * 0.7; // 70% share
  const projectedSuperChats = (calcMonthlyViews / 1000) * 0.9;
  const projectedMerchSales = Math.round(calcMonthlyViews * 0.0004);
  const projectedMerchRevenue = projectedMerchSales * 12.0; // $12 margin
  const totalProjectedMonthly =
    projectedAdRevenue + projectedMemberRevenue + projectedSuperChats + projectedMerchRevenue;
  const totalProjectedAnnual = totalProjectedMonthly * 12;

  // Payout Settings State
  const [payoutMethod, setPayoutMethod] = useState<string>(
    currencyInfo.defaultPayoutMethods[0]?.id || 'ach'
  );
  const [payoutThreshold, setPayoutThreshold] = useState<number>(100);
  const [payoutSchedule, setPayoutSchedule] = useState<'monthly' | 'biweekly' | 'instant'>('monthly');

  // Overview Revenue Historical Graph Data (converted to active currency)
  const revenueChartData = useMemo(() => {
    const days = timeRange === '7d' ? 7 : timeRange === '28d' ? 28 : timeRange === '90d' ? 90 : 365;
    const data: any[] = [];
    for (let i = days; i >= 1; i--) {
      const baseAdsUsd = 160 + Math.sin(i * 0.4) * 45 + ((days - i) / days) * 40;
      const baseMembersUsd = 85 + Math.cos(i * 0.3) * 15;
      const baseTipsUsd = 40 + Math.sin(i * 0.8) * 20;
      const baseMerchUsd = 25 + Math.cos(i * 0.5) * 12;
      const baseDealsUsd = i % 7 === 0 ? 120 : 0;
      const totalUsd = baseAdsUsd + baseMembersUsd + baseTipsUsd + baseMerchUsd + baseDealsUsd;

      data.push({
        date: `Day ${days - i + 1}`,
        dayLabel: `${i}d ago`,
        adsUsd: baseAdsUsd,
        membersUsd: baseMembersUsd,
        tipsUsd: baseTipsUsd,
        merchUsd: baseMerchUsd,
        dealsUsd: baseDealsUsd,
        totalUsd,
        displayTotal: totalUsd * currencyInfo.rate,
      });
    }
    return data;
  }, [timeRange, currencyInfo.rate]);

  // Revenue By Stream Breakdown (Donut Data)
  const streamBreakdownData = [
    { name: 'Video Ads Pool', value: 6840, color: '#ef4444' },
    { name: 'Memberships', value: 3420, color: '#3b82f6' },
    { name: 'Super Chats', value: 2150, color: '#10b981' },
    { name: 'Storefront', value: 1240, color: '#f59e0b' },
    { name: 'Brand Deals', value: 830, color: '#8b5cf6' },
  ];

  // Top Earning Videos
  const topEarningVideos = useMemo(() => {
    const list = videos.length > 0 ? videos.slice(0, 5) : [];
    return list.map((v, idx) => ({
      video: v,
      estimatedEarningsUsd: (450 - idx * 65) * 1.8,
      viewsCount: v.viewsCount || 120000 - idx * 18000,
      rpm: 4.8 - idx * 0.3,
    }));
  }, [videos]);

  // Filtered Financial Logs for All Countries
  const filteredLogs = useMemo(() => {
    return MONETIZATION_LOGS.filter((entry) => {
      // Country Filter
      if (logFilterCountry !== 'ALL' && entry.countryCode !== logFilterCountry) {
        return false;
      }
      // Stream Filter
      if (logFilterStream !== 'ALL' && entry.stream !== logFilterStream) {
        return false;
      }
      // Search Filter
      if (logSearchQuery.trim() !== '') {
        const query = logSearchQuery.toLowerCase();
        const matchRef = entry.referenceId.toLowerCase().includes(query);
        const matchCountry = entry.countryName.toLowerCase().includes(query);
        const matchStream = entry.stream.toLowerCase().includes(query);
        const matchMethod = entry.payoutMethod.toLowerCase().includes(query);
        if (!matchRef && !matchCountry && !matchStream && !matchMethod) {
          return false;
        }
      }
      return true;
    });
  }, [logFilterCountry, logFilterStream, logSearchQuery]);

  // Execute Instant Payout
  const handleExecuteInstantPayout = () => {
    setPayoutSuccess(true);
    setTimeout(() => {
      setPayoutSuccess(false);
      setShowInstantPayoutModal(false);
      setInstantPayoutAmount(0);
      showToast(`Instant payout transfer of ${formatMoney(instantPayoutAmount)} initiated to your registered account!`);
    }, 1800);
  };

  // Download Statement Simulation for Any Selected Country or All Countries
  const handleDownloadReport = () => {
    setIsDownloadingReport(true);
    setTimeout(() => {
      setIsDownloadingReport(false);
      const rows = filteredLogs.map((log) => {
        const logCurrency = getCurrencyForCountry(log.countryCode);
        const grossLocal = formatCurrencyAmount(log.grossUsd, log.countryCode);
        const shareLocal = formatCurrencyAmount(log.platformShareUsd, log.countryCode);
        const netLocal = formatCurrencyAmount(log.netCreatorUsd, log.countryCode);
        return `"${log.date}","${log.referenceId}","${log.countryName} (${log.countryCode})","${log.stream}","${grossLocal}","${shareLocal}","${netLocal}","${log.payoutMethod}","${log.status}"`;
      });

      const csvHeader = 'Date,Reference ID,Country,Revenue Stream,Gross Amount,Platform Share / Fee,Net Creator Payout,Payout Method,Status\n';
      const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvHeader + rows.join('\n'));
      const link = document.createElement('a');
      link.setAttribute('href', csvContent);
      link.setAttribute('download', `Videx_Monetization_Report_${selectedCountryCode}_${new Date().getFullYear()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(`Monthly earnings statement downloaded (${currencyInfo.code} ${currencyInfo.symbol} • ${filteredLogs.length} transactions).`);
    }, 1000);
  };

  // Countries for dropdown
  const filteredCountries = useMemo(() => {
    if (!countrySearchQuery) return COUNTRIES;
    return COUNTRIES.filter((c) =>
      c.name.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(countrySearchQuery.toLowerCase())
    );
  }, [countrySearchQuery]);

  return (
    <div className="space-y-6 w-full min-w-0" id="user-monetization-page">
      {/* Toast Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-2xl flex items-center gap-3 text-sm font-bold border border-zinc-700/50 animate-in slide-in-from-bottom-5">
          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Bar: Regional Currency & Country Scope Selector (Previously Hidden) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg shrink-0 border border-emerald-500/20">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Monetization Region & Currency
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                Live Rate: 1 USD = {currencyInfo.symbol} {currencyInfo.rate.toFixed(2)} {currencyInfo.code}
              </span>
            </div>
            <div className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white mt-0.5">
              {currentCountryObj.name} ({currencyInfo.code} &bull; {currencyInfo.symbol})
            </div>
          </div>
        </div>

        {/* Country Selector Dropdown with Search */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
            className="flex items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white shadow-xs hover:border-zinc-400 cursor-pointer w-full md:w-auto"
          >
            <div className="flex items-center gap-2 truncate">
              <span>🌍</span>
              <span>{currentCountryObj.name} ({currentCountryObj.code})</span>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
          </button>

          {countryDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 animate-in fade-in zoom-in-95">
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search countries..."
                  value={countrySearchQuery}
                  onChange={(e) => setCountrySearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white outline-none"
                  autoFocus
                />
              </div>
              <div className="max-h-56 overflow-y-auto space-y-1 scrollbar-thin">
                {filteredCountries.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c.code)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      selectedCountryCode === c.code
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono text-[10px] text-zinc-400">{c.code}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NAVIGATION SUB-TABS (All 9 tabs visible & accessible) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-200 dark:border-zinc-800 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700">
        {[
          { id: 'overview', label: 'Revenue Overview', icon: BarChart3 },
          { id: 'ads', label: 'Video Ads & Formats', icon: Tv },
          { id: 'logs', label: 'Financial Logs', icon: Receipt },
          { id: 'memberships', label: 'Memberships', icon: Award },
          { id: 'superchats', label: 'Super Chats', icon: Gift },

          { id: 'sponsorships', label: 'Brand Deals', icon: Sparkles },
          { id: 'calculator', label: 'Revenue Calculator', icon: SlidersHorizontal },
          { id: 'payouts', label: 'Banking & Payouts', icon: Landmark },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              id={`monetize-tab-${tab.id}`}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.id === 'logs' && (
                <span className="px-1.5 py-0.2 rounded-full bg-zinc-900/40 text-xs font-mono">
                  {filteredLogs.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: REVENUE OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Apply to Monitisation Banner */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-600/10 via-emerald-500/5 to-transparent border border-emerald-500/30 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white">
                    Apply to Monitisation • Partner Program
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                    55% Ad Share
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Unlock video ad revenue, Shorts pool shares, and direct channel sponsorships.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{appliedStatus ? 'Applied • Under Review' : 'Eligibility Status: Partner Thresholds Met'}</span>
              </div>
              {!appliedStatus && (
                <button
                  type="button"
                  onClick={() => setActiveTab('payouts')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                >
                  <span>Go to Payouts to Apply</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Main Chart Card: Multi-Stream Earnings Over Time */}
          <div className="p-6 sm:p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  <span>Gross Earnings Trajectory ({currencyInfo.code} {currencyInfo.symbol})</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Daily net creator revenue aggregated across all streams in {currentCountryObj.name}
                </p>
              </div>

              {/* Time Range Filter Pills */}
              <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800/80 p-1 rounded-2xl self-start sm:self-auto">
                {(['7d', '28d', '90d', '365d'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      timeRange === r
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Area Chart */}
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#33333320" vertical={false} />
                  <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#888888"
                    fontSize={11}
                    tickFormatter={(val) => `${currencyInfo.symbol}${Math.round(val)}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '16px',
                      color: '#ffffff',
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${currencyInfo.symbol}${Number(val).toFixed(2)}`, 'Creator Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="displayTotal"
                    stroke="#10b981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorTotal)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Chart Metrics Footer */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-xs">
              <div className="space-y-1">
                <span className="text-zinc-500 dark:text-zinc-400">Video Ads</span>
                <div className="font-bold text-zinc-900 dark:text-white">{formatMoney(6840)} (47%)</div>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 dark:text-zinc-400">Memberships</span>
                <div className="font-bold text-zinc-900 dark:text-white">{formatMoney(3420)} (24%)</div>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 dark:text-zinc-400">Super Chats</span>
                <div className="font-bold text-zinc-900 dark:text-white">{formatMoney(2150)} (15%)</div>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 dark:text-zinc-400">Storefront</span>
                <div className="font-bold text-zinc-900 dark:text-white">{formatMoney(1240)} (9%)</div>
              </div>
              <div className="space-y-1">
                <span className="text-zinc-500 dark:text-zinc-400">Sponsorships</span>
                <div className="font-bold text-zinc-900 dark:text-white">{formatMoney(830)} (5%)</div>
              </div>
            </div>
          </div>

          {/* TWO COLUMNS: Revenue Stream Breakdown & Top Earning Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Stream Distribution Donut */}
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-red-500" />
                <span>Revenue Diversification</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Income streams breakdown in {currentCountryObj.name}
              </p>

              <div className="h-52 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={streamBreakdownData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {streamBreakdownData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: any) => [`${formatMoney(Number(val))}`, '']}
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#fff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 pt-2 text-xs">
                {streamBreakdownData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-zinc-600 dark:text-zinc-300 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {formatMoney(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Earning Videos List */}
            <div className="lg:col-span-2 p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <Play className="w-4 h-4 text-emerald-500" />
                    <span>Top Monetized Video Reports</span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Highest earning broadcasts with individual CPM & RPM breakdown
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {topEarningVideos.map((item, idx) => (
                  <div
                    key={item.video?.id || idx}
                    onClick={() => item.video && onSelectVideo && onSelectVideo(item.video)}
                    className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all border border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-7 h-7 rounded-xl bg-zinc-200 dark:bg-zinc-700 font-black text-xs flex items-center justify-center text-zinc-700 dark:text-zinc-300 shrink-0">
                        #{idx + 1}
                      </div>
                      {item.video?.thumbnail && (
                        <img
                          src={item.video.thumbnail}
                          alt={item.video.title}
                          className="w-14 h-9 object-cover rounded-lg shrink-0 border border-black/10"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white truncate">
                          {item.video?.title || `Exclusive Investigation Report #${idx + 1}`}
                        </div>
                        <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                          <span className="font-bold">{(item.viewsCount).toLocaleString()} views</span>
                          <span>&bull;</span>
                          <span className="text-emerald-500 font-bold">RPM: {formatMoney(item.rpm)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-black text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                        {formatMoney(item.estimatedEarningsUsd)}
                      </div>
                      <span className="text-xs text-zinc-400">Net Est.</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VIDEO ADS, FORMATS & RPM CONTROLS (Previously Hidden) */}
      {activeTab === 'ads' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Tv className="w-5 h-5 text-red-500" />
                <span>Video Ads & CPM Monetization Controls</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Configure in-stream skippable ads, bumper units, automated AI mid-rolls, and RPM yield boosters for {currentCountryObj.name}.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>55% Creator Net Revenue Share Active</span>
            </div>
          </div>

          {/* Ad Format Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Skippable Video Ads */}
            <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center">
                    <Play className="w-4 h-4" />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adSettings.skippableVideoAds}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, skippableVideoAds: e.target.checked });
                        showToast(`Skippable video ads ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Skippable Video Ads</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Plays before or during videos. Viewers can skip after 5 seconds. Highest volume format.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Est. CPM</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(4.20)}</span>
              </div>
            </div>

            {/* Non-Skippable Video Ads */}
            <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adSettings.nonSkippableVideoAds}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, nonSkippableVideoAds: e.target.checked });
                        showToast(`Non-skippable video ads ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Non-Skippable Ads (15s)</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Must be watched before broadcast begins. Generates highest CPM yield per completed view.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Est. CPM</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(7.80)}</span>
              </div>
            </div>

            {/* Bumper Ads (6s) */}
            <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adSettings.bumperAds}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, bumperAds: e.target.checked });
                        showToast(`Bumper ads ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Bumper Ads (6s Quick)</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Short, non-skippable video ads up to 6 seconds. Minimal viewer drop-off.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Est. CPM</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatMoney(3.50)}</span>
              </div>
            </div>

            {/* AI Smart Mid-roll Ads */}
            <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adSettings.midrollAutoAi}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, midrollAutoAi: e.target.checked });
                        showToast(`AI smart mid-rolls ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">AI Smart Mid-Roll Breaks</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Automatically detects speech pauses and scene transitions to place mid-rolls seamlessly without disrupting journalism.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Yield Multiplier</span>
                <span className="font-bold text-purple-600 dark:text-purple-400">+35% RPM Boost</span>
              </div>
            </div>



            {/* RPM Booster & Premium Bidders */}
            <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-yellow-100 dark:bg-yellow-950/60 text-yellow-600 dark:text-yellow-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adSettings.rpmBooster}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, rpmBooster: e.target.checked });
                        showToast(`RPM Yield Booster ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
                <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Premium Advertiser RPM Booster</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Prioritizes high-intent direct advertisers (Finance, Tech, Real Estate) over generic programmatic fill.
                </p>
              </div>
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs flex justify-between font-mono">
                <span className="text-zinc-400">Net Effect</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">+22% Higher eCPM</span>
              </div>
            </div>
          </div>

          {/* Ad Frequency Capping & Brand Safety Settings */}
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-5">
            <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-500" />
              <span>Ad Frequency Capping & Brand Safety Preferences</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Viewer Ad Load Experience
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'conservative', label: 'Conservative', desc: 'Minimal ads, max retention' },
                    { id: 'optimal', label: 'Balanced (Rec.)', desc: 'Optimal monetization' },
                    { id: 'aggressive', label: 'Aggressive', desc: 'Maximum yield density' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setAdSettings({ ...adSettings, frequencyCap: f.id });
                        showToast(`Ad frequency set to ${f.label}`);
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        adSettings.frequencyCap === f.id
                          ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 ring-2 ring-emerald-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="font-bold text-xs text-zinc-900 dark:text-white">{f.label}</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">{f.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Journalism Brand Safety
                </label>
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-xs text-zinc-900 dark:text-white">
                      Block Sensitive Category Advertisements
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      Automatically excludes gambling, high-risk crypto, and political attack ads.
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={adSettings.blockSensitiveCategories}
                      onChange={(e) => {
                        setAdSettings({ ...adSettings, blockSensitiveCategories: e.target.checked });
                        showToast(`Sensitive category filter ${e.target.checked ? 'enabled' : 'disabled'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FINANCIAL LOGS & STATEMENTS (ALL COUNTRIES SUPPORT) */}
      {activeTab === 'logs' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-emerald-500" />
                  <span>Financial Transaction Logs & Payout History</span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Complete audit log of all video ad pools, subscriptions, super chats, merch, and brand deals across all countries.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleDownloadReport}
                  disabled={isDownloadingReport}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all flex items-center gap-2 cursor-pointer"
                >
                  {isDownloadingReport ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60">
              {/* Country Filter */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Country Scope</label>
                <select
                  value={logFilterCountry}
                  onChange={(e) => setLogFilterCountry(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="ALL">🌍 All Countries (Global Log)</option>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Stream Filter */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Revenue Stream</label>
                <select
                  value={logFilterStream}
                  onChange={(e) => setLogFilterStream(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="ALL">All Revenue Streams</option>
                  <option value="Video Ads">Video Ads</option>
                  <option value="Memberships">Memberships</option>
                  <option value="Super Chats">Super Chats</option>
                  <option value="Storefront">Storefront</option>
                  <option value="Sponsorship Segments">Sponsorships</option>
                  <option value="Instant Cashout">Instant Cashouts</option>
                </select>
              </div>

              {/* Search Log */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Search Logs</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={logSearchQuery}
                    onChange={(e) => setLogSearchQuery(e.target.value)}
                    placeholder="Search TXN-ID, rail, country..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-900 dark:text-white placeholder-zinc-400 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Interactive Log Table */}
            <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 font-bold border-b border-zinc-200 dark:border-zinc-700">
                  <tr>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Reference ID</th>
                    <th className="py-3 px-4">Country & Region</th>
                    <th className="py-3 px-4">Stream</th>
                    <th className="py-3 px-4 text-right">Gross</th>
                    <th className="py-3 px-4 text-right">Platform Share</th>
                    <th className="py-3 px-4 text-right">Net Creator Payout</th>
                    <th className="py-3 px-4">Payout Method</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-zinc-400">
                        No financial logs found matching current filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      const logCurrency = getCurrencyForCountry(log.countryCode);
                      return (
                        <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                          <td className="py-3 px-4 font-mono text-zinc-500 whitespace-nowrap">{log.date}</td>
                          <td className="py-3 px-4 font-mono font-bold text-zinc-800 dark:text-zinc-200">{log.referenceId}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-semibold text-zinc-900 dark:text-white">{log.countryName}</span>
                            <span className="ml-1.5 px-1.5 py-0.5 rounded text-xs font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                              {log.countryCode}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-zinc-800 dark:text-zinc-200 whitespace-nowrap">
                            {log.stream}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-zinc-600 dark:text-zinc-300">
                            {formatCurrencyAmount(log.grossUsd, log.countryCode)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-zinc-400">
                            {formatCurrencyAmount(log.platformShareUsd, log.countryCode)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                            {formatCurrencyAmount(log.netCreatorUsd, log.countryCode)}
                          </td>
                          <td className="py-3 px-4 text-zinc-500 text-xs whitespace-nowrap">{log.payoutMethod}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CHANNEL MEMBERSHIPS */}
      {activeTab === 'memberships' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Channel Membership Levels & Recurring Perks</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Offer exclusive subscriber loyalty tiers, custom badges, and members-only investigative bulletins in {currentCountryObj.name}.
              </p>
            </div>
            <button
              onClick={() => setShowAddTierModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-md shadow-red-600/20 flex items-center gap-2 self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Tier</span>
            </button>
          </div>

          {/* Membership Tier Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {membershipTiers.map((tier) => (
              <div
                key={tier.id}
                className={`p-6 rounded-3xl bg-white dark:bg-zinc-900 border transition-all flex flex-col justify-between space-y-6 relative overflow-hidden ${
                  tier.isPopular
                    ? 'border-red-500/80 shadow-lg shadow-red-500/10 ring-2 ring-red-500/20'
                    : 'border-zinc-200/80 dark:border-zinc-800 shadow-xs'
                }`}
              >
                {tier.isPopular && (
                  <span className="absolute top-4 right-4 px-2.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-black uppercase tracking-wider">
                    Most Popular
                  </span>
                )}

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{tier.badge}</span>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white">
                        {tier.name}
                      </h3>
                      <span className="text-xs text-zinc-400 font-medium">
                        {tier.membersCount.toLocaleString()} active members
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white">
                      {formatMoney(tier.priceUsd)}
                      <span className="text-xs text-zinc-400 font-normal ml-1">/ month</span>
                    </div>
                    <div className="text-xs text-emerald-500 font-bold mt-0.5">
                      Est. {formatMoney(tier.membersCount * tier.priceUsd * 0.7)} monthly creator payout
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs">
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">Included Perks:</span>
                    {tier.perks.map((p, i) => (
                      <div key={i} className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <button
                    onClick={() => showToast(`Previewed membership perks for ${tier.name}`)}
                    className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                  >
                    Preview Perks
                  </button>
                  <button
                    onClick={() => {
                      setMembershipTiers(membershipTiers.filter((t) => t.id !== tier.id));
                      showToast(`Removed tier "${tier.name}"`);
                    }}
                    className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    title="Delete tier"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SUPER CHATS & TIPS */}
      {activeTab === 'superchats' && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Gift className="w-5 h-5 text-emerald-500" />
                <span>Live Super Chats, Super Stickers & Super Thanks</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Direct community tip support during live breaking news streams and video comments in {currentCountryObj.name}.
              </p>
            </div>

            {/* Active Fundraiser / Goal Meter */}
            <div className="p-5 rounded-2xl bg-zinc-900 text-white border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-xs sm:text-sm">{superChatSettings.goalTitle}</span>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {formatMoney(superChatSettings.goalCurrentUsd)} / {formatMoney(superChatSettings.goalTargetUsd)}
                </span>
              </div>
              <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (superChatSettings.goalCurrentUsd / superChatSettings.goalTargetUsd) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-zinc-400">
                <span>{Math.round((superChatSettings.goalCurrentUsd / superChatSettings.goalTargetUsd) * 100)}% funded</span>
                <span>{formatMoney(superChatSettings.goalTargetUsd - superChatSettings.goalCurrentUsd)} to target</span>
              </div>
            </div>

            {/* Test Tip Interactive Simulator */}
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-4">
              <div className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-white">
                Interactive Viewer Tip Simulator
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {[5, 10, 25, 50, 100].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTestTipAmount(amt)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      testTipAmount === amt
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700'
                    }`}
                  >
                    {formatMoney(amt)}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => showToast(`Simulated Super Chat of ${formatMoney(testTipAmount)} received!`)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                <span>Trigger Test Super Chat ({formatMoney(testTipAmount)})</span>
              </button>
            </div>
          </div>
        </div>
      )}



      {/* TAB 7: BRAND DEALS & SPONSORSHIPS */}
      {activeTab === 'sponsorships' && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                <span>Brand Sponsorship Marketplace & Rate Card</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Configure verified journalism media kit benchmarks and secure direct brand integrations.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-2">
                <span className="text-xs text-zinc-400 font-bold uppercase">Dedicated Video Integration</span>
                <div className="text-2xl font-black text-zinc-900 dark:text-white">
                  {formatMoney(2500)}
                </div>
                <div className="text-xs text-zinc-500">Benchmark: {formatMoney(25.0)} CPM based on 100K avg views</div>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-2">
                <span className="text-xs text-zinc-400 font-bold uppercase">Shorts Sponsor Plug (30s)</span>
                <div className="text-2xl font-black text-zinc-900 dark:text-white">
                  {formatMoney(800)}
                </div>
                <div className="text-xs text-zinc-500">Benchmark: {formatMoney(8.0)} CPM on vertical news feeds</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: EARNINGS & RPM CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
          <div className="p-6 sm:p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-red-500" />
                <span>Creator Revenue Forecasting Calculator</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Estimate your monthly and annual income based on anticipated viewership, category CPM, and subscriber membership conversion.
              </p>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-700 dark:text-zinc-300">Monthly Video Views</span>
                  <span className="text-red-600 dark:text-red-400">{calcMonthlyViews.toLocaleString()} views</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="2000000"
                  step="10000"
                  value={calcMonthlyViews}
                  onChange={(e) => setCalcMonthlyViews(Number(e.target.value))}
                  className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-700 dark:text-zinc-300">Total Subscribers</span>
                  <span className="text-blue-600 dark:text-blue-400">{calcSubscribers.toLocaleString()} subscribers</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="500000"
                  step="1000"
                  value={calcSubscribers}
                  onChange={(e) => setCalcSubscribers(Number(e.target.value))}
                  className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-700 dark:text-zinc-300">Estimated Channel RPM</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{formatMoney(calcRpm)} / 1K views</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="15.0"
                  step="0.1"
                  value={calcRpm}
                  onChange={(e) => setCalcRpm(Number(e.target.value))}
                  className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-zinc-700 dark:text-zinc-300">Subscriber-to-Member Conversion Rate</span>
                  <span className="text-amber-600 dark:text-amber-400">{calcMembersPct}% ({projectedMembers} members)</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="5.0"
                  step="0.1"
                  value={calcMembersPct}
                  onChange={(e) => setCalcMembersPct(Number(e.target.value))}
                  className="w-full h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
              </div>
            </div>

            {/* Forecast Projection Display */}
            <div className="p-6 rounded-3xl bg-zinc-900 text-white border border-zinc-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div>
                  <span className="text-xs text-zinc-400 font-medium">Estimated Monthly Earning Potential</span>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400">
                    {formatMoney(totalProjectedMonthly)}
                  </div>
                </div>
                <div className="sm:text-right">
                  <span className="text-xs text-zinc-400 font-medium">Projected Annual Run-Rate</span>
                  <div className="text-2xl sm:text-3xl font-black text-amber-400">
                    {formatMoney(totalProjectedAnnual)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-zinc-800/80 rounded-xl space-y-1">
                  <span className="text-zinc-400">Video Ads</span>
                  <div className="font-bold text-white text-sm">{formatMoney(projectedAdRevenue)}</div>
                </div>
                <div className="p-3 bg-zinc-800/80 rounded-xl space-y-1">
                  <span className="text-zinc-400">Memberships</span>
                  <div className="font-bold text-white text-sm">{formatMoney(projectedMemberRevenue)}</div>
                </div>
                <div className="p-3 bg-zinc-800/80 rounded-xl space-y-1">
                  <span className="text-zinc-400">Super Chats</span>
                  <div className="font-bold text-white text-sm">{formatMoney(projectedSuperChats)}</div>
                </div>
                <div className="p-3 bg-zinc-800/80 rounded-xl space-y-1">
                  <span className="text-zinc-400">Storefront</span>
                  <div className="font-bold text-white text-sm">{formatMoney(projectedMerchRevenue)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: PAYOUTS, BANKING & TAX SETTINGS */}
      {activeTab === 'payouts' && (
        <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
          {/* Apply to Monitisation on Payouts page */}
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-600/10 via-emerald-500/5 to-transparent border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white">
                    Creator Monetisation & Payout Verification
                  </h3>
                  {appliedStatus ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                      Under Review
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300">
                      Eligible to Apply
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {appliedStatus
                    ? 'Your monetization and banking destination has been submitted and is being verified by our compliance team.'
                    : 'Set up your banking destination below and apply for monetization to start receiving monthly payouts.'}
                </p>
              </div>
            </div>

            {appliedStatus ? (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 text-xs font-bold shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Applied • Under Review</span>
              </div>
            ) : (
              <button
                type="button"
                id="btn-payouts-apply-monetization"
                onClick={() => setShowApplyModal(true)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
              >
                <Award className="w-4 h-4" />
                <span>Apply to Monitisation</span>
              </button>
            )}
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Landmark className="w-5 h-5 text-emerald-500" />
                <span>Banking, Payout Methods & Tax Compliance</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Configure your verified payout destination, minimum threshold, and review tax documents for {currentCountryObj.name}.
              </p>
            </div>

            {/* Payout Method Selector */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                Select Payout Destination ({currentCountryObj.name} &bull; {currencyInfo.code})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {currencyInfo.defaultPayoutMethods.map((item) => {
                  const isSelected = payoutMethod === item.id;
                  const Icon = item.iconType === 'bank' ? Landmark : item.iconType === 'paypal' ? Wallet : item.iconType === 'stripe' ? CreditCard : Wallet;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setPayoutMethod(item.id);
                        showToast(`Primary payout method set to ${item.label}`);
                      }}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 ring-2 ring-red-500/20'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Icon className={`w-5 h-5 ${isSelected ? 'text-red-600' : 'text-zinc-500'}`} />
                        {isSelected && <Check className="w-4 h-4 text-red-600" />}
                      </div>
                      <div className="font-bold text-xs text-zinc-900 dark:text-white">{item.label}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{item.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Minimum Threshold & Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Minimum Payout Threshold</label>
                <select
                  value={payoutThreshold}
                  onChange={(e) => {
                    setPayoutThreshold(Number(e.target.value));
                    showToast(`Payout threshold updated to ${formatMoney(Number(e.target.value))}`);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value={50}>{formatMoney(50)}</option>
                  <option value={100}>{formatMoney(100)} (Default)</option>
                  <option value={250}>{formatMoney(250)}</option>
                  <option value={500}>{formatMoney(500)}</option>
                  <option value={1000}>{formatMoney(1000)}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Payout Frequency</label>
                <select
                  value={payoutSchedule}
                  onChange={(e) => {
                    setPayoutSchedule(e.target.value as any);
                    showToast(`Payout schedule set to ${e.target.value}`);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-900 dark:text-white outline-none cursor-pointer"
                >
                  <option value="monthly">Monthly on 21st (Zero Fee)</option>
                  <option value="biweekly">Bi-weekly on 1st & 15th (Zero Fee)</option>
                  <option value="instant">Instant Cashout on Request (Zero Fee)</option>
                </select>
              </div>
            </div>

            {/* Tax Compliance Card */}
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                    {currencyInfo.taxCompliance}
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {currencyInfo.taxDesc}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => showToast(`Tax compliance documentation for ${currentCountryObj.name} opened`)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all shrink-0 cursor-pointer"
              >
                Review Form
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INSTANT PAYOUT CONFIRMATION MODAL */}
      {showInstantPayoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-base">
                <Zap className="w-5 h-5" />
                <span>Instant Payout Request</span>
              </div>
              <button
                onClick={() => setShowInstantPayoutModal(false)}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 space-y-2 text-center">
              <span className="text-xs text-zinc-400 font-medium">Available for Instant Cashout</span>
              <div className="text-3xl font-black text-zinc-900 dark:text-white">
                {formatMoney(instantPayoutAmount)}
              </div>
              <span className="text-xs text-zinc-500">
                Destination: Primary Account ({currentCountryObj.name} &bull; {currencyInfo.code})
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-zinc-500">
              <div className="flex justify-between">
                <span>Transfer Speed</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Instant (Within 15 mins)</span>
              </div>
              <div className="flex justify-between">
                <span>Transfer Processing Fee</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {formatMoney(0.0)} (Promo Free)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowInstantPayoutModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteInstantPayout}
                disabled={payoutSuccess || instantPayoutAmount <= 0}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/30 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {payoutSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Transferred!</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>Confirm Transfer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE MEMBERSHIP TIER MODAL */}
      {showAddTierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-500" />
                <span>Create Membership Level</span>
              </h3>
              <button
                onClick={() => setShowAddTierModal(false)}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMembershipTier} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">Level Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Investigative Insider"
                  value={newTierName}
                  onChange={(e) => setNewTierName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Monthly Price ({currencyInfo.code} {currencyInfo.symbol})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="4.99"
                  value={newTierPrice}
                  onChange={(e) => setNewTierPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">Add Member Perk</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Early access to field footage"
                    value={newTierPerk}
                    onChange={(e) => setNewTierPerk(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newTierPerk.trim()) {
                        setNewTierPerksList([...newTierPerksList, newTierPerk.trim()]);
                        setNewTierPerk('');
                      }
                    }}
                    className="px-3 py-2 bg-zinc-800 text-white font-bold rounded-xl"
                  >
                    Add
                  </button>
                </div>
                {newTierPerksList.length > 0 && (
                  <div className="space-y-1 pt-1">
                    {newTierPerksList.map((p, idx) => (
                      <div key={idx} className="flex items-center justify-between p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-700 dark:text-zinc-300">
                        <span>{p}</span>
                        <button
                          type="button"
                          onClick={() => setNewTierPerksList(newTierPerksList.filter((_, i) => i !== idx))}
                          className="text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTierModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Publish Level
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MERCH PRODUCT MODAL */}
      {showAddMerchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <span>Link New Product to Store</span>
              </h3>
              <button
                onClick={() => setShowAddMerchModal(false)}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMerch} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Field Notebook & Pen Set"
                  value={newMerchTitle}
                  onChange={(e) => setNewMerchTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">
                  Retail Price ({currencyInfo.code} {currencyInfo.symbol})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="19.99"
                  value={newMerchPrice}
                  onChange={(e) => setNewMerchPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-zinc-700 dark:text-zinc-300">Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={newMerchImg}
                  onChange={(e) => setNewMerchImg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddMerchModal(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Link Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Interactive Apply to Monitisation Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-base text-zinc-900 dark:text-white">
                  Apply to Monitisation & Payouts
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Legal Full Name / Creator Entity
                </label>
                <input
                  type="text"
                  required
                  value={applyLegalName}
                  onChange={(e) => setApplyLegalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. John Doe / Videx News Media Ltd."
                />
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  Preferred Payout Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'bank', label: 'Direct Bank' },
                    { id: 'upi', label: 'UPI / Fast' },
                    { id: 'adsense', label: 'Google AdSense' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setApplyPayoutType(p.id as any)}
                      className={`py-2 px-2.5 rounded-xl border font-bold text-center transition-all ${
                        applyPayoutType === p.id
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-700 dark:text-zinc-300 block mb-1">
                  {applyPayoutType === 'upi' ? 'UPI ID (e.g. yourname@okhdfcbank)' : applyPayoutType === 'adsense' ? 'AdSense Publisher ID (pub-xxxxxxxxxxxx)' : 'Bank Account / IBAN / IFSC'}
                </label>
                <input
                  type="text"
                  required
                  value={applyAccountNum}
                  onChange={(e) => setApplyAccountNum(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500"
                  placeholder={applyPayoutType === 'upi' ? 'creator@upi' : applyPayoutType === 'adsense' ? 'pub-1234567890' : 'Account # or IFSC'}
                />
              </div>

              <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200/80 dark:border-zinc-700 text-[11px] space-y-1 text-zinc-600 dark:text-zinc-400">
                <div className="font-bold text-zinc-800 dark:text-zinc-200">Revenue Distribution Guarantee:</div>
                <p>• Video Watch Ads: 55% Net Revenue to Creator</p>
                <p>• Shorts Feed Ad Pool: 45% Net Revenue to Creator</p>
                <p>• Memberships & Super Thanks: 70% to Creator</p>
              </div>

              <label className="flex items-start gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  required
                  checked={applyAgreed}
                  onChange={(e) => setApplyAgreed(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-[11.5px] text-zinc-600 dark:text-zinc-300 leading-tight">
                  I confirm my content is original, complies with Community Guidelines, and I agree to the Videx News Creator Partner Terms.
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!applyAgreed || isApplySubmitting}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold transition-colors cursor-pointer shadow-xs"
                >
                  {isApplySubmitting ? 'Submitting...' : 'Confirm & Apply to Monitisation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for LayoutGridIcon if needed
function LayoutGridIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}
