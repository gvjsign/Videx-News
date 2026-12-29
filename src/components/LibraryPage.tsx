import React from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { History, Clock, ThumbsUp, PlaySquare, Trash2, Camera, ListPlus, Plus, Layers, Lock, Play, ChevronRight, ChevronLeft, Film, BellOff, Download, Bookmark, Calendar, BarChart2, BookOpen, Eye, User, Search, ArrowUpDown, Share2, Check, ExternalLink, X, RotateCcw, Sparkles, Shuffle, CalendarDays, Filter, CalendarRange, Cloud, CloudOff, RefreshCw, CheckCircle2, TrendingUp, Activity } from 'lucide-react';
import { SyncStatusBadge } from './SyncStatusBadge';
import { parseDateOrRelative } from '../utils/dateUtils';
import { BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Video, Playlist, MutedBroadcastAlert, Channel } from '../types';
import { VideoCard } from './VideoCard';
import { AllVideosSection } from './AllVideosSection';
import { MyVideosTableView } from './MyVideosTableView';
import { MyVideosPage } from './MyVideosPage';
import { NewsArchivePage } from './NewsArchivePage';
import { getCachedVideoIds, getCachedVideoSize } from '../utils/pwaUtils';
import { getHistoryDateCategory, HistoryEntry } from '../utils/historyHelper';
import { ReadHistoryArticle, getStoredReadHistory, clearReadHistory, removeReadHistoryItem, resetToSampleReadHistory, exportReadHistoryToCSV } from '../utils/readHistoryUtils';
import {
  ReadLaterArticle,
  getStoredReadLaterArticles,
  toggleReadLaterArticle,
  removeReadLaterArticle,
  clearReadLaterArticles,
  addVideoUrlToReadLater,
  resetToSampleReadLaterArticles,
  isArticleInReadLater,
} from '../utils/readLaterUtils';


import { getStoredDetailedSearches, clearDetailedRecentSearches, removeDetailedRecentSearch, formatSearchTimestamp, DetailedSearchQuery } from '../utils/searchUtils';
import { shareNewsStory } from '../utils/shareUtils';

interface LibraryPageProps {
  section: 'history' | 'watch-later' | 'read-later' | 'liked-videos' | 'your-videos' | 'my-videos' | 'gallery' | 'playlists' | 'notification-history' | 'offline' | 'read-history' | 'search-history' | 'news-archive';

  historyVideos: Video[];
  historyEntries?: HistoryEntry[];
  watchLaterVideos: Video[];
  readLaterVideos?: Video[];
  likedVideos: Video[];
  yourVideos: Video[];
  allVideos?: Video[];
  galleryVideos: Video[];
  playlists?: Playlist[];
  channels?: Channel[];
  mutedBroadcastAlerts?: MutedBroadcastAlert[];
  onSelectVideo: (video: Video, playlist?: Playlist, forceLoop?: boolean) => void;

