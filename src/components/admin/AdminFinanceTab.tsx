import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Sliders,
  Sparkles,
  Search,
  Building2,
  Tv,
  Check,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import { Channel } from '../../types';

export interface CreatorPayoutClaim {
  id: string;
  channelId: string;
  channelName: string;
  creatorName: string;
  creatorEmail: string;
  upiOrBank: string;
  amount: number;
  currency: string;
  period: string;
  viewsCount: number;
  status: 'pending' | 'approved' | 'disbursed' | 'rejected';
  requestDate: string;
  disbursedDate?: string;
  notes?: string;
}

export interface FinancialTransaction {
  id: string;
  date: string;
  entityName: string;
  entityType: 'channel' | 'subscriber' | 'sponsor' | 'creator';
  type: 'subscription' | 'ad_revenue' | 'creator_payout' | 'sponsorship' | 'platform_fee';
  amount: number;
  currency: string;
  status: 'settled' | 'pending' | 'refunded';
  gateway: 'UPI / Direct' | 'Razorpay' | 'Stripe' | 'Bank Transfer';
  referenceId: string;
}

const INITIAL_PAYOUT_CLAIMS: CreatorPayoutClaim[] = [
  {
    id: 'pay-2026-0891',
    channelId: 'ch-district-westgodavari',
    channelName: 'Tadepalligudem',
    creatorName: 'K. Venkata Raman',
    creatorEmail: 'lead.wg@districtbroadcasting.org',
    upiOrBank: 'venkata.wg@okaxis / HDFC0001245',
    amount: 148500,
    currency: 'INR',
    period: 'August 2026',
    viewsCount: 3420000,
    status: 'pending',
    requestDate: '2026-08-31 16:45',
  },
  {
    id: 'pay-2026-0892',
    channelId: 'ch-district-visakhapatnam',
    channelName: 'Visakhapatnam',
    creatorName: 'P. Anand Kumar',
    creatorEmail: 'vizag.desk@broadcastmedia.in',
    upiOrBank: 'anand.vizag@okhdfcbank',
    amount: 195200,
    currency: 'INR',
    period: 'August 2026',
    viewsCount: 4850000,
    status: 'pending',
    requestDate: '2026-08-31 17:10',
  },
  {
    id: 'pay-2026-0888',
    channelId: 'ch-district-krishna',
    channelName: 'Krishna',
    creatorName: 'S. Nageswara Rao',
    creatorEmail: 'krishna.telecast@districtnews.net',
    upiOrBank: 'nagesh.krishna@icici',
    amount: 124000,
    currency: 'INR',
    period: 'August 2026',
    viewsCount: 2900000,
    status: 'approved',
    requestDate: '2026-08-30 11:20',
  },
  {
    id: 'pay-2026-0885',
    channelId: 'ch-district-guntur',
    channelName: 'Guntur',
    creatorName: 'M. Haritha Devi',
    creatorEmail: 'guntur.media@andhranews.org',
    upiOrBank: 'haritha.guntur@sbi',
    amount: 112800,
    currency: 'INR',
    period: 'August 2026',
    viewsCount: 2600000,
    status: 'disbursed',
    requestDate: '2026-08-28 09:15',
    disbursedDate: '2026-08-29 14:00',
  },
  {
    id: 'pay-2026-0880',
    channelId: 'ch-district-eastgodavari',
    channelName: 'East Godavari',
    creatorName: 'V. Surya Prakash',
    creatorEmail: 'eg.bulletin@districtradio.in',
    upiOrBank: 'surya.eg@axisbank',
    amount: 136500,
    currency: 'INR',
    period: 'August 2026',
    viewsCount: 3100000,
    status: 'disbursed',
    requestDate: '2026-08-27 15:30',
    disbursedDate: '2026-08-28 10:45',
  },
];

