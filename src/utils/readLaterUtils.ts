export interface ReadLaterArticle {
  id: string;
  title: string;
  summary: string;
  category?: string;
  author?: string;
  date?: string;
  savedAt: string;
  readTime?: string; // e.g. '4 min read'
  views?: string;    // e.g. '24.5K views'
  badge?: string;
  image?: string;
  content?: string;
  sourceUrl?: string;
  videoUrl?: string;
  type?: 'article' | 'video';
}

export const READ_LATER_STORAGE_KEY = 'videx_read_later_articles';
export const READ_LATER_CLEARED_KEY = 'videx_read_later_cleared';
export const MAX_READ_LATER = 50;

export const DEFAULT_SAMPLE_READ_LATER: ReadLaterArticle[] = [
  {
    id: 'b1',
    title: 'Announcing Videx AI: Real-Time Multilingual Translations & Closed Captions',
    summary: 'Delivering instant video speech translations across 40+ languages with sub-second latency for global breaking news.',
    category: 'Product Updates',
    author: 'Videx Product Team',
    date: 'Aug 24, 2026',
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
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
    date: 'Aug 21, 2026',
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    readTime: '6 min read',
    views: '18.2K views',
    badge: 'Spotlight',
    image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
    content: 'Digital-first journalists are transforming traditional field reporting. By utilizing localized mobile studio uploads, instant verification watermarks, and direct reader interactions, independent creators are expanding beyond traditional broadcast networks and building sustainable reporting desks.'
  },
  {
    id: 'b4',
    title: 'The Ethics of Fact-Checking in the Generative AI Era',
    summary: 'Our framework for automated provenance watermarking, synthetic media labeling, and source integrity verification.',
    category: 'Journalism & Tech',
    author: 'Dr. Sarah Jenkins',
    date: 'Aug 12, 2026',
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    readTime: '5 min read',
    views: '12.4K views',
    badge: 'Editorial',
    image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
    content: 'As synthetic media tools evolve, news platforms require transparent provenance frameworks. Videx implements cryptographic C2PA content credentials, multi-source corroboration pipelines, and visible synthetic media badges to preserve reader trust and editorial rigor.'
  }
];

/**
 * Retrieve saved Read Later articles from localStorage.
 */
export const getStoredReadLaterArticles = (): ReadLaterArticle[] => {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_READ_LATER;
  try {
    const isCleared = localStorage.getItem(READ_LATER_CLEARED_KEY) === 'true';
    const raw = localStorage.getItem(READ_LATER_STORAGE_KEY);
    
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_READ_LATER);
      }
    }
    
    if (isCleared) {
      return [];
    }
    
    // First-time seed
    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(DEFAULT_SAMPLE_READ_LATER));
    return DEFAULT_SAMPLE_READ_LATER;
  } catch (err) {
    console.warn('Failed to parse read later articles from localStorage:', err);
    return DEFAULT_SAMPLE_READ_LATER;
  }
};

/**
 * Check if a specific article ID is in Read Later.
 */
export const isArticleInReadLater = (articleId: string): boolean => {
  const current = getStoredReadLaterArticles();
  return current.some((a) => a.id === articleId);
};

/**
 * Toggle an article in the Read Later list.
 */
export const toggleReadLaterArticle = (
  article: {
    id: string;
    title: string;
    summary?: string;
    description?: string;
    category?: string;
    author?: string;
    date?: string;
    readTime?: string;
    views?: string;
    badge?: string;
    image?: string;
    thumbnailUrl?: string;
    content?: string;
  }
): { isAdded: boolean; articles: ReadLaterArticle[] } => {
  if (typeof window === 'undefined') return { isAdded: false, articles: [] };
  try {
    const current = getStoredReadLaterArticles();
    const existingIndex = current.findIndex((a) => a.id === article.id);

    let updated: ReadLaterArticle[];
    let isAdded = false;

    if (existingIndex >= 0) {
      // Remove from Read Later
      updated = current.filter((a) => a.id !== article.id);
      isAdded = false;
    } else {
      // Add to Read Later
      localStorage.removeItem(READ_LATER_CLEARED_KEY);
      const newArticle: ReadLaterArticle = {
        id: article.id,
        title: article.title,
        summary: article.summary || article.description || '',
        category: article.category || 'News',
        author: article.author || 'Videx News Desk',
        date: article.date || 'Today',
        savedAt: new Date().toISOString(),
        readTime: article.readTime || '4 min read',
        views: article.views || '15K views',
        badge: article.badge,
        image: article.image || article.thumbnailUrl || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
        content: article.content || article.summary || article.description,
      };
      updated = [newArticle, ...current].slice(0, MAX_READ_LATER);
      isAdded = true;
    }

    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(updated));

    // Dispatch global event
    window.dispatchEvent(
      new CustomEvent('videx_read_later_articles_updated', {
        detail: updated,
      })
    );

    // Dispatch toast
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: isAdded
          ? `🔖 Added to Read Later: "${article.title.slice(0, 32)}..."`
          : `Removed from Read Later: "${article.title.slice(0, 32)}..."`,
      })
    );

    return { isAdded, articles: updated };
  } catch (err) {
    console.error('Failed to toggle article in Read Later:', err);
    return { isAdded: false, articles: getStoredReadLaterArticles() };
  }
};

