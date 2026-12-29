import { collection, getDocs, onSnapshot, doc, setDoc, query, limit, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface TrendingTopic {
  id: string;
  topic: string;
  category?: string;
  searchCount?: number;
  urgency?: 'breaking' | 'trending' | 'hot' | 'normal';
  createdAt?: string;
}

export const TRENDING_STORAGE_KEY = 'videx_cached_trending_topics';

export const DEFAULT_TRENDING_TOPICS: TrendingTopic[] = [
  {
    id: 'trend-1',
    topic: 'Amaravati Capital Mega Project 2026',
    category: 'Development',
    searchCount: 4820,
    urgency: 'trending',
  },
  {
    id: 'trend-2',
    topic: 'Godavari River Flood Telemetry & Water Level',
    category: 'Disaster Warning',
    searchCount: 3910,
    urgency: 'breaking',
  },
  {
    id: 'trend-3',
    topic: 'AP DSC Teacher Recruitment Official Schedule',
    category: 'Education',
    searchCount: 3120,
    urgency: 'hot',
  },
  {
    id: 'trend-4',
    topic: 'Telangana IT & AI Innovation Hub Hyderabad',
    category: 'Technology',
    searchCount: 2950,
    urgency: 'trending',
  },
  {
    id: 'trend-5',
    topic: 'ISRO Next-Gen Space Mission Launch',
    category: 'Science',
    searchCount: 2640,
    urgency: 'trending',
  },
  {
    id: 'trend-6',
    topic: 'National Highway 16 Six-Lane Coastal Corridor',
    category: 'Infrastructure',
    searchCount: 2190,
    urgency: 'normal',
  },
  {
    id: 'trend-7',
    topic: 'Semiconductor Fabrication Facility Hyderabad',
    category: 'Economy',
    searchCount: 2040,
    urgency: 'hot',
  },
  {
    id: 'trend-8',
    topic: 'Vijayawada Metro Rail Detailed Project Report',
    category: 'Transit',
    searchCount: 1880,
    urgency: 'normal',
  },
  {
    id: 'trend-9',
    topic: 'High Court Live Debates & Key Verdicts',
    category: 'Judiciary',
    searchCount: 1750,
    urgency: 'trending',
  },
  {
    id: 'trend-10',
    topic: 'Citizen Ground Dispatch News Alerts',
    category: 'Live News',
    searchCount: 1620,
    urgency: 'breaking',
  },
];

/**
 * Retrieve cached trending topics from localStorage or fallback to defaults.
 */
export const getStoredTrendingTopics = (): TrendingTopic[] => {
  if (typeof window === 'undefined') return DEFAULT_TRENDING_TOPICS;
  try {
    const raw = localStorage.getItem(TRENDING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    // Prime cache with default trending topics
    localStorage.setItem(TRENDING_STORAGE_KEY, JSON.stringify(DEFAULT_TRENDING_TOPICS));
    return DEFAULT_TRENDING_TOPICS;
  } catch (err) {
    console.warn('Failed to parse cached trending topics:', err);
    return DEFAULT_TRENDING_TOPICS;
  }
};

/**
 * Save trending topics to localStorage cache.
 */
export const saveStoredTrendingTopics = (topics: TrendingTopic[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(TRENDING_STORAGE_KEY, JSON.stringify(topics));
    window.dispatchEvent(new CustomEvent('videx_trending_topics_updated', { detail: topics }));
  } catch (err) {
    console.warn('Failed to save trending topics cache:', err);
  }
};

/**
 * Fetch trending topics from Firestore 'trending' collection with local cache fallback.
 */
export const fetchTrendingTopics = async (): Promise<TrendingTopic[]> => {
  if (!db) return getStoredTrendingTopics();
  try {
    const colRef = collection(db, 'trending');
    const q = query(colRef, limit(20));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const remoteTopics: TrendingTopic[] = [];
      snap.forEach((d) => {
        const data = d.data();
        remoteTopics.push({
          id: d.id,
          topic: data.topic || d.id,
          category: data.category || 'General',
          searchCount: data.searchCount || 100,
          urgency: data.urgency || 'trending',
          createdAt: data.createdAt,
        });
      });

      if (remoteTopics.length > 0) {
        saveStoredTrendingTopics(remoteTopics);
        return remoteTopics;
      }
    }
  } catch (err) {
    console.warn('Firestore fetch trending notice (falling back to local cache):', err);
  }

  return getStoredTrendingTopics();
};

/**
 * Real-time listener for 'trending' collection, invoking onUpdate with local cache first.
 */
export const subscribeToTrendingTopics = (
  onUpdate: (topics: TrendingTopic[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  // Immediately provide cached topics
  onUpdate(getStoredTrendingTopics());

  if (!db) return () => {};

  try {
    const colRef = collection(db, 'trending');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: TrendingTopic[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              topic: data.topic || d.id,
              category: data.category || 'General',
              searchCount: data.searchCount || 100,
              urgency: data.urgency || 'trending',
              createdAt: data.createdAt,
            });
          });
          if (list.length > 0) {
            saveStoredTrendingTopics(list);
            onUpdate(list);
          }
        }
      },
      (err) => {
        console.warn('Firestore trending onSnapshot notice:', err);
        if (onError) onError(err);
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn('Failed to subscribe to trending collection:', err);
    return () => {};
  }
};

