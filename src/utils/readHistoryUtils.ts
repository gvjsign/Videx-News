export interface ReadHistoryArticle {
  id: string;
  title: string;
  summary: string;
  category?: string;
  readAt: string;
  author?: string;
  image?: string;
  sourceUrl?: string;
  readTime?: string; // e.g. '5 min read'
  views?: string;    // e.g. '18.4K views'
  badge?: string;
  content?: string;
}

export const READ_HISTORY_STORAGE_KEY = 'videx_read_history';
export const READ_HISTORY_CLEARED_KEY = 'videx_read_history_cleared';
export const MAX_READ_HISTORY = 50;

export const calculateReadTime = (text?: string): string => {
  if (!text) return '4 min read';
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(2, Math.ceil(words / 40));
  return `${minutes} min read`;
};

export const generateDefaultViews = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const count = (Math.abs(hash) % 350) / 10 + 5.2;
  return `${count.toFixed(1)}K views`;
};

export const DEFAULT_SAMPLE_ARTICLES: ReadHistoryArticle[] = [
  {
    id: 'b1',
    title: 'Announcing Videx AI: Real-Time Multilingual Translations & Closed Captions',
    summary: 'Delivering instant video speech translations across 40+ languages with sub-second latency for global breaking news.',
    category: 'Product Updates',
    author: 'Videx Product Team',
    readAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    readTime: '4 min read',
    views: '24.5K views',
    badge: 'Featured',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
    content: 'Videx AI translation engine enables broadcasters and viewers to instantly translate speech audio into 40+ localized languages with synchronized subtitles and automated voice dubbing. Built on edge-accelerated neural networks, this breakthrough unlocks accessible news dispatches across worldwide regions without latency.'
  },
  {
    id: 'b2',
    title: 'How Independent Journalists Are Scaling Their Audiences on Videx News',
    summary: 'Interviews with award-winning correspondents on how short-form video dispatch and live feeds are reshaping journalism.',
    category: 'Creator Stories',
    author: 'Elena Vance',
    readAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    readTime: '6 min read',
    views: '18.2K views',
    badge: 'Spotlight',
    image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
    content: 'Digital-first journalists are transforming traditional field reporting. By utilizing localized mobile studio uploads, instant verification watermarks, and direct reader interactions, independent creators are expanding beyond traditional broadcast networks and building sustainable reporting desks.'
  },
  {
    id: 'b3',
    title: 'Engineering 4K Ultra-Low Latency Live News Broadcasts',
    summary: 'A deep dive into our distributed edge CDN architecture, WebRTC video streaming pipelines, and dynamic bitrate adaptation.',
    category: 'Engineering',
    author: 'Marcus Chen, Principal Engineer',
    readAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    readTime: '8 min read',
    views: '31.0K views',
    badge: 'Deep Dive',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
    content: 'Achieving broadcast-quality 4K 60fps streaming under 500 milliseconds of glass-to-glass latency requires aggressive optimization across encoders, QUIC protocol transport, and edge POP routing. Learn how the Videx streaming infrastructure dynamically adapts to fluctuating network conditions during live disaster response reporting.'
  },
  {
    id: 'b4',
    title: 'The Ethics of Fact-Checking in the Generative AI Era',
    summary: 'Our framework for automated provenance watermarking, synthetic media labeling, and source integrity verification.',
    category: 'Journalism & Tech',
    author: 'Dr. Sarah Jenkins',
    readAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    readTime: '5 min read',
    views: '12.4K views',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
    content: 'As synthetic media tools evolve, news platforms require transparent provenance frameworks. Videx implements cryptographic C2PA content credentials, multi-source corroboration pipelines, and visible synthetic media badges to preserve reader trust and editorial rigor.'
  },
  {
    id: 'b5',
    title: 'Introducing Studio Creator Analytics 2.0: Real-Time Viewer Retention Heatmaps',
    summary: 'Understand drop-off points, peak engagement spikes, and monetization metrics in second-by-second granularity.',
    category: 'Product Updates',
    author: 'Videx Studio Team',
    readAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    readTime: '3 min read',
    views: '9.8K views',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
    content: 'Studio Creator Analytics 2.0 introduces second-by-second audience attention graphs, retention heatmaps, and drop-off diagnostics. Editors can now see exactly which news soundbites engaged audiences and where viewers clicked related analysis.'
  },
  {
    id: 'b6',
    title: 'Building Ambient Audio Normalization for High-Dynamic Range Broadcasts',
    summary: 'How our client-side WebAudio audio leveler prevents jarring sound jumps during emergency breaking news reports.',
    category: 'Engineering',
    author: 'Audio Systems Group',
    readAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    readTime: '7 min read',
    views: '16.7K views',
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80',
    content: 'Sudden audio transitions between field recordings, in-studio anchors, and high-energy alert sirens can be disruptive. We explain how our real-time WebAudio DynamicsCompressor and loudness normalizer deliver balanced, fatigue-free audio playback.'
  }
];