/**
 * Remove a specific article from Read Later.
 */
export const removeReadLaterArticle = (articleId: string): ReadLaterArticle[] => {
  if (typeof window === 'undefined') return [];
  try {
    const current = getStoredReadLaterArticles();
    const updated = current.filter((a) => a.id !== articleId);
    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(updated));

    window.dispatchEvent(
      new CustomEvent('videx_read_later_articles_updated', {
        detail: updated,
      })
    );

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: 'Article removed from Read Later.',
      })
    );

    return updated;
  } catch (err) {
    console.error('Failed to remove article from Read Later:', err);
    return getStoredReadLaterArticles();
  }
};

/**
 * Clear all Read Later articles.
 */
export const clearReadLaterArticles = (): ReadLaterArticle[] => {
  if (typeof window === 'undefined') return [];
  try {
    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify([]));
    localStorage.setItem(READ_LATER_CLEARED_KEY, 'true');

    window.dispatchEvent(
      new CustomEvent('videx_read_later_articles_updated', {
        detail: [],
      })
    );

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '🗑️ Read Later list cleared successfully.',
      })
    );

    return [];
  } catch (err) {
    console.error('Failed to clear Read Later articles:', err);
    return [];
  }
};

/**
 * Reset to sample Read Later articles.
 */
export const resetToSampleReadLaterArticles = (): ReadLaterArticle[] => {
  if (typeof window === 'undefined') return DEFAULT_SAMPLE_READ_LATER;
  try {
    localStorage.removeItem(READ_LATER_CLEARED_KEY);
    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(DEFAULT_SAMPLE_READ_LATER));

    window.dispatchEvent(
      new CustomEvent('videx_read_later_articles_updated', {
        detail: DEFAULT_SAMPLE_READ_LATER,
      })
    );

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: '✨ Sample articles added to Read Later.',
      })
    );

    return DEFAULT_SAMPLE_READ_LATER;
  } catch (err) {
    return DEFAULT_SAMPLE_READ_LATER;
  }
};

/**
 * Save or toggle a custom Video URL in Read Later list in localStorage.
 */
export const addVideoUrlToReadLater = (
  videoData: {
    id?: string;
    title: string;
    videoUrl: string;
    summary?: string;
    category?: string;
    image?: string;
  }
): { isAdded: boolean; articles: ReadLaterArticle[] } => {
  if (typeof window === 'undefined') return { isAdded: false, articles: [] };
  try {
    const current = getStoredReadLaterArticles();
    const cleanUrl = videoData.videoUrl.trim();
    const itemId = videoData.id || `vurl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    
    const existingIndex = current.findIndex(
      (a) => a.id === itemId || (a.videoUrl && a.videoUrl === cleanUrl)
    );

    let updated: ReadLaterArticle[];
    let isAdded = false;

    if (existingIndex >= 0) {
      // Remove existing entry
      updated = current.filter((_, idx) => idx !== existingIndex);
      isAdded = false;
    } else {
      // Add video URL entry
      localStorage.removeItem(READ_LATER_CLEARED_KEY);
      const newEntry: ReadLaterArticle = {
        id: itemId,
        title: videoData.title.trim() || 'Saved Video Link',
        summary: videoData.summary || `Video URL: ${cleanUrl}`,
        category: videoData.category || 'Saved Video',
        author: 'Videx Video Stream',
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        savedAt: new Date().toISOString(),
        readTime: 'Video Stream',
        views: 'Saved Link',
        badge: 'Video',
        image: videoData.image || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
        videoUrl: cleanUrl,
        sourceUrl: cleanUrl,
        type: 'video',
      };
      updated = [newEntry, ...current].slice(0, MAX_READ_LATER);
      isAdded = true;
    }

    localStorage.setItem(READ_LATER_STORAGE_KEY, JSON.stringify(updated));

    window.dispatchEvent(
      new CustomEvent('videx_read_later_articles_updated', { detail: updated })
    );

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: isAdded
          ? `🎬 Saved video URL to Read Later: "${videoData.title.slice(0, 30)}..."`
          : `Removed video URL from Read Later list.`,
      })
    );

    return { isAdded, articles: updated };
  } catch (err) {
    console.error('Failed to save video URL to Read Later:', err);
    return { isAdded: false, articles: getStoredReadLaterArticles() };
  }
};
