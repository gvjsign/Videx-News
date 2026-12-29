import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { useReadLaterSync } from '../hooks/useReadLaterSync';
import { ReadLaterSyncStatus } from '../services/readLaterSyncService';

export interface SyncStatusBadgeProps {
  className?: string;
  variant?: 'compact' | 'detailed' | 'pill';
  showTimestamp?: boolean;
  showManualTrigger?: boolean;
  onSyncComplete?: (success: boolean) => void;
}

/**
 * Format relative time for last synced timestamp (e.g., "Just now", "2m ago", "1h ago")
 */
function formatRelativeTime(date: Date | null): string {
  if (!date) return 'Never';
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * SyncStatusBadge component that monitors and displays the real-time background sync
 * state for 'Read Later' items, including a 'Last Synced' timestamp and a manual 'Sync Now' trigger.
 */
export const SyncStatusBadge: React.FC<SyncStatusBadgeProps> = ({
  className = '',
  variant = 'pill',
  showTimestamp = true,
  showManualTrigger = true,
  onSyncComplete,
}) => {
  const { status, lastSyncedAt, itemsCount, isOnline, isAuthenticated, error, syncNow } = useReadLaterSync();
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  const [, setTick] = useState(0);

  // Periodic tick every 15 seconds to update relative timestamp ("Just now" -> "1m ago")
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const isSyncing = status === 'syncing' || isManualSyncing;

  const handleManualSync = useCallback(async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isSyncing) return;

    setIsManualSyncing(true);
    try {
      const success = await syncNow();
      if (success) {
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: '☁️ Read Later items successfully synced with cloud!',
          })
        );
      } else if (!isOnline) {
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: '⚠️ Offline mode: Read Later stored locally and will push when online.',
          })
        );
      } else if (!isAuthenticated) {
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: 'ℹ️ Sign in with Google to sync your Read Later stories across devices.',
          })
        );
      }
      onSyncComplete?.(success);
    } catch (err) {
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '❌ Sync failed. Please check network and try again.',
        })
      );
      onSyncComplete?.(false);
    } finally {
      setIsManualSyncing(false);
    }
  }, [isSyncing, syncNow, isOnline, isAuthenticated, onSyncComplete]);

  // Derived display state
  const stateConfig = useMemo(() => {
    if (isSyncing) {
      return {
        label: 'Syncing cloud...',
        icon: RefreshCw,
        iconClass: 'animate-spin text-blue-600 dark:text-blue-400',
        badgeClass: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300',
        tooltip: 'Actively pushing and reconciling Read Later items with your cloud account...',
      };
    }
    if (!isOnline || status === 'offline') {
      return {
        label: 'Offline (Local)',
        icon: CloudOff,
        iconClass: 'text-amber-600 dark:text-amber-400',
        badgeClass: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400',
        tooltip: 'You are currently offline. Changes are saved locally and will automatically push when reconnected.',
      };
    }
    if (!isAuthenticated) {
      return {
        label: 'Local Only',
        icon: Cloud,
        iconClass: 'text-zinc-500 dark:text-zinc-400',
        badgeClass: 'bg-zinc-100 dark:bg-zinc-800/80 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400',
        tooltip: 'Sign in to automatically sync your Read Later stories across mobile, tablet, and desktop.',
      };
    }
    if (status === 'error') {
      return {
        label: 'Sync Issue',
        icon: AlertCircle,
        iconClass: 'text-red-500 dark:text-red-400',
        badgeClass: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400',
        tooltip: error || 'A sync issue occurred. Click Sync Now to retry.',
      };
    }
    return {
      label: 'Cloud Synced',
      icon: CheckCircle2,
      iconClass: 'text-emerald-600 dark:text-emerald-400',
      badgeClass: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400',
      tooltip: lastSyncedAt
        ? `Last synchronized with cloud on ${lastSyncedAt.toLocaleDateString()} at ${lastSyncedAt.toLocaleTimeString()}`
        : 'Read Later items are synchronized with your Firestore cloud account.',
    };
  }, [isSyncing, isOnline, status, isAuthenticated, error, lastSyncedAt]);

  const relativeTime = useMemo(() => formatRelativeTime(lastSyncedAt), [lastSyncedAt]);
  const StateIcon = stateConfig.icon;

  // 1. DETAILED CARD VARIANT
  if (variant === 'detailed') {
    return (
      <div 
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${stateConfig.badgeClass} ${className}`}
        title={stateConfig.tooltip}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-white/70 dark:bg-zinc-900/60 shadow-2xs">
            <StateIcon className={`w-4 h-4 ${stateConfig.iconClass}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">{stateConfig.label}</span>
              {itemsCount > 0 && (
                <span className="text-[11px] opacity-75 font-mono">
                  • {itemsCount} {itemsCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
            {showTimestamp && (
              <div className="text-[11px] opacity-80 flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3 opacity-60" />
                <span>Last Synced: <strong>{relativeTime}</strong></span>
                {lastSyncedAt && (
                  <span className="opacity-60 hidden md:inline">
                    ({lastSyncedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {showManualTrigger && (
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-black/5 dark:border-white/10 text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50 active:scale-95 shrink-0"
            title="Trigger immediate background sync with cloud"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        )}
      </div>
    );
  }

  // 2. COMPACT INLINE VARIANT
  if (variant === 'compact') {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${stateConfig.badgeClass} ${className}`}
        title={stateConfig.tooltip}
      >
        <StateIcon className={`w-3 h-3 ${stateConfig.iconClass}`} />
        <span className="font-semibold">{stateConfig.label}</span>
        {showTimestamp && lastSyncedAt && (
          <span className="opacity-75 text-[11px] font-mono">
            • {relativeTime}
          </span>
        )}
        {showManualTrigger && (
          <button
            type="button"
            onClick={handleManualSync}
            disabled={isSyncing}
            className="ml-0.5 p-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors cursor-pointer disabled:opacity-50"
            title="Manual sync now"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>
    );
  }

  // 3. PILL VARIANT (Default - balanced for headers and toolbar strips)
  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border shadow-2xs transition-all ${stateConfig.badgeClass} ${className}`}
      title={stateConfig.tooltip}
    >
      <div className="flex items-center gap-1.5">
        <StateIcon className={`w-3.5 h-3.5 ${stateConfig.iconClass}`} />
        <span>{stateConfig.label}</span>
      </div>

      {showTimestamp && lastSyncedAt && (
        <span className="text-[11px] opacity-75 font-mono hidden sm:inline" title={lastSyncedAt.toLocaleString()}>
          • {relativeTime}
        </span>
      )}

      {showManualTrigger && (
        <button
          type="button"
          onClick={handleManualSync}
          disabled={isSyncing}
          className="flex items-center gap-1 pl-1.5 pr-1 py-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors cursor-pointer disabled:opacity-50 active:scale-95"
          title="Force immediate cloud sync"
          aria-label="Force immediate cloud sync"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider hidden md:inline">
            {isSyncing ? 'Syncing' : 'Sync'}
          </span>
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
        </button>
      )}
    </div>
  );
};
