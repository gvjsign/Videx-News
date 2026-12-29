import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth, isFirebaseConfigured } from '../lib/firebase';
import { 
  ReadLaterArticle, 
  getStoredReadLaterArticles, 
  READ_LATER_STORAGE_KEY, 
  READ_LATER_CLEARED_KEY,
  MAX_READ_LATER 
} from '../utils/readLaterUtils';

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface ReadLaterSyncStatus {
  status: SyncState;
  lastSyncedAt: Date | null;
  itemsCount: number;
  isOnline: boolean;
  isAuthenticated: boolean;
  error?: string | null;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo: auth?.currentUser?.providerData?.map((provider: any) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('[Firestore ReadLater Error]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Current in-memory status
let currentSyncStatus: ReadLaterSyncStatus = {
  status: typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle',
  lastSyncedAt: null,
  itemsCount: 0,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  isAuthenticated: false,
  error: null,
};

let syncTimer: NodeJS.Timeout | null = null;
let debouncePushTimer: NodeJS.Timeout | null = null;
let isSyncInProgress = false;

/**
 * Dispatch sync status update event for React components
 */
function broadcastSyncStatus(statusUpdate: Partial<ReadLaterSyncStatus>) {
  currentSyncStatus = { ...currentSyncStatus, ...statusUpdate };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('videx_read_later_sync_status', {
        detail: currentSyncStatus,
      })
    );
  }
}

/**
 * Merge local articles and cloud articles reconciles updates across devices.
 * For conflicts on same id, newest savedAt wins.
 */
function mergeArticles(local: ReadLaterArticle[], cloud: ReadLaterArticle[]): ReadLaterArticle[] {
  const map = new Map<string, ReadLaterArticle>();

  cloud.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });

  local.forEach((item) => {
    if (!item || !item.id) return;
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
    } else {
      const timeLocal = new Date(item.savedAt || 0).getTime();
      const timeCloud = new Date(existing.savedAt || 0).getTime();
      map.set(item.id, timeLocal >= timeCloud ? item : existing);
    }
  });

  return Array.from(map.values())
    .sort((a, b) => new Date(b.savedAt || 0).getTime() - new Date(a.savedAt || 0).getTime())
    .slice(0, MAX_READ_LATER);
}

/**
 * Perform background synchronization with user's Firestore cloud account.
 * Pushes local Read Later items to cloud and pulls items from other devices.
 */
