import { useState, useEffect, useCallback } from 'react';
import { 
  ReadLaterSyncStatus, 
  getReadLaterSyncStatus, 
  syncReadLaterWithCloud 
} from '../services/readLaterSyncService';

export function useReadLaterSync() {
  const [status, setStatus] = useState<ReadLaterSyncStatus>(() => getReadLaterSyncStatus());

  useEffect(() => {
    const handleSyncStatusUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<ReadLaterSyncStatus>;
      if (customEvent.detail) {
        setStatus(customEvent.detail);
      }
    };

    window.addEventListener('videx_read_later_sync_status', handleSyncStatusUpdate);
    return () => {
      window.removeEventListener('videx_read_later_sync_status', handleSyncStatusUpdate);
    };
  }, []);

  const syncNow = useCallback(async () => {
    return await syncReadLaterWithCloud(true);
  }, []);

  return {
    ...status,
    syncNow,
  };
}
