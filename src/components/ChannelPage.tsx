import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  Bell,
  MessageSquare,
  ThumbsUp,
  Upload,
  Plus,
  Radio,
  Sparkles,
  Heart,
  ExternalLink,
  Users,
  Send,
  Info,
  Check,
  Copy,
  Calendar,
  Filter,
  Film,
  Smile,
  ShieldCheck,
  Flame,
  Globe,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  BellRing,
  BellOff,
  RefreshCw,
  Layers,
  Grid,
  X,
  Compass,
  ImageIcon,
  BarChart2,
  Tv,
  Trash2,
  ArrowUpDown,
  Edit3,
  MapPin,
  CalendarDays,
  UserCheck,
  User,
  RotateCcw,
  CheckCircle2,
  History,
  Zap,
  Search,
  Pin,
  PinOff,
  Save,
  List,
  LayoutGrid,
  PlaySquare,
  ListVideo,
  Lock,
  Image,
  Eye,
  Newspaper,
  Settings,
} from 'lucide-react';
import { Channel, Video, ShortVideo, Playlist, BreakingNewsItem } from '../types';
import { VideoCard } from './VideoCard';
import { ChannelStats } from './ChannelStats';
import { VideoStrikesPage } from './VideoStrikesPage';
import { CHANNEL_100_BANNERS, ChannelBannerItem } from '../data/channelBanners';
import { getStoredChannelSponsoredAds } from '../utils/channelSponsoredAdUtils';
import { compressImage } from '../utils/imageUtils';
import { formatCount, formatJoinedDate, getVideoTimestamp, formatVideoDate } from '../utils/dateUtils';
import { MyVideosTableView } from './MyVideosTableView';
import { AllVideosSection } from './AllVideosSection';
import { ChannelEventsSection } from './ChannelEventsSection';
import { MyShortsSection } from './MyShortsSection';
import { isShortVideo } from '../utils/videoTypeUtils';
import { INITIAL_CHANNELS, INITIAL_SHORTS, BREAKING_NEWS_ITEMS } from '../data/mockData';
import { isRemovedChannel } from '../App';
import { AdminEditChannelModal } from './AdminEditChannelModal';
import { EditVideoModal } from './EditVideoModal';
import { getMyVideos, getChannelVideos, getAllVideos, getChannelShorts, getMyShorts } from '../utils/videoTiers';
import { mergeChannelVideosWithSamples, mergeChannelShortsWithSamples } from '../utils/channelSampleMedia';


interface ChannelPageProps {
  channel: Channel;
  channels?: Channel[];
  allVideos?: Video[];
  allShorts?: ShortVideo[];
  channelVideos: Video[];
  myVideos?: Video[];
  channelShorts?: ShortVideo[];
  playlists?: Playlist[];
  initialTab?: 'videos' | 'shorts' | 'playlists' | 'community' | 'events' | 'analytics';
  tickerNewsItems?: BreakingNewsItem[];
  onUpdateTickerNewsItems?: (items: BreakingNewsItem[]) => void;
  tickerSpeed?: number;
  currentUser?: any;
  currentUserRole?: string;
  onSignInWithGoogle?: () => Promise<void>;
  onSelectVideo: (video: Video) => void;
  onPlayPlaylist?: (playlist: Playlist) => void;
  onOpenCreatePlaylist?: () => void;
  onCreatePlaylist?: (title: string, description: string, isPrivate: boolean) => void;
  onSelectChannel: (channelId: string) => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onToggleWatchLater: (video: Video) => void;
  onToggleReadLater?: (video: Video) => void;
  watchLaterIds?: string[];
  readLaterIds?: string[];
  onToggleSubscribe?: (channelId: string) => void;
  onUpdateChannel?: (updated: Partial<Channel>) => void;
  onOpenUpload?: (type: 'video' | 'short') => void;
  onEditVideo?: (video: Video) => void;
  onDeleteVideo?: (videoId: string) => void;
  onPublishVideo?: (video: Video) => void;
  onBulkDeleteVideos?: (videoIds: string[]) => void;
  onBulkPublishVideos?: (videos: Video[]) => void;
  onOpenSubscribeChannels?: () => void;
  onResetChannels?: () => void;
  onNavigate?: (section: string) => void;
  onOpenLocationPopup?: (location?: string) => void;
  isPreviewMode?: boolean;
  onTogglePreviewMode?: () => void;
  setIsPreviewMode?: React.Dispatch<React.SetStateAction<boolean>>;
  onSignOut?: () => void;
  historyVideos?: Video[];
  onClearHistory?: () => void;
}

interface CommunityPost {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  timeAgo: string;
  content: string;
  likes: number;
  isLiked?: boolean;
  imageUrl?: string;
  tags?: string[];
  topic?: 'Discussion' | 'Poll' | 'Update' | 'Media';
  poll?: {
    question: string;
    options: { text: string; votes: number }[];
    totalVotes: number;
    userVote?: number;
  };
  comments: {
    id: string;
    author: string;
    avatar: string;
    text: string;
    timeAgo: string;
  }[];
}

const COMMUNITY_TAG_OPTIONS = ['Breaking', 'Update', 'BehindTheScenes', 'Investigation', 'Editorial', 'SpecialReport'];

