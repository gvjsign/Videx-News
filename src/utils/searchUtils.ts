export const RECENT_SEARCHES_STORAGE_KEY = 'videx_recent_searches';
export const PINNED_SEARCHES_STORAGE_KEY = 'videx_pinned_search_queries';
export const DETAILED_SEARCHES_STORAGE_KEY = 'videx_detailed_search_queries';
export const MAX_RECENT_SEARCHES = 12;

export interface DetailedSearchQuery {
  id: string;
  query: string;
  count: number;
  lastSearchedAt: number; // millisecond timestamp
  isPinned: boolean;
}

export type RecentQueryCategory = 'all' | 'pinned' | 'today' | 'frequent' | 'trending';

export const DEFAULT_RECENT_SEARCHES = [
  'Amaravati Development',
  'West Godavari News',
  'Breaking News Live',
  'Telangana Metro Update',
  'Godavari River Telemetry',
];

export const DEFAULT_DETAILED_SEARCHES: DetailedSearchQuery[] = [
  {
    id: 'sq-det-1',
    query: 'Amaravati Development',
    count: 14,
    lastSearchedAt: Date.now() - 1000 * 60 * 18, // 18 mins ago (Today)
    isPinned: true,
  },
  {
    id: 'sq-det-2',
    query: 'West Godavari News',
    count: 22,
    lastSearchedAt: Date.now() - 1000 * 60 * 45, // 45 mins ago (Today)
    isPinned: false,
  },
  {
    id: 'sq-det-3',
    query: 'Breaking News Live',
    count: 18,
    lastSearchedAt: Date.now() - 1000 * 60 * 120, // 2 hours ago (Today)
    isPinned: false,
  },
  {
    id: 'sq-det-4',
    query: 'Godavari River Telemetry',
    count: 7,
    lastSearchedAt: Date.now() - 1000 * 60 * 240, // 4 hours ago (Today)
    isPinned: false,
  },
  {
    id: 'sq-det-5',
    query: 'Telangana Metro Update',
    count: 16,
    lastSearchedAt: Date.now() - 1000 * 60 * 60 * 26, // Yesterday
    isPinned: true,
  },
  {
    id: 'sq-det-6',
    query: 'AP DSC Teacher Recruitment 2026',
    count: 12,
    lastSearchedAt: Date.now() - 1000 * 60 * 60 * 30, // 30 hours ago
    isPinned: false,
  },
];

/**
 * Check if a timestamp occurred today
 */
export const isTodayTimestamp = (ts: number): boolean => {
  if (!ts) return false;
  const queryDate = new Date(ts);
  const today = new Date();
  return (
    queryDate.getDate() === today.getDate() &&
    queryDate.getMonth() === today.getMonth() &&
    queryDate.getFullYear() === today.getFullYear()
  );
};

/**
 * Format relative search timestamp (e.g. 'Just now', '15m ago', '3h ago', 'Yesterday')
 */
export const formatSearchTimestamp = (ts: number): string => {
  if (!ts) return '';
  const now = Date.now();
  const diffSec = Math.floor((now - ts) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
};

/**
 * Retrieve pinned query strings from localStorage.
 */
export const getStoredPinnedSearches = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PINNED_SEARCHES_STORAGE_KEY);
    if (!raw) {
      // Default initial pinned query
      const defaults = ['amaravati development', 'telangana metro update'];
      try {
        localStorage.setItem(PINNED_SEARCHES_STORAGE_KEY, JSON.stringify(defaults));
      } catch {}
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map(t => t.trim().toLowerCase());
    }
    return [];
  } catch {
    return [];
  }
};

/**
 * Check if a query is pinned
 */
export const isSearchPinned = (term: string): boolean => {
  const normalized = term.trim().toLowerCase();
  if (!normalized) return false;
  const pinned = getStoredPinnedSearches();
  return pinned.includes(normalized);
};

/**
 * Retrieve detailed search queries with count, timestamp, and pin status.
 */
