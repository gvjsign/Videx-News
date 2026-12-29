import React, { useState, useMemo, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  ExternalLink,
  Share2,
  Send,
  HelpCircle,
  FileCheck2,
  ArrowLeft,
  ChevronRight,
  Flame,
  Check,
  Building,
  Sparkles,
  Bookmark,
} from 'lucide-react';
import { getStoredReadLaterArticles, toggleReadLaterArticle, isArticleInReadLater } from '../utils/readLaterUtils';

interface FactCheckItem {
  id: string;
  claim: string;
  verdict: 'false' | 'misleading' | 'true' | 'unproven';
  verdictLabel: string;
  category: string;
  origin: string;
  explanation: string;
  evidenceSource: string;
  date: string;
  views: number;
}

const INITIAL_FACT_CHECKS: FactCheckItem[] = [
  {
    id: 'fc-1',
    claim: 'Viral video claims sudden breach in Polavaram Dam spillway causing flood alerts.',
    verdict: 'false',
    verdictLabel: 'Fabricated & False',
    category: 'Infrastructure',
    origin: 'WhatsApp & Facebook Reels',
    explanation:
      'Water Resources Department confirmed the video was recorded during standard gated discharge testing in 2023. Dam safety monitors reported normal reservoir capacity at 41.2 meters with zero structural distress.',
    evidenceSource: 'AP Water Resources Dept Press Release #WRD-2026-88',
    date: 'September 26, 2026',
    views: 45200,
  },
  {
    id: 'fc-2',
    claim: 'New government welfare notification claims cancellation of student scholarship eligibility.',
    verdict: 'misleading',
    verdictLabel: 'Misleading Context',
    category: 'Education & Welfare',
    origin: 'Viral PDF circular on Telegram',
    explanation:
      'The viral circular is a draft discussion memo regarding biometric attendance linking for hostel residents, not a cancellation order. The Higher Education Council issued a clarification that full scholarships continue unchanged.',
    evidenceSource: 'Dept of Higher Education Clarification Memo',
    date: 'September 25, 2026',
    views: 38100,
  },
  {
    id: 'fc-3',
    claim: 'Indian Railways announced 12 special festival trains between Vijayawada and Visakhapatnam.',
    verdict: 'true',
    verdictLabel: 'Verified True',
    category: 'Transport',
    origin: 'Official Railway Zone Bulletin',
    explanation:
      'South Central Railway officially notified 12 bi-weekly special express trains for the upcoming Dasara and Diwali festive rush between Vijayawada, Rajahmundry, and Visakhapatnam.',
    evidenceSource: 'South Central Railway Gazette #SCR-PR-741',
    date: 'September 24, 2026',
    views: 62400,
  },
  {
    id: 'fc-4',
    claim: 'AI-generated audio deepfake depicts Vijayawada Municipal Commissioner announcing total water shutdown.',
    verdict: 'false',
    verdictLabel: 'AI Deepfake / Hoax',
    category: 'Civic & Deepfakes',
    origin: 'Voice message circulating on X & WhatsApp',
    explanation:
      'Forensic spectral audio analysis conducted by the Videx Media Lab confirmed speech synthesis artifacts. Municipal authorities confirmed routine scheduled supply with no disruptions.',
    evidenceSource: 'Vijayawada Municipal Corporation Public Notice',
    date: 'September 23, 2026',
    views: 51900,
  },
  {
    id: 'fc-5',
    claim: 'National Highway 16 between Guntur and Chilakaluripet closed for 7 days due to sinkhole.',
    verdict: 'false',
    verdictLabel: 'Outdated & False',
    category: 'Travel & Roads',
    origin: 'Twitter/X status updates',
    explanation:
      'The visuals shared date back to October 2021 during severe cyclone rainfall. NHAI confirmed all 6 lanes are fully open to regular traffic with normal toll operations.',
    evidenceSource: 'NHAI Regional Office Vijayawada Road Status',
    date: 'September 22, 2026',
    views: 29800,
  },
];

interface FactCheckPageProps {
  onBack?: () => void;
  onNavigate?: (page: string) => void;
}

