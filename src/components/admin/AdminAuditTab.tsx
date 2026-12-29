import React, { useState } from 'react';
import {
  Activity,
  Search,
  Shield,
  Clock,
  Download,
  Filter,
  CheckCircle2,
  DollarSign,
  UserCheck,
  Flag,
  Tv,
} from 'lucide-react';

export interface AuditLogItem {
  id: string;
  timestamp: string;
  category: 'AUTH' | 'ROLE_CHANGE' | 'FINANCE_PAYOUT' | 'CONTENT_TAKEDOWN' | 'CHANNEL_UPDATE' | 'SYSTEM_CONFIG';
  action: string;
  target: string;
  actor: string;
  details?: string;
}

export const formatAuditTimestamp = (raw: string): string => {
  if (!raw) return '';
  // If already matches '01 Sep 2026...'
  if (/^\d{2}\s+[A-Za-z]{3}\s+\d{4}/.test(raw)) {
    return raw;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}:\d{2}:\d{2}))?/);
  if (match) {
    const [, year, month, day, time] = match;
    const monthName = months[parseInt(month, 10) - 1] || month;
    return time ? `${day} ${monthName} ${year}, ${time}` : `${day} ${monthName} ${year}`;
  }
  return raw;
};

const INITIAL_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'log-8912',
    timestamp: '01 Sep 2026, 07:02:14',
    category: 'AUTH',
    action: 'CHIEF_ADMIN_LOGIN',
    target: 'Console Session (IP 157.48.21.90)',
    actor: 'gvksign@gmail.com',
    details: 'Authenticated with biometric 2FA',
  },
  {
    id: 'log-8911',
    timestamp: '01 Sep 2026, 06:45:00',
    category: 'FINANCE_PAYOUT',
    action: 'PAYOUT_CLAIM_SUBMITTED',
    target: 'Visakhapatnam (₹1,95,200)',
    actor: 'vizag.desk@broadcastmedia.in',
    details: 'August 2026 Telecast Revenue Share Claim',
  },
  {
    id: 'log-8910',
    timestamp: '01 Sep 2026, 05:40:12',
    category: 'FINANCE_PAYOUT',
    action: 'BATCH_SUBSCRIPTION_SETTLED',
    target: '42 District Pro Subscribers (₹10,458)',
    actor: 'payment_gateway_cron',
    details: 'UPI Auto-debit settlement',
  },
  {
    id: 'log-8909',
    timestamp: '31 Aug 2026, 22:15:33',
    category: 'ROLE_CHANGE',
    action: 'ROLE_ASSIGNED',
    target: 'K. Venkata Raman (district_lead)',
    actor: 'gvksign@gmail.com',
    details: 'Designated West Godavari Broadcasting Authority',
  },
  {
    id: 'log-8908',
    timestamp: '31 Aug 2026, 14:10:33',
    category: 'CONTENT_TAKEDOWN',
    action: 'VIDEO_FLAGGED',
    target: 'Polavaram Dam Spillway Water Levels Live (v-wg-2)',
    actor: 'auto_safety_monitor',
    details: 'Automated civic advisory review trigger',
  },
  {
    id: 'log-8907',
    timestamp: '30 Aug 2026, 11:20:45',
    category: 'FINANCE_PAYOUT',
    action: 'PAYOUT_APPROVED',
    target: 'Krishna (₹1,24,000)',
    actor: 'gvksign@gmail.com',
    details: 'Approved for ICICI direct disbursement',
  },
  {
    id: 'log-8906',
    timestamp: '29 Aug 2026, 14:00:10',
    category: 'FINANCE_PAYOUT',
    action: 'PAYOUT_DISBURSED',
    target: 'Guntur (₹1,12,800)',
    actor: 'chief_admin_ops',
    details: 'Disbursed via UPI reference UPI-PAY-GUNTUR-885',
  },
  {
    id: 'log-8905',
    timestamp: '28 Aug 2026, 16:30:00',
    category: 'CHANNEL_UPDATE',
    action: 'CHANNEL_VERIFIED',
    target: 'East Godavari',
    actor: 'gvksign@gmail.com',
    details: 'Official state district broadcast verification badge',
  },
];

export const AdminAuditTab: React.FC = () => {
  const [logs] = useState<AuditLogItem[]>(() => {
    try {
      const raw = localStorage.getItem('videx_audit_logs');
      if (raw) {
        const stored = JSON.parse(raw);
        if (Array.isArray(stored) && stored.length > 0) {
          return [...stored, ...INITIAL_AUDIT_LOGS];
        }
      }
    } catch (e) {
      console.warn('Failed to load audit logs from localStorage', e);
    }
    return INITIAL_AUDIT_LOGS;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleExportLogs = () => {
    const headers = ['Log ID', 'Timestamp', 'Category', 'Action', 'Target Entity', 'Actor', 'Details'];
    const rows = logs.map(l => [
      l.id,
      `"${formatAuditTimestamp(l.timestamp)}"`,
      l.category,
      l.action,
      `"${l.target.replace(/"/g, '""')}"`,
      `"${l.actor.replace(/"/g, '""')}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Videx_Security_Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('📥 Exported system audit logs as CSV.');
  };

  const filteredLogs = logs.filter(l => {
    const matchesSearch =
      l.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.details && l.details.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = filterCategory === 'all' || l.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMsg && (
        <div className="p-3.5 bg-zinc-800 text-white border border-zinc-700 rounded-xl text-sm font-semibold flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg(null)} className="text-xs opacity-70 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-red-500" />
            System & Security Audit Logs
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
            Immutable chronological ledger of administrative operations, monetary authorizations, and role assignments.
          </p>
        </div>

        <button
          onClick={handleExportLogs}
          className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search audit actions, targets, or actors..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500/30"
          />
        </div>

        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="px-3 py-2 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white outline-none font-semibold cursor-pointer"
        >
          <option value="all">All Event Categories</option>
          <option value="FINANCE_PAYOUT">Finance & Payouts</option>
          <option value="ROLE_CHANGE">Role & Permission Updates</option>
          <option value="CONTENT_TAKEDOWN">Content & Moderation</option>
          <option value="CHANNEL_UPDATE">District Channel Updates</option>
          <option value="AUTH">Authentication & Sessions</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead className="bg-zinc-50 dark:bg-zinc-950/50 text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="px-5 py-3 font-semibold">Timestamp</th>
              <th className="px-5 py-3 font-semibold">Event Type</th>
              <th className="px-5 py-3 font-semibold">Target Resource</th>
              <th className="px-5 py-3 font-semibold">Actor Identity</th>
              <th className="px-5 py-3 font-semibold">Context / Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredLogs.map(log => (
              <tr key={log.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                <td className="px-5 py-3.5 font-mono text-xs text-zinc-600 dark:text-zinc-400 font-semibold">
                  {formatAuditTimestamp(log.timestamp)}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-black uppercase tracking-wider ${
                      log.category === 'FINANCE_PAYOUT'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : log.category === 'ROLE_CHANGE'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                        : log.category === 'CONTENT_TAKEDOWN'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                        : log.category === 'AUTH'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                        : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="px-5 py-3.5 font-bold text-zinc-900 dark:text-white">
                  {log.target}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{log.actor}</span>
                </td>
                <td className="px-5 py-3.5 text-zinc-500 text-xs">
                  {log.details || '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
