// PWA Background Sync & Urgent Breaking News Alerts Service
// Keeps news feed fresh in CacheStorage & IndexedDB even when the app is closed,
// and displays native system notifications for urgent breaking news.

export interface SyncHeadlinesPayload {
  headlines: Array<{
    id: string;
    headline: string;
    source?: string;
    category?: string;
    urgency?: 'critical' | 'breaking' | 'trending' | 'normal';
    timestamp?: string;
  }>;
  urgentAlerts?: any[];
  timestamp: number;
  reason?: string;
}

export interface SyncAttemptLog {
  id: string;
  timestamp: number;
  reason: string;
  status: 'success' | 'error';
  headlineCount: number;
  errorMessage?: string;
  durationMs?: number;
}

export interface BackgroundSyncStatus {
  isServiceWorkerSupported: boolean;
  isPeriodicSyncSupported: boolean;
  isBackgroundSyncSupported: boolean;
  isNotificationSupported: boolean;
  notificationPermission: NotificationPermission;
  isUrgentAlertsEnabled: boolean;
  lastSyncTime: number | null;
  cachedHeadlineCount: number;
  lastSyncStatus?: 'success' | 'error' | null;
  lastSyncAttemptTime?: number | null;
}

const STORAGE_KEY_LAST_SYNC = 'videx_pwa_last_news_sync';
const STORAGE_KEY_CACHED_HEADLINES = 'videx_pwa_cached_headlines';
const STORAGE_KEY_URGENT_ALERTS_ENABLED = 'videx_urgent_notifications_enabled';
const STORAGE_KEY_SYNC_LOGS = 'videx_pwa_sync_attempt_logs';
const SYNC_TAG_PERIODIC = 'breaking-news-sync';
const SYNC_TAG_ONESHOT = 'sync-news-feed';

class BackgroundSyncService {
  private isInitialized = false;
  private swRegistration: ServiceWorkerRegistration | null = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private syncListeners: Set<(payload: SyncHeadlinesPayload) => void> = new Set();
  private logListeners: Set<(logs: SyncAttemptLog[]) => void> = new Set();
  private foregroundSyncTimer: any = null;

  constructor() {
    // Lazy initialized on client start
  }

