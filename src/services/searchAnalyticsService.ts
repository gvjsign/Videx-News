import { db } from '../lib/firebase';
import { collection, doc, setDoc, getDocs, query, limit, orderBy } from 'firebase/firestore';

export type SearchCategory =
  | 'District News'
  | 'Politics'
  | 'Agriculture'
  | 'Infrastructure'
  | 'Jobs & Education'
  | 'Weather & Alerts'
  | 'Crime & Safety'
  | 'Technology'
  | 'General';

export interface SearchQueryItem {
  id: string;
  query: string;
  category: SearchCategory;
  count: number;
  uniqueUsers: number;
  trendChange: number; // e.g. +42.5 or -5.0
  isSurging?: boolean;
  ctr: number; // Click-through rate e.g. 88.5%
  resultsCount: number; // 0 = zero-result demand gap
  avgLatencyMs: number;
  lastSearchedAt: string;
  topOriginDistrict: string;
}

export interface SearchTrendPoint {
  timeLabel: string;
  searches: number;
  uniqueUsers: number;
  zeroResults: number;
}

export interface CategoryShare {
  name: SearchCategory;
  count: number;
  percentage: number;
  color: string;
}

const STORAGE_KEY = 'videx_search_analytics_v2';
const FIRESTORE_COLLECTION = 'search_queries';

