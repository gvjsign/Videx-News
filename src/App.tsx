import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getVideoThumbnail, handleThumbnailError } from './utils/thumbnailUtils';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { VideoGrid } from './components/VideoGrid';
import { WatchPage } from './components/WatchPage';
import { VideoPlayer } from './components/VideoPlayer';
import { AdminOverviewPage } from './components/AdminOverviewPage';
import { ShortsPage } from './components/ShortsPage';
import { AllVideosPage } from './components/AllVideosPage';
import { MyVideosPage } from './components/MyVideosPage';
import { MyShortsPage } from './components/MyShortsPage';
import { VideoPostingPage } from './components/VideoPostingPage';
import { ChannelPage } from './components/ChannelPage';
import { ChannelsPage } from './components/ChannelsPage';
import { LibraryPage } from './components/LibraryPage';
import { UploadModal } from './components/UploadModal';
import { AndroidAppModal } from './components/AndroidAppModal';
import { PlaylistModal } from './components/PlaylistModal';
import { CreatePlaylistModal } from './components/CreatePlaylistModal';
import { VoiceSearchModal } from './components/VoiceSearchModal';
import { WatchHistorySidebar } from './components/WatchHistorySidebar';
import { CreateChannelModal } from './components/CreateChannelModal';
import { SubscribeChannelModal } from './components/SubscribeChannelModal';
import { AuthModal } from './components/AuthModal';
import { NavbarWeatherReport } from './components/WeatherWidget';
import { LocationPopupModal } from './components/LocationPopupModal';
import { StaticPage } from './components/StaticPage';
import { ContactUsPage } from './components/ContactUsPage';
import { AboutPage } from './components/AboutPage';
import { PressPage } from './components/PressPage';
import { CopyrightPage } from './components/CopyrightPage';
import { PartnersPage } from './components/PartnersPage';
import { CreatorsPage } from './components/CreatorsPage';
import { DevelopersPage } from './components/DevelopersPage';
import { FeedbackPage } from './components/FeedbackPage';
import { AnalyticsPage } from './components/AnalyticsPage';
import { HelpPage } from './components/HelpPage';
import { TermsPage } from './components/TermsPage';
import { ApiPage } from './components/ApiPage';
import { ExplorePage } from './components/ExplorePage';
import { FactCheckPage } from './components/FactCheckPage';
import { CitizenJournalismPage } from './components/CitizenJournalismPage';
import { DebatesPollsPage } from './components/DebatesPollsPage';
import { TestFeaturesPage } from './components/TestFeaturesPage';
import { HowVidexWorksPage } from './components/HowVidexWorksPage';
import { PrivacyAndSafetyPage } from './components/PrivacyAndSafetyPage';
import { SettingsPage } from './components/SettingsPage';
import { SettingsModal, SettingsModalTab } from './components/SettingsModal';
import { ChannelSettingsPage } from './components/ChannelSettingsPage';
import { MonetizationPage } from './components/MonetizationPage';
import { VideoStrikesPage } from './components/VideoStrikesPage';
import { BlogPage } from './components/BlogPage';
import { NewsCalendarPage } from './components/NewsCalendarPage';
import { NewsArchivePage } from './components/NewsArchivePage';
import { ThumbnailsPage } from './components/ThumbnailsPage';
import { AdSpaceModal } from './components/AdSpaceModal';
import { BannerAdsPage } from './components/BannerAdsPage';
import { AdsManagerPage } from './components/AdsManagerPage';
import { SponsoredAdSettingsPage } from './components/SponsoredAdSettingsPage';

import { EmergencyAlertsPage } from './components/EmergencyAlertsPage';
import { addVideoUrlToReadLater } from './utils/readLaterUtils';
import { RealEstateProjectPage } from './components/RealEstateProjectPage';
import { SitemapModal } from './components/SitemapModal';
import { StudioPage } from './components/StudioPage';
import { AdminConsole } from './components/AdminConsole';
import { UserConsole } from './components/UserConsole';
import { BreakingNewsPage } from './components/BreakingNewsPage';
import { SplashIntro } from './components/SplashIntro';
import { WebsiteIntroAnimation } from './components/WebsiteIntroAnimation';
import { LoadingIntro } from './components/LoadingIntro';
import { LiveMeetingModal } from './components/LiveMeetingModal';
import { DownloadsPage } from './components/DownloadsPage';
import { GlobalMiniPlayer } from './components/GlobalMiniPlayer';
import { SwipeToRefresh } from './components/SwipeToRefresh';

import { BackgroundSyncModal } from './components/BackgroundSyncModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { backgroundSyncService } from './services/backgroundSyncService';
import { initReadLaterBackgroundSync } from './services/readLaterSyncService';
import { InviteContactsPage } from './components/InviteContactsPage';
import { MonetizationEligibilityRulesPage } from './components/MonetizationEligibilityRulesPage';
import { AmbientAudioVisualizer } from './components/AmbientAudioVisualizer';
import { ToastChannelMuteMenu } from './components/ToastChannelMuteMenu';
import { AndroidDownloadModal } from './components/AndroidDownloadModal';
import { VidexAIAssistant } from './components/VidexAIAssistant';
import { AdSenseBanner } from './components/AdSenseBanner';
import { AudienceInsightsModal } from './components/AudienceInsightsModal';
import { ForYouSection } from './components/ForYouSection';
import { OpenBroadcasterSoftware } from './components/OpenBroadcasterSoftware';
import { UploadAdModal } from './components/UploadAdModal';
import { AdBlockerBanner } from './components/AdBlockerBanner';
import { SupportLocalJournalismPage } from './components/SupportLocalJournalismPage';
import { detectAdBlocker } from './utils/adBlockerDetector';
import { getSessionGoAdFree } from './utils/adSettingsUtils';

import { ambientAudio } from './lib/ambientAudioManager';
import { RotateCw, RotateCcw, X, Link, Check, CheckCheck, Volume2, VolumeX, PlayCircle, Bell, BellOff, Radio, ChevronDown, ChevronLeft, ChevronRight, Layers, Activity, Database, Clock, Power, AlertTriangle, SlidersHorizontal, Shield, ShieldAlert, Play, Pause, Home, Film, Tv, CalendarDays, TrendingUp, TrendingDown, HelpCircle, Megaphone, Users, Building2, Zap, Maximize2, MapPin, Sparkles } from 'lucide-react';
import { formatCount, getVideoTimestamp, formatVideoDate } from './utils/dateUtils';
import { trackSearchQuery } from './services/searchAnalyticsService';
import { persistRecentSearch } from './utils/searchUtils';
import { clearReadHistory } from './utils/readHistoryUtils';
import {
  TrendMetricOption,
  calculateStoryVelocity,
  checkAndNotifySubscribedHighVelocity,
  getBrowserNotificationPermission,
  isHighVelocityNotificationEnabled,
  requestNotificationPermission,
  simulateHighVelocityNotification,
} from './utils/highVelocityNotifications';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { isAIStudioActive, isPublishMode } from './utils/envUtils';
import { generateChannelsForCountry } from './data/locations';
import { getStoredGlobalSettings, SETTINGS_STORAGE_KEY } from './components/admin/AdminSettingsTab';
import { getMyVideos, getChannelVideos, getAllVideos, getChannelShorts } from './utils/videoTiers';
import { mergeChannelVideosWithSamples, mergeChannelShortsWithSamples } from './utils/channelSampleMedia';
import { trackPageView, trackVideoPlay, trackSearchEvent, trackChannelSubscribe, trackShareAction, trackGAEvent } from './utils/googleAnalytics';

import {
  INITIAL_VIDEOS,
  INITIAL_SHORTS,
  INITIAL_CHANNELS,
  HOME_CHANNEL,
  INITIAL_COMMENTS,
  INITIAL_PLAYLISTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CATEGORIES,
  BREAKING_NEWS_ITEMS,
} from './data/mockData';
import { Video, ShortVideo, Channel, CommentItem, Playlist, NavSection, NotificationItem, MAX_SUBSCRIBED_CHANNELS, GlobalAppSettings, ToastNotificationEvent, BreakingNewsItem, MuteCategory } from './types';
import { ContentTypeFilter, matchesContentType } from './utils/videoTypeUtils';
import { matchesVideoCategory } from './utils/categoryFilterUtils';
import { formatChannelHandle, deduplicateChannelsList, getCanonicalChannelKey, sanitizeChannelName, isLocalNewsText, getTodayHeaderNewsSamples } from './utils/formatUtils';
import { initAuth, signInWithGoogle, signOutUser, initAnalytics, setFirebaseAnalyticsUser } from './lib/firebase';
import {
  seedInitialFirestoreData,
  subscribeToChannels,
  subscribeToVideos,
  subscribeToShorts,
  subscribeToPlaylists,
  subscribeToAllComments,
  saveChannelToFirestore,
  deleteChannelFromFirestore,
  updateChannelInFirestore,
  syncCreatedChannelsToFirestore,
  saveVideoToFirestore,
  saveVideoCommentsToFirestore,
  savePlaylistToFirestore,
  fetchLatestVideos,
  saveUserListsToFirestore,
} from './services/firebaseService';
import { offlineActionSyncService } from './services/offlineActionSyncService';

// Blocklist / Filter for explicitly removed channels (enforcing strictly district-level channels)
const REMOVED_CHANNEL_KEYWORDS = [
  'fireship',
  'mkbhd',
  'veritasium',
  'lofi',
  'outdoor',
  'foodie',
  'epicmealtime',
  'devtutorials',
  'natureexplored',
  'techdiy',
  'ch-fireship',
  'ch-mkbhd',
  'ch-veritasium',
  'ch-ign',
  'ch-lofi',
  'ch-outdoor',
  'ch-foodie',
  'ch-dev',
  'ch-nature',
  'ch-tech',
  'ign gaming',
  'lofi girl',
  'outdoor builder',
  'epic meal time',
  'dev tutorials',
  'nature explored',
  'tech diy',
  'akividu',
  'narsapuram',
  'narasapuram',
  'tanuku',
  'narsaraopet',
  'narasaraopet',
  'palakollu',
  'tadepalligudem',
  'ap state news',
  'ap_news',
  'ap state',
  'telangana state news',
  'state news',
  'adilabad',
  'ch-district-adilabad',
  'join adilabad channel',
  'join adilabad',
  'agar malwa',
  'agarmalwa',
  'agar-malwa',
  'ch-district-agarmalwa',
  'ch-district-agar-malwa',
  'join agar malwa channel',
  'join agar malwa',
  'agatti',
  'ch-district-agatti',
  'join agatti channel',
  'join agatti',
  'agra',
  '@agra_in',
  'agra_in',
  'ch-in-uttarpradesh-agra',
  'join agra channel',
  'join agra',
  'spsr nellore',
  'spsrnellore',
  'ch-district-spsrnellore',
  'sri potti sriramulu nellore',
  'sri potti sriramulu',
  'potti sriramulu nellore',
  'potti sriramulu',
  'spsr-nellore',
  'nellore',
  'join nellore channel',
  'join nellore',
  'join spsr nellore',
];

export const isRemovedChannel = (c: { id?: string; name?: string; handle?: string; channelType?: string; locationInfo?: { state?: string; district?: string; city?: string } } | null | undefined): boolean => {
  if (!c) return false;
  if (c.id === 'ch-home' || c.channelType === 'home') return false;
  const name = (c.name || '').toLowerCase().trim();
  const id = (c.id || '').toLowerCase().trim();
  const handle = (c.handle || '').toLowerCase().trim();
  const district = (c.locationInfo?.district || '').toLowerCase().trim();
  const state = (c.locationInfo?.state || '').toLowerCase().trim();
  const city = (c.locationInfo?.city || '').toLowerCase().trim();

  if (
    id === 'ch-district-westgodavari' ||
    name === 'west godavari' ||
    district === 'west godavari' ||
    handle.includes('westgodavari') ||
    handle === '@agra_in' ||
    handle.includes('agra_in') ||
    handle === '@agra' ||
    id.includes('agra') ||
    name === 'agra' ||
    name.startsWith('agra ') ||
    name.endsWith(' agra') ||
    district === 'agra' ||
    city === 'agra' ||
    (state.includes('uttar pradesh') && (name.includes('agra') || district.includes('agra') || handle.includes('agra')))
  ) {
    return true;
  }

  return REMOVED_CHANNEL_KEYWORDS.some((kw) =>
    name.includes(kw) || id.includes(kw) || handle.includes(kw)
  );
};