export const getStoredDetailedSearches = (): DetailedSearchQuery[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DETAILED_SEARCHES_STORAGE_KEY);
    if (raw === '[]') return []; // Explicitly cleared by user
    if (!raw) {
      try {
        localStorage.setItem(
          DETAILED_SEARCHES_STORAGE_KEY,
          JSON.stringify(DEFAULT_DETAILED_SEARCHES)
        );
      } catch {}
      return DEFAULT_DETAILED_SEARCHES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const pinnedList = getStoredPinnedSearches();
      return parsed.map((item, idx) => ({
        id: item.id || `sq-det-${idx}-${Date.now()}`,
        query: String(item.query || '').trim(),
        count: Number(item.count) || 1,
        lastSearchedAt: Number(item.lastSearchedAt) || Date.now(),
        isPinned: pinnedList.includes(String(item.query || '').trim().toLowerCase()) || Boolean(item.isPinned),
      })).filter(item => item.query.length > 0);
    }
    return [];
  } catch (err) {
    console.warn('Failed to parse detailed searches from localStorage:', err);
    return [];
  }
};

/**
 * Internal helper to save detailed searches and dispatch sync events
 */
const saveAndSyncDetailedSearches = (list: DetailedSearchQuery[]) => {
  try {
    localStorage.setItem(DETAILED_SEARCHES_STORAGE_KEY, JSON.stringify(list));
    // Also sync string-only storage for backwards compatibility
    const simpleList = list.map(item => item.query).slice(0, MAX_RECENT_SEARCHES);
    localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify(simpleList));

    window.dispatchEvent(
      new CustomEvent('videx_detailed_searches_updated', {
        detail: list,
      })
    );
    window.dispatchEvent(
      new CustomEvent('videx_recent_searches_updated', {
        detail: simpleList,
      })
    );
  } catch (e) {
    console.error('Failed to sync detailed searches:', e);
  }
};

/**
 * Toggle pin status for a search query
 */
export const togglePinSearch = (term: string): { isPinned: boolean; updated: DetailedSearchQuery[] } => {
  const normalized = term.trim().toLowerCase();
  if (!normalized || typeof window === 'undefined') {
    return { isPinned: false, updated: getStoredDetailedSearches() };
  }

  try {
    const currentPinned = getStoredPinnedSearches();
    const isCurrentlyPinned = currentPinned.includes(normalized);
    let nextPinned: string[];

    if (isCurrentlyPinned) {
      nextPinned = currentPinned.filter(t => t !== normalized);
    } else {
      nextPinned = [normalized, ...currentPinned];
    }

    localStorage.setItem(PINNED_SEARCHES_STORAGE_KEY, JSON.stringify(nextPinned));

    // Update detailed search queries
    const currentDetailed = getStoredDetailedSearches();
    let found = false;
    const updated = currentDetailed.map(item => {
      if (item.query.toLowerCase() === normalized) {
        found = true;
        return { ...item, isPinned: !isCurrentlyPinned };
      }
      return item;
    });

    // If query wasn't in detailed searches yet, add it
    if (!found) {
      updated.unshift({
        id: `sq-det-${Date.now()}`,
        query: term.trim(),
        count: 1,
        lastSearchedAt: Date.now(),
        isPinned: !isCurrentlyPinned,
      });
    }

    saveAndSyncDetailedSearches(updated);

    window.dispatchEvent(
      new CustomEvent('videx_pinned_searches_updated', {
        detail: nextPinned,
      })
    );

    return { isPinned: !isCurrentlyPinned, updated };
  } catch (err) {
    console.error('Failed to toggle pin search query:', err);
    return { isPinned: false, updated: getStoredDetailedSearches() };
  }
};

/**
 * Persist a search query into detailed storage, incrementing frequency count and updating timestamp.
 */