export const INITIAL_POPULAR_SEARCH_TERMS: SearchQueryItem[] = [
  {
    id: 'sq-1',
    query: 'Amaravati drone summit 2026',
    category: 'Technology',
    count: 48250,
    uniqueUsers: 34120,
    trendChange: 68.4,
    isSurging: true,
    ctr: 94.2,
    resultsCount: 26,
    avgLatencyMs: 19,
    lastSearchedAt: 'Just now',
    topOriginDistrict: 'Guntur / Amaravati',
  },
  {
    id: 'sq-2',
    query: 'Godavari flood water levels today',
    category: 'Weather & Alerts',
    count: 42100,
    uniqueUsers: 29800,
    trendChange: 114.5,
    isSurging: true,
    ctr: 91.5,
    resultsCount: 32,
    avgLatencyMs: 16,
    lastSearchedAt: '2 mins ago',
    topOriginDistrict: 'East Godavari',
  },
  {
    id: 'sq-3',
    query: 'Pawan Kalyan Pithapuram speech live',
    category: 'Politics',
    count: 39650,
    uniqueUsers: 31200,
    trendChange: 45.2,
    isSurging: true,
    ctr: 96.0,
    resultsCount: 40,
    avgLatencyMs: 18,
    lastSearchedAt: '5 mins ago',
    topOriginDistrict: 'Kakinada',
  },
  {
    id: 'sq-4',
    query: 'AP DSC teacher recruitment 2026 notification',
    category: 'Jobs & Education',
    count: 36400,
    uniqueUsers: 28900,
    trendChange: 88.0,
    isSurging: true,
    ctr: 88.4,
    resultsCount: 15,
    avgLatencyMs: 22,
    lastSearchedAt: '12 mins ago',
    topOriginDistrict: 'Vijayawada (NTR District)',
  },
  {
    id: 'sq-5',
    query: 'Vizag steel plant privatization latest news',
    category: 'District News',
    count: 32150,
    uniqueUsers: 24700,
    trendChange: 22.8,
    isSurging: false,
    ctr: 84.1,
    resultsCount: 28,
    avgLatencyMs: 20,
    lastSearchedAt: '18 mins ago',
    topOriginDistrict: 'Visakhapatnam',
  },
  {
    id: 'sq-6',
    query: 'Tirupati laddu ghee audit Supreme Court update',
    category: 'Politics',
    count: 29800,
    uniqueUsers: 23100,
    trendChange: 15.6,
    isSurging: false,
    ctr: 89.2,
    resultsCount: 34,
    avgLatencyMs: 21,
    lastSearchedAt: '25 mins ago',
    topOriginDistrict: 'Tirupati',
  },
  {
    id: 'sq-7',
    query: 'Polavaram project diaphragm wall repairs status',
    category: 'Infrastructure',
    count: 26500,
    uniqueUsers: 20400,
    trendChange: 31.2,
    isSurging: false,
    ctr: 79.5,
    resultsCount: 19,
    avgLatencyMs: 24,
    lastSearchedAt: '34 mins ago',
    topOriginDistrict: 'West Godavari',
  },
  {
    id: 'sq-8',
    query: 'Guntur mirchi yard chilli market rates today',
    category: 'Agriculture',
    count: 24800,
    uniqueUsers: 19200,
    trendChange: 12.4,
    isSurging: false,
    ctr: 85.0,
    resultsCount: 18,
    avgLatencyMs: 17,
    lastSearchedAt: '42 mins ago',
    topOriginDistrict: 'Guntur',
  },
  {
    id: 'sq-9',
    query: 'AP free bus scheme for women start date guidelines',
    category: 'Politics',
    count: 22700,
    uniqueUsers: 18500,
    trendChange: 52.1,
    isSurging: true,
    ctr: 92.1,
    resultsCount: 11,
    avgLatencyMs: 21,
    lastSearchedAt: '1 hour ago',
    topOriginDistrict: 'Amaravati',
  },
  {
    id: 'sq-10',
    query: 'Anakapalli pharma city fire accident update',
    category: 'Crime & Safety',
    count: 19600,
    uniqueUsers: 15200,
    trendChange: 95.3,
    isSurging: true,
    ctr: 86.3,
    resultsCount: 12,
    avgLatencyMs: 20,
    lastSearchedAt: '1 hour ago',
    topOriginDistrict: 'Anakapalli',
  },
  {
    id: 'sq-11',
    query: 'Vijayawada Budameru flood relief compensation bank credit',
    category: 'District News',
    count: 17800,
    uniqueUsers: 14100,
    trendChange: -6.4,
    isSurging: false,
    ctr: 76.2,
    resultsCount: 22,
    avgLatencyMs: 23,
    lastSearchedAt: '2 hours ago',
    topOriginDistrict: 'NTR District',
  },
  {
    id: 'sq-12',
    query: 'Kakinada deep water port expansion tender',
    category: 'Infrastructure',
    count: 15400,
    uniqueUsers: 11800,
    trendChange: 19.5,
    isSurging: false,
    ctr: 71.8,
    resultsCount: 9,
    avgLatencyMs: 25,
    lastSearchedAt: '3 hours ago',
    topOriginDistrict: 'Kakinada',
  },
  // Zero Result Content Demand Gaps (Citizen Searches with No Videos Found)
  {
    id: 'sq-13',
    query: 'Kurnool solar ultra mega park recruitment 2026',
    category: 'Jobs & Education',
    count: 14200,
    uniqueUsers: 11200,
    trendChange: 64.0,
    isSurging: true,
    ctr: 0.0,
    resultsCount: 0,
    avgLatencyMs: 22,
    lastSearchedAt: '15 mins ago',
    topOriginDistrict: 'Kurnool',
  },
  {
    id: 'sq-14',
    query: 'Srikakulam Uddanam kidney research hospital doctor schedule',
    category: 'District News',
    count: 12900,
    uniqueUsers: 9800,
    trendChange: 43.1,
    isSurging: true,
    ctr: 0.0,
    resultsCount: 0,
    avgLatencyMs: 26,
    lastSearchedAt: '40 mins ago',
    topOriginDistrict: 'Srikakulam',
  },
  {
    id: 'sq-15',
    query: 'Kakinada deep water port container expansion subsidy application',
    category: 'Infrastructure',
    count: 11200,
    uniqueUsers: 8400,
    trendChange: 29.7,
    isSurging: false,
    ctr: 0.0,
    resultsCount: 0,
    avgLatencyMs: 23,
    lastSearchedAt: '1 hour ago',
    topOriginDistrict: 'Kakinada',
  },
  {
    id: 'sq-16',
    query: 'Chittoor mango pulp processing cold storage subsidy',
    category: 'Agriculture',
    count: 9800,
    uniqueUsers: 7200,
    trendChange: 15.2,
    isSurging: false,
    ctr: 0.0,
    resultsCount: 0,
    avgLatencyMs: 25,
    lastSearchedAt: '2 hours ago',
    topOriginDistrict: 'Chittoor',
  },
];

export const SEARCH_HOURLY_TREND: SearchTrendPoint[] = [
  { timeLabel: '00:00', searches: 4200, uniqueUsers: 3100, zeroResults: 120 },
  { timeLabel: '03:00', searches: 1800, uniqueUsers: 1400, zeroResults: 45 },
  { timeLabel: '06:00', searches: 9800, uniqueUsers: 7400, zeroResults: 280 },
  { timeLabel: '09:00', searches: 24500, uniqueUsers: 18900, zeroResults: 710 },
  { timeLabel: '12:00', searches: 31200, uniqueUsers: 24300, zeroResults: 890 },
  { timeLabel: '15:00', searches: 38900, uniqueUsers: 29800, zeroResults: 1150 },
  { timeLabel: '18:00', searches: 46200, uniqueUsers: 35100, zeroResults: 1420 },
  { timeLabel: '21:00', searches: 52400, uniqueUsers: 40200, zeroResults: 1680 },
];