const PRESET_POST_IMAGES = [
  { label: 'Studio Setup', url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80' },
  { label: 'Press Conference', url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=80' },
  { label: 'Field Reporting', url: 'https://images.unsplash.com/photo-1495020689067-958852a7765e?w=800&auto=format&fit=crop&q=80' },
  { label: 'News Broadcast', url: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80' },
];

export const ChannelPage: React.FC<ChannelPageProps> = ({
  channel,
  channels = [],
  allVideos = [],
  allShorts = [],
  channelVideos,
  myVideos,
  channelShorts,
  playlists = [],
  initialTab = 'videos',
  tickerNewsItems,
  onUpdateTickerNewsItems,
  tickerSpeed = 95,
  currentUser,
  currentUserRole,
  onSignInWithGoogle,
  onSelectVideo,
  onPlayPlaylist,
  onOpenCreatePlaylist,
  onCreatePlaylist,
  onSelectChannel,
  onOpenJoinChannel,
  onToggleWatchLater,
  watchLaterIds = [],
  onToggleSubscribe,
  onUpdateChannel,
  onOpenUpload,
  onEditVideo,
  onDeleteVideo,
  onPublishVideo,
  onBulkDeleteVideos,
  onBulkPublishVideos,
  onOpenSubscribeChannels,
  onResetChannels,
  onNavigate,
  onOpenLocationPopup,
  isPreviewMode,
  onTogglePreviewMode,
  setIsPreviewMode,
  onSignOut,
  historyVideos = [],
  onClearHistory,
}) => {
  const isAdmin = currentUserRole === 'chief_admin' || currentUserRole === 'admin';
  const [isAdminEditModalOpen, setIsAdminEditModalOpen] = useState(false);

  // User's home channel helper (Tadepalligudem / West Godavari)
  const isWestGodavari = Boolean(
    channel &&
      (channel.name?.toLowerCase() === 'west godavari' ||
        channel.name?.toLowerCase() === 'tadepalligudem' ||
        channel.id === 'ch-district-westgodavari' ||
        channel.id === 'ch-home')
  );

  const channelState =
    channel.locationInfo?.state ||
    (isWestGodavari ? 'Andhra Pradesh' : undefined);

  // All channels are community channels: anyone who has joined the channel community can post videos
  const isJoinedMember = Boolean(channel?.isJoined);
  const isOwnerOrHome = Boolean(
    channel &&
      (channel.isJoined ||
        channel.channelType === 'home' ||
        channel.id === 'ch-home' ||
        channel.isOwner ||
        channel.isCreatedByUser)
  );
  const isSubscribedChannel = Boolean(channel?.isSubscribed && !isJoinedMember && !isOwnerOrHome);

  // Posting videos & community updates is permitted for anyone joined in this channel's community (or admin)
  const canUploadToThisChannel = Boolean(
    isJoinedMember || isOwnerOrHome || isAdmin
  );

  // Video View Mode state (Line View vs Grid View, Date-Wise grouping, and Editing)
  const [videoViewMode, setVideoViewMode] = useState<'line' | 'grid'>('line');
  const [isDateWiseGrouped, setIsDateWiseGrouped] = useState<boolean>(true);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);

  // Channel Playlists State
  const [localPlaylists, setLocalPlaylists] = useState<Playlist[]>(() => {
    try {
      const saved = localStorage.getItem(`videx_channel_playlists_${channel.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}

    if (playlists && playlists.length > 0) return playlists;

    return [
      {
        id: `pl-${channel.id}-featured`,
        title: `${channel.name} Special Bulletins`,
        description: `Curated press briefings, investigative reports, and prime coverage series by ${channel.name}.`,
        thumbnailUrl: channel.bannerUrl || channel.avatarUrl || channel.avatar || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
        videoIds: channelVideos.slice(0, 5).map((v) => v.id),
        updatedAt: 'Recently updated',
        isPrivate: false,
      },
      {
        id: `pl-${channel.id}-highlights`,
        title: `Prime Debate Highlights`,
        description: `Top key takeaways and live debates broadcasted by ${channel.name}.`,
        thumbnailUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop&q=80',
        videoIds: channelVideos.slice(2, 6).map((v) => v.id),
        updatedAt: '1 day ago',
        isPrivate: false,
      },
    ];
  });

  // Modal State for Editing / Creating Playlist with Custom Thumbnail Cover
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [playlistFormTitle, setPlaylistFormTitle] = useState('');
  const [playlistFormDescription, setPlaylistFormDescription] = useState('');
  const [playlistFormThumbnail, setPlaylistFormThumbnail] = useState('');
  const [playlistFormIsPrivate, setPlaylistFormIsPrivate] = useState(false);
  const [playlistSuccessMsg, setPlaylistSuccessMsg] = useState('');

  const handleOpenCreatePlaylist = () => {
    setEditingPlaylist(null);
    setPlaylistFormTitle('');
    setPlaylistFormDescription('');
    setPlaylistFormThumbnail(channel.bannerUrl || channel.avatarUrl || channel.avatar || '');
    setPlaylistFormIsPrivate(false);
    setIsCreatePlaylistOpen(true);
  };

  const handleOpenEditPlaylist = (pl: Playlist) => {
    setEditingPlaylist(pl);
    setPlaylistFormTitle(pl.title);
    setPlaylistFormDescription(pl.description || '');
    setPlaylistFormThumbnail(pl.thumbnailUrl || '');
    setPlaylistFormIsPrivate(pl.isPrivate || false);
    setIsCreatePlaylistOpen(true);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPlaylistFormThumbnail(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSavePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playlistFormTitle.trim()) return;

    let updated: Playlist[];
    if (editingPlaylist) {
      updated = localPlaylists.map((pl) =>
        pl.id === editingPlaylist.id
          ? {
              ...pl,
              title: playlistFormTitle.trim(),
              description: playlistFormDescription.trim(),
              thumbnailUrl: playlistFormThumbnail.trim() || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
              isPrivate: playlistFormIsPrivate,
              updatedAt: 'Just now',
            }
          : pl
      );
      setPlaylistSuccessMsg(`Playlist "${playlistFormTitle}" updated with new cover thumbnail!`);
    } else {
      const newPl: Playlist = {
        id: `pl-${Date.now()}`,
        title: playlistFormTitle.trim(),
        description: playlistFormDescription.trim() || 'Custom channel playlist series',
        thumbnailUrl: playlistFormThumbnail.trim() || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
        videoIds: channelVideos.slice(0, 3).map((v) => v.id),
        updatedAt: 'Just now',
        isPrivate: playlistFormIsPrivate,
      };
      updated = [newPl, ...localPlaylists];
      setPlaylistSuccessMsg(`New Playlist "${playlistFormTitle}" created!`);
    }

    setLocalPlaylists(updated);
    try {
      localStorage.setItem(`videx_channel_playlists_${channel.id}`, JSON.stringify(updated));
    } catch (e) {}

    setIsCreatePlaylistOpen(false);
    setTimeout(() => setPlaylistSuccessMsg(''), 4000);
  };

  const handleDeletePlaylist = (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to delete playlist "${title}"?`)) return;
    const updated = localPlaylists.filter((pl) => pl.id !== id);
    setLocalPlaylists(updated);
    try {
      localStorage.setItem(`videx_channel_playlists_${channel.id}`, JSON.stringify(updated));
    } catch (e) {}
    setPlaylistSuccessMsg(`Playlist "${title}" removed.`);
    setTimeout(() => setPlaylistSuccessMsg(''), 4000);
  };

  // Navigation tabs
  const effectiveInitialTab = initialTab || 'videos';
  const [activeTab, setActiveTab] = useState<
    'videos' | 'shorts' | 'playlists' | 'community' | 'events' | 'analytics' | 'history'
  >(effectiveInitialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // 30 Ticker News Placeholders State for Channel Page
  const [tickerPlaceholders, setTickerPlaceholders] = useState<BreakingNewsItem[]>(() => {
    const source = (tickerNewsItems && tickerNewsItems.length > 0) ? tickerNewsItems : BREAKING_NEWS_ITEMS;
    if (source.length >= 30) return source.slice(0, 30);
    const padded = [...source];
    for (let i = source.length; i < 30; i++) {
      const fallback = BREAKING_NEWS_ITEMS[i % BREAKING_NEWS_ITEMS.length];
      padded.push({
        ...fallback,
        id: `news-${String(i + 1).padStart(2, '0')}-slot`,
      });
    }
    return padded;
  });

  // Sync if prop updates
  useEffect(() => {
    if (tickerNewsItems && tickerNewsItems.length > 0) {
      if (tickerNewsItems.length >= 30) {
        setTickerPlaceholders(tickerNewsItems.slice(0, 30));
      } else {
        const padded = [...tickerNewsItems];
        for (let i = tickerNewsItems.length; i < 30; i++) {
          padded.push(BREAKING_NEWS_ITEMS[i % BREAKING_NEWS_ITEMS.length]);
        }
        setTickerPlaceholders(padded);
      }
    }
  }, [tickerNewsItems]);

  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
  const [editSlotHeadline, setEditSlotHeadline] = useState('');
  const [editSlotCategory, setEditSlotCategory] = useState('');
  const [editSlotTimestamp, setEditSlotTimestamp] = useState('');
  const [editSlotUrgency, setEditSlotUrgency] = useState<'critical' | 'trending' | 'normal'>('normal');
  const [tickerSearchQuery, setTickerSearchQuery] = useState('');
  const [tickerCategoryFilter, setTickerCategoryFilter] = useState('All');
  const [tickerSuccessMsg, setTickerSuccessMsg] = useState('');

  const handleOpenEditSlot = (index: number) => {
    const item = tickerPlaceholders[index];
    if (!item) return;
    setEditingSlotIndex(index);
    setEditSlotHeadline(item.headline);
    setEditSlotCategory(item.category || 'General');
    setEditSlotTimestamp(item.timestamp || 'Just now');
    setEditSlotUrgency((item.urgency as any) || 'normal');
  };

  const handleSaveSlot = () => {
    if (editingSlotIndex === null) return;
    const next = [...tickerPlaceholders];
    next[editingSlotIndex] = {
      ...next[editingSlotIndex],
      headline: editSlotHeadline.trim() || next[editingSlotIndex].headline,
      category: editSlotCategory.trim() || 'General',
      timestamp: editSlotTimestamp.trim() || 'Just now',
      urgency: editSlotUrgency,
    };
    setTickerPlaceholders(next);
    onUpdateTickerNewsItems?.(next);
    try {
      const stored = localStorage.getItem('videx_global_app_settings');
      const parsed = stored ? JSON.parse(stored) : {};
      parsed.customAnnouncements = next;
      localStorage.setItem('videx_global_app_settings', JSON.stringify(parsed));
      window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: parsed }));
    } catch (e) {}
    setEditingSlotIndex(null);
    setTickerSuccessMsg(`Placeholder Slot #${String(editingSlotIndex + 1).padStart(2, '0')} saved and live in ticker!`);
    setTimeout(() => setTickerSuccessMsg(''), 4000);
  };

  const handleResetTo30Defaults = () => {
    const defaults = BREAKING_NEWS_ITEMS.slice(0, 30);
    setTickerPlaceholders(defaults);
    onUpdateTickerNewsItems?.(defaults);
    try {
      const stored = localStorage.getItem('videx_global_app_settings');
      const parsed = stored ? JSON.parse(stored) : {};
      parsed.customAnnouncements = defaults;
      localStorage.setItem('videx_global_app_settings', JSON.stringify(parsed));
      window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: parsed }));
    } catch (e) {}
    setTickerSuccessMsg('All 30 placeholders successfully reset to default verified headlines.');
    setTimeout(() => setTickerSuccessMsg(''), 4000);
  };

  const filteredPlaceholders = useMemo(() => {
    return tickerPlaceholders
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => {
        if (tickerCategoryFilter !== 'All' && item.category?.toLowerCase() !== tickerCategoryFilter.toLowerCase()) {
          return false;
        }
        if (tickerSearchQuery.trim()) {
          const q = tickerSearchQuery.toLowerCase();
          const matchHeadline = item.headline.toLowerCase().includes(q);
          const matchCat = (item.category || '').toLowerCase().includes(q);
          return matchHeadline || matchCat;
        }
        return true;
      });
  }, [tickerPlaceholders, tickerCategoryFilter, tickerSearchQuery]);

  // Video filtering & sorting state
  const [videoSortOption, setVideoSortOption] = useState<'latest' | 'popular' | 'oldest'>('latest');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const [stateFilter, setStateFilter] = useState<string>('all');

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) {
        setShowSortDropdown(false);
      }
    };
    if (showSortDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSortDropdown]);

  const sortLabels: Record<'latest' | 'popular' | 'oldest', string> = {
    latest: 'Latest',
    popular: 'Popular',
    oldest: 'Oldest',
  };

  // Banner picker modal state
  const [isBannerPickerOpen, setIsBannerPickerOpen] = useState(false);
  const [selectedBannerCategory, setSelectedBannerCategory] = useState<string>('All');
  const [bannerSearchQuery, setBannerSearchQuery] = useState('');
  const [customBannerInput, setCustomBannerInput] = useState('');
  const [bannerToastMessage, setBannerToastMessage] = useState<string | null>(null);


  // Banner preview mode state (synced with parent isPreviewMode or local state)
  const [localBannerPreviewMode, setLocalBannerPreviewMode] = useState(false);
  const effectivePreviewMode = isPreviewMode !== undefined ? isPreviewMode : localBannerPreviewMode;

  const handleTogglePreviewMode = () => {
    if (onTogglePreviewMode) {
      onTogglePreviewMode();
    } else if (setIsPreviewMode) {
      setIsPreviewMode((prev) => !prev);
    } else {
      setLocalBannerPreviewMode((prev) => !prev);
    }
  };

  // Original default banner for the channel
  const defaultChannelBanner = useMemo(() => {
    const orig = INITIAL_CHANNELS.find((c: Channel) => c.id === channel.id);
    return orig?.bannerUrl || channel.bannerUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80';
  }, [channel.id, channel.bannerUrl]);

  // Default starter activated banners for the channel (channel default + 9 stock themes = 10 banners)
  const defaultActivatedBanners = useMemo(() => {
    const stockUrls = CHANNEL_100_BANNERS.slice(0, 9).map((b) => b.url);
    return Array.from(new Set([defaultChannelBanner, ...stockUrls]));
  }, [defaultChannelBanner]);

  // Activated banners list for 1-minute serial rotation (synced with localStorage)
  const [activatedBannerUrls, setActivatedBannerUrls] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_activated_banners_${channel.id}`);
      if (saved) {
        try {
          const list: string[] = JSON.parse(saved);
          if (Array.isArray(list) && list.length > 0) return list;
        } catch {}
      }
    }
    const stockUrls = CHANNEL_100_BANNERS.slice(0, 9).map((b) => b.url);
    return Array.from(new Set([defaultChannelBanner, ...stockUrls]));
  });

  const [pendingActivatedUrls, setPendingActivatedUrls] = useState<string[]>(activatedBannerUrls);

  // Sync activated banners when channel ID changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_activated_banners_${channel.id}`);
      if (saved) {
        try {
          const list: string[] = JSON.parse(saved);
          if (Array.isArray(list) && list.length > 0) {
            setActivatedBannerUrls(list);
            setPendingActivatedUrls(list);
            return;
          }
        } catch {}
      }
    }
    setActivatedBannerUrls(defaultActivatedBanners);
    setPendingActivatedUrls(defaultActivatedBanners);
  }, [channel.id, defaultActivatedBanners]);

  useEffect(() => {
    if (isBannerPickerOpen) {
      setPendingActivatedUrls(activatedBannerUrls);
    }
  }, [isBannerPickerOpen, activatedBannerUrls]);

  // Current active banner URL with deterministic 1-minute wall-clock rotation (resumes based on current minute)
  const [currentBannerUrl, setCurrentBannerUrl] = useState<string>(() => {
    const list = activatedBannerUrls.length > 0 ? activatedBannerUrls : defaultActivatedBanners;
    const ROTATION_1M_MS = 60000;
    const slotIndex = Math.floor(Date.now() / ROTATION_1M_MS) % list.length;
    return list[slotIndex] || defaultChannelBanner;
  });

  const [bannerDimensions, setBannerDimensions] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setBannerDimensions(null);
  }, [currentBannerUrl]);

  // Current time state (updates every 1000ms)
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  // Banner Opacity state for this channel (synced with localStorage)
  const [bannerOpacity, setBannerOpacity] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_channel_banner_opacity_${channel.id}`);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) return parsed;
      }
    }
    return 100;
  });

  // Banner Fit Mode state ('cover', 'contain', 'fill')
  const [bannerFitMode, setBannerFitMode] = useState<'cover' | 'contain' | 'fill'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_channel_banner_fit_${channel.id}`);
      if (saved === 'cover' || saved === 'contain' || saved === 'fill') return saved;
    }
    return 'cover';
  });

  const handleBannerFitChange = (mode: 'cover' | 'contain' | 'fill') => {
    setBannerFitMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_channel_banner_fit_${channel.id}`, mode);
    }
  };

  // Banner Height Mode state ('compact', 'standard', 'cinematic', 'tall', 'fullscreen')
  const [bannerHeightMode, setBannerHeightMode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_channel_banner_height_${channel.id}`);
      if (saved) return saved;
    }
    return 'standard';
  });

  const handleBannerHeightChange = (mode: string) => {
    setBannerHeightMode(mode);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_channel_banner_height_${channel.id}`, mode);
    }
  };

  // Custom uploaded/added banners for this channel (synced with localStorage, max 100 total)
  const [channelCustomBanners, setChannelCustomBanners] = useState<ChannelBannerItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`videx_channel_custom_banners_${channel.id}`);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  // Combined banners list including custom uploads, channel-managed sponsored ads (up to 100), and stock themes
  const allChannelBanners = useMemo(() => {
    const sponsoredPlaceholders: ChannelBannerItem[] = getStoredChannelSponsoredAds(channel.id).map((ad, idx) => ({
      id: 9000 + idx,
      title: `${ad.advertiser}: ${ad.title}`,
      category: 'Channel Ads (Max 100)',
      url: ad.imageUrl,
    }));
    const combined = [...channelCustomBanners, ...sponsoredPlaceholders, ...CHANNEL_100_BANNERS];
    return combined;
  }, [channelCustomBanners, channel.id]);

  const addNewBannerAsFirst = (url: string, title?: string) => {
    const newItem: ChannelBannerItem = {
      id: Date.now(),
      title: title || `Uploaded Banner ${channelCustomBanners.length + 1}`,
      category: 'Newsroom & Studio',
      url,
    };
    const updated = [newItem, ...channelCustomBanners].slice(0, 100);
    setChannelCustomBanners(updated);
    // Also place at the front of activated rotation queue
    const updatedActivated = [url, ...activatedBannerUrls.filter((u) => u !== url)].slice(0, 50);
    setActivatedBannerUrls(updatedActivated);
    setPendingActivatedUrls(updatedActivated);
    setCurrentBannerUrl(url);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_channel_custom_banners_${channel.id}`, JSON.stringify(updated));
      localStorage.setItem(`videx_activated_banners_${channel.id}`, JSON.stringify(updatedActivated));
      localStorage.setItem(`videx_channel_banner_${channel.id}`, url);
    }
  };

  // Sync styling from localStorage when channel changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedOpacity = localStorage.getItem(`videx_channel_banner_opacity_${channel.id}`);
      if (savedOpacity) {
        const parsed = parseInt(savedOpacity, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) {
          setBannerOpacity(parsed);
        }
      }
      const savedFit = localStorage.getItem(`videx_channel_banner_fit_${channel.id}`);
      if (savedFit === 'cover' || savedFit === 'contain' || savedFit === 'fill') {
        setBannerFitMode(savedFit);
      }
      const savedHeight = localStorage.getItem(`videx_channel_banner_height_${channel.id}`);
      if (savedHeight) {
        setBannerHeightMode(savedHeight);
      }
    }
  }, [channel.id]);

  const handleToggleActivateBanner = (url: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOwnerOrHome && !isAdmin) return;
    if (pendingActivatedUrls.includes(url)) {
      if (pendingActivatedUrls.length <= 1) {
        alert('At least 1 banner must remain activated for the rotation.');
        return;
      }
      setPendingActivatedUrls(pendingActivatedUrls.filter((u) => u !== url));
    } else {
      if (pendingActivatedUrls.length >= 50) {
        alert('Maximum 50 banners can be activated at one time.');
        return;
      }
      setPendingActivatedUrls([...pendingActivatedUrls, url]);
    }
  };

  const handleSaveActivatedBanners = () => {
    if (pendingActivatedUrls.length === 0) {
      alert('Please activate at least 1 banner for rotation.');
      return;
    }
    setActivatedBannerUrls(pendingActivatedUrls);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_activated_banners_${channel.id}`, JSON.stringify(pendingActivatedUrls));
      localStorage.removeItem(`videx_channel_banner_manual_${channel.id}`);
    }
    // Set immediate current banner based on current minute slot
    const slotIndex = Math.floor(Date.now() / 60000) % pendingActivatedUrls.length;
    if (pendingActivatedUrls[slotIndex]) {
      setCurrentBannerUrl(pendingActivatedUrls[slotIndex]);
    }
    setIsBannerPickerOpen(false);
    setBannerToastMessage(`✓ Saved! Playing ${pendingActivatedUrls.length} activated banners in 1-minute rotation.`);
    setTimeout(() => setBannerToastMessage(null), 3000);
  };

  const handleRotateToNextNow = () => {
    if (activatedBannerUrls.length === 0) return;
    const now = Date.now();
    const currentSlot = Math.floor(now / 60000) % activatedBannerUrls.length;
    const nextSlot = (currentSlot + 1) % activatedBannerUrls.length;
    const nextUrl = activatedBannerUrls[nextSlot];
    if (nextUrl) {
      setCurrentBannerUrl(nextUrl);
      setBannerToastMessage(`Switched to banner #${nextSlot + 1} of ${activatedBannerUrls.length}`);
      setTimeout(() => setBannerToastMessage(null), 2500);
    }
  };

  // 1-Minute Deterministic Serial Rotation Engine
  // Always resumes from current minute slot (e.g. 2:32 PM = Banner 1, 2:33 PM = Banner 2)
  // Loops back to beginning after all activated banners have been displayed
  useEffect(() => {
    const list = activatedBannerUrls.length > 0 ? activatedBannerUrls : defaultActivatedBanners;
    if (list.length === 0) return;

    const ROTATION_1M_MS = 60000; // 1 minute = 60,000ms

    const syncRotation = () => {
      const now = Date.now();
      // Deterministic clock-aligned slot strictly aligned with global wall-clock minutes
      const slotIndex = Math.floor(now / ROTATION_1M_MS) % list.length;
      const targetUrl = list[slotIndex];
      if (targetUrl) {
        setCurrentBannerUrl((prev) => (prev !== targetUrl ? targetUrl : prev));
      }
    };

    // Immediate sync on effect run
    syncRotation();

    // Check periodically for exact :00 transition of every minute
    const intervalId = setInterval(syncRotation, 1000);

    // Listen to manual rotate broadcast from Admin or Settings
    const handleBroadcastRotate = (e: Event) => {
      const customEvent = e as CustomEvent<{ banner: { url: string }; index: number }>;
      if (customEvent.detail?.banner?.url) {
        setCurrentBannerUrl(customEvent.detail.banner.url);
      }
    };
    window.addEventListener('videx-channel-banner-rotate-1m', handleBroadcastRotate);

    const handleBroadcastBannerChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ channelId?: string; bannerUrl: string }>;
      if (customEvent.detail?.bannerUrl) {
        if (!customEvent.detail.channelId || customEvent.detail.channelId === channel.id) {
          setCurrentBannerUrl(customEvent.detail.bannerUrl);
        }
      }
    };
    window.addEventListener('videx-channel-banner-changed', handleBroadcastBannerChange);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('videx-channel-banner-rotate-1m', handleBroadcastRotate);
      window.removeEventListener('videx-channel-banner-changed', handleBroadcastBannerChange);
    };
  }, [activatedBannerUrls, defaultActivatedBanners, channel.id]);


  const handleOpacityChange = (val: number) => {
    if (!isOwnerOrHome) return;
    setBannerOpacity(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_channel_banner_opacity_${channel.id}`, val.toString());
    }
  };

  const handleSelectStockBanner = (bannerUrl: string) => {
    if (!isOwnerOrHome && !isAdmin) return;
    setCurrentBannerUrl(bannerUrl);
    // Place this banner at top of activated banners queue so it starts rotating from it
    const updated = [bannerUrl, ...activatedBannerUrls.filter((u) => u !== bannerUrl)].slice(0, 50);
    setActivatedBannerUrls(updated);
    setPendingActivatedUrls(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_activated_banners_${channel.id}`, JSON.stringify(updated));
      localStorage.setItem(`videx_channel_banner_${channel.id}`, bannerUrl);
      localStorage.removeItem(`videx_channel_banner_manual_${channel.id}`);
    }
    onUpdateChannel?.({ bannerUrl });
    setIsBannerPickerOpen(false);
    setBannerToastMessage('Channel background set & placed at top of 1-minute rotation queue!');
    setTimeout(() => setBannerToastMessage(null), 3000);
  };

  const handleResetBannerToDefault = () => {
    if (!isOwnerOrHome && !isAdmin) return;
    setActivatedBannerUrls(defaultActivatedBanners);
    setPendingActivatedUrls(defaultActivatedBanners);
    setCurrentBannerUrl(defaultChannelBanner);
    setBannerOpacity(100);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_activated_banners_${channel.id}`, JSON.stringify(defaultActivatedBanners));
      localStorage.removeItem(`videx_channel_banner_${channel.id}`);
      localStorage.removeItem(`videx_channel_banner_manual_${channel.id}`);
      localStorage.removeItem(`videx_channel_banner_opacity_${channel.id}`);
    }
    onUpdateChannel?.({ bannerUrl: defaultChannelBanner });
    setBannerToastMessage('Banner reset. Default 10-banner 1-minute auto-rotation active.');
    setTimeout(() => setBannerToastMessage(null), 3000);
  };

  const handleChannelBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isOwnerOrHome && !isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Image file is too large (max 5MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      addNewBannerAsFirst(dataUrl, file.name.replace(/\.[^/.]+$/, ''));
      setCurrentBannerUrl(dataUrl);
      if (typeof window !== 'undefined') {
        localStorage.setItem(`videx_channel_banner_${channel.id}`, dataUrl);
        localStorage.setItem(`videx_channel_banner_manual_${channel.id}`, 'true');
      }
      onUpdateChannel?.({ bannerUrl: dataUrl });
      setIsBannerPickerOpen(false);
      setBannerToastMessage('Uploaded banner added as new 1st banner!');
      setTimeout(() => setBannerToastMessage(null), 3000);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Pinned Video State for this channel (synced with localStorage & channel prop)
  // Pinned Video IDs State for this channel (synced with localStorage & channel prop, up to 10 videos)
  const [pinnedVideoIds, setPinnedVideoIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`videx_pinned_videos_${channel.id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
        const oldSaved = localStorage.getItem(`videx_pinned_video_${channel.id}`);
        if (oldSaved) return [oldSaved];
      } catch (e) {}
    }
    if (channel.pinnedVideoIds && Array.isArray(channel.pinnedVideoIds)) {
      return channel.pinnedVideoIds;
    }
    if (channel.pinnedVideoId) {
      return [channel.pinnedVideoId];
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`videx_pinned_videos_${channel.id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setPinnedVideoIds(parsed);
            return;
          }
        }
        const oldSaved = localStorage.getItem(`videx_pinned_video_${channel.id}`);
        if (oldSaved) {
          setPinnedVideoIds([oldSaved]);
          return;
        }
      } catch (e) {}
    }
    if (channel.pinnedVideoIds && Array.isArray(channel.pinnedVideoIds)) {
      setPinnedVideoIds(channel.pinnedVideoIds);
    } else if (channel.pinnedVideoId) {
      setPinnedVideoIds([channel.pinnedVideoId]);
    } else {
      setPinnedVideoIds([]);
    }
  }, [channel.id, channel.pinnedVideoIds, channel.pinnedVideoId]);

  const handleTogglePinVideo = (video: Video) => {
    let nextIds = [...pinnedVideoIds];
    const isAlreadyPinned = nextIds.includes(video.id);

    if (isAlreadyPinned) {
      nextIds = nextIds.filter((id) => id !== video.id);
      setBannerToastMessage('Video unpinned from channel top.');
    } else {
      if (nextIds.length >= 10) {
        setBannerToastMessage('Maximum 10 videos can be pinned to channel top.');
        setTimeout(() => setBannerToastMessage(null), 3000);
        return;
      }
      nextIds.unshift(video.id);
      setBannerToastMessage(`Pinned "${video.title.slice(0, 32)}${video.title.length > 32 ? '...' : ''}" to channel top! (${nextIds.length}/10)`);
    }

    setPinnedVideoIds(nextIds);
    if (typeof window !== 'undefined') {
      localStorage.setItem(`videx_pinned_videos_${channel.id}`, JSON.stringify(nextIds));
      if (nextIds.length > 0) {
        localStorage.setItem(`videx_pinned_video_${channel.id}`, nextIds[0]);
      } else {
        localStorage.removeItem(`videx_pinned_video_${channel.id}`);
      }
    }
    onUpdateChannel?.({ 
      pinnedVideoIds: nextIds,
      pinnedVideoId: nextIds[0] || undefined 
    });
    setTimeout(() => setBannerToastMessage(null), 3000);
  };

  // Local user profile state synced with localStorage & currentUser
  const [localProfileName, setLocalProfileName] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('videx_user_name') || '') : ''
  );
  const [localProfileEmail, setLocalProfileEmail] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('videx_user_email') || localStorage.getItem('videx_user_gmail') || '') : ''
  );
  const [localProfileAvatar, setLocalProfileAvatar] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('videx_user_avatar') || '') : ''
  );
  const [localProfileHandle, setLocalProfileHandle] = useState(() =>
    typeof window !== 'undefined' ? (localStorage.getItem('videx_user_handle') || '') : ''
  );

  useEffect(() => {
    const handleProfileSync = () => {
      if (typeof window === 'undefined') return;
      setLocalProfileName(localStorage.getItem('videx_user_name') || '');
      setLocalProfileEmail(localStorage.getItem('videx_user_email') || localStorage.getItem('videx_user_gmail') || '');
      setLocalProfileAvatar(localStorage.getItem('videx_user_avatar') || '');
      setLocalProfileHandle(localStorage.getItem('videx_user_handle') || '');
    };
    window.addEventListener('videx_user_profile_updated', handleProfileSync);
    return () => {
      window.removeEventListener('videx_user_profile_updated', handleProfileSync);
    };
  }, []);

  // Share feedback toast
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  // Community state
  const [communityTopicFilter, setCommunityTopicFilter] = useState('all');
  const [postType, setPostType] = useState<'update' | 'poll' | 'media'>('update');
  const [showPostPreview, setShowPostPreview] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newPostText, setNewPostText] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [postImageUrl, setPostImageUrl] = useState('');
  const [postSuccessToast, setPostSuccessToast] = useState<string | null>(null);
  const [expandedCommentsMap, setExpandedCommentsMap] = useState<Record<string, boolean>>({});
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  // Initial mock community posts
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() => [
    {
      id: 'post-1',
      author: channel?.name || 'Editorial Desk',
      handle: channel?.handle || '@newsdesk',
      avatar: channel?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      timeAgo: '2 hours ago',
      content: 'Welcome to our official channel page! We are preparing an in-depth investigative video report on national infrastructure and green energy transitions. What aspect would you like us to cover most?',
      likes: 34,
      isLiked: false,
      tags: ['SpecialReport', 'Editorial'],
      topic: 'Poll',
      poll: {
        question: 'Which sector deserves primary investigative focus next?',
        options: [
          { text: 'High-speed Rail & Connectivity', votes: 48 },
          { text: 'Solar & Renewable Power Grid', votes: 62 },
          { text: 'Port Logistics & Cargo Modernization', votes: 19 },
          { text: 'Rural Broadband Penetration', votes: 27 },
        ],
        totalVotes: 156,
      },
      comments: [
        {
          id: 'c-1',
          author: 'Siddharth R.',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
          text: 'Great initiative! Looking forward to the breakdown on the renewable grid.',
          timeAgo: '1 hour ago',
        },
      ],
    },
    {
      id: 'post-2',
      author: channel?.name || 'Editorial Desk',
      handle: channel?.handle || '@newsdesk',
      avatar: channel?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      timeAgo: '1 day ago',
      content: 'Our field reporters are live from the ground across all districts. Check out our scheduled live events tab for upcoming roundtables and press conferences.',
      likes: 58,
      isLiked: false,
      imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
      tags: ['Update', 'Breaking'],
      topic: 'Media',
      comments: [],
    },
  ]);

  if (!channel) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-8 text-center text-zinc-900 dark:text-zinc-100">
        <div className="w-16 h-16 rounded-3xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400 mb-4">
          <Tv className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold mb-2">No Channel Selected</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mb-6">
          No channel is currently active. You can reset to default channels or create a new channel.
        </p>
        <button
          onClick={onResetChannels}
          className="px-5 py-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Reset Channels
        </button>
      </div>
    );
  }

  // 1b. MY SHORTS: The shorts uploaded by me on my channel / User Profile
  const myUserUploadedShorts = useMemo(() => {
    const sourceShorts = allShorts && allShorts.length > 0 ? allShorts : INITIAL_SHORTS;
    return getMyShorts(sourceShorts, channel.id, currentUser);
  }, [allShorts, channel.id, currentUser]);

  // 2b. CHANNEL SHORTS: Real shorts + localized sample shorts so every channel has content
  const thisChannelShorts = useMemo(() => {
    const sourceShorts = allShorts && allShorts.length > 0 ? allShorts : INITIAL_SHORTS;
    const computed = getChannelShorts(sourceShorts, channel.id, channel);

    let merged = computed;
    if (channelShorts && channelShorts.length > 0) {
      const map = new Map<string, ShortVideo>();
      channelShorts.forEach((s) => {
        if (s && s.id) map.set(s.id, s);
      });
      computed.forEach((s) => {
        if (s && s.id) map.set(s.id, s);
      });
      merged = Array.from(map.values());
    }

    return mergeChannelShortsWithSamples(merged, channel, 6);
  }, [channelShorts, allShorts, channel]);

  // 1. MY VIDEOS: the videos uploaded by me in My Channel
  const effectiveMyVideos = useMemo(() => {
    if (myVideos !== undefined && myVideos.length > 0) return myVideos;
    return getMyVideos(allVideos, channel.id, currentUser, watchLaterIds);
  }, [myVideos, allVideos, channel.id, currentUser, watchLaterIds]);

  const myLongFormVideos = useMemo(() => {
    return effectiveMyVideos.filter((v) => !isShortVideo(v));
  }, [effectiveMyVideos]);

  // 2. CHANNEL VIDEOS: Real videos + localized sample videos so every channel has content
  const effectiveChannelVideos = useMemo(() => {
    const real = (channelVideos && channelVideos.length > 0)
      ? channelVideos
      : getChannelVideos(allVideos, channel.id);
    return mergeChannelVideosWithSamples(real, channel, 6);
  }, [channelVideos, allVideos, channel]);

  const channelLongFormVideos = useMemo(() => {
    return effectiveChannelVideos.filter((v) => !isShortVideo(v));
  }, [effectiveChannelVideos]);

  // Alias for backward compatibility in subcomponents
  const longFormVideos = channelLongFormVideos;

  // Extract available states for filtering
  const availableStates = useMemo(() => {
    const states = new Set<string>();
    channelLongFormVideos.forEach((v) => {
      if (v.locationInfo?.state) states.add(v.locationInfo.state);
    });
    if (channel.locationInfo?.state) states.add(channel.locationInfo.state);
    return Array.from(states);
  }, [channelLongFormVideos, channel.locationInfo]);

  // Filtered and sorted videos for the Channel Videos tab
  const filteredAndSortedVideos = useMemo(() => {
    let result = [...channelLongFormVideos];

    if (stateFilter !== 'all') {
      result = result.filter((v) => v.locationInfo?.state === stateFilter);
    }

    if (videoSortOption === 'latest') {
      result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else if (videoSortOption === 'popular') {
      const getVCount = (v: Video) => typeof v.views === 'number' ? v.views : (v.viewsCount || parseInt(String(v.views || 0).replace(/[^0-9]/g, ''), 10) || 0);
      result.sort((a, b) => getVCount(b) - getVCount(a));
    } else if (videoSortOption === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
    }

    // Always keep pinned videos at the very top in order of pinning
    if (pinnedVideoIds.length > 0) {
      const pinnedItems: Video[] = [];
      const remaining: Video[] = [];

      for (const v of result) {
        if (!pinnedVideoIds.includes(v.id)) {
          remaining.push(v);
        }
      }

      for (const pid of pinnedVideoIds) {
        let found = result.find((v) => v.id === pid);
        if (!found) {
          found = channelLongFormVideos.find((v) => v.id === pid);
        }
        if (found && !pinnedItems.some((pi) => pi.id === found!.id)) {
          pinnedItems.push(found);
        }
      }

      result = [...pinnedItems, ...remaining];
    }

    return result;
  }, [channelLongFormVideos, stateFilter, videoSortOption, pinnedVideoIds]);

  const pinnedVideos = useMemo(() => {
    return pinnedVideoIds
      .map((id) => channelLongFormVideos.find((v) => v.id === id))
      .filter(Boolean) as Video[];
  }, [channelLongFormVideos, pinnedVideoIds]);

  // Banner handling
  const activeBannerUrl =
    channel.bannerUrl ||
    'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1600&auto=format&fit=crop&q=80';

  const handleSelectBanner = (url: string) => {
    onUpdateChannel?.({ bannerUrl: url });
    setIsBannerPickerOpen(false);
  };

  const handleCustomBannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customBannerInput.trim()) {
      onUpdateChannel?.({ bannerUrl: customBannerInput.trim() });
      setCustomBannerInput('');
      setIsBannerPickerOpen(false);
    }
  };



  const handleDirectSocialShare = (platform: 'whatsapp' | 'twitter' | 'facebook' | 'telegram' | 'linkedin') => {
    // If the channel has a specific social media link configured, navigate to it instead of sharing.
    const customLink = channel.socialLinks ? (channel.socialLinks as Record<string, string | undefined>)[platform] : undefined;
    if (customLink) {
      window.open(customLink, '_blank');
      return;
    }

    const channelShareUrl = `${window.location.origin}/channel/${channel.id || 'ch-home'}`;
    const encUrl = encodeURIComponent(channelShareUrl);
    const channelTitle = `${channel.name} - Official Channel on Videx News`;
    const encTitle = encodeURIComponent(channelTitle);

    let targetUrl = '';
    switch (platform) {
      case 'whatsapp':
        targetUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${channelTitle}\n\n${channelShareUrl}`)}`;
        break;
      case 'twitter':
        targetUrl = `https://twitter.com/intent/tweet?url=${encUrl}&text=${encTitle}&via=VidexNews`;
        break;
      case 'facebook':
        targetUrl = `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
        break;
      case 'telegram':
        targetUrl = `https://t.me/share/url?url=${encUrl}&text=${encTitle}`;
        break;
      case 'linkedin':
        targetUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
        break;
    }

    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer,width=650,height=600');
    }
  };

  // User profile details resolution for channel header
  const activeUserEmail =
    channel.joinedEmail ||
    channel.joinedGmail ||
    (currentUser && !currentUser.isAnonymous ? currentUser.email : null) ||
    localProfileEmail ||
    (isOwnerOrHome ? 'gvksign@gmail.com' : 'admin@videxnews.com');

  let activeUserName =
    channel.joinedUserName ||
    (currentUser && !currentUser.isAnonymous ? currentUser.displayName : null) ||
    localProfileName ||
    (activeUserEmail ? activeUserEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Tadepalligudem');

  if (isOwnerOrHome && (activeUserName === 'West Godavari' || activeUserName === 'Tadepalligudem' || activeUserName === 'Gvksign' || activeUserName === 'GVK Sign' || activeUserName === 'Geddada Vijaykumar' || activeUserName === 'Username' || !activeUserName)) {
    activeUserName = 'Citizen Reporter';
  }

  const activeUserAvatar =
    localProfileAvatar ||
    currentUser?.photoURL ||
    channel.avatar ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";

  // Format dates: when user joined channel, and account activation
  const joinedDateFormatted = useMemo(() => {
    if (channel.joinedAt) return formatJoinedDate(channel.joinedAt);
    if (typeof window !== 'undefined') {
      const savedUserJoined = localStorage.getItem('videx_user_joined_date') || localStorage.getItem('videx_user_joined_at');
      if (savedUserJoined) return formatJoinedDate(savedUserJoined);
    }
    if (currentUser?.metadata?.creationTime) {
      return formatJoinedDate(currentUser.metadata.creationTime);
    }
    if (isOwnerOrHome || channel.isJoined) {
      return '14 Sep 2026';
    }
    if (channel.joinedDate) {
      return formatJoinedDate(channel.joinedDate);
    }
    return '14 Sep 2026';
  }, [channel.joinedAt, channel.isJoined, isOwnerOrHome, channel.joinedDate, currentUser]);

  // Community action handlers
  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim() && !pollQuestion.trim() && !postImageUrl.trim()) return;

    let newPoll: any = undefined;
    if (postType === 'poll' && pollQuestion.trim()) {
      const validOptions = pollOptions.filter((o) => o.trim().length > 0);
      if (validOptions.length >= 2) {
        newPoll = {
          question: pollQuestion.trim(),
          options: validOptions.map((text) => ({ text: text.trim(), votes: 0 })),
          totalVotes: 0,
        };
      }
    }

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: channel.name,
      handle: channel.handle || '@newsdesk',
      avatar: channel.avatar,
      timeAgo: 'Just now',
      content: newPostText.trim(),
      likes: 0,
      isLiked: false,
      imageUrl: postImageUrl.trim() || undefined,
      tags: selectedTags,
      topic: postType === 'poll' ? 'Poll' : postType === 'media' ? 'Media' : 'Update',
      poll: newPoll,
      comments: [],
    };

    setCommunityPosts([newPost, ...communityPosts]);
    setNewPostText('');
    setPollQuestion('');
    setPollOptions(['', '']);
    setPostImageUrl('');
    setSelectedTags([]);
    setShowPostPreview(false);
    setPostSuccessToast('Your community post is now live!');
    setTimeout(() => setPostSuccessToast(null), 4000);
  };

  const handleToggleLikePost = (postId: string) => {
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          const isLiked = !post.isLiked;
          return {
            ...post,
            isLiked,
            likes: isLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
          };
        }
        return post;
      })
    );
  };

  const handleVote = (postId: string, optionIndex: number) => {
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId && post.poll && post.poll.userVote === undefined) {
          const updatedOptions = post.poll.options.map((opt, i) =>
            i === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt
          );
          return {
            ...post,
            poll: {
              ...post.poll,
              options: updatedOptions,
              totalVotes: post.poll.totalVotes + 1,
              userVote: optionIndex,
            },
          };
        }
        return post;
      })
    );
  };

  const handleAddComment = (postId: string) => {
    const text = replyTextMap[postId];
    if (!text || !text.trim()) return;

    const newComment = {
      id: `c-${Date.now()}`,
      author: currentUser?.displayName || 'Community Viewer',
      avatar: currentUser?.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      text: text.trim(),
      timeAgo: 'Just now',
    };

    setCommunityPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...post.comments, newComment] }
          : post
      )
    );

    setReplyTextMap((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleDeletePost = (postId: string) => {
    setCommunityPosts((prev) => prev.filter((p) => p.id !== postId));
  };



  // Filtered community posts by category
  const filteredCommunityPosts = useMemo(() => {
    if (communityTopicFilter === 'all') return communityPosts;
    return communityPosts.filter((p) => p.topic === communityTopicFilter);
  }, [communityPosts, communityTopicFilter]);

  // Channel navigation tabs have been moved to the main sidebar navigation bar
  const navigationTabs: Array<{
    id: string;
    label: string;
    count?: number;
    icon?: React.ComponentType<{ className?: string }>;
    activeColor: string;
    inactiveColor: string;
  }> = [];

  return (
    <div className="w-full bg-white dark:bg-zinc-950 pb-6 pt-3 sm:pt-4 px-3 sm:px-4 space-y-4">


      {/* 1. CHANNEL BANNER CONTAINER */}
      <div
        id="channel-banner-container"
        className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-md select-none transition-all duration-300 ${
          bannerHeightMode === 'compact'
            ? 'h-36 sm:h-44 md:h-48'
            : bannerHeightMode === 'cinematic'
            ? 'h-52 sm:h-64 md:h-80'
            : bannerHeightMode === 'tall'
            ? 'h-60 sm:h-72 md:h-96'
            : bannerHeightMode === 'fullscreen'
            ? 'h-72 sm:h-96 md:h-[480px]'
            : bannerHeightMode === 'fit-screen'
            ? 'aspect-[16/9] sm:aspect-[21/9] max-h-[55vh]'
            : 'h-44 sm:h-56 md:h-64 lg:h-72'
        } bg-zinc-950`}
      >
        {/* Blurred background layer outside / underneath the framed image */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            src={currentBannerUrl}
            alt=""
            className="w-full h-full object-cover filter blur-xl scale-110 opacity-70"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-lg" />
        </div>

        {/* Framed Sharp Inner Image */}
        <div className="absolute inset-2 sm:inset-3 md:inset-4 rounded-2xl sm:rounded-3xl border-2 sm:border-4 border-white/90 dark:border-zinc-800/90 shadow-[0_10px_30px_rgba(0,0,0,0.5)] pointer-events-none z-10 overflow-hidden flex items-center justify-center bg-black/40">
          <div className="absolute inset-0 border border-black/20 dark:border-white/20 rounded-xl sm:rounded-2xl pointer-events-none z-20" />
          <img
            src={currentBannerUrl}
            alt={`${channel.name} Header Banner`}
            style={{ opacity: bannerOpacity / 100 }}
            className={`w-full h-full object-${bannerFitMode} object-center transition-all duration-300 ease-out`}
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              if (img.naturalWidth && img.naturalHeight) {
                setBannerDimensions({ width: img.naturalWidth, height: img.naturalHeight });
              }
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultChannelBanner;
            }}
          />
        </div>
      </div>

      {/* 2. CHANNEL PROFILE INFO & HEADER */}
      <div className="w-full px-3 sm:px-4 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6 flex-1 min-w-0">

            {/* Details */}
            <div className="space-y-2.5 flex-1 min-w-0 text-center sm:text-left">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-baseline gap-2 flex-wrap justify-center sm:justify-start">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-none">
                    {isWestGodavari ? 'Tadepalligudem' : channel.name?.trim()}
                  </h1>
                  {channelState && (
                    <span className="text-sm sm:text-lg font-bold text-zinc-500 dark:text-zinc-400 opacity-90">
                      {channelState}
                    </span>
                  )}
                  {(channel.verified || channel.isVerified) && (
                    <CheckCircle className="w-5 h-5 text-blue-500 fill-blue-500 text-white dark:text-zinc-950 shrink-0 self-center" />
                  )}
                  <span
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 self-center shrink-0"
                    title="Community Channel"
                    aria-label="Community Channel"
                  >
                    <Users className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Community Membership & Post Video Actions */}
                <div className="flex items-center gap-2 ml-auto flex-wrap justify-center sm:justify-end">
                  {canUploadToThisChannel ? (
                    <button
                      type="button"
                      id="btn-channel-join-toggle"
                      onClick={() => onOpenJoinChannel?.(channel)}
                      className="px-3.5 py-1.5 text-xs font-bold rounded-full border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                      title="You are a member of this channel community (click to leave)"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Joined</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      id="btn-channel-join-community"
                      onClick={() => onOpenJoinChannel?.(channel)}
                      className="px-4 py-1.5 text-xs font-bold rounded-full bg-blue-600 hover:bg-blue-700 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                      title={`Join ${channel.name} community to post videos`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Join Community to Post</span>
                    </button>
                  )}

                  {!isOwnerOrHome && (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onToggleSubscribe?.(channel.id)}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center gap-1.5 border ${
                        channel.isSubscribed
                          ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                          : 'bg-[#00008B] hover:bg-blue-950 dark:bg-blue-900 dark:hover:bg-blue-800 text-white border-[#00008B] dark:border-blue-800 shadow-sm'
                      }`}
                    >
                      {channel.isSubscribed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Bell className="w-3.5 h-3.5" />
                      )}
                      <span>{channel.isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
                    </motion.button>
                  )}
                </div>
              </div>

              <div 
                className="flex items-center gap-2 text-xs sm:text-sm flex-wrap font-medium text-zinc-500 dark:text-zinc-400"
                style={{ color: '#71717a' }}
              >
                {/* User name in front of subscribers */}
                <div 
                  className="inline-flex items-center gap-2 font-bold px-2 py-0.5 mr-1 text-[15px] sm:text-[16px] text-zinc-600 dark:text-zinc-300"
                  style={{ color: '#71717a' }}
                >
                  <span className="truncate font-bold" style={{ color: '#71717a' }}>{activeUserName}</span>
                </div>
                <span className="font-bold text-zinc-400 dark:text-zinc-600" style={{ color: '#9ca3af' }}>•</span>
                <span className="font-medium px-2 py-0.5 text-zinc-500 dark:text-zinc-400" style={{ color: '#71717a' }}>
                  {formatCount(channel.subscribersCount || channel.subscribers || 0)} subscribers
                </span>
                <span className="font-bold text-zinc-400 dark:text-zinc-600" style={{ color: '#9ca3af' }}>•</span>
                <span className="font-medium px-2 py-0.5 text-zinc-500 dark:text-zinc-400" style={{ color: '#71717a' }}>
                  {longFormVideos.length} videos
                </span>
                <span className="font-bold text-zinc-400 dark:text-zinc-600" style={{ color: '#9ca3af' }}>•</span>
                <span className="font-medium px-2 py-0.5 text-zinc-500 dark:text-zinc-400" style={{ color: '#71717a' }}>
                  {thisChannelShorts.length} shorts
                </span>
                <span className="font-bold text-zinc-400 dark:text-zinc-600" style={{ color: '#9ca3af' }}>•</span>
                <span className="font-medium px-2 py-0.5 text-zinc-500 dark:text-zinc-400" style={{ color: '#71717a' }}>
                  Joined: {joinedDateFormatted}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. CHANNEL NAVIGATION BUTTONS (STRICTLY IN ONE LINE) */}
        {(navigationTabs.length > 0 || (activeTab === 'shorts' && thisChannelShorts.length > 0)) && (
        <div 
          id="channel-navigation-buttons-bar"
          className="w-full flex items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 py-2.5 overflow-x-auto no-scrollbar scroll-smooth flex-nowrap [&::-webkit-scrollbar]:hidden" 
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <div className="flex items-center gap-1 sm:gap-2 flex-nowrap shrink-0 whitespace-nowrap">
            {navigationTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  id={`channel-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 shrink-0 select-none ${
                    isActive ? tab.activeColor : tab.inactiveColor
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4 shrink-0" />}
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black leading-tight ${
                      isActive ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400' : 'bg-black/10 dark:bg-white/10 text-zinc-600 dark:text-zinc-300'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Play All Shorts of the Channel on Channel Navigation Buttons Bar */}
          {activeTab === 'shorts' && thisChannelShorts.length > 0 && (
            <div className="flex items-center gap-2 shrink-0 ml-auto pl-2">
              <button
                type="button"
                id="btn-channel-nav-play-all-shorts"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('videx_play_all_channel_shorts', {
                      detail: { channelId: channel.id, channelName: channel.name },
                    })
                  );
                  if (onNavigate) {
                    onNavigate('shorts');
                  }
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                title={`Play all ${thisChannelShorts.length} shorts of ${channel.name} in continuous Shorts player`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Play all shorts of the channel ({thisChannelShorts.length})</span>
              </button>
            </div>
          )}
        </div>
        )}

        {/* 4. TAB CONTENTS */}
        <div className="pt-2">
          {/* A. CHANNEL VIDEOS TAB */}
          {activeTab === 'videos' && (
            <div className="space-y-3">
              {/* Video Grid */}
              {filteredAndSortedVideos.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 pt-1">
                    {filteredAndSortedVideos.map((v) => (
                      <VideoCard
                        key={v.id}
                        video={v}
                        onSelectVideo={onSelectVideo}
                        onSelectChannel={onSelectChannel}
                        onToggleWatchLater={onToggleWatchLater}
                        onEditVideo={onEditVideo}
                        onTogglePin={isOwnerOrHome ? handleTogglePinVideo : undefined}
                        isPinned={pinnedVideoIds.includes(v.id)}
                        canPin={isOwnerOrHome}
                        isInWatchLater={watchLaterIds.includes(v.id)}
                        isChannelPage={true}
                        hideHeading={isOwnerOrHome}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center space-y-3 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200/80 dark:border-zinc-800">
                  <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
                    <Film className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                    No videos published yet
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                    {canUploadToThisChannel
                      ? `Share your first community video or local report with ${channel.name}.`
                      : `Join the ${channel.name} community to post videos and share local reports.`}
                  </p>
                  {canUploadToThisChannel ? (
                    <button
                      onClick={() => onOpenUpload?.('video')}
                      className="mt-2 px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Post First Video</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onOpenJoinChannel?.(channel)}
                      className="mt-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Join Community to Post</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* B. CHANNEL SHORTS TAB (The videos uploaded by all the members on the channel page) */}
          {activeTab === 'shorts' && (
            <MyShortsSection
              shorts={thisChannelShorts}
              channelName={channel.name}
              title="Channel Shorts"
              description={`The shorts uploaded by all the members of ${channel.name}.`}
              showCreateButton={false}
              onOpenUpload={canUploadToThisChannel ? onOpenUpload : undefined}
            />
          )}

          {/* PLAYLISTS TAB */}
          {activeTab === 'playlists' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <ListVideo className="w-5 h-5 text-blue-600" />
                    <span>Channel Playlists & Series</span>
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Curated broadcast series, investigative topics, and video collections from {channel.name}.
                  </p>
                </div>

                {canUploadToThisChannel && (
                  <button
                    type="button"
                    onClick={handleOpenCreatePlaylist}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer active:scale-95 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Playlist & Cover</span>
                  </button>
                )}
              </div>

              {playlistSuccessMsg && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{playlistSuccessMsg}</span>
                </div>
              )}

              {/* Playlists Grid */}
              {localPlaylists.length === 0 ? (
                <div className="py-16 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl space-y-3">
                  <ListVideo className="w-10 h-10 text-zinc-400 mx-auto" />
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">No playlists available yet</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {canUploadToThisChannel
                      ? 'Create a new playlist and upload a custom cover thumbnail image.'
                      : 'This channel has not published any playlists yet.'}
                  </p>
                  {canUploadToThisChannel && (
                    <button
                      type="button"
                      onClick={handleOpenCreatePlaylist}
                      className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition cursor-pointer"
                    >
                      + Create Playlist
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {localPlaylists.map((pl) => {
                    const videoCount = pl.videoIds?.length || pl.videos?.length || 0;
                    const cover = pl.thumbnailUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80';

                    return (
                      <div
                        key={pl.id}
                        className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                      >
                        {/* Custom Thumbnail Cover Container */}
                        <div className="relative aspect-video bg-zinc-950 overflow-hidden cursor-pointer" onClick={() => onPlayPlaylist?.(pl)}>
                          <img
                            src={cover}
                            alt={pl.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-70" />

                          {/* Video Count Overlay Badge */}
                          <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/80 text-white text-xs font-mono font-bold flex items-center gap-1.5 backdrop-blur-xs">
                            <ListVideo className="w-3.5 h-3.5 text-blue-500" />
                            <span>{videoCount} {videoCount === 1 ? 'video' : 'videos'}</span>
                          </div>

                          {/* Privacy Badge */}
                          <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                            {pl.isPrivate ? (
                              <>
                                <Lock className="w-3 h-3 text-amber-400" />
                                <span>Private</span>
                              </>
                            ) : (
                              <>
                                <Globe className="w-3 h-3 text-emerald-400" />
                                <span>Public</span>
                              </>
                            )}
                          </div>

                          {/* Play All Hover overlay */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                            <div className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>Play All</span>
                            </div>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-zinc-900 dark:text-white line-clamp-1 group-hover:text-blue-600 transition-colors">
                              {pl.title}
                            </h3>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                              {pl.description || 'No description provided.'}
                            </p>
                          </div>

                          {/* Actions Bar */}
                          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onPlayPlaylist?.(pl)}
                              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>Play</span>
                            </button>

                            {canUploadToThisChannel && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditPlaylist(pl)}
                                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                  title="Edit Cover Thumbnail & Details"
                                >
                                  <Image className="w-3.5 h-3.5 text-blue-500" />
                                  <span>Edit Cover</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePlaylist(pl.id, pl.title)}
                                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-600 text-zinc-500 hover:text-white transition cursor-pointer"
                                  title="Delete Playlist"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          

          {/* C. COMMUNITY TAB */}
          {activeTab === 'community' && (
            <div className="space-y-6 animate-in fade-in duration-300" id="channel-community-feed">
              {/* Community Header & Topic Filters */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <span>Channel Community</span>
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Official announcements, interactive subscriber polls, editorial discussions, and broadcast updates from {channel.name}.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {[
                    { id: 'all', label: 'All Posts', icon: null },
                    { id: 'Discussion', label: 'Discussions', icon: MessageSquare },
                    { id: 'Poll', label: 'Polls', icon: BarChart2 },
                    { id: 'Update', label: 'Updates', icon: Flame },
                  ].map((filter) => {
                    const Icon = filter.icon;
                    const isActive = communityTopicFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        onClick={() => setCommunityTopicFilter(filter.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                        }`}
                      >
                        {Icon && <Icon className="w-3 h-3" />}
                        <span>{filter.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Post Composer Card */}
              <div id="community-post-composer" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs scroll-mt-24">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div>
                      <div className="text-[15.5px] font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                        <span>Post to {channel.name} Community</span>
                        <CheckCircle className="w-4 h-4 text-blue-600 inline" />
                      </div>
                      <div className="text-[13px] text-zinc-500 dark:text-zinc-400">
                        Visible to all subscribers and visitors
                      </div>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPostType('update');
                          setShowPostPreview(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          postType === 'update'
                            ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white'
                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPostType('poll');
                          setShowPostPreview(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          postType === 'poll'
                            ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white'
                            : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        <BarChart2 className="w-3 h-3 text-purple-500" />
                        <span>Poll</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Post Form (Available to Joined Community Members) */}
                {!canUploadToThisChannel ? (
                  <div className="pt-4 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                      <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Join the <strong>{channel.name}</strong> community to post videos, updates, and polls.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenJoinChannel?.(channel)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Join Community</span>
                    </button>
                  </div>
                ) : (
                <form onSubmit={handlePublishPost} className="pt-3 space-y-3">
                  <textarea
                    rows={3}
                    placeholder={
                      postType === 'poll'
                        ? 'Add context for your subscriber poll...'
                        : 'Share an announcement, breaking update, or editorial perspective...'
                    }
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-transparent border-0 focus:outline-hidden resize-none text-zinc-900 dark:text-white placeholder-zinc-400"
                  />

                  {/* Poll Fields */}
                  {postType === 'poll' && (
                    <div className="space-y-2 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700/60">
                      <input
                        type="text"
                        placeholder="Ask a question for your subscribers..."
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white font-medium"
                      />
                      <div className="space-y-1.5 pt-1">
                        {pollOptions.map((opt, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder={`Option ${i + 1}`}
                              value={opt}
                              onChange={(e) => {
                                const copy = [...pollOptions];
                                copy[i] = e.target.value;
                                setPollOptions(copy);
                              }}
                              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                            />
                            {pollOptions.length > 2 && (
                              <button
                                type="button"
                                onClick={() => handleRemovePollOption(i)}
                                className="p-1.5 text-zinc-400 hover:text-blue-500 rounded-lg cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                        {pollOptions.length < 5 && (
                          <button
                            type="button"
                            onClick={handleAddPollOption}
                            className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 pt-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add option</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tag Selector */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <span className="text-xs font-semibold text-zinc-500 mr-1">Tags:</span>
                    {COMMUNITY_TAG_OPTIONS.map((tag) => {
                      const isSelected = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(tag)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                              : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {tag.replace(/^#/, '')}
                        </button>
                      );
                    })}
                  </div>

                  {/* Footer Action Buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="text-xs text-zinc-400">
                      Press publish to broadcast immediately to your channel subscribers.
                    </div>
                    <button
                      type="submit"
                      disabled={!newPostText.trim() && !pollQuestion.trim() && !postImageUrl.trim()}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:pointer-events-none text-white transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish Post</span>
                    </button>
                  </div>
                </form>
                )}
              </div>

              {/* Toast Feedback */}
              {postSuccessToast && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{postSuccessToast}</span>
                </div>
              )}

              {/* Posts Feed */}
              <div className="space-y-4">
                {filteredCommunityPosts.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <MessageSquare className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                      No posts in this topic
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                      Use the composer above to share announcements, host subscriber polls, or discuss breaking events.
                    </p>
                  </div>
                ) : (
                  filteredCommunityPosts.map((post) => {
                    const isCommentsOpen = !!expandedCommentsMap[post.id];
                    const totalVotes = post.poll?.totalVotes || 0;

                    return (
                      <article
                        key={post.id}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs transition-all hover:border-zinc-300 dark:hover:border-zinc-700 space-y-3"
                      >
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div>
                              <div className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                                <span>{post.author}</span>
                                <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                              </div>
                              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                                {post.timeAgo}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {post.tags?.map((t) => (
                              <span
                                key={t}
                                className="px-2 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                              >
                                {t.replace(/^#/, '')}
                              </span>
                            ))}
                            {isOwnerOrHome && (
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="p-1.5 text-zinc-400 hover:text-blue-500 rounded-lg transition-colors cursor-pointer"
                                title="Delete post"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Content */}
                        {post.content && (
                          <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-wrap">
                            {post.content}
                          </p>
                        )}

                        {/* Poll Card */}
                        {post.poll && (
                          <div className="space-y-2 p-3 sm:p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/60">
                            <div className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                              {post.poll.question}
                            </div>
                            <div className="space-y-2 pt-1">
                              {post.poll.options.map((opt, optIndex) => {
                                const hasVoted = post.poll?.userVote !== undefined;
                                const isUserChoice = post.poll?.userVote === optIndex;
                                const percentage = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;

                                return (
                                  <button
                                    key={optIndex}
                                    type="button"
                                    onClick={() => handleVote(post.id, optIndex)}
                                    disabled={hasVoted}
                                    className={`w-full relative overflow-hidden text-left p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                                      isUserChoice
                                        ? 'border-purple-600 dark:border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200'
                                        : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300'
                                    }`}
                                  >
                                    {hasVoted && (
                                      <div
                                        className="absolute inset-y-0 left-0 bg-purple-200/50 dark:bg-purple-900/40 transition-all duration-500"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    )}
                                    <div className="relative z-10 flex items-center justify-between">
                                      <span>{opt.text}</span>
                                      {hasVoted && <span className="font-bold">{percentage}%</span>}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                            <div className="text-xs text-zinc-400 pt-1">
                              {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'} total
                            </div>
                          </div>
                        )}

                        {/* Post Interactions Bar */}
                        <div className="flex items-center gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs font-semibold text-zinc-500">
                          <button
                            onClick={() => handleToggleLikePost(post.id)}
                            className={`flex items-center gap-1.5 hover:text-blue-600 transition-colors cursor-pointer ${
                              post.isLiked ? 'text-blue-600' : ''
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-blue-600' : ''}`} />
                            <span>{post.likes}</span>
                          </button>

                          <button
                            onClick={() =>
                              setExpandedCommentsMap((prev) => ({
                                ...prev,
                                [post.id]: !prev[post.id],
                              }))
                            }
                            className="flex items-center gap-1.5 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>{post.comments.length} Comments</span>
                          </button>


                        </div>

                        {/* Comments Thread Section */}
                        {isCommentsOpen && (
                          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                placeholder="Add a public comment..."
                                value={replyTextMap[post.id] || ''}
                                onChange={(e) =>
                                  setReplyTextMap((prev) => ({ ...prev, [post.id]: e.target.value }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleAddComment(post.id);
                                }}
                                className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                              />
                              <button
                                onClick={() => handleAddComment(post.id)}
                                disabled={!replyTextMap[post.id]?.trim()}
                                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {post.comments.map((c) => (
                              <div key={c.id} className="flex items-start gap-2.5 text-xs">
                                <div className="bg-zinc-50 dark:bg-zinc-800/40 p-2.5 rounded-xl flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-zinc-900 dark:text-white">{c.author}</span>
                                    <span className="text-xs text-zinc-400">{c.timeAgo}</span>
                                  </div>
                                  <p className="text-zinc-700 dark:text-zinc-300 mt-0.5 leading-relaxed">
                                    {c.text}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* D. EVENTS TAB */}
          {activeTab === 'events' && (
            <ChannelEventsSection
              channel={channel}
              channelVideos={channelVideos}
              onSelectVideo={onSelectVideo}
              currentUser={currentUser}
            />
          )}

          {/* G. WATCH HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                    <RotateCcw className="w-5 h-5 text-blue-500" />
                    Watch History
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                    Keep track of everything you've watched.
                  </p>
                </div>
                {historyVideos.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to clear your entire watch history? This action cannot be undone.')) {
                        onClearHistory?.();
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-blue-500 hover:bg-blue-600 text-white transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear History
                  </button>
                )}
              </div>

              {historyVideos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 pt-2">
                  {historyVideos.map((v) => (
                    <VideoCard
                      key={v.id}
                      video={v}
                      onSelectVideo={onSelectVideo}
                      onSelectChannel={onSelectChannel}
                      onToggleWatchLater={onToggleWatchLater}
                      isInWatchLater={watchLaterIds.includes(v.id)}
                      isChannelPage={true}
                    />
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center space-y-4 bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
                    <RotateCcw className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      Your history is empty
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
                      Videos you watch will show up here. Start watching to build your history!
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}




        </div>
      </div>

      {/* Stock Banner Picker Modal - For Admins & Channel Owners */}
      {(isAdmin || isOwnerOrHome) && isBannerPickerOpen && (
        <div className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 sm:px-6 sm:py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between shrink-0 bg-zinc-50/70 dark:bg-zinc-900/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white">
                    Customize Channel Header Background
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Activate up to 50 banners for rotation ({pendingActivatedUrls.length}/50 activated)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBannerPickerOpen(false)}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>


            {/* Modal Controls: Categories & Search */}
            <div className="p-4 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3 shrink-0">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search stock backgrounds by title or theme..."
                    value={bannerSearchQuery}
                    onChange={(e) => setBannerSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  {bannerSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setBannerSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Upload New Image & Custom URL */}
                <div className="flex flex-wrap items-center gap-2 sm:max-w-xl w-full">
                  <label
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer shrink-0"
                    title="Upload image from your device"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleChannelBannerUpload}
                    />
                  </label>

                  <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                    <input
                      type="url"
                      placeholder="Or paste image URL (https://...)"
                      value={customBannerInput}
                      onChange={(e) => setCustomBannerInput(e.target.value)}
                      className="flex-1 px-3.5 py-2 text-xs rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const url = customBannerInput.trim();
                        if (url) {
                          addNewBannerAsFirst(url, 'Custom URL Banner');
                          handleSelectStockBanner(url);
                          setCustomBannerInput('');
                        }
                      }}
                      disabled={!customBannerInput.trim()}
                      className="px-3.5 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-xs rounded-xl hover:opacity-90 disabled:opacity-40 transition-all cursor-pointer shrink-0"
                    >
                      Apply URL
                    </button>
                  </div>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs font-semibold">
                {['All', 'Tech & Cyber', 'Space & Cosmos', 'Nature & Earth', 'Urban & Architecture', 'Abstract & Gradient', 'Gaming & Neon', 'Newsroom & Studio', 'Minimalist & Dark'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedBannerCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                      selectedBannerCategory === cat
                        ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Banner Fit Mode Selector */}
              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs font-semibold">
                <span className="text-zinc-500 dark:text-zinc-400">Banner Display Fit (Desktop & Mobile):</span>
                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl">
                  {(['cover', 'contain', 'fill'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleBannerFitChange(mode)}
                      className={`px-3 py-1 rounded-lg capitalize transition-all cursor-pointer ${
                        bannerFitMode === mode
                          ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Banner Height / Device Size Selector */}
              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs font-semibold">
                <span className="text-zinc-500 dark:text-zinc-400">Banner Height Size (All Devices):</span>
                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl overflow-x-auto no-scrollbar">
                  {[
                    { id: 'compact', label: 'Compact' },
                    { id: 'standard', label: 'Standard' },
                    { id: 'fit-screen', label: 'Fit Screen' },
                    { id: 'cinematic', label: 'Cinematic' },
                    { id: 'tall', label: 'Tall' },
                    { id: 'fullscreen', label: 'Fullscreen' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleBannerHeightChange(item.id)}
                      className={`px-2.5 py-1 rounded-lg capitalize whitespace-nowrap transition-all cursor-pointer ${
                        bannerHeightMode === item.id
                          ? 'bg-amber-500 text-zinc-950 font-bold shadow-xs'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stock Banners Grid */}
            <div className="p-4 sm:p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {allChannelBanners.filter((b) => {
                  const matchCat = selectedBannerCategory === 'All' || b.category === selectedBannerCategory;
                  const matchQuery =
                    !bannerSearchQuery.trim() ||
                    b.title.toLowerCase().includes(bannerSearchQuery.toLowerCase()) ||
                    b.category.toLowerCase().includes(bannerSearchQuery.toLowerCase());
                  return matchCat && matchQuery;
                }).map((banner) => {
                  const isCurrent = currentBannerUrl === banner.url;
                  const isActivated = pendingActivatedUrls.includes(banner.url);
                  return (
                    <div
                      key={banner.id}
                      onClick={() => handleSelectStockBanner(banner.url)}
                      className={`group relative rounded-2xl overflow-hidden border-2 cursor-pointer transition-all hover:scale-[1.02] shadow-sm flex flex-col bg-zinc-950 ${
                        isActivated
                          ? 'border-emerald-500 shadow-emerald-500/20'
                          : isCurrent
                            ? 'border-amber-500 shadow-amber-500/20'
                            : 'border-zinc-200 dark:border-zinc-800 hover:border-amber-500/70'
                      }`}
                    >
                      {/* Banner Image Preview */}
                      <div className="relative h-28 sm:h-32 w-full overflow-hidden">
                        <img
                          src={banner.url}
                          alt={banner.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold bg-black/60 backdrop-blur-md text-amber-300 border border-white/10">
                          {banner.category}
                        </span>

                        <div className="absolute top-2 right-2 flex items-center gap-1.5">
                          {isActivated && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white flex items-center gap-1 shadow-md">
                              <CheckCircle2 className="w-3 h-3" />
                              Activated (1m)
                            </span>
                          )}
                          {isCurrent && !isActivated && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500 text-zinc-950 flex items-center gap-1 shadow-md">
                              <CheckCircle2 className="w-3 h-3" />
                              Active
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="p-3 bg-zinc-900 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate group-hover:text-amber-400 transition-colors">
                          {banner.title}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleToggleActivateBanner(banner.url, e)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isActivated
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700'
                            }`}
                          >
                            {isActivated ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-white/10 hover:bg-white text-white hover:text-zinc-950'
                            }`}
                          >
                            {isCurrent ? 'Current' : 'Select'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:px-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={handleResetBannerToDefault}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white flex items-center gap-1.5 cursor-pointer hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                title="Reset Banner Styles: clear custom opacity and image settings"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Banner Styles</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="btn-modal-save-activated-banners"
                  onClick={handleSaveActivatedBanners}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Activated Banners ({pendingActivatedUrls.length}/50)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsBannerPickerOpen(false)}
                  className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-xs sm:text-sm rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}



      {/* Admin District Station Editor Modal */}
      {isAdmin && (
        <AdminEditChannelModal
          isOpen={isAdminEditModalOpen}
          onClose={() => setIsAdminEditModalOpen(false)}
          channel={channel}
          channels={channels}
          onUpdateChannel={(updated) => {
            onUpdateChannel?.(updated);
            setIsAdminEditModalOpen(false);
          }}
        />
      )}

      {/* Edit Slot Placeholder Modal */}
      {editingSlotIndex !== null && (
        <div className="fixed inset-0 z-[130] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/70 dark:bg-zinc-900/70">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-zinc-950">
                  Slot #{String(editingSlotIndex + 1).padStart(2, '0')}
                </span>
                <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                  Edit Ticker Placeholder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlotIndex(null)}
                className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Headline Text
                </label>
                <textarea
                  rows={3}
                  value={editSlotHeadline}
                  onChange={(e) => setEditSlotHeadline(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter breaking news headline..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editSlotCategory}
                    onChange={(e) => setEditSlotCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. Politics, Tech, Sports"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Timestamp
                  </label>
                  <input
                    type="text"
                    value={editSlotTimestamp}
                    onChange={(e) => setEditSlotTimestamp(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. 10m ago, Live"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Urgency Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['critical', 'trending', 'normal'] as const).map((urg) => (
                    <button
                      key={urg}
                      type="button"
                      onClick={() => setEditSlotUrgency(urg)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                        editSlotUrgency === urg
                          ? urg === 'critical'
                            ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                            : urg === 'trending'
                            ? 'bg-amber-500 text-white border-amber-400 shadow-xs'
                            : 'bg-zinc-800 text-white border-zinc-700 shadow-xs'
                          : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-600 dark:text-zinc-400 border-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700'
                      }`}
                    >
                      {urg}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 sm:px-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingSlotIndex(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSlot}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
              >
                Save Placeholder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PLAYLIST COVER THUMBNAIL EDIT / CREATE MODAL */}
      {isCreatePlaylistOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <ListVideo className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  {editingPlaylist ? 'Edit Playlist Cover & Details' : 'Create Playlist with Custom Cover'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatePlaylistOpen(false)}
                className="p-1 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePlaylist} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Playlist Title</label>
                <input
                  type="text"
                  required
                  value={playlistFormTitle}
                  onChange={(e) => setPlaylistFormTitle(e.target.value)}
                  placeholder="e.g., Election 2026 Special Coverage"
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1">Description</label>
                <textarea
                  value={playlistFormDescription}
                  onChange={(e) => setPlaylistFormDescription(e.target.value)}
                  placeholder="Brief summary of this playlist series..."
                  rows={2}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Custom Cover Thumbnail Upload Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                    <Image className="w-4 h-4 text-blue-600" />
                    <span>Custom Cover Thumbnail Image</span>
                  </label>

                </div>

                {/* Cover Image Preview */}
                {playlistFormThumbnail && (
                  <div className="relative aspect-video rounded-xl overflow-hidden border-2 border-blue-500/50 bg-zinc-950">
                    <img
                      src={playlistFormThumbnail}
                      alt="Cover Preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-[10px] font-bold">
                      Current Cover
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {/* File Upload Button */}
                  <label className="flex items-center justify-center gap-2 p-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer transition">
                    <Upload className="w-4 h-4 text-blue-500" />
                    <span>Upload Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* Image URL Input */}
                  <input
                    type="text"
                    value={playlistFormThumbnail}
                    onChange={(e) => setPlaylistFormThumbnail(e.target.value)}
                    placeholder="Or paste Image URL..."
                    className="px-3.5 py-2.5 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Privacy Setting */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Privacy Status</span>
                <button
                  type="button"
                  onClick={() => setPlaylistFormIsPrivate(!playlistFormIsPrivate)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    playlistFormIsPrivate
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {playlistFormIsPrivate ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                  <span>{playlistFormIsPrivate ? 'Private' : 'Public'}</span>
                </button>
              </div>

              {/* Buttons */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreatePlaylistOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 transition active:scale-95 cursor-pointer"
                >
                  {editingPlaylist ? 'Save Cover & Details' : 'Create Playlist'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
