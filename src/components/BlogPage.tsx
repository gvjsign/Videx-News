import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, Clock, ArrowRight, BookOpen, Tag, Newspaper, Bell, Search, Bookmark, Check, X, Share2, Activity, Eye, User } from 'lucide-react';
import { BackButton } from './BackButton';
import { addToReadHistory } from '../utils/readHistoryUtils';
import { getStoredReadLaterArticles, toggleReadLaterArticle, isArticleInReadLater } from '../utils/readLaterUtils';
import { shareNewsStory } from '../utils/shareUtils';

export const BlogPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() =>
    getStoredReadLaterArticles().map((a) => a.id)
  );

  // Article reading progress state
  const [selectedArticleForReading, setSelectedArticleForReading] = useState<any | null>(null);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [copiedArticleId, setCopiedArticleId] = useState<string | null>(null);
  const [articleProgressMap, setArticleProgressMap] = useState<Record<string, number>>(() => {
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

  useEffect(() => {
    const handleReadLaterUpdate = () => {
      setReadLaterIds(getStoredReadLaterArticles().map((a) => a.id));
    };
    const handleArticleProgressUpdate = (e: any) => {
      if (e?.detail?.id && e.detail.progress !== undefined) {
        setArticleProgressMap((prev) => ({
          ...prev,
          [e.detail.id]: Number(e.detail.progress) || 0,
        }));
      }
    };
    const handleStorageUpdate = () => {
      try {
        const map: Record<string, number> = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('videx_article_progress_')) {
            const id = key.replace('videx_article_progress_', '');
            const val = localStorage.getItem(key);
            if (val) map[id] = Number(val) || 0;
          }
        }
        setArticleProgressMap(map);
      } catch {}
    };

    window.addEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
    window.addEventListener('videx_article_progress_updated', handleArticleProgressUpdate);
    window.addEventListener('storage', handleStorageUpdate);
    return () => {
      window.removeEventListener('videx_read_later_articles_updated', handleReadLaterUpdate);
      window.removeEventListener('videx_article_progress_updated', handleArticleProgressUpdate);
      window.removeEventListener('storage', handleStorageUpdate);
    };
  }, []);

  const categories = ['All', 'Product Updates', 'Journalism & Tech', 'Creator Stories', 'Engineering'];

  const articles = [
    {
      id: 'b1',
      title: 'Announcing Videx AI: Real-Time Multilingual Translations & Closed Captions',
      summary: 'Delivering instant video speech translations across 40+ languages with sub-second latency for global breaking news.',
      category: 'Product Updates',
      author: 'Videx Product Team',
      date: 'Aug 24, 2026',
      readTime: '4 min read',
      views: '24.5K views',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80',
      badge: 'Featured',
      content: `Videx News is proud to roll out our cutting-edge AI-assisted live captioning and automated speech translation system. Built for global journalism, the new feature delivers instant translations across more than 40 languages with latency below 800 milliseconds.\n\nFrom international climate conferences to local municipality councils, field journalists can now broadcast without language barriers. Viewers can select their preferred audio tracks or toggle subtitles dynamically with high fidelity punctuation and tone fidelity.\n\nIn addition, our semantic contextual engine minimizes hallucinations by cross-referencing live broadcast transcripts against verified wire services and fact-checked news databases in real time.`
    },
    {
      id: 'b2',
      title: 'How Independent Journalists Are Scaling Their Audiences on Videx News',
      summary: 'Interviews with award-winning correspondents on how short-form video dispatch and live feeds are reshaping journalism.',
      category: 'Creator Stories',
      author: 'Elena Vance',
      date: 'Aug 21, 2026',
      readTime: '6 min read',
      views: '18.2K views',
      image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
      badge: 'Spotlight',
      content: `In an era where legacy newsrooms face tightening distribution bottlenecks, independent investigative journalists are discovering newfound autonomy on Videx News.\n\nThrough features like instant mobile dispatch, multi-source stream aggregation, and reader-supported tips, creators are building direct, sustained relationships with their viewers. We sat down with three regional reporters from Andhra Pradesh and across South Asia to explore how decentralized reporting enables deeper coverage of grassroots civic stories.\n\n"When disaster strikes, having the ability to publish directly from the field with guaranteed cryptographic verification gives citizens verified answers before unvetted rumors can spread," notes freelance journalist Elena Vance.`
    },
    {
      id: 'b3',
      title: 'Engineering 4K Ultra-Low Latency Live News Broadcasts',
      summary: 'A deep dive into our distributed edge CDN architecture, WebRTC video streaming pipelines, and dynamic bitrate adaptation.',
      category: 'Engineering',
      author: 'Marcus Chen, Principal Engineer',
      date: 'Aug 18, 2026',
      readTime: '8 min read',
      views: '31.0K views',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
      badge: 'Deep Dive',
      content: `Delivering 4K broadcast-quality video to hundreds of thousands of concurrent viewers during live emergency situations requires fundamental reconsiderations of media pipelines.\n\nIn this technical deep dive, we detail how Videx News implements a hybrid peer-assisted edge CDN combined with WebRTC ingest nodes. By orchestrating WebAssembly-based client-side decoding with intelligent frame dropping, our web player sustains smooth 60fps rendering even over congested cellular networks.\n\nWe also share key benchmarks comparing AV1, HEVC, and VP9 encoding efficiencies across diverse mobile silicon architectures.`
    },
    {
      id: 'b4',
      title: 'The Ethics of Fact-Checking in the Generative AI Era',
      summary: 'Our framework for automated provenance watermarking, synthetic media labeling, and source integrity verification.',
      category: 'Journalism & Tech',
      author: 'Dr. Sarah Jenkins',
      date: 'Aug 12, 2026',
      readTime: '5 min read',
      views: '12.4K views',
      image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
      content: `The rise of generative synthetic video and voice cloning presents acute challenges to public trust. At Videx News, we have deployed an open verification protocol that embeds tamper-evident C2PA cryptographic provenance manifests into all published footage.\n\nThis article outlines our strict three-tier fact-checking hierarchy: automated synthetic media detection, corroboration across independent wire feeds, and secondary editorial review by seasoned investigative journalists.\n\nTransparency remains our paramount priority: every news piece contains an inspection card detailing recording timestamps, camera hardware metadata, and verification signatures.`
    },
    {
      id: 'b5',
      title: 'Introducing Studio Creator Analytics 2.0: Real-Time Viewer Retention Heatmaps',
      summary: 'Understand drop-off points, peak engagement spikes, and monetization metrics in second-by-second granularity.',
      category: 'Product Updates',
      author: 'Videx Studio Team',
      date: 'Aug 08, 2026',
      readTime: '3 min read',
      views: '9.8K views',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80',
      content: `Content creators need granular insights to optimize their news reporting. With Studio Analytics 2.0, creators gain real-time access to interactive viewer retention graphs, second-by-second audio engagement curves, and geographic viewership clusters.\n\nDiscover precisely when viewers rewind to re-watch key moments, which headlines generate the highest click-through rates, and how audience retention correlates with article read completion rates.\n\nAll analytics are accessible from the Videx Studio dashboard with exportable CSV and PDF performance reports.`
    },
    {
      id: 'b6',
      title: 'Building Ambient Audio Normalization for High-Dynamic Range Broadcasts',
      summary: 'How our client-side WebAudio audio leveler prevents jarring sound jumps during emergency breaking news reports.',
      category: 'Engineering',
      author: 'Audio Systems Group',
      date: 'Jul 29, 2026',
      readTime: '7 min read',
      views: '16.7K views',
      image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80',
      content: `Field broadcasts frequently suffer from unpredictable acoustic dynamics—from quiet whispering during press conferences to deafening sirens or crowd commotion seconds later.\n\nTo solve this without muddying natural sonic clarity, we built a real-time multiband dynamic range compressor using the browser Web Audio API.\n\nIn this article, we explain the mathematics behind our fast-attack, dual-decay envelope follower and how it operates within strict CPU performance budgets across low-end mobile devices.`
    },
  ];

  const filteredArticles = articles.filter(art => {
    const matchesCat = activeCategory === 'All' || art.category === activeCategory;
    const matchesSearch = !searchQuery.trim() || 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      art.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenArticle = (article: any) => {
    setSelectedArticleForReading(article);
    addToReadHistory({
      id: article.id,
      title: article.title,
      summary: article.summary,
      category: article.category,
      author: article.author,
      image: article.image,
      readTime: article.readTime,
      views: article.views,
    });
    try {
      const saved = localStorage.getItem(`videx_article_progress_${article.id}`);
      setReadingProgress(saved ? Number(saved) || 0 : 0);
    } catch {
      setReadingProgress(0);
    }
  };

  const handleToggleReadLater = (e: React.MouseEvent, article: any) => {
    e.stopPropagation();
    const result = toggleReadLaterArticle({
      id: article.id,
      title: article.title,
      summary: article.summary,
      category: article.category,
      author: article.author,
      image: article.image,
      readTime: article.readTime,
      views: article.views,
    });
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: result.isAdded ? '📑 Added to Read Later' : 'Removed from Read Later',
      })
    );
  };

  const handleShareArticle = async (e: React.MouseEvent, article: any) => {
    e.stopPropagation();
    const success = await shareNewsStory({
      id: article.id,
      title: article.title,
      text: `${article.title} - ${article.category} | Videx Newsroom`,
      category: article.category,
    });
    if (success) {
      setCopiedArticleId(article.id);
      setTimeout(() => setCopiedArticleId(null), 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-in fade-in duration-300 w-full space-y-12">
      <BackButton onClick={onBack} />
      
      {/* Blog Header & Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Videx Newsroom & Tech Blog</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight">
          Stories, Updates & Engineering Insights
        </h1>
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Stay on the cutting edge of streaming media, broadcast technology, independent journalism, and product release notes.
        </p>
      </div>

      {/* Category Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-sm'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-medium text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredArticles.map((article) => {
          const progress = articleProgressMap[article.id] || 0;
          const isCompleted = progress >= 90;
          const inReadLater = readLaterIds.includes(article.id);

          return (
            <article
              key={article.id}
              onClick={() => handleOpenArticle(article)}
              className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1 cursor-pointer"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                
                {/* Top Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
                  {article.badge && (
                    <div className="px-2.5 py-1 bg-red-600/95 backdrop-blur-md text-white text-xs font-bold rounded-lg shadow-sm">
                      {article.badge}
                    </div>
                  )}
                </div>

                {/* Read Later Bookmark Button */}
                <button
                  type="button"
                  onClick={(e) => handleToggleReadLater(e, article)}
                  className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all shadow-md z-10 cursor-pointer ${
                    inReadLater
                      ? 'bg-red-600 text-white'
                      : 'bg-black/60 text-white hover:bg-black/80'
                  }`}
                  title={inReadLater ? 'Saved in Read Later' : 'Save to Read Later'}
                >
                  <Bookmark className={`w-4 h-4 ${inReadLater ? 'fill-current' : ''}`} />
                </button>

                {/* Consumed Visual Progress Bar on Article Thumbnail */}
                {progress > 0 && (
                  <>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/75 z-20 overflow-hidden pointer-events-none">
                      <div 
                        className={`h-full transition-all duration-300 relative ${
                          isCompleted 
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                            : 'bg-gradient-to-r from-indigo-500 via-blue-500 to-amber-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]'
                        }`}
                        style={{ width: `${progress}%` }}
                      >
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#fff]" />
                      </div>
                    </div>

                    <div 
                      className={`absolute bottom-3 left-3 px-2 py-0.5 rounded-md text-[10.5px] font-mono font-bold flex items-center gap-1.5 backdrop-blur-md shadow-sm border ${
                        isCompleted
                          ? 'bg-emerald-950/85 text-emerald-300 border-emerald-500/40'
                          : 'bg-black/85 text-white border-white/15'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                      <span>{isCompleted ? '✓ Read' : `${progress}% read`}</span>
                    </div>
                  </>
                )}

                {/* Read Time Badge */}
                <div className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/75 backdrop-blur-md text-zinc-200 text-xs font-mono font-medium rounded flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>{article.readTime}</span>
                </div>
              </div>

              {/* Article Info */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
                    <div className="flex items-center gap-1.5">
                      <Tag className="w-3 h-3" />
                      <span>{article.category}</span>
                    </div>
                    {progress > 0 && (
                      <span className={`text-[11px] font-semibold flex items-center gap-1 ${
                        isCompleted ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}>
                        <Activity className="w-3 h-3" />
                        {isCompleted ? 'Finished' : `${progress}% consumed`}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 flex-wrap gap-2">
                  <div>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 block text-xs">{article.author}</span>
                    <span className="text-xs text-zinc-400">{article.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-red-600 dark:text-red-400 font-bold text-xs flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Read <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Newsletter Digest Box */}
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-3xl p-8 sm:p-12 border border-zinc-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-wider">
            <Bell className="w-4 h-4" />
            <span>Weekly Creator & Engineering Dispatch</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Get the latest updates delivered directly to your inbox
          </h2>
          <p className="text-sm text-zinc-400">
            No spam, ever. Unsubscribe at any time with one click.
          </p>
        </div>

        <div className="w-full md:w-auto z-10">
          {emailSubscribed ? (
            <div className="p-4 bg-green-900/40 border border-green-500/50 rounded-2xl text-green-300 font-bold text-sm text-center">
              ✓ Subscribed! You will receive the next edition.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEmailSubscribed(true);
              }}
              className="flex flex-col sm:flex-row gap-2.5 w-full md:w-96"
            >
              <input
                type="email"
                required
                placeholder="Enter your work email"
                className="px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-400 outline-none focus:ring-2 focus:ring-red-500 flex-1"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-all shadow-md active:scale-95 whitespace-nowrap cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ARTICLE READER MODAL WITH LIVE SCROLL PROGRESS TRACKING */}
      {selectedArticleForReading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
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
                <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-mono font-bold">
                  {readingProgress >= 90 ? '✓ Read' : `${readingProgress}% consumed`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticleForReading(null)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Title & Metadata */}
            <div className="space-y-3">
              <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white leading-tight">
                {selectedArticleForReading.title}
              </h2>
              <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 flex-wrap">
                <span className="flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{selectedArticleForReading.readTime}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-blue-500" />
                  <span className="font-bold">{selectedArticleForReading.views || '18.4K views'}</span>
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{selectedArticleForReading.date || 'Recently Updated'}</span>
                </span>
                {selectedArticleForReading.author && (
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{selectedArticleForReading.author}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Featured Image */}
            {selectedArticleForReading.image && (
              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shadow-md">
                <img
                  src={selectedArticleForReading.image}
                  alt={selectedArticleForReading.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Article Content */}
            <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans whitespace-pre-line">
              <p className="font-semibold text-zinc-900 dark:text-white text-base sm:text-lg border-l-4 border-red-600 pl-3">
                {selectedArticleForReading.summary}
              </p>
              <div>
                {selectedArticleForReading.content || 
                  'The full journalistic dispatch has been verified by the Videx editorial desk. All live updates and developments regarding this story will automatically refresh in this reader.'}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => handleToggleReadLater(e, selectedArticleForReading)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    readLaterIds.includes(selectedArticleForReading.id)
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${readLaterIds.includes(selectedArticleForReading.id) ? 'fill-current' : ''}`} />
                  <span>{readLaterIds.includes(selectedArticleForReading.id) ? 'Saved' : 'Read Later'}</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => handleShareArticle(e, selectedArticleForReading)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copiedArticleId === selectedArticleForReading.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500">Shared!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share Story</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedArticleForReading(null)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
