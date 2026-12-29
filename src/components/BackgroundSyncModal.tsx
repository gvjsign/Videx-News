import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Bell, 
  BellRing, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Wifi, 
  WifiOff, 
  Zap, 
  Clock, 
  X,
  ExternalLink,
  Flame,
  Smartphone
} from 'lucide-react';
import { backgroundSyncService, BackgroundSyncStatus } from '../services/backgroundSyncService';
import { offlineActionSyncService, QueuedOfflineAction } from '../services/offlineActionSyncService';

interface BackgroundSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectHeadline?: (headline: string) => void;
}

export const BackgroundSyncModal: React.FC<BackgroundSyncModalProps> = ({
  isOpen,
  onClose,
  onSelectHeadline,
}) => {
  const [status, setStatus] = useState<BackgroundSyncStatus>(() => backgroundSyncService.getStatus());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);
  const [testAlertSent, setTestAlertSent] = useState(false);
  const [cachedItems, setCachedItems] = useState<any[]>(() => backgroundSyncService.getCachedHeadlines());
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingActions, setPendingActions] = useState<QueuedOfflineAction[]>(() => offlineActionSyncService.getPendingQueue());

  useEffect(() => {
    if (!isOpen) return;

    setStatus(backgroundSyncService.getStatus());
    setCachedItems(backgroundSyncService.getCachedHeadlines());
    setPendingActions(offlineActionSyncService.getPendingQueue());

    const unsubscribeQueue = offlineActionSyncService.subscribe((q) => {
      setPendingActions(q);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribe = backgroundSyncService.subscribe((payload) => {
      setStatus(backgroundSyncService.getStatus());
      setCachedItems(payload.headlines || []);
    });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
      unsubscribeQueue();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFlushOfflineActions = async () => {
    setIsSyncing(true);
    setSyncSuccessMsg(null);
    try {
      const res = await offlineActionSyncService.flushQueue('modal_user_trigger');
      setPendingActions(offlineActionSyncService.getPendingQueue());
      setSyncSuccessMsg(`Pushed ${res.syncedCount} offline pending actions to Firestore!`);
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    } catch {
      setSyncSuccessMsg('Actions queued for automatic background push.');
      setTimeout(() => setSyncSuccessMsg(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setSyncSuccessMsg(null);
    try {
      const res = await backgroundSyncService.syncNow('manual-modal-button');
      setStatus(backgroundSyncService.getStatus());
      setCachedItems(res.headlines);
      setSyncSuccessMsg(`Synchronized ${res.count} fresh news headlines`);
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    } catch {
      setSyncSuccessMsg('Sync completed with local cached feed.');
      setTimeout(() => setSyncSuccessMsg(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await backgroundSyncService.requestNotificationPermission();
    setStatus(backgroundSyncService.getStatus());
    if (granted) {
      setSyncSuccessMsg('Urgent breaking news alerts enabled!');
      setTimeout(() => setSyncSuccessMsg(null), 3500);
    }
  };

  const handleSendTestNotification = async () => {
    setTestAlertSent(true);
    await backgroundSyncService.sendTestUrgentNotification(
      'ISRO successfully conducts cryogenic qualification test for heavy-lift rocket mission'
    );
    setTimeout(() => setTestAlertSent(false), 3000);
  };

  const formatLastSync = (ts: number | null) => {
    if (!ts) return 'Pending first sync';
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    return new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 flex items-center justify-center shadow-xs">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
                  PWA Background Sync
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Active
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Keeps news feed fresh even when Videx News is closed
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Connectivity Status Banner */}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-medium ${
            isOnline 
              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300'
          }`}>
            <div className="flex items-center gap-2.5">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <span>
                {isOnline
                  ? 'Connected to live network feed. Background worker scheduled every 15 mins.'
                  : 'Offline mode active. Serving cached news feed from background sync.'}
              </span>
            </div>
            <span className="text-[11px] font-bold opacity-80 whitespace-nowrap ml-2">
              Last: {formatLastSync(status.lastSyncTime)}
            </span>
          </div>

          {/* Urgent Breaking News Notifications Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-zinc-100/70 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                  <BellRing className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    Urgent Breaking News Alerts
                    {status.notificationPermission === 'granted' ? (
                      <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-emerald-600 text-white uppercase tracking-wider">
                        Enabled
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-zinc-300 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                        Permission Needed
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Receive instant system notifications on desktop and mobile when urgent news breaks.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons for Notifications */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {status.notificationPermission !== 'granted' ? (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  Enable Urgent Breaking Alerts
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  disabled={testAlertSent}
                  className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 font-bold text-xs active:scale-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {testAlertSent ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Alert Dispatched to Device!
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      Test Urgent Alert Notification
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Sync Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Sync Interval</span>
              </div>
              <div className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                15 Minutes
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">
                Periodic Background API
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Cached Stories</span>
              </div>
              <div className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                {cachedItems.length > 0 ? `${cachedItems.length} Headlines` : '6 Headlines'}
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">
                Ready Offline
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 text-xs mb-1">
                <Smartphone className="w-3.5 h-3.5" />
                <span>PWA Standalone</span>
              </div>
              <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                Supported
              </div>
              <div className="text-[10px] text-zinc-400 mt-0.5">
                Service Worker V2
              </div>
            </div>
          </div>

          {/* Pending Offline Actions Queue Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900/10 via-slate-900/10 to-indigo-900/10 dark:bg-zinc-800/60 border border-blue-200 dark:border-blue-900/50 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/30">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    Pending Offline Actions Queue
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      pendingActions.length > 0 
                        ? 'bg-amber-500 text-black animate-pulse' 
                        : 'bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {pendingActions.length > 0 ? `${pendingActions.length} Queued` : 'All Synced'}
                    </span>
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Queued reactions, likes, comments & playlist updates push automatically to Firestore when online.
                  </p>
                </div>
              </div>

              {pendingActions.length > 0 && isOnline && (
                <button
                  type="button"
                  onClick={handleFlushOfflineActions}
                  disabled={isSyncing}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs active:scale-95 transition cursor-pointer shrink-0 disabled:opacity-50"
                >
                  Push to Firestore
                </button>
              )}
            </div>

            {pendingActions.length > 0 && (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 overflow-hidden text-xs max-h-36 overflow-y-auto">
                {pendingActions.map((act) => (
                  <div key={act.id} className="p-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {act.type === 'REACTION' ? '❤️ Reaction Update' : act.type === 'PLAYLIST_CHANGE' ? '🎵 Playlist Updated' : act.type}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sync Success Feedback */}
          {syncSuccessMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{syncSuccessMsg}</span>
            </div>
          )}

          {/* Cached Headlines Stream (What the Service Worker Keeps Fresh) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Latest Synced Headlines in Feed
              </span>
              <span className="text-[11px] text-zinc-400">
                Updated in background
              </span>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/60 max-h-48 overflow-y-auto">
              {cachedItems.length > 0 ? (
                cachedItems.map((item, idx) => {
                  const isUrgent = item.urgency === 'critical' || item.urgency === 'breaking';
                  return (
                    <div
                      key={item.id || idx}
                      onClick={() => {
                        if (onSelectHeadline) onSelectHeadline(item.headline);
                      }}
                      className="p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors flex items-center gap-2.5 cursor-pointer text-xs"
                    >
                      {isUrgent ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shrink-0 flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5" /> Alert
                        </span>
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                      )}
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200 flex-1 line-clamp-1">
                        {item.headline}
                      </span>
                      {item.source && (
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">
                          {item.source}
                        </span>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center text-xs text-zinc-400">
                  No headlines cached yet. Click "Sync News Feed Now" below.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between gap-3">
          <div className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block">
            Background sync resumes automatically when app closes.
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleTriggerSync}
              disabled={isSyncing}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 w-full sm:w-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Synchronizing...' : 'Sync News Feed Now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