/**
 * Seed initial trending topics to Firestore collection if empty.
 */
export const seedTrendingTopicsIfEmpty = async (): Promise<void> => {
  if (!db) return;
  try {
    const colRef = collection(db, 'trending');
    const snap = await getDocs(query(colRef, limit(1)));
    if (snap.empty) {
      for (const item of DEFAULT_TRENDING_TOPICS) {
        await setDoc(doc(db, 'trending', item.id), item);
      }
    }
  } catch (err) {
    console.warn('Seed trending topics notice:', err);
  }
};

/**
 * Filter and rank trending topics matching user typing for real-time auto-complete.
 * Uses local cache for 0ms latency with multi-factor relevance ranking.
 */
export const filterTrendingSuggestions = (
  queryStr: string,
  topics?: TrendingTopic[]
): TrendingTopic[] => {
  const list = topics || getStoredTrendingTopics();
  const q = (queryStr || '').trim().toLowerCase();
  if (!q) return list;

  return list
    .map((item) => {
      const topicLower = (item.topic || '').toLowerCase();
      const catLower = (item.category || '').toLowerCase();
      let score = 0;

      if (topicLower === q) {
        score += 150;
      } else if (topicLower.startsWith(q)) {
        score += 100;
      } else if (topicLower.split(/\s+/).some((w) => w.startsWith(q))) {
        score += 70;
      } else if (topicLower.includes(q)) {
        score += 40;
      }

      if (catLower.startsWith(q)) {
        score += 50;
      } else if (catLower.includes(q)) {
        score += 25;
      }

      if (score > 0) {
        // Urgency weight
        if (item.urgency === 'breaking') score += 15;
        else if (item.urgency === 'hot') score += 10;
        else if (item.urgency === 'trending') score += 5;

        // Search count velocity bonus
        score += Math.min(25, Math.floor((item.searchCount || 0) / 400));
      }

      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
};

/**
 * Record a search event for a trending topic, updating both local cache and Firestore.
 */
export const recordTrendingSearch = async (topicTitleOrId: string): Promise<void> => {
  const current = getStoredTrendingTopics();
  const lower = topicTitleOrId.toLowerCase().trim();
  const matchIndex = current.findIndex(
    (t) => t.id === topicTitleOrId || t.topic.toLowerCase() === lower
  );

  let updatedList = [...current];
  let targetId = '';

  if (matchIndex >= 0) {
    const matched = current[matchIndex];
    targetId = matched.id;
    const newCount = (matched.searchCount || 0) + 1;
    updatedList[matchIndex] = { ...matched, searchCount: newCount };
  } else {
    // New trending query discovered from user search
    targetId = `trend-${Date.now()}`;
    const newTopic: TrendingTopic = {
      id: targetId,
      topic: topicTitleOrId,
      category: 'General',
      searchCount: 1,
      urgency: 'trending',
      createdAt: new Date().toISOString(),
    };
    updatedList.unshift(newTopic);
  }

  // Update local cache immediately for 0ms keystroke & response latency
  saveStoredTrendingTopics(updatedList);

  // Sync to Firestore in background
  if (!db) return;
  try {
    const docRef = doc(db, 'trending', targetId);
    await setDoc(
      docRef,
      {
        searchCount: increment(1),
        topic: topicTitleOrId,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Background sync for trending search notice:', err);
  }
};