const INITIAL_TRANSACTIONS: FinancialTransaction[] = [
  {
    id: 'tx-90812',
    date: '2026-09-01 06:14',
    entityName: 'District Commercial Sponsor (Godavari Agro)',
    entityType: 'sponsor',
    type: 'sponsorship',
    amount: 50000,
    currency: 'INR',
    status: 'settled',
    gateway: 'Bank Transfer',
    referenceId: 'NEFT-8910248-AGRO',
  },
  {
    id: 'tx-90811',
    date: '2026-09-01 05:40',
    entityName: 'District Pro Subscribers (42 users)',
    entityType: 'subscriber',
    type: 'subscription',
    amount: 10458,
    currency: 'INR',
    status: 'settled',
    gateway: 'UPI / Direct',
    referenceId: 'UPI-BATCH-901-PRO',
  },
  {
    id: 'tx-90810',
    date: '2026-08-31 23:55',
    entityName: 'Regional Programmatic Ads Network (Google AdSense)',
    entityType: 'channel',
    type: 'ad_revenue',
    amount: 74200,
    currency: 'INR',
    status: 'settled',
    gateway: 'Stripe',
    referenceId: 'STRIPE-REV-88912',
  },
  {
    id: 'tx-90809',
    date: '2026-08-29 14:00',
    entityName: 'Guntur Creator Payout (M. Haritha Devi)',
    entityType: 'creator',
    type: 'creator_payout',
    amount: -112800,
    currency: 'INR',
    status: 'settled',
    gateway: 'UPI / Direct',
    referenceId: 'UPI-PAY-GUNTUR-885',
  },
  {
    id: 'tx-90808',
    date: '2026-08-28 10:45',
    entityName: 'East Godavari Creator Payout (V. Surya Prakash)',
    entityType: 'creator',
    type: 'creator_payout',
    amount: -136500,
    currency: 'INR',
    status: 'settled',
    gateway: 'Bank Transfer',
    referenceId: 'RTGS-PAY-EG-880',
  },
  {
    id: 'tx-90807',
    date: '2026-08-27 18:30',
    entityName: 'Vizag Port Logistics (Annual District Sponsor)',
    entityType: 'sponsor',
    type: 'sponsorship',
    amount: 120000,
    currency: 'INR',
    status: 'settled',
    gateway: 'Bank Transfer',
    referenceId: 'NEFT-VZ-LOG-8910',
  },
];

interface AdminFinanceTabProps {
  channels?: Channel[];
}

