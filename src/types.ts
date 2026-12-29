export interface Chapter {
  time: string;
  seconds: number;
  title: string;
}

export interface CommentReply {
  id: string;
  author: string;
  avatar: string;
  text: string;
  timeAgo: string;
  likes: number;
  isLiked?: boolean;
}

export interface CommentItem {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  text: string;
  timeAgo: string;
  timestamp?: number | string;
  likes: number;
  dislikes?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isHeartedByCreator?: boolean;
  isPinned?: boolean;
  authorEmail?: string;
  replies?: CommentReply[];
}

export interface MutedBroadcastAlert {
  id: string;
  channelId: string;
  channelName: string;
  videoTitle?: string;
  timestamp: number;
}

export type MuteCategory = 'live_alerts' | 'standard_uploads';

export interface MutedChannelSettings {
  channelId: string;
  mutedCategories: MuteCategory[];
  timestamp: number;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  thumbnail?: string; // alias for thumbnailUrl
  duration: string; // e.g. "12:45"
  durationSeconds: number;
  readTime?: string; // e.g. "5 min read"
  fileSize?: number; // Size in bytes for duration estimation fallback
  views: string | number; // e.g. "1.2M views" or number
  viewsCount: number;
  uploadedAt: string; // e.g. "2 hours ago"
  uploadTimestamp: number;
  createdAt?: string | number;
  timestamp?: number | string;
  channelId: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  channelSubscribers: string;
  channelVerified: boolean;
  userName?: string;
  userAvatar?: string;
  likes: number;
  dislikes?: number;
  rating?: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  reactions?: VideoReactions;
  category: string;
  tags: string[];
  chapters?: Chapter[];
  isShort?: boolean;
  isCreatedByUser?: boolean;
  videoFilter?: string;
  commentsCount: number;
  sharesCount?: number;
  shares?: number;
  previewGifUrl?: string;
  previewFrames?: string[];
  status?: 'LIVE' | 'NEW' | 'live' | 'new' | 'upcoming' | 'Published' | 'Draft' | 'Scheduled' | 'Unlisted' | string;
  isPinned?: boolean;
  isPrivate?: boolean;
  isLive?: boolean;
  watchTimeHours?: number;
  engagementRate?: number;
  locationInfo?: {
    country?: string;
    state?: string;
    district?: string;
    city?: string;
  };
  frameType?: string;
  frameName?: string;
  frameHeadline?: string;
  frameTickerText?: string;
  canvaDesignUrl?: string;
  fakeNewsWarning?: FakeNewsWarning;
  studioFrameId?: string;
  studioFrameName?: string;
  studioFrameBadge?: string;
  overlayFrames?: OverlayVideoFrameConfig[];
  contextualTags?: ContextualTag[];
}

export interface ContextualTag {
  id: string;
  type: 'location' | 'person' | 'product';
  title: string;
  description: string;
  timestampSeconds: number;
  durationSeconds?: number;
  linkUrl?: string;
  imageUrl?: string;
  badge?: string;
}

export interface OverlayVideoFrameConfig {
  id: string;
  name?: string;
  videoUrl?: string;
  width: number;
  x: number;
  y: number;
  isMuted?: boolean;
  opacity?: number;
}

export interface FakeNewsWarning {
  isFlagged: boolean;
  severity: 'fake' | 'misleading' | 'deepfake' | 'unverified' | 'verified';
  claim: string;
  fact: string;
  verifiedBy: string;
  sourceUrl?: string;
  timestamp?: string;
}

export type ReactionType = 'like' | 'insightful' | 'breaking' | 'heart' | 'laugh' | 'love' | 'surprise';

export interface VideoReactions {
  like: number;
  insightful: number;
  breaking: number;
  heart?: number;
  laugh?: number;
  love?: number;
  surprise?: number;
  userReaction?: ReactionType | null;
}

