import { 
  saveVideoToFirestore, 
  savePlaylistToFirestore, 
  saveVideoCommentsToFirestore, 
  updateChannelInFirestore 
} from './firebaseService';
import { Video, Playlist, CommentItem, Channel } from '../types';

export type OfflineActionType = 
  | 'REACTION' 
  | 'PLAYLIST_CHANGE' 
  | 'WATCH_LATER' 
  | 'READ_LATER' 
  | 'COMMENT' 
  | 'CHANNEL_SUBSCRIBE';

export interface QueuedOfflineAction {
  id: string;
  type: OfflineActionType;
  payload: any;
  timestamp: number;
  retryCount: number;
}

const STORAGE_KEY_OFFLINE_QUEUE = 'videx_pending_offline_actions';

class OfflineActionSyncService {
  private queue: QueuedOfflineAction[] = [];
  private isProcessing = false;
  private listeners: Set<(queue: QueuedOfflineAction[]) => void> = new Set();

  constructor() {
    this.loadQueueFromStorage();
    this.setupListeners();
  }

  private loadQueueFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_OFFLINE_QUEUE);
      if (raw) {
        this.queue = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[Offline Sync] Failed to parse offline actions queue:', e);
      this.queue = [];
    }
  }

  private saveQueueToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_OFFLINE_QUEUE, JSON.stringify(this.queue));
      this.notifyListeners();
    } catch (e) {
      console.warn('[Offline Sync] Failed to persist offline queue:', e);
    }
  }

  private setupListeners() {
    if (typeof window === 'undefined') return;

    // Listen for network restoration
    window.addEventListener('online', () => {
      console.log('[Offline Sync] Network connection restored! Triggering queue flush...');
      this.flushQueue('connection_restored');
    });

    // Also attempt flush periodically if network is online
    setInterval(() => {
      if (navigator.onLine && this.queue.length > 0 && !this.isProcessing) {
        this.flushQueue('interval_check');
      }
    }, 10000);
  }

  /**
   * Enqueue a new offline action to be pushed to Firestore when connection is online.
   */
  public enqueueAction(type: OfflineActionType, payload: any): string {
    const id = `action_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const action: QueuedOfflineAction = {
      id,
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.queue.push(action);
    this.saveQueueToStorage();

    console.log(`[Offline Sync] Queued offline action [${type}] (Total in queue: ${this.queue.length})`);

    // If online right now, attempt immediate push
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      this.flushQueue('immediate_enqueue');
    }

    return id;
  }

  /**
   * Get all currently pending offline actions in the queue.
   */
  public getPendingQueue(): QueuedOfflineAction[] {
    return [...this.queue];
  }

  /**
   * Clear all pending actions from the queue.
   */
  public clearQueue() {
    this.queue = [];
    this.saveQueueToStorage();
  }

  /**
   * Process all pending offline actions and push them to Firestore.
   */
  public async flushQueue(reason = 'manual_flush'): Promise<{ syncedCount: number; remainingCount: number }> {
    if (this.isProcessing) {
      return { syncedCount: 0, remainingCount: this.queue.length };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      console.log('[Offline Sync] Device is offline. Cannot flush queue right now.');
      return { syncedCount: 0, remainingCount: this.queue.length };
    }

    if (this.queue.length === 0) {
      return { syncedCount: 0, remainingCount: 0 };
    }

    this.isProcessing = true;
    console.log(`[Offline Sync] Flushing ${this.queue.length} pending actions to Firestore (${reason})...`);

    let syncedCount = 0;
    const remainingActions: QueuedOfflineAction[] = [];

    for (const action of this.queue) {
      try {
        await this.executeAction(action);
        syncedCount++;
      } catch (err) {
        console.warn(`[Offline Sync] Action ${action.id} failed to sync (attempt ${action.retryCount + 1}):`, err);
        action.retryCount += 1;
        if (action.retryCount < 5) {
          remainingActions.push(action);
        }
      }
    }

    this.queue = remainingActions;
    this.saveQueueToStorage();
    this.isProcessing = false;

    if (syncedCount > 0 && typeof window !== 'undefined') {
      const msg = `⚡ Connection Restored: Synced ${syncedCount} offline ${
        syncedCount === 1 ? 'action' : 'actions'
      } (reactions & playlist updates) to Firestore!`;
      
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', { detail: msg })
      );
      window.dispatchEvent(
        new CustomEvent('videx_offline_actions_synced', { detail: { syncedCount } })
      );
    }

    return { syncedCount, remainingCount: this.queue.length };
  }

  /**
   * Dispatch an individual offline action to Firestore based on its type.
   */
  private async executeAction(action: QueuedOfflineAction): Promise<void> {
    switch (action.type) {
      case 'REACTION': {
        const { video } = action.payload as { video: Video };
        if (video) {
          await saveVideoToFirestore(video);
        }
        break;
      }
      case 'PLAYLIST_CHANGE': {
        const { playlist } = action.payload as { playlist: Playlist };
        if (playlist) {
          await savePlaylistToFirestore(playlist);
        }
        break;
      }
      case 'COMMENT': {
        const { videoId, comments } = action.payload as { videoId: string; comments: CommentItem[] };
        if (videoId && comments) {
          await saveVideoCommentsToFirestore(videoId, comments);
        }
        break;
      }
      case 'CHANNEL_SUBSCRIBE': {
        const { channelId, updatedData } = action.payload as { channelId: string; updatedData: Partial<Channel> };
        if (channelId && updatedData) {
          await updateChannelInFirestore(channelId, updatedData);
        }
        break;
      }
      case 'WATCH_LATER':
      case 'READ_LATER': {
        // Persisted locally and synced with user session
        break;
      }
      default:
        break;
    }
  }

  /**
   * Subscribe to queue state updates.
   */
  public subscribe(callback: (queue: QueuedOfflineAction[]) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((fn) => {
      try {
        fn([...this.queue]);
      } catch (e) {
        console.error('[Offline Sync] Listener callback error:', e);
      }
    });
  }
}

export const offlineActionSyncService = new OfflineActionSyncService();
