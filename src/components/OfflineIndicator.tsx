import React, { useState, useEffect } from 'react';
import {
  WifiOff,
  RefreshCw,
  List,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  X,
  Trash2,
  Activity,
  Zap,
} from 'lucide-react';
import { backgroundSyncService, SyncAttemptLog } from '../services/backgroundSyncService';
import { offlineActionSyncService, QueuedOfflineAction } from '../services/offlineActionSyncService';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [queuedActions, setQueuedActions] = useState<QueuedOfflineAction[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncAttemptLog[]>(() =>
    backgroundSyncService.getSyncLogs()
  );
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribeQueue = offlineActionSyncService.subscribe(setQueuedActions);
    setQueuedActions(offlineActionSyncService.getPendingQueue());

    const unsubscribeLogs = backgroundSyncService.subscribeLogs(setSyncLogs);
    setSyncLogs(backgroundSyncService.getSyncLogs());

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribeQueue();
      unsubscribeLogs();
    };
  }, []);

  const latestAttempt = syncLogs[0] || null;
  const lastSyncTime = latestAttempt?.timestamp || backgroundSyncService.getLastSyncTime();
  const lastSyncStatus: 'success' | 'error' | 'idle' = latestAttempt
    ? latestAttempt.status
    : lastSyncTime
    ? 'success'
    : 'idle';

  const formattedLastAttempt = lastSyncTime
    ? new Date(lastSyncTime).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'No sync attempts recorded yet';

  const handleSyncNow = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const [newsResult] = await Promise.all([
        backgroundSyncService.syncNow('manual-sync-now'),
        offlineActionSyncService.flushQueue('manual_sync_now').catch(() => ({ syncedCount: 0, remainingCount: queuedActions.length })),
      ]);
      if (newsResult.success) {
        setSyncFeedback(`Synced ${newsResult.count} headlines`);
      } else {
        setSyncFeedback(newsResult.errorMessage || 'Sync failed — offline');
      }
    } finally {
      setTimeout(() => {
        setIsSyncing(false);
      }, 900);
      setTimeout(() => {
        setSyncFeedback(null);
      }, 4000);
    }
  };

  const handleForceSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const [newsResult, flushResult] = await Promise.all([
        backgroundSyncService.syncNow('force-sync-manual'),
        offlineActionSyncService.flushQueue('force_sync_click').catch(() => ({ syncedCount: 0, remainingCount: queuedActions.length })),
      ]);
      const totalSynced = (newsResult.count || 0) + (flushResult.syncedCount || 0);
      setSyncFeedback(`Force synced: ${totalSynced} items processed`);
    } finally {
      setTimeout(() => {
        setIsSyncing(false);
      }, 900);
      setTimeout(() => {
        setSyncFeedback(null);
      }, 4000);
    }
  };

  if (isOnline && !isLogsModalOpen && !isSyncing && queuedActions.length === 0) {
    return null;
  }

  return (
    <>
      <div
        className={`fixed bottom-4 left-4 z-50 flex flex-col gap-2 rounded-2xl bg-zinc-900/95 dark:bg-black/95 text-white border px-4 py-3 text-xs font-semibold shadow-2xl backdrop-blur-md transition-all duration-300 max-w-md ${
          isSyncing
            ? 'border-blue-500/60 ring-2 ring-blue-500/20 animate-pulse'
            : 'border-white/20 animate-in slide-in-from-bottom-2 duration-200'
        }`}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isSyncing
                  ? 'bg-blue-400 animate-ping'
                  : isOnline
                  ? 'bg-emerald-500'
                  : 'bg-amber-500 animate-pulse'
              }`}
            />
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isOnline ? 'Sync Queue Active' : 'Offline Mode'} — {queuedActions.length}{' '}
              {queuedActions.length === 1 ? 'action' : 'actions'} queued
            </span>
          </div>

          {/* Visual Status Badge with Color-Coded Dot & Hoverable Tooltip */}
          <div className="relative group inline-flex items-center">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-help transition-colors ${
                lastSyncStatus === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : lastSyncStatus === 'error'
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  : 'bg-zinc-800 text-zinc-300 border-white/10'
              }`}
              aria-label={`Last sync status: ${lastSyncStatus === 'success' ? 'Success' : lastSyncStatus === 'error' ? 'Error' : 'Pending'}. Last attempt: ${formattedLastAttempt}`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  lastSyncStatus === 'success'
                    ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]'
                    : lastSyncStatus === 'error'
                    ? 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]'
                    : 'bg-amber-400'
                }`}
              />
              <span>
                {lastSyncStatus === 'success'
                  ? 'Success'
                  : lastSyncStatus === 'error'
                  ? 'Error'
                  : 'No Sync'}
              </span>
            </div>

            {/* Hoverable Tooltip showing Timestamp of Last Attempt */}
            <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-50 w-56">
              <div className="w-full rounded-xl bg-zinc-950 border border-white/15 px-3 py-2 text-[10px] text-zinc-200 shadow-xl space-y-1">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>Last Sync Attempt</span>
                  <span
                    className={
                      lastSyncStatus === 'success'
                        ? 'text-emerald-400'
                        : lastSyncStatus === 'error'
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }
                  >
                    {lastSyncStatus.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-zinc-400 font-mono">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{formattedLastAttempt}</span>
                </div>
                {latestAttempt?.errorMessage && (
                  <p className="text-rose-300/90 truncate pt-0.5 border-t border-white/10">
                    {latestAttempt.errorMessage}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons Row: Sync Now & Sync Logs */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="text-[10px] text-zinc-400 truncate">
            {syncFeedback || `Last attempt: ${formattedLastAttempt}`}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsLogsModalOpen(true)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-200 text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
              title="View last 10 background sync status logs"
            >
              <FileText className="w-3 h-3 text-blue-400" />
              <span>Logs ({syncLogs.length})</span>
            </button>

            <button
              type="button"
              onClick={handleSyncNow}
              disabled={isSyncing}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
            </button>

            <button
              type="button"
              onClick={handleForceSync}
              disabled={isSyncing}
              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer shadow-xs"
              title="Force sync all offline queue items & refresh network state"
            >
              <Zap className={`w-3 h-3 ${isSyncing ? 'animate-bounce text-amber-200' : ''}`} />
              <span>Force Sync</span>
            </button>
          </div>
        </div>

        {/* Queued Actions List */}
        {queuedActions.length > 0 && (
          <div className="border-t border-white/10 pt-2 mt-0.5">
            <p className="flex items-center gap-1.5 text-[10px] text-zinc-400 mb-1.5 uppercase font-bold">
              <List className="w-3 h-3" />
              Queued Actions ({queuedActions.length})
            </p>
            <ul className="max-h-28 overflow-y-auto space-y-1 pr-1">
              {queuedActions.map((action) => (
                <li key={action.id} className="text-[10px] font-mono text-zinc-300 truncate">
                  • {action.type}: {action.payload.video?.title || action.payload.channelId || 'Action'}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Smooth 'loading' pulse effect status bar during sync */}
        {isSyncing && (
          <div className="space-y-1 pt-1">
            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden p-0.5">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            </div>
            <div className="flex items-center justify-between text-[10px] text-blue-300 font-medium animate-pulse">
              <span>Fetching latest headlines & syncing queue...</span>
              <span>Active</span>
            </div>
          </div>
        )}
      </div>

      {/* Sync Logs Modal (Last 10 backgroundSyncService sync status attempts) */}
      {isLogsModalOpen && (
        <div className="fixed inset-0 z-[150] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white">
                    Background Sync Logs
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Last 10 sync status attempts & connectivity diagnostics
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsLogsModalOpen(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1">
              {syncLogs.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Clock className="w-8 h-8 text-zinc-400 mx-auto" />
                  <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    No sync attempts recorded yet
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
                    Click &ldquo;Sync Now&rdquo; below to trigger an immediate headline and data fetch.
                  </p>
                </div>
              ) : (
                syncLogs.map((log, idx) => {
                  const isSuccess = log.status === 'success';
                  return (
                    <div
                      key={log.id}
                      className={`p-3 rounded-2xl border text-xs transition-all ${
                        isSuccess
                          ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/50'
                          : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isSuccess ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          )}
                          <span className="font-bold text-zinc-900 dark:text-white">
                            #{idx + 1} • {isSuccess ? 'Sync Succeeded' : 'Sync Failed'}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-[10px] font-mono text-zinc-700 dark:text-zinc-300">
                            {log.reason}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
                        <span>
                          Headlines cached: <strong>{log.headlineCount}</strong>
                          {log.durationMs !== undefined ? ` • ${log.durationMs}ms` : ''}
                        </span>
                        <span className="font-mono text-[10px]">
                          {new Date(log.timestamp).toLocaleDateString()}
                        </span>
                      </div>

                      {log.errorMessage && (
                        <div className="mt-2 px-2.5 py-1.5 rounded-xl bg-rose-100/80 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 text-[11px] text-rose-800 dark:text-rose-300 font-mono break-words">
                          Error: {log.errorMessage}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => backgroundSyncService.clearSyncLogs()}
                disabled={syncLogs.length === 0}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Logs</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSyncNow}
                  disabled={isSyncing}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogsModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};