export interface ShortVideo {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  channelId?: string;
  channelName: string;
  channelHandle: string;
  channelAvatar: string;
  channelSubscribers?: string;
  channelVerified?: boolean;
  userName?: string;
  userAvatar?: string;
  isCreatedByUser?: boolean;
  likes: number;
  dislikes: number;
  commentsCount: number;
  sharesCount: number;
  musicTitle: string;
  musicAuthor: string;
  isLiked?: boolean;
  isDisliked?: boolean;
  isSaved?: boolean;
  isWatched?: boolean;
  isShared?: boolean;
  isSubscribed?: boolean;
  tags?: string[];
}

export const MAX_SUBSCRIBED_CHANNELS = 10;

export interface Channel {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  avatarUrl?: string; // alias
  bannerUrl: string;
  subscribers: string;
  subscribersCount: number;
  videosCount: number;
  description: string;
  isVerified: boolean;
  verified?: boolean; // alias
  isSubscribed?: boolean;
  isMuted?: boolean;
  notificationPreference?: 'all' | 'personalized' | 'none';
  isJoined?: boolean;
  joinedEmail?: string;
  joinedGmail?: string;
  joinedUserName?: string;
  joinedAt?: string;
  membersCount?: number;
  isOwner?: boolean;
  pinnedVideoId?: string;
  pinnedVideoIds?: string[];
  joinedDate: string;
  channelType?: 'home' | 'subscribed' | 'standard' | 'created' | string;
  isCreatedByUser?: boolean;
  locationInfo?: {
    country?: string;
    state?: string;
    district?: string;
    city?: string;
  };
  socialLinks?: {
    whatsapp?: string;
    twitter?: string;
    facebook?: string;
    linkedin?: string;
    instagram?: string;
    youtube?: string;
    telegram?: string;
    [key: string]: string | undefined;
  };
}

export interface Playlist {
  id: string;
  title: string;
  name?: string; // alias
  description: string;
  thumbnailUrl: string;
  videoIds: string[];
  videos?: Video[]; // alias
  updatedAt: string;
  isPrivate: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  channelName: string;
  avatar: string;
  timeAgo: string;
  thumbnailUrl: string;
  videoId: string;
  isUnread: boolean;
  query?: string;
  urgency?: 'trending' | 'breaking' | 'high_velocity' | 'standard';
  isGlobalImpact?: boolean;
  isUrgentOverride?: boolean;
}

export interface BreakingNewsItem {
  id: string;
  headline: string;
  category: string;
  timestamp: string;
  urgency?: 'critical' | 'breaking' | 'trending' | 'normal' | 'high' | 'medium';
  videoId?: string;
  url?: string;
}

export interface NewsEvent {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "14:30 UTC" / "10:00 AM EST"
  category?: string;
  endDate?: string; // YYYY-MM-DD (Optional)
  endTime?: string; // e.g. "16:00 UTC" (Optional)
  timestamp: number;
  region: string;
  channelId?: string;
  channelName: string;
  channelAvatar?: string;
  contactName?: string;
  contactDesignation?: string;
  contactOrganization?: string;
  contactNumber?: string;
  contactEmail?: string;
  entryFeeType?: 'free' | 'paid';
  entryFeeAmount?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  status: 'live' | 'upcoming' | 'archive';
  videoId?: string;
  streamUrl?: string;
  posterUrl?: string;
  tags: string[];
  reminderSet?: boolean;
  agenda?: string[];
  isFeatured?: boolean;
  recapSummary?: string;
  keyTakeaways?: string[];
  replayDuration?: string;
}