export const SEARCH_DAILY_TREND: SearchTrendPoint[] = [
  { timeLabel: '31 Aug', searches: 34200, uniqueUsers: 26100, zeroResults: 920 },
  { timeLabel: '01 Sep', searches: 38900, uniqueUsers: 29800, zeroResults: 1100 },
  { timeLabel: '02 Sep', searches: 44100, uniqueUsers: 33400, zeroResults: 1280 },
  { timeLabel: '03 Sep', searches: 41500, uniqueUsers: 31800, zeroResults: 1190 },
  { timeLabel: '04 Sep', searches: 49800, uniqueUsers: 38200, zeroResults: 1450 },
  { timeLabel: '05 Sep', searches: 56200, uniqueUsers: 43500, zeroResults: 1720 },
  { timeLabel: '06 Sep (Today)', searches: 62450, uniqueUsers: 48900, zeroResults: 1980 },
];

export const CATEGORY_COLORS: Record<SearchCategory, string> = {
  'District News': '#3b82f6', // Blue
  'Politics': '#ef4444', // Red
  'Agriculture': '#10b981', // Emerald
  'Infrastructure': '#8b5cf6', // Purple
  'Jobs & Education': '#f59e0b', // Amber
  'Weather & Alerts': '#06b6d4', // Cyan
  'Crime & Safety': '#f43f5e', // Rose
  'Technology': '#6366f1', // Indigo
  'General': '#71717a', // Zinc
};

/**
 * Auto-detect likely category from keywords in query
 */
export function detectCategoryFromQuery(queryStr: string): SearchCategory {
  const q = queryStr.toLowerCase();
  if (q.includes('flood') || q.includes('rain') || q.includes('weather') || q.includes('cyclone') || q.includes('storm') || q.includes('monsoon') || q.includes('water level')) {
    return 'Weather & Alerts';
  }
  if (q.includes('farmer') || q.includes('crop') || q.includes('mirchi') || q.includes('chilli') || q.includes('paddy') || q.includes('agriculture') || q.includes('mandi') || q.includes('yield') || q.includes('aqua') || q.includes('shrimp')) {
    return 'Agriculture';
  }
  if (q.includes('pawan') || q.includes('jagan') || q.includes('naidu') || q.includes('assembly') || q.includes('politics') || q.includes('cabinet') || q.includes('minister') || q.includes('election') || q.includes('party') || q.includes('speech')) {
    return 'Politics';
  }
  if (q.includes('dsc') || q.includes('job') || q.includes('exam') || q.includes('recruitment') || q.includes('notification') || q.includes('teacher') || q.includes('results') || q.includes('hall ticket') || q.includes('college')) {
    return 'Jobs & Education';
  }
  if (q.includes('port') || q.includes('metro') || q.includes('bridge') || q.includes('road') || q.includes('flyover') || q.includes('highway') || q.includes('airport') || q.includes('polavaram') || q.includes('dam')) {
    return 'Infrastructure';
  }
  if (q.includes('drone') || q.includes('ai') || q.includes('tech') || q.includes('software') || q.includes('isro') || q.includes('rocket') || q.includes('digital')) {
    return 'Technology';
  }
  if (q.includes('police') || q.includes('fire') || q.includes('accident') || q.includes('arrest') || q.includes('crime') || q.includes('court') || q.includes('case')) {
    return 'Crime & Safety';
  }
  if (q.includes('vizag') || q.includes('vijayawada') || q.includes('guntur') || q.includes('amaravati') || q.includes('tirupati') || q.includes('kurnool') || q.includes('kakinada') || q.includes('district') || q.includes('news')) {
    return 'District News';
  }
  return 'General';
}

/**
 * Retrieve current search queries list from localStorage or seed
 */
export function getStoredSearchQueries(): SearchQueryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed reading search analytics from storage:', err);
  }
  // Initialize with seed
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_POPULAR_SEARCH_TERMS));
  } catch (e) {
    // Ignore storage write error
  }
  return INITIAL_POPULAR_SEARCH_TERMS;
}