/**
 * Retrieve stored read history articles from localStorage, seeding sample data on initial run.
 */
export const getStoredReadHistory = (): ReadHistoryArticle[] => {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_ARTICLES;
  try {
    const isCleared = localStorage.getItem(READ_HISTORY_CLEARED_KEY) === 'true';
    const raw = localStorage.getItem(READ_HISTORY_STORAGE_KEY);
    
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_READ_HISTORY).map((item) => ({
          ...item,
          readTime: item.readTime || calculateReadTime(item.summary || item.title),
          views: item.views || generateDefaultViews(item.id || 'article'),
        }));
      }
    }
    
    // If user explicitly cleared their history, honor empty list
    if (isCleared) {
      return [];
    }
    
    // First time initializing: populate with default articles and save to storage
    localStorage.setItem(READ_HISTORY_STORAGE_KEY, JSON.stringify(DEFAULT_SAMPLE_ARTICLES));
    return DEFAULT_SAMPLE_ARTICLES;
  } catch (err) {
    console.warn('Failed to parse read history from localStorage:', err);
    return DEFAULT_SAMPLE_ARTICLES;
  }
};

/**
 * Add an article to read history, ensuring readTime and views metadata are preserved.
 */
export const addToReadHistory = (article: Omit<ReadHistoryArticle, 'readAt'> & { readAt?: string }): ReadHistoryArticle[] => {
  if (typeof window === 'undefined') return [];
  try {
    // Reset cleared flag since user is actively reading
    localStorage.removeItem(READ_HISTORY_CLEARED_KEY);
    const current = getStoredReadHistory();
    const filtered = current.filter(item => item.id !== article.id);
    const newItem: ReadHistoryArticle = {
      ...article,
      readAt: article.readAt || new Date().toISOString(),
      readTime: article.readTime || calculateReadTime(article.summary || article.title),
      views: article.views || generateDefaultViews(article.id || 'article'),
    };
    const updated = [newItem, ...filtered].slice(0, MAX_READ_HISTORY);
    localStorage.setItem(READ_HISTORY_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent('videx_read_history_updated', {
        detail: updated,
      })
    );
    return updated;
  } catch (err) {
    console.error('Failed to add article to read history:', err);
    return getStoredReadHistory();
  }
};

/**
 * Remove a specific article from read history.
 */
export const removeReadHistoryItem = (articleId: string): ReadHistoryArticle[] => {
  if (typeof window === 'undefined') return [];
  try {
    const current = getStoredReadHistory();
    const updated = current.filter(item => item.id !== articleId);
    localStorage.setItem(READ_HISTORY_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent('videx_read_history_updated', {
        detail: updated,
      })
    );
    return updated;
  } catch (err) {
    console.error('Failed to remove article from read history:', err);
    return getStoredReadHistory();
  }
};

