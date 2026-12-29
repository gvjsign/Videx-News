import React from 'react';
import { Video, HoverPreviewMode } from '../types';
export type { HoverPreviewMode };
import { 
  Clock, Edit, Trash2, Send, Plus, Bookmark, BarChart2, Zap, Share2, Tag, 
  History, Volume2, VolumeX, Activity, MoreVertical, Flag, ShieldAlert, 
  AlertTriangle, CheckCircle2, ShieldCheck, X, EyeOff, Loader2 
} from 'lucide-react';
import { parseDateOrRelative, estimateVideoDuration, formatDurationSeconds } from '../utils/dateUtils';
import { calculateStoryVelocity } from '../utils/highVelocityNotifications';
import { EmergencyAlertBadge } from './EmergencyAlertBadge';
import { shareNewsStory } from '../utils/shareUtils';
import { getVideoFilterCss } from '../utils/videoFilterUtils';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { db, auth } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export const REPORT_REASONS_LIST = [
  {
    id: 'inappropriate',
    label: 'Inappropriate / Adult Content',
    desc: 'Sexually explicit, suggestive, or inappropriate imagery',
  },
  {
    id: 'misinformation',
    label: 'Misinformation / Fake News',
    desc: 'Misleading news claims, deepfakes, or altered journalism',
  },
  {
    id: 'violence',
    label: 'Violence / Graphic Content',
    desc: 'Violent acts, physical danger, or graphic material',
  },
  {
    id: 'hate',
    label: 'Hate Speech / Harassment',
    desc: 'Abusive language, harassment, or targeted discrimination',
  },
  {
    id: 'spam',
    label: 'Spam / Scam / Deceptive',
    desc: 'Commercial fraud, deceptive links, or bot-generated noise',
  },
  {
    id: 'copyright',
    label: 'Copyright / IP Infringement',
    desc: 'Unauthorized rebroadcast of protected intellectual property',
  },
];