/**
 * Save search queries list to localStorage and trigger update event
 */
export function saveStoredSearchQueries(queries: SearchQueryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queries));
    window.dispatchEvent(new CustomEvent('videx_search_analytics_updated', { detail: queries }));
  } catch (err) {
    console.error('Failed saving search analytics to storage:', err);
  }
}

/**
 * Record a search query in real-time
 */
export async function trackSearchQuery(
  rawQuery: string,
  resultsCount: number = 0,
  originDistrict: string = 'Telangana'
): Promise<SearchQueryItem | null> {
  const query = rawQuery.trim();
  if (!query) return null;

  const queries = getStoredSearchQueries();
  const normalized = query.toLowerCase();

  const existingIndex = queries.findIndex((item) => item.query.toLowerCase() === normalized);

  let updatedItem: SearchQueryItem;

  if (existingIndex >= 0) {
    const existing = queries[existingIndex];
    const newCount = existing.count + 1;
    const newUnique = existing.uniqueUsers + 1;
    const newCtr = resultsCount > 0 ? Math.min(99.4, existing.ctr + 0.1) : 0;
    
    updatedItem = {
      ...existing,
      count: newCount,
      uniqueUsers: newUnique,
      resultsCount: resultsCount,
      lastSearchedAt: 'Just now',
      trendChange: +(existing.trendChange + 0.5).toFixed(1),
      ctr: +newCtr.toFixed(1),
      topOriginDistrict: originDistrict !== 'Telangana' ? originDistrict : existing.topOriginDistrict,
    };
    queries[existingIndex] = updatedItem;
  } else {
    const detectedCat = detectCategoryFromQuery(query);
    updatedItem = {
      id: `sq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      query,
      category: detectedCat,
      count: 1,
      uniqueUsers: 1,
      trendChange: 100.0,
      isSurging: true,
      ctr: resultsCount > 0 ? 80.0 : 0.0,
      resultsCount,
      avgLatencyMs: Math.floor(Math.random() * 15) + 12,
      lastSearchedAt: 'Just now',
      topOriginDistrict: originDistrict,
    };
    queries.unshift(updatedItem);
  }

  saveStoredSearchQueries(queries);

  // Sync to Firestore if initialized
  if (db) {
    try {
      const docRef = doc(collection(db, FIRESTORE_COLLECTION), updatedItem.id);
      await setDoc(docRef, {
        ...updatedItem,
        updatedAt: new Date().toISOString(),
      });

      // Also log the individual search event for trend analysis
      const logRef = doc(collection(db, 'search_logs'));
      await setDoc(logRef, {
        id: logRef.id,
        query: updatedItem.query,
        queryId: updatedItem.id,
        timestamp: new Date().toISOString(),
        district: originDistrict,
        resultsCount: resultsCount,
      });
    } catch (e) {
      console.warn('Could not sync query to Firestore:', e);
    }
  }

  return updatedItem;
}

/**
 * Reset search queries to factory defaults
 */
export function resetSearchQueries(): SearchQueryItem[] {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_POPULAR_SEARCH_TERMS));
    window.dispatchEvent(new CustomEvent('videx_search_analytics_updated', { detail: INITIAL_POPULAR_SEARCH_TERMS }));
  } catch (e) {
    console.error(e);
  }
  return INITIAL_POPULAR_SEARCH_TERMS;
}

/**
 * Export queries as a CSV file
 */
export function exportSearchQueriesCSV(queries: SearchQueryItem[]): void {
  const headers = [
    'Rank',
    'Search Term',
    'Category',
    'Search Volume',
    'Unique Users',
    'Trend %',
    'Click-Through Rate (CTR)',
    'Video Results Count',
    'Content Demand Gap',
    'Top Origin District',
    'Average Latency (ms)',
    'Last Searched At',
  ];

  const rows = queries.map((q, idx) => [
    idx + 1,
    `"${q.query.replace(/"/g, '""')}"`,
    q.category,
    q.count,
    q.uniqueUsers,
    `${q.trendChange > 0 ? '+' : ''}${q.trendChange}%`,
    `${q.ctr}%`,
    q.resultsCount,
    q.resultsCount === 0 ? 'YES (0 Results)' : 'No',
    `"${q.topOriginDistrict}"`,
    q.avgLatencyMs,
    `"${q.lastSearchedAt}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `videx_search_queries_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