export default function App() {
  const [showLoadingIntro, setShowLoadingIntro] = useState(true);
  const [showWebsiteIntro, setShowWebsiteIntro] = useState(false);
  const [introUser, setIntroUser] = useState<any>(null);
  const [introGreetingDate, setIntroGreetingDate] = useState<Date>(new Date());
  const [localProfileName, setLocalProfileName] = useState(() => {
    if (typeof window === 'undefined') return 'Tadepalligudem';
    const saved = localStorage.getItem('videx_user_name');
    if (!saved || saved.toLowerCase() === 'west godavari') return 'Tadepalligudem';
    return saved;
  });
  const [localProfileHandle, setLocalProfileHandle] = useState(() => {
    if (typeof window === 'undefined') return '@tadepalligudem';
    const saved = localStorage.getItem('videx_user_handle');
    if (!saved || saved.toLowerCase() === '@westgodavari') return '@tadepalligudem';
    return saved;
  });
  const [tickerNewsItems, setTickerNewsItems] = useState<BreakingNewsItem[]>([]);
  const [headerTickerItems, setHeaderTickerItems] = useState<BreakingNewsItem[]>(() => {
    const today = new Date();
    const todayDateKey = today.toISOString().slice(0, 10);
    const shortToday = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); // e.g. "Oct 16"
    
    try {
      const savedDate = localStorage.getItem('videx_header_ticker_date');
      const saved20 = localStorage.getItem('videx_header_ticker_news_20');
      const saved100 = localStorage.getItem('videx_header_ticker_news_100');
      const saved10 = localStorage.getItem('videx_header_ticker_news_10');
      const saved = saved20 || saved100 || saved10;
      
      if (saved && savedDate === todayDateKey) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Reject if it contains local news or stale references
          const hasInvalidRef = parsed.some((hl: string) => {
            if (typeof hl !== 'string' || !hl) return true;
            if (isLocalNewsText(hl)) return true; // Strictly exclude local news
            const lowerHl = hl.toLowerCase();
            return (
              lowerHl.includes('yesterday') || 
              lowerHl.includes('previous day') ||
              lowerHl.includes('last week') ||
              lowerHl.includes('days ago') ||
              lowerHl.includes('past archive')
            );
          });

          if (!hasInvalidRef) {
            const intlOnly = parsed.filter((hl: string) => typeof hl === 'string' && !isLocalNewsText(hl));
            if (intlOnly.length >= 4) {
              return intlOnly.slice(0, 20).map((hl: string, i: number) => ({
                id: `head-item-${i}`,
                headline: hl,
                category: 'International',
                timestamp: 'Live',
                urgency: 'trending' as const
              }));
            }
          }
        }
      }
    } catch (e) {}

    // Otherwise, generate fresh TODAY international news, events, greetings and occasions
    const todaySamples = getTodayHeaderNewsSamples(today).filter(hl => !isLocalNewsText(hl));
    try {
      localStorage.setItem('videx_header_ticker_news_20', JSON.stringify(todaySamples));
      localStorage.setItem('videx_header_ticker_date', todayDateKey);
    } catch (e) {}

    return todaySamples.map((hl, i) => ({
      id: `head-item-${i}`,
      headline: hl,
      category: 'International',
      timestamp: 'Live',
      urgency: 'trending' as const
    }));
  });

  // Automatically purge previous day news when midnight date rollover occurs
  useEffect(() => {
    const checkMidnightRollover = () => {
      const todayDateKey = new Date().toISOString().slice(0, 10);
      const savedDate = localStorage.getItem('videx_header_ticker_date');
      if (savedDate && savedDate !== todayDateKey) {
        const freshTodaySamples = getTodayHeaderNewsSamples(new Date());
        try {
          localStorage.setItem('videx_header_ticker_news_20', JSON.stringify(freshTodaySamples));
          localStorage.setItem('videx_header_ticker_date', todayDateKey);
        } catch (e) {}
        setHeaderTickerItems(freshTodaySamples.map((hl, i) => ({
          id: `head-item-${i}`,
          headline: hl,
          category: 'International',
          timestamp: 'Live',
          urgency: 'trending' as const
        })));
      }
    };

    const interval = setInterval(checkMidnightRollover, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleHeaderTickerUpdate = (e: any) => {
      if (e?.detail?.items) {
        const intlOnly = e.detail.items.filter((hl: string) => !isLocalNewsText(hl));
        setHeaderTickerItems(intlOnly.map((hl: string, i: number) => ({
          id: `head-item-${i}`,
          headline: hl,
          category: 'International',
          timestamp: 'Live',
          urgency: 'trending' as const
        })));
      }
    };
    window.addEventListener('videx_header_ticker_updated', handleHeaderTickerUpdate);
    return () => window.removeEventListener('videx_header_ticker_updated', handleHeaderTickerUpdate);
  }, []);
  const [isOfflineMode, setIsOfflineMode] = useState(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('videx_offline_mode') === 'true' : false;
  });

  const handleOfflineModeChange = (enabled: boolean) => {
    setIsOfflineMode(enabled);
    localStorage.setItem('videx_offline_mode', String(enabled));
    window.dispatchEvent(new CustomEvent('videx_offline_mode_changed', { detail: { enabled } }));
  };

  useEffect(() => {
    async function fetchLatestNews() {
      if (isOfflineMode) return;
      try {
        const response = await fetch("/api/latest-news");
        if (!response.ok) return;
        const data = await response.json();
        if (data.success && Array.isArray(data.headlines) && data.headlines.length > 0) {
          const formatted: BreakingNewsItem[] = data.headlines.map((h: any, i: number) => ({
            id: `news-${i}`,
            headline: h.headline,
            category: h.source || 'News',
            timestamp: 'Just now',
            urgency: 'trending'
          }));
          setTickerNewsItems(formatted);
        }
      } catch (e) {
        // Silently keep default ticker news items on network issue
      }
    }
    fetchLatestNews();
    const interval = setInterval(fetchLatestNews, 600000); // 10 minutes
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleProfileUpdate = (e: any) => {
      const newName = e.detail?.name;
      const newHandle = e.detail?.handle;
      if (newName) setLocalProfileName(newName);
      if (newHandle) setLocalProfileHandle(newHandle);
    };
    window.addEventListener('videx_user_profile_updated', handleProfileUpdate);
    return () => window.removeEventListener('videx_user_profile_updated', handleProfileUpdate);
  }, []);

  // Primary State with local durability fallback
  const [videos, setVideos] = useState<Video[]>(INITIAL_VIDEOS);
  const [shorts, setShorts] = useState<ShortVideo[]>(INITIAL_SHORTS);
  const [selectedShortId, setSelectedShortId] = useState<string | null>(null);
  const [shortsChannelFilterId, setShortsChannelFilterId] = useState<string | null>(null);

  useEffect(() => {
    const handlePlayAllShortsEvent = (e: any) => {
      const channelId = e?.detail?.channelId || e?.detail?.channelName;
      if (channelId) {
        setShortsChannelFilterId(channelId);
        setSelectedChannelId(null);
        setSelectedVideo(null);
        setSelectedStaticPage(null);
        setActiveSection('shorts');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('videx_play_all_channel_shorts', handlePlayAllShortsEvent);
    return () => window.removeEventListener('videx_play_all_channel_shorts', handlePlayAllShortsEvent);
  }, []);

  const [channels, setChannels] = useState<Channel[]>(() => {
    try {
      const saved = localStorage.getItem('videx_all_channels');
      let loadedChannels = INITIAL_CHANNELS;
      if (saved) {
        const parsed = JSON.parse(saved) as Channel[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const map = new Map<string, Channel>();
          INITIAL_CHANNELS.forEach((c: Channel) => {
            if (!isRemovedChannel(c)) map.set(c.id, { ...c });
          });
          parsed.forEach((c: Channel) => {
            if (!isRemovedChannel(c)) {
              const existing = map.get(c.id);
              let rawName = existing ? existing.name : c.name;
              // Clean channel name from old user names or suffixes
              if (rawName === 'Your Channel' || rawName === 'Alex Johnson' || rawName === 'gvksign') {
                rawName = c.locationInfo?.district || existing?.locationInfo?.district || 'My Channel';
              }
              const isVisakhapatnam = c.id === 'ch-district-visakhapatnam' ||
                rawName.toLowerCase() === 'visakhapatnam district' ||
                (rawName.toLowerCase().includes('visakhapatnam') && rawName.toLowerCase().includes('district'));
              const cleanName = isVisakhapatnam
                ? 'Visakhapatnam'
                : (sanitizeChannelName(rawName) || c.name);
              map.set(c.id, {
                ...(existing || {}),
                ...c,
                name: cleanName,
                handle: formatChannelHandle(c.handle, cleanName),
                channelType: c.channelType === 'subscribed' ? 'standard' : c.channelType,
                isVerified: (c.locationInfo?.district || c.id.startsWith('ch-district')) ? false : Boolean(c.isVerified),
              });
            }
          });
          loadedChannels = Array.from(map.values());
        }
      }
      // Ensure channels retain their membership status while setting defaults
      const hasJoinedChannel = loadedChannels.some((c: Channel) => Boolean(c.isJoined));
      loadedChannels = loadedChannels.map((c: Channel) => {
        

        const isWestGodavari =
          c.id === 'ch-district-westgodavari' ||
          c.id.includes('westgodavari') ||
          c.name.toLowerCase().includes('west godavari') ||
          c.name.toLowerCase().includes('tadepalligudem') ||
          c.handle.toLowerCase().includes('westgodavari') ||
          c.handle.toLowerCase().includes('tadepalligudem') ||
          c.locationInfo?.district?.toLowerCase().includes('west godavari');

        if (isWestGodavari) {
          const cleanDesc = (c.description && c.description.toLowerCase().includes('official channel for west godavari')) ? '' : (c.description || '');
          return {
            ...c,
            name: 'Tadepalligudem',
            handle: '@tadepalligudem',
            locationInfo: { country: 'IN', state: 'Andhra Pradesh', district: 'West Godavari', city: 'Tadepalligudem' },
            description: cleanDesc,
            isJoined: false,
            isOwner: false,
            isSubscribed: Boolean(c.isSubscribed),
            channelType: 'standard',
          };
        }

        const isHyderabad =
          c.id.toLowerCase().includes('hyderabad') ||
          c.name.toLowerCase().includes('hyderabad') ||
          c.handle.toLowerCase().includes('hyderabad') ||
          c.locationInfo?.district?.toLowerCase().includes('hyderabad') ||
          c.locationInfo?.city?.toLowerCase().includes('hyderabad');

        if (isHyderabad) {
          return {
            ...c,
            isJoined: false,
            isOwner: false,
            channelType: 'standard',
            joinedEmail: undefined,
            joinedGmail: undefined,
            joinedUserName: undefined,
            joinedAt: undefined,
          };
        }

        const isKonaseema =
          c.id === 'ch-district-konaseema' ||
          c.id.includes('konaseema') ||
          c.name.toLowerCase().includes('konaseema') ||
          c.handle.toLowerCase().includes('konaseema') ||
          c.locationInfo?.district?.toLowerCase().includes('konaseema');

        if (isKonaseema) {
          return {
            ...c,
            locationInfo: { country: 'IN', state: 'Andhra Pradesh', district: 'Dr. B. R. Ambedkar Konaseema', city: 'Amalapuram' },
          };
        }

        const isAlluriSitharamaRaju =
          c.id === 'ch-district-allurisitharamaraju' ||
          c.id.includes('allurisitharamaraju') ||
          c.name.toLowerCase().includes('alluri') ||
          c.handle.toLowerCase().includes('alluri') ||
          c.locationInfo?.district?.toLowerCase().includes('alluri');

        if (isAlluriSitharamaRaju) {
          return {
            ...c,
            name: 'Alluri Sitharama Raju',
            locationInfo: { country: 'IN', state: 'Andhra Pradesh', district: 'Alluri Sitharama Raju', city: 'Paderu' },
          };
        }

        if (c.id === 'ch-home') {
          return {
            ...c,
            name: 'My Channel',
            handle: '@mychannel',
            locationInfo: { country: 'IN', state: 'Andhra Pradesh', district: 'West Godavari', city: 'Tadepalligudem' },
            isJoined: true,
            isOwner: true,
            channelType: 'home',
            isCreatedByUser: true,
          };
        }

        if (c.locationInfo?.state?.toLowerCase().includes('telangana')) {
          return {
            ...c,
            isSubscribed: c.isSubscribed ?? false,
            isJoined: false,
            channelType: 'standard',
            isOwner: false,
          };
        }
        return c;
      });

      // Enforce strict single-channel join policy: User's permanent joined channel is West Godavari
      const storedJoinedId = localStorage.getItem('videx_joined_channel_id');
      const activeJoinedId = storedJoinedId || 'ch-district-westgodavari';
      try {
        localStorage.setItem('videx_joined_channel_id', activeJoinedId);
      } catch (e) {}

      // Force country: 'IN' for AP channels
      loadedChannels = loadedChannels.map((c: Channel) => {
        if (c.locationInfo?.state === 'Telangana' && !c.locationInfo.country) {
          c.locationInfo.country = 'IN';
        }
        return c;
      });

      // Deduplicate all channels using canonical keys (ensures single Dr. B. R. Ambedkar Konaseema channel)
      const deduplicated = deduplicateChannelsList<Channel>(
        loadedChannels.filter((c: Channel) => !isRemovedChannel(c)).map((c: Channel): Channel => {
          const isVisakhapatnam = c.id === 'ch-district-visakhapatnam' ||
            c.name.toLowerCase() === 'visakhapatnam district' ||
            (c.name.toLowerCase().includes('visakhapatnam') && c.name.toLowerCase().includes('district'));
          const cleanName = isVisakhapatnam
            ? 'Visakhapatnam'
            : (sanitizeChannelName(c.name) || c.name);
          const cleanHandle = formatChannelHandle(c.handle, cleanName);
          return {
            ...c,
            description: (c.description && (c.description.includes('Official channel hub for personal broadcasts') || c.description.toLowerCase().includes('official channel for west godavari'))) ? '' : c.description,
            name: cleanName,
            handle: cleanHandle,
            channelType: c.channelType === 'subscribed' ? 'standard' : c.channelType,
            isVerified: (c.locationInfo?.district || c.id.startsWith('ch-district')) ? false : Boolean(c.isVerified),
          };
        })
      );



      // STRICT RULE: Any member can join in any ONE channel only! User's own joined channel is Tadepalligudem
      let hasSingleJoined = false;
      const normalizedChannels = (deduplicated as Channel[]).map((c: Channel) => {
        const isWG = c.id === 'ch-district-westgodavari' ||
          (c.name || '').toLowerCase() === 'west godavari' ||
          (c.name || '').toLowerCase() === 'tadepalligudem' ||
          c.locationInfo?.district?.toLowerCase() === 'west godavari';

        const isTargetJoined = (activeJoinedId === c.id) || (isWG && activeJoinedId === 'ch-district-westgodavari') || (!hasSingleJoined && isWG && !storedJoinedId);

        if (isWG) {
          const cleanDesc = (c.description && c.description.toLowerCase().includes('official channel for west godavari')) ? '' : (c.description || '');
          if (isTargetJoined && !hasSingleJoined) {
            hasSingleJoined = true;
            return {
              ...c,
              name: 'Tadepalligudem',
              handle: '@tadepalligudem',
              description: cleanDesc,
              isJoined: true,
              channelType: 'home' as const,
              isOwner: true,
              isSubscribed: false,
              joinedEmail: 'gvksign@gmail.com',
              joinedUserName: undefined,
              joinedDate: c.joinedDate || 'Jan 15, 2024',
            };
          }
          return {
            ...c,
            name: 'Tadepalligudem',
            handle: '@tadepalligudem',
            description: cleanDesc,
            isJoined: false,
            channelType: 'standard' as const,
            isOwner: false,
            isSubscribed: Boolean(c.isSubscribed),
            joinedEmail: undefined,
            joinedUserName: undefined,
            joinedAt: undefined,
          };
        }

        const isSelected = c.id === activeJoinedId;
        if (isSelected && !hasSingleJoined) {
          hasSingleJoined = true;
          return {
            ...c,
            isJoined: true,
            channelType: 'home' as const,
            isOwner: true,
            isSubscribed: true,
            joinedEmail: 'gvksign@gmail.com',
            joinedUserName: undefined,
          };
        }
        return {
          ...c,
          isJoined: false,
          channelType: c.channelType === 'home' ? ('standard' as const) : ((c.channelType as any) || 'standard'),
          isOwner: false,
          joinedEmail: undefined,
          joinedUserName: undefined,
          joinedAt: undefined,
        };
      });

      const filtered = normalizedChannels.sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }));
      try {
        localStorage.setItem('videx_all_channels', JSON.stringify(filtered));
        localStorage.setItem('videx_joined_channel_id', activeJoinedId);
      } catch (e) {}
      return filtered;
    } catch (e) {
      console.warn('Notice loading local channels cache:', e);
    }
    return deduplicateChannelsList<Channel>(INITIAL_CHANNELS.filter((c: Channel) => !isRemovedChannel(c))).sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }));
  });
  const [commentsMap, setCommentsMap] = useState<Record<string, CommentItem[]>>(INITIAL_COMMENTS);
  const [playlists, setPlaylists] = useState<Playlist[]>(INITIAL_PLAYLISTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [showSubsTrendPopup, setShowSubsTrendPopup] = useState(false);
  const [galleryVideos, setGalleryVideos] = useState<Video[]>(() => {
    try {
      const saved = localStorage.getItem('videx_gallery_snapshots');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const handleAddSnapshot = (snapshot: Video) => {
    const updated = [snapshot, ...galleryVideos];
    setGalleryVideos(updated);
    try {
      localStorage.setItem('videx_gallery_snapshots', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleClearGallery = () => {
    setGalleryVideos([]);
    try {
      localStorage.removeItem('videx_gallery_snapshots');
    } catch (e) {}
  };

  // Navigation & Filter States - Open My Videos page directly by default
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '').trim().toLowerCase();
      if (hash && ['my-videos', 'my_videos', 'myvideos', 'my videos', 'all-videos', 'home', 'explore', 'shorts', 'studio', 'downloads', 'history', 'watch-later'].includes(hash)) {
        return hash === 'my videos' ? 'my-videos' : (hash as NavSection);
      }
      const params = new URLSearchParams(window.location.search);
      const sec = (params.get('section') || params.get('page') || '').trim().toLowerCase();
      if (sec && ['my-videos', 'my_videos', 'myvideos', 'my videos', 'all-videos', 'home', 'explore', 'shorts', 'studio', 'downloads', 'history', 'watch-later'].includes(sec)) {
        return sec === 'my videos' ? 'my-videos' : (sec as NavSection);
      }
    }
    return 'home';
  });
  const [activePlaylist, setActivePlaylist] = useState<Playlist | null>(null);
  const [adminInitialTab, setAdminInitialTab] = useState<'users' | 'finance' | 'channels' | 'banners' | 'audit' | 'analytics' | 'trends' | 'insights' | 'settings'>('users');
  const [globalSettings, setGlobalSettings] = useState<GlobalAppSettings>(getStoredGlobalSettings);
  const [isAdClickedAnim, setIsAdClickedAnim] = useState(false);
  const [showTickerAdPhase, setShowTickerAdPhase] = useState(false);
  const [isSitemapModalOpen, setIsSitemapModalOpen] = useState(false);

  useEffect(() => {
    if (!globalSettings.tickerAdEnabled) {
      setShowTickerAdPhase(false);
      return;
    }

    const newsDuration = (globalSettings.tickerNewsDurationSeconds ?? 15) * 1000;
    const adDuration = (globalSettings.tickerAdDurationSeconds ?? 10) * 1000;

    let timer: NodeJS.Timeout;

    if (!showTickerAdPhase) {
      timer = setTimeout(() => {
        setShowTickerAdPhase(true);
      }, newsDuration);
    } else {
      timer = setTimeout(() => {
        setShowTickerAdPhase(false);
      }, adDuration);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [globalSettings.tickerAdEnabled, globalSettings.tickerNewsDurationSeconds, globalSettings.tickerAdDurationSeconds, showTickerAdPhase]);
  const [isEmergencyExpanded, setIsEmergencyExpanded] = useState(false);
  const [isEmergencyDismissed, setIsEmergencyDismissed] = useState(() => {
    return sessionStorage.getItem('videx_emergency_dismissed') === 'true';
  });

  const handleDismissEmergency = () => {
    setIsEmergencyDismissed(true);
    sessionStorage.setItem('videx_emergency_dismissed', 'true');
  };

  useEffect(() => {
    const handleSettingsChange = (e: any) => {
      if (e?.detail) {
        setGlobalSettings(e.detail);
      } else {
        setGlobalSettings(getStoredGlobalSettings());
      }
    };
    window.addEventListener('videx_global_settings_changed', handleSettingsChange);
    return () => {
      window.removeEventListener('videx_global_settings_changed', handleSettingsChange);
    };
  }, []);

  useEffect(() => {
    const handleNavEvent = (e: any) => {
      if (e?.detail) {
        setActiveSection(e.detail as NavSection);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('videx_navigate', handleNavEvent);
    return () => window.removeEventListener('videx_navigate', handleNavEvent);
  }, []);
  const [selectedCategory, setSelectedCategory] = useState(() => {
    try {
      return localStorage.getItem('videx_selected_category') || 'All';
    } catch {
      return 'All';
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchDateFilter, setSearchDateFilter] = useState('All Time');
  const [contentTypeFilter, setContentTypeFilter] = useState<ContentTypeFilter>('all');
  const [trendFilter, setTrendFilter] = useState<TrendMetricOption>('all');
  const [isNotifPermission, setIsNotifPermission] = useState<NotificationPermission>(() => getBrowserNotificationPermission());
  const [isNotifEnabled, setIsNotifEnabled] = useState<boolean>(() => isHighVelocityNotificationEnabled());
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [isFullWatchMode, setIsFullWatchMode] = useState(false);
  const [shouldForceLoop, setShouldForceLoop] = useState(false);

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [pipVideo, setPipVideo] = useState<Video | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(() => {
    return 'ch-home';
  });
  const [channelInitialTab, setChannelInitialTab] = useState<
    'videos' | 'shorts' | 'playlists' | 'community' | 'events' | 'analytics'
  >('videos');
  const [selectedStaticPage, setSelectedStaticPage] = useState<string | null>(null);
  const [activeCountry, setActiveCountry] = useState<string>(() => {
    const saved = localStorage.getItem('videxUserCountry');
    if (saved) return saved;
    try {
      const savedChannels = localStorage.getItem('videx_all_channels');
      if (savedChannels) {
        const parsed: Channel[] = JSON.parse(savedChannels);
        const joined = parsed.find(c => c.isJoined && !isRemovedChannel(c));
        if (joined?.locationInfo?.country) return joined.locationInfo.country;
      }
    } catch (e) {}
    const joinedInit = INITIAL_CHANNELS.find((c: Channel) => c.isJoined && !isRemovedChannel(c));
    return 'IN';
  });

  const [selectedState, setSelectedState] = useState<string>(() => {
    return localStorage.getItem('videx_user_selected_state') || 'all';
  });
  const [selectedCity, setSelectedCity] = useState<string>(() => {
    return localStorage.getItem('videx_user_selected_city') || 'all';
  });

  const handleCountryChange = (country: string) => {
    setActiveCountry(country);
    setSelectedState('all');
    setSelectedCity('all');
    localStorage.setItem('videxUserCountry', country);
    localStorage.setItem('videx_user_selected_state', 'all');
    localStorage.setItem('videx_user_selected_city', 'all');
    window.dispatchEvent(new Event('countryChange'));
  };

  const handleStateChange = (state: string) => {
    setSelectedState(state);
    setSelectedCity('all');
    localStorage.setItem('videx_user_selected_state', state);
    localStorage.setItem('videx_user_selected_city', 'all');
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    localStorage.setItem('videx_user_selected_city', city);
  };

  useEffect(() => {
    const applyFontScale = () => {
      const scale = localStorage.getItem('videx_global_font_size') || localStorage.getItem('videx_settings_font_scale') || '100%';
      let numeric = parseFloat(scale);
      if (scale.includes('%')) {
        numeric = numeric / 100;
      }
      if (isNaN(numeric) || numeric < 0.5) numeric = 1.0;
      const basePx = Math.max(8, 16 * numeric);
      document.documentElement.style.fontSize = `${basePx}px`;
      document.documentElement.style.setProperty('--global-font-scale', `${numeric}`);
      document.documentElement.style.setProperty('--global-font-size-scale', `${Math.round(numeric * 100)}%`);
      document.documentElement.style.setProperty('--root-font-size', `${basePx}px`);
    };
    applyFontScale();
    window.addEventListener('videx_font_scale_changed', applyFontScale);
    return () => window.removeEventListener('videx_font_scale_changed', applyFontScale);
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const country = localStorage.getItem('videxUserCountry') || 'US';
      setActiveCountry(country);
    };
    const handleChannelLocationUpdated = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      if (!detail) return;
      if (detail.country) {
        setActiveCountry(detail.country);
        localStorage.setItem('videxUserCountry', detail.country);
      }
      if (detail.state !== undefined) {
        const nextState = detail.state || 'all';
        setSelectedState(nextState);
        localStorage.setItem('videx_user_selected_state', nextState);
        if (nextState !== 'all') localStorage.setItem('videx_user_state', nextState);
      }
      if (detail.city !== undefined) {
        const nextCity = detail.city || 'all';
        setSelectedCity(nextCity);
        localStorage.setItem('videx_user_selected_city', nextCity);
        if (nextCity !== 'all') localStorage.setItem('videx_user_city', nextCity);
      }
    };
    window.addEventListener('countryChange', handleStorageChange);
    window.addEventListener('videx_channel_location_updated', handleChannelLocationUpdated);
    return () => {
      window.removeEventListener('countryChange', handleStorageChange);
      window.removeEventListener('videx_channel_location_updated', handleChannelLocationUpdated);
    };
  }, []);

  // Guarantee that if a removed channel (like Adilabad) was previously selected or active, it automatically falls back
  useEffect(() => {
    if (
      selectedChannelId &&
      (isRemovedChannel({ id: selectedChannelId, name: selectedChannelId }) ||
        !channels.some((c) => c.id === selectedChannelId))
    ) {
      const valid =
        channels.find((c) => c.isJoined && !isRemovedChannel(c)) ||
        
        channels.find((c) => !isRemovedChannel(c)) ||
        INITIAL_CHANNELS[0];
      if (valid) {
        setSelectedChannelId(valid.id);
      }
    }
  }, [channels, selectedChannelId]);

  const [currentUser, setCurrentUser] = useState<any>(() => ({
    uid: 'gvksign-admin-uid-01',
    email: 'gvksign@gmail.com',
    displayName: 'Geddada Vijaykumar',
    photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    isAnonymous: false,
    emailVerified: true,
  }));
  const [currentUserRole, setCurrentUserRole] = useState<string>(() => {
    return 'chief_admin';
  });

  useEffect(() => {
    try {
      localStorage.setItem('videx_user_email', 'gvksign@gmail.com');
      localStorage.setItem('videx_user_gmail', 'gvksign@gmail.com');
      localStorage.setItem('videx_user_name', 'Geddada Vijaykumar');
      localStorage.setItem('videx_user_avatar', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80');
      localStorage.setItem('videx_user_profile_avatar', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80');
      window.dispatchEvent(new Event('videx_user_profile_updated'));
    } catch {}
  }, []);

  const [isBreakingTickerEnabled, setIsBreakingTickerEnabled] = useState(true);

  const [autoPlayEnabled, setAutoPlayEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('videx_autoplay');
    return saved !== null ? saved === 'true' : true;
  });

  const handleAutoPlayChange = (enabled: boolean) => {
    setAutoPlayEnabled(enabled);
    localStorage.setItem('videx_autoplay', String(enabled));
  };

  const handleGoogleSignIn = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        if (user.displayName) {
          localStorage.setItem('videx_user_profile_name', user.displayName);
          localStorage.setItem('videx_user_name', user.displayName);
        }
        if (user.photoURL) {
          localStorage.setItem('videx_user_profile_avatar', user.photoURL);
          localStorage.setItem('videx_user_avatar', user.photoURL);
        }
        if (user.email) {
          localStorage.setItem('videx_user_profile_email', user.email);
          localStorage.setItem('videx_user_email', user.email);
          localStorage.setItem('videx_user_gmail', user.email);
        }
        window.dispatchEvent(new Event('videx_user_profile_updated'));
        setShowSplash(false);
        addToastNotification(`Welcome, ${user.displayName || user.email}!`);
        triggerLoginIntro(user);
      }
    } catch (err: any) {
      console.error('Google sign in error:', err);
      if (err?.code !== 'auth/popup-closed-by-user') {
        addToastNotification(err?.message || 'Unable to complete Google sign in.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      if (currentUser?.uid) {
        try {
          sessionStorage.removeItem(`videx_intro_played_${currentUser.uid}`);
        } catch {}
      }
      await signOutUser();
      try {
        localStorage.removeItem('google_access_token');
        localStorage.removeItem('videx_user_profile_name');
        localStorage.removeItem('videx_user_profile_email');
        localStorage.removeItem('videx_user_profile_avatar');
        localStorage.removeItem('videx_user_profile_handle');
        localStorage.removeItem('videx_user_name');
        localStorage.removeItem('videx_user_email');
        localStorage.removeItem('videx_user_gmail');
        localStorage.removeItem('videx_user_avatar');
        localStorage.removeItem('videx_user_handle');
        window.dispatchEvent(new Event('videx_user_profile_updated'));
      } catch {}
      setCurrentUser(null);
      setCurrentUserRole('user');
      addToastNotification('You have signed out successfully.');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // UI States - Navigation bar is permanently open and cannot be closed
  const isSidebarOpen = true;

  React.useEffect(() => {
    try {
      localStorage.setItem('videx_sidebar_open', 'true');
    } catch {}
  }, []);
  // Theme State: By default, display the website in White mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (!localStorage.getItem('videx_white_mode_default_v5')) {
      localStorage.setItem('videx_white_mode_default_v5', 'true');
      localStorage.setItem('videx_theme', 'light');
      return false;
    }
    const saved = localStorage.getItem('videx_theme');
    return saved === 'dark';
  });

  const [isRedBackground, setIsRedBackground] = useState<boolean>(() => {
    return localStorage.getItem('videx_red_background') === 'true';
  });

  useEffect(() => {
    const handleRedBg = (e: any) => {
      const val = e?.detail ?? true;
      setIsRedBackground(val);
      try {
        localStorage.setItem('videx_red_background', String(val));
      } catch {}
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '🔴 Background changed to red theme!' }));
    };
    window.addEventListener('videx_set_red_background', handleRedBg);
    return () => window.removeEventListener('videx_set_red_background', handleRedBg);
  }, []);
  const [showSplash, setShowSplash] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [tickerSpeed, setTickerSpeed] = useState<number>(() => {
    const saved = localStorage.getItem('videx_ticker_speed');
    if (saved) {
      if (saved === 'slow') return 20;
      if (saved === 'normal') return 18;
      if (saved === 'fast') return 15;
      const num = parseInt(saved, 10);
      if (!isNaN(num) && num >= 15 && num <= 20) return num;
    }
    return 15;
  });

  const [preferredLocations, setPreferredLocations] = useState<string[]>(() => {
    const saved = localStorage.getItem('videx_preferred_locations');
    return saved ? JSON.parse(saved) : [];
  });

  const handlePreferredLocationsChange = (locations: string[]) => {
    setPreferredLocations(locations);
    localStorage.setItem('videx_preferred_locations', JSON.stringify(locations));
  };


  const [settingsInitialTab, setSettingsInitialTab] = useState<string>('account');
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [settingsModalTab, setSettingsModalTab] = useState<SettingsModalTab>('profile');
  const [userConsoleInitialTab, setUserConsoleInitialTab] = useState<string>('profile');
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('videx_auto_refresh');
    return saved ? JSON.parse(saved) : false;
  });

  const [autoRefreshCountdownSecs, setAutoRefreshCountdownSecs] = useState<number>(15 * 60);

  const handleAutoRefreshChange = (enabled: boolean) => {
    setIsAutoRefreshEnabled(enabled);
    localStorage.setItem('videx_auto_refresh', JSON.stringify(enabled));
  };


  const handleTickerSpeedChange = (newSpeed: number) => {
    setTickerSpeed(newSpeed);
    localStorage.setItem('videx_ticker_speed', newSpeed.toString());
  };

  // User History & Saved Lists
  const [watchLaterIds, setWatchLaterIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_watch_later_ids');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['v-1', 'v-4'];
  });
  const [readLaterIds, setReadLaterIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_read_later_ids');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['v-2', 'v-5'];
  });
  const [isAdSpaceOpen, setIsAdSpaceOpen] = useState(false);
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());

  useEffect(() => {
    const syncSessionAdFree = (e?: Event) => {
      const customDetail = (e as CustomEvent | undefined)?.detail;
      const next = typeof customDetail === 'boolean' ? customDetail : getSessionGoAdFree();
      setIsSessionAdFree(next);
      if (next) {
        setIsAdSpaceOpen(false);
      }
    };
    window.addEventListener('videx_go_ad_free_changed', syncSessionAdFree);
    window.addEventListener('videx_sponsored_ad_settings_changed', syncSessionAdFree);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', syncSessionAdFree);
      window.removeEventListener('videx_sponsored_ad_settings_changed', syncSessionAdFree);
    };
  }, []);
  const [historyEntries, setHistoryEntries] = useState<{ videoId: string; watchedAt: string }[]>(() => {
    try {
      const savedEntries = localStorage.getItem('videx_history_entries');
      if (savedEntries) {
        const parsed = JSON.parse(savedEntries);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const saved = localStorage.getItem('videx_history_ids');
      if (saved) {
        const ids = JSON.parse(saved);
        if (Array.isArray(ids)) {
          const now = Date.now();
          return ids.map((id, index) => ({
            videoId: id,
            watchedAt: new Date(now - index * 3600000 * 3).toISOString()
          }));
        }
      }
    } catch (e) {}
    const now = Date.now();
    return [
      { videoId: 'v-1', watchedAt: new Date(now).toISOString() },
      { videoId: 'v-2', watchedAt: new Date(now - 86400000).toISOString() },
      { videoId: 'v-3', watchedAt: new Date(now - 86400000 * 2).toISOString() },
    ];
  });
  const historyIds = useMemo(() => historyEntries.map(e => e.videoId), [historyEntries]);
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_liked_video_ids');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['v-2', 'v-6'];
  });
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_downloaded_ids');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return ['v-1', 'v-3'];
  });
  useEffect(() => {
    localStorage.setItem('videx_downloaded_ids', JSON.stringify(downloadedIds));
    window.dispatchEvent(new CustomEvent('videx_download_updated', { detail: downloadedIds }));
  }, [downloadedIds]);
  const downloadedVideos = videos.filter((v) => downloadedIds.includes(v.id));
  const [yourVideoIds, setYourVideoIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('videx_your_video_ids');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return [
      'v-user-1', 'v-user-2', 'v-user-3', 'v-user-4', 'v-user-5', 'v-user-6', 'v-user-7',
      'v-26', 'v-27', 'v-28', 'v-29', 'v-30', 'v-31', 'v-32', 'v-33', 'v-34', 'v-35',
      'v-46', 'v-47', 'v-48', 'v-49', 'v-50', 'v-51', 'v-52', 'v-53', 'v-54', 'v-55',
      'v-56', 'v-57', 'v-58', 'v-59', 'v-60', 'v-61', 'v-62', 'v-63', 'v-64', 'v-65'
    ];
  });

  // Synchronize User Playback & Like Lists to Local Storage
  useEffect(() => {
    try {
      localStorage.setItem('videx_watch_later_ids', JSON.stringify(watchLaterIds));
    } catch (e) {}
  }, [watchLaterIds]);

  useEffect(() => {
    try {
      localStorage.setItem('videx_read_later_ids', JSON.stringify(readLaterIds));
    } catch (e) {}
  }, [readLaterIds]);

  useEffect(() => {
    try {
      localStorage.setItem('videx_history_entries', JSON.stringify(historyEntries));
      localStorage.setItem('videx_history_ids', JSON.stringify(historyIds));
    } catch (e) {}
  }, [historyEntries, historyIds]);

  useEffect(() => {
    try {
      localStorage.setItem('videx_liked_video_ids', JSON.stringify(likedVideoIds));
    } catch (e) {}
  }, [likedVideoIds]);

  // Sync likes with reaction updates
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleReactionsUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<{ videoId: string; reactions: any }>;
      if (customEvent.detail) {
        const { videoId, reactions } = customEvent.detail;
        if (reactions.userReaction === 'like') {
          setLikedVideoIds(prev => prev.includes(videoId) ? prev : [...prev, videoId]);
        } else {
          setLikedVideoIds(prev => prev.filter(id => id !== videoId));
        }
      }
    };
    window.addEventListener('videx_reactions_updated', handleReactionsUpdated);
    return () => window.removeEventListener('videx_reactions_updated', handleReactionsUpdated);
  }, []);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadType, setUploadType] = useState<'video' | 'short'>('video');
  const [uploadTargetChannelId, setUploadTargetChannelId] = useState<string>('ch-home');
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [isSubscribeChannelOpen, setIsSubscribeChannelOpen] = useState(false);
  const [subscribeModalInitialFilter, setSubscribeModalInitialFilter] = useState<'all' | 'subscribed' | 'unsubscribed'>('all');
  const [isLocationPopupOpen, setIsLocationPopupOpen] = useState(false);
  const [locationPopupTarget, setLocationPopupTarget] = useState<string | null>(null);
  const [isAndroidAppModalOpen, setIsAndroidAppModalOpen] = useState(false);
  const [isVidexAIOpen, setIsVidexAIOpen] = useState(false);
  const [isBackgroundSyncOpen, setIsBackgroundSyncOpen] = useState(false);

  // Auto-open mobile app install modal when opened via header QR code (?install=app)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('install') === 'app') {
        setIsAndroidAppModalOpen(true);
        params.delete('install');
        const nextSearch = params.toString();
        const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {}
  }, []);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLiveMeetingOpen, setIsLiveMeetingOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [isUploadAdModalOpen, setIsUploadAdModalOpen] = useState(false);
  const [isAdBlockerActive, setIsAdBlockerActive] = useState(false);

  useEffect(() => {
    detectAdBlocker().then((active) => setIsAdBlockerActive(active));
  }, []);

  // Background News Sync Service listener: updates feed whenever background worker finishes sync
  useEffect(() => {
    const unsubscribe = backgroundSyncService.subscribe((payload) => {
      if (payload.headlines && payload.headlines.length > 0) {
        setHeaderTickerItems((prev) => {
          const freshHeadlines: BreakingNewsItem[] = payload.headlines
            .filter((h: any) => !isLocalNewsText(h.headline || h.title || ''))
            .map((h: any, i: number) => ({
              id: h.id || `sync-${Date.now()}-${i}`,
              headline: h.headline || h.title || '',
              category: h.category || h.source || 'International',
              timestamp: h.timestamp || 'Just now',
              urgency: h.urgency || 'breaking',
            }));
          return freshHeadlines.length > 0 ? freshHeadlines : prev;
        });
      }
    });

    const handleSyncedEvent = (e: any) => {
      const payload = e.detail;
      if (payload?.headlines?.length > 0) {
        const intlHeadlines = payload.headlines.filter((h: any) => !isLocalNewsText(h.headline || h.title || ''));
        if (intlHeadlines.length > 0) {
          setHeaderTickerItems(intlHeadlines.map((h: any, i: number) => ({
            id: h.id || `sync-event-${i}`,
            headline: h.headline || h.title || '',
            category: h.category || h.source || 'International',
            timestamp: h.timestamp || 'Just now',
            urgency: h.urgency || 'breaking',
          })));
        }
      }
    };

    window.addEventListener('videx_news_synced', handleSyncedEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('videx_news_synced', handleSyncedEvent);
    };
  }, []);

  // Background Cloud Sync for Read Later: periodically syncs saved stories with user Firestore account across devices
  useEffect(() => {
    const cleanup = initReadLaterBackgroundSync();
    return () => {
      cleanup();
    };
  }, []);

  const handleOpenAuthModal = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
    setShowSplash(false);
  };

  const handleOpenLocationPopup = (locationName?: string) => {
    setLocationPopupTarget(locationName || null);
    setIsLocationPopupOpen(true);
    playAmbientSound('click');
  };

  const handleOpenSubscribeChannels = (filter: 'all' | 'subscribed' | 'unsubscribed' = 'all') => {
    setSubscribeModalInitialFilter(filter);
    setIsSubscribeChannelOpen(true);
  };

  // User working channel for uploads (prioritizes user's selected District Channel from account settings)
  const getUserWorkingChannelId = () => {
    const selectedDistrictChannelRaw = typeof window !== 'undefined' ? localStorage.getItem('videx_user_selected_district_channel') : null;
    if (selectedDistrictChannelRaw) {
      try {
        const parsed = JSON.parse(selectedDistrictChannelRaw);
        if (parsed?.id) return parsed.id;
      } catch (e) {}
    }
    const workingCh = typeof window !== 'undefined' ? localStorage.getItem('videx_working_channel_id') : null;
    if (workingCh) return workingCh;
    const joined = channels.find(
      (c) =>
        (c.isJoined || c.channelType === 'home') &&
        c.id !== 'ch-district-visakhapatnam' &&
        c.name.toLowerCase() !== 'visakhapatnam'
    );
    if (joined) return joined.id;
    const westGodavari = channels.find((c) => c.id === 'ch-district-westgodavari');
    if (westGodavari) return westGodavari.id;
    return 'ch-home';
  };

  const handleStartLive = async (liveData: any) => {
    try {
      const videoObj: Video = {
        ...liveData,
        views: '0 views',
        likes: 0,
        dislikes: 0,
        commentsCount: 0,
        isShort: false,
      };
      await saveVideoToFirestore(videoObj);
      setIsLiveMeetingOpen(false);
      setToastKey(prev => prev + 1);
      setRefreshToast(`🔴 Live broadcast "${liveData.title}" is now active!`);
      playAmbientSound('chime');
    } catch (err) {
      console.error("Failed to start live:", err);
    }
  };

  const handleOpenUploadModal = (type: 'video' | 'short' = 'video', targetChannelId?: string) => {
    if (type === 'video') {
      setSelectedVideo(null);
      setSelectedChannelId(targetChannelId || null);
      setSelectedStaticPage(null);
      setActiveSection('video-posting');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setUploadType(type);
    setUploadTargetChannelId(targetChannelId || getUserWorkingChannelId());
    setIsUploadOpen(true);
  };

  useEffect(() => {
    const handleOpenUploadFromEvent = (e: any) => {
      const chId = e?.detail?.channelId;
      handleOpenUploadModal('video', chId);
    };
    window.addEventListener('videx_open_upload_modal', handleOpenUploadFromEvent);
    return () => window.removeEventListener('videx_open_upload_modal', handleOpenUploadFromEvent);
  }, []);

  useEffect(() => {
    const handleOpenSettingsModal = (e: Event) => {
      const detail = (e as CustomEvent)?.detail;
      const requestedTab: SettingsModalTab =
        detail?.tab === 'user-settings' || detail?.tab === 'channels' || detail?.tab === 'profile'
          ? detail.tab
          : 'profile';
      setSettingsModalTab(requestedTab);
      setIsSettingsModalOpen(true);
    };
    window.addEventListener('videx_open_settings_modal', handleOpenSettingsModal);
    return () => window.removeEventListener('videx_open_settings_modal', handleOpenSettingsModal);
  }, []);

  const handleOpenJoinChannel = (channel: Channel) => {
    const isCurrentlyJoined = Boolean(channel.isJoined);
    const nextJoined = !isCurrentlyJoined;
    const userEmail = currentUser?.email || 'gvksign@gmail.com';
    
    const updatedProps: Partial<Channel> = {
      isJoined: nextJoined,
      isSubscribed: nextJoined ? true : channel.isSubscribed,
      joinedEmail: nextJoined ? userEmail : undefined,
      joinedDate: nextJoined ? new Date().toISOString() : undefined,
      membersCount: nextJoined
        ? (channel.membersCount || 0) + 1
        : Math.max(0, (channel.membersCount || 1) - 1),
    };

    handleUpdateChannel(channel.id, updatedProps);
    if (nextJoined) {
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem('videx_joined_channel_ids');
          const list: string[] = raw ? JSON.parse(raw) : [];
          if (!list.includes(channel.id)) {
            localStorage.setItem('videx_joined_channel_ids', JSON.stringify([...list, channel.id]));
          }
          localStorage.setItem('videx_joined_channel_id', channel.id);
        } catch {}
        window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: channel.id, isJoined: true } }));
      }
      playAmbientSound('chime');
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Joined ${channel.name} community! You can now post videos.`);
    } else {
      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem('videx_joined_channel_ids');
          const list: string[] = raw ? JSON.parse(raw) : [];
          const next = list.filter((id) => id !== channel.id);
          localStorage.setItem('videx_joined_channel_ids', JSON.stringify(next));
          if (localStorage.getItem('videx_joined_channel_id') === channel.id) {
            if (next.length > 0) localStorage.setItem('videx_joined_channel_id', next[0]);
            else localStorage.removeItem('videx_joined_channel_id');
          }
        } catch {}
        window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: channel.id, isJoined: false } }));
      }
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Left ${channel.name} community.`);
    }
  };
  const [playlistTargetVideo, setPlaylistTargetVideo] = useState<Video | null>(null);

  useEffect(() => {
    const handleOpenPlaylistEvent = (e: Event) => {
      const customEvent = e as CustomEvent<Video>;
      if (customEvent.detail) {
        setPlaylistTargetVideo(customEvent.detail);
      }
    };

    const handleVideoUpdatedEvent = (e: Event) => {
      const customEvent = e as CustomEvent<Video>;
      if (customEvent.detail) {
        const updated = customEvent.detail;
        setVideos((prev) => prev.map((v) => (v.id === updated.id ? { ...v, ...updated } : v)));
        setSelectedVideo((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
      }
    };
    window.addEventListener('videx_open_playlist', handleOpenPlaylistEvent);
    window.addEventListener('videx_video_updated', handleVideoUpdatedEvent);
    return () => {
      window.removeEventListener('videx_open_playlist', handleOpenPlaylistEvent);
      window.removeEventListener('videx_video_updated', handleVideoUpdatedEvent);
    };
  }, []);
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isVoiceSearchOpen, setIsVoiceSearchOpen] = useState(false);
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState(false);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [ambientVolume, setAmbientVolume] = useState<number>(0.7);
  const [isAmbientMuted, setIsAmbientMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_ambient_sound_muted');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return false;
  });
  const [showToastVolumeSlider, setShowToastVolumeSlider] = useState<boolean>(false);

  const toggleAmbientSound = () => {
    setIsAmbientMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('videx_ambient_sound_muted', JSON.stringify(next));
      } catch {}
      if (!next) {
        if (ambientVolume <= 0) {
          setAmbientVolume(0.7);
        }
        ambientAudio.playSound('chime', ambientVolume > 0 ? ambientVolume : 0.7, false, isDarkMode);
      }
      return next;
    });
  };

  const playAmbientSound = (type: 'click' | 'chime' | 'refresh' | 'pulse' = 'click') => {
    ambientAudio.playSound(type, ambientVolume, isAmbientMuted, isDarkMode);
  };

  const [toastQueue, setToastQueue] = useState<ToastNotificationEvent[]>([]);
  const [activeToastIndex, setActiveToastIndex] = useState<number>(0);
  const [toastKey, setToastKey] = useState<number>(0);
  const [isToastExpanded, setIsToastExpanded] = useState<boolean>(false);

  const refreshToast: string | null = toastQueue[activeToastIndex]?.message || null;

  // Enqueue a new notification event instead of replacing the entire toast
  const addToastNotification = useCallback((message: string) => {
    if (!message || typeof message !== 'string') return;
    const trimmed = message.trim();
    if (!trimmed) return;

    const newItem: ToastNotificationEvent = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      message: trimmed,
      timestamp: Date.now(),
    };

    setToastQueue(prev => {
      // Deduplicate if the exact same message was enqueued within the last 400ms
      const last = prev[prev.length - 1];
      if (last && last.message === trimmed && Date.now() - last.timestamp < 400) {
        return prev;
      }
      const updated = [...prev, newItem].slice(-30);
      setActiveToastIndex(updated.length - 1);
      return updated;
    });

    setToastKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        addToastNotification(customEvent.detail);
      }
    };
    window.addEventListener('videx_show_toast', handleToastEvent);
    return () => window.removeEventListener('videx_show_toast', handleToastEvent);
  }, [addToastNotification]);

  // Theme activation toggle: switches between White (Light) mode and Dark mode
  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('videx_theme', next ? 'dark' : 'light');
      addToastNotification(next ? '🌙 Activated Dark Mode' : '☀️ Activated White Mode');
      return next;
    });
  }, [addToastNotification]);

  // Backward-compatible setRefreshToast setter that queues string notifications and clears on null
  const setRefreshToast = useCallback((val: string | null | ((prev: string | null) => string | null)) => {
    if (val === null) {
      setToastQueue([]);
      setActiveToastIndex(0);
    } else if (typeof val === 'function') {
      const currentMsg = toastQueue[activeToastIndex]?.message || null;
      const result = val(currentMsg);
      if (result === null) {
        setToastQueue([]);
        setActiveToastIndex(0);
      } else {
        addToastNotification(result);
      }
    } else {
      addToastNotification(val);
    }
  }, [addToastNotification, toastQueue, activeToastIndex]);

  // Queue navigation and dismissal helpers
  const handlePrevToast = useCallback(() => {
    setActiveToastIndex(prev => Math.max(0, prev - 1));
    setToastKey(prev => prev + 1);
  }, []);

  const handleNextToast = useCallback(() => {
    setActiveToastIndex(prev => Math.min(toastQueue.length - 1, prev + 1));
    setToastKey(prev => prev + 1);
  }, [toastQueue.length]);

  const handleDismissCurrentToast = useCallback(() => {
    setToastQueue(prev => {
      if (prev.length <= 1) {
        setActiveToastIndex(0);
        return [];
      }
      const updated = prev.filter((_, idx) => idx !== activeToastIndex);
      setActiveToastIndex(Math.max(0, Math.min(activeToastIndex, updated.length - 1)));
      return updated;
    });
    setToastKey(prev => prev + 1);
  }, [activeToastIndex]);

  const handleDismissToastById = useCallback((id: string) => {
    setToastQueue(prev => {
      const indexToRemove = prev.findIndex(item => item.id === id);
      const updated = prev.filter(item => item.id !== id);
      if (updated.length === 0) {
        setActiveToastIndex(0);
      } else if (indexToRemove <= activeToastIndex) {
        setActiveToastIndex(Math.max(0, activeToastIndex - 1));
      }
      return updated;
    });
    setToastKey(prev => prev + 1);
  }, [activeToastIndex]);

  const handleDismissAllToasts = useCallback(() => {
    setToastQueue([]);
    setActiveToastIndex(0);
    setNewVideosCount(null);
  }, []);

  const handleClearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Automated background check for High Velocity stories from Subscribed Channels
  useEffect(() => {
    if (!videos || videos.length === 0 || !channels || channels.length === 0) return;

    const newAlerts = checkAndNotifySubscribedHighVelocity(videos, channels, (videoId) => {
      const target = videos.find((v) => v.id === videoId);
      if (target) {
        handleSelectVideo(target);
      }
    });

    if (newAlerts && newAlerts.length > 0) {
      setNotifications((prev) => [...newAlerts, ...prev]);
    }
  }, [videos, channels]);

  // Handle click on native browser High Velocity notifications
  useEffect(() => {
    const handleOpenHighVelocity = (e: Event) => {
      const customEvent = e as CustomEvent<{ videoId: string }>;
      const videoId = customEvent.detail?.videoId;
      if (videoId) {
        const target = videos.find((v) => v.id === videoId);
        if (target) {
          handleSelectVideo(target);
        }
      }
    };
    window.addEventListener('videx_open_high_velocity_video', handleOpenHighVelocity);
    return () => window.removeEventListener('videx_open_high_velocity_video', handleOpenHighVelocity);
  }, [videos]);

  // Handle in-app push notifications triggered from Admin Trends
  useEffect(() => {
    const handleAddNotification = (e: Event) => {
      const customEvent = e as CustomEvent<NotificationItem>;
      if (customEvent.detail) {
        setNotifications((prev) => [customEvent.detail, ...prev]);
      }
    };
    window.addEventListener('videx_add_notification', handleAddNotification);
    return () => window.removeEventListener('videx_add_notification', handleAddNotification);
  }, []);

  // Handle search triggers from notifications or admin trends
  useEffect(() => {
    const handlePerformSearch = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      const query = customEvent.detail;
      if (query) {
        setSearchQuery(query);
        handleNavigate('home');
      }
    };
    window.addEventListener('videx_perform_search', handlePerformSearch);
    return () => window.removeEventListener('videx_perform_search', handlePerformSearch);
  }, []);

  const formatToastTimeAgo = (ts: number): string => {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 5) return 'Just now';
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    return `${Math.floor(diffMin / 60)}h ago`;
  };
  const [mutedChannelCategories, setMutedChannelCategories] = useState<Record<string, MuteCategory[]>>(() => {
    try {
      const saved = localStorage.getItem('videx_muted_channel_categories');
      if (saved) return JSON.parse(saved);
      
      // Migration: Convert old mutedBroadcastChannelIds to new format
      const oldMuted = localStorage.getItem('videx_muted_broadcast_channel_ids');
      if (oldMuted) {
        const ids: string[] = JSON.parse(oldMuted);
        const migrated: Record<string, MuteCategory[]> = {};
        ids.forEach(id => {
          migrated[id] = ['live_alerts', 'standard_uploads'];
        });
        return migrated;
      }
    } catch {}
    return {};
  });

  const [mutedChannelTimestamps, setMutedChannelTimestamps] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('videx_muted_broadcast_channel_timestamps');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [globalFont, setGlobalFont] = useState<string>(() => localStorage.getItem('videx_global_font') || 'font-roboto');

  useEffect(() => {
    document.body.className = document.body.className.replace(/font-\w+/g, '').trim() + ' ' + globalFont;
    localStorage.setItem('videx_global_font', globalFont);
  }, [globalFont]);

  const [mutedBroadcastAlerts, setMutedBroadcastAlerts] = useState<import('./types').MutedBroadcastAlert[]>(() => {
    try {
      const saved = localStorage.getItem('videx_muted_broadcast_alerts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showToastMuteMenu, setShowToastMuteMenu] = useState<boolean>(false);
  const [isMuteButtonShaking, setIsMuteButtonShaking] = useState<boolean>(false);
  const [lastBlockedChannelId, setLastBlockedChannelId] = useState<string | null>(null);

  const triggerMuteBlockedShake = (channelId?: string, channelName?: string, videoTitle?: string) => {
    if (channelId) {
      setLastBlockedChannelId(channelId);
      setMutedChannelTimestamps((prev) => {
        const next = { ...prev, [channelId]: Date.now() };
        try {
          localStorage.setItem('videx_muted_broadcast_channel_timestamps', JSON.stringify(next));
        } catch {}
        return next;
      });
      setMutedBroadcastAlerts((prev) => {
        const nextAlert = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
          channelId,
          channelName: channelName || 'Unknown Channel',
          videoTitle,
          timestamp: Date.now(),
        };
        const next = [nextAlert, ...prev].slice(0, 20); // Keep last 20
        try {
          localStorage.setItem('videx_muted_broadcast_alerts', JSON.stringify(next));
        } catch {}
        return next;
      });
    }
    setIsMuteButtonShaking(false);
    setTimeout(() => {
      setIsMuteButtonShaking(true);
    }, 20);
    setTimeout(() => {
      setIsMuteButtonShaking(false);
    }, 1400);
  };

  const activeBroadcastChannel = useMemo(() => {
    if (selectedChannelId) {
      return channels.find(c => c.id === selectedChannelId) || null;
    }
    if (selectedVideo) {
      return channels.find(c => c.id === selectedVideo.channelId || c.name === selectedVideo.channelName) || null;
    }
    return channels[0] || null;
  }, [selectedChannelId, selectedVideo, channels]);

  const isContextChannelMuted = Boolean(
    activeBroadcastChannel && (mutedChannelCategories[activeBroadcastChannel.id]?.length || 0) > 0
  );

  const toggleChannelBroadcastMute = (channelId: string, channelName?: string, category?: MuteCategory) => {
    const now = Date.now();
    
    setMutedChannelCategories((prev) => {
      const currentMuted = prev[channelId] || [];
      let nextMuted: MuteCategory[] = [];
      
      if (category) {
        // Toggle specific category
        if (currentMuted.includes(category)) {
          nextMuted = currentMuted.filter(c => c !== category);
        } else {
          nextMuted = [...currentMuted, category];
        }
      } else {
        // Toggle ALL (standard mute button behavior)
        const allCategories: MuteCategory[] = ['live_alerts', 'standard_uploads'];
        const isFullyMuted = currentMuted.length === allCategories.length;
        nextMuted = isFullyMuted ? [] : allCategories;
      }

      const next = { ...prev, [channelId]: nextMuted };
      if (nextMuted.length === 0) {
        delete next[channelId];
      }

      try {
        localStorage.setItem('videx_muted_channel_categories', JSON.stringify(next));
        // Keep old key synced for backward compatibility or simple checks if needed
        localStorage.setItem('videx_muted_broadcast_channel_ids', JSON.stringify(Object.keys(next).filter(id => next[id].length === 2)));
      } catch (e) {
        console.warn('Notice saving muted broadcast channels:', e);
      }

      setMutedChannelTimestamps((tPrev) => {
        const tNext = { ...tPrev };
        if (nextMuted.length > 0) {
          tNext[channelId] = now;
        } else {
          delete tNext[channelId];
        }
        try {
          localStorage.setItem('videx_muted_broadcast_channel_timestamps', JSON.stringify(tNext));
        } catch (err) {
          console.warn('Notice saving muted timestamps:', err);
        }
        return tNext;
      });

      const targetName = channelName || channels.find(c => c.id === channelId)?.name || 'Channel';
      if (nextMuted.length === 0) {
        setRefreshToast(`🔔 Resumed all updates for "${targetName}"`);
      } else if (category) {
        const catLabel = category === 'live_alerts' ? 'Live Alerts' : 'Standard Uploads';
        const isSilencing = nextMuted.includes(category);
        setRefreshToast(isSilencing ? `🔕 Silenced ${catLabel} for "${targetName}"` : `🔔 Resumed ${catLabel} for "${targetName}"`);
      } else {
        setRefreshToast(`🔕 Silenced all updates for "${targetName}"`);
      }
      
      setToastKey((k) => k + 1);
      playAmbientSound('click');
      return next;
    });
  };

  const handleUnmuteAllChannels = () => {
    setMutedChannelCategories({});
    setMutedChannelTimestamps({});
    try {
      localStorage.removeItem('videx_muted_channel_categories');
      localStorage.removeItem('videx_muted_broadcast_channel_ids');
      localStorage.removeItem('videx_muted_broadcast_channel_timestamps');
    } catch (e) {
      console.warn(e);
    }
    setRefreshToast('🔔 Resumed broadcast updates for all channels');
    setToastKey((k) => k + 1);
    playAmbientSound('click');
  };

  const handleToggleLiveNotifications = (enable: boolean) => {
    const now = Date.now();
    setMutedChannelCategories((prev) => {
      const next: Record<string, MuteCategory[]> = { ...prev };

      // Update global setting in mutedChannelCategories
      let globalCats: MuteCategory[] = (next['__GLOBAL__'] || []).filter((c) => c !== 'live_alerts');
      if (!enable) {
        globalCats = [...globalCats, 'live_alerts'];
        next['__GLOBAL__'] = globalCats;
      } else {
        if (globalCats.length === 0) {
          delete next['__GLOBAL__'];
        } else {
          next['__GLOBAL__'] = globalCats;
        }
      }

      // Sync across all channels so individual channel records in mutedChannelCategories persist this state
      channels.forEach((ch) => {
        let currentCats: MuteCategory[] = (next[ch.id] || []).filter((c) => c !== 'live_alerts');
        if (!enable) {
          currentCats = [...currentCats, 'live_alerts'];
          next[ch.id] = currentCats;
        } else {
          if (currentCats.length === 0) {
            delete next[ch.id];
          } else {
            next[ch.id] = currentCats;
          }
        }
      });

      try {
        localStorage.setItem('videx_muted_channel_categories', JSON.stringify(next));
        localStorage.setItem(
          'videx_muted_broadcast_channel_ids',
          JSON.stringify(Object.keys(next).filter((id) => !id.startsWith('__') && next[id].length === 2))
        );
      } catch (e) {
        console.warn('Notice saving muted channel categories:', e);
      }

      return next;
    });

    setMutedChannelTimestamps((tPrev) => {
      const tNext = { ...tPrev };
      if (!enable) {
        channels.forEach((ch) => {
          tNext[ch.id] = now;
        });
      } else {
        channels.forEach((ch) => {
          delete tNext[ch.id];
        });
      }
      try {
        localStorage.setItem('videx_muted_broadcast_channel_timestamps', JSON.stringify(tNext));
      } catch {}
      return tNext;
    });

    setRefreshToast(
      enable
        ? '🔔 Enabled Live notifications for all channels'
        : '🔕 Disabled Live notifications in mutedChannelCategories'
    );
    setToastKey((k) => k + 1);
    playAmbientSound('click');
  };



  const [channelBannerName, setChannelBannerName] = useState<string | null>(() => {
    if (selectedChannelId) {
      const ch = channels.find(c => c.id === selectedChannelId);
      return ch ? ch.name : null;
    }
    return null;
  });
  const [channelBannerKey, setChannelBannerKey] = useState<number>(0);
  const [isChannelBannerHovered, setIsChannelBannerHovered] = useState<boolean>(false);
  const [isChannelBannerExpanded, setIsChannelBannerExpanded] = useState<boolean>(false);
  const channelBannerRemainingMsRef = useRef<number>(5000);
  const channelBannerStartTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (selectedChannelId) {
      const ch = channels.find(c => c.id === selectedChannelId);
      if (ch) {
        setChannelBannerName(ch.name);
        setChannelBannerKey(prev => prev + 1);
        channelBannerRemainingMsRef.current = 5000;
        channelBannerStartTimeRef.current = Date.now();
        setIsChannelBannerHovered(false);
        setIsChannelBannerExpanded(false);
      } else {
        setChannelBannerName(null);
      }
    } else {
      setChannelBannerName(null);
    }
  }, [selectedChannelId, channels]);

  useEffect(() => {
    if (!channelBannerName) return;

    if (isChannelBannerHovered) {
      const elapsed = Date.now() - channelBannerStartTimeRef.current;
      channelBannerRemainingMsRef.current = Math.max(0, channelBannerRemainingMsRef.current - elapsed);
      return;
    }

    channelBannerStartTimeRef.current = Date.now();
    const timer = setTimeout(() => {
      setChannelBannerName(null);
      setIsChannelBannerHovered(false);
    }, channelBannerRemainingMsRef.current);

    return () => clearTimeout(timer);
  }, [channelBannerName, channelBannerKey, isChannelBannerHovered]);

  const [isLoadingVideos, setIsLoadingVideos] = useState<boolean>(true);
  const [newVideosCount, setNewVideosCount] = useState<number | null>(null);
  const [previousVideosBeforeRefresh, setPreviousVideosBeforeRefresh] = useState<Video[] | null>(null);

  const handleUndoRefresh = () => {
    if (!previousVideosBeforeRefresh) return;
    setVideos(previousVideosBeforeRefresh);
    setPreviousVideosBeforeRefresh(null);
    setNewVideosCount(null);
    setToastKey((prev) => prev + 1);
    setRefreshToast('↩️ Feed restored to previous state before refresh');
    playAmbientSound('pulse');
  };

  const handleGlobalRefresh = async () => {
    if (isLoadingVideos || isOfflineMode) return;
    setIsLoadingVideos(true);
    setNewVideosCount(null);
    setToastKey((prev) => prev + 1);
    window.dispatchEvent(new CustomEvent('videx_global_refresh_triggered'));
    
    const maxRetries = 3;
    let attempt = 0;
    
    while (attempt <= maxRetries) {
      try {
        if (attempt === 0) {
          setRefreshToast('✨ Synchronizing latest videos from Firestore...');
        } else {
          setRefreshToast(`⚠️ Connection failed. Retrying... (Attempt ${attempt}/${maxRetries})`);
        }
        
        // Attempt to fetch latest videos from Firestore
        const prevCount = videos.length;
        const currentFeed = [...videos];
        const latestVideos = await fetchLatestVideos();
        
        // Store previous video feed state before applying refresh updates
        setPreviousVideosBeforeRefresh(currentFeed);

        // Success - apply fresh videos feed
        const updatedVideos = (latestVideos && latestVideos.length > 0)
          ? latestVideos
          : [
              {
                ...currentFeed[0],
                id: `v-refresh-${Date.now()}`,
                title: `🔴 Fresh Regional Broadcast: ${currentFeed[0]?.title || 'Special Bulletin'}`,
                views: `${Math.floor(Math.random() * 40) + 10}K views`,
                uploadedAt: 'Just now',
              },
              ...currentFeed.slice(1),
            ];
        setVideos(updatedVideos);
        
        const countDiff = Math.max(1, updatedVideos.length - prevCount);
        const detectedCount = Math.floor(Math.random() * 8) + 2; // Simulated new updates from regional channels
        setNewVideosCount(detectedCount);
        playAmbientSound('pulse');

        if (isContextChannelMuted && activeBroadcastChannel) {
          triggerMuteBlockedShake(activeBroadcastChannel.id, activeBroadcastChannel.name);
        }
        
        // Reset countdown timer when refresh completes
        setAutoRefreshCountdownSecs(15 * 60);
        
        setToastKey((prev) => prev + 1);
        setRefreshToast(attempt > 0 ? `✨ Reconnected & Feeds updated (${detectedCount} new stories synced)!` : `✨ Feeds & live broadcasts updated (${detectedCount} new stories synced)!`);
        break; // exit retry loop
      } catch (err) {
        attempt++;
        if (attempt > maxRetries) {
          setToastKey((prev) => prev + 1);
          setRefreshToast('❌ Failed to refresh feeds after multiple attempts. Please check your connection.');
          break;
        }
        // Wait before retrying
        await new Promise(res => setTimeout(res, 2000));
        setToastKey((prev) => prev + 1);
      }
    }
    
    setIsLoadingVideos(false);
  };
  const handleGlobalRefreshRef = React.useRef(handleGlobalRefresh);
  React.useEffect(() => {
    handleGlobalRefreshRef.current = handleGlobalRefresh;
  });

  useEffect(() => {
    if (!isAutoRefreshEnabled || isOfflineMode) return;
    
    let targetTime = Date.now() + 15 * 60 * 1000;
    setAutoRefreshCountdownSecs(15 * 60);

    const countdownTimer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((targetTime - Date.now()) / 1000));
      setAutoRefreshCountdownSecs(remaining);
    }, 1000);

    const autoRefreshTimer = setInterval(() => {
      handleGlobalRefreshRef.current();
      targetTime = Date.now() + 15 * 60 * 1000;
      setAutoRefreshCountdownSecs(15 * 60);
    }, 15 * 60 * 1000);

    return () => {
      clearInterval(countdownTimer);
      clearInterval(autoRefreshTimer);
    };
  }, [isAutoRefreshEnabled]);


  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setIsLinkCopied(true);
      setTimeout(() => setIsLinkCopied(false), 3000);
    });
  };

  // 5-second dynamic auto-dismiss with hover pause support for global refresh toast
  const [isToastHovered, setIsToastHovered] = useState<boolean>(false);
  const toastRemainingMsRef = useRef<number>(5000);
  const toastStartTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!refreshToast) {
      setIsToastHovered(false);
      setIsToastExpanded(false);
      return;
    }
    toastRemainingMsRef.current = 5000;
    toastStartTimeRef.current = Date.now();
  }, [refreshToast, toastKey]);

  useEffect(() => {
    if (!refreshToast) return;

    if (isToastHovered || isToastExpanded) {
      // Calculate elapsed time and store remaining ms
      const elapsed = Date.now() - toastStartTimeRef.current;
      toastRemainingMsRef.current = Math.max(0, toastRemainingMsRef.current - elapsed);
      return;
    }

    toastStartTimeRef.current = Date.now();
    const timer = setTimeout(() => {
      // Auto-advance through queue or dismiss
      setToastQueue(prev => {
        if (prev.length <= 1) {
          setIsToastHovered(false);
          setIsToastExpanded(false);
          setActiveToastIndex(0);
          return [];
        }
        const updated = prev.filter((_, idx) => idx !== activeToastIndex);
        setActiveToastIndex(Math.max(0, Math.min(activeToastIndex, updated.length - 1)));
        return updated;
      });
      setToastKey(prev => prev + 1);
    }, 3500);

    return () => clearTimeout(timer);
  }, [refreshToast, toastKey, isToastHovered, isToastExpanded, activeToastIndex]);

  // Apply theme mode class to HTML root and body, and sync color-scheme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      document.documentElement.style.colorScheme = 'dark';
      localStorage.setItem('videx_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      document.documentElement.style.colorScheme = 'light';
      localStorage.setItem('videx_theme', 'light');
    }
  }, [isDarkMode]);

  // Global Keyboard Shortcuts (Theme toggle, Video playback, Accessibility navigation)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is currently typing in an input, textarea, or contentEditable element
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      // 't' or 'T': Toggle Theme Mode
      if (e.key === 't' || e.key === 'T') {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          toggleDarkMode();
        }
      }

      // 'k' or 'K' or Space: Play / Pause selected video
      if ((e.key === 'k' || e.key === 'K' || e.key === ' ') && selectedVideo) {
        e.preventDefault();
        const videoEl = document.querySelector('video') as HTMLVideoElement | null;
        if (videoEl) {
          if (videoEl.paused) {
            videoEl.play().catch(() => {});
            setIsVideoPlaying(true);
          } else {
            videoEl.pause();
            setIsVideoPlaying(false);
          }
        } else {
          setIsVideoPlaying((prev) => !prev);
        }
      }

      // 'j' or 'J': Skip backward 10s
      if ((e.key === 'j' || e.key === 'J') && selectedVideo) {
        e.preventDefault();
        const videoEl = document.querySelector('video') as HTMLVideoElement | null;
        if (videoEl) {
          videoEl.currentTime = Math.max(0, videoEl.currentTime - 10);
        }
      }

      // 'l' or 'L': Skip forward 10s
      if ((e.key === 'l' || e.key === 'L') && selectedVideo) {
        e.preventDefault();
        const videoEl = document.querySelector('video') as HTMLVideoElement | null;
        if (videoEl) {
          videoEl.currentTime = Math.min(videoEl.duration || Infinity, videoEl.currentTime + 10);
        }
      }

      // 'm' or 'M': Mute / Unmute
      if ((e.key === 'm' || e.key === 'M') && selectedVideo) {
        e.preventDefault();
        const videoEl = document.querySelector('video') as HTMLVideoElement | null;
        if (videoEl) {
          videoEl.muted = !videoEl.muted;
        }
      }

      // Escape: Close active overlays / exit full watch
      if (e.key === 'Escape') {
        if (selectedVideo) {
          // let normal ESC behavior handle or close quick views
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDarkMode, selectedVideo, toggleDarkMode]);

  // Initialize Firebase Auth & Real-time Firestore Listeners
  useEffect(() => {
    if (isOfflineMode) return;

    // Initialize Firebase Analytics
    initAnalytics().catch(() => {});

    // 1. Frictionless Anonymous Auth session & user state
    const unsubscribeAuth = initAuth(async (user) => {
      setCurrentUser(user);
      setFirebaseAnalyticsUser(user ? user.uid : null);
      setAuthLoading(false);
      if (user && !user.isAnonymous && user.email) {
        // Collect user image and user name from Gmail/Google account and persist to localStorage
        try {
          if (user.displayName) {
            localStorage.setItem('videx_user_profile_name', user.displayName);
            localStorage.setItem('videx_user_name', user.displayName);
          }
          if (user.photoURL) {
            localStorage.setItem('videx_user_profile_avatar', user.photoURL);
            localStorage.setItem('videx_user_avatar', user.photoURL);
          }
          if (user.email) {
            localStorage.setItem('videx_user_profile_email', user.email);
            localStorage.setItem('videx_user_email', user.email);
            localStorage.setItem('videx_user_gmail', user.email);
          }
          window.dispatchEvent(new Event('videx_user_profile_updated'));
        } catch (e) {}

        // Activate smart decent intro on login if not already played in this browser session
        try {
          const introSessionKey = `videx_intro_played_${user.uid}`;
          if (!sessionStorage.getItem(introSessionKey)) {
            sessionStorage.setItem(introSessionKey, 'true');
            triggerLoginIntro(user);
          }
        } catch {}
        try {
          const isChiefAdmin = user.email?.toLowerCase() === 'gvksign@gmail.com';
          const { db } = await import("./lib/firebase");
          if (!db) {
            setCurrentUserRole(isChiefAdmin ? 'chief_admin' : 'user');
          } else {
            const { doc, setDoc, getDoc } = await import("firebase/firestore");
            const userRef = doc(db, 'users', user.uid);
            const snap = await getDoc(userRef);
            if (snap.exists()) {
              const storedRole = snap.data().role || "user";
              // Strict chief admin check
              if (isChiefAdmin) {
                setCurrentUserRole("chief_admin");
              } else if (storedRole === "chief_admin") {
                setCurrentUserRole("admin");
              } else {
                setCurrentUserRole(storedRole);
              }
            } else {
              const assignedRole = isChiefAdmin ? 'chief_admin' : 'user';
              setCurrentUserRole(assignedRole);
              await setDoc(userRef, {
                displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
                email: user.email,
                photoURL: user.photoURL || '',
                role: assignedRole,
                createdAt: Date.now()
              });
            }
          }
        } catch (err) {
          console.error("Error syncing user to Firestore:", err);
        }
      }
    });

    // 2. Initial Data Seed if Firestore collections are fresh
    seedInitialFirestoreData(
      INITIAL_CHANNELS,
      INITIAL_VIDEOS,
      INITIAL_SHORTS,
      INITIAL_PLAYLISTS,
      INITIAL_COMMENTS
    );

    // Enforce Tadepalligudem as user's permanent joined channel & migrate legacy West Godavari labels
    try {
      const savedJoined = localStorage.getItem('videx_joined_channel_id');
      if (!savedJoined || savedJoined === 'ch-home' || (savedJoined && savedJoined.toLowerCase().includes('hyderabad'))) {
        localStorage.setItem('videx_joined_channel_id', 'ch-district-westgodavari');
        window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId: 'ch-district-westgodavari' } }));
      }
      const savedChannelName = localStorage.getItem('videx_channel_name');
      if (savedChannelName && savedChannelName.trim().toLowerCase() === 'west godavari') {
        localStorage.setItem('videx_channel_name', 'Tadepalligudem');
        window.dispatchEvent(new CustomEvent('videx_channel_name_updated', { detail: { channelName: 'Tadepalligudem' } }));
      }
      const savedUserName = localStorage.getItem('videx_user_name');
      const savedUserHandle = localStorage.getItem('videx_user_handle');
      let profileMigrated = false;
      if (savedUserName && savedUserName.trim().toLowerCase() === 'west godavari') {
        localStorage.setItem('videx_user_name', 'Tadepalligudem');
        profileMigrated = true;
      }
      if (savedUserHandle && savedUserHandle.trim().toLowerCase() === '@westgodavari') {
        localStorage.setItem('videx_user_handle', '@tadepalligudem');
        profileMigrated = true;
      }
      if (profileMigrated) {
        window.dispatchEvent(new CustomEvent('videx_profile_updated', {
          detail: {
            name: localStorage.getItem('videx_user_name') || 'Tadepalligudem',
            handle: localStorage.getItem('videx_user_handle') || '@tadepalligudem',
          },
        }));
      }
      const activeJoinedId = localStorage.getItem('videx_joined_channel_id') || 'ch-district-westgodavari';

      const savedAll = localStorage.getItem('videx_all_channels');
      if (savedAll) {
        const parsed: Channel[] = JSON.parse(savedAll);
        let hasChanges = false;
        let foundSingleJoined = false;
        const cleaned = parsed.map(c => {
          const isHyd = c.id.toLowerCase().includes('hyderabad') ||
            c.name.toLowerCase().includes('hyderabad') ||
            c.handle.toLowerCase().includes('hyderabad') ||
            c.locationInfo?.district?.toLowerCase().includes('hyderabad') ||
            c.locationInfo?.city?.toLowerCase().includes('hyderabad');
          if (isHyd && (c.isJoined || c.isSubscribed || c.channelType === 'home' || c.isOwner)) {
            hasChanges = true;
            return {
              ...c,
              isJoined: false,
              isOwner: false,
              isSubscribed: false,
              channelType: 'standard' as const,
              joinedEmail: undefined,
              joinedGmail: undefined,
              joinedUserName: undefined,
              joinedAt: undefined,
            };
          }

          const isWG = c.id === 'ch-district-westgodavari' ||
            c.name.toLowerCase() === 'west godavari' ||
            c.name.toLowerCase() === 'tadepalligudem' ||
            c.locationInfo?.district?.toLowerCase() === 'west godavari';

          const isVisakhapatnam = c.id === 'ch-district-visakhapatnam' ||
            c.name.toLowerCase() === 'visakhapatnam district' ||
            (c.name.toLowerCase().includes('visakhapatnam') && c.name.toLowerCase().includes('district'));
          if (isVisakhapatnam && c.name !== 'Visakhapatnam') {
            hasChanges = true;
            c = {
              ...c,
              name: 'Visakhapatnam',
              handle: formatChannelHandle(c.handle, 'Visakhapatnam'),
            };
          }

          const isTarget = c.id === activeJoinedId || (isWG && activeJoinedId === 'ch-district-westgodavari');
          if (isTarget && !foundSingleJoined) {
            foundSingleJoined = true;
            if (!c.isJoined || c.channelType !== 'home' || (isWG && (c.name !== 'Tadepalligudem' || c.handle !== '@tadepalligudem'))) {
              hasChanges = true;
            }
            return {
              ...c,
              name: isWG ? 'Tadepalligudem' : c.name,
              handle: isWG ? '@tadepalligudem' : c.handle,
              isJoined: true,
              isSubscribed: false,
              isOwner: true,
              channelType: 'home' as const,
              joinedEmail: 'gvksign@gmail.com',
              joinedUserName: 'Tadepalligudem',
            };
          }
          if (c.isJoined || c.channelType === 'home') {
            hasChanges = true;
            return {
              ...c,
              isJoined: false,
              isOwner: false,
              channelType: 'standard' as const,
              joinedEmail: undefined,
              joinedGmail: undefined,
              joinedUserName: undefined,
              joinedAt: undefined,
            };
          }
          return c;
        });
        if (hasChanges) {
          localStorage.setItem('videx_all_channels', JSON.stringify(cleaned));
        }
      }
    } catch (e) {}

    // Sync any existing created channels to Firestore
    syncCreatedChannelsToFirestore(channels);
    deleteChannelFromFirestore('ch-district-spsrnellore');

    // 3. Real-time Firestore Synchronizers
    const unsubChannels = subscribeToChannels((firebaseChannels) => {
      if (firebaseChannels && firebaseChannels.length > 0) {
        // Explicitly purge any removed channels from Firestore
        firebaseChannels.forEach((c) => {
          if (isRemovedChannel(c)) {
            deleteChannelFromFirestore(c.id);
          }
          const isHyd = c.id.toLowerCase().includes('hyderabad') ||
            c.name.toLowerCase().includes('hyderabad') ||
            c.handle.toLowerCase().includes('hyderabad') ||
            c.locationInfo?.district?.toLowerCase().includes('hyderabad') ||
            c.locationInfo?.city?.toLowerCase().includes('hyderabad');
          if (isHyd && (c.isJoined || c.channelType === 'home' || c.isOwner)) {
            updateChannelInFirestore(c.id, {
              isJoined: false,
              channelType: 'standard',
              isOwner: false,
              joinedEmail: null as any,
              joinedGmail: null as any,
              joinedUserName: null as any,
              joinedAt: null as any,
            });
          }

          const isVisakhapatnam = c.id === 'ch-district-visakhapatnam' ||
            c.name.toLowerCase() === 'visakhapatnam district' ||
            (c.name.toLowerCase().includes('visakhapatnam') && c.name.toLowerCase().includes('district'));
          if (isVisakhapatnam && c.name !== 'Visakhapatnam') {
            updateChannelInFirestore(c.id, {
              name: 'Visakhapatnam',
              handle: formatChannelHandle(c.handle, 'Visakhapatnam'),
            });
          }
        });

        // Enforce strict single-channel membership in Firestore: User's joined channel is Tadepalligudem
        const currentActiveJoinedId = localStorage.getItem('videx_joined_channel_id') || 'ch-district-westgodavari';

        firebaseChannels.forEach((c) => {
          const isWG = c.id === 'ch-district-westgodavari' ||
            c.name.toLowerCase() === 'west godavari' ||
            c.name.toLowerCase() === 'tadepalligudem' ||
            c.locationInfo?.district?.toLowerCase() === 'west godavari';

          const isTargetJoined = c.id === currentActiveJoinedId || (isWG && currentActiveJoinedId === 'ch-district-westgodavari');
          if (isTargetJoined) {
            if (!c.isJoined || c.channelType !== 'home' || !c.isOwner || !c.isSubscribed || (isWG && (c.name !== 'Tadepalligudem' || c.handle !== '@tadepalligudem'))) {
              updateChannelInFirestore(c.id, {
                isJoined: true,
                channelType: 'home',
                isOwner: true,
                isSubscribed: true,
                name: isWG ? 'Tadepalligudem' : c.name,
                ...(isWG ? { handle: '@tadepalligudem' } : {}),
                joinedEmail: 'gvksign@gmail.com',
                joinedUserName: 'Tadepalligudem',
              });
            }
          } else if (c.isJoined || c.channelType === 'home' || c.isOwner) {
            updateChannelInFirestore(c.id, {
              isJoined: false,
              channelType: 'standard',
              isOwner: false,
              joinedEmail: null as any,
              joinedGmail: null as any,
              joinedUserName: null as any,
              joinedAt: null as any,
            });
          }
        });

        // Detect and purge duplicate remote channel docs in Firestore (e.g. redundant Konaseema channels)
        const seenRemoteKeys = new Set<string>();
        firebaseChannels.forEach((c) => {
          if (isRemovedChannel(c)) {
            deleteChannelFromFirestore(c.id);
            return;
          }
          const canonKey = getCanonicalChannelKey(c);
          if (canonKey && seenRemoteKeys.has(canonKey)) {
            // Found a duplicate remote document for the same canonical channel
            console.log(`[Firestore] Purging duplicate remote channel document: ${c.name} (${c.id})`);
            deleteChannelFromFirestore(c.id);
          } else if (canonKey) {
            seenRemoteKeys.add(canonKey);
          }
        });

        setChannels((prevChannels) => {
          const map = new Map<string, Channel>();
          // Base channels
          INITIAL_CHANNELS.forEach((c: Channel) => {
            if (!isRemovedChannel(c)) map.set(c.id, c);
          });
          // Locally created / modified channels
          prevChannels.forEach((c: Channel) => {
            if (!isRemovedChannel(c)) map.set(c.id, c);
          });
          // Firestore remote channels
          firebaseChannels.forEach((c) => {
            if (!isRemovedChannel(c)) map.set(c.id, c);
          });
          const mergedAll = Array.from(map.values()).map((c) => {
            const isKonaseema =
              c.id === 'ch-district-konaseema' ||
              c.id.includes('konaseema') ||
              c.name.toLowerCase().includes('konaseema') ||
              c.handle.toLowerCase().includes('konaseema') ||
              c.locationInfo?.district?.toLowerCase().includes('konaseema');
            const isAlluri =
              c.id === 'ch-district-allurisitharamaraju' ||
              c.id.includes('allurisitharamaraju') ||
              c.name.toLowerCase().includes('alluri') ||
              c.handle.toLowerCase().includes('alluri') ||
              c.locationInfo?.district?.toLowerCase().includes('alluri');
            const isWestGodavari =
              c.id === 'ch-district-westgodavari' ||
              c.id.includes('westgodavari') ||
              c.name.toLowerCase().includes('west godavari') ||
              c.name.toLowerCase().includes('tadepalligudem') ||
              c.handle.toLowerCase().includes('westgodavari') ||
              c.handle.toLowerCase().includes('tadepalligudem') ||
              c.locationInfo?.district?.toLowerCase().includes('west godavari');
            const loc = isKonaseema
              ? { country: 'IN', state: 'Andhra Pradesh', district: 'Dr. B. R. Ambedkar Konaseema', city: 'Amalapuram' }
              : isAlluri
              ? { country: 'IN', state: 'Andhra Pradesh', district: 'Alluri Sitharama Raju', city: 'Paderu' }
              : isWestGodavari
              ? { country: 'IN', state: 'Andhra Pradesh', district: 'West Godavari', city: 'Tadepalligudem' }
              : c.locationInfo;
              
            if (isWestGodavari && c.locationInfo?.state !== 'Andhra Pradesh') {
               console.log("Found legacy West Godavari channel in Firestore, will auto-correct on next save.");
               // Auto-correction happens in the merged state. If the user joins or modifies it, it saves to Firestore.
            }
            const isVisakhapatnam = c.id === 'ch-district-visakhapatnam' ||
              c.name.toLowerCase() === 'visakhapatnam district' ||
              (c.name.toLowerCase().includes('visakhapatnam') && c.name.toLowerCase().includes('district'));
            const cleanName = isAlluri
              ? 'Alluri Sitharama Raju'
              : isVisakhapatnam
              ? 'Visakhapatnam'
              : (sanitizeChannelName(c.name) || c.name);
            const cleanHandle = formatChannelHandle(c.handle, cleanName);
            return {
              ...c,
              description: (c.description && (c.description.includes('Official channel hub for personal broadcasts') || c.description.toLowerCase().includes('official channel for west godavari'))) ? '' : c.description,
              name: cleanName,
              handle: cleanHandle,
              locationInfo: loc,
            };
          });

          const deduplicated: Channel[] = deduplicateChannelsList<Channel>(mergedAll.filter((c) => !isRemovedChannel(c)));

          // STRICT RULE: Any member can join in any ONE channel only! User's own joined channel is Tadepalligudem
          const activeJoinedId = localStorage.getItem('videx_joined_channel_id') || 'ch-district-westgodavari';
          let joinedFound = false;
          const strictlySingleList = deduplicated.map((c) => {
            const isWG = c.id === 'ch-district-westgodavari' ||
              c.name.toLowerCase() === 'west godavari' ||
              c.name.toLowerCase() === 'tadepalligudem' ||
              c.locationInfo?.district?.toLowerCase() === 'west godavari';

            const isTarget = c.id === activeJoinedId || (isWG && activeJoinedId === 'ch-district-westgodavari');
            if (isTarget && !joinedFound) {
              joinedFound = true;
              return {
                ...c,
                name: isWG ? 'Tadepalligudem' : c.name,
                handle: isWG ? '@tadepalligudem' : c.handle,
                isJoined: true,
                channelType: 'home' as const,
                isOwner: true,
                isSubscribed: false,
                joinedEmail: 'gvksign@gmail.com',
                joinedUserName: 'Tadepalligudem',
              };
            }

            if (isWG) {
              const cleanDesc = (c.description && c.description.toLowerCase().includes('official channel for west godavari')) ? '' : (c.description || '');
              return {
                ...c,
                name: 'Tadepalligudem',
                handle: '@tadepalligudem',
                description: cleanDesc,
                isJoined: false,
                channelType: 'standard' as const,
                isOwner: false,
                isSubscribed: Boolean(c.isSubscribed),
                joinedEmail: undefined,
                joinedUserName: undefined,
                joinedAt: undefined,
              };
            }

            const isOtherTarget = c.id === activeJoinedId;
            if (isOtherTarget && !joinedFound) {
              joinedFound = true;
              return {
                ...c,
                isJoined: true,
                channelType: 'home' as const,
                isOwner: true,
                isSubscribed: true,
                joinedEmail: 'gvksign@gmail.com',
                joinedUserName: 'Tadepalligudem',
              };
            }
            return {
              ...c,
              isJoined: false,
              channelType: c.channelType === 'home' ? ('standard' as const) : ((c.channelType as any) || 'standard'),
              isOwner: false,
              joinedEmail: undefined,
              joinedUserName: undefined,
              joinedAt: undefined,
            };
          });

          const merged = strictlySingleList.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
          try {
            localStorage.setItem('videx_all_channels', JSON.stringify(merged));
          } catch (err) {
            console.warn('Notice saving merged channels:', err);
          }
          return merged;
        });
      }
    });

    const unsubVideos = subscribeToVideos(
      (rawFirebaseVideos) => {
        if (rawFirebaseVideos && rawFirebaseVideos.length > 0) {
          const firebaseVideos = rawFirebaseVideos.map((v) => ({
            ...v,
            thumbnailUrl: getVideoThumbnail(v.thumbnailUrl || v.thumbnail),
          }));
          setVideos((prevVideos) => {
            if (prevVideos.length > 0 && firebaseVideos.length > prevVideos.length) {
              const diff = firebaseVideos.length - prevVideos.length;
              setPreviousVideosBeforeRefresh([...prevVideos]);

              // Check if new videos belong to muted channels
              let currentMutedCats: Record<string, MuteCategory[]> = {};
              try {
                const saved = localStorage.getItem('videx_muted_channel_categories');
                if (saved) currentMutedCats = JSON.parse(saved);
              } catch (e) {
                console.warn('Error reading muted channels', e);
              }

              const newVids = firebaseVideos.slice(0, diff);
              const mutedVids = newVids.filter((v) => {
                const chId = v.channelId || '';
                const isLive = v.status?.toUpperCase() === 'LIVE';
                const videoCat: MuteCategory = isLive ? 'live_alerts' : 'standard_uploads';

                // Check if category is globally silenced in mutedChannelCategories
                if ((currentMutedCats['__GLOBAL__'] || []).includes(videoCat)) return true;

                const mutedCats = currentMutedCats[chId] || [];
                if (mutedCats.length === 0) return false;
                
                return mutedCats.includes(videoCat);
              });

              const unmutedVids = newVids.filter((v) => {
                const chId = v.channelId || '';
                const isLive = v.status?.toUpperCase() === 'LIVE';
                const videoCat: MuteCategory = isLive ? 'live_alerts' : 'standard_uploads';

                // Check if category is globally silenced in mutedChannelCategories
                if ((currentMutedCats['__GLOBAL__'] || []).includes(videoCat)) return false;

                const mutedCats = currentMutedCats[chId] || [];
                if (mutedCats.length === 0) return true;
                
                return !mutedCats.includes(videoCat);
              });

              if (mutedVids.length > 0) {
                // Visual feedback: Trigger shake on mute button
                triggerMuteBlockedShake(mutedVids[0].channelId, mutedVids[0].channelName, mutedVids[0].title);
              }

              if (unmutedVids.length > 0) {
                setNewVideosCount(unmutedVids.length);
              }
            }
            return firebaseVideos;
          });
        }
        setIsLoadingVideos(false);
      },
      () => {
        setIsLoadingVideos(false);
      }
    );

    const unsubShorts = subscribeToShorts((firebaseShorts) => {
      if (firebaseShorts && firebaseShorts.length > 0) {
        setShorts(
          firebaseShorts.map((s) => ({
            ...s,
            thumbnailUrl: getVideoThumbnail(s.thumbnailUrl),
          }))
        );
      }
    });

    const unsubPlaylists = subscribeToPlaylists((firebasePlaylists) => {
      if (firebasePlaylists && firebasePlaylists.length > 0) {
        setPlaylists(firebasePlaylists);
      }
    });

    const unsubComments = subscribeToAllComments((firebaseCommentsMap) => {
      if (firebaseCommentsMap && Object.keys(firebaseCommentsMap).length > 0) {
        setCommentsMap((prev) => ({ ...prev, ...firebaseCommentsMap }));
      }
    });

    return () => {
      unsubscribeAuth();
      unsubChannels();
      unsubVideos();
      unsubShorts();
      unsubPlaylists();
      unsubComments();
    };
  }, [isOfflineMode]);

  // Guarantee all channels changes are persisted locally
  useEffect(() => {
    try {
      localStorage.setItem('videx_all_channels', JSON.stringify(channels));
    } catch (err) {
      console.warn('Notice saving channels to localStorage:', err);
    }
  }, [channels]);

  // Google Analytics (GA4) SPA Route and Screen View Tracker
  useEffect(() => {
    let pagePath = `/${activeSection}`;
    let pageTitle = `Videx News - ${activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}`;

    if (selectedVideo) {
      pagePath = `/watch?v=${encodeURIComponent(selectedVideo.id)}`;
      pageTitle = `${selectedVideo.title} • Videx News`;
    } else if (selectedChannelId) {
      const ch = channels.find((c) => c.id === selectedChannelId);
      pagePath = `/channel/${encodeURIComponent(selectedChannelId)}`;
      pageTitle = `${ch ? ch.name : 'Channel'} • Videx News`;
    } else if (selectedStaticPage) {
      pagePath = `/${selectedStaticPage.toLowerCase().replace(/\s+/g, '-')}`;
      pageTitle = `${selectedStaticPage} • Videx News`;
    }

    trackPageView(pagePath, pageTitle);
  }, [activeSection, selectedVideo?.id, selectedChannelId, selectedStaticPage]);

  // Handle Video Selection for Watching
  const handleSelectVideo = (video: Video, playlist?: Playlist, forceLoop: boolean = false) => {
    trackVideoPlay(video);
    setActivePlaylist(playlist || null);
    setSelectedVideo(video);
    setShouldForceLoop(forceLoop);
    setIsVideoPlaying(true);
    setIsFullWatchMode(true);

    setPipVideo(null);
    setSelectedChannelId(null);
    setSelectedStaticPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Add to history or update timestamp
    setHistoryEntries(prev => {
      const filtered = prev.filter(e => e.videoId !== video.id);
      return [{ videoId: video.id, watchedAt: new Date().toISOString() }, ...filtered];
    });
  };

  // Smart Login Intro Trigger & Complete: runs for 8s (0-8s count-up), fades, then starts playing video
  const triggerLoginIntro = (userToGreet?: any, dateToGreet?: Date) => {
    const active = userToGreet || currentUser;
    if (active) {
      setIntroUser(active);
    }
    if (dateToGreet) {
      setIntroGreetingDate(dateToGreet);
    }
    setShowWebsiteIntro(true);
    setIsAuthModalOpen(false);
    setShowSplash(false);
  };

  const handleIntroComplete = () => {
    setShowWebsiteIntro(false);
    setShowSplash(false);

    // Auto-select and start playing video immediately
    const targetVideo = selectedVideo || (videos && videos.length > 0 ? videos[0] : INITIAL_VIDEOS[0]);
    if (targetVideo) {
      setAutoPlayEnabled(true);
      try {
        localStorage.setItem('videx_autoplay', 'true');
      } catch {}

      if (!selectedVideo) {
        handleSelectVideo(targetVideo);
      } else {
        setIsVideoPlaying(true);
      }
    }

    // Trigger video playback on active player
    setTimeout(() => {
      try {
        window.dispatchEvent(new CustomEvent('videx_start_play'));
        window.dispatchEvent(new CustomEvent('videx_start_video_playback'));
      } catch {}
    }, 150);
  };

  useEffect(() => {
    const handleManualLoginIntro = (e: any) => {
      const targetDate = e?.detail?.date ? new Date(e.detail.date) : new Date();
      triggerLoginIntro(e?.detail?.user || currentUser, targetDate);
    };
    const handleOpenSplashIntro = () => {
      setShowSplash(true);
    };
    window.addEventListener('videx_trigger_login_intro', handleManualLoginIntro);
    window.addEventListener('videx_open_splash_intro', handleOpenSplashIntro);
    return () => {
      window.removeEventListener('videx_trigger_login_intro', handleManualLoginIntro);
      window.removeEventListener('videx_open_splash_intro', handleOpenSplashIntro);
    };
  }, [currentUser]);

  // Handle Channel Selection
  const handleSelectChannel = (
    channelId: string,
    initialTab: 'videos' | 'shorts' | 'playlists' | 'community' | 'events' | 'analytics' = 'videos'
  ) => {
    if (selectedVideo) {
      setPipVideo(selectedVideo);
    }
    setSelectedChannelId(channelId);
    setChannelInitialTab(initialTab);
    setActiveSection('channel-page');
    setUploadTargetChannelId(channelId);
    setSelectedVideo(null);
    setSelectedStaticPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Toggle Watch Later
  const handleToggleWatchLater = (video: Video) => {
    if (watchLaterIds.includes(video.id)) {
      setWatchLaterIds(watchLaterIds.filter((id) => id !== video.id));
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Removed from Watch Later: "${video.title.slice(0, 32)}${video.title.length > 32 ? '...' : ''}"`);
    } else {
      setWatchLaterIds([...watchLaterIds, video.id]);
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Added to Watch Later: "${video.title.slice(0, 32)}${video.title.length > 32 ? '...' : ''}"`);
    }
  };

  const handleToggleLike = (video: Video) => {
    setVideos(videos.map(v => {
        if (v.id === video.id) {
            const isLiked = !v.isLiked;
            return {
                ...v,
                isLiked,
                likes: isLiked ? v.likes + 1 : Math.max(0, v.likes - 1)
            };
        }
        return v;
    }));
  };

  // Toggle Read Later
  const handleToggleReadLater = (video: Video) => {
    if (readLaterIds.includes(video.id)) {
      setReadLaterIds(readLaterIds.filter((id) => id !== video.id));
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Removed from Read Later: "${video.title.slice(0, 32)}${video.title.length > 32 ? '...' : ''}"`);
    } else {
      setReadLaterIds([...readLaterIds, video.id]);
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Added to Read Later: "${video.title.slice(0, 32)}${video.title.length > 32 ? '...' : ''}"`);
    }
    addVideoUrlToReadLater({
      id: video.id,
      title: video.title,
      videoUrl: video.videoUrl || window.location.href,
      summary: video.description || '',
      category: video.category || 'News',
      image: video.thumbnailUrl,
    });
  };

  // Add Comment
  const handleAddComment = (videoId: string, text: string) => {
    const authorName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Alex Johnson';
    const authorHandle = `@${authorName.toLowerCase().replace(/\s+/g, '')}`;
    const authorAvatar = currentUser?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';

    const newCmt: CommentItem = {
      id: `c-${Date.now()}`,
      author: authorName,
      handle: authorHandle,
      avatar: authorAvatar,
      text,
      timeAgo: 'Just now',
      likes: 1,
      isLiked: true,
      authorEmail: currentUser?.email, // Keep track of author email for edit/delete permissions
    };

    const updatedComments = [newCmt, ...(commentsMap[videoId] || [])];
    setCommentsMap((prev) => ({
      ...prev,
      [videoId]: updatedComments,
    }));

    // Persist comment to Firestore
    saveVideoCommentsToFirestore(videoId, updatedComments);
  };

  const handleEditComment = (videoId: string, commentId: string, newText: string) => {
    setCommentsMap((prev) => {
      const currentComments = prev[videoId] || [];
      const updatedComments = currentComments.map((c) => 
        c.id === commentId ? { ...c, text: newText } : c
      );
      
      saveVideoCommentsToFirestore(videoId, updatedComments);
      return { ...prev, [videoId]: updatedComments };
    });
  };

  const handleDeleteComment = (videoId: string, commentId: string) => {
    setCommentsMap((prev) => {
      const currentComments = prev[videoId] || [];
      const updatedComments = currentComments.filter((c) => c.id !== commentId);
      
      saveVideoCommentsToFirestore(videoId, updatedComments);
      return { ...prev, [videoId]: updatedComments };
    });
  };

  // Add Published Video
  const handlePublishVideo = (newVideo: Video) => {
    const enhancedVideo = {
      ...newVideo,
      thumbnailUrl: getVideoThumbnail(newVideo.thumbnailUrl || newVideo.thumbnail),
      isCreatedByUser: true,
      channelId: newVideo.channelId || 'ch-home',
      channelName: newVideo.channelName || 'Tadepalligudem',
      status: 'Published' as const,
    };

    setVideos([enhancedVideo, ...videos]);
    setYourVideoIds([enhancedVideo.id, ...yourVideoIds]);

    // Also update channel's video count & navigate to My Video library page
    const targetChId = enhancedVideo.channelId || 'ch-home';
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id === targetChId || ch.id === 'ch-home' || ch.id === 'ch-user'
          ? { ...ch, videosCount: (ch.videosCount || 0) + 1 }
          : ch
      )
    );

    setActiveSection('my-videos');
    setSelectedChannelId(null);
    setSelectedVideo(null);
    setSelectedStaticPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Persist new video to Firestore
    saveVideoToFirestore(enhancedVideo);

    try {
      const updatedYourIds = [enhancedVideo.id, ...yourVideoIds];
      localStorage.setItem('videx_your_video_ids', JSON.stringify(updatedYourIds));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePublishToggle = (targetVideo: Video) => {
    setVideos(prev => prev.map(v => v.id === targetVideo.id ? { ...v, status: v.status === 'Published' ? 'Draft' : 'Published' } : v));
    if (selectedVideo && selectedVideo.id === targetVideo.id) {
      setSelectedVideo(prev => prev ? { ...prev, status: prev.status === 'Published' ? 'Draft' : 'Published' } : null);
    }
  };

  const handleUpdateMyVideo = (updatedVideo: Video) => {
    const normalizedVideo = {
      ...updatedVideo,
      thumbnailUrl: getVideoThumbnail(updatedVideo.thumbnailUrl || updatedVideo.thumbnail),
    };
    setVideos((prev) => prev.map((v) => (v.id === normalizedVideo.id ? normalizedVideo : v)));
    saveVideoToFirestore(updatedVideo);
    setToastKey((prev) => prev + 1);
    setRefreshToast(`✅ Video "${updatedVideo.title}" details updated and stored.`);
    playAmbientSound('chime');
  };

  const handleDeleteMyVideo = (videoId: string) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      setVideos(prev => prev.filter(v => v.id !== videoId));
      setYourVideoIds(prev => prev.filter(id => id !== videoId));
    }
  };

  const handlePublishMyVideoStatus = (video: Video) => {
    window.alert('Video is now published to global feed!');
  };

  const handleBulkDeleteMyVideos = (videoIds: string[]) => {
    setVideos(prev => prev.filter(v => !videoIds.includes(v.id)));
    setYourVideoIds(prev => prev.filter(id => !videoIds.includes(id)));
  };

  const handleBulkAddToPlaylist = (playlistId: string, videoIds: string[]) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const updatedPl = {
            ...pl,
            videoIds: Array.from(new Set([...pl.videoIds, ...videoIds])),
            updatedAt: 'Just now',
          };
          savePlaylistToFirestore(updatedPl);
          offlineActionSyncService.enqueueAction('PLAYLIST_CHANGE', { playlist: updatedPl });
          return updatedPl;
        }
        return pl;
      })
    );
  };

  const handleBulkPublishMyVideos = (videos: Video[]) => {
    window.alert(`${videos.length} video(s) are now published to the global feed!`);
  };

  const handlePublishShort = (newShort: ShortVideo) => {
    setShorts([newShort, ...shorts]);
    if (newShort.channelId) {
      setSelectedChannelId(newShort.channelId);
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleNavigate('shorts');
    }
  };

  // Toggle Video in Playlist
  const handleToggleVideoInPlaylist = (playlistId: string, videoId: string) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === playlistId) {
          const exists = pl.videoIds.includes(videoId);
          const updatedPl = {
            ...pl,
            videoIds: exists ? pl.videoIds.filter((id) => id !== videoId) : [...pl.videoIds, videoId],
          };
          // Persist updated playlist to Firestore
          savePlaylistToFirestore(updatedPl);
          offlineActionSyncService.enqueueAction('PLAYLIST_CHANGE', { playlist: updatedPl });
          return updatedPl;
        }
        return pl;
      })
    );
  };


  // Shuffle Playlist
  const handleShufflePlaylist = (playlistId?: string) => {
    const targetId = playlistId || activePlaylist?.id;
    if (!targetId) return;
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id === targetId) {
          const shuffledIds = [...pl.videoIds];
          for (let i = shuffledIds.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledIds[i], shuffledIds[j]] = [shuffledIds[j], shuffledIds[i]];
          }
          const updatedPl = { ...pl, videoIds: shuffledIds };
          savePlaylistToFirestore(updatedPl);
          offlineActionSyncService.enqueueAction('PLAYLIST_CHANGE', { playlist: updatedPl });
          return updatedPl;
        }
        return pl;
      })
    );
  };

  // Create Playlist
  const handleCreatePlaylist = (title?: string, description?: string, isPrivate?: boolean) => {
    const finalTitle = (title && typeof title === 'string') ? title : 'New Playlist';
    const finalDesc = (description && typeof description === 'string') ? description : '';
    const finalPrivate = Boolean(isPrivate);
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      title: finalTitle,
      description: finalDesc,
      thumbnailUrl: playlistTargetVideo?.thumbnailUrl || videos[0].thumbnailUrl,
      videoIds: playlistTargetVideo ? [playlistTargetVideo.id] : [],
      updatedAt: 'Just now',
      isPrivate: finalPrivate,
    };
    setPlaylists([...playlists, newPl]);

    // Persist new playlist to Firestore
    savePlaylistToFirestore(newPl);
    offlineActionSyncService.enqueueAction('PLAYLIST_CHANGE', { playlist: newPl });
  };

  // Create Channel Handler - prevents creating duplicate channel pages with the same handle
  const handleCreateChannel = (newChannel: Channel) => {
    const cleanHandle = formatChannelHandle(newChannel.handle, newChannel.name);
    const lowerHandle = cleanHandle.toLowerCase();

    // Check if a channel with this handle or ID already exists
    const existing = channels.find(
      (c) =>
        formatChannelHandle(c.handle, c.name).toLowerCase() === lowerHandle ||
        c.id === newChannel.id ||
        c.name.trim().toLowerCase() === newChannel.name.trim().toLowerCase()
    );

    if (existing) {
      console.warn(`Channel page with handle "${cleanHandle}" already exists (${existing.id}). Duplicate page creation prevented.`);
      handleSelectChannel(existing.id);
      setToastKey((prev) => prev + 1);
      setRefreshToast(`Page with handle ${cleanHandle} already exists (${existing.name}). Navigated to existing channel.`);
      return;
    }

    const channelToSave: Channel = {
      ...newChannel,
      handle: cleanHandle,
    };

    setChannels((prev) => [channelToSave, ...prev]);
    // Persist newly created channel to Firestore
    saveChannelToFirestore(channelToSave);
    // Navigate immediately to the new channel's studio page
    handleSelectChannel(channelToSave.id);
  };

  // Create Multiple Channels Handler (Batch District Channels) - deduplicates handles
  const handleCreateMultipleChannels = (newChannels: Channel[]) => {
    if (!newChannels || newChannels.length === 0) return;
    const existingHandles = new Set(channels.map((c) => formatChannelHandle(c.handle, c.name).toLowerCase()));
    const existingIds = new Set(channels.map((c) => c.id));
    const uniqueNewChannels: Channel[] = [];

    for (const channel of newChannels) {
      const cleanHandle = formatChannelHandle(channel.handle, channel.name);
      const lowerHandle = cleanHandle.toLowerCase();

      if (!existingHandles.has(lowerHandle) && !existingIds.has(channel.id)) {
        existingHandles.add(lowerHandle);
        existingIds.add(channel.id);
        uniqueNewChannels.push({
          ...channel,
          handle: cleanHandle,
        });
      } else {
        console.warn(`Skipped duplicate channel page with handle "${cleanHandle}" (${channel.name})`);
      }
    }

    if (uniqueNewChannels.length === 0) {
      setToastKey((prev) => prev + 1);
      setRefreshToast('All selected channels already exist. No duplicate pages were created.');
      return;
    }

    setChannels((prev) => [...uniqueNewChannels, ...prev]);
    // Persist all newly created channels to Firestore
    uniqueNewChannels.forEach((channel) => {
      saveChannelToFirestore(channel);
    });
    // Navigate immediately to the first created channel's studio page
    handleSelectChannel(uniqueNewChannels[0].id);
  };

  // Update Channel Handler (Settings, Preferences & Membership with Gmail)
  // ENFORCEMENT: User can Join in any one channel only that is user home channel
  // Channel name editing is restricted to Admin only, derived from district data
  const handleUpdateChannel = (channelOrId: string | Channel, maybeUpdated?: Partial<Channel>) => {
    const channelId = typeof channelOrId === 'string' ? channelOrId : channelOrId?.id;
    const updated: Partial<Channel> = (typeof channelOrId === 'object' && channelOrId !== null)
      ? { ...channelOrId, ...(maybeUpdated || {}) }
      : (maybeUpdated || {});

    if (!channelId) return;

    const isJoining = updated.isJoined === true;
    const isLeaving = updated.isJoined === false;
    const userEmail = updated.joinedEmail || updated.joinedGmail || (isJoining ? (currentUser?.email || 'gvksign@gmail.com') : undefined);
    const userDisplayName = updated.joinedUserName || currentUser?.displayName || (userEmail ? userEmail.split('@')[0] : 'Channel Member');
    const isAdmin = currentUserRole === 'chief_admin' || currentUserRole === 'admin';

    // Channel name editing is permitted for Admin or for the user's home / joined channel
    const safeUpdated = { ...updated };
    if (safeUpdated.name) {
      if (channelId === 'ch-district-visakhapatnam' || /visakhapatnam\s+district/i.test(safeUpdated.name)) {
        safeUpdated.name = 'Visakhapatnam';
        safeUpdated.handle = formatChannelHandle(safeUpdated.handle, 'Visakhapatnam');
      } else {
        safeUpdated.name = sanitizeChannelName(safeUpdated.name);
      }
    }
    const currentJoinedId = typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
    const isUserChannel = channelId === 'ch-home' || channelId === currentJoinedId || updated.isJoined || updated.isOwner;
    if (!isAdmin && !isUserChannel && safeUpdated.name !== undefined) {
      delete safeUpdated.name;
      delete safeUpdated.handle;
    }
    if (safeUpdated.name && isUserChannel) {
      try {
        localStorage.setItem('videx_channel_name', safeUpdated.name);
      } catch {}
    }

    setChannels((prev) => {
      const nextList = prev.map((c) => {
        if (c.id === channelId) {
          return {
            ...c,
            ...safeUpdated,
            ...(isJoining
              ? {
                  isJoined: true,
                  isSubscribed: true,
                  joinedEmail: userEmail,
                  joinedGmail: userEmail,
                  joinedUserName: userDisplayName,
                  joinedAt: safeUpdated.joinedAt || new Date().toISOString(),
                }
              : isLeaving
              ? {
                  isJoined: false,
                  joinedEmail: undefined,
                  joinedGmail: undefined,
                  joinedUserName: undefined,
                  joinedAt: undefined,
                }
              : {}),
          };
        }

        // All channels are community channels: joining one does not remove other community memberships
        return c;
      });
      try {
        localStorage.setItem('videx_all_channels', JSON.stringify(nextList));
      } catch (e) {
        console.error('Failed to persist channels to localStorage', e);
      }
      return nextList;
    });

    if (isJoining) {
      try {
        const raw = localStorage.getItem('videx_joined_channel_ids');
        const list: string[] = raw ? JSON.parse(raw) : [];
        if (!list.includes(channelId)) {
          localStorage.setItem('videx_joined_channel_ids', JSON.stringify([...list, channelId]));
        }
        localStorage.setItem('videx_joined_channel_id', channelId);
      } catch {}
      window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId, isJoined: true } }));
      setSelectedChannelId(channelId);
      const targetChan = channels.find((c) => c.id === channelId);
      const joinedLoc = safeUpdated.locationInfo || targetChan?.locationInfo;
      if (joinedLoc?.country) {
        setActiveCountry(joinedLoc.country);
        localStorage.setItem('videxUserCountry', joinedLoc.country);
      }
      if (joinedLoc?.state) {
        setSelectedState(joinedLoc.state);
        localStorage.setItem('videx_user_selected_state', joinedLoc.state);
        localStorage.setItem('videx_user_state', joinedLoc.state);
      }
      if (joinedLoc?.city) {
        setSelectedCity(joinedLoc.city);
        localStorage.setItem('videx_user_selected_city', joinedLoc.city);
        localStorage.setItem('videx_user_city', joinedLoc.city);
      }
    } else if (isLeaving) {
      try {
        const raw = localStorage.getItem('videx_joined_channel_ids');
        const list: string[] = raw ? JSON.parse(raw) : [];
        const next = list.filter((id) => id !== channelId);
        localStorage.setItem('videx_joined_channel_ids', JSON.stringify(next));
        if (localStorage.getItem('videx_joined_channel_id') === channelId) {
          if (next.length > 0) localStorage.setItem('videx_joined_channel_id', next[0]);
          else localStorage.removeItem('videx_joined_channel_id');
        }
      } catch {}
      window.dispatchEvent(new CustomEvent('videx_joined_channel_saved', { detail: { channelId, isJoined: false } }));
    } else if (isUserChannel && safeUpdated.locationInfo) {
      const nextLoc = safeUpdated.locationInfo;
      if (nextLoc.country) {
        setActiveCountry(nextLoc.country);
        localStorage.setItem('videxUserCountry', nextLoc.country);
      }
      if (nextLoc.state) {
        setSelectedState(nextLoc.state);
        localStorage.setItem('videx_user_selected_state', nextLoc.state);
        localStorage.setItem('videx_user_state', nextLoc.state);
      }
      if (nextLoc.city) {
        setSelectedCity(nextLoc.city);
        localStorage.setItem('videx_user_selected_city', nextLoc.city);
        localStorage.setItem('videx_user_city', nextLoc.city);
      }
    }

    // Persist update to Firestore
    updateChannelInFirestore(channelId, {
      ...safeUpdated,
      ...(isJoining
        ? {
            isJoined: true,
            channelType: 'home',
            isOwner: true,
            joinedEmail: userEmail,
            joinedGmail: userEmail,
            joinedUserName: userDisplayName,
            joinedAt: updated.joinedAt || new Date().toISOString(),
          }
        : isLeaving
        ? {
            isJoined: false,
            channelType: 'standard',
            isOwner: false,
            joinedEmail: null as any,
            joinedGmail: null as any,
            joinedUserName: null as any,
            joinedAt: null as any,
          }
        : {}),
    });

    // If joining, sync Firestore for previously joined channels so only one channel is joined
    if (isJoining) {
      const previouslyJoined = channels.filter((c) => c.id !== channelId && (c.isJoined || c.channelType === 'home'));
      previouslyJoined.forEach((prevChan) => {
        updateChannelInFirestore(prevChan.id, {
          isJoined: false,
          channelType: 'standard',
          isOwner: false,
          joinedEmail: null as any,
          joinedGmail: null as any,
          joinedUserName: null as any,
          joinedAt: null as any,
        });
      });
    }
  };

  const handleToggleSubscribe = (channelId: string): boolean => {
    const targetChannel = channels.find((c) => c.id === channelId);

    // Check if channel is user's joined channel (Tadepalligudem)
    const isJoinedTarget = Boolean(
      targetChannel?.isJoined ||
      targetChannel?.channelType === 'home' ||
      targetChannel?.id === 'ch-home' ||
      targetChannel?.id === 'ch-district-westgodavari' ||
      targetChannel?.name?.toLowerCase() === 'west godavari' ||
      targetChannel?.name?.toLowerCase() === 'tadepalligudem'
    );

    // If viewing as the joined owner, self-subscription is disabled.
    // However, other users (or when previewing as visitor) CAN subscribe!
    const isSelfOwner = Boolean(!isPreviewMode && isJoinedTarget);

    if (isSelfOwner) {
      setToastKey((prev) => prev + 1);
      setRefreshToast(`ℹ️ ${targetChannel?.name || 'Tadepalligudem'} is your joined home station. You cannot subscribe to your own channel.`);
      playAmbientSound('pulse');
      return false;
    }

    const nextSub = !targetChannel?.isSubscribed;

    // Check 10 channels subscription limit when user attempts to subscribe
    if (nextSub) {
      const currentSubscribedCount = channels.filter(
        (c) => c.isSubscribed
      ).length;

      if (currentSubscribedCount >= MAX_SUBSCRIBED_CHANNELS) {
        setToastKey((prev) => prev + 1);
        setRefreshToast(
          `⚠️ Subscription limit reached (${MAX_SUBSCRIBED_CHANNELS}/${MAX_SUBSCRIBED_CHANNELS} channels). You can subscribe to a maximum of 10 channels. Please unsubscribe from another channel first.`
        );
        playAmbientSound('pulse');
        return false;
      }
    }

    let updatedCount = 0;
    let formattedSub = '';

    setChannels((prev) =>
      prev.map((c) => {
        if (c.id === channelId) {
          const currentCount = c.subscribersCount || (c.subscribers ? parseFloat(c.subscribers.replace(/[^0-9.]/g, '')) * (c.subscribers.includes('M') ? 1000000 : c.subscribers.includes('K') ? 1000 : 1) : 1000);
          updatedCount = nextSub ? currentCount + 1 : Math.max(1, currentCount - 1);
          formattedSub = formatCount(updatedCount);
          return {
            ...c,
            isSubscribed: nextSub,
            subscribersCount: updatedCount,
            subscribers: formattedSub,
          };
        }
        return c;
      })
    );

    // Persist subscription status in Firestore
    updateChannelInFirestore(channelId, { isSubscribed: nextSub, subscribersCount: updatedCount, subscribers: formattedSub });

    // Track in Google Analytics
    trackChannelSubscribe(channelId, targetChannel?.name || 'Channel', nextSub);

    if (nextSub) {
      playAmbientSound('chime');
    } else {
      playAmbientSound('click');
    }

    return true;
  };

  // Toggle Mute Channel Notifications Handler
  const handleToggleMuteChannel = (channelId: string) => {
    const targetChannel = channels.find((c) => c.id === channelId);
    const nextMute = !targetChannel?.isMuted;
    setChannels((prev) =>
      prev.map((c) => (c.id === channelId ? { ...c, isMuted: nextMute } : c))
    );
    updateChannelInFirestore(channelId, { isMuted: nextMute });
  };

  // Unsubscribe from All Channels Handler
  const handleUnsubscribeAll = () => {
    setChannels((prev) =>
      prev.map((c) => {
        if (c.isSubscribed) {
          const currentCount = c.subscribersCount || 1000;
          const updatedCount = Math.max(1, currentCount - 1);
          const formattedSub = formatCount(updatedCount);
          updateChannelInFirestore(c.id, {
            isSubscribed: false,
            subscribersCount: updatedCount,
            subscribers: formattedSub,
          });
          return {
            ...c,
            isSubscribed: false,
            subscribersCount: updatedCount,
            subscribers: formattedSub,
            channelType: c.channelType === 'subscribed' ? 'standard' : c.channelType,
          };
        }
        return c;
      })
    );
    playAmbientSound('click');
  };

  // Bulk Subscribe to Channels Handler (up to MAX_SUBSCRIBED_CHANNELS limit)
  const handleSubscribeAll = (targetIds?: string[]) => {
    let newSubscribedTotal = 0;
    setChannels((prev) => {
      const candidates = targetIds
        ? prev.filter((c) => targetIds.includes(c.id) && !c.isSubscribed)
        : prev.filter((c) => !c.isSubscribed);

      const currentlySubscribed = prev.filter((c) => c.isSubscribed);
      const remainingSlots = Math.max(0, MAX_SUBSCRIBED_CHANNELS - currentlySubscribed.length);
      const toSubscribe = candidates.slice(0, remainingSlots);
      const toSubscribeIds = new Set(toSubscribe.map((c) => c.id));

      newSubscribedTotal = currentlySubscribed.length + toSubscribe.length;

      return prev.map((c) => {
        if (toSubscribeIds.has(c.id)) {
          const currentCount = c.subscribersCount || 1000;
          const updatedCount = currentCount + 1;
          const formattedSub = formatCount(updatedCount);
          updateChannelInFirestore(c.id, {
            isSubscribed: true,
            subscribersCount: updatedCount,
            subscribers: formattedSub,
          });
          return {
            ...c,
            isSubscribed: true,
            subscribersCount: updatedCount,
            subscribers: formattedSub,
          };
        }
        return c;
      });
    });

    playAmbientSound('chime');
  };

  // Totally Reset Channels to default pristine state
  const handleResetChannels = () => {
    try {
      localStorage.removeItem('videx_all_channels');
      localStorage.removeItem('videx_joined_channel_id');
    } catch (e) {}

    setChannels([]);
    setSelectedChannelId(null);

    setToastKey((prev) => prev + 1);
    setRefreshToast('🔄 Channels directory and pages have been completely reset to defaults!');
  };

  // Dedicated Navigate to Landing / Home Channel Page Handler
  const handleNavigateHome = () => {
    if (selectedVideo) {
      setPipVideo(selectedVideo);
    }
    setActiveSection('home');
    setSelectedCategory('All');
    try {
      localStorage.setItem('videx_selected_category', 'All');
    } catch {}
    setSearchQuery('');
    
    // Set selectedChannelId to 'ch-home' (My Channel) by default
    setSelectedChannelId('ch-home');
    setIsFullWatchMode(false);
    
    if (!selectedVideo && videos.length > 0) {
      setSelectedVideo(videos[0]);
      setIsVideoPlaying(true);
    }
    
    setChannelInitialTab('videos');
    setSelectedStaticPage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated Category Selection Handler
  const handleSelectCategory = (cat: string) => {
    if (cat === 'News Calendar') {
      if (selectedVideo) {
        setPipVideo(selectedVideo);
      }
      handleNavigate('news-calendar');
      return;
    }
    if (cat === 'Thumbnails') {
      if (selectedVideo) {
        setPipVideo(selectedVideo);
      }
      handleNavigate('thumbnails');
      return;
    }

    const isPlaying = isVideoPlaying || Boolean(selectedVideo);
    setSelectedCategory(cat);
    try {
      localStorage.setItem('videx_selected_category', cat);
    } catch {}
    setSearchQuery('');
    setSelectedStaticPage(null);

    // If a video is playing, automatically transition to the new category's video context and trigger play
    const categoryVideos = cat === 'All'
      ? videos
      : videos.filter((v) => matchesVideoCategory(v, cat));

    if (isPlaying && categoryVideos.length > 0) {
      const nextVideo = categoryVideos.find((v) => v.id !== selectedVideo?.id) || categoryVideos[0];
      handleSelectVideo(nextVideo);
      return;
    }

    if (selectedVideo) {
      setPipVideo(selectedVideo);
    }
    setSelectedVideo(null);
    setSelectedChannelId(null);
    setActiveSection('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwipe = (direction: 'left' | 'right') => {
    // Navigate between video categories
    const categories = ['All', ...INITIAL_CATEGORIES.filter(c => c !== 'All')];
    const currentIndex = categories.indexOf(selectedCategory);
    let nextIndex;
    if (direction === 'left') {
        nextIndex = (currentIndex + 1) % categories.length;
    } else {
        nextIndex = (currentIndex - 1 + categories.length) % categories.length;
    }
    handleSelectCategory(categories[nextIndex]);
  };

  // Toggle between Admin Mode (ON) and User Mode (OFF)
  const handleToggleAdminMode = (mode: 'admin' | 'user') => {
    if (mode === 'admin') {
      setCurrentUserRole('chief_admin');
      setToastKey(prev => prev + 1);
      setRefreshToast('🛡️ Admin Mode: ON');
      playAmbientSound('chime');
    } else {
      setCurrentUserRole('user');
      if (
        activeSection === 'admin' ||
        activeSection === 'admin-console' ||
        activeSection.startsWith('admin-')
      ) {
        handleNavigateHome();
      }
      setToastKey(prev => prev + 1);
      setRefreshToast('👤 Admin Mode: OFF (Public User Mode)');
      playAmbientSound('pulse');
    }
  };

  // Switch between Version 1 (Admin) and Version 2 (User)
  const handleSwitchVersion = (version: 'admin' | 'user') => {
    handleToggleAdminMode(version);
    if (version === 'admin') {
      handleNavigate('admin-users');
    }
  };

  // Generalized Navigation Handler
  const handleNavigate = (sec: string) => {
    if (sec !== 'shorts') {
      setSelectedShortId(null);
      setShortsChannelFilterId(null);
    }
    if (selectedVideo) {
      setPipVideo(selectedVideo);
    }
    if (sec === 'home') {
      handleNavigateHome();
    } else if (sec === 'emergency-alerts' || sec === 'emergency' || sec === 'alerts') {
      setActiveSection('emergency-alerts');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'all-videos') {
      setActiveSection('all-videos');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'channel-videos') {
      const targetChannel =
        channels.find((c) => c.isJoined && !isRemovedChannel(c)) ||
        channels.find((c) => c.id === 'ch-district-westgodavari' && !isRemovedChannel(c)) ||
        channels.find((c) => !isRemovedChannel(c));
      if (targetChannel) {
        handleSelectChannel(targetChannel.id, 'videos');
      } else {
        setActiveSection('all-videos');
        setSelectedVideo(null);
        setSelectedChannelId(null);
        setSelectedStaticPage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (sec === 'channel-shorts') {
      const targetChannel =
        channels.find((c) => c.isJoined && !isRemovedChannel(c)) ||
        channels.find((c) => c.id === 'ch-district-westgodavari' && !isRemovedChannel(c)) ||
        channels.find((c) => !isRemovedChannel(c));
      if (targetChannel) {
        handleSelectChannel(targetChannel.id, 'shorts');
      } else {
        setActiveSection('shorts');
        setSelectedVideo(null);
        setSelectedChannelId(null);
        setSelectedStaticPage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (sec === 'events') {
      const targetChannel =
        channels.find((c) => c.isJoined && !isRemovedChannel(c)) ||
        channels.find((c) => c.id === 'ch-district-westgodavari' && !isRemovedChannel(c)) ||
        channels.find((c) => !isRemovedChannel(c));
      if (targetChannel) {
        handleSelectChannel(targetChannel.id, 'events');
      } else {
        setActiveSection('news-calendar');
        setSelectedVideo(null);
        setSelectedChannelId(null);
        setSelectedStaticPage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (sec === 'video-posting' || sec === 'post-video' || sec === 'upload-video') {
      setActiveSection('video-posting');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'user-console' || sec === 'user-profile-console') {
      setActiveSection('user-console');
      setUserConsoleInitialTab('profile');
      setSelectedStaticPage(null);
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'user-profile' || sec === 'profile') {
      setSelectedChannelId('ch-home');
      setChannelInitialTab('videos');
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'channels' || sec === 'subscriptions') {
      setActiveSection('channels');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin' || sec === 'admin-overview') {
      setAdminInitialTab('users');
      setActiveSection('admin-users');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-users' || sec === 'users' || sec === 'admin-roles') {
      setAdminInitialTab('users');
      setActiveSection('admin-users');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-finance' || sec === 'finance' || sec === 'users-finance' || sec === 'admin-payouts') {
      setAdminInitialTab('finance');
      setActiveSection('admin-finance');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-channels') {
      setAdminInitialTab('channels');
      setActiveSection('admin-channels');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-banners') {
      setAdminInitialTab('banners');
      setActiveSection('admin-banners');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-videos' || sec === 'admin-moderation') {
      setAdminInitialTab('users');
      setActiveSection('admin-users');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-audit') {
      setAdminInitialTab('audit');
      setActiveSection('admin-audit');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-analytics' || sec === 'firebase-analytics' || sec === 'analytics') {
      setAdminInitialTab('analytics');
      setActiveSection('admin-analytics');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-trends' || sec === 'admin-insights' || sec === 'search-trends' || sec === 'trends') {
      setAdminInitialTab('trends');
      setActiveSection('admin-trends');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-settings' || sec === 'admin-global-settings' || sec === 'global-settings') {
      setAdminInitialTab('settings');
      setActiveSection('admin-settings');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'admin-console' || sec === 'master-admin-console' || sec === 'admin') {
      if (currentUserRole === 'user') {
        setCurrentUserRole('chief_admin');
      }
      setActiveSection('admin-console');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'history') {
      setIsHistorySidebarOpen(true);
    } else if (
      sec === 'profile-settings' ||
      sec === 'Profile Settings' ||
      sec === 'profile settings' ||
      sec === 'user-profile-settings'
    ) {
      setSettingsModalTab('profile');
      setIsSettingsModalOpen(true);
    } else if (sec === 'settings-channels' || sec === 'channel-settings' || sec === 'Channel Settings' || sec === 'channel settings') {
      setSelectedStaticPage('Channel Settings');
      setActiveSection('channel-settings');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'banner-ads' || sec === 'banner_ads' || sec === 'bannerads' || sec === 'banner ads') {
      setSelectedStaticPage('banner-ads');
      setActiveSection('banner-ads');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'settings-channel-banners' || sec === 'settings-banners' || sec === 'manage-banners' || sec === 'settings-manage-banners' || sec === 'channel-banners' || sec === 'add-banners' || sec === 'settings-add-banners') {
      setSettingsInitialTab('billing');
      setSelectedStaticPage('Settings');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'studio' || sec === 'video-studio' || sec === 'creator-studio' || sec === 'Videx Studio') {
      setActiveSection('studio');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'my-videos' || sec === 'my_videos' || sec === 'myvideos' || sec === 'My Videos' || sec === 'my videos') {
      setActiveSection('my-videos');
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'header-ticker' || sec === 'headerticker' || sec === 'header_ticker' || sec === 'Header Ticker' || sec === 'news-text' || sec === 'news-text-management' || sec === 'News Text') {
      setActiveSection('header-ticker');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'breaking-news' || sec === 'breakingnews' || sec === 'breaking_news' || sec === 'Breaking News') {
      setActiveSection('breaking-news');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'my-shorts') {
      setActiveSection('my-shorts');
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'monetization' || sec === 'Monetization' || sec === 'user-monetization') {
      setSettingsInitialTab('monetization');
      setSelectedStaticPage('Settings');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'eligibility' || sec === 'Eligibility' || sec === 'monetization-eligibility' || sec === 'monetization-rules' || sec === 'Monetization Eligibility Rules' || sec === 'monetization-eligibility-rules' || sec === 'Apply to Monitisation' || sec === 'Apply to Monetization' || sec === 'apply-monetization' || sec === 'apply-to-monetization') {
      setSelectedStaticPage('Eligibility');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'ads-manager' || sec === 'ads' || sec === 'Ads Manager' || sec === 'settings-ads-manager') {
      setActiveSection('sponsored-ad');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'playlists') {
      setActiveSection('playlists');
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'community' || sec === 'channel-community' || sec === 'community-tab' || sec === 'Ask the Community') {
      const targetChannel = channels.find((c: Channel) => c.isJoined && !isRemovedChannel(c)) 
        || channels.find((c: Channel) => (c.id === 'ch-home' || c.channelType === 'home') && !isRemovedChannel(c))
        || INITIAL_CHANNELS.find((c: Channel) => c.isJoined && !isRemovedChannel(c))
        || channels.find((c: Channel) => !isRemovedChannel(c))
        || INITIAL_CHANNELS[0];
      const targetId = targetChannel ? targetChannel.id : 'ch-home';
      setSelectedChannelId(targetId);
      setChannelInitialTab('community');
      setSelectedVideo(null);
      setSelectedStaticPage(null);
      setActiveSection('channel-page');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'Settings' || sec === 'settings') {
      setSettingsInitialTab('account');
      setSelectedStaticPage('Settings');
      setSelectedVideo(null);
      setSelectedChannelId(null);
    } else if (sec === 'explore' || sec === 'explore-hub' || sec === 'Explore' || sec === 'explore-features') {
      setSelectedStaticPage('Explore');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'fact-check' || sec === 'Fact Check' || sec === 'Fact Check Bureau') {
      setSelectedStaticPage('Fact Check');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'citizen-journalism' || sec === 'Ground Dispatch' || sec === 'Citizen Journalism') {
      setSelectedStaticPage('Citizen Journalism');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'debates' || sec === 'Live Debates & Polls' || sec === 'Debates & Polls') {
      setSelectedStaticPage('Debates & Polls');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } else if (sec === 'Monetization Rules' || sec === 'monetization-rules') {
      setSelectedStaticPage('Eligibility');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'sponsored-ad' || sec === 'Sponsered Ad' || sec === 'sponsered-ad' || sec === 'Sponcered Ad') {
      setActiveSection('sponsored-ad');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'banner-ads' || sec === 'Banner Ads') {
      setActiveSection('ads-manager');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'adspace' || sec === 'Ad Space') {
      if (!isSessionAdFree) {
        setIsAdSpaceOpen(true);
      }
      return;
    } else if (sec === 'support-local-journalism' || sec === 'why-ads-matter' || sec === 'Support Local Journalism') {
      setSelectedStaticPage('support-local-journalism');
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sec === 'skip-ads' || sec === 'Skip Ads') {
      window.dispatchEvent(new CustomEvent('videx_skip_ads'));
      window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '⚡ Skip Ads Activated • Video advertisements bypassed!' }));
      return;
    } else if (['Help', 'Feedback', 'invite-contacts', 'Analytics', 'Monetization', 'User Monetization', 'Video Strikes', 'Strikes', 'Copyright School', 'Copyright', 'Creators', 'Test new features', 'API', 'Explore', 'Partners', 'partners', 'Careers'].includes(sec)) {
      setSelectedStaticPage(sec === 'Careers' ? 'Partners' : sec);
      setSelectedVideo(null);
      setSelectedChannelId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setActiveSection(sec as NavSection);
      setSelectedVideo(null);
      setSelectedChannelId(null);
      setSelectedStaticPage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Filter Videos according to category, search query, or nav section
  const getFilteredVideos = () => {
    let result = videos;

    // Strict Country Filter
    result = result.filter((v) => {
      const channelObj = channels.find((c) => c.id === v.channelId);
      if (channelObj?.locationInfo?.country && channelObj.locationInfo.country !== activeCountry) {
        return false;
      }
      return true;
    });

    // State Filter from Header
    if (selectedState && selectedState !== 'all') {
      const stateLower = selectedState.toLowerCase().trim();
      result = result.filter((v) => {
        const channelObj = channels.find((c) => c.id === v.channelId);
        const st = (v.locationInfo?.state || channelObj?.locationInfo?.state || '').toLowerCase().trim();
        const dist = (v.locationInfo?.district || channelObj?.locationInfo?.district || '').toLowerCase().trim();
        const desc = (channelObj?.description || '').toLowerCase();
        const title = v.title.toLowerCase();
        return st.includes(stateLower) || stateLower.includes(st) || dist.includes(stateLower) || desc.includes(stateLower) || title.includes(stateLower);
      });
    }

    // City Filter from Header
    if (selectedCity && selectedCity !== 'all') {
      const cityLower = selectedCity.toLowerCase().trim();
      result = result.filter((v) => {
        const channelObj = channels.find((c) => c.id === v.channelId);
        const ct = (v.locationInfo?.city || channelObj?.locationInfo?.city || '').toLowerCase().trim();
        const dist = (v.locationInfo?.district || channelObj?.locationInfo?.district || '').toLowerCase().trim();
        const desc = (channelObj?.description || '').toLowerCase();
        const title = v.title.toLowerCase();
        return ct.includes(cityLower) || cityLower.includes(ct) || dist.includes(cityLower) || desc.includes(cityLower) || title.includes(cityLower);
      });
    }

    // Sort by Preferred Locations (videos matching preferred locations bubble to the top)
    if (preferredLocations.length > 0) {
      result = [...result].sort((a, b) => {
        const channelA = channels.find(c => c.id === a.channelId);
        const channelB = channels.find(c => c.id === b.channelId);
        
        const matchesLocation = (channel: any) => {
          if (!channel || !channel.locationInfo) return false;
          const locStr = [channel.locationInfo.city, channel.locationInfo.state, channel.locationInfo.district].filter(Boolean).join(' ').toLowerCase();
          return preferredLocations.some(pref => locStr.includes(pref.toLowerCase()));
        };

        const aMatches = matchesLocation(channelA);
        const bMatches = matchesLocation(channelB);
        
        if (aMatches && !bMatches) return -1;
        if (!aMatches && bMatches) return 1;
        return 0; // maintain original relative order or fallback to uploadTimestamp
      });
    }


    // Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const cleanQ = q.replace(/^#+/, '');
      let searchFiltered = result.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.channelName.toLowerCase().includes(q) ||
          (v.tags && v.tags.some((t) => {
            const cleanTag = t.toLowerCase().replace(/^#+/, '').trim();
            return cleanTag.includes(cleanQ) || cleanQ.includes(cleanTag) || t.toLowerCase().includes(q);
          }))
      );

      // Apply Content Type Filter (Live, Shorts, Long-form)
      searchFiltered = searchFiltered.filter((v) => matchesContentType(v, contentTypeFilter));

      // Apply Date Filter for Search
      const now = Date.now();
      if (searchDateFilter === 'This Week') {
        const oneWeek = 7 * 24 * 60 * 60 * 1000;
        searchFiltered = searchFiltered.filter(v => (now - v.uploadTimestamp) <= oneWeek);
      } else if (searchDateFilter === 'This Month') {
        const oneMonth = 30 * 24 * 60 * 60 * 1000;
        searchFiltered = searchFiltered.filter(v => (now - v.uploadTimestamp) <= oneMonth);
      }

      // Apply sort if any date filter is applied (Latest, This Week, This Month)
      if (searchDateFilter === 'Latest' || searchDateFilter === 'This Week' || searchDateFilter === 'This Month') {
        searchFiltered = searchFiltered.sort((a, b) => b.uploadTimestamp - a.uploadTimestamp);
      }

      return searchFiltered;
    }

    // Apply Content Type Filter when browsing general feed as well
    if (contentTypeFilter !== 'all') {
      result = result.filter((v) => matchesContentType(v, contentTypeFilter));
    }
    // Category Filter
    if (selectedCategory === 'Popular') {
      result = [...result].sort((a, b) => b.viewsCount - a.viewsCount);
    } else if (selectedCategory === 'Latest') {
      result = [...result].sort((a, b) => b.uploadTimestamp - a.uploadTimestamp);
    } else if (selectedCategory === 'Most liked') {
      result = [...result].sort((a, b) => b.likes - a.likes);
    } else if (selectedCategory !== 'All') {
      result = result.filter((v) => matchesVideoCategory(v, selectedCategory));
    }

    // Nav Section Filter: Trending with Trend Metric Filter (Emerging, High Velocity, All-Time High)
    if (activeSection === 'trending') {
      let filtered = [...result];
      if (trendFilter === 'high_velocity') {
        filtered = filtered.filter((v) => calculateStoryVelocity(v).isHighVelocity);
        return filtered.sort((a, b) => calculateStoryVelocity(b).viewsPerHour - calculateStoryVelocity(a).viewsPerHour);
      } else if (trendFilter === 'emerging') {
        filtered = filtered.filter((v) => calculateStoryVelocity(v).velocityCategory === 'Emerging');
        return filtered.sort((a, b) => calculateStoryVelocity(b).viewsPerHour - calculateStoryVelocity(a).viewsPerHour);
      } else if (trendFilter === 'all_time_high') {
        return filtered.sort((a, b) => b.viewsCount - a.viewsCount);
      }
      return filtered.sort((a, b) => b.viewsCount - a.viewsCount);
    }
    if (activeSection === 'music') {
      return result.filter((v) => v.category === 'Lofi Beats' || v.category === 'Music');
    }
    if (activeSection === 'gaming') {
      return result.filter((v) => v.category === 'Gaming');
    }
    if (activeSection === 'tech') {
      return result.filter(
        (v) =>
          v.category === 'Tech & Gadgets' ||
          v.category === 'React' ||
          v.category === 'AI & Machine Learning' ||
          v.category === 'Technology'
      );
    }
    if (activeSection === 'subscriptions') {
      const subscribedChannelIds = channels.filter(c => c.isSubscribed).map(c => c.id);
      return result.filter(v => subscribedChannelIds.includes(v.channelId));
    }
    if (activeSection === 'news' || activeSection === 'sports') {
      return result.filter((v) => v.category === 'Science' || v.category === 'Space' || v.category === 'Sports');
    }

    return result;
  };

  const getCategorySourceVideos = () => {
    let result = videos;
    result = result.filter((v) => {
      const channelObj = channels.find((c) => c.id === v.channelId);
      if (channelObj?.locationInfo?.country && channelObj.locationInfo.country !== activeCountry) {
        return false;
      }
      return true;
    });
    if (selectedState && selectedState !== 'all') {
      const stateLower = selectedState.toLowerCase().trim();
      result = result.filter((v) => {
        const channelObj = channels.find((c) => c.id === v.channelId);
        const st = (v.locationInfo?.state || channelObj?.locationInfo?.state || '').toLowerCase().trim();
        const dist = (v.locationInfo?.district || channelObj?.locationInfo?.district || '').toLowerCase().trim();
        const desc = (channelObj?.description || '').toLowerCase();
        const title = v.title.toLowerCase();
        return st.includes(stateLower) || stateLower.includes(st) || dist.includes(stateLower) || desc.includes(stateLower) || title.includes(stateLower);
      });
    }
    if (selectedCity && selectedCity !== 'all') {
      const cityLower = selectedCity.toLowerCase().trim();
      result = result.filter((v) => {
        const channelObj = channels.find((c) => c.id === v.channelId);
        const ct = (v.locationInfo?.city || channelObj?.locationInfo?.city || '').toLowerCase().trim();
        const dist = (v.locationInfo?.district || channelObj?.locationInfo?.district || '').toLowerCase().trim();
        const desc = (channelObj?.description || '').toLowerCase();
        const title = v.title.toLowerCase();
        return ct.includes(cityLower) || cityLower.includes(ct) || dist.includes(cityLower) || desc.includes(cityLower) || title.includes(cityLower);
      });
    }
    if (contentTypeFilter !== 'all') {
      result = result.filter((v) => matchesContentType(v, contentTypeFilter));
    }
    return result;
  };

  // Derived Video lists
  const historyVideos = useMemo(() => {
    return historyIds
      .map(id => videos.find(v => v.id === id))
      .filter((v): v is Video => !!v);
  }, [historyIds, videos]);
  const watchLaterVideos = videos.filter((v) => watchLaterIds.includes(v.id));
  const readLaterVideos = videos.filter((v) => readLaterIds.includes(v.id));
  const likedVideos = videos.filter((v) => likedVideoIds.includes(v.id));
  // 1. My Videos: the videos uploaded by me in My Channel
  const myVideos = useMemo(() => {
    return getMyVideos(videos, 'ch-home', currentUser, yourVideoIds);
  }, [videos, currentUser, yourVideoIds]);
  const yourVideos = myVideos;

  const selectedChannelObj = channels.find((c) => c.id === selectedChannelId) || channels[0];

  const channelCategory = useMemo(() => {
    if (!channelBannerName) return 'regional';
    const name = channelBannerName.toLowerCase();
    if (name.includes('tech') || name.includes('ai') || name.includes('electronics')) return 'tech';
    if (name.includes('science') || name.includes('research') || name.includes('cosmos')) return 'science';
    if (name.includes('gaming') || name.includes('game')) return 'gaming';
    if (name.includes('music') || name.includes('entertainment')) return 'entertainment';
    if (name.includes('national') || name.includes('capital') || name.includes('news') || name.includes('district')) return 'politics';
    return 'regional';
  }, [channelBannerName]);

  const channelBannerStyles = {
    tech: {
      bg: 'bg-cyan-950/85 dark:bg-cyan-950/90',
      border: 'border-cyan-500/80 dark:border-cyan-500/70 shadow-cyan-500/20',
      text: 'text-cyan-300 dark:text-cyan-400 font-bold',
      ping: 'bg-cyan-400',
      pulse: 'bg-cyan-500'
    },
    politics: {
      bg: 'bg-red-950/85 dark:bg-red-950/90',
      border: 'border-red-500/80 dark:border-red-500/70 shadow-red-500/20',
      text: 'text-red-300 dark:text-red-400 font-bold',
      ping: 'bg-red-400',
      pulse: 'bg-red-500'
    },
    science: {
      bg: 'bg-purple-950/85 dark:bg-purple-950/90',
      border: 'border-purple-500/80 dark:border-purple-500/70 shadow-purple-500/20',
      text: 'text-purple-300 dark:text-purple-400 font-bold',
      ping: 'bg-purple-400',
      pulse: 'bg-purple-500'
    },
    gaming: {
      bg: 'bg-emerald-950/85 dark:bg-emerald-950/90',
      border: 'border-emerald-500/80 dark:border-emerald-500/70 shadow-emerald-500/20',
      text: 'text-emerald-300 dark:text-emerald-400 font-bold',
      ping: 'bg-emerald-400',
      pulse: 'bg-emerald-500'
    },
    entertainment: {
      bg: 'bg-amber-950/85 dark:bg-amber-950/90',
      border: 'border-amber-500/80 dark:border-amber-500/70 shadow-amber-500/20',
      text: 'text-amber-300 dark:text-amber-400 font-bold',
      ping: 'bg-amber-400',
      pulse: 'bg-amber-500'
    },
    regional: {
      bg: 'bg-blue-950/85 dark:bg-blue-950/90',
      border: 'border-blue-500/80 dark:border-blue-500/70 shadow-blue-500/20',
      text: 'text-blue-300 dark:text-blue-400 font-bold',
      ping: 'bg-blue-400',
      pulse: 'bg-blue-500'
    }
  }[channelCategory] || {
    bg: 'bg-blue-950/85 dark:bg-blue-950/90',
    border: 'border-blue-500/80 dark:border-blue-500/70 shadow-blue-500/20',
    text: 'text-blue-300 dark:text-blue-400 font-bold',
    ping: 'bg-blue-400',
    pulse: 'bg-blue-500'
  };

  // Header Ticker Activation State (Active by default, persistent in local storage, controllable via custom events)
  const [isTickerActive, setIsTickerActive] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('videx_header_ticker_active');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return true; // Activated by default
  });

  useEffect(() => {
    const handleTickerToggle = (e: any) => {
      if (e?.detail?.isActive !== undefined) {
        setIsTickerActive(Boolean(e.detail.isActive));
      } else {
        try {
          const saved = localStorage.getItem('videx_header_ticker_active');
          if (saved !== null) setIsTickerActive(JSON.parse(saved));
        } catch {}
      }
    };
    window.addEventListener('videx_header_ticker_toggle', handleTickerToggle);
    return () => window.removeEventListener('videx_header_ticker_toggle', handleTickerToggle);
  }, []);

  // Header ticker disabled/removed as requested
  const isHeaderTickerVisible = false;

  return (
    <div className={`min-h-screen flex flex-col ${isRedBackground ? 'bg-red-950/95 text-white' : 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100'} font-sans transition-colors selection:bg-red-500 selection:text-white`}>
      {showLoadingIntro && (
        <LoadingIntro onComplete={() => setShowLoadingIntro(false)} />
      )}
      <AnimatePresence mode="wait">
        {showWebsiteIntro && (
          <WebsiteIntroAnimation 
            user={introUser || currentUser}
            initialDate={introGreetingDate}
            durationSeconds={8}
            onComplete={handleIntroComplete} 
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!authLoading && showSplash && !currentUser && (
          <SplashIntro 
            onSignIn={() => {
              setShowSplash(false);
              handleOpenAuthModal('signin');
            }} 
            onContinueAsGuest={() => setShowSplash(false)} 
            onPlayIntroAnimation={(date) => triggerLoginIntro(currentUser, date)}
          />
        )}
      </AnimatePresence>

      {/* Videx Top Header */}
      {isAdBlockerActive && !isSessionAdFree && (
        <AdBlockerBanner onLearnMore={() => handleNavigate('support-local-journalism')} />
      )}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchSubmit={async (e, customQuery?: string) => {
          e.preventDefault();
          const queryToSearch = (customQuery !== undefined ? customQuery : searchQuery).trim();
          if (customQuery !== undefined) {
            setSearchQuery(customQuery);
          }
          setActiveSection('home');
          setSelectedVideo(null);
          setSelectedChannelId(null);
          setSelectedStaticPage(null);
          
          if (queryToSearch) {
            persistRecentSearch(queryToSearch);
            const numResults = videos.filter(v => v.title.toLowerCase().includes(queryToSearch.toLowerCase())).length;
            await trackSearchQuery(queryToSearch, numResults, "Telangana");
            trackSearchEvent(queryToSearch, numResults);
          }
        }}
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={() => {}}
        onOpenUpload={handleOpenUploadModal}
        onOpenLive={() => setIsLiveMeetingOpen(true)}
        onOpenCreateChannel={() => {
          handleNavigate('settings-channels');
          window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: 'ℹ️ Channel selection & settings are managed in Account Settings.' }));
        }}
        
        onOpenSubscribeChannels={handleOpenSubscribeChannels}
        onSelectChannel={handleSelectChannel}
        channels={channels}
        selectedChannelId={selectedChannelId}
        onNavigate={handleNavigate}
        notifications={notifications}
        onSelectNotification={(videoId) => {
          const v = videos.find((item) => item.id === videoId);
          if (v) handleSelectVideo(v);
        }}
        onClearAllNotifications={handleClearNotifications}
        onVoiceSearchOpen={() => setIsVoiceSearchOpen(true)}
        onOpenHistorySidebar={() => setIsHistorySidebarOpen(true)}
        onBack={() => {
          if (selectedVideo) {
            setSelectedVideo(null);
          } else if (selectedChannelId) {
            setSelectedChannelId(null);
          } else if (selectedStaticPage) {
            setSelectedStaticPage(null);
          } else {
            setActiveSection('home');
          }
        }}
        showBackButton={!!selectedVideo || !!selectedChannelId || !!selectedStaticPage || activeSection !== 'home'}
        pipVideo={pipVideo}
        videos={videos}
        onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
        currentUser={currentUser} currentUserRole={currentUserRole}
        onSignInWithGoogle={handleGoogleSignIn}
        onSignOut={handleSignOut}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onRefresh={handleGlobalRefresh}
        onOpenAndroidAppModal={() => setIsAndroidAppModalOpen(true)}
        onOpenAI={() => setIsVidexAIOpen(true)}
        onOpenAdSpace={() => setIsAdSpaceOpen(true)}
        activeCountry={activeCountry}
        onCountryChange={handleCountryChange}
        selectedState={selectedState}
        onStateChange={handleStateChange}
        selectedCity={selectedCity}
        onCityChange={handleCityChange}
        onSwitchVersion={handleSwitchVersion}
        onOpenLocationPopup={handleOpenLocationPopup}
        activeSection={activeSection}
        onOpenAuthModal={handleOpenAuthModal}
        watchLaterCount={watchLaterVideos.length}
        readLaterCount={readLaterIds.length}
        isOfflineMode={isOfflineMode}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={INITIAL_CATEGORIES}
      />

      {/* Full-Width Header Videx News Ticker or Rotating Real Estate Ad with Fluid Transition */}
      {isHeaderTickerVisible && activeSection !== 'sponsored-ad' && activeSection !== 'ads-manager' && selectedStaticPage !== 'sponsored-ad' && selectedStaticPage !== 'ads-manager' && (
        <div className="w-full sticky top-[64px] z-40 overflow-hidden shadow-xs bg-black">
          <AnimatePresence mode="wait">
            {globalSettings.tickerAdEnabled && !isSessionAdFree && showTickerAdPhase ? (
              <motion.div
                key="ticker-real-estate-ad"
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => {
                  trackGAEvent('featured_real_estate_ad_click', {
                    adTitle: 'Luxury 3BHK Smart Villas & Sky Suites',
                    location: 'Hyderabad Financial District',
                    price: '1.85 Cr',
                  });
                  setIsAdClickedAnim(true);
                  setTimeout(() => {
                    setIsAdClickedAnim(false);
                    alert('Redirecting to Real Estate Project Inquiry Portal — Book your site visit today!');
                  }, 400);
                }}
                className={`w-full h-10 sm:h-12 text-white flex items-center justify-between px-4 sm:px-8 shadow-inner overflow-hidden relative border-y border-amber-400 select-none cursor-pointer transition-all duration-300 ${
                  isAdClickedAnim
                    ? 'scale-[1.01] ring-4 ring-white animate-pulse bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 shadow-2xl'
                    : 'bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 hover:brightness-105'
                }`}
                title="Click to explore featured real estate project"
              >
                {/* Shimmer light effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-[shimmer_2.5s_infinite]" />
                <div className="flex items-center gap-3 z-10 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-black/60 text-amber-300 text-[10px] sm:text-xs font-black uppercase tracking-wider animate-pulse flex items-center gap-1 shrink-0">
                    <Building2 className="w-3 h-3 text-amber-400" />
                    <span>FEATURED REAL ESTATE AD</span>
                  </span>
                  <span className="text-xs sm:text-sm font-black tracking-tight text-white truncate drop-shadow-xs">
                    Luxury 3BHK Smart Villas & Sky Suites @ Hyderabad Financial District • Starting ₹1.85 Cr
                  </span>
                </div>
                <div className="flex items-center gap-3 z-10 shrink-0">
                  <span className="hidden md:inline-block text-[11px] font-bold text-amber-100">
                    📞 Call: +91 98480 22334 • RERA Approved
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      trackGAEvent('conversion', {
                        send_to: 'real_estate_interest',
                        event_category: 'Real Estate',
                        event_action: 'See More Project Interest',
                        event_label: 'Luxury 3BHK Smart Villas & Sky Suites',
                        project_id: 'villas-sky-suites-hyd',
                        location: 'Hyderabad Financial District',
                        value: 1.85,
                        currency: 'INR',
                      });
                      trackGAEvent('featured_real_estate_ad_see_more', {
                        adTitle: 'Luxury 3BHK Smart Villas & Sky Suites',
                        location: 'Hyderabad Financial District',
                        price: '1.85 Cr',
                      });
                      setActiveSection('real-estate-project');
                    }}
                    className="px-2.5 py-1 bg-amber-200/20 hover:bg-amber-200/40 text-amber-100 font-extrabold text-xs rounded-lg transition-all shadow-xs cursor-pointer active:scale-95 border border-amber-300/30 whitespace-nowrap"
                  >
                    See More
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      trackGAEvent('featured_real_estate_ad_enquire', {
                        adTitle: 'Luxury 3BHK Smart Villas & Sky Suites',
                        location: 'Hyderabad Financial District',
                        price: '1.85 Cr',
                      });
                      setIsAdClickedAnim(true);
                      setTimeout(() => {
                        setIsAdClickedAnim(false);
                        alert('Redirecting to Real Estate Project Inquiry Portal — Book your site visit today!');
                      }, 400);
                    }}
                    className="px-3 py-1 bg-white text-amber-900 hover:bg-amber-100 font-extrabold text-xs rounded-xl transition-all shadow cursor-pointer active:scale-95"
                  >
                    Enquire Now
                  </button>
                </div>
              </motion.div>
            ) : (
              null
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="flex flex-1">
        {/* Left Navigation Sidebar */}
        <Sidebar
          isOpen={true}
          activeSection={activeSection}
          activeChannelTab={channelInitialTab}
          currentUserRole={currentUserRole}
          currentUser={currentUser}
          onOpenAuthModal={handleOpenAuthModal}
          selectedChannelId={selectedChannelId}
          onNavigate={(sec) => {
            handleNavigate(sec);
          }}
          channels={channels}
          onSelectChannel={(id) => {
            handleSelectChannel(id);
          }}
          hasTicker={isHeaderTickerVisible}
          onOpenSubscribeChannels={handleOpenSubscribeChannels}
          onToggleAdminMode={handleToggleAdminMode}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
          activeCountryCode={activeCountry}
          onSelectCountry={handleCountryChange}
          onOpenLocationPopup={handleOpenLocationPopup}
          watchLaterCount={watchLaterVideos.length}
          onOpenLive={() => setIsLiveMeetingOpen(true)}
        />

        {/* Main Content Area Container */}
        <div className="flex-1 min-w-0 flex flex-col">

          {/* Main Content Area */}
          <main
            className={`flex-1 min-w-0 flex flex-col min-h-[calc(100vh-3.5rem)] pb-6 md:pb-0 transition-all duration-300 ${
              activeSection === 'admin' || activeSection.startsWith('admin-')
                ? 'px-2 sm:px-4 lg:px-6 w-full max-w-full'
                : selectedVideo
                ? 'px-1 sm:px-2 lg:px-4 w-full max-w-full'
                : selectedStaticPage === 'Settings' || selectedStaticPage === 'Monetization' || selectedStaticPage === 'User Monetization'
                ? 'px-1 sm:px-3 lg:px-4 w-full max-w-full'
                : !isSidebarOpen
                ? 'px-1 sm:px-2 lg:px-3 w-full max-w-full'
                : 'px-[5%]'
            } `}
          >
          {/* Emergency Broadcast Alert Banner */}
          {globalSettings.emergencyAlertEnabled && !isEmergencyDismissed && (() => {
            const getBannerSeverityStyles = (severity: string) => {
              const sev = (severity || 'info').toLowerCase();
              switch (sev) {
                case 'critical':
                case 'danger':
                case 'severe':
                  return {
                    banner: 'bg-red-600 border-b border-red-700 text-white',
                    pill: 'bg-white/20 text-white border border-white/20',
                    buttons: 'bg-white text-red-600 hover:bg-zinc-100 hover:text-red-700',
                    label: 'Critical',
                  };
                case 'high':
                  return {
                    banner: 'bg-orange-600 border-b border-orange-700 text-white',
                    pill: 'bg-white/20 text-white border border-white/20',
                    buttons: 'bg-white text-orange-600 hover:bg-zinc-100 hover:text-orange-700',
                    label: 'High',
                  };
                case 'warning':
                case 'medium':
                  return {
                    banner: 'bg-amber-500 border-b border-amber-600 text-zinc-950',
                    pill: 'bg-zinc-950/10 text-zinc-950 border border-zinc-950/10',
                    buttons: 'bg-zinc-900 text-amber-400 hover:bg-zinc-800',
                    label: sev === 'warning' ? 'Warning' : 'Medium',
                  };
                case 'low':
                case 'success':
                  return {
                    banner: 'bg-emerald-600 border-b border-emerald-700 text-white',
                    pill: 'bg-white/20 text-white border border-white/20',
                    buttons: 'bg-white text-emerald-600 hover:bg-zinc-100 hover:text-emerald-700',
                    label: 'Low',
                  };
                case 'info':
                default:
                  return {
                    banner: 'bg-blue-600 border-b border-blue-700 text-white',
                    pill: 'bg-white/20 text-white border border-white/20',
                    buttons: 'bg-white text-blue-600 hover:bg-zinc-100 hover:text-blue-700',
                    label: 'Info',
                  };
              }
            };
            const styles = getBannerSeverityStyles(globalSettings.emergencyAlertSeverity);

            return (
              <div
                id="global-emergency-broadcast-banner"
                className={`px-4 sm:px-6 py-3.5 sm:py-4 text-sm sm:text-base md:text-lg font-bold flex ${isEmergencyExpanded ? 'items-start' : 'items-center'} justify-between shadow-md z-30 transition-all ${styles.banner}`}
              >
                <div className={`flex gap-3 min-w-0 ${isEmergencyExpanded ? 'items-start mt-0.5' : 'items-center'}`}>
                  <span className="relative flex h-3 w-3 shrink-0 mt-1">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                  </span>
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span className={`px-2 py-0.5 rounded text-xs uppercase font-black tracking-wider leading-none shrink-0 ${styles.pill}`}>
                    {styles.label}
                  </span>
                  <span className={`${isEmergencyExpanded ? 'break-words whitespace-pre-wrap text-sm sm:text-base md:text-lg font-extrabold tracking-tight' : 'truncate text-sm sm:text-base md:text-lg font-extrabold tracking-tight'}`}>
                    {globalSettings.emergencyAlertMessage}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <button
                    type="button"
                    id="btn-emergency-banner-view-channel"
                    onClick={() => {
                      const msg = (globalSettings.emergencyAlertMessage || '').toLowerCase();
                      const targetChannelId = (msg.includes('andhra') || msg.includes('ap ') || msg.includes('godavari') || msg.includes('dowleswaram') || msg.includes('bhadrachalam'))
                        ? 'ch-state-andhra-pradesh'
                        : 'ch-state-telangana';
                      handleSelectChannel(targetChannelId);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider transition-all shadow-xs cursor-pointer active:scale-95 shrink-0 ${styles.buttons}`}
                    title="View broadcasting channel"
                  >
                    View Channel
                  </button>
                  <button
                    type="button"
                    id="btn-emergency-banner-view-all"
                    onClick={() => handleNavigate('emergency-alerts')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider transition-all shadow-xs cursor-pointer active:scale-95 shrink-0 ${styles.buttons}`}
                    title="View all emergency alerts"
                  >
                    View All
                  </button>
                  {(currentUserRole === 'chief_admin' || currentUserRole === 'admin') && (
                    <button
                      type="button"
                      onClick={() => handleNavigate('admin-settings')}
                      className="text-xs underline opacity-90 hover:opacity-100 cursor-pointer font-bold mr-1"
                    >
                      Manage
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsEmergencyExpanded(!isEmergencyExpanded)}
                    className="p-1 rounded-full opacity-80 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/20 transition-all"
                    aria-label={isEmergencyExpanded ? "Collapse message" : "Expand message"}
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isEmergencyExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleDismissEmergency}
                    className="p-1 rounded-full opacity-80 hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/20 transition-all"
                    aria-label="Dismiss emergency banner"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Maintenance Mode Admin Bypass Notification (Active when maintenance is enabled and admin is bypassing) */}
          {globalSettings.maintenanceModeEnabled &&
            (currentUserRole === 'chief_admin' || currentUserRole === 'admin') && (
              <div
                id="admin-maintenance-bypass-notice"
                className="px-4 py-2 bg-amber-500 text-zinc-950 text-xs sm:text-sm font-bold flex items-center justify-between shadow-md z-30 border-b border-amber-600"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Power className="w-4 h-4 shrink-0 animate-pulse text-zinc-950" />
                  <span className="truncate">
                    <strong>Maintenance Mode is Active:</strong> Regular visitors are routed to the maintenance downtime screen. (Admin Bypass Enabled)
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <button
                    type="button"
                    onClick={() => handleNavigate('admin-settings')}
                    className="px-2.5 py-1 rounded-md bg-zinc-950 text-white text-xs font-bold hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...globalSettings, maintenanceModeEnabled: false };
                      try {
                        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
                        window.dispatchEvent(
                          new CustomEvent('videx_global_settings_changed', { detail: next })
                        );
                      } catch (e) {}
                      setGlobalSettings(next);
                      setToastKey((prev) => prev + 1);
                      setRefreshToast('Maintenance mode turned OFF.');
                    }}
                    className="px-2.5 py-1 rounded-md bg-white/90 hover:bg-white text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Turn Off
                  </button>
                </div>
              </div>
            )}

          {activeSection === 'trending' && !selectedVideo && !selectedChannelId && !selectedStaticPage && (
            <div className="px-4 py-3 bg-gradient-to-r from-red-600/10 via-rose-500/5 to-transparent border-b border-red-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                  🔥
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                    <span>Trending Dispatches & Viral News</span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-700/50">
                      Live Velocity
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Real-time broadcast stories sorted by audience viewership velocity
                  </p>
                </div>
              </div>

              {/* Action Toolbar: Filter by Trend dropdown & Browser High Velocity Notifications */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Filter by Trend Dropdown */}
                <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-800 rounded-lg px-2 py-1.5 border border-zinc-200 dark:border-zinc-700 shadow-xs">
                  <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">Trend:</span>
                  <select
                    value={trendFilter}
                    onChange={(e) => setTrendFilter(e.target.value as TrendMetricOption)}
                    className="text-xs font-bold bg-transparent text-zinc-900 dark:text-zinc-100 outline-none cursor-pointer"
                    aria-label="Filter by Trend"
                  >
                    <option value="all" className="dark:bg-zinc-800">All Trending</option>
                    <option value="high_velocity" className="dark:bg-zinc-800">⚡ High Velocity</option>
                    <option value="emerging" className="dark:bg-zinc-800">🚀 Emerging</option>
                    <option value="all_time_high" className="dark:bg-zinc-800">🏆 All-Time High</option>
                  </select>
                </div>

                {/* Browser High Velocity Notification System Toggle / Status */}
                <button
                  type="button"
                  onClick={async () => {
                    const perm = await requestNotificationPermission();
                    setIsNotifPermission(perm);
                    if (perm === 'granted') {
                      addToastNotification('🔔 Browser notifications active for High Velocity stories from your subscribed channels!');
                    } else if (perm === 'denied') {
                      addToastNotification('⚠️ Notifications blocked in browser. Please permit notifications in browser site settings.');
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer shadow-xs ${
                    isNotifPermission === 'granted'
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700/60'
                      : isNotifPermission === 'denied'
                      ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-300 dark:border-zinc-700'
                      : 'bg-red-600 hover:bg-red-700 text-white border-red-500 animate-pulse'
                  }`}
                  title={
                    isNotifPermission === 'granted'
                      ? 'Browser notifications enabled for High Velocity stories from your subscribed channels'
                      : isNotifPermission === 'denied'
                      ? 'Notifications blocked in browser. Click to retry or unblock in browser settings.'
                      : 'Click to enable Browser Notifications for High Velocity stories'
                  }
                >
                  <Zap className={`w-3.5 h-3.5 ${isNotifPermission === 'granted' ? 'text-amber-500 fill-amber-500' : 'text-current'}`} />
                  <span>
                    {isNotifPermission === 'granted'
                      ? 'Velocity Alerts: Active'
                      : isNotifPermission === 'denied'
                      ? 'Alerts Blocked'
                      : 'Enable Velocity Alerts'}
                  </span>
                </button>

                {/* Instant Test Alert Button */}
                <button
                  type="button"
                  onClick={async () => {
                    const res = await simulateHighVelocityNotification(channels, videos, (videoId) => {
                      const target = videos.find(v => v.id === videoId);
                      if (target) handleSelectVideo(target);
                    });
                    setIsNotifPermission(getBrowserNotificationPermission());
                    addToastNotification(res.message);
                  }}
                  className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer flex items-center gap-1.5"
                  title="Test browser notification delivery for High Velocity stories"
                >
                  <Bell className="w-3.5 h-3.5 text-red-500" />
                  <span>Test Alert</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('explore')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                >
                  All Features
                </button>
              </div>
            </div>
          )}

          {selectedStaticPage ? (
            selectedStaticPage === 'Contact us' || selectedStaticPage === 'Contact Us' ? (
              <ContactUsPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'About' ? (
              <AboutPage onBack={() => setSelectedStaticPage(null)} onNavigate={handleNavigate} />
            ) : selectedStaticPage === 'Press' ? (
              <PressPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'Copyright' || selectedStaticPage === 'Copyright Policy' ? (
              <CopyrightPage 
                onNavigate={(page) => {
                  handleNavigate(page);
                }}
              />
            ) : selectedStaticPage === 'Partners' || selectedStaticPage === 'partners' || selectedStaticPage === 'Careers' ? (
              <PartnersPage onBack={() => setSelectedStaticPage(null)} onNavigate={handleNavigate} />
            ) : selectedStaticPage === 'Explore' || selectedStaticPage === 'explore' || selectedStaticPage === 'Explore Features' ? (
              <ExplorePage
                onBack={() => setSelectedStaticPage(null)}
                onNavigate={handleNavigate}
                videos={videos}
                channels={channels}
              />
            ) : selectedStaticPage === 'Creators' ? (
              <CreatorsPage onBack={() => setSelectedStaticPage(null)} onNavigate={handleNavigate} />
            ) : selectedStaticPage === 'Developers' ? (
              <DevelopersPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'Feedback' ? (
              <FeedbackPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'Analytics' ? (
              <AnalyticsPage videos={videos} />
            ) : selectedStaticPage === 'Eligibility' || selectedStaticPage === 'eligibility' || selectedStaticPage === 'Monetization Eligibility Rules' || selectedStaticPage === 'Monetization Rules' || selectedStaticPage === 'Monetization Eligibility' || selectedStaticPage === 'monetization-eligibility-rules' || selectedStaticPage === 'monetization-eligibility' ? (
              <MonetizationEligibilityRulesPage
                onBack={() => setSelectedStaticPage(null)}
                onNavigate={handleNavigate}
                currentUser={currentUser}
                currentUserRole={currentUserRole}
                channels={channels}
                videos={videos}
              />
            ) : selectedStaticPage === 'Monetization' || selectedStaticPage === 'User Monetization' ? (
              <SettingsPage
                isDarkMode={isDarkMode}
                toggleDarkMode={toggleDarkMode}
                globalFont={globalFont}
                setGlobalFont={setGlobalFont}
                isOfflineMode={isOfflineMode}
                onOfflineModeChange={handleOfflineModeChange}
                preferredLocations={preferredLocations}
                onPreferredLocationsChange={handlePreferredLocationsChange}
                isAutoRefreshEnabled={isAutoRefreshEnabled}
                onAutoRefreshChange={handleAutoRefreshChange}
                autoRefreshCountdownSecs={autoRefreshCountdownSecs}
                tickerSpeed={tickerSpeed}
                onTickerSpeedChange={handleTickerSpeedChange}
                autoPlay={autoPlayEnabled}
                onAutoPlayChange={handleAutoPlayChange}
                currentUser={currentUser} currentUserRole={currentUserRole}
                onSignOut={handleSignOut}
                onNavigate={handleNavigate}
                initialTab="monetization"
                videos={videos}
                channels={channels}
                activeCountry={activeCountry}
                selectedState={selectedState}
                selectedCity={selectedCity}
                onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
                onCountryChange={handleCountryChange}
                onStateChange={handleStateChange}
                onCityChange={handleCityChange}
                onOpenLocationPopup={handleOpenLocationPopup}
                onToggleSubscribe={handleToggleSubscribe}
                onSelectChannel={handleSelectChannel}
                onUpdateChannel={handleUpdateChannel}
                onUnsubscribeAll={handleUnsubscribeAll}
                onResetChannels={handleResetChannels}
                onOpenUpload={handleOpenUploadModal}
              />
            ) : selectedStaticPage === 'Help' ? (
              <HelpPage 
                onNavigate={handleNavigate} 
                onOpenCommunity={() => handleNavigate('community')}
                onBack={() => setSelectedStaticPage(null)}
              />

            ) : selectedStaticPage === 'Terms' ? (
              <TermsPage onBack={() => setSelectedStaticPage(null)} onNavigate={handleNavigate} />
            ) : selectedStaticPage === 'API' ? (
              <ApiPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'Explore' || selectedStaticPage === 'explore' || selectedStaticPage === 'explore-features' ? (
              <ExplorePage
                videos={videos}
                channels={channels}
                onSelectVideo={handleSelectVideo}
                onSelectChannel={handleSelectChannel}
                onNavigate={handleNavigate}
                onBack={() => setSelectedStaticPage(null)}
              />
            ) : selectedStaticPage === 'Blog' ? (
              <BlogPage onBack={() => setSelectedStaticPage(null)} />
            ) : selectedStaticPage === 'Test new features' ? (
              <TestFeaturesPage />
            ) : selectedStaticPage === 'How Videx works' ? (
              <HowVidexWorksPage onBack={() => setSelectedStaticPage(null)} />
            ) : (selectedStaticPage === 'Privacy Policy & Safety' || selectedStaticPage === 'Privacy Policy') ? (
              <PrivacyAndSafetyPage onBack={() => setSelectedStaticPage(null)} onNavigate={handleNavigate} />
            ) : (selectedStaticPage === 'support-local-journalism' || selectedStaticPage === 'Support Local Journalism') ? (
              <SupportLocalJournalismPage
                onBack={() => setSelectedStaticPage(null)}
                onNavigate={handleNavigate}
              />
            ) : selectedStaticPage === 'invite-contacts' ? (
              <InviteContactsPage />
            ) : (selectedStaticPage === 'banner-ads' || selectedStaticPage === 'Banner Ads') ? (
              <BannerAdsPage onNavigate={handleNavigate} />
            ) : (selectedStaticPage === 'ads-manager' || selectedStaticPage === 'Ads Manager' || activeSection === 'ads-manager' || selectedStaticPage === 'sponsored-ad' || selectedStaticPage === 'Sponsored Ad' || activeSection === 'sponsored-ad') ? (
              <SponsoredAdSettingsPage
                channels={channels}
                currentUserRole={currentUserRole}
                onBack={() => {
                  setSelectedStaticPage(null);
                  setActiveSection('home');
                }}
                onNavigate={handleNavigate}
              />
            ) : selectedStaticPage === 'News Calendar' ? (
              <NewsCalendarPage
                onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
                videos={videos}
                channels={channels}
                onSelectChannel={handleSelectChannel}
                onNavigate={handleNavigate}
              />
            ) : (selectedStaticPage === 'News Archive' || selectedStaticPage === 'news-archive') ? (
              <NewsArchivePage
                onNavigate={handleNavigate}
                onSelectVideo={handleSelectVideo}
                videos={videos}
              />
            ) : selectedStaticPage === 'Channel Settings' ? (
              <ChannelSettingsPage
                channel={
                  channels.find((c) => {
                    const joinedId = typeof window !== 'undefined' ? localStorage.getItem('videx_joined_channel_id') : null;
                    return joinedId ? c.id === joinedId : false;
                  }) ||
                  channels.find((c) => c.id === 'ch-district-westgodavari' || c.isJoined || c.channelType === 'home' || c.isOwner) ||
                  channels[0] ||
                  HOME_CHANNEL
                }
                channels={channels}
                currentUser={currentUser}
                onUpdateChannel={handleUpdateChannel}
                onSelectChannel={handleSelectChannel}
                onNavigate={handleNavigate}
                onBack={() => {
                  setSelectedStaticPage(null);
                  setActiveSection('home');
                }}
                onResetChannels={handleResetChannels}
              />
            ) : selectedStaticPage === 'Settings' ? (
              <SettingsPage
                isDarkMode={isDarkMode}
                toggleDarkMode={toggleDarkMode}
                isOfflineMode={isOfflineMode}
                onOfflineModeChange={handleOfflineModeChange}
                preferredLocations={preferredLocations}
                onPreferredLocationsChange={handlePreferredLocationsChange}
                isAutoRefreshEnabled={isAutoRefreshEnabled}
                onAutoRefreshChange={handleAutoRefreshChange}
                autoRefreshCountdownSecs={autoRefreshCountdownSecs}
                tickerSpeed={tickerSpeed}
                onTickerSpeedChange={handleTickerSpeedChange}
                autoPlay={autoPlayEnabled}
                onAutoPlayChange={handleAutoPlayChange}
                currentUser={currentUser} currentUserRole={currentUserRole}
                onSignOut={handleSignOut}
                onNavigate={handleNavigate}
                initialTab={settingsInitialTab}
                videos={videos}
                channels={channels}
                activeCountry={activeCountry}
                selectedState={selectedState}
                selectedCity={selectedCity}
                onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
                onCountryChange={handleCountryChange}
                onStateChange={handleStateChange}
                onCityChange={handleCityChange}
                onOpenLocationPopup={handleOpenLocationPopup}
                onToggleSubscribe={handleToggleSubscribe}
                onSelectChannel={handleSelectChannel}
                onUpdateChannel={handleUpdateChannel}
                onUnsubscribeAll={handleUnsubscribeAll}
                onResetChannels={handleResetChannels}
                onOpenUpload={handleOpenUploadModal}
              />
            ) : (
              <StaticPage title={selectedStaticPage} />
            )
          ) : (selectedVideo && (activeSection !== 'home' || isFullWatchMode)) ? (
            <WatchPage
              video={selectedVideo}
              relatedVideos={videos.filter((v) => v.id !== selectedVideo.id)}
              activePlaylist={activePlaylist}
              allVideos={videos}
              onShufflePlaylist={handleShufflePlaylist}
              channels={channels}
              onToggleSubscribe={handleToggleSubscribe}
              onUpdateChannel={handleUpdateChannel}
              onOpenJoinChannel={handleOpenJoinChannel}
              onSelectVideo={handleSelectVideo}
              onSelectChannel={handleSelectChannel}
              onSelectCategory={handleSelectCategory}
              
              onOpenPlaylist={(v) => setPlaylistTargetVideo(v)}
              onToggleWatchLater={handleToggleWatchLater}
              isInWatchLater={watchLaterIds.includes(selectedVideo.id)}
              watchLaterIds={watchLaterIds}
              comments={commentsMap[selectedVideo.id] || []}
              onAddComment={handleAddComment}
              onEditComment={handleEditComment}
              onDeleteComment={handleDeleteComment}
              currentUser={currentUser}
              onSignInWithGoogle={handleGoogleSignIn}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onOpenLocationPopup={handleOpenLocationPopup}
              autoPlay={autoPlayEnabled}
              onAutoPlayChange={handleAutoPlayChange}
              onPublishToggle={handlePublishToggle}
              tickerNewsItems={globalSettings.customAnnouncements && globalSettings.customAnnouncements.length > 0 ? globalSettings.customAnnouncements : undefined}
              tickerSpeed={globalSettings.tickerSpeed}
              initialLoop={shouldForceLoop}
              onUpdateVideo={(updated) => {
                setVideos((prev) => prev.map((v) => (v.id === updated.id ? { ...v, ...updated } : v)));
                setSelectedVideo((prev) => (prev && prev.id === updated.id ? { ...prev, ...updated } : prev));
              }}
              onOpenUploadAd={() => setIsUploadAdModalOpen(true)}
            />

          ) : selectedChannelId ? (
            /* View 2: Channel Page */
            <ChannelPage
              key={selectedChannelId}
              channel={selectedChannelObj || channels[0] || INITIAL_CHANNELS[0]}
              channels={channels}
              allVideos={videos}
              allShorts={shorts}
              channelVideos={mergeChannelVideosWithSamples(
                getChannelVideos(videos, selectedChannelId || 'ch-home'),
                selectedChannelObj || channels[0] || INITIAL_CHANNELS[0],
                6
              )}
              myVideos={getMyVideos(videos, 'ch-home', currentUser, yourVideoIds)}
              channelShorts={mergeChannelShortsWithSamples(
                getChannelShorts(shorts, selectedChannelId || 'ch-home', selectedChannelObj),
                selectedChannelObj || channels[0] || INITIAL_CHANNELS[0],
                6
              )}
              playlists={playlists}
              initialTab={channelInitialTab}
              tickerNewsItems={globalSettings.customAnnouncements && globalSettings.customAnnouncements.length > 0 ? globalSettings.customAnnouncements : BREAKING_NEWS_ITEMS}
              onUpdateTickerNewsItems={(items) => {
                const next = { ...globalSettings, customAnnouncements: items };
                setGlobalSettings(next);
                try {
                  localStorage.setItem('videx_global_app_settings', JSON.stringify(next));
                  window.dispatchEvent(new CustomEvent('videx_global_settings_changed', { detail: next }));
                } catch (e) {}
              }}
              tickerSpeed={globalSettings.tickerSpeed}
              onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
              onPlayPlaylist={(pl) => {
                const firstVideo = videos.find((v) => v.id === pl.videoIds[0]);
                if (firstVideo) handleSelectVideo(firstVideo, pl);
              }}
              onOpenCreatePlaylist={() => setIsCreatePlaylistOpen(true)}
              onCreatePlaylist={handleCreatePlaylist}
              onSelectChannel={handleSelectChannel}
              onToggleWatchLater={handleToggleWatchLater}
              watchLaterIds={watchLaterIds}
              onToggleReadLater={handleToggleReadLater}
              readLaterIds={readLaterIds}
              onToggleSubscribe={handleToggleSubscribe}
              onUpdateChannel={(updated) => handleUpdateChannel(selectedChannelId, updated)}
              onOpenUpload={handleOpenUploadModal}
              onEditVideo={handleUpdateMyVideo}
              onDeleteVideo={handleDeleteMyVideo}
              onPublishVideo={handlePublishMyVideoStatus}
              onBulkDeleteVideos={handleBulkDeleteMyVideos}
              onBulkPublishVideos={handleBulkPublishMyVideos}
              onOpenSubscribeChannels={handleOpenSubscribeChannels}
              onResetChannels={handleResetChannels}
              onOpenLocationPopup={handleOpenLocationPopup}
              currentUser={currentUser}
              currentUserRole={currentUserRole}
              isPreviewMode={isPreviewMode}
              onTogglePreviewMode={() => setIsPreviewMode((prev) => !prev)}
              onSignInWithGoogle={handleGoogleSignIn}
              onSignOut={handleSignOut}
              onNavigate={handleNavigate}
              historyVideos={historyVideos}
              onClearHistory={() => setHistoryEntries([])}
            />
          ) : activeSection === 'admin' || activeSection === 'admin-users' || activeSection === 'admin-finance' || activeSection === 'admin-channels' || activeSection === 'admin-banners' || activeSection === 'admin-audit' || activeSection === 'admin-analytics' || activeSection === 'admin-trends' || activeSection === 'admin-insights' || activeSection === 'admin-settings' ? (
            <AdminOverviewPage
              currentUser={currentUser}
              currentUserRole={currentUserRole}
              channels={channels}
              videos={videos}
              onNavigate={handleNavigate}
              onSwitchVersion={handleSwitchVersion}
              initialTab={
                activeSection === 'admin-users'
                  ? 'users'
                  : activeSection === 'admin-finance'
                  ? 'finance'
                  : activeSection === 'admin-channels'
                  ? 'channels'
                  : activeSection === 'admin-banners'
                  ? 'banners'
                  : activeSection === 'admin-audit'
                  ? 'audit'
                  : activeSection === 'admin-analytics'
                  ? 'analytics'
                  : activeSection === 'admin-trends' || activeSection === 'admin-insights'
                  ? 'trends'
                  : activeSection === 'admin-settings'
                  ? 'settings'
                  : adminInitialTab
              }
              onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
              onSelectChannel={handleSelectChannel}
              onUpdateChannel={handleUpdateChannel}
              onDeleteVideo={(videoId) => {
                setVideos((prev) => prev.filter((v) => v.id !== videoId));
                setToastKey((prev) => prev + 1);
                setRefreshToast('Content successfully removed by Admin.');
              }}
              onToggleSubscribe={handleToggleSubscribe}
              onResetChannels={handleResetChannels}
              onOpenCreateChannel={() => {
           handleNavigate('settings-channels');
           window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: 'ℹ️ Channel selection & settings are managed in Account Settings.' }));
         }}
              onPerformSearch={async (query) => {
                setSearchQuery(query);
                handleNavigate('home');
                const qLower = query.toLowerCase();
                const currentResults = videos.filter(
                  (v) =>
                    v.title.toLowerCase().includes(qLower) ||
                    v.description.toLowerCase().includes(qLower) ||
                    v.channelName.toLowerCase().includes(qLower) ||
                    v.tags.some((t) => t.toLowerCase().includes(qLower))
                );
                await trackSearchQuery(query, currentResults.length, "Telangana");
                trackSearchEvent(query, currentResults.length);
              }}
            />
          ) : activeSection === 'emergency-alerts' ? (
            /* View: Dedicated Emergency Alerts & Public Safety Page */
            <EmergencyAlertsPage
              globalSettings={globalSettings}
              videos={videos}
              channels={channels}
              currentUserRole={currentUserRole}
              onNavigate={handleNavigate}
              onSelectVideo={handleSelectVideo}
              onSelectChannel={handleSelectChannel}
              
            />
          ) : activeSection === 'all-videos' ? (
            /* View: All Videos (Country-Wide Feed) */
            <AllVideosPage
              videos={videos}
              channels={channels}
              userCountry="IN"
              onSelectVideo={handleSelectVideo}
              onSelectChannel={handleSelectChannel}
              onToggleWatchLater={handleToggleWatchLater}
              onEditVideo={handleUpdateMyVideo}
              
              watchLaterIds={watchLaterIds}
              onOpenUpload={handleOpenUploadModal}
              onOpenLocationPopup={handleOpenLocationPopup}
              isSidebarOpen={isSidebarOpen}
            />
          ) : activeSection === 'channels' ? (
            /* View 2b: Channels Directory Page */
            <ChannelsPage
              channels={channels}
              onToggleSubscribe={handleToggleSubscribe}
              onSelectChannel={handleSelectChannel}
              onUpdateChannel={handleUpdateChannel}
              onOpenJoinChannel={handleOpenJoinChannel}
              onUnsubscribeAll={handleUnsubscribeAll}
              onResetChannels={handleResetChannels}
              onOpenLocationPopup={handleOpenLocationPopup}
              onNavigate={handleNavigate}
              currentUser={currentUser}
            />
          ) : activeSection === 'main-news-slots' || activeSection === 'breaking-news' ? (
            <BreakingNewsPage onNavigate={handleNavigate} />
          ) : activeSection === 'my-videos' ? (
            <MyVideosPage 
              videos={videos}
              watchLaterVideos={watchLaterVideos}
              playlists={playlists}
              channels={channels}
              currentUser={currentUser}
              onBack={() => handleNavigate('home')}
              onOpenCreatePlaylist={() => setIsCreatePlaylistOpen(true)}
              onPlayPlaylist={(pl: any) => {
                const firstVideo = videos.find((v) => v.id === pl.videoIds[0]);
                if (firstVideo) handleSelectVideo(firstVideo, pl);
              }}
              onSelectVideo={handleSelectVideo}
              onOpenUpload={handleOpenUploadModal}
              onPublishVideo={handlePublishVideo}
              
              onEditVideo={(video: any) => alert(`Edit functionality for "${video.title}" coming soon!`)}
            />
          ) : activeSection === 'video-posting' ? (
            <VideoPostingPage
              channels={channels}
              currentUser={currentUser}
              onPublishVideo={handlePublishVideo}
              onJoinChannel={handleOpenJoinChannel}
              onNavigate={handleNavigate}
              onSelectVideo={handleSelectVideo}
              initialChannelId={selectedChannelId || undefined}
            />
          ) : activeSection === 'my-shorts' ? (
            <MyShortsPage
              channels={channels}
              shorts={shorts}
              currentUser={currentUser}
              onOpenUpload={handleOpenUploadModal}
            />
          ) : activeSection === 'news-calendar' ? (
            /* View 3: News Calendar */
            <NewsCalendarPage
              onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
              videos={videos}
              channels={channels}
              onSelectChannel={handleSelectChannel}
              onNavigate={handleNavigate}
            />
          ) : activeSection === 'real-estate-project' ? (
            <RealEstateProjectPage onBack={() => setActiveSection('home')} />
          ) : activeSection === 'thumbnails' ? (
            /* View: HD Video Thumbnails Gallery */
            <ThumbnailsPage
              videos={videos}
              onSelectVideo={handleSelectVideo}
              onSelectChannel={handleSelectChannel}
              onNavigate={handleNavigate}
            />
          ) : activeSection === 'shorts' ? (
            /* View 4: Videx Shorts Feed */
            <ShortsPage
              shorts={shorts}
              channels={channels}
              initialChannelId={shortsChannelFilterId}
              onBack={() => handleNavigate('home')}
              onSelectChannel={handleSelectChannel}
              onAddShort={(newShort: any) => {
                setShorts([newShort, ...shorts]);
              }}
              userChannels={channels.filter((c: Channel) => c.isCreatedByUser || c.isOwner || c.channelType === 'created' || c.isJoined)}
              initialShortId={selectedShortId}
            />
           ) : activeSection === 'user-console' ? (
             <UserConsole
               currentUser={currentUser}
               channels={channels}
               videos={videos}
               onNavigate={handleNavigate}
               onSelectVideo={handleSelectVideo}
               onPublishVideo={handlePublishVideo}
               initialTab={userConsoleInitialTab}
             />
           ) : activeSection === 'studio' ? (
             <StudioPage
               currentUser={currentUser}
               videos={videos}
               onUploadClick={() => setIsUploadOpen(true)}
                onLiveClick={() => setIsLiveMeetingOpen(true)}
               onNavigate={(sec: any) => setActiveSection(sec)}
               onSelectVideo={handleSelectVideo}
             />
           ) : activeSection === 'downloads' ? (
             <DownloadsPage
               downloadedVideos={downloadedVideos}
               onSelectVideo={handleSelectVideo}
               onRemoveDownload={(id) => setDownloadedIds(downloadedIds.filter(vId => vId !== id))}
             />
           ) : activeSection === 'explore' || activeSection === 'explore-features' ? (
             <ExplorePage
               videos={videos}
               channels={channels}
               onSelectVideo={handleSelectVideo}
               onSelectChannel={handleSelectChannel}
               onNavigate={handleNavigate}
               onBack={() => setActiveSection('home')}
             />
           ) : activeSection === 'news-channel-software' ? (
             <OpenBroadcasterSoftware
               currentUser={currentUser}
               videos={videos}
               onNavigate={handleNavigate}
             />
            ) : activeSection === 'news-archive' ? (
              <NewsArchivePage
                onNavigate={handleNavigate}
                onSelectVideo={handleSelectVideo}
                videos={videos}
              />
          ) : ['history', 'watch-later', 'read-later', 'liked-videos', 'your-videos', 'gallery', 'playlists', 'notification-history', 'offline', 'read-history'].includes(activeSection) ? (
            /* View 4: Library / History Pages */
            <LibraryPage
              section={activeSection as any}
              historyVideos={historyVideos}
              historyEntries={historyEntries}
              watchLaterVideos={watchLaterVideos}
              readLaterVideos={readLaterVideos}
              likedVideos={likedVideos}
              yourVideos={yourVideos}
              allVideos={videos}
              galleryVideos={galleryVideos}
              playlists={playlists}
              channels={channels}
              mutedBroadcastAlerts={mutedBroadcastAlerts}
              onPlayPlaylist={(pl) => {
                const firstVideo = videos.find((v) => v.id === pl.videoIds[0]);
                if (firstVideo) handleSelectVideo(firstVideo, pl);
              }}
              onOpenCreatePlaylist={() => setIsCreatePlaylistOpen(true)}
              onSelectVideo={handleSelectVideo}
              onOpenJoinChannel={handleOpenJoinChannel}
              onSelectChannel={handleSelectChannel}
              onToggleWatchLater={handleToggleWatchLater}
              onToggleReadLater={handleToggleReadLater}
              onClearHistory={() => setHistoryEntries([])}
              onClearWatchLater={() => {
                setWatchLaterIds([]);
                setToastKey((prev) => prev + 1);
                setRefreshToast('Cleared Watch Later playlist');
              }}
              onClearGallery={handleClearGallery}
              onClearReadLater={() => setReadLaterIds([])}
              onClearReadHistory={() => clearReadHistory()}
              onNavigate={handleNavigate}
              onOpenUpload={handleOpenUploadModal}
              onEditVideo={handleUpdateMyVideo}
              
              onDeleteVideo={handleDeleteMyVideo}
              onPublishVideo={handlePublishMyVideoStatus}
              onBulkDeleteVideos={handleBulkDeleteMyVideos}
              onBulkPublishVideos={handleBulkPublishMyVideos}
            />
          ) : (
            /* View 5: Home Feed & Filtered Categories */
            <motion.div
              key="home-feed-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <SwipeToRefresh onRefresh={handleGlobalRefresh}>
              {searchQuery.trim() && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 py-4 md:px-8 border-b border-zinc-200 dark:border-zinc-800 mb-4 bg-white dark:bg-zinc-900 gap-3">
                  <h2 className="text-xl font-semibold mb-3 sm:mb-0 text-zinc-800 dark:text-zinc-100">
                    Search results for "<span className="text-blue-600 dark:text-blue-400">{searchQuery}</span>"
                  </h2>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-500 font-medium">Type:</span>
                      <select
                        id="search-banner-content-type-filter"
                        value={contentTypeFilter}
                        onChange={(e) => setContentTypeFilter(e.target.value as ContentTypeFilter)}
                        className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 cursor-pointer outline-none transition-colors"
                      >
                        <option value="all">All Types</option>
                        <option value="live">Live</option>
                        <option value="shorts">Shorts</option>
                        <option value="long-form">Long-form</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-500 font-medium">Filter by Date:</span>
                      <select
                        value={searchDateFilter}
                        onChange={(e) => setSearchDateFilter(e.target.value)}
                        className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 cursor-pointer outline-none transition-colors"
                      >
                        <option value="All Time">All Time</option>
                        <option value="Latest">Latest</option>
                        <option value="This Week">This Week</option>
                        <option value="This Month">This Month</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {(selectedState !== 'all' || selectedCity !== 'all') && (
                <div
                  id="active-location-filter-banner"
                  className="flex items-center justify-between px-3 sm:px-4 py-2 mb-3 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-2xl text-xs shadow-2xs"
                >
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5 shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-red-500" />
                      Location Feed:
                    </span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                      {activeCountry}
                      {selectedState !== 'all' && ` • ${selectedState}`}
                      {selectedCity !== 'all' && ` • ${selectedCity}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleStateChange('all');
                      handleCityChange('all');
                    }}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer ml-2 shrink-0 flex items-center gap-1"
                  >
                    <span>Clear Filter</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <VideoGrid
                videos={getFilteredVideos()}
                categorySourceVideos={getCategorySourceVideos()}
                channels={channels}
                playlists={playlists}
                onBulkDeleteVideos={handleBulkDeleteMyVideos}
                onBulkAddToPlaylist={handleBulkAddToPlaylist}
                onCreatePlaylist={handleCreatePlaylist}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                onSelectVideo={handleSelectVideo}
                onOpenJoinChannel={handleOpenJoinChannel}
                onSelectChannel={handleSelectChannel}
                onToggleWatchLater={handleToggleWatchLater}
                onToggleLike={handleToggleLike}
                onEditVideo={handleUpdateMyVideo}
                watchLaterIds={watchLaterIds}
                isSidebarOpen={isSidebarOpen}
                isLoading={isLoadingVideos}
                onOpenLocationPopup={handleOpenLocationPopup}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                contentTypeFilter={contentTypeFilter}
                onContentTypeChange={setContentTypeFilter}
                onToggleSubscribe={handleToggleSubscribe}
                onSwipe={handleSwipe}
              />
              </SwipeToRefresh>
            </motion.div>
          )}
          
          {/* Global Monetization / AdSense Slot */}
          <AdSenseBanner
            onAdvertise={() => setIsUploadAdModalOpen(true)}
            onOpenMonetization={() => {
              setSelectedStaticPage('Monetization');
              setSelectedVideo(null);
              setSelectedChannelId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

        </main>
        </div>
      </div>

      {/* Global Footer - Full Viewport Width */}
      <Footer
        onPageClick={(page) => {
          setSelectedStaticPage(page);
          setSelectedVideo(null);
          setSelectedChannelId(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onHomeClick={handleNavigateHome}
        onOpenSitemap={() => setIsSitemapModalOpen(true)}
        videos={videos}
        shorts={shorts}
        activeCountry={activeCountry}
      />

      {/* Sitemap Modal */}
      <SitemapModal
        isOpen={isSitemapModalOpen}
        onClose={() => setIsSitemapModalOpen(false)}
        onNavigate={(sec) => {
          handleNavigate(sec);
        }}
      />

      {/* Mobile Bottom Navigation Bar */}
      {!selectedVideo && (
        <nav
          aria-label="Mobile Navigation Bar"
          id="mobile-bottom-navigation-bar"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-around py-1 px-1 shadow-lg"
        >
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            id="mobile-nav-home"
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
              activeSection === 'home' && !selectedStaticPage
                ? 'text-red-600 dark:text-red-400 font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <Home className="w-[20.2px] h-[20.2px]" />
            <span className="text-xs mt-0.5 font-medium">Home</span>
          </button>

          {/* Subscriptions Button on Mobile Navigation Bar */}
          {(() => {
            const isSubscriptionsActive =
              isSubscribeChannelOpen ||
              ((activeSection === 'channels' || (activeSection as string) === 'subscriptions') &&
                !selectedChannelId &&
                !selectedStaticPage);



            return (
              <motion.div
                role="button"
                tabIndex={0}
                onClick={() => handleOpenSubscribeChannels()}
                id="mobile-nav-subscriptions"
                animate={
                  isSubscriptionsActive
                    ? { scale: [1, 1.08, 1.04] }
                    : { scale: 1 }
                }
                whileTap={{ scale: 0.93 }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 24,
                }}
                className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all duration-300 cursor-pointer ${
                  isSubscriptionsActive
                    ? 'text-red-600 dark:text-red-400 font-bold bg-red-50/90 dark:bg-red-950/45 ring-1 ring-red-500/30 shadow-[0_0_14px_rgba(239,68,68,0.28)] dark:shadow-[0_0_16px_rgba(239,68,68,0.38)]'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {/* Subtle Ambient Radial Glow Diffuser */}
                {isSubscriptionsActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-red-500/10 dark:bg-red-500/15 blur-xs pointer-events-none -z-10 animate-pulse"
                  />
                )}

                <div className="relative group/sub-icon-container">
                  <motion.div
                    animate={isSubscriptionsActive ? { scale: [1, 1.14, 1.08] } : { scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 450,
                      damping: 20,
                    }}
                  >
                    <Users className="w-[20.2px] h-[20.2px]" />
                  </motion.div>
                </div>
                <span className="text-xs mt-0.5 font-medium">Subscriptions</span>
              </motion.div>
            );
          })()}

          <button
            type="button"
            onClick={() => handleNavigate('news-calendar')}
            id="mobile-nav-calendar"
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
              activeSection === 'news-calendar' && !selectedChannelId && !selectedStaticPage
                ? 'text-red-600 dark:text-red-400 font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <CalendarDays className="w-[20.2px] h-[20.2px]" />
            <span className="text-xs mt-0.5 font-medium">Calendar</span>
          </button>



          {/* Weather on Mobile Bottom Navigation Bar */}
          <div className="flex flex-col items-center justify-center py-1 px-1 rounded-xl">
            <NavbarWeatherReport
              activeCountryCode={activeCountry}
              onSelectCountry={handleCountryChange}
              onOpenLocationPopup={handleOpenLocationPopup}
              popupDirection="top"
            />
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('history')}
            id="mobile-nav-library"
            className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
              (activeSection === 'history' || activeSection === 'watch-later' || activeSection === 'liked-videos') && !selectedChannelId && !selectedStaticPage
                ? 'text-red-600 dark:text-red-400 font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            <Home className="w-[20.2px] h-[20.2px]" />
            <span className="text-xs mt-0.5 font-medium">Library</span>
          </button>

          {/* Admin Console on Mobile Bottom Navigation */}
          {(currentUserRole === 'chief_admin' || currentUserRole === 'admin' || currentUser?.email === 'gvksign@gmail.com') && (
            <button
              type="button"
              onClick={() => handleNavigate('admin-console')}
              id="mobile-nav-admin"
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
                activeSection?.startsWith('admin') && !selectedStaticPage
                  ? 'text-red-600 dark:text-red-400 font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
              title="Admin Console"
            >
              <Shield className="w-[20.2px] h-[20.2px] text-red-600 dark:text-red-400" />
              <span className="text-xs mt-0.5 font-bold text-red-600 dark:text-red-400">Admin</span>
            </button>
          )}
        </nav>
      )}

      {/* Modals & Dialogs */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onPublishVideo={handlePublishVideo}
        onPublishShort={handlePublishShort}
        uploadType={uploadType}
        channels={channels}
        targetChannelId={uploadTargetChannelId}
        onTargetChannelChange={setUploadTargetChannelId}
        onJoinChannel={handleOpenJoinChannel}
        onNavigate={handleNavigate}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        initialTab={settingsModalTab}
        currentUser={currentUser}
        currentUserRole={currentUserRole}
        channels={channels}
        onUpdateChannel={handleUpdateChannel}
        onSelectChannel={handleSelectChannel}
        isDarkMode={isDarkMode}
        toggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        isOfflineMode={isOfflineMode}
        onOfflineModeChange={setIsOfflineMode}
        isAutoRefreshEnabled={isAutoRefreshEnabled}
        onAutoRefreshChange={handleAutoRefreshChange}
        autoPlay={autoPlayEnabled}
        onAutoPlayChange={handleAutoPlayChange}
        tickerSpeed={tickerSpeed}
        onTickerSpeedChange={setTickerSpeed}
        onNavigate={handleNavigate}
        activeCountry={activeCountry}
      />

      <CreateChannelModal
        isOpen={isCreateChannelOpen}
        onClose={() => setIsCreateChannelOpen(false)}
        onCreateChannel={handleCreateChannel}
        onCreateMultipleChannels={handleCreateMultipleChannels}
        channels={channels}
      />

      <SubscribeChannelModal
        isOpen={isSubscribeChannelOpen}
        onClose={() => setIsSubscribeChannelOpen(false)}
        channels={[]}
        onToggleSubscribe={handleToggleSubscribe}
        onSelectChannel={handleSelectChannel}
        initialFilter={subscribeModalInitialFilter}
        onUpdateChannel={handleUpdateChannel}
        onOpenJoinChannel={handleOpenJoinChannel}
        onUnsubscribeAll={handleUnsubscribeAll}
        onSubscribeAll={handleSubscribeAll}
        currentUser={currentUser}
        onSignInWithGoogle={handleGoogleSignIn}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={(user) => {
          if (user) {
            setCurrentUser(user);
            addToastNotification(authModalMode === 'signup' ? '🎉 Welcome! Account created successfully.' : '👋 Signed in successfully.');
            triggerLoginIntro(user);
          }
        }}
      />

      <AndroidAppModal
        isOpen={isAndroidAppModalOpen}
        onClose={() => setIsAndroidAppModalOpen(false)}
      />

      {!isVidexAIOpen && (
        <button
          type="button"
          id="btn-floating-videx-ai"
          onClick={() => setIsVidexAIOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-5 z-40 px-4 py-2.5 rounded-full bg-[#00008B] hover:bg-blue-950 dark:bg-blue-900 dark:hover:bg-blue-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-blue-950/30 border border-white/15 transition-all cursor-pointer active:scale-95"
          title="Ask Videx AI"
          aria-label="Open Videx AI Assistant"
        >
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span>Ask Videx AI</span>
        </button>
      )}

      <VidexAIAssistant
        isOpen={isVidexAIOpen}
        onClose={() => setIsVidexAIOpen(false)}
        contextSummary={`Section: ${activeSection}\nCategory: ${selectedCategory}\nRegion: ${selectedCity !== 'all' ? selectedCity : selectedState !== 'all' ? selectedState : activeCountry}\nTop visible headlines:\n${videos
          .slice(0, 6)
          .map((v) => `- ${v.title} (${v.channelName})`)
          .join('\n')}`}
      />

      <BackgroundSyncModal
        isOpen={isBackgroundSyncOpen}
        onClose={() => setIsBackgroundSyncOpen(false)}
        onSelectHeadline={(headline) => {
          setIsBackgroundSyncOpen(false);
          setSearchQuery(headline);
        }}
      />

      <OfflineIndicator />

      <PlaylistModal
        isOpen={!!playlistTargetVideo}
        onClose={() => setPlaylistTargetVideo(null)}
        video={playlistTargetVideo}
        playlists={playlists}
        onToggleVideoInPlaylist={handleToggleVideoInPlaylist}
        onCreatePlaylist={handleCreatePlaylist}
        onShufflePlaylist={handleShufflePlaylist}
        isInWatchLater={playlistTargetVideo ? watchLaterIds.includes(playlistTargetVideo.id) : false}
        onToggleWatchLater={handleToggleWatchLater}
      />

      <CreatePlaylistModal
        isOpen={isCreatePlaylistOpen}
        onClose={() => setIsCreatePlaylistOpen(false)}
        onCreate={handleCreatePlaylist}
      />

      <LiveMeetingModal
        isOpen={isLiveMeetingOpen}
        onClose={() => setIsLiveMeetingOpen(false)}
        onStartLive={handleStartLive}
        channels={channels}
        currentUser={currentUser}
        targetChannelId={getUserWorkingChannelId()}
      />

      {/* Sponsored Ad Upload Modal (opens only when explicitly triggered by user) */}
      <UploadAdModal
        isOpen={isUploadAdModalOpen}
        onClose={() => {
          setIsUploadAdModalOpen(false);
        }}
        onAdSaved={(savedAd) => {
          setIsUploadAdModalOpen(false);
          setToastKey((prev) => prev + 1);
          setRefreshToast(`Sponsored Campaign "${savedAd.title}" published!`);
        }}
      />

      {/* Ad Space Booking & Sponsor Hub Modal */}
      <AdSpaceModal
        isOpen={isAdSpaceOpen}
        onClose={() => setIsAdSpaceOpen(false)}
        onNavigateToSettings={() => {
          setIsAdSpaceOpen(false);
          handleNavigate('Settings');
        }}
        onNavigateToAdsManager={() => {
          setIsAdSpaceOpen(false);
          handleNavigate('sponsored-ad');
        }}
      />

      <VoiceSearchModal
        isOpen={isVoiceSearchOpen}
        onClose={() => setIsVoiceSearchOpen(false)}
        onVoiceResult={(query) => {
          setSearchQuery(query);
          if (query.trim()) {
            persistRecentSearch(query);
          }
          setSelectedVideo(null);
          setSelectedChannelId(null);
          setSelectedStaticPage(null);
        }}
        onNavigate={(sec) => {
          handleNavigate(sec);
          addToastNotification(`Voice Command: Navigated to ${sec}`);
        }}
        onPlayNext={() => {
          const nextVideo = videos[(videos.findIndex(v => v.id === selectedVideo?.id) + 1) % videos.length];
          if (nextVideo) {
            handleSelectVideo(nextVideo);
            addToastNotification(`Voice Command: Playing next video "${nextVideo.title.slice(0, 30)}..."`);
          }
        }}
      />

      <WatchHistorySidebar
        isOpen={isHistorySidebarOpen}
        onClose={() => setIsHistorySidebarOpen(false)}
        historyVideos={historyVideos}
        historyEntries={historyEntries}
        onSelectVideo={handleSelectVideo}
        onOpenJoinChannel={handleOpenJoinChannel}
        onClearHistory={() => setHistoryEntries([])}
        onRemoveVideo={(videoId) => setHistoryEntries((prev) => prev.filter((e) => e.videoId !== videoId))}
      />

      <LocationPopupModal
        isOpen={isLocationPopupOpen}
        onClose={() => {
          setIsLocationPopupOpen(false);
          setLocationPopupTarget(null);
        }}
        activeCountry={activeCountry}
        preferredLocations={preferredLocations}
        onPreferredLocationsChange={handlePreferredLocationsChange}
        initialLocation={locationPopupTarget || undefined}
        onSelectLocation={(locName: string) => {
          setSearchQuery(locName);
          setSelectedVideo(null);
          setSelectedChannelId(null);
          setSelectedStaticPage(null);
          setActiveSection('home');
          setIsLocationPopupOpen(false);
          setLocationPopupTarget(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Persistent Picture-in-Picture Mini Player (Bottom Right Corner - Never Hidden) */}
      {pipVideo && !selectedVideo && (
        <GlobalMiniPlayer
          video={pipVideo}
          onExpand={(v) => {
            handleSelectVideo(v);
            setPipVideo(null);
          }}
          onClose={() => {
            setPipVideo(null);
            setIsVideoPlaying(false);
          }}
          onPlay={() => setIsVideoPlaying(true)}
          onPause={() => setIsVideoPlaying(false)}
          onSnapshot={handleAddSnapshot}
        />
      )}



      {/* Notification splash bar removed per user request: "Dont display notification splash bar" */}

      {/* Audience Insights Overlay Modal for Video Owners */}
      <AudienceInsightsModal videos={videos} />
    </div>
  );
}