export const FactCheckPage: React.FC<FactCheckPageProps> = ({ onBack, onNavigate }) => {
  const [items, setItems] = useState<FactCheckItem[]>(INITIAL_FACT_CHECKS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() =>
    getStoredReadLaterArticles().map((a) => a.id)
  );

  useEffect(() => {
    const handleReadLaterUpdate = () => {
      setReadLaterIds(getStoredReadLaterArticles().map((a) => a.id));
    };
    window.addEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    return () => window.removeEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
  }, []);

  // Claim submission form state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [claimInput, setClaimInput] = useState('');
  const [sourceInput, setSourceInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Social Media');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(INITIAL_FACT_CHECKS.map((i) => i.category));
    return ['all', ...Array.from(set)];
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === '' ||
        item.claim.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.explanation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const handleCopyClaim = (item: FactCheckItem) => {
    const text = `[VIDEX FACT CHECK] ${item.claim}\nVERDICT: ${item.verdictLabel}\nEXPLANATION: ${item.explanation}\nSOURCE: ${item.evidenceSource}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimInput.trim()) return;

    // Simulate immediate submission to desk
    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setShowSubmitModal(false);
      setClaimInput('');
      setSourceInput('');
    }, 2000);
  };

  const getVerdictStyle = (verdict: FactCheckItem['verdict']) => {
    switch (verdict) {
      case 'false':
        return {
          bg: 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-400',
          badge: 'bg-red-600 text-white',
          icon: XCircle,
        };
      case 'misleading':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900/60 text-amber-700 dark:text-amber-400',
          badge: 'bg-amber-600 text-white',
          icon: AlertTriangle,
        };
      case 'true':
        return {
          bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400',
          badge: 'bg-emerald-600 text-white',
          icon: CheckCircle2,
        };
      default:
        return {
          bg: 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-400',
          badge: 'bg-zinc-600 text-white',
          icon: HelpCircle,
        };
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-20 select-none">
      {/* Top Header */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {onBack && (
                  <button
                    onClick={onBack}
                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors mr-1 cursor-pointer"
                    aria-label="Go back"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Videx Independent Truth Desk</span>
                  <span aria-hidden="true">·</span>
                  <span>Forensic Verification</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
                Fact Check & Verification Bureau
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
                Debunking viral rumors, investigating AI synthetic deepfakes, and cross-verifying official state records.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Claim to Verify</span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search viral claims, WhatsApp forwards, or debunked stories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500 text-zinc-900 dark:text-white placeholder-zinc-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Segmented Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors cursor-pointer capitalize ${
                    selectedCategory === cat
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  {cat === 'all' ? 'All Claims' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 space-y-6">
        {/* Verification Overview Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Total Verified Dispatches</span>
            <div className="text-2xl font-black text-zinc-900 dark:text-white mt-1 tabular-nums">1,248</div>
            <span className="text-[11px] text-zinc-500 mt-1 block">Cross-referenced with state archives</span>
          </div>
          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <span className="text-xs font-semibold text-red-600 dark:text-red-400">Debunked Hoaxes & Fakes</span>
            <div className="text-2xl font-black text-red-600 dark:text-red-400 mt-1 tabular-nums">842</div>
            <span className="text-[11px] text-zinc-500 mt-1 block">Prevented viral spread</span>
          </div>
          <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
            <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">AI Deepfake Scans</span>
            <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1 tabular-nums">99.4%</div>
            <span className="text-[11px] text-zinc-500 mt-1 block">Spectral forensic accuracy</span>
          </div>
        </div>

        {/* Fact Check Cards List */}
        <div className="space-y-4">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
              <Search className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">No claims match your search</p>
              <p className="text-xs text-zinc-500 mt-1">Try another keyword or submit the claim to our verification desk.</p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const style = getVerdictStyle(item.verdict);
              const VerdictIcon = style.icon;
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-black uppercase tracking-wider ${style.badge}`}>
                        {item.verdictLabel}
                      </span>
                      <span className="text-xs text-zinc-500 font-mono">
                        {item.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono">
                      <span>Source: {item.origin}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </div>
                  </div>

                  {/* The Claim */}
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white leading-snug">
                    "{item.claim}"
                  </h3>

                  {/* The Explanation / Verification findings */}
                  <div className="mt-3 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60">
                    <div className="flex items-start gap-2.5">
                      <VerdictIcon className="w-5 h-5 shrink-0 mt-0.5 text-zinc-700 dark:text-zinc-300" />
                      <div>
                        <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider mb-1">
                          Official Fact Check Findings:
                        </h4>
                        <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {item.explanation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Evidence & Action Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-mono">
                      <FileCheck2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">Evidence: {item.evidenceSource}</span>
                    </div>

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        onClick={() => handleCopyClaim(item)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share Debunk</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Submit Claim Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Submit Claim for Verification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                ✕
              </button>
            </div>

            {submitSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h4 className="text-base font-bold text-zinc-900 dark:text-white">
                  Claim Sent to Verification Desk
                </h4>
                <p className="text-xs text-zinc-500 mt-1">
                  Our investigative journalists will cross-verify with official archives and update the public bulletin.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitClaim} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    What is the claim or viral message? *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={claimInput}
                    onChange={(e) => setClaimInput(e.target.value)}
                    placeholder="Paste the viral claim, forwarded headline, or rumor..."
                    className="w-full p-3 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500 text-zinc-900 dark:text-white placeholder-zinc-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Where did you see it? (WhatsApp group, Facebook, X link, Telegram)
                  </label>
                  <input
                    type="text"
                    value={sourceInput}
                    onChange={(e) => setSourceInput(e.target.value)}
                    placeholder="e.g. WhatsApp forward circulating in Guntur district"
                    className="w-full p-2.5 text-xs sm:text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500 text-zinc-900 dark:text-white placeholder-zinc-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs"
                  >
                    Send to Desk
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