export type NavSection =
  | 'home'
  | 'video-posting'
  | 'explore'
  | 'explore-features'
  | 'all-videos'
  | 'all_videos'
  | 'channel-page'
  | 'channel-videos'
  | 'channel-shorts'
  | 'events'
  | 'community'
  | 'channel-settings'
  | 'shorts'
  | 'my-shorts'
  | 'my-videos'
  | 'breaking-news'
  | 'header-ticker'
  | 'skip-ads'
  | 'main-news-slots'
  | 'studio'
  | 'downloads'
  | 'ads-manager'
  | 'adspace'
  | 'channels'
  | 'user-profile'
  | 'user-console'
  | 'news-calendar'
  | 'thumbnails'
  | 'local-ad'
  | 'sponsored-ad'
  | 'banner-ads'
  | 'history'
  | 'read-history'
  | 'notification-history'
  | 'subscriptions'
  | 'watch-later'
  | 'read-later'
  | 'liked-videos'
  | 'your-videos'
  | 'gallery'
  | 'playlists'
  | 'library-analytics'
  | 'go-live'
  | 'trending'
  | 'music'
  | 'gaming'
  | 'news'
  | 'sports'
  | 'tech'
  | 'admin'
  | 'admin-console'
  | 'admin-settings'
  | 'admin-users'
  | 'admin-finance'
  | 'admin-channels'
  | 'admin-banners'
  | 'admin-audit'
  | 'admin-analytics'
  | 'admin-trends'
  | 'admin-insights'
  | 'emergency-alerts'
  | 'news-channel-software'
  | 'fact-check' | 'citizen-journalism' | 'debates'
  | 'monetization' | 'monetization-eligibility'
  | 'real-estate-project'
  | 'news-archive'
  | 'support-local-journalism';

export interface NewsArchiveHeadline {
  id: string;
  text: string;
  category: string;
  urgency?: 'breaking' | 'high' | 'medium' | 'trending';
  time?: string;
  source?: string;
}

export interface NewsArchiveVideoReport {
  id: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  videoUrl?: string;
  duration?: string;
  views?: string;
  category?: string;
  summary?: string;
}

export interface NewsArchiveEntry {
  id: string; // date key YYYY-MM-DD
  date: string;
  summary?: string;
  headlines: NewsArchiveHeadline[];
  videoReports: NewsArchiveVideoReport[];
  totalHeadlines?: number;
  totalReports?: number;
  updatedAt?: any;
}


export interface LoopHistoryEntry {
  id: string;
  videoId: string;
  videoTitle: string;
  thumbnailUrl: string;
  userId: string;
  lastLoopedAt: string;
}



export interface GlobalAppSettings {
  maintenanceModeEnabled: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceEstimatedTime: string;
  maintenanceAllowAdminBypass: boolean;
  announcementTickerEnabled: boolean;
  tickerTitle: string;
  tickerSpeed: number;
  tickerTheme: 'gold' | 'red' | 'blue' | 'dark';
  emergencyAlertEnabled: boolean;
  emergencyAlertMessage: string;
  emergencyAlertSeverity: 'critical' | 'warning' | 'info';
  userRegistrationEnabled: boolean;
  commentsReactionsEnabled: boolean;
  autoRefreshFeed: boolean;
  monetizationBadgesEnabled: boolean;
  userSettingsBannerManagementEnabled?: boolean;
  lowerThirdAnimationsEnabled?: boolean;
  tickerAdEnabled?: boolean;
  tickerNewsDurationSeconds?: number;
  tickerAdDurationSeconds?: number;
  customAnnouncements?: BreakingNewsItem[];
  lastUpdatedBy?: string;
  lastUpdatedAt?: string;
}

export interface AdminBannerConfig {
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  isActive: boolean;
  category: 'Promotional' | 'Ticker' | 'District' | 'Sponsor' | 'Emergency' | 'General';
  priority?: number;
  syncToTicker?: boolean;
  tickerHeadline?: string;
  createdAt: string;
}

export interface AISummaryResult {
  oneLineSummary: string;
  keyTakeaways: string[];
  chapters: { time: string; title: string }[];
  targetAudience: string;
  vibeScore: string;
}

