import { moderateComment } from '../utils/moderationUtils';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  Bookmark,
  MessageSquare,
  Sparkles,
  CheckCircle,
  Check,
  ListVideo,
  Shuffle,
  Eye,
  Bell,
  ExternalLink,
  Camera,
  Download,
  Copy,
  X,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Flag,
  Send,
  ChevronLeft,
  ChevronRight,
  Globe,
  ArrowUpDown,
  Tag,
  BarChart2,
  Subtitles,
  Clock,
  ToggleRight,
  ToggleLeft,
  Share2,
  Plus,
  Repeat,
} from 'lucide-react';
import { Video, Channel, CommentItem, Playlist, DEFAULT_AVATAR } from '../types';
import { VideoPlayer } from './VideoPlayer';
import { ReportModal } from './ReportModal';
import { formatVideoDate, formatCount } from '../utils/dateUtils';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import { useVideoUser } from '../utils/userUtils';
import { shareNewsStory, isWebShareSupported } from '../utils/shareUtils';
import { TopRightSponsoredAd } from './TopRightSponsoredAd';


// Social Media Brand SVG Symbols
export const XTwitterSymbol = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);



export const FacebookSymbol = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

export const TelegramSymbol = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.781-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.008-1.252-.241-1.865-.44-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635.099-.002.321.023.465.141.119.098.152.228.166.32.016.108.033.315.018.487z" />
  </svg>
);

export const LinkedInSymbol = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const UpNextProgress: React.FC<{ videoId: string }> = ({ videoId }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const check = () => {
      try {
        const saved = localStorage.getItem(`videx_progress_${videoId}`);
        if (saved) {
          const { currentTime, duration } = JSON.parse(saved);
          if (duration > 0) {
            const p = (currentTime / duration) * 100;
            if (p > 1) setProgress(Math.min(p, 100));
            else setProgress(0);
          }
        }
      } catch {}
    };

    check();
    window.addEventListener('videx_progress_updated', (e: any) => {
      if (e.detail?.videoId === videoId) {
        const p = (e.detail.currentTime / e.detail.duration) * 100;
        if (p > 1) setProgress(Math.min(p, 100));
        else setProgress(0);
      }
    });
    return () => {
      window.removeEventListener('videx_progress_updated', check as any);
    };
  }, [videoId]);

  if (progress <= 0) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-zinc-800/40 z-40 overflow-hidden pointer-events-none">
      <div 
        className="h-full bg-red-600 transition-all duration-300 shadow-[0_0_8px_rgba(220,38,38,0.6)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

interface WatchPageProps {
  video: Video;
  relatedVideos: Video[];
  activePlaylist?: Playlist | null;
  allVideos: Video[];
  onShufflePlaylist?: (playlistId?: string) => void;
  channels: Channel[];
  onToggleSubscribe: (channelName: string) => void;
  onUpdateChannel?: (updated: Channel) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onSelectVideo: (video: Video, playlist?: Playlist) => void;
  onSelectChannel: (channelId: string) => void;
  onSelectCategory: (category: string) => void;
  onOpenPlaylist?: (video: Video) => void;
  onToggleWatchLater?: (video: Video) => void;
  isInWatchLater?: boolean;
  watchLaterIds?: string[];
  onToggleReadLater?: (video: Video) => void;
  isInReadLater?: boolean;
  readLaterIds?: string[];
  comments: CommentItem[];
  onAddComment: (videoId: string, text: string) => void;
  onEditComment?: (videoId: string, commentId: string, newText: string) => void;
  onDeleteComment?: (videoId: string, commentId: string) => void;
  currentUser?: { name: string; email: string; avatar?: string } | null;
  onSignInWithGoogle?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onOpenLocationPopup?: (location?: string) => void;
  autoPlay?: boolean;
  onAutoPlayChange?: (val: boolean) => void;
  onPublishToggle?: (video: Video) => void;
  tickerNewsItems?: any[];
  tickerSpeed?: number;
  initialLoop?: boolean;
  onUpdateVideo?: (updated: Video) => void;
  onOpenUploadAd?: () => void;
}

interface UpNextVideoItemProps {
  rv: Video;
  idx: number;
  onSelectVideo: (video: Video, playlist?: Playlist) => void;
  activePlaylist?: Playlist | null;
  onToggleWatchLater?: (video: Video) => void;
  watchLaterIds?: string[];
}