  onSelectChannel: (channelId: string) => void;
  onToggleWatchLater: (video: Video) => void;
  onToggleReadLater?: (video: Video) => void;
  onClearHistory?: () => void;
  onClearWatchLater?: () => void;
  onClearGallery?: () => void;
  onClearReadLater?: () => void;
  onClearReadHistory?: () => void;
  onNavigate?: (section: any) => void;
  onNavigateToStrikes?: () => void;
  onOpenUpload?: (type: 'video' | 'short') => void;
  onDeleteVideo?: (videoId: string) => void;
  onEditVideo?: (video: Video) => void;
  onOpenShare?: (video: { title: string; id: string; shareUrl?: string; isGroup?: boolean }) => void;
  onPublishVideo?: (video: Video) => void;
  onBulkDeleteVideos?: (videoIds: string[]) => void;
  onBulkPublishVideos?: (videos: Video[]) => void;
  onPlayPlaylist?: (playlist: Playlist) => void;
  onOpenCreatePlaylist?: () => void;
  onOpenJoinChannel?: (channel: any) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({
  section,
  historyVideos,
  historyEntries,
  watchLaterVideos,
  readLaterVideos = [],
  likedVideos,
  yourVideos,
  allVideos = [],
  galleryVideos,
  playlists = [],
  channels = [],
  mutedBroadcastAlerts = [],
  onSelectVideo,
  onSelectChannel,
  onToggleWatchLater,
  onToggleReadLater,
  onClearHistory,
  onClearWatchLater,
  onClearGallery,
  onClearReadLater,
  onClearReadHistory,
  onNavigate,
  onNavigateToStrikes,
  onOpenUpload,
  onDeleteVideo,
  onEditVideo,
  onOpenShare,
  onPublishVideo,
  onBulkDeleteVideos,
  onBulkPublishVideos,
  onPlayPlaylist,
  onOpenCreatePlaylist,
  onOpenJoinChannel,
}) => {
  const handleGoToStrikes = onNavigateToStrikes || (() => onNavigate?.('Video Strikes'));

  const displayedAllVideos = allVideos && allVideos.length > 0 ? allVideos : yourVideos;

  const [readArticles, setReadArticles] = React.useState<ReadHistoryArticle[]>(() => getStoredReadHistory());
  const [historySubTab, setHistorySubTab] = React.useState<'watch' | 'read'>(() => (section === 'read-history' ? 'read' : 'watch'));
  const [articleCategoryFilter, setArticleCategoryFilter] = React.useState<string>('All');
  const [articleSearchQuery, setArticleSearchQuery] = React.useState<string>('');
  const [articleSortOrder, setArticleSortOrder] = React.useState<'newest' | 'oldest' | 'views-desc'>('newest');
  const [selectedArticleForReading, setSelectedArticleForReading] = React.useState<ReadHistoryArticle | null>(null);
  const [copiedArticleId, setCopiedArticleId] = React.useState<string | null>(null);
  const [searchHistoryQueries, setSearchHistoryQueries] = React.useState<DetailedSearchQuery[]>(() => getStoredDetailedSearches());
  const [readingProgress, setReadingProgress] = React.useState<number>(0);
  const [articleProgressMap, setArticleProgressMap] = React.useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (typeof window !== 'undefined') {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('videx_article_progress_')) {
            const id = key.replace('videx_article_progress_', '');
            const val = localStorage.getItem(key);
            if (val) map[id] = Number(val) || 0;
          }
        }
      } catch {}
    }
    return map;
  });

  React.useEffect(() => {
    const handleProgress = (e: any) => {
      if (e?.detail?.id && e.detail.progress !== undefined) {
        setArticleProgressMap((prev) => ({
          ...prev,
          [e.detail.id]: Number(e.detail.progress) || 0,
        }));
      }
    };
    window.addEventListener('videx_article_progress_updated', handleProgress);
    return () => window.removeEventListener('videx_article_progress_updated', handleProgress);
  }, []);

  const handleOpenArticle = (art: any) => {
    setSelectedArticleForReading(art);
    try {
      const saved = localStorage.getItem(`videx_article_progress_${art.id}`);
      setReadingProgress(saved ? Number(saved) || 0 : 0);
    } catch {
      setReadingProgress(0);
    }
  };

  const [archiveDateFilter, setArchiveDateFilter] = React.useState<string>('2026-09-08');
  // News Archive Granular Date Range & Month/Year Filters
  const [archiveStartDate, setArchiveStartDate] = React.useState<string>('2026-09-01');
  const [archiveEndDate, setArchiveEndDate] = React.useState<string>('2026-09-30');
  const [archiveSelectedMonth, setArchiveSelectedMonth] = React.useState<string>('09');
  const [archiveSelectedYear, setArchiveSelectedYear] = React.useState<string>('2026');
  const [archiveFilterMode, setArchiveFilterMode] = React.useState<'month-year' | 'range'>('month-year');
  const [archiveSearchQuery, setArchiveSearchQuery] = React.useState<string>('');
  const [archiveCategoryFilter, setArchiveCategoryFilter] = React.useState<string>('All');
  const [archiveSortOrder, setArchiveSortOrder] = React.useState<'newest' | 'oldest'>('newest');
  const [archiveCurrentPage, setArchiveCurrentPage] = React.useState<number>(1);

  // Read Later Articles state
  const [readLaterArticles, setReadLaterArticles] = React.useState<ReadLaterArticle[]>(() => getStoredReadLaterArticles());
  const [readLaterCategoryFilter, setReadLaterCategoryFilter] = React.useState<string>('All');
  const [readLaterSearchQuery, setReadLaterSearchQuery] = React.useState<string>('');
  const [readLaterSortOrder, setReadLaterSortOrder] = React.useState<'recent' | 'read-time-asc' | 'read-time-desc' | 'views-desc' | 'title-asc'>('recent');
  const [newVideoUrl, setNewVideoUrl] = React.useState<string>('');
  const [newVideoTitle, setNewVideoTitle] = React.useState<string>('');
  const [showSaveVideoUrlForm, setShowSaveVideoUrlForm] = React.useState<boolean>(false);
  const [copiedVideoUrlId, setCopiedVideoUrlId] = React.useState<string | null>(null);

  const handleSaveCustomVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVideoUrl.trim()) {
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '⚠️ Please enter a valid video URL.' }));
      return;
    }
    const result = addVideoUrlToReadLater({
      title: newVideoTitle.trim() || 'Saved News Video',
      videoUrl: newVideoUrl.trim(),
      category: 'Saved Video',
    });
    setReadLaterArticles(result.articles);
    setNewVideoUrl('');
    setNewVideoTitle('');
    setShowSaveVideoUrlForm(false);
  };

  const handleCopyVideoUrl = (e: React.MouseEvent, articleId: string, url: string) => {
    e.stopPropagation();
    shareNewsStory({
      id: articleId,
      title: 'Videx News Video',
      text: 'Videx News Video Link',
      url: url,
    }).then((success) => {
      if (success) {
        setCopiedVideoUrlId(articleId);
        setTimeout(() => setCopiedVideoUrlId(null), 2000);
      }
    });
  };

  React.useEffect(() => {
    const handleReadLaterUpdate = (e: any) => {
      if (e?.detail) {
        setReadLaterArticles(e.detail);
      } else {
        setReadLaterArticles(getStoredReadLaterArticles());
      }
    };
    window.addEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    return () => window.removeEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
  }, []);

  React.useEffect(() => {
    const handleSearchUpdate = (e: any) => {
      if (e?.detail) {
        setSearchHistoryQueries(e.detail);
      } else {
        setSearchHistoryQueries(getStoredDetailedSearches());
      }
    };
    window.addEventListener('videx_detailed_searches_updated', handleSearchUpdate);
    return () => window.removeEventListener('videx_detailed_searches_updated', handleSearchUpdate);
  }, []);

  const handleClearSearchHistory = () => {
    const cleared = clearDetailedRecentSearches(false);
    setSearchHistoryQueries(cleared);
    window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: 'Search history wiped successfully' }));
  };

  const handleRemoveSearchQuery = (queryText: string) => {
    const updated = removeDetailedRecentSearch(queryText);
    setSearchHistoryQueries(updated);
  };

  const getArticleReadingTime = (article: ReadHistoryArticle) => {
    const fullText = (article.title || '') + ' ' + (article.summary || '') + ' ' + (article.content || '');
    const wordCount = fullText.split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(wordCount / 200));
    return `${minutes} min read`;
  };

  React.useEffect(() => {
    if (section === 'read-history') {
      setHistorySubTab('read');
    } else if (section === 'history') {
      setHistorySubTab('watch');
    }
  }, [section]);

  React.useEffect(() => {
    const handleHistoryUpdate = (e: any) => {
      if (e?.detail) {
        setReadArticles(e.detail);
      } else {
        setReadArticles(getStoredReadHistory());
      }
    };
    window.addEventListener('videx_read_history_updated', handleHistoryUpdate);
    return () => window.removeEventListener('videx_read_history_updated', handleHistoryUpdate);
  }, []);

  const handleClearReadHistory = () => {
    clearReadHistory();
    if (onClearReadHistory) {
      onClearReadHistory();
    }
    setReadArticles([]);
  };

  const handleExportReadHistoryCSV = () => {
    // If active category or search query filter is applied, export the visible matches; otherwise export all
    const targetArticles = (articleSearchQuery.trim() || articleCategoryFilter !== 'All') 
      ? filteredAndSortedReadArticles 
      : readArticles;

    if (targetArticles.length === 0) {
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '⚠️ No reading history records available to export.',
        })
      );
      return;
    }

    exportReadHistoryToCSV(targetArticles);
  };

  const handleRemoveArticle = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = removeReadHistoryItem(id);
    setReadArticles(updated);
    window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: 'Article removed from Read History' }));
  };

  const handleShareArticle = (e: React.MouseEvent, article: ReadHistoryArticle) => {
    e.stopPropagation();
    shareNewsStory({
      id: article.id,
      title: article.title,
      text: `${article.title} • Videx News Article`,
      url: `${window.location.origin}/#article-${article.id}`,
      category: article.category,
    }).then((success) => {
      if (success) {
        setCopiedArticleId(article.id);
        setTimeout(() => setCopiedArticleId(null), 2000);
      }
    });
  };

  const filteredAndSortedReadArticles = React.useMemo(() => {
    let list = [...readArticles];

    if (articleCategoryFilter !== 'All') {
      list = list.filter((a) => a.category === articleCategoryFilter);
    }

    if (articleSearchQuery.trim()) {
      const q = articleSearchQuery.toLowerCase();
      list = list.filter((a) =>
        (a.title || '').toLowerCase().includes(q) ||
        (a.summary || '').toLowerCase().includes(q) ||
        (a.author || '').toLowerCase().includes(q) ||
        (a.category || '').toLowerCase().includes(q)
      );
    }

    if (articleSortOrder === 'newest') {
      list.sort((a, b) => new Date(b.readAt).getTime() - new Date(a.readAt).getTime());
    } else if (articleSortOrder === 'oldest') {
      list.sort((a, b) => new Date(a.readAt).getTime() - new Date(b.readAt).getTime());
    } else if (articleSortOrder === 'views-desc') {
      const parseViews = (v?: string) => {
        if (!v) return 0;
        const lower = v.toLowerCase();
        const num = parseFloat(lower.replace(/[^\d.]/g, '')) || 0;
        if (lower.includes('m')) return num * 1_000_000;
        if (lower.includes('k')) return num * 1_000;
        return num;
      };
      list.sort((a, b) => parseViews(b.views) - parseViews(a.views));
    }

    return list;
  }, [readArticles, articleCategoryFilter, articleSearchQuery, articleSortOrder]);

  const totalReadingMinutes = React.useMemo(() => {
    return readArticles.reduce((acc, curr) => {
      const mins = parseInt(curr.readTime || '4', 10) || 4;
      return acc + mins;
    }, 0);
  }, [readArticles]);

  const filteredAndSortedReadLaterArticles = React.useMemo(() => {
    let list = [...readLaterArticles];

    if (readLaterCategoryFilter !== 'All') {
      list = list.filter((a) => a.category === readLaterCategoryFilter);
    }

    if (readLaterSearchQuery.trim()) {
      const q = readLaterSearchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          (a.title || '').toLowerCase().includes(q) ||
          (a.summary || '').toLowerCase().includes(q) ||
          (a.author || '').toLowerCase().includes(q) ||
          (a.category || '').toLowerCase().includes(q)
      );
    }

    if (readLaterSortOrder === 'recent') {
      list.sort((a, b) => new Date(b.savedAt || 0).getTime() - new Date(a.savedAt || 0).getTime());
    } else if (readLaterSortOrder === 'read-time-asc') {
      const parseMinutes = (rt?: string) => parseInt(rt || '0', 10) || 0;
      list.sort((a, b) => parseMinutes(a.readTime) - parseMinutes(b.readTime));
    } else if (readLaterSortOrder === 'read-time-desc') {
      const parseMinutes = (rt?: string) => parseInt(rt || '0', 10) || 0;
      list.sort((a, b) => parseMinutes(b.readTime) - parseMinutes(a.readTime));
    } else if (readLaterSortOrder === 'views-desc') {
      const parseViews = (v?: string) => parseFloat(v?.replace(/[^\d.]/g, '') || '0') || 0;
      list.sort((a, b) => parseViews(b.views) - parseViews(a.views));
    } else if (readLaterSortOrder === 'title-asc') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    return list;
  }, [readLaterArticles, readLaterCategoryFilter, readLaterSearchQuery, readLaterSortOrder]);

  const totalReadLaterMinutes = React.useMemo(() => {
    return readLaterArticles.reduce((acc, curr) => {
      const mins = parseInt(curr.readTime || '4', 10) || 4;
      return acc + mins;
    }, 0);
  }, [readLaterArticles]);

  const handleRemoveFromReadLater = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = removeReadLaterArticle(id);
    setReadLaterArticles(updated);
  };

  const handleClearAllReadLater = () => {
    const updated = clearReadLaterArticles();
    setReadLaterArticles(updated);
    if (onClearReadLater) onClearReadLater();
  };

  const titles = {
    history: { 
      title: historySubTab === 'read' ? 'Read History' : 'Watch History', 
      icon: historySubTab === 'read' ? BookOpen : History, 
      count: historySubTab === 'read' ? readArticles.length : historyVideos.length, 
      videos: historyVideos 
    },
    'read-history': { title: 'Read History', icon: BookOpen, count: readArticles.length, videos: [] },
    'watch-later': { title: 'Watch Later', icon: Clock, count: watchLaterVideos.length, videos: watchLaterVideos },
    'read-later': { title: 'Read Later', icon: Bookmark, count: readLaterArticles.length, videos: [] },
    'liked-videos': { title: 'Liked Videos', icon: ThumbsUp, count: likedVideos.length, videos: likedVideos },
    'your-videos': { title: 'Video News', icon: PlaySquare, count: displayedAllVideos.length, videos: displayedAllVideos },
    'my-videos': { title: 'My Videos', icon: Film, count: yourVideos.length, videos: yourVideos },
    gallery: { title: 'Snapshot Gallery', icon: Camera, count: galleryVideos.length, videos: galleryVideos },
    playlists: { title: 'Saved Playlists', icon: ListPlus, count: playlists.length, videos: [] },
    'notification-history': { title: 'Notification History', icon: BellOff, count: mutedBroadcastAlerts.length, videos: [] },
    offline: { title: 'Offline Videos', icon: Download, count: 0, videos: [] },
    'search-history': { title: 'Search History', icon: Search, count: searchHistoryQueries.length, videos: [] },
    'news-archive': { title: 'News Archive', icon: CalendarDays, count: allVideos.length, videos: allVideos },
  };

  const [offlineVideos, setOfflineVideos] = React.useState<{ video: Video; size: number }[]>([]);
  
  React.useEffect(() => {
    if (section === 'offline') {
      const loadOfflineVideos = async () => {
        const cachedIds = await getCachedVideoIds();
        const promises = allVideos
          .filter(v => cachedIds.includes(v.id))
          .map(async v => ({
            video: v,
            size: await getCachedVideoSize(v.id)
          }));
        setOfflineVideos(await Promise.all(promises));
      };
      loadOfflineVideos();
    }
  }, [section, allVideos]);

  const current = titles[section] || titles.history;

  
  // Update count for offline tab dynamically
  if (section === 'offline') {
    current.count = offlineVideos.length;
    current.videos = offlineVideos.map(ov => ov.video);
  }
  
  const Icon = current.icon;

  // For "My Videos": the videos uploaded by me in My Channel
  if (section === 'my-videos') {
    return (
      <MyVideosPage
        videos={yourVideos}
        watchLaterVideos={watchLaterVideos}
        playlists={playlists}
        channels={channels}
        onBack={() => onNavigate?.('home')}
        onOpenCreatePlaylist={onOpenCreatePlaylist}
        onPlayPlaylist={onPlayPlaylist}
        onSelectVideo={onSelectVideo}
        onOpenUpload={undefined}
        onPublishVideo={onPublishVideo}
        onOpenShare={onOpenShare}
        onEditVideo={onEditVideo}
        onDelete={(v: Video) => onDeleteVideo && onDeleteVideo(v.id)}
        onBulkDelete={(ids: string[]) => onBulkDeleteVideos && onBulkDeleteVideos(ids)}
      />
    );
  }

  if (section === 'news-archive') {
    return (
      <NewsArchivePage
        onNavigate={onNavigate}
        onSelectVideo={onSelectVideo}
        videos={allVideos}
      />
    );
  }

  if (section === 'search-history') {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-2xl text-blue-600 dark:text-blue-400">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Search History</h1>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {searchHistoryQueries.length} recent queries recorded
              </span>
            </div>
          </div>
          {searchHistoryQueries.length > 0 && (
            <button
              onClick={handleClearSearchHistory}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer shadow-xs"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Clear Search History</span>
            </button>
          )}
        </div>

        {searchHistoryQueries.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
            <Search className="w-16 h-16 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-white">No search history found</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm">
              Your recent search queries across Videx will appear here for quick re-execution.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {searchHistoryQueries.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('videx_quick_search_query', { detail: item.query }));
                  onNavigate?.('home');
                }}
                className="group p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 transition-all cursor-pointer shadow-xs hover:shadow-md flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
                    <Search className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.query}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium">
                      <span>Searched {formatSearchTimestamp(item.lastSearchedAt)}</span>
                      <span>•</span>
                      <span className="font-mono text-zinc-400">{item.count}x searches</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => handleRemoveSearchQuery(item.query)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/45 transition-colors cursor-pointer"
                    title="Remove query"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Group history items by date when in history section
  const historyGroups = React.useMemo(() => {
    if (section !== 'history') return [];
    const map = new Map<string, Video[]>();
    const order: string[] = [];
    const now = Date.now();

    const entries = historyEntries && historyEntries.length > 0
      ? historyEntries
      : historyVideos.map((v, i) => ({
          videoId: v.id,
          watchedAt: new Date(now - i * 3600000 * 3).toISOString()
        }));

    entries.forEach((entry) => {
      const video = allVideos.find((v) => v.id === entry.videoId) || historyVideos.find((v) => v.id === entry.videoId);
      if (!video) return;
      const dateCat = getHistoryDateCategory(entry.watchedAt);
      if (!map.has(dateCat)) {
        map.set(dateCat, []);
        order.push(dateCat);
      }
      map.get(dateCat)!.push(video);
    });

    return order.map((dateKey) => ({
      dateKey,
      videos: map.get(dateKey)!,
    }));
  }, [section, historyEntries, historyVideos, allVideos]);

  // For Playlists section
  if (section === 'playlists') {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-red-600 dark:text-red-500">
              <ListPlus className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Saved Playlists</h1>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                {playlists.length} playlists created
              </span>
            </div>
          </div>
          <button
            onClick={onOpenCreatePlaylist}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-full transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Playlist</span>
          </button>
        </div>

        {playlists.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
            <ListPlus className="w-16 h-16 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-white">No playlists saved yet</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm mb-6">
              Create custom playlists to organize your favorite news broadcasts and reports.
            </p>
            <button
              onClick={onOpenCreatePlaylist}
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer"
            >
              Create Playlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {playlists.map((pl) => {
              const coverVideo = allVideos.find((v) => v.id === pl.videoIds[0]);
              return (
                <div
                  key={pl.id}
                  onClick={() => onPlayPlaylist && onPlayPlaylist(pl)}
                  className="group bg-zinc-50 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:border-red-500/50 transition-all cursor-pointer shadow-xs hover:shadow-md flex flex-col"
                >
                  <div className="relative aspect-video bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    {coverVideo ? (
                      <img
                        src={getVideoThumbnail(coverVideo.thumbnailUrl || coverVideo.thumbnail)}
                        onError={handleThumbnailError}
                        alt={pl.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400">
                        <ListPlus className="w-10 h-10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{pl.videoIds.length} videos</span>
                    </div>
                    {pl.isPrivate && (
                      <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        <span>Private</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 line-clamp-1 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                        {pl.title}
                      </h3>
                      {pl.description && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                          {pl.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-200/60 dark:border-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                      <span>Updated recently</span>
                      <span className="flex items-center gap-1 text-red-600 dark:text-red-400 group-hover:translate-x-1 transition-transform">
                        Play all <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // For "Notification History" section
  if (section === 'notification-history') {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 text-zinc-900 dark:text-zinc-100">
        <div className="flex items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-2xl text-red-600 dark:text-red-500">
              <BellOff className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Notification History</h1>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Last {mutedBroadcastAlerts.length} muted broadcast alerts
              </span>
            </div>
          </div>
        </div>

        {mutedBroadcastAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
            <BellOff className="w-16 h-16 text-zinc-300 dark:text-zinc-600 mb-4" />
            <h3 className="font-bold text-base text-zinc-900 dark:text-white">No muted alerts yet</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm">
              When a muted channel broadcasts a new video, the blocked alert will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {mutedBroadcastAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-red-300 dark:hover:border-red-900/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 shrink-0">
                    <BellOff className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{alert.channelName}</h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">{alert.videoTitle}</p>
                    <span className="text-[10px] text-zinc-400 mt-1 block">{alert.timestamp}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    Muted Alert
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Compute 7-day watch activity for recharts
  const weeklyWatchData = React.useMemo(() => {
    const days: { day: string; fullDate: string; count: number; dateStr: string }[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const fullDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dateStr = d.toISOString().split('T')[0];
      days.push({ day: dayName, fullDate, count: 0, dateStr });
    }

    const entries = historyEntries && historyEntries.length > 0
      ? historyEntries
      : historyVideos.map((v, idx) => ({
          videoId: v.id,
          watchedAt: new Date(Date.now() - idx * 3600000 * 5).toISOString()
        }));

    entries.forEach((entry) => {
      if (!entry.watchedAt) return;
      const entryDateObj = new Date(entry.watchedAt);
      if (isNaN(entryDateObj.getTime())) return;
      const entryDateStr = entryDateObj.toISOString().split('T')[0];
      const targetDay = days.find((d) => d.dateStr === entryDateStr);
      if (targetDay) {
        targetDay.count += 1;
      }
    });

    return days;
  }, [historyEntries, historyVideos]);

  const totalWeeklyWatched = React.useMemo(() => {
    return weeklyWatchData.reduce((acc, curr) => acc + curr.count, 0);
  }, [weeklyWatchData]);

  const avgDailyWatched = React.useMemo(() => {
    return (totalWeeklyWatched / 7).toFixed(1);
  }, [totalWeeklyWatched]);

  // Metric toggle for daily reading activity: 'articles' or 'minutes'
  const [readingChartMetric, setReadingChartMetric] = React.useState<'articles' | 'minutes'>('articles');
  // Visual chart format for reading activity: 'area' (frequency trend) or 'bar' (volume bars)
  const [readingChartStyle, setReadingChartStyle] = React.useState<'area' | 'bar'>('area');

  // Compute 7-day daily reading activity for Recharts based on ReadHistoryArticle metadata
  const dailyReadingData = React.useMemo(() => {
    const days: {
      day: string;
      fullDate: string;
      dateStr: string;
      articlesCount: number;
      readingMinutes: number;
      topCategory?: string;
      sampleTitle?: string;
    }[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const fullDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        day: dayName,
        fullDate,
        dateStr,
        articlesCount: 0,
        readingMinutes: 0,
      });
    }

    const dayCategoryCounts: Record<string, Record<string, number>> = {};
    const daySampleTitles: Record<string, string> = {};

    readArticles.forEach((article) => {
      if (!article.readAt) return;
      try {
        const articleDate = new Date(article.readAt);
        if (isNaN(articleDate.getTime())) return;
        const entryDateStr = articleDate.toISOString().split('T')[0];
        const targetDay = days.find((d) => d.dateStr === entryDateStr);
        if (targetDay) {
          targetDay.articlesCount += 1;
          const mins = parseInt(article.readTime || '4', 10) || 4;
          targetDay.readingMinutes += mins;

          // Track top category
          const cat = article.category || 'General';
          if (!dayCategoryCounts[entryDateStr]) dayCategoryCounts[entryDateStr] = {};
          dayCategoryCounts[entryDateStr][cat] = (dayCategoryCounts[entryDateStr][cat] || 0) + 1;

          if (!daySampleTitles[entryDateStr]) {
            daySampleTitles[entryDateStr] = article.title;
          }
        }
      } catch {}
    });

    // Populate top category and sample title
    days.forEach((d) => {
      const cats = dayCategoryCounts[d.dateStr];
      if (cats) {
        let maxCount = 0;
        let topCat = '';
        Object.entries(cats).forEach(([category, count]) => {
          if (count > maxCount) {
            maxCount = count;
            topCat = category;
          }
        });
        d.topCategory = topCat;
      }
      d.sampleTitle = daySampleTitles[d.dateStr];
    });

    return days;
  }, [readArticles]);

  const totalWeeklyArticlesRead = React.useMemo(() => {
    return dailyReadingData.reduce((acc, curr) => acc + curr.articlesCount, 0);
  }, [dailyReadingData]);

  const totalWeeklyMinutesRead = React.useMemo(() => {
    return dailyReadingData.reduce((acc, curr) => acc + curr.readingMinutes, 0);
  }, [dailyReadingData]);

  const avgDailyArticlesRead = React.useMemo(() => {
    return (totalWeeklyArticlesRead / 7).toFixed(1);
  }, [totalWeeklyArticlesRead]);

  const peakReadingDay = React.useMemo(() => {
    if (dailyReadingData.length === 0) return null;
    let peak = dailyReadingData[0];
    dailyReadingData.forEach((d) => {
      const currentVal = readingChartMetric === 'articles' ? d.articlesCount : d.readingMinutes;
      const peakVal = readingChartMetric === 'articles' ? peak.articlesCount : peak.readingMinutes;
      if (currentVal > peakVal) {
        peak = d;
      }
    });
    return peak;
  }, [dailyReadingData, readingChartMetric]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 text-zinc-900 dark:text-zinc-100">
      {/* Library In-Page Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        {[
          { id: 'watch-later', label: 'Watch Later', icon: Clock, count: watchLaterVideos.length },
          { id: 'history', label: 'Watch History', icon: History, count: historyVideos.length },
          { id: 'liked-videos', label: 'Liked Videos', icon: ThumbsUp, count: likedVideos.length },
          { id: 'downloads', label: 'Downloads', icon: Download },
          { id: 'read-later', label: 'Read Later', icon: Bookmark, count: readLaterArticles.length },
          { id: 'read-history', label: 'Read History', icon: BookOpen, count: readArticles.length },
          { id: 'playlists', label: 'Playlists', icon: ListPlus, count: (playlists || []).length },
          { id: 'search-history', label: 'Search History', icon: Search, count: searchHistoryQueries.length },
          { id: 'news-archive', label: 'News Archive', icon: CalendarDays, count: allVideos.length },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const isActive = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate && onNavigate(tab.id as any)}
              id={`lib-nav-${tab.id}`}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-black ${
                  isActive ? 'bg-white/25 text-white' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl text-red-600 dark:text-red-500">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">{current.title}</h1>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              {section === 'watch-later'
                ? `Private playlist • ${current.count} items`
                : section === 'read-later'
                ? `Saved articles • ${readLaterArticles.length} stories`
                : section === 'read-history'
                ? `Viewed stories & articles • ${readArticles.length} items`
                : `${current.count} items`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {section === 'history' && historyVideos.length > 0 && (
            <button
              onClick={onClearHistory}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Watch History</span>
            </button>
          )}

          {section === 'gallery' && galleryVideos.length > 0 && (
            <button
              onClick={onClearGallery}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Gallery</span>
            </button>
          )}

          {section === 'watch-later' && watchLaterVideos.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  if (watchLaterVideos.length > 0) {
                    onSelectVideo(watchLaterVideos[0]);
                  }
                }}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-full transition-colors cursor-pointer shadow-sm active:scale-95"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play All</span>
              </button>
              <button
                onClick={() => {
                  const shuffled = [...watchLaterVideos].sort(() => Math.random() - 0.5);
                  if (shuffled.length > 0) {
                    onSelectVideo(shuffled[0]);
                  }
                }}
                className="flex items-center gap-2 px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-sm font-bold rounded-full transition-colors cursor-pointer shadow-2xs active:scale-95"
                title="Shuffle Watch Later list"
              >
                <Shuffle className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                <span>Shuffle</span>
              </button>
              {onClearWatchLater && (
                <button
                  onClick={onClearWatchLater}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear Watch Later</span>
                </button>
              )}
            </div>
          )}

          {section === 'read-later' && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Real-time Cloud Sync Status Badge & Manual Trigger */}
              <SyncStatusBadge variant="pill" showTimestamp={true} showManualTrigger={true} />

              {readLaterArticles.length > 0 ? (
                <>
                  <button
                    onClick={() => {
                      if (filteredAndSortedReadLaterArticles.length > 0) {
                        setSelectedArticleForReading(filteredAndSortedReadLaterArticles[0] as any);
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-full transition-colors cursor-pointer shadow-sm active:scale-95"
                    title="Start reading saved articles"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Start Reading</span>
                  </button>
                  <button
                    onClick={handleClearAllReadLater}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                    <span>Clear Read Later</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    const seeded = resetToSampleReadLaterArticles();
                    setReadLaterArticles(seeded);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-bold rounded-full transition-colors cursor-pointer text-zinc-700 dark:text-zinc-200"
                  title="Restore sample saved articles"
                >
                  <RotateCcw className="w-4 h-4 text-blue-500" />
                  <span>Restore Sample Articles</span>
                </button>
              )}
            </div>
          )}

          {(section === 'read-history' || (section === 'history' && historySubTab === 'read')) && (
            <div className="flex items-center gap-2 flex-wrap">
              {readArticles.length > 0 ? (
                <>
                  <button
                    onClick={() => {
                      const target = filteredAndSortedReadArticles[0] || readArticles[0];
                      if (target) handleOpenArticle(target);
                    }}
                    id="btn-jump-back-in-header"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-full transition-colors cursor-pointer shadow-xs active:scale-95"
                    title="Jump back into your most recent read story"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Jump Back In</span>
                  </button>
                  <button
                    onClick={handleExportReadHistoryCSV}
                    id="btn-export-read-history-csv"
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-sm font-bold rounded-full transition-colors cursor-pointer shadow-xs active:scale-95"
                    title="Export reading history as CSV file for personal records"
                  >
                    <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Export CSV</span>
                  </button>
                  <button
                    onClick={handleClearReadHistory}
                    id="btn-clear-read-history"
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 text-sm font-bold rounded-full transition-colors cursor-pointer shadow-xs"
                    title="Clear your entire reading history and privacy consumption footprint"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                    <span>Clear Read History</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    const seeded = resetToSampleReadHistory();
                    setReadArticles(seeded);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-sm font-bold rounded-full transition-colors cursor-pointer text-zinc-700 dark:text-zinc-200"
                  title="Restore sample read articles with read-time and views metadata"
                >
                  <RotateCcw className="w-4 h-4 text-blue-500" />
                  <span>Restore Sample Articles</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sub Tabs: Watch History vs Read History (shown when in 'history' section) */}
      {section === 'history' && (
        <div className="flex items-center gap-2 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-2xl w-fit mb-6 border border-zinc-200/80 dark:border-zinc-700/80">
          <button
            onClick={() => setHistorySubTab('watch')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              historySubTab === 'watch'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <History className="w-4 h-4 text-red-600" />
            <span>Watch History</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-zinc-200 dark:bg-zinc-700">
              {historyVideos.length}
            </span>
          </button>
          <button
            onClick={() => setHistorySubTab('read')}
            id="tab-read-history"
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              historySubTab === 'read'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Read History</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-zinc-200 dark:bg-zinc-700">
              {readArticles.length}
            </span>
          </button>
        </div>
      )}

      {/* Weekly Watch Activity Chart (Recharts) - only on Video Watch views */}
      {((section === 'history' && historySubTab === 'watch') || section === 'watch-later' || section === 'liked-videos' || section === 'your-videos' || section === 'offline') && (
        <div className="mb-8 p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 border border-red-200/80 dark:border-red-900/50">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>Weekly Watch Activity</span>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400">
                    Last 7 Days
                  </span>
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Number of videos watched per day in your library
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold flex-wrap">
              <div className="bg-zinc-50 dark:bg-zinc-800/60 px-3 py-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80">
                <span className="text-zinc-500 dark:text-zinc-400 mr-1.5">7-Day Total:</span>
                <strong className="text-zinc-900 dark:text-white font-mono text-sm">{totalWeeklyWatched} videos</strong>
              </div>
              <div className="bg-zinc-50 dark:bg-zinc-800/60 px-3 py-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80">
                <span className="text-zinc-500 dark:text-zinc-400 mr-1.5">Daily Avg:</span>
                <strong className="text-red-600 dark:text-red-400 font-mono text-sm">{avgDailyWatched} / day</strong>
              </div>
            </div>
          </div>

          <div className="h-48 sm:h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyWatchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#888' }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#888' }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="p-3 bg-zinc-900 text-white rounded-xl shadow-xl border border-zinc-800 text-xs space-y-1">
                          <p className="font-bold text-zinc-300">{data.day} • {data.fullDate}</p>
                          <p className="text-red-400 font-extrabold text-sm">
                            {data.count} {data.count === 1 ? 'video watched' : 'videos watched'}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {weeklyWatchData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.count > 0 ? (index === weeklyWatchData.length - 1 ? '#dc2626' : '#ef4444') : '#3f3f46'}
                      opacity={entry.count > 0 ? 0.9 : 0.25}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 1. READ LATER ARTICLES VIEW */}
      {section === 'read-later' ? (
        <div className="space-y-6 animate-in fade-in duration-300" id="read-later-section">
          {/* Real-time Background Cloud Sync Monitor Card */}
          <SyncStatusBadge variant="detailed" showTimestamp={true} showManualTrigger={true} />

          {/* Controls: Search, Category Filters, Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800">
            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {['All', 'Product Updates', 'Engineering', 'Creator Stories', 'Journalism & Tech', 'Fact Check', 'Civic'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setReadLaterCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    readLaterCategoryFilter === cat
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Search Read Later */}
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter saved articles..."
                  value={readLaterSearchQuery}
                  onChange={(e) => setReadLaterSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 shrink-0 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
                <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                <select
                  value={readLaterSortOrder}
                  onChange={(e: any) => setReadLaterSortOrder(e.target.value)}
                  className="bg-transparent text-zinc-700 dark:text-zinc-200 outline-none cursor-pointer text-xs"
                >
                  <option value="recent">Recently Saved</option>
                  <option value="read-time-asc">Quick Reads (&lt; 5 min)</option>
                  <option value="read-time-desc">Long Reads (&gt; 5 min)</option>
                  <option value="views-desc">Most Viewed</option>
                  <option value="title-asc">Title (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Save Video URL Banner / Form */}
          <div className="p-4 bg-gradient-to-r from-amber-500/10 via-amber-600/5 to-amber-500/10 border border-amber-500/30 rounded-2xl space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                <Film className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Save Video URL to Read Later</span>
              </div>
              <button
                type="button"
                id="btn-toggle-save-video-url-form"
                onClick={() => setShowSaveVideoUrlForm(!showSaveVideoUrlForm)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white transition-all cursor-pointer flex items-center gap-1 shadow-2xs active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showSaveVideoUrlForm ? 'Hide Form' : 'Paste & Save Video URL'}</span>
              </button>
            </div>

            {showSaveVideoUrlForm && (
              <form onSubmit={handleSaveCustomVideoUrl} className="pt-2 border-t border-amber-500/20 space-y-3 animate-in fade-in duration-200" id="form-save-video-url">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="url"
                    required
                    id="input-read-later-video-url"
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="Video URL (e.g. https://... or mp4 link)"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-amber-500/40 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <input
                    type="text"
                    id="input-read-later-video-title"
                    value={newVideoTitle}
                    onChange={(e) => setNewVideoTitle(e.target.value)}
                    placeholder="Video Title / Description (Optional)"
                    className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-amber-500/40 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewVideoUrl('');
                      setNewVideoTitle('');
                      setShowSaveVideoUrlForm(false);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="btn-submit-save-video-url"
                    className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-95"
                  >
                    <Bookmark className="w-3.5 h-3.5 fill-current" />
                    <span>Save Video URL</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Reading Consumption Footprint Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/40 rounded-2xl text-xs">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-semibold">
              <Bookmark className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 fill-current" />
              <span>Saved in Read Later: <strong>{filteredAndSortedReadLaterArticles.length} stories</strong></span>
              <span className="text-zinc-400 hidden sm:inline">•</span>
              <span className="text-zinc-600 dark:text-zinc-400 hidden sm:inline">~{totalReadLaterMinutes} mins total reading time</span>
            </div>
            <div className="text-zinc-500 dark:text-zinc-400 text-[11px] font-medium">
              Saved articles are stored locally for quick offline reference anytime.
            </div>
          </div>

          {/* Articles Grid or Empty State */}
          {filteredAndSortedReadLaterArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
              <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <Bookmark className="w-8 h-8 fill-current" />
              </div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">No articles saved in Read Later</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mb-5 leading-relaxed">
                {readLaterSearchQuery || readLaterCategoryFilter !== 'All'
                  ? 'No saved articles match your active filter. Try resetting search or category filter.'
                  : 'Bookmark news stories, field dispatches, and articles using the "Read Later" button on any article card to catch up here.'}
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    const seeded = resetToSampleReadLaterArticles();
                    setReadLaterArticles(seeded);
                    setReadLaterCategoryFilter('All');
                    setReadLaterSearchQuery('');
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Add Sample Articles</span>
                </button>
                {onNavigate && (
                  <button
                    onClick={() => onNavigate('Blog')}
                    className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Browse Articles
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedReadLaterArticles.map((article) => (
                <article
                  key={article.id}
                  onClick={() => handleOpenArticle(article as any)}
                  className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-500/50 transition-all duration-300 flex flex-col cursor-pointer"
                >
                  {/* Thumbnail with floating badge and Read Later toggle button */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                      src={article.image || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80'}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {article.category && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/75 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-wider rounded-lg shadow-sm border border-white/10">
                        {article.category}
                      </div>
                    )}
                    {(article.badge || article.videoUrl) && (
                      <div className="absolute top-3 right-14 px-2 py-0.5 bg-amber-600 text-white text-[10px] font-extrabold rounded-md shadow-sm flex items-center gap-1">
                        {article.videoUrl && <Play className="w-2.5 h-2.5 fill-current" />}
                        <span>{article.badge || 'Video URL'}</span>
                      </div>
                    )}

                    {/* Read Later Remove Button on thumbnail */}
                    <button
                      type="button"
                      onClick={(e) => handleRemoveFromReadLater(e, article.id)}
                      className="absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md bg-amber-600 text-white shadow-lg z-20 cursor-pointer hover:bg-red-600 transition-all ring-2 ring-white/30"
                      title="Remove from Read Later"
                      aria-label="Remove from Read Later"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>

                    {/* Consumed Progress Bar on Article Thumbnail */}
                    {(articleProgressMap[article.id] || 0) > 0 && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/75 z-20 overflow-hidden pointer-events-none">
                        <div 
                          className={`h-full transition-all duration-300 relative ${
                            articleProgressMap[article.id] >= 90 
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                              : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-amber-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]'
                          }`}
                          style={{ width: `${articleProgressMap[article.id]}%` }}
                        >
                          <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#fff]" />
                        </div>
                      </div>
                    )}

                    {/* Read-Time or Video Badge in thumbnail corner */}
                    <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/80 backdrop-blur-md text-amber-300 text-xs font-mono font-black rounded-md flex items-center gap-1 border border-white/10 shadow-xs">
                      {article.videoUrl ? <Film className="w-3 h-3 text-amber-400" /> : <Clock className="w-3 h-3 text-amber-400" />}
                      <span>{article.videoUrl ? 'Video Link' : (article.readTime || '4 min read')}</span>
                    </div>
                  </div>

                  {/* Card Content & Metadata */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                      {article.videoUrl && (
                        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] font-mono font-bold text-amber-800 dark:text-amber-300 truncate">
                          🔗 {article.videoUrl}
                        </div>
                      )}
                    </div>

                    {/* METADATA ROW WITH ACTIONS */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Video Play / Read Badge */}
                        <div 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 shadow-2xs"
                        >
                          {article.videoUrl ? <Film className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" /> : <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />}
                          <span>{article.videoUrl ? 'Saved Stream' : (article.readTime || '4 min read')}</span>
                        </div>

                        {/* Views Count */}
                        <div 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-bold">{article.views || '18K views'}</span>
                        </div>
                      </div>

                      {/* Action Row */}
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-[11px] text-zinc-400 font-medium">
                          Saved {article.savedAt ? new Date(article.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recently'}
                        </span>
                        <div className="flex items-center gap-2">
                          {article.videoUrl && (
                            <button
                              type="button"
                              onClick={(e) => handleCopyVideoUrl(e, article.id, article.videoUrl!)}
                              className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1"
                              title="Copy video link"
                            >
                              {copiedVideoUrlId === article.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Share2 className="w-3 h-3" />}
                              <span>{copiedVideoUrlId === article.id ? 'Copied' : 'Copy'}</span>
                            </button>
                          )}
                          {article.videoUrl && (
                            <a
                              href={article.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="px-2 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                              title="Open video link"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={(e) => handleRemoveFromReadLater(e, article.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            title="Remove from Read Later"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (section === 'read-history' || (section === 'history' && historySubTab === 'read')) ? (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Daily Reading Activity Data Visualization (Recharts Area Chart with 7-Day Frequency) */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs space-y-4 animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/50">
                  {readingChartStyle === 'area' ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <BarChart2 className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>Daily Reading Activity</span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                      Last 7 Days
                    </span>
                    <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                      <Activity className="w-3 h-3" /> Frequency Trend
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Stories and reading frequency logged across your device
                  </p>
                </div>
              </div>

              {/* Controls: Chart Style, Metric selector & summary stats */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Visual Style Toggle: Area vs Bar */}
                <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReadingChartStyle('area')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      readingChartStyle === 'area'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs font-bold'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                    title="Visualize reading activity frequency as an area trend curve"
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Area Curve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingChartStyle('bar')}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      readingChartStyle === 'bar'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs font-bold'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                    title="Visualize daily reading volume as discrete bars"
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                    <span>Bar Breakdown</span>
                  </button>
                </div>

                {/* Metric selector */}
                <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReadingChartMetric('articles')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      readingChartMetric === 'articles'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs font-bold'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Articles ({totalWeeklyArticlesRead})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReadingChartMetric('minutes')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      readingChartMetric === 'minutes'
                        ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-2xs font-bold'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Minutes (~{totalWeeklyMinutesRead}m)
                  </button>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-xs font-semibold">
                  <div className="bg-zinc-50 dark:bg-zinc-800/60 px-3 py-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80">
                    <span className="text-zinc-500 dark:text-zinc-400 mr-1.5">Daily Avg:</span>
                    <strong className="text-blue-600 dark:text-blue-400 font-mono text-sm">
                      {readingChartMetric === 'articles' ? `${avgDailyArticlesRead} / day` : `${Math.round(totalWeeklyMinutesRead / 7)} mins/day`}
                    </strong>
                  </div>
                  {peakReadingDay && (peakReadingDay.articlesCount > 0 || peakReadingDay.readingMinutes > 0) && (
                    <div className="hidden lg:flex items-center gap-1.5 bg-blue-50/70 dark:bg-blue-950/40 px-3 py-1.5 rounded-xl border border-blue-200/60 dark:border-blue-800/50 text-blue-700 dark:text-blue-300">
                      <span className="text-zinc-500 dark:text-zinc-400">Peak:</span>
                      <strong className="font-semibold text-blue-600 dark:text-blue-400">
                        {peakReadingDay.day} ({readingChartMetric === 'articles' ? `${peakReadingDay.articlesCount} reads` : `${peakReadingDay.readingMinutes}m`})
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recharts Area Chart Visualization */}
            <div className="h-52 sm:h-60 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {readingChartStyle === 'area' ? (
                  <AreaChart data={dailyReadingData} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="readingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={readingChartMetric === 'articles' ? '#2563eb' : '#7c3aed'}
                          stopOpacity={0.4}
                        />
                        <stop
                          offset="95%"
                          stopColor={readingChartMetric === 'articles' ? '#2563eb' : '#7c3aed'}
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.18} />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#888' }}
                      dy={4}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#888' }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-3 bg-zinc-900 text-white rounded-xl shadow-xl border border-zinc-800 text-xs space-y-1.5 max-w-xs animate-in fade-in duration-150">
                              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-1">
                                <p className="font-bold text-zinc-300">{data.day} • {data.fullDate}</p>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400">
                                  7-Day Curve
                                </span>
                              </div>
                              <div className="flex items-baseline gap-2 pt-0.5">
                                <span className="text-blue-400 font-extrabold text-sm">
                                  {data.articlesCount} {data.articlesCount === 1 ? 'article read' : 'articles read'}
                                </span>
                                <span className="text-zinc-400 font-medium text-[11px]">
                                  (~{data.readingMinutes} mins)
                                </span>
                              </div>
                              {data.topCategory && (
                                <p className="text-[11px] text-zinc-400">
                                  Top Category: <span className="text-zinc-200 font-semibold">{data.topCategory}</span>
                                </p>
                              )}
                              {data.sampleTitle && (
                                <p className="text-[11px] text-zinc-400 truncate italic">
                                  "{data.sampleTitle}"
                                </p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={readingChartMetric === 'articles' ? 'articlesCount' : 'readingMinutes'}
                      stroke={readingChartMetric === 'articles' ? '#2563eb' : '#7c3aed'}
                      strokeWidth={3}
                      fill="url(#readingAreaGrad)"
                      dot={{
                        r: 4,
                        fill: readingChartMetric === 'articles' ? '#2563eb' : '#7c3aed',
                        strokeWidth: 2,
                        stroke: '#ffffff'
                      }}
                      activeDot={{
                        r: 6,
                        fill: readingChartMetric === 'articles' ? '#3b82f6' : '#8b5cf6',
                        stroke: '#ffffff',
                        strokeWidth: 2
                      }}
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={dailyReadingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fontWeight: 700, fill: '#888' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#888' }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-3 bg-zinc-900 text-white rounded-xl shadow-xl border border-zinc-800 text-xs space-y-1.5 max-w-xs">
                              <p className="font-bold text-zinc-300">{data.day} • {data.fullDate}</p>
                              <div className="flex items-baseline gap-2">
                                <span className="text-blue-400 font-extrabold text-sm">
                                  {data.articlesCount} {data.articlesCount === 1 ? 'article read' : 'articles read'}
                                </span>
                                <span className="text-zinc-400 font-medium text-[11px]">
                                  (~{data.readingMinutes} mins)
                                </span>
                              </div>
                              {data.topCategory && (
                                <p className="text-[11px] text-zinc-400">
                                  Top Category: <span className="text-zinc-200 font-semibold">{data.topCategory}</span>
                                </p>
                              )}
                              {data.sampleTitle && (
                                <p className="text-[11px] text-zinc-400 truncate italic">
                                  "{data.sampleTitle}"
                                </p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey={readingChartMetric === 'articles' ? 'articlesCount' : 'readingMinutes'}
                      radius={[8, 8, 0, 0]}
                    >
                      {dailyReadingData.map((entry, index) => {
                        const val = readingChartMetric === 'articles' ? entry.articlesCount : entry.readingMinutes;
                        const isToday = index === dailyReadingData.length - 1;
                        return (
                          <Cell
                            key={`cell-reading-${index}`}
                            fill={
                              val > 0
                                ? isToday
                                  ? '#2563eb'
                                  : '#3b82f6'
                                : '#3f3f46'
                            }
                            opacity={val > 0 ? 0.95 : 0.25}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Controls: Search, Category Filters, Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800">
            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {['All', 'Product Updates', 'Engineering', 'Creator Stories', 'Journalism & Tech'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setArticleCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    articleCategoryFilter === cat
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-xs'
                      : 'bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {/* Search Articles */}
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter articles..."
                  value={articleSearchQuery}
                  onChange={(e) => setArticleSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 shrink-0 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs font-semibold">
                <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                <select
                  id="select-read-history-sort"
                  aria-label="Sort read history"
                  value={articleSortOrder}
                  onChange={(e) => setArticleSortOrder(e.target.value as 'newest' | 'oldest' | 'views-desc')}
                  className="bg-transparent text-zinc-700 dark:text-zinc-200 outline-none cursor-pointer text-xs"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="views-desc">Most Viewed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Reading Consumption Footprint Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 rounded-2xl text-xs">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-semibold">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Personal Reading Footprint: <strong>{readArticles.length} articles logged</strong></span>
              <span className="text-zinc-400 hidden sm:inline">•</span>
              <span className="text-zinc-600 dark:text-zinc-400 hidden sm:inline">~{totalReadingMinutes} mins total reading time</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-zinc-500 dark:text-zinc-400 text-[11px] font-medium hidden md:inline">
                Read-time and view counts help you prioritize what to re-read or review.
              </span>
              {readArticles.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportReadHistoryCSV}
                  className="flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                  title="Export reading history records as CSV"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {/* Spotlight: Jump Back Into Recent Story */}
          {filteredAndSortedReadArticles.length > 0 && (
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900/20 via-zinc-900/50 to-indigo-950/30 border border-blue-500/30 p-5 sm:p-6 shadow-md">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div 
                  onClick={() => handleOpenArticle(filteredAndSortedReadArticles[0])}
                  className="relative w-full md:w-72 aspect-[16/10] shrink-0 rounded-2xl overflow-hidden bg-zinc-800 cursor-pointer group shadow-sm"
                >
                  <img
                    src={filteredAndSortedReadArticles[0].image || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80'}
                    alt={filteredAndSortedReadArticles[0].title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 px-2.5 py-1 bg-blue-600/90 text-white text-[10px] font-black uppercase tracking-wider rounded-lg shadow-xs">
                    {filteredAndSortedReadArticles[0].category || 'Recent Story'}
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/80 backdrop-blur-md text-amber-300 text-xs font-mono font-bold rounded-md flex items-center gap-1 border border-white/10">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>{getArticleReadingTime(filteredAndSortedReadArticles[0])}</span>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[11px] font-bold border border-blue-500/30">
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                      Jump Back In
                    </span>
                    <span className="text-xs text-zinc-400">
                      Last read {new Date(filteredAndSortedReadArticles[0].readAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <h3 
                    onClick={() => handleOpenArticle(filteredAndSortedReadArticles[0])}
                    className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer line-clamp-2 leading-snug"
                  >
                    {filteredAndSortedReadArticles[0].title}
                  </h3>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                    {filteredAndSortedReadArticles[0].summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenArticle(filteredAndSortedReadArticles[0])}
                      className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-sm font-bold transition-all shadow-md cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>
                        {(articleProgressMap[filteredAndSortedReadArticles[0].id] || 0) > 0 && (articleProgressMap[filteredAndSortedReadArticles[0].id] || 0) < 90
                          ? `Resume Story (${articleProgressMap[filteredAndSortedReadArticles[0].id]}% read)`
                          : 'Jump Back In'}
                      </span>
                    </button>

                    <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                      <Eye className="w-3.5 h-3.5 text-blue-400" />
                      <span>{filteredAndSortedReadArticles[0].views || '18.4K views'}</span>
                    </div>

                    {filteredAndSortedReadArticles[0].author && (
                      <div className="inline-flex items-center gap-1 text-xs text-zinc-400 font-medium">
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{filteredAndSortedReadArticles[0].author}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Articles Grid or Empty State */}
          {filteredAndSortedReadArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700">
              <BookOpen className="w-16 h-16 text-zinc-300 dark:text-zinc-600 mb-4" />
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">No read history articles found</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mb-5">
                {articleSearchQuery || articleCategoryFilter !== 'All'
                  ? 'No articles match your active filter. Try resetting search or category.'
                  : 'Articles you read across Videx will appear here with read-time and views indicators.'}
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    const seeded = resetToSampleReadHistory();
                    setReadArticles(seeded);
                    setArticleCategoryFilter('All');
                    setArticleSearchQuery('');
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Sample Articles</span>
                </button>
                {onNavigate && (
                  <button
                    onClick={() => onNavigate('Blog')}
                    className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Browse Articles
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedReadArticles.map((article) => (
                <article
                  key={article.id}
                  onClick={() => handleOpenArticle(article)}
                  className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-red-500/40 transition-all duration-300 flex flex-col cursor-pointer"
                >
                  {/* Thumbnail with floating badge and read-time overlay */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                      src={article.image || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80'}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {article.category && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-black/75 backdrop-blur-md text-white text-[11px] font-black uppercase tracking-wider rounded-lg shadow-sm border border-white/10">
                        {article.category}
                      </div>
                    )}
                    {article.badge && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold rounded-md shadow-sm">
                        {article.badge}
                      </div>
                    )}

                    {/* Consumed Progress Bar on Article Thumbnail */}
                    {(articleProgressMap[article.id] || 0) > 0 && (
                      <>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/75 z-20 overflow-hidden pointer-events-none">
                          <div 
                            className={`h-full transition-all duration-300 relative ${
                              articleProgressMap[article.id] >= 90 
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                                : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-amber-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]'
                            }`}
                            style={{ width: `${articleProgressMap[article.id]}%` }}
                          >
                            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#fff]" />
                          </div>
                        </div>

                        <div 
                          className={`absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md shadow-sm border ${
                            articleProgressMap[article.id] >= 90
                              ? 'bg-emerald-950/85 text-emerald-300 border-emerald-500/40'
                              : 'bg-black/85 text-white border-white/15'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${articleProgressMap[article.id] >= 90 ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                          <span>{articleProgressMap[article.id] >= 90 ? '✓ Read' : `${articleProgressMap[article.id]}% read`}</span>
                        </div>
                      </>
                    )}

                    {/* Read-Time Badge in thumbnail corner */}
                    <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 bg-black/80 backdrop-blur-md text-amber-300 text-xs font-mono font-black rounded-md flex items-center gap-1 border border-white/10 shadow-xs">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{getArticleReadingTime(article)}</span>
                    </div>
                  </div>

                  {/* Card Content & Metadata */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>
                    </div>

                    {/* METADATA ROW WITH READ-TIME INDICATOR AND VIEWS COUNT */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Read-Time Indicator */}
                        <div 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 shadow-2xs"
                          title="Estimated reading duration derived from word count"
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span>{getArticleReadingTime(article)}</span>
                        </div>

                        {/* Views Count */}
                        <div 
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 shadow-2xs"
                          title="Total article viewership"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-bold">{article.views || '18.4K views'}</span>
                        </div>

                        {/* Author */}
                        {article.author && (
                          <div className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-medium ml-auto truncate max-w-[130px]">
                            <User className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span className="truncate">{article.author}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Row */}
                      <div className="flex items-center justify-between text-xs pt-2.5 border-t border-zinc-100 dark:border-zinc-800">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenArticle(article);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                          title="Jump back into this story"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{(articleProgressMap[article.id] || 0) > 0 && (articleProgressMap[article.id] || 0) < 90 ? 'Resume Story' : 'Jump Back In'}</span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleShareArticle(e, article)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            title="Share article link"
                          >
                            {copiedArticleId === article.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveArticle(e, article.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            title="Remove from Read History"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-[10.5px] text-zinc-400 font-medium">
                        Read on {new Date(article.readAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : current.videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-zinc-500">
          <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mb-3">
            <Icon className="w-8 h-8 text-zinc-400" />
          </div>
          <p className="font-bold text-sm">
            {section === 'watch-later'
              ? 'Your Watch Later list is empty'
              : `No videos in ${current.title}`}
          </p>
          <p className="text-xs mt-1 max-w-sm">
            {section === 'watch-later'
              ? 'Save videos to watch anytime by clicking the Clock icon on any video thumbnail or the "Watch Later" button while watching.'
              : 'Explore and save videos to see them listed here.'}
          </p>
          {section === 'watch-later' && (
            <button
              onClick={() => onNavigate && onNavigate('home')}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs active:scale-95"
            >
              Explore Videos
            </button>
          )}
        </div>
      ) : (section as string) === 'history' ? (
        <div className="space-y-10">
          {historyGroups.map((group) => (
            <div key={group.dateKey} className="space-y-4">
              <div className="sticky top-16 z-10 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs py-2 px-3 rounded-xl flex items-center gap-2 border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
                <Calendar className="w-4 h-4 text-red-600 dark:text-red-500" />
                <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  {group.dateKey}
                </h2>
                <span className="text-xs text-zinc-400 font-medium ml-1">
                  ({group.videos.length} videos)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
                {group.videos.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v}
                    showProgress={true}
                    onSelectVideo={(video) => onSelectVideo(video)}
                    onSelectChannel={onSelectChannel}
                    onToggleWatchLater={onToggleWatchLater}
                    onToggleReadLater={onToggleReadLater}
                    onEditVideo={onEditVideo}
                    isInWatchLater={watchLaterVideos.some((item) => item.id === v.id)}
                    isInReadLater={readLaterVideos.some((item) => item.id === v.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8">
          {current.videos.map((v) => (
            <div key={v.id} className="relative group/wlater">
              <VideoCard
                video={v}
                size={section === 'offline' ? offlineVideos.find(ov => ov.video.id === v.id)?.size : undefined}
                showProgress={section === 'history' || section === 'gallery'}
                onSelectVideo={(video) => onSelectVideo(video)}
                onSelectChannel={onSelectChannel}
                onToggleWatchLater={onToggleWatchLater}
                onToggleReadLater={onToggleReadLater}
                onEditVideo={onEditVideo}
                isInWatchLater={watchLaterVideos.some((item) => item.id === v.id)}
                isInReadLater={readLaterVideos.some((item) => item.id === v.id)}
              />
              {section === 'watch-later' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchLater(v);
                  }}
                  className="absolute top-2 left-2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/80 hover:bg-red-600 text-white text-[11px] font-bold backdrop-blur-md opacity-0 group-hover/wlater:opacity-100 transition-all shadow-md cursor-pointer"
                  title="Remove from Watch Later"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-300 group-hover/wlater:text-white" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ARTICLE READER MODAL */}
      {selectedArticleForReading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
          onClick={() => setSelectedArticleForReading(null)}
        >
          <div
            onScroll={(e) => {
              const target = e.currentTarget;
              const totalHeight = target.scrollHeight - target.clientHeight;
              if (totalHeight > 0) {
                const prog = Math.min(100, Math.max(0, (target.scrollTop / totalHeight) * 100));
                const rounded = Math.round(prog);
                setReadingProgress(rounded);
                try {
                  localStorage.setItem(`videx_article_progress_${selectedArticleForReading.id}`, String(rounded));
                  window.dispatchEvent(new CustomEvent('videx_article_progress_updated', {
                    detail: { id: selectedArticleForReading.id, progress: rounded }
                  }));
                } catch {}
              }
            }}
            className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-6 sm:p-8 text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Reading Progress Indicator Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-zinc-200 dark:bg-zinc-800 overflow-hidden rounded-t-3xl z-20">
              <div 
                className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-red-600 transition-all duration-100"
                style={{ width: `${readingProgress}%` }}
              />
            </div>
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
                  {selectedArticleForReading.category || 'News Story'}
                </span>
                {selectedArticleForReading.badge && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold">
                    {selectedArticleForReading.badge}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticleForReading(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Title & Metadata */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                {selectedArticleForReading.title}
              </h2>

              {/* READ-TIME & VIEWS COUNT PILLS */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                  <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{getArticleReadingTime(selectedArticleForReading)}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                  <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="font-bold">{selectedArticleForReading.views || '18.4K views'}</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                  <span className="font-mono">{readingProgress}% read</span>
                </div>

                {selectedArticleForReading.author && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                    <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>{selectedArticleForReading.author}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Image */}
            {selectedArticleForReading.image && (
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shadow-sm">
                <img
                  src={selectedArticleForReading.image}
                  alt={selectedArticleForReading.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Content Body */}
            <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                {selectedArticleForReading.summary}
              </p>
              <p>
                {selectedArticleForReading.content || 
                  'Videx delivers breaking news analysis, live broadcast telecasts, and investigative stories directly to readers worldwide. This dispatch was reviewed and fact-checked through our cryptographic verification protocol to ensure editorial authenticity and accurate regional context.'}
              </p>
              <p className="text-xs text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                Logged in your Videx Read History on {new Date(selectedArticleForReading.readAt).toLocaleString()}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">


                <button
                  type="button"
                  onClick={(e) => handleShareArticle(e, selectedArticleForReading)}
                  className="flex items-center gap-2 px-3.5 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold rounded-xl transition-colors cursor-pointer text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700"
                >
                  {copiedArticleId === selectedArticleForReading.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>Copied Link</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedArticleForReading(null)}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
              >
                Close Reader
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