  public async init(): Promise<void> {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    console.log('[PWA Background Sync] Initializing service...');

    // 1. Setup BroadcastChannel listener for SW background messages
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel('videx-news-sync');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'NEWS_FEED_SYNC_COMPLETE') {
            this.handleSyncComplete(event.data);
          }
        };
      } catch (e) {
        console.warn('[PWA Background Sync] BroadcastChannel not supported:', e);
      }
    }

    // 2. Register Service Worker and Background Sync hooks
    if ('serviceWorker' in navigator) {
      try {
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data?.type === 'NEWS_FEED_SYNC_COMPLETE') {
            this.handleSyncComplete(event.data);
          }
        });

        const registration = await navigator.serviceWorker.ready;
        this.swRegistration = registration;
        console.log('[PWA Background Sync] Service Worker ready with scope:', registration.scope);

        // Attempt Periodic Background Sync registration
        await this.registerPeriodicSync(registration);

        // Attempt one-shot Background Sync registration
        await this.registerOneShotSync(registration);
      } catch (err) {
        console.warn('[PWA Background Sync] SW registration check warning:', err);
      }
    }

    // 3. Foreground heartbeat: sync every 15 minutes when app is open
    this.foregroundSyncTimer = setInterval(() => {
      this.syncNow('foreground-interval-sync').catch(() => {});
    }, 15 * 60 * 1000);

    // 4. Initial quick refresh if cached news is older than 15 minutes
    const lastSync = this.getLastSyncTime();
    if (!lastSync || Date.now() - lastSync > 15 * 60 * 1000) {
      setTimeout(() => {
        this.syncNow('initial-mount-sync').catch(() => {});
      }, 1500);
    }
  }

  // Register Periodic Background Sync (runs in background when app is closed)
  public async registerPeriodicSync(reg?: ServiceWorkerRegistration): Promise<boolean> {
    const registration = reg || this.swRegistration;
    if (!registration) return false;

    if ('periodicSync' in registration) {
      try {
        const periodicSync = (registration as any).periodicSync;
        const status = (navigator as any).permissions
          ? await (navigator as any).permissions.query({ name: 'periodic-background-sync' as any })
          : { state: 'granted' };

        if (status.state === 'granted' || status.state === 'prompt') {
          await periodicSync.register(SYNC_TAG_PERIODIC, {
            // Suggest 15 minute interval (in milliseconds)
            minInterval: 15 * 60 * 1000,
          });
          console.log('[PWA Background Sync] Periodic Background Sync registered successfully (15m interval).');
          return true;
        } else {
          console.info('[PWA Background Sync] Periodic Background Sync permission state:', status.state);
        }
      } catch (e) {
        console.warn('[PWA Background Sync] Periodic Background Sync registration note:', e);
      }
    }
    return false;
  }

  // Register One-Shot Background Sync (fires as soon as device regains network)
  public async registerOneShotSync(reg?: ServiceWorkerRegistration): Promise<boolean> {
    const registration = reg || this.swRegistration;
    if (!registration) return false;

    if ('sync' in registration) {
      try {
        await (registration as any).sync.register(SYNC_TAG_ONESHOT);
        console.log('[PWA Background Sync] One-shot Background Sync registered.');
        return true;
      } catch (e) {
        console.warn('[PWA Background Sync] SyncManager registration note:', e);
      }
    }
    return false;
  }

  // Request native Notification permission for urgent breaking news
  public async requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      localStorage.setItem(STORAGE_KEY_URGENT_ALERTS_ENABLED, 'true');
      return true;
    }

    try {
      const permission = await Notification.requestPermission();
      const granted = permission === 'granted';
      localStorage.setItem(STORAGE_KEY_URGENT_ALERTS_ENABLED, granted ? 'true' : 'false');

      if (granted && this.swRegistration) {
        // Re-attempt periodic sync registration once notification permissions are granted
        await this.registerPeriodicSync(this.swRegistration);
      }
      return granted;
    } catch (e) {
      console.error('[PWA Background Sync] Notification permission request failed:', e);
      return false;
    }
  }

  // Send a test urgent breaking news notification to verify on-device delivery
  public async sendTestUrgentNotification(headline?: string): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission !== 'granted') {
      const granted = await this.requestNotificationPermission();
      if (!granted) return false;
    }

    const testHeadline =
      headline ||
      'ISRO successfully conducts high-thrust cryogenic engine qualification test for lunar mission';

    // Prefer triggering through active ServiceWorker registration
    if (this.swRegistration?.active) {
      this.swRegistration.active.postMessage({
        type: 'TEST_URGENT_NOTIFICATION',
        headline: testHeadline,
      });
      return true;
    }

    // Direct notification fallback
    try {
      new Notification('🚨 Urgent Breaking News | Videx News', {
        body: testHeadline,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `test-urgent-${Date.now()}`,
        requireInteraction: true,
      });
      return true;
    } catch (e) {
      console.error('[PWA Background Sync] Test notification fallback error:', e);
      return false;
    }
  }

  private recordSyncAttempt(attempt: Omit<SyncAttemptLog, 'id'>): SyncAttemptLog {
    const entry: SyncAttemptLog = {
      ...attempt,
      id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    try {
      const current = this.getSyncLogs();
      const updated = [entry, ...current].slice(0, 10);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY_SYNC_LOGS, JSON.stringify(updated));
      }
      this.logListeners.forEach((listener) => {
        try {
          listener(updated);
        } catch (err) {
          console.error('[PWA Background Sync] Log listener error:', err);
        }
      });
    } catch (e) {
      console.warn('[PWA Background Sync] Failed to record sync attempt log:', e);
    }
    return entry;
  }

  public getSyncLogs(): SyncAttemptLog[] {
    try {
      if (typeof window === 'undefined') return [];
      const saved = localStorage.getItem(STORAGE_KEY_SYNC_LOGS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 10);
      }
    } catch {
      // ignore parse errors
    }
    return [];
  }

  public clearSyncLogs(): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY_SYNC_LOGS);
      }
      this.logListeners.forEach((listener) => listener([]));
    } catch {
      // ignore
    }
  }

  public subscribeLogs(callback: (logs: SyncAttemptLog[]) => void): () => void {
    this.logListeners.add(callback);
    return () => {
      this.logListeners.delete(callback);
    };
  }

  // Trigger immediate news feed sync (both via SW and direct fetch fallback)
  public async syncNow(reason: string = 'manual-ui-trigger'): Promise<{ success: boolean; headlines: any[]; count: number; errorMessage?: string }> {
    const startTime = Date.now();
    console.log(`[PWA Background Sync] Triggering immediate sync (${reason})...`);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cached = this.getCachedHeadlines();
      const errorMsg = 'Device is offline. Network connection unavailable.';
      this.recordSyncAttempt({
        timestamp: Date.now(),
        reason,
        status: 'error',
        headlineCount: cached.length,
        errorMessage: errorMsg,
        durationMs: Date.now() - startTime,
      });
      return { success: false, headlines: cached, count: cached.length, errorMessage: errorMsg };
    }

    // Signal ServiceWorker to sync in background
    if (this.swRegistration?.active) {
      this.swRegistration.active.postMessage({
        type: 'TRIGGER_NEWS_SYNC',
        reason,
      });
    }

    // Also fetch directly so the current client updates immediately without waiting
    try {
      const res = await fetch('/api/latest-news?sync=true', {
        headers: { 'X-PWA-Sync': 'true', 'X-Sync-Reason': reason },
      });
      if (res.ok) {
        const data = await res.json();
        const headlines = data?.headlines || [];
        if (headlines.length > 0) {
          this.handleSyncComplete({
            headlines,
            urgentAlerts: data?.urgentAlerts || [],
            timestamp: Date.now(),
            reason,
          });
          this.recordSyncAttempt({
            timestamp: Date.now(),
            reason,
            status: 'success',
            headlineCount: headlines.length,
            durationMs: Date.now() - startTime,
          });
          return { success: true, headlines, count: headlines.length };
        } else {
          const emptyMsg = 'Server returned an empty headlines payload.';
          this.recordSyncAttempt({
            timestamp: Date.now(),
            reason,
            status: 'error',
            headlineCount: 0,
            errorMessage: emptyMsg,
            durationMs: Date.now() - startTime,
          });
          return { success: false, headlines: [], count: 0, errorMessage: emptyMsg };
        }
      } else {
        const statusErr = `HTTP ${res.status}: ${res.statusText || 'Failed to fetch latest news'}`;
        const cached = this.getCachedHeadlines();
        this.recordSyncAttempt({
          timestamp: Date.now(),
          reason,
          status: 'error',
          headlineCount: cached.length,
          errorMessage: statusErr,
          durationMs: Date.now() - startTime,
        });
        return { success: false, headlines: cached, count: cached.length, errorMessage: statusErr };
      }
    } catch (e: any) {
      console.warn('[PWA Background Sync] Direct sync fetch warning:', e);
      const cached = this.getCachedHeadlines();
      const errMsg = e?.message || 'Network request failed while fetching headlines';
      this.recordSyncAttempt({
        timestamp: Date.now(),
        reason,
        status: 'error',
        headlineCount: cached.length,
        errorMessage: errMsg,
        durationMs: Date.now() - startTime,
      });
      return { success: false, headlines: cached, count: cached.length, errorMessage: errMsg };
    }
  }

  // Handle incoming sync completion
  private handleSyncComplete(payload: SyncHeadlinesPayload) {
    if (!payload?.headlines) return;

    localStorage.setItem(STORAGE_KEY_LAST_SYNC, String(payload.timestamp || Date.now()));
    localStorage.setItem(STORAGE_KEY_CACHED_HEADLINES, JSON.stringify(payload.headlines));

    // Dispatch DOM event for any UI listeners
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('videx_news_synced', {
          detail: payload,
        })
      );
    }

    // Call registered callback subscribers
    this.syncListeners.forEach((listener) => {
      try {
        listener(payload);
      } catch (e) {
        console.error('[PWA Background Sync] Subscriber error:', e);
      }
    });
  }

  // Subscribe to sync updates
  public subscribe(callback: (payload: SyncHeadlinesPayload) => void): () => void {
    this.syncListeners.add(callback);
    return () => {
      this.syncListeners.delete(callback);
    };
  }

  // Get cached headlines from storage
  public getCachedHeadlines(): any[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CACHED_HEADLINES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  // Get last sync timestamp
  public getLastSyncTime(): number | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LAST_SYNC);
      return saved ? parseInt(saved, 10) : null;
    } catch {
      return null;
    }
  }

  // Get full diagnostic status
  public getStatus(): BackgroundSyncStatus {
    const isClient = typeof window !== 'undefined';
    const isSW = isClient && 'serviceWorker' in navigator;
    const isPeriodic = isClient && 'ServiceWorkerRegistration' in window && 'periodicSync' in ServiceWorkerRegistration.prototype;
    const isSync = isClient && 'ServiceWorkerRegistration' in window && 'sync' in ServiceWorkerRegistration.prototype;
    const isNotif = isClient && 'Notification' in window;
    const permission = isNotif ? Notification.permission : 'denied';
    const urgentEnabled = isClient ? localStorage.getItem(STORAGE_KEY_URGENT_ALERTS_ENABLED) === 'true' : false;
    const logs = this.getSyncLogs();
    const latestLog = logs[0] || null;

    return {
      isServiceWorkerSupported: isSW,
      isPeriodicSyncSupported: isPeriodic,
      isBackgroundSyncSupported: isSync,
      isNotificationSupported: isNotif,
      notificationPermission: permission,
      isUrgentAlertsEnabled: urgentEnabled,
      lastSyncTime: this.getLastSyncTime(),
      cachedHeadlineCount: this.getCachedHeadlines().length,
      lastSyncStatus: latestLog ? latestLog.status : null,
      lastSyncAttemptTime: latestLog ? latestLog.timestamp : this.getLastSyncTime(),
    };
  }
}

export const backgroundSyncService = new BackgroundSyncService();

