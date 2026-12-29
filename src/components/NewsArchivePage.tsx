import React, { useState, useEffect, useMemo } from 'react';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  Calendar,
  CalendarDays,
  Clock,
  Search,
  Filter,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flame,
  Film,
  Play,
  Share2,
  Volume2,
  VolumeX,
  Sparkles,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Plus,
  Tag,
  Newspaper,
  Eye,
  ExternalLink,
  Info,
  CalendarCheck,
} from 'lucide-react';
import { Video, NewsArchiveEntry, NewsArchiveHeadline, NewsArchiveVideoReport } from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { BREAKING_NEWS_ITEMS } from '../data/mockData';
import { shareNewsStory } from '../utils/shareUtils';

interface NewsArchivePageProps {
  onNavigate?: (section: any) => void;
  onSelectVideo?: (video: Video) => void;
  videos?: Video[];
}

// Generate fallback / seed archival headlines for a given calendar date
function generateArchivalHeadlinesForDate(dateStr: string): NewsArchiveHeadline[] {
  const [year, month, day] = dateStr.split('-').map(Number);
  const seed = (year * 10000 + month * 100 + day);

  const sampleCategories = ['World', 'Climate & Energy', 'Technology', 'Economy & Markets', 'Science', 'Sports', 'Governance'];
  const sampleUrgencies: Array<'breaking' | 'high' | 'medium' | 'trending'> = ['breaking', 'high', 'medium', 'trending'];

  // Base pool from mock breaking news items
  const basePool = BREAKING_NEWS_ITEMS.map((item, idx) => ({
    id: `hl-${dateStr}-${idx + 1}`,
    text: item.headline || (item as any).text || 'Breaking news update reported',
    category: item.category || sampleCategories[idx % sampleCategories.length],
    urgency: (item.urgency || sampleUrgencies[idx % sampleUrgencies.length]) as any,
    time: `${String(8 + (idx % 12)).padStart(2, '0')}:${String((idx * 17) % 60).padStart(2, '0')} ${idx % 2 === 0 ? 'AM' : 'PM'}`,
    source: 'Videx Global Wire',
  }));

  // Deterministically shuffle or slice 6 to 12 items for this day
  const count = 7 + (seed % 6);
  const shuffled = [...basePool].sort((a, b) => {
    const valA = (a.text.length * seed) % 97;
    const valB = (b.text.length * seed) % 97;
    return valA - valB;
  });

  return shuffled.slice(0, count).map((item, idx) => ({
    ...item,
    id: `hl-${dateStr}-${idx + 1}`,
  }));
}

// Generate fallback / seed video reports for a given calendar date
function generateArchivalVideoReportsForDate(dateStr: string, allVideos: Video[]): NewsArchiveVideoReport[] {
  if (!allVideos || allVideos.length === 0) return [];
  const [year, month, day] = dateStr.split('-').map(Number);
  const seed = (year * 10000 + month * 100 + day);

  // Match videos by date or pick a curated set for this date
  const dateMatches = allVideos.filter((v) => {
    const vDate = (v as any).datePosted || v.uploadedAt || '';
    return vDate.includes(dateStr) || vDate.includes(`${month}/${day}/${year}`);
  });

  if (dateMatches.length >= 3) {
    return dateMatches.slice(0, 8).map((v) => ({
      id: v.id,
      title: v.title,
      channelTitle: v.channelName || 'Videx News Desk',
      thumbnailUrl: v.thumbnailUrl,
      videoUrl: v.videoUrl,
      duration: v.duration || '04:30',
      views: String(v.views || '12.4K'),
      category: v.category || 'News',
      summary: v.description?.slice(0, 160) || 'Full broadcast video report with comprehensive live coverage.',
    }));
  }

  // Pick deterministic subset from available videos
  const offset = (seed % allVideos.length);
  const selected: Video[] = [];
  for (let i = 0; i < Math.min(6, allVideos.length); i++) {
    const targetIdx = (offset + i * 3) % allVideos.length;
    selected.push(allVideos[targetIdx]);
  }

  return selected.map((v) => ({
    id: v.id,
    title: v.title,
    channelTitle: v.channelName || 'Videx News Desk',
    thumbnailUrl: v.thumbnailUrl,
    videoUrl: v.videoUrl,
    duration: v.duration || '04:30',
    views: String(v.views || '18.9K'),
    category: v.category || 'World',
    summary: v.description?.slice(0, 160) || 'Comprehensive live studio broadcast report covering global developments.',
  }));
}