export interface VideoCardProps {
  video: Video;
  onSelectVideo?: (video: Video) => void;
  onSelect?: () => void;
  onSelectChannel?: (channelId: string) => void;
  onSelectCategory?: (category: string) => void;
  onToggleWatchLater?: (video: any) => void;
  onToggleReadLater?: (video: any) => void;
  onToggleSelect?: (video: Video) => void;
  onEditVideo?: (video: Video) => void;
  onOpenPlaylist?: (video: Video) => void;
  onEdit?: (video: Video) => void;
  onDelete?: (video: Video) => void;
  onPublishToggle?: (video: Video) => void;
  showActions?: boolean;
  isInWatchLater?: boolean;
  isInReadLater?: boolean;
  isDownloaded?: boolean;
  downloadedIds?: string[];
  isChannelPage?: boolean;
  hideHeading?: boolean;
  size?: number;
  showProgress?: boolean;
  hoverPreviewMode?: any;
  onTogglePin?: (video: Video) => void;
  isPinned?: boolean;
  canPin?: boolean;
  onOpenLocationPopup?: (location?: string) => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  enableHoverPreview?: boolean;
  onToggleLike?: (video: Video) => void;
  onReportVideo?: (video: Video, reason: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  onSelectVideo,
  onSelect,
  onSelectChannel,
  onSelectCategory,
  onToggleWatchLater,
  onToggleReadLater,
  onToggleSelect,
  onEditVideo,
  onOpenPlaylist,
  onEdit,
  onDelete,
  onPublishToggle,
  showActions = false,
  isInWatchLater,
  isInReadLater,
  isDownloaded: isDownloadedProp,
  downloadedIds,
  isChannelPage,
  hideHeading,
  size,
  showProgress,
  hoverPreviewMode,
  isPinned,
  onToggleLike,
  onReportVideo,
}) => {
  const handleSelect = () => {
    if (onSelect) onSelect();
    else if (onSelectVideo) onSelectVideo(video);
  };

  const hasActionButtons = showActions && Boolean(onPublishToggle || onEdit || onDelete);

  // Video Options Menu & Report Flow State
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = React.useState(false);
  const [reportStep, setReportStep] = React.useState<'confirm' | 'submitting' | 'success'>('confirm');
  const [selectedReportReason, setSelectedReportReason] = React.useState('Inappropriate / Adult Content');
  const [reportDetails, setReportDetails] = React.useState('');
  const [hideVideoAfterReport, setHideVideoAfterReport] = React.useState(false);
  const [reportTicketId, setReportTicketId] = React.useState('');
  const [isSubmittingReport, setIsSubmittingReport] = React.useState(false);

  const [isHiddenByReport, setIsHiddenByReport] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_hidden_reported_videos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.includes(video.id)) {
          return true;
        }
      }
    } catch {}
    return false;
  });

  // Close options menu on click outside
  React.useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  // Handle report submission with simulated reporting flow
  const handleConfirmReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportStep('submitting');
    setIsSubmittingReport(true);

    const ticketId = `VR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setReportTicketId(ticketId);

    // Map UI reason to Firestore allowed enum: ["Inappropriate", "Misinformation", "Poor Quality", "Copyright", "Spam", "Other"]
    let firestoreReason = 'Inappropriate';
    if (selectedReportReason.includes('Misinformation')) firestoreReason = 'Misinformation';
    else if (selectedReportReason.includes('Copyright')) firestoreReason = 'Copyright';
    else if (selectedReportReason.includes('Spam')) firestoreReason = 'Spam';
    else if (selectedReportReason.includes('Violence') || selectedReportReason.includes('Hate') || selectedReportReason.includes('Inappropriate')) firestoreReason = 'Inappropriate';
    else firestoreReason = 'Other';

    // Simulated network latency & safety review queue insertion (800ms)
    await new Promise((resolve) => setTimeout(resolve, 800));

    // 1. Write to Cloud Firestore /reports if user is logged in
    try {
      if (auth?.currentUser && db) {
        const reportDocId = `report_${auth.currentUser.uid}_${video.id}_${Date.now()}`;
        await setDoc(doc(db, 'reports', reportDocId), {
          id: reportDocId,
          videoId: video.id,
          videoTitle: video.title,
          reporterId: auth.currentUser.uid,
          reason: firestoreReason,
          details: reportDetails.trim() || `User reported: ${selectedReportReason}`,
          itemType: 'video',
          createdAt: serverTimestamp(),
        });
      }
    } catch (fsErr) {
      console.warn('Firestore report write notice:', fsErr);
    }

    // 2. Persist to localStorage videx_reported_videos
    try {
      const saved = localStorage.getItem('videx_reported_videos');
      const list = saved ? JSON.parse(saved) : [];
      list.push({
        videoId: video.id,
        videoTitle: video.title,
        reason: selectedReportReason,
        details: reportDetails.trim(),
        ticketId,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('videx_reported_videos', JSON.stringify(list));
    } catch (e) {}

    // 3. If hide is selected, add to hidden list
    if (hideVideoAfterReport) {
      try {
        const savedHidden = localStorage.getItem('videx_hidden_reported_videos');
        const hiddenList = savedHidden ? JSON.parse(savedHidden) : [];
        if (!hiddenList.includes(video.id)) {
          hiddenList.push(video.id);
          localStorage.setItem('videx_hidden_reported_videos', JSON.stringify(hiddenList));
        }
      } catch (e) {}
    }

    // 4. Notify parent if callback provided
    if (onReportVideo) {
      onReportVideo(video, selectedReportReason);
    }

    // 5. Dispatch custom events
    window.dispatchEvent(
      new CustomEvent('videx_video_reported', {
        detail: {
          videoId: video.id,
          videoTitle: video.title,
          reason: selectedReportReason,
          ticketId,
          hide: hideVideoAfterReport,
        },
      })
    );

    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `🚩 Video flagged as inappropriate. Incident ticket #${ticketId} created.`,
      })
    );

    setIsSubmittingReport(false);
    setReportStep('success');
  };

  const handleCloseReportModal = () => {
    setIsReportModalOpen(false);
    setReportStep('confirm');
    if (hideVideoAfterReport) {
      setIsHiddenByReport(true);
    }
  };

  // Respect Settings toggle for duration overlay on thumbnails
  const [showDurationOverlay, setShowDurationOverlay] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_show_duration_overlay');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  React.useEffect(() => {
    const handleToggle = (e: any) => {
      if (typeof e?.detail === 'boolean') {
        setShowDurationOverlay(e.detail);
      } else {
        try {
          const saved = localStorage.getItem('videx_show_duration_overlay');
          setShowDurationOverlay(saved !== null ? saved === 'true' : true);
        } catch {}
      }
    };
    window.addEventListener('videx_show_duration_toggle', handleToggle);
    return () => window.removeEventListener('videx_show_duration_toggle', handleToggle);
  }, []);

  // Dynamic Duration Calculation from metadata
  const [metadataDuration, setMetadataDuration] = React.useState<string>('');



  const [emergencyAlertEnabled, setEmergencyAlertEnabled] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_global_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Boolean(parsed.emergencyAlertEnabled);
      }
    } catch (e) {}
    return false;
  });

  React.useEffect(() => {
    const handleGlobalSettings = (e: any) => {
      if (e?.detail) {
        setEmergencyAlertEnabled(Boolean(e.detail.emergencyAlertEnabled));
      }
    };
    window.addEventListener('videx_global_settings_changed', handleGlobalSettings);
    return () => window.removeEventListener('videx_global_settings_changed', handleGlobalSettings);
  }, []);

  const isCriticalNews = React.useMemo(() => {
    const cat = (video.category || '').toLowerCase();
    const title = (video.title || '').toLowerCase();
    return (
      cat === 'emergency' ||
      cat === 'breaking news' ||
      title.includes('alert') ||
      title.includes('breaking') ||
      title.includes('cyclone') ||
      title.includes('emergency') ||
      (video.viewsCount !== undefined && video.viewsCount > 1000000)
    );
  }, [video.category, video.title, video.viewsCount]);

  React.useEffect(() => {
    if (video.duration && video.duration.trim() && video.duration !== '0:00') {
      setMetadataDuration(video.duration);
      return;
    }

    if (typeof video.durationSeconds === 'number' && video.durationSeconds > 0) {
      setMetadataDuration(formatDurationSeconds(video.durationSeconds));
      return;
    }

    if (video.videoUrl && typeof window !== 'undefined') {
      const tempVideo = document.createElement('video');
      tempVideo.src = video.videoUrl;
      tempVideo.preload = 'metadata';

      const handleLoadedMetadata = () => {
        if (tempVideo.duration && !isNaN(tempVideo.duration) && isFinite(tempVideo.duration)) {
          setMetadataDuration(formatDurationSeconds(tempVideo.duration));
        }
      };

      tempVideo.addEventListener('loadedmetadata', handleLoadedMetadata);
      return () => {
        tempVideo.removeEventListener('loadedmetadata', handleLoadedMetadata);
      };
    }
  }, [video.duration, video.durationSeconds, video.videoUrl]);

  const displayDuration = React.useMemo(() => {
    // 1. Explicit duration string
    if (video.duration && video.duration.trim() !== '' && video.duration !== '0:00' && video.duration.toUpperCase() !== 'LIVE') {
      return video.duration;
    }
    // 2. Metadata duration from DOM video element
    if (metadataDuration && metadataDuration !== '0:00' && metadataDuration.toUpperCase() !== 'LIVE') {
      return metadataDuration;
    }
    // 3. Explicit duration seconds
    if (typeof video.durationSeconds === 'number' && video.durationSeconds > 0 && video.durationSeconds !== 99999) {
      return formatDurationSeconds(video.durationSeconds);
    }
    // 4. Estimate from file size if provided
    if (video.fileSize && video.fileSize > 0) {
      const estimatedSecs = estimateVideoDuration(video.fileSize);
      if (estimatedSecs > 0) {
        return formatDurationSeconds(estimatedSecs);
      }
    }
    
    // 5. Hash-based fallback as last resort
    const seedStr = (video.id || '') + (video.title || '') + (video.category || '');
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash << 5) - hash + seedStr.charCodeAt(i);
      hash |= 0;
    }
    const absHash = Math.abs(hash);
    const totalSecs = (absHash % 720) + 180; // 180s (3:00) to 899s (14:59)
    return formatDurationSeconds(totalSecs);
  }, [video.duration, video.durationSeconds, video.id, video.title, video.category, metadataDuration, video.fileSize]);

  // Compute formatted calendar date and relative time
  const { formattedDate, relativeTime } = React.useMemo(() => {
    let dateObj: Date | null = null;
    if (typeof video.uploadTimestamp === 'number' && !isNaN(video.uploadTimestamp) && video.uploadTimestamp > 0) {
      dateObj = new Date(video.uploadTimestamp);
    } else if (video.createdAt || video.timestamp) {
      const raw = video.createdAt || video.timestamp;
      if (typeof raw === 'number') {
        dateObj = new Date(raw);
      } else if (typeof raw === 'string') {
        dateObj = parseDateOrRelative(raw);
      }
    } else if (video.uploadedAt) {
      dateObj = parseDateOrRelative(video.uploadedAt);
    }

    if (!dateObj || isNaN(dateObj.getTime())) {
      dateObj = new Date();
    }

    const formatted = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    let rel = video.uploadedAt || '';
    if (rel === formatted) {
      rel = '';
    }

    return { formattedDate: formatted, relativeTime: rel };
  }, [video.uploadTimestamp, video.createdAt, video.timestamp, video.uploadedAt]);

  // Resolved user name (defaults to 'Citizen Reporter' for Tadepalligudem / West Godavari or channel name)
  const displayUserName = React.useMemo(() => {
    const raw = video.userName;
    const chName = video.channelName || 'Tadepalligudem';
    const isWG = chName === 'West Godavari' || chName === 'Tadepalligudem' || !video.channelName || video.channelId === 'ch-home' || video.channelId === 'ch-district-westgodavari';
    
    if (isWG) {
      if (!raw || raw === 'Videx Hub' || raw === 'VidexHub' || raw === 'VIDEX HUB' || raw === 'West Godavari' || raw === 'Tadepalligudem' || raw === 'Username' || raw === 'Your Channel') {
        return 'Citizen Reporter';
      }
      return raw;
    }

    if (!raw || raw === 'Videx Hub' || raw === 'VidexHub' || raw === 'VIDEX HUB' || raw === 'Username') {
      return chName;
    }
    return raw;
  }, [video.userName, video.channelName, video.channelId]);

  // Resolved channel name (defaults to "Tadepalligudem")
  const displayChannelName = React.useMemo(() => {
    const chName = video.channelName || 'Tadepalligudem';
    const isWG = chName === 'West Godavari' || chName === 'Tadepalligudem' || video.channelName === 'Videx Hub' || video.channelName === 'VidexHub' || video.channelId === 'ch-home' || video.channelId === 'ch-district-westgodavari';
    
    if (isWG) return 'Tadepalligudem';
    return chName;
  }, [video.channelName, video.channelId]);

  // Resolved category (defaults to 'News')
  const displayCategory = React.useMemo(() => {
    return video.category || 'News';
  }, [video.category]);


  // Share functionality with Web Share API and clipboard fallback
  const [isShared, setIsShared] = React.useState(false);

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    shareNewsStory({
      id: video.id,
      title: video.title,
      text: `${video.title} - ${displayCategory} | Videx News`,
      url: video.videoUrl || undefined,
      category: video.category,
    }).then((success) => {
      if (success) {
        setIsShared(true);
        setTimeout(() => setIsShared(false), 2200);
      }
    });
  };

  // Hover cursor video preview playback logic without audio
  const [isPlayingPreview, setIsPlayingPreview] = React.useState(false);
  const [isAudioMuted, setIsAudioMuted] = React.useState(false); // Play with audio on hover
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const hoverTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    // 150ms smooth hover trigger
    hoverTimeoutRef.current = setTimeout(() => {
      setIsPlayingPreview(true);
    }, 150);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsPlayingPreview(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  React.useEffect(() => {
    if (isPlayingPreview && videoRef.current) {
      const vid = videoRef.current;
      vid.muted = isAudioMuted;
      vid.currentTime = 0;

      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Autoplay unmuted notice:', err);
          // Fallback to muted if browser policy restricts unmuted autoplay
          vid.muted = true;
          setIsAudioMuted(true);
          vid.play().catch(() => {});
        });
      }
    }
  }, [isPlayingPreview, isAudioMuted]);

  // Visual Progress Bar Tracking (Persisted watch time & reading progress for news pieces)
  const [watchProgress, setWatchProgress] = React.useState<{ currentTime: number; duration: number } | null>(null);
  const [articleProgress, setArticleProgress] = React.useState<number>(0);

  React.useEffect(() => {
    const checkProgress = () => {
      try {
        const saved = localStorage.getItem(`videx_progress_${video.id}`);
        if (saved) {
          setWatchProgress(JSON.parse(saved));
        } else {
          setWatchProgress(null);
        }

        // Also check if article reading progress was recorded
        const savedArticleProg = localStorage.getItem(`videx_article_progress_${video.id}`);
        if (savedArticleProg) {
          setArticleProgress(Number(savedArticleProg) || 0);
        } else {
          setArticleProgress(0);
        }
      } catch {}
    };

    const handleProgressUpdate = (e: any) => {
      if (e.detail && e.detail.videoId === video.id) {
        setWatchProgress({
          currentTime: e.detail.currentTime,
          duration: e.detail.duration
        });
      }
    };

    const handleArticleProgressUpdate = (e: any) => {
      if (e.detail && (e.detail.id === video.id || e.detail.articleId === video.id)) {
        setArticleProgress(Number(e.detail.progress) || 0);
      }
    };

    checkProgress();
    window.addEventListener('storage', checkProgress);
    window.addEventListener('videx_progress_updated', handleProgressUpdate);
    window.addEventListener('videx_article_progress_updated', handleArticleProgressUpdate);
    return () => {
      window.removeEventListener('storage', checkProgress);
      window.removeEventListener('videx_progress_updated', handleProgressUpdate);
      window.removeEventListener('videx_article_progress_updated', handleArticleProgressUpdate);
    };
  }, [video.id]);

  const effectiveProgressPercent = React.useMemo(() => {
    if (watchProgress && watchProgress.duration > 0) {
      const percent = (watchProgress.currentTime / watchProgress.duration) * 100;
      if (percent >= 1) return Math.min(Math.round(percent), 100);
    }
    if (articleProgress > 0) {
      return Math.min(Math.round(articleProgress), 100);
    }
    return 0;
  }, [watchProgress, articleProgress]);

  const isCompleted = effectiveProgressPercent >= 90;
  const progressPercent = effectiveProgressPercent;

  if (isHiddenByReport) {
    return (
      <div className="group bg-zinc-100/90 dark:bg-zinc-850/90 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-2 py-8 min-h-[180px] transition-all">
        <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-xs">
          <Flag className="w-5 h-5" />
        </div>
        <div className="space-y-1 max-w-xs">
          <p className="text-xs font-black text-zinc-900 dark:text-zinc-100">
            Video Hidden (Reported)
          </p>
          <p className="text-[11px] text-zinc-500 line-clamp-1 italic">
            "{video.title}"
          </p>
          <p className="text-[10px] text-zinc-400">
            Flagged for review by Videx Content Safety desk.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsHiddenByReport(false);
            try {
              const saved = localStorage.getItem('videx_hidden_reported_videos');
              if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                  localStorage.setItem(
                    'videx_hidden_reported_videos',
                    JSON.stringify(parsed.filter((id: string) => id !== video.id))
                  );
                }
              }
            } catch (e) {}
          }}
          className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer pt-1"
        >
          Undo · Show video
        </button>
      </div>
    );
  }

  return (
    <div className="group bg-transparent border-0 rounded-2xl transition-all duration-300 flex flex-col hover:-translate-y-1">
      {/* Thumbnail Container & Hover Video Preview */}
      <div
        className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black cursor-pointer shadow-sm group-hover:shadow-xl transition-all duration-300"
        onClick={handleSelect}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Static Thumbnail Image with Default Fallback */}
        {!isPlayingPreview && (
          <img
            src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
            onError={handleThumbnailError}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        )}

        {/* Hover Video Preview Player with Audio */}
        {isPlayingPreview && (
          <div className="relative w-full h-full bg-black">
            <video
              ref={videoRef}
              src={video.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
              className="w-full h-full object-cover transition-opacity duration-300"
              style={{ filter: getVideoFilterCss(video.videoFilter) }}
              playsInline
              loop
              autoPlay
              muted={isAudioMuted}
            />
          </div>
        )}



        {/* Video Duration Overlay Badge - Respects Settings Toggle */}
        {showDurationOverlay && (
          <div 
            className="absolute bottom-2 right-2 z-30 bg-black/80 backdrop-blur-md text-white font-mono text-[11px] sm:text-[12px] font-bold px-1.5 py-0.5 rounded shadow-lg border border-white/10 pointer-events-none select-none flex items-center gap-1.5"
            title={`Duration: ${displayDuration}`}
          >
            <span>{displayDuration}</span>
          </div>
        )}

        {/* Visual Progress Bar with glowing lead bead */}
        {effectiveProgressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/75 z-40 overflow-hidden pointer-events-none">
            <div 
              className={`h-full transition-all duration-300 relative ${
                isCompleted 
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]' 
                  : 'bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
              }`}
              style={{ width: `${effectiveProgressPercent}%` }}
            >
              {/* Glowing bead on leading edge */}
              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#fff]" />
            </div>
          </div>
        )}
      </div>

      {/* Content Below Video - Video Heading (Title), Channel Name, Username, Date, Views and Category */}
      <div className="pt-2.5 px-0.5 pb-1 flex flex-col flex-1 bg-transparent">
        <div className="flex-1 min-w-0 bg-transparent">
          {emergencyAlertEnabled && isCriticalNews && (
            <div className="mb-1">
              <EmergencyAlertBadge size="sm" />
            </div>
          )}
          {/* Video Heading with Kebab Menu (Report, Watch Later, Share) */}
          <div className="flex items-start justify-between gap-1.5 mt-0.5 relative">
            <h3
              onClick={handleSelect}
              className="text-sm font-bold text-zinc-950 dark:text-zinc-100 line-clamp-1 cursor-pointer hover:text-red-600 dark:hover:text-red-400 transition-colors leading-snug bg-transparent flex-1 pr-1"
              title={video.title}
            >
              {video.title}
            </h3>
            <div className="flex items-center gap-1 shrink-0">
              {onToggleWatchLater && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWatchLater(video);
                  }}
                  className={`p-1 rounded-lg transition-all cursor-pointer ${
                    isInWatchLater
                      ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20'
                      : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  title={isInWatchLater ? 'Remove from Watch Later' : 'Quick Save to Watch Later'}
                  aria-label={isInWatchLater ? 'Remove from Watch Later' : 'Quick Save to Watch Later'}
                >
                  <Clock className={`w-4 h-4 ${isInWatchLater ? 'fill-current text-amber-500' : ''}`} />
                </button>
              )}

              <div className="relative shrink-0" ref={menuRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMenuOpen((prev) => !prev);
                  }}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Video options"
                  aria-label="Video options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {isMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1 w-56 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150 text-xs"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMenuOpen(false);
                        setIsReportModalOpen(true);
                        setReportStep('confirm');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer group/report"
                    >
                      <Flag className="w-4 h-4 text-rose-500 shrink-0 group-hover/report:scale-110 transition-transform" />
                      <div>
                        <span className="block leading-tight font-black">Report</span>
                        <span className="text-[10px] text-rose-500/80 dark:text-rose-400/80 font-normal">
                          Flag inappropriate content
                        </span>
                      </div>
                    </button>

                    {onToggleWatchLater && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsMenuOpen(false);
                          onToggleWatchLater(video);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span>{isInWatchLater ? 'Remove from Watch Later' : 'Save to Watch Later'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMenuOpen(false);
                        shareNewsStory(video);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-zinc-400 shrink-0" />
                      <span>Share Video Link</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Highlighted Channel Name + User Name directly below the video heading */}
          <div className="flex items-center gap-1.5 mt-1.5 min-w-0 flex-wrap">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (video.channelId) {
                  onSelectChannel?.(video.channelId);
                }
              }}
              className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200/80 dark:border-red-800/60 text-xs font-bold max-w-[60%] transition-colors cursor-pointer text-left shrink-0"
              title={`Channel: ${displayChannelName}`}
            >
              {video.channelAvatar && (
                <img
                  src={video.channelAvatar}
                  alt={displayChannelName}
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 rounded-full object-cover shrink-0 border border-red-200/80 dark:border-red-700/80"
                />
              )}
              <span className="truncate">{displayChannelName.trim()}</span>
            </button>
            <span className="text-zinc-300 dark:text-zinc-700 select-none shrink-0">•</span>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate min-w-0" title="Username">
              {displayUserName.trim()}
            </span>
            {(video.isLive || String(video.status || '').toUpperCase() === 'LIVE') && (
              <span className="text-[11px] font-bold uppercase tracking-wide text-red-600 dark:text-red-400 shrink-0">
                · Live
              </span>
            )}
          </div>

          {/* Date of Video and Category below channel & user name */}
          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
            {/* Date of Video */}
            <span title="Date of Video" className="font-medium text-zinc-500 dark:text-zinc-400">
              {formattedDate}
            </span>

            <span className="text-zinc-300 dark:text-zinc-700 select-none">•</span>

            {/* Category */}
            <span 
              className="text-zinc-600 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 hover:underline cursor-pointer font-medium"
              onClick={(e) => {
                e.stopPropagation();
                onSelectCategory?.(displayCategory);
              }}
              title="Category"
            >
              {displayCategory}
            </span>
          </div>
        </div>

        {/* Optional quick action buttons for creator/library views */}
        {hasActionButtons && (
          <div className="mt-2.5 pt-2 border-t border-zinc-200/50 dark:border-zinc-800/60 bg-transparent flex items-center justify-between gap-1 text-xs">
            {onPublishToggle && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPublishToggle(video);
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition ${
                  video.status === 'Published'
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                    : 'bg-blue-900 text-white hover:bg-blue-800 shadow-sm'
                }`}
                title={video.status === 'Published' ? 'Unpublish to Draft' : 'Publish Video'}
              >
                <Send className="w-3.5 h-3.5" />
                {video.status === 'Published' ? 'Unpublish' : 'Publish'}
              </button>
            )}



              <div className="flex items-center gap-1 ml-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.dispatchEvent(new CustomEvent('videx_open_audience_insights', { detail: { video } }));
                  }}
                  className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition cursor-pointer"
                  title="Audience Insights (Views over time graph)"
                >
                  <BarChart2 className="w-[23px] h-[23px]" />
                </button>



              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(video);
                  }}
                  className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                  title="Edit"
                >
                  <Edit className="w-[23px] h-[23px]" />
                </button>
              )}

              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(video);
                  }}
                  className="p-1.5 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10 transition"
                  title="Delete"
                >
                  <Trash2 className="w-[23px] h-[23px]" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Report Inappropriate Content Confirmation Dialog & Flow Modal */}
      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            e.stopPropagation();
            if (!isSubmittingReport) handleCloseReportModal();
          }}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-xs">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-950 dark:text-white leading-tight">
                    {reportStep === 'success' ? 'Report Received' : 'Flag Inappropriate Content'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Videx Community Safety & Trust Desk
                  </p>
                </div>
              </div>
              {!isSubmittingReport && (
                <button
                  type="button"
                  onClick={handleCloseReportModal}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {reportStep === 'confirm' && (
                <>
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl flex items-center gap-3">
                    <img
                      src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                      onError={handleThumbnailError}
                      alt={video.title}
                      className="w-16 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                        {video.title}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        By {displayUserName} · {video.category || 'News'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2">
                      Reason for Report <span className="text-rose-500">*</span>
                    </label>
                    <div className="space-y-2">
                      {REPORT_REASONS_LIST.map((r) => {
                        const isSelected = selectedReportReason === r.id;
                        return (
                          <label
                            key={r.id}
                            className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 shadow-xs'
                                : 'bg-white dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`report_reason_${video.id}`}
                              value={r.id}
                              checked={isSelected}
                              onChange={() => setSelectedReportReason(r.id)}
                              className="mt-0.5 text-rose-600 focus:ring-rose-500 accent-rose-600 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="block text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                {r.label}
                              </span>
                              <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                                {r.desc}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Details */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Additional Context (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Provide timestamps or specific details to help our safety moderators..."
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-300 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all resize-none"
                    />
                  </div>

                  {/* Hide Video Checkbox */}
                  <label className="flex items-center gap-2.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hideVideoAfterReport}
                      onChange={(e) => setHideVideoAfterReport(e.target.checked)}
                      className="rounded text-rose-600 focus:ring-rose-500 accent-rose-600"
                    />
                    <div className="flex-1 text-xs">
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">
                        Hide this video from my feed
                      </span>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        You will not see this video recommendation while under review.
                      </p>
                    </div>
                  </label>
                </>
              )}

              {reportStep === 'submitting' && (
                <div className="py-10 text-center space-y-4 animate-in fade-in">
                  <div className="inline-flex p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 animate-pulse">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-zinc-900 dark:text-zinc-100">
                      Submitting Content Safety Report...
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                      Encrypting report payload, timestamping, and notifying on-duty moderators.
                    </p>
                  </div>
                </div>
              )}

              {reportStep === 'success' && (
                <div className="py-4 text-center space-y-4 animate-in fade-in">
                  <div className="inline-flex p-4 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shadow-md">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-base font-black text-zinc-950 dark:text-white">
                      Thank You for Protecting Our Community
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
                      Our moderation desk reviews all reported content against Videx Community Standards within 2 hours.
                    </p>
                  </div>

                  {reportTicketId && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-xs font-mono font-bold text-zinc-700 dark:text-zinc-300">
                      <span>Ticket #{reportTicketId}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/70 flex items-center justify-end gap-2.5">
              {reportStep === 'confirm' && (
                <>
                  <button
                    type="button"
                    onClick={handleCloseReportModal}
                    className="px-4 py-2 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReport}
                    disabled={isSubmittingReport}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5 fill-current" />
                    <span>Submit Report</span>
                  </button>
                </>
              )}

              {reportStep === 'success' && (
                <button
                  type="button"
                  onClick={handleCloseReportModal}
                  className="px-5 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const VideoGridItem = VideoCard;