export async function syncReadLaterWithCloud(forcePush = false): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const isOnline = navigator.onLine;
  if (!isFirebaseConfigured || !db || !auth) {
    broadcastSyncStatus({ isOnline, isAuthenticated: false, status: isOnline ? 'idle' : 'offline', error: null });
    return false;
  }

  const user = auth.currentUser;
  const isAuthenticated = Boolean(user && user.uid);

  broadcastSyncStatus({ isOnline, isAuthenticated });

  if (!isOnline) {
    broadcastSyncStatus({ status: 'offline', error: null });
    return false;
  }

  if (!isAuthenticated || !user) {
    broadcastSyncStatus({ status: 'idle', error: null });
    return false;
  }

  if (isSyncInProgress) {
    return false;
  }

  isSyncInProgress = true;
  broadcastSyncStatus({ status: 'syncing', error: null });

  const userId = user.uid;
  const userPath = `users/${userId}`;
  const readLaterColPath = `users/${userId}/readLater`;

  try {
    const localArticles = getStoredReadLaterArticles();
    const localVideosRaw = localStorage.getItem('videx_read_later_ids');
    let localVideoIds: string[] = [];
    try {
      if (localVideosRaw) localVideoIds = JSON.parse(localVideosRaw);
    } catch {}

    // 1. Fetch cloud saved items for cross-device accessibility
    let cloudArticles: ReadLaterArticle[] = [];
    let cloudVideoIds: string[] = [];

    try {
      const userDocSnap = await getDoc(doc(db, 'users', userId));
      if (userDocSnap.exists()) {
        const data = userDocSnap.data();
        if (Array.isArray(data.readLaterArticles)) {
          cloudArticles = data.readLaterArticles;
        }
        if (Array.isArray(data.readLaterIds)) {
          cloudVideoIds = data.readLaterIds;
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }

    // Also check subcollection items if present
    try {
      const subColSnap = await getDocs(collection(db, 'users', userId, 'readLater'));
      if (!subColSnap.empty) {
        const subColArticles: ReadLaterArticle[] = [];
        subColSnap.forEach((docItem) => {
          const d = docItem.data() as ReadLaterArticle;
          if (d && d.id) subColArticles.push(d);
        });
        cloudArticles = mergeArticles(cloudArticles, subColArticles);
      }
    } catch (err) {
      // Non-fatal if subcollection is empty
    }

    // 2. Reconcile / Merge local & cloud items
    const mergedArticles = mergeArticles(localArticles, cloudArticles);
    const mergedVideoIds = Array.from(new Set([...localVideoIds, ...cloudVideoIds]));

    // 3. Push merged state to cloud account
    try {
      await setDoc(
        doc(db, 'users', userId),
        {
          readLaterArticles: mergedArticles,
          readLaterIds: mergedVideoIds,
          lastReadLaterSync: serverTimestamp(),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }

    // Push individual items to subcollection for individual device retrieval
    for (const item of mergedArticles.slice(0, 30)) {
      try {
        await setDoc(
          doc(db, 'users', userId, 'readLater', item.id),
          {
            ...item,
            userId,
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (err) {
        // Individual item write fallback
      }
    }

    // 4. Update local storage with reconciled cross-device items
    const isLocalDifferent = JSON.stringify(localArticles) !== JSON.stringify(mergedArticles);
    if (isLocalDifferent) {
      localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(mergedArticles));
      localStorage.removeItem(READ_LATER_CLEARED_KEY);
      window.dispatchEvent(
        new CustomEvent('videx_read_later_articles_updated', {
          detail: mergedArticles,
        })
      );
    }

    const isVideoIdsDifferent = JSON.stringify(localVideoIds) !== JSON.stringify(mergedVideoIds);
    if (isVideoIdsDifferent) {
      localStorage.setItem('videx_read_later_ids', JSON.stringify(mergedVideoIds));
      window.dispatchEvent(new Event('videx_read_later_updated'));
    }

    const now = new Date();
    broadcastSyncStatus({
      status: 'synced',
      lastSyncedAt: now,
      itemsCount: mergedArticles.length,
      error: null,
    });

    console.log(`[ReadLaterSync] Synced ${mergedArticles.length} items to cloud account for user ${userId}`);
    return true;
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    broadcastSyncStatus({
      status: 'error',
      error: errorMsg,
    });
    console.warn('[ReadLaterSync] Background sync encountered an issue:', err);
    return false;
  } finally {
    isSyncInProgress = false;
  }
}

/**
 * Initialize background sync service listeners and periodic timer.
 * Runs periodically every 30 seconds, on online event, on user login, and on window focus.
 */
export function initReadLaterBackgroundSync(): () => void {
  if (typeof window === 'undefined') return () => {};

  if (!isFirebaseConfigured || !db || !auth) {
    broadcastSyncStatus({
      isOnline: navigator.onLine,
      isAuthenticated: false,
      status: navigator.onLine ? 'idle' : 'offline',
      error: null,
    });
    return () => {};
  }

  // 1. Initial check & sync
  setTimeout(() => {
    syncReadLaterWithCloud();
  }, 1500);

  // 2. Periodic background sync timer (every 30 seconds when online)
  if (syncTimer) clearInterval(syncTimer);
  syncTimer = setInterval(() => {
    if (navigator.onLine && auth?.currentUser) {
      syncReadLaterWithCloud();
    }
  }, 30000);

  // 3. Online/Offline events
  const handleOnline = () => {
    broadcastSyncStatus({ isOnline: true });
    // Push immediately upon reconnection
    setTimeout(() => {
      syncReadLaterWithCloud(true);
    }, 1000);
  };

  const handleOffline = () => {
    broadcastSyncStatus({ isOnline: false, status: 'offline' });
  };

  // 4. On local read later change, debounce push to cloud
  const handleLocalChange = () => {
    if (debouncePushTimer) clearTimeout(debouncePushTimer);
    debouncePushTimer = setTimeout(() => {
      if (navigator.onLine && auth?.currentUser) {
        syncReadLaterWithCloud(true);
      }
    }, 1500);
  };

  // 5. Auth state changed
  const unsubscribeAuth =
    typeof auth?.onAuthStateChanged === 'function'
      ? auth.onAuthStateChanged((user: any) => {
          broadcastSyncStatus({
            isAuthenticated: Boolean(user),
          });
          if (user && navigator.onLine) {
            setTimeout(() => {
              syncReadLaterWithCloud(true);
            }, 1000);
          }
        })
      : () => {};

  // 6. Window focus (pull changes from other devices)
  const handleWindowFocus = () => {
    if (navigator.onLine && auth?.currentUser) {
      syncReadLaterWithCloud();
    }
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  window.addEventListener('videx_read_later_articles_updated', handleLocalChange);
  window.addEventListener('videx_read_later_updated', handleLocalChange);
  window.addEventListener('focus', handleWindowFocus);

  return () => {
    if (syncTimer) clearInterval(syncTimer);
    if (debouncePushTimer) clearTimeout(debouncePushTimer);
    unsubscribeAuth();
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
    window.removeEventListener('videx_read_later_articles_updated', handleLocalChange);
    window.removeEventListener('videx_read_later_updated', handleLocalChange);
    window.removeEventListener('focus', handleWindowFocus);
  };
}

/**
 * Get current sync status snapshot
 */
export function getReadLaterSyncStatus(): ReadLaterSyncStatus {
  return currentSyncStatus;
}