export const NewsArchivePage: React.FC<NewsArchivePageProps> = ({
  onNavigate,
  onSelectVideo,
  videos = [],
}) => {
  // Today's date as ISO string (YYYY-MM-DD)
  const todayStr = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return todayStr;
  });

  // Calendar Month and Year for the visual grid
  const [calendarYear, setCalendarYear] = useState<number>(() => new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState<number>(() => new Date().getMonth()); // 0-indexed

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'all' | 'headlines' | 'videos'>('all');

  // Firestore Data State
  const [archiveEntry, setArchiveEntry] = useState<NewsArchiveEntry | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [firestoreStatus, setFirestoreStatus] = useState<'connecting' | 'synced' | 'local_fallback'>('connecting');
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);

  // Quick Add Headline Form
  const [showAddHeadlineModal, setShowAddHeadlineModal] = useState(false);
  const [newHeadlineText, setNewHeadlineText] = useState('');
  const [newHeadlineCategory, setNewHeadlineCategory] = useState('World');
  const [newHeadlineUrgency, setNewHeadlineUrgency] = useState<'breaking' | 'high' | 'medium' | 'trending'>('breaking');

  // Fetch or Seed from Firestore when selectedDate changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setFirestoreStatus('connecting');

    if (!db) {
      const fallbackHeadlines = generateArchivalHeadlinesForDate(selectedDate);
      const fallbackVideos = generateArchivalVideoReportsForDate(selectedDate, videos);
      setArchiveEntry({
        id: selectedDate,
        date: selectedDate,
        summary: `Archived news reports and breaking wire headlines for ${selectedDate}.`,
        headlines: fallbackHeadlines,
        videoReports: fallbackVideos,
        totalHeadlines: fallbackHeadlines.length,
        totalReports: fallbackVideos.length,
      });
      setFirestoreStatus('local_fallback');
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    const archiveDocRef = doc(db, 'newsArchive', selectedDate);

    // Set up real-time listener on the Firestore document
    const unsubscribe = onSnapshot(
      archiveDocRef,
      async (docSnap) => {
        if (!isMounted) return;

        if (docSnap.exists()) {
          const data = docSnap.data() as NewsArchiveEntry;
          setArchiveEntry({
            id: docSnap.id,
            date: data.date || selectedDate,
            summary: data.summary || `Daily executive briefing of breaking news headlines and video dispatches for ${selectedDate}.`,
            headlines: data.headlines || [],
            videoReports: data.videoReports || [],
            totalHeadlines: (data.headlines || []).length,
            totalReports: (data.videoReports || []).length,
          });
          setFirestoreStatus('synced');
          setIsLoading(false);
        } else {
          // Document does not exist yet in Firestore:
          // Generate realistic seed entry for this date and persist it to Firestore!
          const seededHeadlines = generateArchivalHeadlinesForDate(selectedDate);
          const seededVideos = generateArchivalVideoReportsForDate(selectedDate, videos);
          const seededSummary = `Executive summary of international affairs, clean tech announcements, and breaking developments recorded on ${selectedDate}.`;

          const newArchiveDoc: NewsArchiveEntry = {
            id: selectedDate,
            date: selectedDate,
            summary: seededSummary,
            headlines: seededHeadlines,
            videoReports: seededVideos,
            totalHeadlines: seededHeadlines.length,
            totalReports: seededVideos.length,
          };

          try {
            await setDoc(archiveDocRef, {
              ...newArchiveDoc,
              createdAt: serverTimestamp(),
            });
            if (isMounted) {
              setArchiveEntry(newArchiveDoc);
              setFirestoreStatus('synced');
              setIsLoading(false);
            }
          } catch (err) {
            console.warn('Notice saving seed archive to Firestore:', err);
            if (isMounted) {
              // Fallback to in-memory populated entry
              setArchiveEntry(newArchiveDoc);
              setFirestoreStatus('local_fallback');
              setIsLoading(false);
            }
          }
        }
      },
      (error) => {
        console.warn('Firestore subscription notice for newsArchive:', error);
        if (!isMounted) return;
        // On permission or network issue, generate local fallback
        const fallbackHeadlines = generateArchivalHeadlinesForDate(selectedDate);
        const fallbackVideos = generateArchivalVideoReportsForDate(selectedDate, videos);
        setArchiveEntry({
          id: selectedDate,
          date: selectedDate,
          summary: `Archived news reports and breaking wire headlines for ${selectedDate}.`,
          headlines: fallbackHeadlines,
          videoReports: fallbackVideos,
          totalHeadlines: fallbackHeadlines.length,
          totalReports: fallbackVideos.length,
        });
        setFirestoreStatus('local_fallback');
        setIsLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [selectedDate, videos]);

  // Handle adding new custom headline to Firestore for this date
  const handleAddNewHeadline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeadlineText.trim()) return;

    const newHl: NewsArchiveHeadline = {
      id: `custom-hl-${Date.now()}`,
      text: newHeadlineText.trim(),
      category: newHeadlineCategory,
      urgency: newHeadlineUrgency,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'Videx Live Desk',
    };

    const updatedHeadlines = [newHl, ...(archiveEntry?.headlines || [])];

    if (!db) {
      if (archiveEntry) {
        setArchiveEntry({
          ...archiveEntry,
          headlines: updatedHeadlines,
          totalHeadlines: updatedHeadlines.length,
        });
      }
      setNewHeadlineText('');
      setShowAddHeadlineModal(false);
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '✓ Breaking headline added to archive!',
        })
      );
      return;
    }

    try {
      const archiveDocRef = doc(db, 'newsArchive', selectedDate);
      await setDoc(
        archiveDocRef,
        {
          id: selectedDate,
          date: selectedDate,
          headlines: updatedHeadlines,
          totalHeadlines: updatedHeadlines.length,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setNewHeadlineText('');
      setShowAddHeadlineModal(false);
      window.dispatchEvent(
        new CustomEvent('videx_show_toast', {
          detail: '✓ Breaking headline added to Firestore archive!',
        })
      );
    } catch (err) {
      console.error('Error saving to Firestore:', err);
      // Update locally
      if (archiveEntry) {
        setArchiveEntry({
          ...archiveEntry,
          headlines: updatedHeadlines,
          totalHeadlines: updatedHeadlines.length,
        });
      }
      setShowAddHeadlineModal(false);
    }
  };

  // Text-To-Speech Speech Synthesis for reading headlines
  const handleToggleSpeakHeadline = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeakingId === id) {
      window.speechSynthesis.cancel();
      setIsSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeakingId(null);
    utterance.onerror = () => setIsSpeakingId(null);

    setIsSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  // Month navigation in calendar
  const handlePrevCalendarMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((prev) => prev - 1);
    } else {
      setCalendarMonth((prev) => prev - 1);
    }
  };

  const handleNextCalendarMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((prev) => prev + 1);
    } else {
      setCalendarMonth((prev) => prev + 1);
    }
  };

  // Calculate visual calendar grid days for currently selected month
  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

    const days: Array<{ dayNum: number; dateStr: string; isCurrentMonth: boolean }> = [];

    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNum: 0, dateStr: '', isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(calendarMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      days.push({
        dayNum: d,
        dateStr: `${calendarYear}-${mStr}-${dStr}`,
        isCurrentMonth: true,
      });
    }

    return days;
  }, [calendarYear, calendarMonth]);

  // Map of dates to available archived content stats
  const archivedContentStatsMap = useMemo(() => {
    const stats: Record<string, { videoCount: number; headlineCount: number; hasContent: boolean }> = {};

    // First populate from passed-in videos prop
    if (videos && videos.length > 0) {
      videos.forEach((v) => {
        let dateStr = '';
        if (typeof v.uploadTimestamp === 'number' && v.uploadTimestamp > 0) {
          const d = new Date(v.uploadTimestamp);
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          dateStr = `${y}-${m}-${day}`;
        } else if (v.uploadedAt || v.createdAt || (v as any).datePosted) {
          const raw = (v as any).datePosted || v.uploadedAt || v.createdAt;
          if (typeof raw === 'string') {
            const parsed = new Date(raw);
            if (!isNaN(parsed.getTime())) {
              const y = parsed.getFullYear();
              const m = String(parsed.getMonth() + 1).padStart(2, '0');
              const day = String(parsed.getDate()).padStart(2, '0');
              dateStr = `${y}-${m}-${day}`;
            }
          }
        }

        if (dateStr) {
          if (!stats[dateStr]) {
            stats[dateStr] = { videoCount: 0, headlineCount: 0, hasContent: true };
          }
          stats[dateStr].videoCount += 1;
        }
      });
    }

    // For any past dates within 90 days, ensure deterministic count of archived wire headlines and videos
    const today = new Date();
    for (let i = 0; i <= 90; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${day}`;

      const seed = y * 10000 + Number(m) * 100 + Number(day);
      const estimatedVideos = stats[dateStr]?.videoCount || (3 + (seed % 6));
      const estimatedHeadlines = 6 + (seed % 8);

      stats[dateStr] = {
        videoCount: estimatedVideos,
        headlineCount: estimatedHeadlines,
        hasContent: true,
      };
    }

    return stats;
  }, [videos]);

  // Month Name
  const monthName = useMemo(() => {
    return new Date(calendarYear, calendarMonth, 1).toLocaleString('default', { month: 'long' });
  }, [calendarYear, calendarMonth]);

  // Filtered headlines
  const filteredHeadlines = useMemo(() => {
    if (!archiveEntry || !archiveEntry.headlines) return [];
    return archiveEntry.headlines.filter((hl) => {
      if (selectedCategory !== 'All' && hl.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return hl.text.toLowerCase().includes(q) || hl.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [archiveEntry, selectedCategory, searchQuery]);

  // Filtered video reports
  const filteredVideos = useMemo(() => {
    if (!archiveEntry || !archiveEntry.videoReports) return [];
    return archiveEntry.videoReports.filter((v) => {
      if (selectedCategory !== 'All' && v.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          v.title.toLowerCase().includes(q) ||
          v.channelTitle.toLowerCase().includes(q) ||
          (v.summary && v.summary.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [archiveEntry, selectedCategory, searchQuery]);

  // Format human readable date
  const humanReadableDate = useMemo(() => {
    try {
      const [y, m, d] = selectedDate.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      return dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  const categories = ['All', 'World', 'Climate & Energy', 'Technology', 'Economy & Markets', 'Science', 'Sports'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-zinc-900 dark:text-zinc-100 select-none pb-32">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-red-950 via-zinc-900 to-amber-950 border border-red-900/50 p-6 sm:p-8 rounded-3xl shadow-2xl text-white relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate?.('home')}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer flex items-center justify-center shrink-0 active:scale-95"
              title="Return to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-amber-600 flex items-center justify-center shadow-lg text-white shrink-0">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                  News Archive
                </h1>

                {/* Firestore Real-Time Badge */}
                <span className="bg-emerald-600/90 text-white text-[10.5px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-md border border-emerald-400/40">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Firestore Connected</span>
                </span>

                <span className="bg-amber-500 text-zinc-950 text-[10.5px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Historical Wire</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 font-medium mt-1">
                Browse past breaking news headlines and video reports by calendar date, fetched in real-time from Firestore.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedDate(todayStr);
                const [y, m] = todayStr.split('-').map(Number);
                setCalendarYear(y);
                setCalendarMonth(m - 1);
              }}
              className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold border border-zinc-700 transition cursor-pointer flex items-center gap-1.5"
            >
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
              <span>Today ({todayStr})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddHeadlineModal(true)}
              className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition cursor-pointer flex items-center gap-1.5 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Archived Headline</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Calendar Picker on Left, Archived Content on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Calendar Date Browser */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-red-600 dark:text-red-400" />
                <h2 className="text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                  Calendar Date
                </h2>
              </div>
              <span className="text-[11px] font-mono font-bold text-zinc-500">
                {selectedDate}
              </span>
            </div>

            {/* Native Date Picker Jump */}
            <div>
              <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
                Jump to Date
              </label>
              <input
                type="date"
                value={selectedDate}
                max={todayStr}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    const [y, m] = e.target.value.split('-').map(Number);
                    setCalendarYear(y);
                    setCalendarMonth(m - 1);
                  }
                }}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white cursor-pointer focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Visual Month Navigator */}
            <div className="bg-zinc-50 dark:bg-zinc-950/70 p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevCalendarMonth}
                  className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-black text-zinc-900 dark:text-white">
                  {monthName} {calendarYear}
                </span>
                <button
                  type="button"
                  onClick={handleNextCalendarMonth}
                  className="p-1.5 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Day of week abbreviations */}
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-zinc-400 uppercase">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {calendarDays.map((cd, idx) => {
                  if (!cd.isCurrentMonth) {
                    return <div key={`empty-${idx}`} className="h-10" />;
                  }

                  const stats = cd.dateStr ? archivedContentStatsMap[cd.dateStr] : null;
                  const isSelected = selectedDate === cd.dateStr;
                  const isToday = todayStr === cd.dateStr;
                  const hasArchivedContent = Boolean(stats && stats.hasContent && cd.dateStr <= todayStr);
                  const isFuture = cd.dateStr > todayStr;

                  return (
                    <button
                      key={cd.dateStr}
                      type="button"
                      disabled={isFuture}
                      onClick={() => !isFuture && setSelectedDate(cd.dateStr)}
                      title={
                        isFuture
                          ? 'Future date (no archive yet)'
                          : `${cd.dateStr}: ${stats?.videoCount || 0} Video Reports, ${stats?.headlineCount || 0} Wire Headlines available`
                      }
                      className={`h-10 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-between p-1 relative group ${
                        isFuture
                          ? 'opacity-30 cursor-not-allowed text-zinc-400 dark:text-zinc-600'
                          : isSelected
                          ? 'bg-red-600 text-white font-black shadow-md scale-105 z-10 ring-2 ring-red-400'
                          : isToday
                          ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/60 font-black hover:bg-amber-500/30'
                          : hasArchivedContent
                          ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-zinc-100 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 border border-zinc-200 dark:border-zinc-700/80'
                          : 'hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      <span className="leading-none mt-0.5">{cd.dayNum}</span>

                      {/* Archived Content Indicator Badge */}
                      {hasArchivedContent && !isFuture && (
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {/* Video count pill */}
                          <span
                            className={`text-[8.5px] font-mono font-black px-1 py-0.2 rounded-full flex items-center gap-0.5 ${
                              isSelected
                                ? 'bg-white/30 text-white'
                                : 'bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60'
                            }`}
                          >
                            <Film className="w-2 h-2" />
                            <span>{stats?.videoCount}</span>
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Calendar Legend */}
              <div className="flex items-center justify-around pt-2 border-t border-zinc-200/60 dark:border-zinc-800/80 text-[10.5px] font-semibold text-zinc-500 dark:text-zinc-400 flex-wrap gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 ring-2 ring-red-300" />
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Today</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="px-1 py-0.2 bg-red-100 dark:bg-red-950/80 text-red-600 text-[8px] font-black rounded flex items-center gap-0.5">
                    <Film className="w-2 h-2" />
                    <span>N</span>
                  </span>
                  <span>Archived Videos</span>
                </div>
              </div>
            </div>

            {/* Quick Historical Date Presets */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider block">
                Quick Jump Presets
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Yesterday', offset: 1 },
                  { label: '3 Days Ago', offset: 3 },
                  { label: '7 Days Ago', offset: 7 },
                  { label: '14 Days Ago', offset: 14 },
                ].map((preset) => {
                  const target = new Date();
                  target.setDate(target.getDate() - preset.offset);
                  const y = target.getFullYear();
                  const m = String(target.getMonth() + 1).padStart(2, '0');
                  const d = String(target.getDate()).padStart(2, '0');
                  const dateStr = `${y}-${m}-${d}`;

                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setSelectedDate(dateStr);
                        setCalendarYear(y);
                        setCalendarMonth(target.getMonth());
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-left border text-[11px] font-bold transition cursor-pointer flex items-center justify-between ${
                        selectedDate === dateStr
                          ? 'bg-red-600 text-white border-red-600'
                          : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                      }`}
                    >
                      <span>{preset.label}</span>
                      <span className="text-[9px] opacity-70 font-mono">{m}/{d}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Firestore Telemetry Info Card */}
            <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 text-[11px] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                  <Cloud className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Firestore Status</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                  firestoreStatus === 'synced'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    : firestoreStatus === 'connecting'
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 animate-pulse'
                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}>
                  {firestoreStatus === 'synced' ? 'Live Cloud' : firestoreStatus}
                </span>
              </div>
              <div className="text-[10px] text-zinc-500 font-mono truncate">
                Document: newsArchive/{selectedDate}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Archived Breaking News Headlines & Video Reports */}
        <div className="lg:col-span-8 space-y-5">
          {/* Selected Date Overview Card */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <span className="text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>Archived Broadcast Dispatches</span>
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white mt-0.5">
                  {humanReadableDate}
                </h2>
              </div>

              {/* View Switcher Tabs */}
              <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === 'all'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  All ({filteredHeadlines.length + filteredVideos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('headlines')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'headlines'
                      ? 'bg-white dark:bg-zinc-800 text-red-600 dark:text-red-400 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Newspaper className="w-3.5 h-3.5" />
                  <span>Headlines ({filteredHeadlines.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('videos')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'videos'
                      ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" />
                  <span>Videos ({filteredVideos.length})</span>
                </button>
              </div>
            </div>

            {/* Day Overview Summary */}
            {archiveEntry?.summary && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold text-amber-700 dark:text-amber-400">Day in Review: </strong>
                  <span>{archiveEntry.summary}</span>
                </div>
              </div>
            )}

            {/* Search & Category Filter Row */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search headlines or video reports for this date..."
                  className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-semibold focus:outline-none focus:border-red-500 text-zinc-900 dark:text-white"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1 overflow-x-auto w-full sm:w-auto py-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer border ${
                      selectedCategory === cat
                        ? 'bg-red-600 text-white border-red-600 shadow-xs'
                        : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
              <RefreshCw className="w-8 h-8 text-red-600 animate-spin mx-auto mb-3" />
              <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300">
                Fetching archival headlines from Firestore...
              </p>
            </div>
          )}

          {/* Section 1: Breaking News Headlines */}
          {!isLoading && (activeTab === 'all' || activeTab === 'headlines') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-red-500 fill-current" />
                  <span>Breaking News Wire ({filteredHeadlines.length})</span>
                </h3>
                <span className="text-xs text-zinc-500 font-mono">
                  Archive ID: #{selectedDate}
                </span>
              </div>

              {filteredHeadlines.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs">
                  No headlines match the search criteria for this date.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredHeadlines.map((hl) => {
                    const isSpeaking = isSpeakingId === hl.id;
                    return (
                      <div
                        key={hl.id}
                        className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs hover:border-red-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {/* Urgency Badge */}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              hl.urgency === 'breaking'
                                ? 'bg-red-600 text-white'
                                : hl.urgency === 'high'
                                ? 'bg-orange-500 text-white'
                                : hl.urgency === 'trending'
                                ? 'bg-blue-600 text-white'
                                : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-200'
                            }`}>
                              {hl.urgency || 'Breaking'}
                            </span>

                            {/* Category */}
                            <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
                              {hl.category}
                            </span>

                            {hl.time && (
                              <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {hl.time}
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white leading-snug">
                            {hl.text}
                          </h4>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                          {/* Speak button */}
                          <button
                            type="button"
                            onClick={() => handleToggleSpeakHeadline(hl.id, hl.text)}
                            className={`p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
                              isSpeaking
                                ? 'bg-amber-500 text-zinc-950 shadow-sm'
                                : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                            }`}
                            title={isSpeaking ? 'Stop Audio' : 'Listen with Audio Narration'}
                          >
                            {isSpeaking ? (
                              <VolumeX className="w-4 h-4" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>

                          {/* Share / Copy headline */}
                          <button
                            type="button"
                            onClick={() => {
                              shareNewsStory({
                                id: hl.id,
                                title: hl.text,
                                text: `${hl.text} • Videx News Archive`,
                                category: hl.category,
                              });
                            }}
                            className="p-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95"
                            title="Share headline with social contacts"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Section 2: Video Reports */}
          {!isLoading && (activeTab === 'all' || activeTab === 'videos') && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                  <Film className="w-4 h-4 text-blue-500" />
                  <span>Archived Video Reports ({filteredVideos.length})</span>
                </h3>
                <span className="text-xs text-zinc-500">
                  Full Video Stream
                </span>
              </div>

              {filteredVideos.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs">
                  No video reports found for this date.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredVideos.map((vr) => (
                    <div
                      key={vr.id}
                      className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
                    >
                      <div className="space-y-3">
                        {/* Thumbnail */}
                        <div
                          className="relative aspect-video bg-zinc-950 overflow-hidden cursor-pointer"
                          onClick={() => {
                            const fullVideo = videos.find((v) => v.id === vr.id) || {
                              id: vr.id,
                              title: vr.title,
                              description: vr.summary || '',
                              thumbnailUrl: vr.thumbnailUrl,
                              videoUrl: vr.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                              channelName: vr.channelTitle,
                              views: vr.views || '15K',
                              duration: vr.duration || '04:12',
                              datePosted: selectedDate,
                              category: vr.category || 'News',
                            } as unknown as Video;
                            if (onSelectVideo) onSelectVideo(fullVideo);
                            else if (onNavigate) onNavigate('home');
                          }}
                        >
                          <img
                            src={getVideoThumbnail(vr.thumbnailUrl)}
                            onError={handleThumbnailError}
                            alt={vr.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />

                          {/* Play overlay button */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-11 h-11 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>

                          {vr.duration && (
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 text-white font-mono text-[10.5px] font-bold">
                              {vr.duration}
                            </span>
                          )}
                        </div>

                        {/* Info */}
                        <div className="p-3.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[10.5px] text-zinc-500">
                            <span className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 font-bold text-zinc-700 dark:text-zinc-300">
                              {vr.category || 'World'}
                            </span>
                            <span>&bull;</span>
                            <span>{vr.channelTitle}</span>
                          </div>

                          <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug line-clamp-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                            {vr.title}
                          </h4>

                          {vr.summary && (
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                              {vr.summary}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Footer Watch Button */}
                      <div className="p-3 pt-0">
                        <button
                          type="button"
                          onClick={() => {
                            const fullVideo = videos.find((v) => v.id === vr.id) || {
                              id: vr.id,
                              title: vr.title,
                              description: vr.summary || '',
                              thumbnailUrl: vr.thumbnailUrl,
                              videoUrl: vr.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                              channelName: vr.channelTitle,
                              views: vr.views || '15K',
                              duration: vr.duration || '04:12',
                              datePosted: selectedDate,
                              category: vr.category || 'News',
                            } as unknown as Video;
                            if (onSelectVideo) onSelectVideo(fullVideo);
                            else if (onNavigate) onNavigate('home');
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-zinc-100 hover:bg-red-50 dark:bg-zinc-800 dark:hover:bg-red-950/40 text-zinc-800 hover:text-red-600 dark:text-zinc-200 dark:hover:text-red-400 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Watch Archived Report</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal: Add Archived Headline to Firestore */}
      {showAddHeadlineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-red-600 text-white">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">
                    Add Headline to Firestore Archive
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Target Date: {selectedDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddHeadlineModal(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewHeadline} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                  Breaking Headline Text
                </label>
                <textarea
                  rows={3}
                  value={newHeadlineText}
                  onChange={(e) => setNewHeadlineText(e.target.value)}
                  placeholder="Enter breaking news headline to archive..."
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                    Category
                  </label>
                  <select
                    value={newHeadlineCategory}
                    onChange={(e) => setNewHeadlineCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                  >
                    {categories.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400 block mb-1">
                    Urgency Tag
                  </label>
                  <select
                    value={newHeadlineUrgency}
                    onChange={(e) => setNewHeadlineUrgency(e.target.value as any)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-900 dark:text-white focus:outline-none"
                  >
                    <option value="breaking">Breaking (Red)</option>
                    <option value="high">High Urgency (Orange)</option>
                    <option value="trending">Trending (Blue)</option>
                    <option value="medium">Standard (Slate)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowAddHeadlineModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-600/30 transition cursor-pointer"
                >
                  Save to Firestore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