const UpNextVideoItem: React.FC<UpNextVideoItemProps> = ({
  rv,
  idx,
  onSelectVideo,
  activePlaylist,
  onToggleWatchLater,
  watchLaterIds,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(true);
    }, 150);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsHovered(false);
  };

  return (
    <motion.div
      key={rv.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      onClick={() => onSelectVideo(rv, activePlaylist || undefined)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="flex gap-3 group cursor-pointer p-2 rounded-2xl hover:bg-white dark:hover:bg-zinc-900 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-800 shadow-sm hover:shadow transition-all duration-300"
    >
      <div className="w-36 sm:w-40 aspect-video rounded-xl overflow-hidden bg-zinc-800 relative flex-shrink-0 shadow-sm">
        {!isHovered ? (
          <img
            src={getVideoThumbnail(rv.thumbnailUrl || rv.thumbnail)}
            onError={handleThumbnailError}
            alt={rv.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <video
            src={rv.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'}
            className="w-full h-full object-cover animate-fade-in"
            autoPlay
            loop
            playsInline
            muted
          />
        )}
        {/* Visual Progress Bar (Red Line) - Fetched from local persistence */}
        <UpNextProgress videoId={rv.id} />
        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-[10px] font-bold text-white border border-white/10">
          {rv.duration || '12:45'}
        </div>

        {/* Hover Watch Later Overlay */}
        {onToggleWatchLater && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchLater(rv);
            }}
            className={`absolute top-1.5 right-1.5 p-1.5 rounded-lg backdrop-blur-md transition-all z-10 cursor-pointer ${
              watchLaterIds?.includes(rv.id)
                ? 'bg-red-600 text-white shadow-md scale-100 opacity-100'
                : 'bg-black/60 text-white/90 hover:bg-black/80 hover:text-white scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100'
            }`}
            title={watchLaterIds?.includes(rv.id) ? 'Remove from Watch Later' : 'Save to Watch Later'}
          >
            <Clock className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
        <h4 className="font-bold text-xs sm:text-[13px] leading-snug text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {rv.title}
        </h4>
        <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mt-1.5 flex items-center gap-1.5">
          <span className="truncate">{rv.channelName}</span>
        </p>
        <div className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 mt-0.5 flex items-center gap-1.5">
          <span>{formatVideoDate(rv.uploadTimestamp || rv.uploadedAt)}</span>
        </div>
      </div>
    </motion.div>
  );
};

export const WatchPage: React.FC<WatchPageProps> = ({
  video,
  relatedVideos,
  activePlaylist,
  allVideos,
  onShufflePlaylist,
  channels,
  onToggleSubscribe,
  onUpdateChannel,
  onOpenJoinChannel,
  onSelectVideo,
  onSelectChannel,
  onSelectCategory,
  onOpenPlaylist,
  onToggleWatchLater,
  isInWatchLater = false,
  watchLaterIds = [],
  onToggleReadLater,
  isInReadLater = false,
  readLaterIds = [],
  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
  currentUser,
  onSignInWithGoogle,
  onPlay,
  onPause,
  onOpenLocationPopup,
  autoPlay = true,
  onAutoPlayChange,
  onPublishToggle,
  tickerNewsItems,
  tickerSpeed,
  initialLoop = false,
  onUpdateVideo,
  onOpenUploadAd,
}) => {

  const [likes, setLikes] = useState(video.likes !== undefined ? video.likes : 1420);
  const [hasLiked, setHasLiked] = useState(Boolean(video.isLiked));
  const [dislikes, setDislikes] = useState(video.dislikes !== undefined ? video.dislikes : 18);
  const [hasDisliked, setHasDisliked] = useState(Boolean(video.isDisliked));
  const [isLooping, setIsLooping] = useState<boolean>(initialLoop);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [seekTime, setSeekTime] = useState<{ seconds: number; timestamp: number } | null>(null);

  // Sync state whenever the selected video changes
  useEffect(() => {
    setLikes(video.likes !== undefined ? video.likes : 1420);
    setHasLiked(Boolean(video.isLiked));
    setDislikes(video.dislikes !== undefined ? video.dislikes : 18);
    setHasDisliked(Boolean(video.isDisliked));
  }, [video.id, video.likes, video.dislikes, video.isLiked, video.isDisliked]);

  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const displayChannelName = React.useMemo(() => {
    const name = video.channelName || video.userName || 'Tadepalligudem';
    if (name === 'West Godavari' || video.channelId === 'ch-home' || video.channelId === 'ch-district-westgodavari') {
      return 'Tadepalligudem';
    }
    return name;
  }, [video.channelName, video.userName, video.channelId]);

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

  const userAvatarUrl = React.useMemo(() => {
    return (
      video.userAvatar ||
      video.channelAvatar ||
      (currentUser && (currentUser as any).photoURL) ||
      (currentUser && currentUser.avatar) ||
      localStorage.getItem('videx_user_profile_avatar') ||
      localStorage.getItem('videx_user_avatar') ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    );
  }, [video.userAvatar, video.channelAvatar, currentUser]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSubtitlesEnabled, setIsSubtitlesEnabled] = useState(false);

  // Social Share States & Handlers
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return `https://videx.news/watch?v=${video.id}`;
  };

  const shareTitle = `📺 ${video.title} - Videx News`;

  const handleShareTwitter = () => {
    const url = getShareUrl();
    const text = encodeURIComponent(`${shareTitle}\n`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
  };



  const handleShareFacebook = () => {
    const url = getShareUrl();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareTelegram = () => {
    const url = getShareUrl();
    const text = encodeURIComponent(shareTitle);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleShareLinkedIn = () => {
    const url = getShareUrl();
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShareLink = () => {
    const url = getShareUrl();
    try {
      navigator.clipboard.writeText(url);
    } catch {}
    setCopiedLink(true);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', { detail: '📋 News broadcast link copied to clipboard!' })
    );
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: video.title,
          text: `${video.title} • Videx News`,
          url: getShareUrl(),
        });
      } catch (err) {
        console.warn('Native share error:', err);
      }
    } else {
      handleCopyShareLink();
    }
  };

  const handleSeek = (newTime: number) => {
    setSeekTime({ seconds: newTime, timestamp: Date.now() });
  };

  // Comment Sorting & Reactions State
  const [commentSortOrder, setCommentSortOrder] = useState<'newest' | 'mostLiked'>('newest');
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setIsSortDropdownOpen(false);
      }
    };
    if (isSortDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSortDropdownOpen]);
  const [commentReactions, setCommentReactions] = useState<Record<string, { likes: number; dislikes: number; isLiked: boolean; isDisliked: boolean }>>({});

  const handleToggleCommentLike = (comment: CommentItem) => {
    setCommentReactions((prev) => {
      const current = prev[comment.id] || {
        likes: comment.likes || 0,
        dislikes: comment.dislikes || 0,
        isLiked: comment.isLiked || false,
        isDisliked: comment.isDisliked || false,
      };

      if (current.isLiked) {
        return {
          ...prev,
          [comment.id]: {
            ...current,
            likes: Math.max(0, current.likes - 1),
            isLiked: false,
          },
        };
      } else {
        return {
          ...prev,
          [comment.id]: {
            ...current,
            likes: current.likes + 1,
            isLiked: true,
            dislikes: current.isDisliked ? Math.max(0, current.dislikes - 1) : current.dislikes,
            isDisliked: false,
          },
        };
      }
    });
  };

  const handleToggleCommentDislike = (comment: CommentItem) => {
    setCommentReactions((prev) => {
      const current = prev[comment.id] || {
        likes: comment.likes || 0,
        dislikes: comment.dislikes || 0,
        isLiked: comment.isLiked || false,
        isDisliked: comment.isDisliked || false,
      };

      if (current.isDisliked) {
        return {
          ...prev,
          [comment.id]: {
            ...current,
            dislikes: Math.max(0, current.dislikes - 1),
            isDisliked: false,
          },
        };
      } else {
        return {
          ...prev,
          [comment.id]: {
            ...current,
            dislikes: current.dislikes + 1,
            isDisliked: true,
            likes: current.isLiked ? Math.max(0, current.likes - 1) : current.likes,
            isLiked: false,
          },
        };
      }
    });
  };

  const getCommentTimestamp = (comment: CommentItem): number => {
    if (typeof comment.timestamp === 'number') {
      return comment.timestamp;
    }
    if (typeof comment.timestamp === 'string') {
      const parsed = Date.parse(comment.timestamp);
      if (!isNaN(parsed)) return parsed;
    }
    if (comment.timeAgo) {
      if (comment.timeAgo.includes('min') || comment.timeAgo.includes('sec') || comment.timeAgo.includes('just now')) {
        return Date.now() - 60000;
      }
      if (comment.timeAgo.includes('hour')) {
        const hours = parseInt(comment.timeAgo, 10) || 1;
        return Date.now() - hours * 3600000;
      }
      if (comment.timeAgo.includes('day')) {
        const days = parseInt(comment.timeAgo, 10) || 1;
        return Date.now() - days * 86400000;
      }
    }
    const idNum = parseInt(comment.id.replace(/\D/g, ''), 10);
    if (!isNaN(idNum)) return idNum;
    return 0;
  };

  const sortedComments = React.useMemo(() => {
    const list = [...comments];
    return list.sort((a, b) => {
      if (commentSortOrder === 'mostLiked') {
        const likesA = (commentReactions[a.id]?.likes !== undefined) ? commentReactions[a.id].likes : (a.likes || 0);
        const likesB = (commentReactions[b.id]?.likes !== undefined) ? commentReactions[b.id].likes : (b.likes || 0);
        if (likesB !== likesA) return likesB - likesA;
      }

      const timeA = getCommentTimestamp(a);
      const timeB = getCommentTimestamp(b);
      return timeB - timeA;
    });
  }, [comments, commentSortOrder, commentReactions]);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportModalType, setReportModalType] = useState<'video' | 'comment'>('video');
  const [reportModalTitle, setReportModalTitle] = useState(video.title);
  const [reportCommentAuthor, setReportCommentAuthor] = useState('');

  const handleOpenVideoReport = () => {
    setReportModalType('video');
    setReportModalTitle(video.title);
    setReportCommentAuthor('');
    setIsReportModalOpen(true);
  };

  const handleOpenCommentReport = (comment: CommentItem) => {
    setReportModalType('comment');
    setReportModalTitle(comment.text);
    setReportCommentAuthor(comment.author);
    setIsReportModalOpen(true);
  };

  const [isFakeNewsCardExpanded, setIsFakeNewsCardExpanded] = useState(true);

  const matchedChannel = channels.find(
    (c) => c.id === video.channelId || c.name.toLowerCase() === video.channelName.toLowerCase()
  ) || channels[0];

  const userInfo = useVideoUser(video);

  const handleLike = () => {
    let nextLikes = likes;
    let nextDislikes = dislikes;
    let nextHasLiked = !hasLiked;
    let nextHasDisliked = hasDisliked;

    if (hasLiked) {
      nextLikes = Math.max(0, likes - 1);
      nextHasLiked = false;
    } else {
      nextLikes = likes + 1;
      nextHasLiked = true;
      if (hasDisliked) {
        nextDislikes = Math.max(0, dislikes - 1);
        nextHasDisliked = false;
      }
    }

    setLikes(nextLikes);
    setHasLiked(nextHasLiked);
    setDislikes(nextDislikes);
    setHasDisliked(nextHasDisliked);

    const updatedVideo: Video = {
      ...video,
      likes: nextLikes,
      dislikes: nextDislikes,
      isLiked: nextHasLiked,
      isDisliked: nextHasDisliked,
    };

    onUpdateVideo?.(updatedVideo);
    window.dispatchEvent(new CustomEvent('videx_video_updated', { detail: updatedVideo }));
  };

  const handleDislike = () => {
    let nextLikes = likes;
    let nextDislikes = dislikes;
    let nextHasLiked = hasLiked;
    let nextHasDisliked = !hasDisliked;

    if (hasDisliked) {
      nextDislikes = Math.max(0, dislikes - 1);
      nextHasDisliked = false;
    } else {
      nextDislikes = dislikes + 1;
      nextHasDisliked = true;
      if (hasLiked) {
        nextLikes = Math.max(0, likes - 1);
        nextHasLiked = false;
      }
    }

    setLikes(nextLikes);
    setHasLiked(nextHasLiked);
    setDislikes(nextDislikes);
    setHasDisliked(nextHasDisliked);

    const updatedVideo: Video = {
      ...video,
      likes: nextLikes,
      dislikes: nextDislikes,
      isLiked: nextHasLiked,
      isDisliked: nextHasDisliked,
    };

    onUpdateVideo?.(updatedVideo);
    window.dispatchEvent(new CustomEvent('videx_video_updated', { detail: updatedVideo }));
  };

  const handleGenerateSummary = () => {
    setIsAiLoading(true);
    setTimeout(() => {
      setAiSummary(`AI Summary for "${video.title}": This broadcast covers key breaking developments in ${video.category}. Major highlights include expert analyses, official updates from government and civic authorities, and impact assessments for citizens across the region.`);
      setIsAiLoading(false);
    }, 800);
  };

  const [snapshotModalData, setSnapshotModalData] = useState<{
    url: string;
    timestamp: string;
    title: string;
  } | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);

  const formatSnapshotTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleTakeSnapshot = () => {
    // 1. Shutter flash visual
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 250);

    // 2. Query video element
    const videoEl = (document.getElementById('active-video-element') as HTMLVideoElement | null) || document.querySelector('video');
    const currentSecs = Math.floor(videoEl?.currentTime || 0);
    const timeFormatted = formatSnapshotTime(currentSecs);

    let capturedUrl = '';
    if (videoEl && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
          const fontSize = Math.max(16, Math.floor(canvas.width / 45));
          ctx.font = `bold ${fontSize}px sans-serif`;
          const text = `VIDEX NEWS • ${timeFormatted}`;
          const textWidth = ctx.measureText(text).width;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.fillRect(canvas.width - textWidth - 30, canvas.height - fontSize * 2 - 10, textWidth + 20, fontSize * 1.8);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(text, canvas.width - textWidth - 20, canvas.height - fontSize * 0.8);
          capturedUrl = canvas.toDataURL('image/png');
        }
      } catch (err) {
        console.warn('Canvas export tainted or CORS blocked, using thumbnail fallback:', err);
      }
    }

    if (!capturedUrl) {
      capturedUrl = video.thumbnailUrl;
    }

    // Trigger instant download
    try {
      const a = document.createElement('a');
      a.href = capturedUrl;
      const cleanTitle = (video.title || 'video').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
      a.download = `${cleanTitle}_snapshot_${timeFormatted}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {}

    setSnapshotModalData({
      url: capturedUrl,
      timestamp: timeFormatted,
      title: video.title,
    });
  };

  React.useEffect(() => {
    const handleCaptured = (e: any) => {
      const { dataUrl, timestampSeconds } = e.detail || {};
      if (dataUrl) {
        const timeFormatted = formatSnapshotTime(timestampSeconds || 0);
        setSnapshotModalData({
          url: dataUrl,
          timestamp: timeFormatted,
          title: video.title,
        });
      }
    };
    window.addEventListener('videx-snapshot-captured', handleCaptured);
    return () => window.removeEventListener('videx-snapshot-captured', handleCaptured);
  }, [video.title]);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const modCheck = moderateComment(newCommentText);
    if (!modCheck.isAllowed) {
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: `🛡️ Comment Blocked: ${modCheck.reason}` }));
      alert(modCheck.reason);
      return;
    }

    onAddComment(video.id, newCommentText.trim());
    setNewCommentText('');
  };

  return (
    <div className="w-full min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 pb-20">
      <div className="max-w-[1920px] w-full mx-auto px-1 sm:px-3 md:px-6 py-4">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          
          {/* Left Column: Video Player & Metadata */}
          <div className="flex-1 min-w-0 w-full">
            {/* Player Wrapper */}
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-xl relative">
              {shutterFlash && (
                <div className="absolute inset-0 bg-white/80 z-50 pointer-events-none transition-opacity duration-300" />
              )}
              <VideoPlayer
                videoId={video.id}
                videoUrl={video.videoUrl}
                title={video.title}
                posterUrl={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                category={video.category}
                autoPlay={autoPlay}
                seekToTime={seekTime}
                initialTime={seekTime?.seconds || 0}
                channelName={video.channelName || video.userName}
                userName={video.userName}
                userAvatar={video.userAvatar}
                uploadedAt={formatVideoDate(video.uploadTimestamp || video.uploadedAt)}
                uploadTimestamp={typeof video.uploadTimestamp === 'number' ? video.uploadTimestamp : undefined}
                video={video}
                onPlay={onPlay}
                onPause={onPause}
                onEnded={() => {
                  if (autoPlay && relatedVideos.length > 0) {
                    onSelectVideo(relatedVideos[0]);
                  }
                }}
                onSnapshot={handleTakeSnapshot}
                likes={likes}
                dislikes={dislikes}
                isLiked={hasLiked}
                isDisliked={hasDisliked}
                onToggleLike={handleLike}
                onToggleDislike={handleDislike}
                onAutoPlayChange={onAutoPlayChange}
                tickerSpeed={tickerSpeed ? Math.max(tickerSpeed * 2.5, 95) : 95}
                tickerNewsItems={tickerNewsItems}
                overlayFrames={video.overlayFrames}
                contextualTags={video.contextualTags}
                subtitlesEnabled={isSubtitlesEnabled}
                initialLoop={isLooping}
                chapters={video.chapters}
                watchTimeHours={video.watchTimeHours || 0}
                completionRate={video.engagementRate ? video.engagementRate * 100 : 0}
                viewsCount={video.viewsCount || 0}
              />

            </div>

            {/* Video Title */}
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-4">
              {video.title}
            </h1>

            {/* Highlighted Channel Name + User Name directly below the video heading */}
            <div className="flex items-center gap-2 mt-2 flex-wrap" id="watch-video-channel-name">
              <button
                type="button"
                onClick={() => matchedChannel && onSelectChannel(matchedChannel.id)}
                className="inline-flex items-center gap-2 px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200/80 dark:border-red-800/60 text-sm font-bold transition-colors cursor-pointer"
                title={`Channel: ${displayChannelName}`}
              >
                {video.channelAvatar && (
                  <img
                    src={video.channelAvatar}
                    alt={displayChannelName}
                    referrerPolicy="no-referrer"
                    className="w-4 h-4 rounded-full object-cover border border-red-200/80 dark:border-red-700/80 shrink-0"
                  />
                )}
                <span>{displayChannelName}</span>
              </button>
              <span className="text-zinc-300 dark:text-zinc-700 select-none">•</span>
              <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300" title="Username">
                {displayUserName}
              </span>
              {(video.isLive || String(video.status || '').toUpperCase() === 'LIVE') && (
                <span className="text-xs font-bold uppercase tracking-wide text-red-600 dark:text-red-400">
                  · Live
                </span>
              )}
            </div>

            {/* Channel Info & Actions Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-3 pb-4 border-b border-black/10 dark:border-white/10">
              {/* Channel Actions Bar */}
              <div className="flex items-center gap-3 flex-wrap">
                <img 
                  src={userAvatarUrl} 
                  alt={displayUserName}
                  className="w-10 h-10 rounded-full object-cover border-2 border-zinc-200 dark:border-zinc-700 shadow-sm shrink-0"
                />
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5">
                  <span className="font-extrabold text-sm sm:text-base text-zinc-900 dark:text-zinc-100">{displayUserName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubscribed(!isSubscribed);
                    onToggleSubscribe(video.channelName);
                  }}
                  className={`ml-1 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 ${
                    isSubscribed
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                      : 'bg-[#00008B] hover:bg-blue-950 dark:bg-blue-900 dark:hover:bg-blue-800 text-white'
                  }`}
                  title={isSubscribed ? 'Subscribed' : 'Subscribe'}
                >
                  {isSubscribed ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => matchedChannel && onSelectChannel(matchedChannel.id)}
                  className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs border border-zinc-200 dark:border-zinc-700"
                  title="View Channel"
                >
                  <ExternalLink className="w-5 h-5" />
                </button>
              </div>

              {/* Action Buttons in One Clean Single Line */}
              <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap max-w-full pb-1 sm:pb-0 scrollbar-none no-scrollbar shrink-0">
                {/* Like / Dislike Formatted Segmented Action Pill */}
                <div className="flex items-center bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800/90 dark:hover:bg-zinc-800 rounded-full p-1 border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs transition-all shrink-0">
                  <button
                    type="button"
                    onClick={handleLike}
                    id="btn-watch-like"
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer select-none active:scale-95 shrink-0 ${
                      hasLiked
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md scale-[1.02]'
                        : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700/70'
                    }`}
                    title={hasLiked ? "Unlike broadcast" : "Like this broadcast"}
                    aria-label="Like Video"
                  >
                    <ThumbsUp className={`w-4 h-4 transition-transform duration-200 ${hasLiked ? 'fill-current scale-110' : ''}`} />
                    <span>{formatCount(likes)}</span>
                  </button>
                  <div className="w-[1px] h-4 bg-zinc-300 dark:bg-zinc-700 mx-1 shrink-0" />
                  <button
                    type="button"
                    onClick={handleDislike}
                    id="btn-watch-dislike"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer select-none active:scale-95 shrink-0 ${
                      hasDisliked
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md scale-[1.02]'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700/70'
                    }`}
                    title={hasDisliked ? "Remove dislike" : "Dislike broadcast"}
                    aria-label="Dislike Video"
                  >
                    <ThumbsDown className={`w-4 h-4 transition-transform duration-200 ${hasDisliked ? 'fill-current scale-110' : ''}`} />
                    {dislikes !== undefined && dislikes > 0 && <span>{formatCount(dislikes)}</span>}
                  </button>
                </div>



                {/* Copy Link Button */}
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  id="btn-watch-copy-link"
                  className={`flex items-center justify-center p-2 rounded-full transition-all cursor-pointer border shadow-xs active:scale-95 shrink-0 ${
                    copiedLink
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-800 dark:border-zinc-200 scale-[1.02]'
                      : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                  }`}
                  title={copiedLink ? "Link copied to clipboard!" : "Copy video URL to clipboard"}
                  aria-label="Copy video URL to clipboard"
                >
                  {copiedLink ? (
                    <Check className="w-5 h-5 text-inherit animate-in zoom-in-50 duration-150" />
                  ) : (
                    <Copy className="w-5 h-5 text-inherit" />
                  )}
                </button>

                {/* Save to Playlist */}
                <button
                  type="button"
                  onClick={() => onOpenPlaylist && onOpenPlaylist(video)}
                  className="flex items-center justify-center p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 cursor-pointer shrink-0"
                  title="Save to Playlist"
                >
                  <Bookmark className="w-5 h-5" />
                </button>

                {/* Dedicated Watch Later Button */}
                <button
                  type="button"
                  onClick={() => onToggleWatchLater && onToggleWatchLater(video)}
                  id="btn-watch-later-toggle"
                  className={`flex items-center justify-center p-2 rounded-full transition-all border cursor-pointer active:scale-95 shadow-2xs shrink-0 ${
                    isInWatchLater
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-800 dark:border-zinc-200'
                      : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700'
                  }`}
                  title={isInWatchLater ? "Remove from Watch Later list" : "Add to Watch Later list"}
                >
                  <Clock className={`w-5 h-5 ${isInWatchLater ? 'fill-current' : ''}`} />
                </button>


                {/* Audience Insights Graph Overlay */}
                <button
                  type="button"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('videx_open_audience_insights', { detail: { video } }));
                  }}
                  className="flex items-center justify-center p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all border border-zinc-200 dark:border-zinc-700 cursor-pointer shadow-xs active:scale-95 shrink-0"
                  title="Audience Insights (Views over time graph)"
                >
                  <BarChart2 className="w-5 h-5" />
                </button>



                {/* Download for Offline Button (Cache API) */}
                <button
                  type="button"
                  onClick={async () => {
                    if (!video.videoUrl) return;
                    try {
                      const cache = await caches.open('videx-offline-videos');
                      const response = await fetch(video.videoUrl);
                      if (response.ok) {
                        await cache.put(video.videoUrl, response);
                        window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '📥 Video downloaded for offline viewing!' }));
                      }
                    } catch (err) {
                      console.error('Offline download failed:', err);
                      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '⚠️ Failed to download video for offline.' }));
                    }
                  }}
                  className="flex items-center justify-center p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 cursor-pointer shrink-0"
                  title="Download video for offline viewing"
                >
                  <Download className="w-5 h-5" />
                </button>

                {/* Loop Toggle Button */}
                <button
                  type="button"
                  id="btn-watch-loop"
                  onClick={() => setIsLooping(!isLooping)}
                  className={`flex items-center gap-1.5 p-2 rounded-full transition-all cursor-pointer border shadow-xs active:scale-95 shrink-0 ${
                    isLooping
                      ? 'bg-red-600 text-white border-red-500 shadow-sm'
                      : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                  }`}
                  title={isLooping ? "Loop Video: ON (Auto-restarts when ended)" : "Loop Video: OFF (Click to loop current video)"}
                  aria-label="Toggle Video Loop"
                  aria-pressed={isLooping}
                >
                  <Repeat className={`w-4 h-4 ${isLooping ? 'stroke-[2.8] text-white animate-pulse' : ''}`} />
                </button>

                {/* Report Video Button in Video Details */}
                <button
                  type="button"
                  id="btn-video-details-report"
                  onClick={handleOpenVideoReport}
                  className="flex items-center gap-1.5 p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/40 text-zinc-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-all border border-zinc-200 dark:border-zinc-700 hover:border-red-300 dark:hover:border-red-800/60 cursor-pointer shadow-xs active:scale-95 shrink-0"
                  title="Report Video / Compliance Issue"
                  aria-label="Report Video"
                >
                  <Flag className="w-4 h-4 text-zinc-500" />
                </button>
              </div>
            </div>

            {/* FAKE NEWS / FACT-CHECK OFFICIAL WARNING CARD */}
            {video.fakeNewsWarning && (
              <div className="mt-4 p-4 rounded-2xl bg-red-950/20 border-2 border-red-500/50 dark:border-red-500/60 shadow-md space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-extrabold text-sm">
                    <ShieldAlert className="w-5 h-5 animate-pulse" />
                    <span>⚠️ FACT-CHECK WARNING: {video.fakeNewsWarning.severity === 'fake' ? 'DEBUNKED FAKE NEWS' : video.fakeNewsWarning.severity.toUpperCase()}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 text-[10px] font-black uppercase">
                    {video.fakeNewsWarning.verifiedBy}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-black/40 border border-red-500/30 space-y-1">
                    <span className="font-bold text-red-400 uppercase tracking-wider text-[10px] block">Disputed Viral Claim:</span>
                    <p className="text-zinc-300 font-medium leading-relaxed">{video.fakeNewsWarning.claim}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 space-y-1">
                    <span className="font-bold text-emerald-400 uppercase tracking-wider text-[10px] block">Verified Truth / Official Fact:</span>
                    <p className="text-emerald-200 font-medium leading-relaxed">{video.fakeNewsWarning.fact}</p>
                  </div>
                </div>
              </div>
            )}



            {/* Description Box */}
            <div className="mt-4 p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-sm">
              <div className="flex items-center gap-3 font-bold text-xs text-zinc-600 dark:text-zinc-400 mb-2">
                <span className="font-normal text-[13.5px] text-amber-600 dark:text-amber-400">Posted: {formatVideoDate(video.uploadTimestamp || video.uploadedAt)}</span>
                <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  {video.category}
                </span>
              </div>
              <p className={`text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-line ${showFullDescription ? '' : 'line-clamp-2'}`}>
                {video.description || 'Comprehensive news coverage on latest developments in Telangana and across India.'}
              </p>
              <button
                type="button"
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="mt-2 font-bold text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer block"
              >
                {showFullDescription ? 'Show less' : 'Show more'}
              </button>

              {/* VIDEO CHAPTERS / SEGMENT HIGHLIGHTS */}
              {video.chapters && video.chapters.length > 0 && (
                <div className="mt-4 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                    <ListVideo className="w-3.5 h-3.5 text-red-500" />
                    Segment Highlights
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {video.chapters.map((chapter, idx) => (
                      <button
                        key={`chapter-${idx}`}
                        type="button"
                        onClick={() => handleSeek(chapter.seconds)}
                        className="flex items-center gap-3 p-2 rounded-xl bg-white/50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-700/50 hover:border-red-500/50 hover:bg-red-50/50 dark:hover:bg-red-950/10 transition-all group text-left cursor-pointer active:scale-[0.98]"
                      >
                        <span className="shrink-0 w-11 text-[10.5px] font-mono font-black text-red-600 dark:text-red-500 bg-red-100 dark:bg-red-950/60 py-1 rounded-lg text-center group-hover:bg-red-600 group-hover:text-white transition-all shadow-2xs">
                          {chapter.time}
                        </span>
                        <span className="text-[12.5px] font-bold text-zinc-700 dark:text-zinc-200 group-hover:text-red-600 dark:group-hover:text-red-400 truncate">
                          {chapter.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom Tags Section */}
              {video.tags && video.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800">
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-blue-500" />
                    Tags:
                  </span>
                  {video.tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onSelectCategory(t)}
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800/80 transition-all cursor-pointer active:scale-95"
                      title={`Filter videos by ${t.replace(/^#/, '')}`}
                    >
                      {t.replace(/^#/, '')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Comments Section */}
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
                  <h3 className="text-lg font-bold">{comments.length} Comments</h3>
                </div>

                {/* Comment Sorting Dropdown */}
                <div className="relative" ref={sortDropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/80 transition-all cursor-pointer shadow-xs active:scale-95"
                    title="Sort comments"
                    aria-haspopup="true"
                    aria-expanded={isSortDropdownOpen}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                    <span>
                      Sort by: <strong className="text-zinc-900 dark:text-zinc-100 font-bold">{commentSortOrder === 'mostLiked' ? 'Most Liked' : 'Newest'}</strong>
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${isSortDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isSortDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -4, scale: 0.95 }}
                        transition={{ duration: 0.15, ease: 'easeOut' }}
                        className="absolute right-0 sm:right-auto sm:left-0 top-full mt-1.5 w-44 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-1.5 z-40 overflow-hidden"
                      >
                        <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100 dark:border-zinc-800/80 mb-1">
                          Sort Comments
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setCommentSortOrder('newest');
                            setIsSortDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer text-left ${
                            commentSortOrder === 'newest'
                              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold'
                              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Newest</span>
                          </div>
                          {commentSortOrder === 'newest' && (
                            <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setCommentSortOrder('mostLiked');
                            setIsSortDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer text-left ${
                            commentSortOrder === 'mostLiked'
                              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold'
                              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <ThumbsUp className="w-3.5 h-3.5" />
                            <span>Most Liked</span>
                          </div>
                          {commentSortOrder === 'mostLiked' && (
                            <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          )}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Add Comment Form */}
              <form onSubmit={handleCommentSubmit} className="flex gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center flex-shrink-0">
                  {currentUser?.name ? currentUser.name[0].toUpperCase() : 'U'}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Add a public comment..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
                  />
                  {newCommentText.trim() && (
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setNewCommentText('')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all"
                      >
                        Comment
                      </button>
                    </div>
                  )}
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {sortedComments.map((comment) => {
                  const reaction = commentReactions[comment.id] || {
                    likes: comment.likes || 0,
                    dislikes: comment.dislikes || 0,
                    isLiked: comment.isLiked || false,
                    isDisliked: comment.isDisliked || false,
                  };

                  return (
                    <div key={comment.id} className="flex gap-3 items-start group p-2 rounded-xl hover:bg-zinc-100/50 dark:hover:bg-zinc-900/40 transition-colors">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs">
                        {comment.avatar ? (
                          <img src={comment.avatar} alt={comment.author} className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <img src={DEFAULT_AVATAR} alt="Default Avatar" className="w-full h-full rounded-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100">{comment.author}</span>
                          <span className="text-[10px] text-zinc-400">{formatVideoDate(comment.timestamp || comment.timeAgo)}</span>
                        </div>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300 mt-1 leading-relaxed whitespace-pre-line">{comment.text}</p>
                        
                        {/* Reaction Buttons & Counts */}
                        <div className="flex items-center gap-3 mt-2">
                          <button
                            type="button"
                            onClick={() => handleToggleCommentLike(comment)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              reaction.isLiked
                                ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold'
                                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                            }`}
                            title="Like comment"
                          >
                            <ThumbsUp className={`w-3.5 h-3.5 ${reaction.isLiked ? 'fill-current' : ''}`} />
                            <span className="text-xs">{reaction.likes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleCommentDislike(comment)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                              reaction.isDisliked
                                ? 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 font-bold'
                                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                            }`}
                            title="Dislike comment"
                          >
                            <ThumbsDown className={`w-3.5 h-3.5 ${reaction.isDisliked ? 'fill-current' : ''}`} />
                            <span className="text-xs">{reaction.dislikes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenCommentReport(comment)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all cursor-pointer ml-auto sm:ml-0"
                            title="Report inappropriate comment"
                          >
                            <Flag className="w-3.5 h-3.5 text-zinc-400 group-hover:text-red-500" />
                            <span>Report</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Column: Top-Right Ad Space Holder & Up Next / Related Videos & Autoplay */}
          <div className="w-full lg:w-[360px] xl:w-[400px] flex-shrink-0 space-y-6">
            {/* 1. Top-Right Column Ad Space Holder */}
            <TopRightSponsoredAd
              placement="sidebar"
              onPostAdClick={onOpenUploadAd}
            />

            {/* 2. Up Next & Autoplay Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-bold text-base text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>Up Next</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                </h3>
                
                {/* Autoplay Toggle Button beside Up Next */}
                {/* Enhanced Autoplay Toggle Button beside Up Next */}
                <div 
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-all border group/autoplay cursor-pointer active:scale-95 ${
                    autoPlay 
                      ? 'bg-red-500/10 border-red-500/30' 
                      : 'bg-zinc-100 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-700/50 hover:border-zinc-400 dark:hover:border-zinc-500'
                  }`}
                  onClick={() => onAutoPlayChange && onAutoPlayChange(!autoPlay)}
                  title={autoPlay ? "Autoplay is active" : "Autoplay is off"}
                >
                  <span className={`text-[10px] font-black uppercase tracking-tighter transition-colors ${
                    autoPlay ? 'text-red-600 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-500 group-hover/autoplay:text-zinc-700 dark:group-hover/autoplay:text-zinc-300'
                  }`}>
                    Auto
                  </span>
                  <div 
                    className={`relative w-8 h-4.5 rounded-full transition-all duration-500 ${
                      autoPlay ? 'bg-red-600' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <div className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 bg-white rounded-full transition-all duration-300 shadow-lg ${
                      autoPlay ? 'translate-x-3.5' : 'translate-x-0'
                    }`}>
                      {autoPlay && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Playlist Context (if any) */}
              {activePlaylist && (
                <div className="p-3.5 rounded-2xl bg-blue-600/5 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/50 animate-in slide-in-from-right-2 duration-300">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 text-xs font-black">
                      <ListVideo className="w-4 h-4" />
                      <span className="truncate uppercase tracking-wider">Playlist: {activePlaylist.title}</span>
                    </div>
                    {onShufflePlaylist && (
                      <button 
                        onClick={() => onShufflePlaylist(activePlaylist.id)} 
                        className="p-1.5 rounded-lg hover:bg-blue-200/50 dark:hover:bg-blue-900/50 transition-colors cursor-pointer" 
                        title="Shuffle playlist"
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold opacity-75 uppercase tracking-tight">{activePlaylist.videoIds?.length || 0} videos in queue</p>
                    <span className="text-[9px] bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-black uppercase">Auto-Advance</span>
                  </div>
                </div>
              )}

              {/* Related / Up Next Videos List */}
              <div className="space-y-3">
                {relatedVideos.map((rv, idx) => (
                  <UpNextVideoItem
                    key={rv.id}
                    rv={rv}
                    idx={idx}
                    onSelectVideo={onSelectVideo}
                    activePlaylist={activePlaylist}
                    onToggleWatchLater={onToggleWatchLater}
                    watchLaterIds={watchLaterIds}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {snapshotModalData && (
        <div 
          id="modal-snapshot-preview"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSnapshotModalData(null)}
        >
          <div 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl max-w-xl w-full p-5 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-white leading-tight">
                    Video Snapshot Captured
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Frame at <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{snapshotModalData.timestamp}</span> • Saved to your device
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSnapshotModalData(null)}
                className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Snapshot Image Preview */}
            <div className="relative rounded-2xl overflow-hidden bg-black/90 border border-zinc-200 dark:border-zinc-800 shadow-inner group">
              <img
                src={snapshotModalData.url}
                alt="Captured Video Snapshot"
                className="w-full max-h-[340px] object-contain mx-auto"
              />
              <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-xs text-[11px] font-mono font-bold text-white flex items-center gap-1.5 shadow">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{snapshotModalData.timestamp}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Downloaded successfully
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (snapshotModalData.url.startsWith('data:image/png')) {
                        const res = await fetch(snapshotModalData.url);
                        const blob = await res.blob();
                        await navigator.clipboard.write([
                          new ClipboardItem({ 'image/png': blob })
                        ]);
                      } else {
                        await navigator.clipboard.writeText(snapshotModalData.url);
                      }
                      setIsCopied(true);
                      setTimeout(() => setIsCopied(false), 2000);
                    } catch {
                      setIsCopied(true);
                      setTimeout(() => setIsCopied(false), 2000);
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
                <a
                  href={snapshotModalData.url}
                  download={`${(video.title || 'video').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30)}_snapshot_${snapshotModalData.timestamp}.png`}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Image</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        videoId={video.id}
        videoTitle={video.title}
        title={reportModalType === 'comment' ? reportModalTitle : video.title}
        itemType={reportModalType}
        commentAuthor={reportCommentAuthor}
      />

      {/* Social Media Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 text-zinc-900 dark:text-zinc-100"
            >
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shrink-0">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight">Share News Broadcast</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Easily share this news video across social platforms</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsShareModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 transition-colors cursor-pointer"
                  title="Close Share Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Preview Card */}
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200/80 dark:border-zinc-800">
                <img
                  src={getVideoThumbnail(video.thumbnailUrl || video.thumbnail)}
                  onError={handleThumbnailError}
                  alt={video.title}
                  className="w-20 aspect-video rounded-xl object-cover bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-extrabold truncate leading-snug">{video.title}</h4>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">{video.channelName} • {video.category}</p>
                </div>
              </div>

              {/* Social Media Share Buttons Grid */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    shareNewsStory({
                      id: video.id,
                      title: video.title,
                      text: `${video.title} • Videx News Ground Broadcast`,
                      url: getShareUrl(),
                      category: video.category,
                    });
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
                  title="Share using native device share sheet"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share with Social Contacts (Web Share)</span>
                </button>

                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                  Or share directly to:
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={handleShareFacebook}
                    className="w-full flex flex-col items-center justify-center p-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer shadow-xs active:scale-95 group"
                    title="Share on Facebook"
                  >
                    <FacebookSymbol className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform fill-white" />
                    <span className="text-[10px] font-bold">Facebook</span>
                  </button>
                </div>
              </div>

              {/* Copy Link Input Bar */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block">
                  Or Copy Direct News Link:
                </label>
                <div className="flex items-center gap-2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700">
                  <input
                    type="text"
                    readOnly
                    value={getShareUrl()}
                    className="bg-transparent text-xs text-zinc-800 dark:text-zinc-200 px-2 flex-1 focus:outline-none truncate font-mono"
                  />
                  <button
                    onClick={handleCopyShareLink}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      copiedLink
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90'
                    }`}
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Web Share API Trigger */}
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  onClick={handleNativeShare}
                  className="w-full py-2.5 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs font-bold rounded-2xl transition-colors flex items-center justify-center gap-2 cursor-pointer border border-zinc-200 dark:border-zinc-700"
                >
                  <Globe className="w-4 h-4 text-blue-500" />
                  <span>More Device Native Share Options</span>
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