export type StrikeType = 'copyright' | 'guidelines' | 'content_id' | 'warning';
export type StrikeSeverity = 'warning' | 'strike_1' | 'strike_2' | 'strike_3' | 'content_claim';
export type StrikeStatus = 'active' | 'in_appeal' | 'counter_notice_pending' | 'resolved' | 'expired' | 'trimmed';

export interface VideoStrike {
  id: string;
  videoId: string;
  videoTitle: string;
  videoThumbnail: string;
  videoDuration: string;
  strikeType: StrikeType;
  severity: StrikeSeverity;
  status: StrikeStatus;
  claimant: string;
  claimantContact?: string;
  claimedWork?: string;
  claimedSegment?: {
    start: string; // e.g. "02:14"
    end: string;   // e.g. "03:45"
    startSeconds: number;
    endSeconds: number;
  };
  policyViolated?: string;
  reason: string;
  details: string;
  issuedDate: string;
  expiresDate?: string;
  daysRemaining?: number;
  impactOnChannel: string;
  impactOnMonetization: 'monetized' | 'ineligible' | 'shared_with_claimant' | 'escrow';
  visibility: 'public' | 'blocked_globally' | 'blocked_partially' | 'unlisted';
  appealDetails?: {
    appealedDate: string;
    appealReason: string;
    status: 'pending' | 'rejected' | 'accepted';
    responseMessage?: string;
  };
}

export type HoverPreviewMode = 'video-3s' | 'video-2s' | 'thumbnail-frame' | 'off';

export interface VidexAd {
  id: string;
  title: string;
  mediaUrl: string; // url to image or video
  type: 'video' | 'image';
  duration: 10 | 15 | 20; // 10, 15, or 20 seconds
  aspectRatio?: '16:9' | '9:16';
  targetDevice?: 'all' | 'desktop' | 'mobile';
  desktopMediaUrl?: string; // Desktop version 16:9 widescreen video URL
  mobileMediaUrl?: string; // Mobile version 9:16 vertical video URL
  targetUrl: string;
  isActive: boolean;
  advertiser: string;
  category?: string;
  budget?: number; // Total campaign budget (numeric value in INR/USD)
  dailyBudget?: number; // Daily spending limit
  currency?: string; // 'INR' | 'USD'
  description?: string;
  ctaText?: string;
  badge?: string;
  discountCode?: string;
  rating?: number;
  brandLogo?: string;
  colorTheme?: string;
  audioEnabled?: boolean; // Audio on/off toggle for ad video
  overlayText?: string; // Editable custom text on the video overlay
  overlaySubtext?: string; // Editable secondary promotional text on overlay
  isFreeAd?: boolean; // Whether this campaign is a Free/Community ad eligible for weekend promotions
  freeActiveUntil?: string; // ISO date string until when this free ad is active (e.g. 1-week window)
  activatedOnWeekend?: boolean; // Flag indicating the ad was activated via Saturday/Sunday 1-week promotion
  isMotionAd?: boolean; // Whether ad is a rich Motion Ad
  motionStyle?: 'kinetic' | 'neon-pulse' | 'parallax-3d' | 'particles' | 'glass-shimmer' | 'cinematic-zoom';
  motionSpeed?: 'smooth' | 'normal' | 'fast';
  motionAccentColor?: string; // Accent color hex or name
  motionInteractive?: boolean; // Interactive tilt or hover motion
  addedAt?: string | number;
}

export interface ToastNotificationEvent {
  id: string;
  message: string;
  timestamp: number;
}

export interface SponsoredAd {
  id: string;
  url: string;
  headline: string;
  description: string;
  isActive: boolean;
  duration?: number; // duration in seconds
  websiteUrl?: string; // Website domain or destination URL opened upon click
}

export interface LocalAd {
  id: string;
  url: string;
  isActive: boolean;
  name?: string;
  duration?: number; // duration in seconds
  channelName?: string; // Target channel for this ad
}

export const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
export const DEFAULT_VIDEO_THUMBNAIL = '/default-video-thumbnail.svg';