export const AdminFinanceTab: React.FC<AdminFinanceTabProps> = ({ channels = [] }) => {
  const [payoutClaims, setPayoutClaims] = useState<CreatorPayoutClaim[]>(() => {
    try {
      const saved = localStorage.getItem('videx_admin_payout_claims');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_PAYOUT_CLAIMS;
  });

  const [transactions, setTransactions] = useState<FinancialTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('videx_admin_finance_txs');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_TRANSACTIONS;
  });

  // Settings
  const [creatorRevShare, setCreatorRevShare] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_rev_share') || '70');
  });
  const [districtSponsorRate, setDistrictSponsorRate] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_sponsor_rate') || '5000');
  });
  const [adCpmRate, setAdCpmRate] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_cpm_rate') || '45');
  });
  const [districtFanPrice, setDistrictFanPrice] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_plan_fan') || '99');
  });
  const [regionalProPrice, setRegionalProPrice] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_plan_pro') || '249');
  });
  const [commercialSponsorPrice, setCommercialSponsorPrice] = useState<number>(() => {
    return Number(localStorage.getItem('videx_finance_plan_sponsor') || '1999');
  });

  const [activeFinanceSection, setActiveFinanceSection] = useState<'overview' | 'payouts' | 'transactions' | 'settings'>('overview');
  const [searchTxQuery, setSearchTxQuery] = useState('');
  const [filterTxType, setFilterTxType] = useState<string>('all');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem('videx_admin_payout_claims', JSON.stringify(payoutClaims));
    } catch (e) {}
  }, [payoutClaims]);

  useEffect(() => {
    try {
      localStorage.setItem('videx_admin_finance_txs', JSON.stringify(transactions));
    } catch (e) {}
  }, [transactions]);

  const showToast = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleApprovePayout = (claimId: string) => {
    setPayoutClaims(prev =>
      prev.map(c => (c.id === claimId ? { ...c, status: 'approved' } : c))
    );
    showToast(`✓ Payout claim #${claimId} approved for bank clearance.`);
  };

  const handleDisbursePayout = (claimId: string) => {
    const target = payoutClaims.find(c => c.id === claimId);
    if (!target) return;

    setPayoutClaims(prev =>
      prev.map(c =>
        c.id === claimId
          ? {
              ...c,
              status: 'disbursed',
              disbursedDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
            }
          : c
      )
    );

    // Record Transaction
    const newTx: FinancialTransaction = {
      id: `tx-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      entityName: `${target.channelName} Creator Payout (${target.creatorName})`,
      entityType: 'creator',
      type: 'creator_payout',
      amount: -Math.abs(target.amount),
      currency: 'INR',
      status: 'settled',
      gateway: target.upiOrBank.includes('RTGS') ? 'Bank Transfer' : 'UPI / Direct',
      referenceId: `UPI-DISBURSE-${Date.now().toString().slice(-6)}`,
    };

    setTransactions(prev => [newTx, ...prev]);
    showToast(`🎉 ₹${target.amount.toLocaleString('en-IN')} disbursed to ${target.creatorName} via UPI/Bank.`);
  };

  const handleRejectPayout = (claimId: string) => {
    const reason = prompt('Please enter the reason for rejection (e.g. Incomplete tax compliance or invalid telemetry):');
    if (reason === null) return;

    setPayoutClaims(prev =>
      prev.map(c =>
        c.id === claimId
          ? { ...c, status: 'rejected', notes: reason || 'Rejected by Admin' }
          : c
      )
    );
    showToast(`⚠ Payout claim #${claimId} marked as rejected.`);
  };

  const handleBatchApproveAll = () => {
    const pendingCount = payoutClaims.filter(c => c.status === 'pending').length;
    if (pendingCount === 0) {
      showToast('No pending payout claims to approve.');
      return;
    }
    setPayoutClaims(prev =>
      prev.map(c => (c.status === 'pending' ? { ...c, status: 'approved' } : c))
    );
    showToast(`✓ Approved ${pendingCount} pending payout claims in bulk.`);
  };

  const handleSaveSettings = () => {
    setIsSavingSettings(true);
    try {
      localStorage.setItem('videx_finance_rev_share', creatorRevShare.toString());
      localStorage.setItem('videx_finance_sponsor_rate', districtSponsorRate.toString());
      localStorage.setItem('videx_finance_cpm_rate', adCpmRate.toString());
      localStorage.setItem('videx_finance_plan_fan', districtFanPrice.toString());
      localStorage.setItem('videx_finance_plan_pro', regionalProPrice.toString());
      localStorage.setItem('videx_finance_plan_sponsor', commercialSponsorPrice.toString());
    } catch (e) {}

    setTimeout(() => {
      setIsSavingSettings(false);
      showToast('✓ Platform monetization and revenue share settings saved successfully!');
    }, 400);
  };

  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Date', 'Entity Name', 'Entity Type', 'Type', 'Amount (INR)', 'Status', 'Gateway', 'Reference ID'];
    const rows = transactions.map(t => [
      t.id,
      t.date,
      `"${t.entityName.replace(/"/g, '""')}"`,
      t.entityType,
      t.type,
      t.amount,
      t.status,
      t.gateway,
      t.referenceId,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Videx_Chief_Admin_Financial_Statement_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('📥 Financial statement exported as CSV.');
  };

  // Metrics
  const grossRevenue = 1485500;
  const creatorPayoutTotal = 1039850;
  const platformMargin = grossRevenue - creatorPayoutTotal;
  const pendingPayoutTotal = payoutClaims
    .filter(c => c.status === 'pending')
    .reduce((sum, c) => sum + c.amount, 0);

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch =
      t.entityName.toLowerCase().includes(searchTxQuery.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTxQuery.toLowerCase()) ||
      t.referenceId.toLowerCase().includes(searchTxQuery.toLowerCase());
    const matchesType = filterTxType === 'all' || t.type === filterTxType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {actionFeedback && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{actionFeedback}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="text-xs opacity-70 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Finance Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
                Finance & Payouts Control Center
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                Monetary governance, district creator payout authorization, revenue share, and transaction accounting.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            title="Download full transaction ledger as CSV"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Statement</span>
          </button>
          <button
            onClick={handleBatchApproveAll}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            title="Authorize all pending creator payouts"
          >
            <Check className="w-4 h-4" />
            <span>Approve All Pending ({payoutClaims.filter(c => c.status === 'pending').length})</span>
          </button>
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <button
          onClick={() => setActiveFinanceSection('overview')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeFinanceSection === 'overview'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Financial Overview
        </button>
        <button
          onClick={() => setActiveFinanceSection('payouts')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeFinanceSection === 'payouts'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Creator Payout Claims
          {payoutClaims.filter(c => c.status === 'pending').length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-xs font-extrabold">
              {payoutClaims.filter(c => c.status === 'pending').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveFinanceSection('transactions')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeFinanceSection === 'transactions'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          Transactions Ledger ({transactions.length})
        </button>
        <button
          onClick={() => setActiveFinanceSection('settings')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
            activeFinanceSection === 'settings'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Monetization & Pricing Rules
        </button>
      </div>

      {/* SECTION 1: OVERVIEW */}
      {activeFinanceSection === 'overview' && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/20 shadow-sm">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                <span>Monthly Gross Revenue</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
                ₹{grossRevenue.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+22.4% vs last month</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/20 shadow-sm">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                <span>Creator Rev-Share Pool</span>
                <Tv className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
                ₹{creatorPayoutTotal.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{creatorRevShare}% net distributed to district leads</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-indigo-500/5 to-transparent border border-indigo-500/20 shadow-sm">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                <span>Platform Net Margin</span>
                <Building2 className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
                ₹{platformMargin.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>{100 - creatorRevShare}% platform infrastructure retainage</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 shadow-sm">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-wider">
                <span>Pending Payout Claims</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white mt-2">
                ₹{pendingPayoutTotal.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>{payoutClaims.filter(c => c.status === 'pending').length} claims awaiting clearance</span>
              </div>
            </div>
          </div>

          {/* Revenue Stream Breakdown & District Leaderboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-500" />
                Revenue Streams Breakdown (August 2026)
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    <span>District Member Subscriptions</span>
                    <span className="font-bold">₹6,45,000 (43.4%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: '43.4%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    <span>Commercial District Sponsorships</span>
                    <span className="font-bold">₹4,20,000 (28.3%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full" style={{ width: '28.3%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    <span>Targeted Regional Video Ads</span>
                    <span className="font-bold">₹3,20,150 (21.5%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full rounded-full" style={{ width: '21.5%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    <span>Creator Superchats & Regional Tips</span>
                    <span className="font-bold">₹1,00,350 (6.8%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: '6.8%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Tv className="w-4 h-4 text-blue-500" />
                Top Earning District Broadcasters (Telangana)
              </h3>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
                {[
                  { name: 'Visakhapatnam', views: '4.85M views', payout: '₹1,95,200', status: 'Pending Review' },
                  { name: 'Tadepalligudem', views: '3.42M views', payout: '₹1,48,500', status: 'Pending Review' },
                  { name: 'East Godavari', views: '3.10M views', payout: '₹1,36,500', status: 'Disbursed' },
                  { name: 'Krishna', views: '2.90M views', payout: '₹1,24,000', status: 'Approved' },
                  { name: 'Guntur', views: '2.60M views', payout: '₹1,12,800', status: 'Disbursed' },
                ].map((item, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-zinc-900 dark:text-white">{item.name}</div>
                      <div className="text-zinc-500 dark:text-zinc-400">{item.views}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">{item.payout}</div>
                      <span
                        className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                          item.status === 'Disbursed'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                            : item.status === 'Approved'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                            : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CREATOR PAYOUT CLAIMS QUEUE */}
      {activeFinanceSection === 'payouts' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                District Creator Payout Authorization Queue
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Inspect calculated revenue share claims from regional channel administrators before clearing disbursements.
              </p>
            </div>
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Total Queue Value:{' '}
              <span className="font-black text-zinc-900 dark:text-white">
                ₹{payoutClaims.reduce((s, c) => s + c.amount, 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-zinc-50 dark:bg-zinc-950/50 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-5 py-3 font-semibold">Claim ID & Date</th>
                  <th className="px-5 py-3 font-semibold">District Channel & Creator</th>
                  <th className="px-5 py-3 font-semibold">Payment Destination</th>
                  <th className="px-5 py-3 font-semibold">Period & Views</th>
                  <th className="px-5 py-3 font-semibold">Claim Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {payoutClaims.map(claim => (
                  <tr key={claim.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="px-5 py-4 font-mono">
                      <div className="font-bold text-zinc-900 dark:text-white">{claim.id}</div>
                      <div className="text-xs text-zinc-500">{claim.requestDate}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-bold text-zinc-900 dark:text-white">{claim.channelName}</div>
                      <div className="text-zinc-500 dark:text-zinc-400 text-xs">{claim.creatorName} • {claim.creatorEmail}</div>
                    </td>
                    <td className="px-5 py-4 font-mono text-zinc-700 dark:text-zinc-300">
                      {claim.upiOrBank}
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-zinc-900 dark:text-white">{claim.period}</div>
                      <div className="text-xs text-zinc-500">{(claim.viewsCount / 1000000).toFixed(2)}M Telecast Views</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        ₹{claim.amount.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          claim.status === 'disbursed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : claim.status === 'approved'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                            : claim.status === 'rejected'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                        }`}
                      >
                        {claim.status === 'disbursed' && <CheckCircle2 className="w-3 h-3" />}
                        {claim.status === 'approved' && <Check className="w-3 h-3" />}
                        {claim.status === 'pending' && <Clock className="w-3 h-3" />}
                        {claim.status === 'rejected' && <XCircle className="w-3 h-3" />}
                        {claim.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {claim.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprovePayout(claim.id)}
                              className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-all active:scale-95 cursor-pointer"
                              title="Approve for payment"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleDisbursePayout(claim.id)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition-all active:scale-95 cursor-pointer"
                              title="Disburse immediately via UPI"
                            >
                              Instant Pay
                            </button>
                            <button
                              onClick={() => handleRejectPayout(claim.id)}
                              className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                              title="Reject claim"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {claim.status === 'approved' && (
                          <button
                            onClick={() => handleDisbursePayout(claim.id)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold transition-all active:scale-95 cursor-pointer"
                            title="Execute Bank/UPI transfer"
                          >
                            Disburse Funds
                          </button>
                        )}
                        {claim.status === 'disbursed' && (
                          <span className="text-xs text-zinc-400 font-mono">Paid {claim.disbursedDate || 'Settled'}</span>
                        )}
                        {claim.status === 'rejected' && (
                          <span className="text-xs text-red-400 italic">{claim.notes || 'Rejected'}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: TRANSACTIONS LEDGER */}
      {activeFinanceSection === 'transactions' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search by entity, ID, or reference..."
                  value={searchTxQuery}
                  onChange={e => setSearchTxQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={filterTxType}
                onChange={e => setFilterTxType(e.target.value)}
                className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none font-semibold cursor-pointer"
              >
                <option value="all">All Transaction Types</option>
                <option value="subscription">Subscriptions</option>
                <option value="sponsorship">Sponsorships</option>
                <option value="ad_revenue">Ad Revenue</option>
                <option value="creator_payout">Creator Payouts</option>
              </select>

              <button
                onClick={handleExportCSV}
                className="px-3 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-zinc-50 dark:bg-zinc-950/50 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="px-5 py-3 font-semibold">Date & Tx ID</th>
                  <th className="px-5 py-3 font-semibold">Entity & Account</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Gateway / Ref</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="px-5 py-3.5 font-mono">
                      <div className="font-bold text-zinc-900 dark:text-white">{tx.id}</div>
                      <div className="text-xs text-zinc-500">{tx.date}</div>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-zinc-900 dark:text-white">
                      {tx.entityName}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="capitalize px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs">
                        {tx.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-zinc-500">
                      <div>{tx.gateway}</div>
                      <div className="text-xs text-zinc-400">{tx.referenceId}</div>
                    </td>
                    <td className="px-5 py-3.5 font-extrabold">
                      <span className={tx.amount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                        {tx.amount > 0 ? `+₹${tx.amount.toLocaleString('en-IN')}` : `-₹${Math.abs(tx.amount).toLocaleString('en-IN')}`}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300">
                        {tx.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 4: MONETIZATION & PRICING RULES */}
      {activeFinanceSection === 'settings' && (
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-500" />
                Platform Monetization & Revenue Sharing Engine
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Configure global split percentages, district advertising rates, and membership tiers across all district channels.
              </p>
            </div>

            {/* Rev Share Split Slider */}
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">District Creator Revenue Share</span>
                  <p className="text-xs text-zinc-500">Percentage of ad and subscription revenue disbursed to channel leads.</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{creatorRevShare}%</span>
                  <span className="text-xs text-zinc-400 block">(Platform: {100 - creatorRevShare}%)</span>
                </div>
              </div>
              <input
                type="range"
                min="50"
                max="90"
                step="5"
                value={creatorRevShare}
                onChange={e => setCreatorRevShare(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-zinc-400 font-mono">
                <span>50% Creator / 50% Videx</span>
                <span>70% (Standard)</span>
                <span>90% Maximum Creator Split</span>
              </div>
            </div>

            {/* Pricing Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Monthly Commercial Sponsor Fee (Per District)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">₹</span>
                  <input
                    type="number"
                    value={districtSponsorRate}
                    onChange={e => setDistrictSponsorRate(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm font-bold text-zinc-900 dark:text-white"
                  />
                </div>
                <span className="text-xs text-zinc-500">Applies to district partner banner slots</span>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  Regional Ad CPM Base Multiplier
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">₹</span>
                  <input
                    type="number"
                    value={adCpmRate}
                    onChange={e => setAdCpmRate(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm font-bold text-zinc-900 dark:text-white"
                  />
                </div>
                <span className="text-xs text-zinc-500">Per 1,000 verified regional video impressions</span>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-950/50 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-2">
                <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                  District Fan Membership (Monthly)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">₹</span>
                  <input
                    type="number"
                    value={districtFanPrice}
                    onChange={e => setDistrictFanPrice(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm font-bold text-zinc-900 dark:text-white"
                  />
                </div>
                <span className="text-xs text-zinc-500">Custom badges & chat perks for supporters</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleSaveSettings}
                disabled={isSavingSettings}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                {isSavingSettings ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Monetization Configuration</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