export const persistDetailedRecentSearch = (term: string): DetailedSearchQuery[] => {
  const clean = term.trim();
  if (!clean || typeof window === 'undefined') return getStoredDetailedSearches();

  try {
    const current = getStoredDetailedSearches();
    const normalized = clean.toLowerCase();
    const existingIndex = current.findIndex(item => item.query.toLowerCase() === normalized);
    const pinned = isSearchPinned(clean);

    let updated: DetailedSearchQuery[];

    if (existingIndex >= 0) {
      const existing = current[existingIndex];
      const updatedItem: DetailedSearchQuery = {
        ...existing,
        query: clean, // maintain recent casing
        count: (existing.count || 0) + 1,
        lastSearchedAt: Date.now(),
        isPinned: pinned || Boolean(existing.isPinned),
      };
      // Move to top
      const rest = current.filter((_, idx) => idx !== existingIndex);
      updated = [updatedItem, ...rest];
    } else {
      const newItem: DetailedSearchQuery = {
        id: `sq-det-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        query: clean,
        count: 1,
        lastSearchedAt: Date.now(),
        isPinned: pinned,
      };
      updated = [newItem, ...current];
    }

    // Keep up to 30 items in detailed history
    const trimmedList = updated.slice(0, 30);
    saveAndSyncDetailedSearches(trimmedList);
    return trimmedList;
  } catch (err) {
    console.error('Failed to persist detailed search:', err);
    return getStoredDetailedSearches();
  }
};

/**
 * Remove a specific query from detailed searches.
 */
export const removeDetailedRecentSearch = (termToRemove: string): DetailedSearchQuery[] => {
  if (typeof window === 'undefined') return [];
  const normalized = termToRemove.trim().toLowerCase();
  if (!normalized) return getStoredDetailedSearches();

  try {
    const current = getStoredDetailedSearches();
    const updated = current.filter(item => item.query.toLowerCase() !== normalized);
    
    // Also remove from pinned list if pinned
    const currentPinned = getStoredPinnedSearches();
    if (currentPinned.includes(normalized)) {
      const nextPinned = currentPinned.filter(t => t !== normalized);
      localStorage.setItem(PINNED_SEARCHES_STORAGE_KEY, JSON.stringify(nextPinned));
      window.dispatchEvent(
        new CustomEvent('videx_pinned_searches_updated', { detail: nextPinned })
      );
    }

    saveAndSyncDetailedSearches(updated);
    return updated;
  } catch (err) {
    console.error('Failed to remove detailed search query:', err);
    return getStoredDetailedSearches();
  }
};

/**
 * Clear recent searches from storage.
 * If keepPinned is true (default), preserves pinned queries for user convenience.
 */
export const clearDetailedRecentSearches = (keepPinned: boolean = false): DetailedSearchQuery[] => {
  if (typeof window === 'undefined') return [];
  try {
    if (keepPinned) {
      const current = getStoredDetailedSearches();
      const preserved = current.filter(item => item.isPinned);
      saveAndSyncDetailedSearches(preserved);
      return preserved;
    }

    // Clear all including pinned and legacy keys
    localStorage.setItem(PINNED_SEARCHES_STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(RECENT_SEARCHES_STORAGE_KEY, JSON.stringify([]));
    localStorage.removeItem('videx_search_history');
    saveAndSyncDetailedSearches([]);
    window.dispatchEvent(new CustomEvent('videx_pinned_searches_updated', { detail: [] }));
    window.dispatchEvent(new CustomEvent('videx_search_history_cleared', { detail: [] }));
    return [];
  } catch (err) {
    console.error('Failed to clear detailed searches:', err);
    return [];
  }
};

/**
 * Explicitly clears all personal search history and recent queries stored in localStorage.
 * Dispatches sync events so all open search inputs, overlays, and library tabs refresh immediately.
 */
export const clearSearchHistory = (): DetailedSearchQuery[] => {
  return clearDetailedRecentSearches(false);
};

/**
 * Filter: Queries searched today
 */
export const getRecentTodayQueries = (list: DetailedSearchQuery[]): DetailedSearchQuery[] => {
  return list.filter(item => isTodayTimestamp(item.lastSearchedAt));
};

/**
 * Filter: Most Frequent queries (sorted by count descending)
 */
export const getMostFrequentQueries = (list: DetailedSearchQuery[], limit: number = 8): DetailedSearchQuery[] => {
  return [...list]
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

/**
 * Filter: Pinned queries
 */
export const getPinnedQueries = (list: DetailedSearchQuery[]): DetailedSearchQuery[] => {
  return list.filter(item => item.isPinned);
};

// ==========================================
// BACKWARD-COMPATIBLE STRING ARRAY API
// ==========================================

export const getStoredRecentSearches = (): string[] => {
  const detailed = getStoredDetailedSearches();
  return detailed.map(d => d.query).slice(0, MAX_RECENT_SEARCHES);
};

export const persistRecentSearch = (term: string): string[] => {
  const detailed = persistDetailedRecentSearch(term);
  return detailed.map(d => d.query).slice(0, MAX_RECENT_SEARCHES);
};

export const removeRecentSearch = (termToRemove: string): string[] => {
  const detailed = removeDetailedRecentSearch(termToRemove);
  return detailed.map(d => d.query).slice(0, MAX_RECENT_SEARCHES);
};

export const clearAllRecentSearches = (keepPinned: boolean = false): string[] => {
  const detailed = clearDetailedRecentSearches(keepPinned);
  return detailed.map(d => d.query).slice(0, MAX_RECENT_SEARCHES);
};