/**
 * Clear all read history and flag as cleared for user privacy.
 */
export const clearReadHistory = (): ReadHistoryArticle[] => {
  if (typeof window === 'undefined') return [];
  try {
    localStorage.setItem(READ_HISTORY_STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(READ_HISTORY_CLEARED_KEY, 'true');
    window.dispatchEvent(
      new CustomEvent('videx_read_history_updated', {
        detail: [],
      })
    );
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '🗑️ Read history cleared. Privacy footprint updated.',
      })
    );
    return [];
  } catch (err) {
    console.error('Failed to clear read history:', err);
    return [];
  }
};

/**
 * Re-seed sample articles for demo / exploration.
 */
export const resetToSampleReadHistory = (): ReadHistoryArticle[] => {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_ARTICLES;
  try {
    localStorage.removeItem(READ_HISTORY_CLEARED_KEY);
    localStorage.setItem(READ_HISTORY_STORAGE_KEY, JSON.stringify(DEFAULT_SAMPLE_ARTICLES));
    window.dispatchEvent(
      new CustomEvent('videx_read_history_updated', {
        detail: DEFAULT_SAMPLE_ARTICLES,
      })
    );
    return DEFAULT_SAMPLE_ARTICLES;
  } catch (err) {
    return DEFAULT_SAMPLE_ARTICLES;
  }
};

/**
 * Escape a field for RFC 4180 compliant CSV formatting.
 */
const escapeCSVField = (field: unknown): string => {
  if (field === null || field === undefined) return '""';
  const stringValue = String(field).replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  return `"${stringValue.replace(/"/g, '""')}"`;
};

/**
 * Export read history articles as a formatted CSV file and trigger browser download.
 * Generates an RFC-4180 compliant CSV with UTF-8 BOM for cross-platform compatibility.
 */
export const exportReadHistoryToCSV = (
  articles: ReadHistoryArticle[], 
  filenamePrefix = 'videx-read-history'
): boolean => {
  if (typeof window === 'undefined') return false;

  if (!articles || articles.length === 0) {
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '⚠️ No reading history records available to export.',
      })
    );
    return false;
  }

  try {
    const headers = [
      'Record ID',
      'Article Title',
      'Category',
      'Author',
      'Date & Time Read',
      'Estimated Reading Time',
      'Views',
      'Badge',
      'Summary',
      'Source URL',
    ];

    const rows = articles.map((item) => {
      let formattedDate = item.readAt;
      try {
        const d = new Date(item.readAt);
        if (!isNaN(d.getTime())) {
          formattedDate = d.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
        }
      } catch {}

      return [
        escapeCSVField(item.id),
        escapeCSVField(item.title),
        escapeCSVField(item.category || 'General News'),
        escapeCSVField(item.author || 'Videx News Desk'),
        escapeCSVField(formattedDate),
        escapeCSVField(item.readTime || '4 min read'),
        escapeCSVField(item.views || 'N/A'),
        escapeCSVField(item.badge || ''),
        escapeCSVField(item.summary || ''),
        escapeCSVField(item.sourceUrl || `https://videxnews.org/article/${item.id}`),
      ].join(',');
    });

    // Add UTF-8 BOM (\uFEFF) so Excel, Google Sheets, and Numbers properly parse UTF-8 characters
    const csvContent = '\uFEFF' + [headers.map(escapeCSVField).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10);
    const timeStamp = now.toTimeString().slice(0, 8).replace(/:/g, '-');
    const filename = `${filenamePrefix}-${dateStamp}_${timeStamp}.csv`;

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `📥 Exported ${articles.length} reading history ${articles.length === 1 ? 'entry' : 'entries'} to ${filename}`,
      })
    );

    return true;
  } catch (err) {
    console.error('Failed to export read history to CSV:', err);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '❌ Failed to generate CSV export file.',
      })
    );
    return false;
  }
};
