import React, { useState, useEffect, useMemo, useRef } from 'react';
import { signInWithGoogle } from '../lib/firebase';
import { formatVideoDate, formatCount } from '../utils/dateUtils';
import { getVideoThumbnail, handleThumbnailError } from '../utils/thumbnailUtils';
import {
  Menu,
  Sun,
  Moon,
  Search,
  Mic,
  Bell,
  Users,
  User,
  X,
  Tv,
  CheckCircle,
  Clock,
  Calendar,
  CalendarDays,
  ThumbsUp,
  Mail,
  LogOut,
  LogIn,
  Sparkles,
  Globe,
  Plus,
  Upload,
  Film,
  PlusCircle,
  Shield,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  Check,
  Zap,
  ArrowRight,
  Play,
  Flame,
  Newspaper,
  RotateCw,
  RotateCcw,
  History,
  MessageSquare,
  DollarSign,
  Settings,
  Download,
  Smartphone,
  MapPin,
  Tag,
  Hash,
  PlayCircle,
  Trash2,
  ArrowUpLeft,
  TrendingUp,
  BarChart2,
  LayoutDashboard,
  Video as VideoIcon,
  Building,
  Home,
  Pin,
  PinOff,
  Bookmark,
  Sliders,
  CheckCircle2,
  WifiOff,
  Radio,
  Share2,
  QrCode,
  Copy,
  Megaphone,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getSessionGoAdFree } from '../utils/adSettingsUtils';

import { SavedPropertiesModal } from './SavedPropertiesModal';
import { VideoCreateSettingsModal } from './VideoCreateSettingsModal';
import { VideoCreateHoverButton } from './VideoCreateHoverButton';
import { NotificationItem, Channel, Video, DEFAULT_AVATAR } from '../types';
import { COUNTRIES } from '../data/countries';
import { getLocationsForCountry } from '../data/locations';
import { isAIStudioActive, isPublishMode } from '../utils/envUtils';
import { VidexLogoSymbol } from './VidexLogoSymbol';

import {
  getStoredRecentSearches,
  persistRecentSearch,
  removeRecentSearch,
  clearAllRecentSearches,
  getStoredDetailedSearches,
  persistDetailedRecentSearch,
  removeDetailedRecentSearch,
  clearDetailedRecentSearches,
  togglePinSearch,
  isSearchPinned,
  formatSearchTimestamp,
  getPinnedQueries,
  getRecentTodayQueries,
  getMostFrequentQueries,
  DetailedSearchQuery,
  RecentQueryCategory,
  RECENT_SEARCHES_STORAGE_KEY,
  MAX_RECENT_SEARCHES,
} from '../utils/searchUtils';
import { getStoredSearchQueries, saveStoredSearchQueries, trackSearchQuery } from '../services/searchAnalyticsService';
import {
  TrendingTopic,
  getStoredTrendingTopics,
  fetchTrendingTopics,
  subscribeToTrendingTopics,
  filterTrendingSuggestions,
  recordTrendingSearch,
} from '../services/trendingService';

export interface SearchSuggestionItem {
  id: string;
  type: 'tag' | 'title' | 'channel' | 'history' | 'keyword' | 'trending';
  text: string;
  badge?: string;
  video?: Video;
  tag?: string;
  channel?: Channel;
  count?: number;
  lastSearchedAt?: number;
  isPinned?: boolean;
  category?: string;
  urgency?: string;
}

// Official Android Robot Brand Symbol (Clean, pixel-perfect official geometry)
export const AndroidSymbol: React.FC<{ className?: string; color?: string }> = ({
  className = "w-5 h-5 shrink-0",
  color = "#3DDC84",
}) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Left Antenna */}
    <line x1="7" y1="4.2" x2="9" y2="7.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    {/* Right Antenna */}
    <line x1="17" y1="4.2" x2="15" y2="7.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    {/* Android Head Semi-Circle Dome */}
    <path
      d="M4.5 17C4.5 11.8 7.8 8 12 8C16.2 8 19.5 11.8 19.5 17H4.5Z"
      fill={color}
    />
    {/* Eyes */}
    <circle cx="9" cy="13" r="1.15" fill="#FFFFFF" />
    <circle cx="15" cy="13" r="1.15" fill="#FFFFFF" />
  </svg>
);

// Official Mobile Phone Device Logo (Authentic smartphone with Android screen & notch)
export const MobilePhoneLogo: React.FC<{ className?: string; color?: string }> = ({
  className = "w-5 h-5 shrink-0",
  color = "#3DDC84",
}) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Phone Frame */}
    <rect
      x="4.75"
      y="1.75"
      width="14.5"
      height="20.5"
      rx="3.2"
      className="stroke-emerald-600 dark:stroke-emerald-400 fill-emerald-500/10 dark:fill-emerald-400/10"
      strokeWidth="1.6"
    />
    {/* Top Speaker Ear-piece */}
    <line
      x1="10.2"
      y1="3.8"
      x2="13.8"
      y2="3.8"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      className="text-emerald-700 dark:text-emerald-300"
    />
    {/* Screen Container */}
    <rect
      x="6.4"
      y="5.4"
      width="11.2"
      height="12.8"
      rx="1.4"
      className="fill-white dark:fill-zinc-900"
    />
    {/* Android Droid on Phone Screen */}
    <line x1="9.2" y1="8.2" x2="10" y2="9.6" stroke={color} strokeWidth="1" strokeLinecap="round" />
    <line x1="14.8" y1="8.2" x2="14" y2="9.6" stroke={color} strokeWidth="1" strokeLinecap="round" />
    <path
      d="M8.2 14.2C8.2 11.6 9.8 9.8 12 9.8C14.2 9.8 15.8 11.6 15.8 14.2H8.2Z"
      fill={color}
    />
    <circle cx="10" cy="12.3" r="0.6" fill="#FFFFFF" />
    <circle cx="14" cy="12.3" r="0.6" fill="#FFFFFF" />
    {/* Home Indicator Bar */}
    <line
      x1="10"
      y1="19.8"
      x2="14"
      y2="19.8"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      className="text-emerald-700 dark:text-emerald-300"
    />
  </svg>
);

// Official Google & Gmail Multi-Colored Brand Symbols
export const GmailSymbol: React.FC<{ className?: string }> = ({ className = "w-4 h-4 shrink-0" }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fill="#4285F4" d="M45 16.2l-5 2.75v19.05c0 2.21-1.79 4-4 4H12c-2.21 0-4-1.79-4-4V18.95l-5-2.75V38c0 4.42 3.58 8 8 8h26c4.42 0 8-3.58 8-8V16.2z"/>
    <path fill="#34A853" d="M36 6H12C7.58 6 4 9.58 4 14v2.2l20 11 20-11V14C44 9.58 40.42 6 36 6z"/>
    <path fill="#EA4335" d="M44 14v2.2L24 27.2 4 16.2V14c0-4.42 3.58-8 8-8h24C40.42 6 44 9.58 44 14z"/>
    <path fill="#FBBC05" d="M4 14v2.2l20 11V14c0-4.42-3.58-8-8-8H12C7.58 6 4 9.58 4 14z"/>
    <path fill="#C5221F" d="M44 14v2.2L24 27.2V14c0-4.42 3.58-8 8-8h4C40.42 6 44 9.58 44 14z"/>
  </svg>
);

export const GoogleGSymbol: React.FC<{ className?: string }> = ({ className = "w-4 h-4 shrink-0" }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z"/>
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
  </svg>
);

export const VidexLogoIcon: React.FC<{ className?: string; borderColor?: string }> = ({ 
  className = "w-8 h-8 shrink-0",
  borderColor = "#000000"
}) => (
  <VidexLogoSymbol className={className} borderColor={borderColor} />
);

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearchSubmit: (e: React.FormEvent, customQuery?: string) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  onOpenUpload: (type: 'video' | 'short') => void;
  onOpenLive: () => void;
  onOpenCreateChannel: () => void;
  onOpenSubscribeChannels: () => void;
  onSelectChannel: (channelId: string) => void;
  channels: Channel[];
  selectedChannelId?: string | null;
  onNavigate: (section: string) => void;
  notifications: NotificationItem[];
  onSelectNotification: (videoId: string) => void;
  onClearAllNotifications: () => void;
  onVoiceSearchOpen: () => void;
  onOpenHistorySidebar: () => void;
  onBack?: () => void;
  showBackButton?: boolean;
  pipVideo?: Video | null;
  videos?: Video[];
  onSelectVideo?: (v: Video) => void;
  currentUser?: any;
  onSignInWithGoogle?: () => Promise<void>;
  onSignOut?: () => Promise<void>;
  onRefresh?: () => void;
  activeCountry?: string;
  onCountryChange?: (country: string) => void;
  selectedState?: string;
  onStateChange?: (state: string) => void;
  selectedCity?: string;
  onCityChange?: (city: string) => void;
  currentUserRole?: string;
  onSwitchVersion?: (version: 'admin' | 'user') => void;
  onOpenLocationPopup?: (location?: string) => void;
  activeBrowsingLocation?: string | null;
  activeSection?: string;
  onOpenAndroidAppModal?: () => void;
  onOpenAI?: () => void;
  onOpenAdSpace?: () => void;
  onOpenJoinChannel?: (channel: Channel) => void;
  onOpenAuthModal?: (mode: 'signin' | 'signup') => void;
  isDarkMode?: boolean;
  toggleDarkMode?: () => void;
  isGreetingsOnlyMode?: boolean;
  onToggleGreetingsOnlyMode?: () => void;
  watchLaterCount?: number;
  readLaterCount?: number;
  isOfflineMode?: boolean;
  selectedCategory?: string;
  onSelectCategory?: (category: string) => void;
  categories?: string[];
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  setSearchQuery,
  isOfflineMode: isOfflineModeProp,
  onSearchSubmit,
  toggleSidebar,
  onOpenUpload,
  onOpenLive,
  onOpenCreateChannel,
  onOpenSubscribeChannels,
  onSelectChannel,
  channels = [],
  selectedChannelId,
  onNavigate,
  notifications,
  onSelectNotification,
  onClearAllNotifications,
  onVoiceSearchOpen,
  onOpenHistorySidebar,
  onBack,
  showBackButton = true,
  pipVideo,
  videos = [],
  onSelectVideo,
  selectedCategory,
  onSelectCategory,
  categories = [],
  currentUser,
  currentUserRole,
  onSignInWithGoogle,
  onSignOut,
  onRefresh,
  activeCountry,
  onCountryChange,
  selectedState = 'all',
  onStateChange,
  selectedCity = 'all',
  onCityChange,
  onSwitchVersion,
  onOpenLocationPopup,
  activeBrowsingLocation,
  activeSection,
  onOpenAndroidAppModal,
  onOpenAI,
  onOpenAdSpace,
  onOpenJoinChannel,
  onOpenAuthModal,
  isDarkMode = false,
  toggleDarkMode,
  isGreetingsOnlyMode = false,
  onToggleGreetingsOnlyMode,
  watchLaterCount = 0,
  readLaterCount = 0,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showQrMenu, setShowQrMenu] = useState(false);
  const [copiedQrLink, setCopiedQrLink] = useState(false);
  const qrMenuRef = useRef<HTMLDivElement | null>(null);
  const { isInstallable: isPwaInstallable, isInstalled: isPwaInstalled, triggerInstall: triggerPwaInstall } = usePWAInstall();
  const [isSavedPropertiesOpen, setIsSavedPropertiesOpen] = useState(false);
  const [isHeaderVideoSettingsOpen, setIsHeaderVideoSettingsOpen] = useState(false);
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  const mobileInstallUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?install=app`
      : 'https://videxnews.com/?install=app';

  useEffect(() => {
    if (!showQrMenu) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (qrMenuRef.current && !qrMenuRef.current.contains(event.target as Node)) {
        setShowQrMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showQrMenu]);

  const handleCopyQrLink = async () => {
    try {
      await navigator.clipboard.writeText(mobileInstallUrl);
      setCopiedQrLink(true);
      setTimeout(() => setCopiedQrLink(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isHeaderScrolled, setIsHeaderScrolled] = useState(false);

  // Offline status tracking for Header badge
  const [offlineStatus, setOfflineStatus] = useState<boolean>(() => {
    if (isOfflineModeProp !== undefined) return isOfflineModeProp;
    try {
      if (localStorage.getItem('videx_offline_mode') === 'true') return true;
    } catch {}
    return typeof navigator !== 'undefined' ? !navigator.onLine : false;
  });



  useEffect(() => {
    if (isOfflineModeProp !== undefined) {
      setOfflineStatus(isOfflineModeProp);
      return;
    }
    const updateOnlineStatus = () => {
      try {
        if (localStorage.getItem('videx_offline_mode') === 'true') {
          setOfflineStatus(true);
          return;
        }
      } catch {}
      setOfflineStatus(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    };

    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    window.addEventListener('storage', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      window.removeEventListener('storage', updateOnlineStatus);
    };
  }, [isOfflineModeProp]);

  // Keep header locked sticky at top-0 at all times without hiding or translating away
  useEffect(() => {
    const handleHeaderScrollState = () => {
      const currentScrollY = window.scrollY;
      setIsHeaderScrolled(currentScrollY > 10);
    };

    window.addEventListener('scroll', handleHeaderScrollState, { passive: true });
    handleHeaderScrollState();
    return () => window.removeEventListener('scroll', handleHeaderScrollState);
  }, []);

  const handleRefreshClick = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    if (onRefresh) {
      onRefresh();
    }
    try {
      const currentRefreshCount = Number(sessionStorage.getItem('videx_feed_refresh_rotation_count') || '0');
      sessionStorage.setItem('videx_feed_refresh_rotation_count', String(currentRefreshCount + 1));
      window.dispatchEvent(new CustomEvent('videx_feed_refreshed', { detail: { refreshCount: currentRefreshCount + 1 } }));
    } catch {}

    setTimeout(() => {
      setIsRefreshing(false);
    }, 700);
  };

  const handleQuickShare = async () => {
    const shareData = {
      title: 'Videx News',
      text: 'Check out this latest news story on Videx News',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        window.dispatchEvent(
          new CustomEvent('videx_show_toast', {
            detail: '📋 Link copied to clipboard!',
          })
        );
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        console.error('Share failed:', err);
      }
    }
  };

  const [internalCountry, setInternalCountry] = useState(() => {
    return activeCountry || localStorage.getItem('videxUserCountry') || 'US';
  });

  const [localProfileName, setLocalProfileName] = useState(() => localStorage.getItem('videx_user_name') || '');
  const [localProfileEmail, setLocalProfileEmail] = useState(() => localStorage.getItem('videx_user_email') || localStorage.getItem('videx_user_gmail') || '');
  const [localProfileAvatar, setLocalProfileAvatar] = useState(() => localStorage.getItem('videx_user_avatar') || DEFAULT_AVATAR);
  const [localProfileHandle, setLocalProfileHandle] = useState(() => localStorage.getItem('videx_user_handle') || '');

  const [headerClock, setHeaderClock] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setHeaderClock(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleProfileSync = () => {
      setLocalProfileName(localStorage.getItem('videx_user_name') || '');
      setLocalProfileEmail(localStorage.getItem('videx_user_email') || localStorage.getItem('videx_user_gmail') || '');
      setLocalProfileAvatar(localStorage.getItem('videx_user_avatar') || '');
      setLocalProfileHandle(localStorage.getItem('videx_user_handle') || '');
    };
    window.addEventListener('videx_user_profile_updated', handleProfileSync);
    window.addEventListener('storage', handleProfileSync);
    return () => {
      window.removeEventListener('videx_user_profile_updated', handleProfileSync);
      window.removeEventListener('storage', handleProfileSync);
    };
  }, []);

  useEffect(() => {
    if (activeCountry) {
      setInternalCountry(activeCountry);
    }
  }, [activeCountry]);

  const userCountry = activeCountry || internalCountry;
  const isUserSignedIn = Boolean(currentUser && !currentUser.isAnonymous && currentUser.email);
  const isAdmin = currentUserRole === 'chief_admin' || currentUserRole === 'admin' || currentUser?.email === 'gvksign@gmail.com';
  const [isSessionAdFree, setIsSessionAdFree] = useState<boolean>(() => getSessionGoAdFree());

  useEffect(() => {
    const syncAdFree = () => setIsSessionAdFree(getSessionGoAdFree());
    window.addEventListener('videx_go_ad_free_changed', syncAdFree);
    window.addEventListener('videx_sponsored_ad_settings_changed', syncAdFree);
    return () => {
      window.removeEventListener('videx_go_ad_free_changed', syncAdFree);
      window.removeEventListener('videx_sponsored_ad_settings_changed', syncAdFree);
    };
  }, []);

  // Cascading dropdowns: Available States for active Country
  const availableStates = useMemo(() => {
    try {
      const locations = getLocationsForCountry(userCountry || 'IN');
      return (locations || []).map((s) => s.state).filter(Boolean).sort((a, b) => a.localeCompare(b));
    } catch {
      return [];
    }
  }, [userCountry]);

  // Cascading dropdowns: Available Cities for active Country and selected State
  const availableCities = useMemo(() => {
    try {
      const locations = getLocationsForCountry(userCountry || 'IN');
      if (!locations || locations.length === 0) return [];

      const citiesSet = new Set<string>();

      if (selectedState && selectedState !== 'all') {
        const stateObj = locations.find(
          (s) => s.state.toLowerCase() === selectedState.toLowerCase()
        );
        if (stateObj) {
          (stateObj.districts || []).forEach((d) => {
            if (Array.isArray(d.cities) && d.cities.length > 0) {
              d.cities.forEach((c) => {
                if (c && typeof c === 'string' && c.trim()) citiesSet.add(c.trim());
              });
            } else if (d.name && typeof d.name === 'string') {
              citiesSet.add(d.name.trim());
            }
          });
          return Array.from(citiesSet).sort((a, b) => a.localeCompare(b));
        }
      }

      // If "all" states are selected, collect cities across all states in the country
      locations.forEach((s) => {
        (s.districts || []).forEach((d) => {
          if (Array.isArray(d.cities) && d.cities.length > 0) {
            d.cities.forEach((c) => {
              if (c && typeof c === 'string' && c.trim()) citiesSet.add(c.trim());
            });
          } else if (d.name && typeof d.name === 'string') {
            citiesSet.add(d.name.trim());
          }
        });
      });
      return Array.from(citiesSet).sort((a, b) => a.localeCompare(b));
    } catch {
      return [];
    }
  }, [userCountry, selectedState]);

  const handleCountrySelectChange = (newCountry: string) => {
    if (onCountryChange) {
      onCountryChange(newCountry);
    } else {
      setInternalCountry(newCountry);
      localStorage.setItem('videxUserCountry', newCountry);
      window.dispatchEvent(new Event('countryChange'));
    }
    if (onStateChange) onStateChange('all');
    if (onCityChange) onCityChange('all');
  };

  const handleStateSelectChange = (newState: string) => {
    if (onStateChange) onStateChange(newState);
    if (onCityChange) onCityChange('all');
  };

  const handleCitySelectChange = (newCity: string) => {
    if (onCityChange) onCityChange(newCity);
  };

  const handleResetLocationFilters = () => {
    if (onStateChange) onStateChange('all');
    if (onCityChange) onCityChange('all');
  };

  // Calculate page scroll percentage to update visual progress bar
  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const currentScroll = window.scrollY;
      const progress = Math.min(100, Math.max(0, (currentScroll / scrollHeight) * 100));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    const resizeObserver = new ResizeObserver(() => {
      handleScroll();
    });
    if (document.body) {
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, []);

  const unreadCount = notifications.filter((n) => n.isUnread).length;

  const [detailedSearches, setDetailedSearches] = useState<DetailedSearchQuery[]>(() => {
    return getStoredDetailedSearches();
  });
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    const detailed = getStoredDetailedSearches();
    if (detailed && detailed.length > 0) {
      return detailed.map(item => item.query).slice(0, MAX_RECENT_SEARCHES);
    }
    return getStoredRecentSearches();
  });
  const [selectedRecentCategory, setSelectedRecentCategory] = useState<RecentQueryCategory>('all');
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState<number>(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const pinnedQueries = useMemo(() => getPinnedQueries(detailedSearches), [detailedSearches]);
  const todayQueries = useMemo(() => getRecentTodayQueries(detailedSearches), [detailedSearches]);
  const frequentQueries = useMemo(() => getMostFrequentQueries(detailedSearches), [detailedSearches]);

  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>(() => {
    return getStoredTrendingTopics();
  });

  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [debouncedTrendingResults, setDebouncedTrendingResults] = useState<TrendingTopic[]>([]);
  const [isDebouncingTrending, setIsDebouncingTrending] = useState(false);

  useEffect(() => {
    setIsDebouncingTrending(true);
    const timer = setTimeout(async () => {
      setDebouncedSearchQuery(searchQuery);
      try {
        if (searchQuery.trim()) {
          const allTrending = await fetchTrendingTopics();
          const filtered = filterTrendingSuggestions(searchQuery, allTrending);
          setDebouncedTrendingResults(filtered);
        } else {
          setDebouncedTrendingResults([]);
        }
      } catch {
        setDebouncedTrendingResults(filterTrendingSuggestions(searchQuery, trendingTopics));
      } finally {
        setIsDebouncingTrending(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery, trendingTopics]);

  useEffect(() => {
    const unsub = subscribeToTrendingTopics((topics) => {
      setTrendingTopics(topics);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (showSearchSuggestions) {
      const detailed = getStoredDetailedSearches();
      setDetailedSearches(detailed);
      setRecentSearches(detailed.map(item => item.query).slice(0, MAX_RECENT_SEARCHES));
      setSelectedSuggestionIndex(-1);
    }
  }, [showSearchSuggestions]);

  // Sync detailed and recent searches automatically if updated anywhere
  useEffect(() => {
    const handleSync = () => {
      const detailed = getStoredDetailedSearches();
      setDetailedSearches(detailed);
      setRecentSearches(detailed.map(item => item.query).slice(0, MAX_RECENT_SEARCHES));
    };
    window.addEventListener('videx_detailed_searches_updated', handleSync);
    window.addEventListener('videx_pinned_searches_updated', handleSync);
    window.addEventListener('videx_recent_searches_updated', handleSync);
    window.addEventListener('videx_search_analytics_updated', handleSync);
    window.addEventListener('videx_search_history_cleared', handleSync);
    return () => {
      window.removeEventListener('videx_detailed_searches_updated', handleSync);
      window.removeEventListener('videx_pinned_searches_updated', handleSync);
      window.removeEventListener('videx_recent_searches_updated', handleSync);
      window.removeEventListener('videx_search_analytics_updated', handleSync);
      window.removeEventListener('videx_search_history_cleared', handleSync);
    };
  }, []);

  // Real-time suggestions extracted dynamically from categorized searches, video titles, tags, channels
  const suggestions = useMemo<SearchSuggestionItem[]>(() => {
    const q = searchQuery.trim().toLowerCase();

    // Case 1: Empty search query - Show categorized recent queries (Pinned, Recent Today, Most Frequent, Trending, or All)
    if (!q) {
      const items: SearchSuggestionItem[] = [];

      if (selectedRecentCategory === 'trending') {
        return trendingTopics.map((t, idx) => ({
          id: `trend-topic-tab-${idx}-${t.id}`,
          type: 'trending' as const,
          text: t.topic,
          badge: t.urgency === 'breaking' ? 'Breaking Topic' : 'Trending News',
          category: t.category,
          count: t.searchCount,
        }));
      }

      let sourceList: DetailedSearchQuery[] = [];
      if (selectedRecentCategory === 'pinned') {
        sourceList = pinnedQueries;
      } else if (selectedRecentCategory === 'today') {
        sourceList = todayQueries;
      } else if (selectedRecentCategory === 'frequent') {
        sourceList = frequentQueries;
      } else {
        // 'all': Pinned queries at the top, then remaining recent queries
        const pinned = detailedSearches.filter(i => i.isPinned);
        const unpinned = detailedSearches.filter(i => !i.isPinned);
        sourceList = [...pinned, ...unpinned];
      }

      sourceList.slice(0, 16).forEach((item, idx) => {
        items.push({
          id: `recent-det-${idx}-${item.query}`,
          type: 'history',
          text: item.query,
          badge: item.isPinned
            ? 'Pinned'
            : selectedRecentCategory === 'today'
            ? 'Recent Today'
            : selectedRecentCategory === 'frequent'
            ? 'Most Frequent'
            : 'Recent',
          count: item.count,
          lastSearchedAt: item.lastSearchedAt,
          isPinned: item.isPinned,
        });
      });

      // Add top trending topics and tags on 'all' view
      if (selectedRecentCategory === 'all') {
        const topTrends: SearchSuggestionItem[] = trendingTopics.slice(0, 4).map((t, idx) => ({
          id: `trend-topic-all-${idx}-${t.id}`,
          type: 'trending' as const,
          text: t.topic,
          badge: t.urgency === 'breaking' ? 'Breaking Topic' : 'Trending News',
          category: t.category,
          count: t.searchCount,
        }));

        const tagCountMap = new Map<string, number>();
        videos.forEach((v) => {
          (v.tags || []).forEach((t) => {
            const clean = t.replace(/^#/, '').trim();
            if (clean && clean.length > 2) {
              tagCountMap.set(clean, (tagCountMap.get(clean) || 0) + 1);
            }
          });
        });

        const topTags = Array.from(tagCountMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([tag, count], idx) => ({
            id: `trend-${idx}-${tag}`,
            type: 'tag' as const,
            text: tag,
            tag: tag,
            count,
            badge: 'Trending Tag',
          }));

        return [...items, ...topTrends, ...topTags];
      }

      return items;
    }

    // Case 2: Active query - Auto-complete dropdown suggesting previously searched terms AND trending news topics
    const items: SearchSuggestionItem[] = [];
    const seenTexts = new Set<string>();

    // 1. Previously Searched Terms from localStorage (prioritized for quick 1-click re-run)
    detailedSearches.forEach((rec, idx) => {
      const lower = rec.query.toLowerCase();
      if (lower.includes(q) && !seenTexts.has(lower) && items.length < 4) {
        seenTexts.add(lower);
        items.push({
          id: `recent-match-${idx}-${lower}`,
          type: 'history',
          text: rec.query,
          badge: rec.isPinned ? 'Pinned' : 'Recent Search',
          count: rec.count,
          lastSearchedAt: rec.lastSearchedAt,
          isPinned: rec.isPinned,
        });
      }
    });

    // 2. Debounced Trending News Topics from Firestore / Local Cache
    const activeTrendingSource = debouncedTrendingResults.length > 0 ? debouncedTrendingResults : trendingTopics;
    activeTrendingSource.forEach((t, idx) => {
      const lower = t.topic.toLowerCase();
      const catLower = (t.category || '').toLowerCase();
      if ((!q || lower.includes(q) || catLower.includes(q)) && !seenTexts.has(lower) && items.length < 8) {
        seenTexts.add(lower);
        items.push({
          id: `debounced-trending-${idx}-${t.id}`,
          type: 'trending',
          text: t.topic,
          badge: t.urgency === 'breaking' ? 'Breaking Topic' : 'Trending News',
          category: t.category,
          count: t.searchCount,
        });
      }
    });

    // 2. Matched Tags from Videos
    const tagStats = new Map<string, { count: number; raw: string }>();
    videos.forEach((v) => {
      (v.tags || []).forEach((tag) => {
        const clean = tag.replace(/^#/, '').trim();
        if (!clean) return;
        const lower = clean.toLowerCase();
        if (lower.includes(q)) {
          const existing = tagStats.get(lower);
          if (existing) {
            existing.count += 1;
          } else {
            tagStats.set(lower, { count: 1, raw: clean });
          }
        }
      });
    });

    const sortedTags = Array.from(tagStats.entries()).sort((a, b) => {
      const aPrefix = a[0].startsWith(q);
      const bPrefix = b[0].startsWith(q);
      if (aPrefix && !bPrefix) return -1;
      if (!aPrefix && bPrefix) return 1;
      return b[1].count - a[1].count;
    });

    sortedTags.forEach(([lower, { count, raw }]) => {
      if (!seenTexts.has(lower) && items.length < 8) {
        seenTexts.add(lower);
        items.push({
          id: `tag-${lower}`,
          type: 'tag',
          text: raw,
          tag: raw,
          count,
          badge: 'Tag',
        });
      }
    });

    // 2. Matched Video Titles
    const titleMatches: Array<{ video: Video; isPrefix: boolean }> = [];
    videos.forEach((v) => {
      if (!v.title) return;
      const titleLower = v.title.toLowerCase();
      if (titleLower.includes(q)) {
        titleMatches.push({
          video: v,
          isPrefix: titleLower.startsWith(q),
        });
      }
    });

    // Sort prefix title matches first, then by view count
    titleMatches.sort((a, b) => {
      if (a.isPrefix && !b.isPrefix) return -1;
      if (!a.isPrefix && b.isPrefix) return 1;
      return (b.video.viewsCount || 0) - (a.video.viewsCount || 0);
    });

    titleMatches.forEach(({ video }) => {
      const lower = video.title.toLowerCase();
      if (!seenTexts.has(lower) && items.length < 8) {
        seenTexts.add(lower);
        items.push({
          id: `video-${video.id}`,
          type: 'title',
          text: video.title,
          video,
          badge: 'Video Title',
        });
      }
    });

    // 3. Matched Channel Names
    channels.forEach((ch) => {
      if (!ch.name) return;
      const nameLower = ch.name.toLowerCase();
      const handleLower = (ch.handle || '').toLowerCase();
      if ((nameLower.includes(q) || handleLower.includes(q)) && !seenTexts.has(nameLower) && items.length < 8) {
        seenTexts.add(nameLower);
        items.push({
          id: `channel-${ch.id}`,
          type: 'channel',
          text: ch.name,
          channel: ch,
          badge: 'Channel',
        });
      }
    });

    return items.slice(0, 10);
  }, [searchQuery, videos, channels, detailedSearches, selectedRecentCategory, pinnedQueries, todayQueries, frequentQueries, debouncedTrendingResults]);

  const handleTogglePinItem = (e: React.MouseEvent, termToPin: string) => {
    e.preventDefault();
    e.stopPropagation();
    const { isPinned, updated } = togglePinSearch(termToPin);
    setDetailedSearches(updated);
    setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: isPinned
          ? `📌 Pinned "${termToPin}" for quick access`
          : `Unpinned "${termToPin}"`,
      })
    );
  };

  const handleRerunRecentSearch = (term: string, e?: React.MouseEvent | React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const clean = term.trim();
    if (!clean) return;

    const updated = persistDetailedRecentSearch(clean);
    setDetailedSearches(updated);
    setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
    setSearchQuery(clean);
    setShowSearchSuggestions(false);
    setSelectedSuggestionIndex(-1);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: `🔄 Re-running search: "${clean}"`,
      })
    );
    onNavigate('home');
    if (onSearchSubmit) {
      const dummyEvent = { preventDefault: () => {} } as React.FormEvent;
      onSearchSubmit(dummyEvent, clean);
    }
  };

  const handleSelectSuggestionItem = (item: SearchSuggestionItem, e?: React.MouseEvent | React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const updated = persistDetailedRecentSearch(item.text);
    setDetailedSearches(updated);
    setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
    setShowSearchSuggestions(false);
    setSelectedSuggestionIndex(-1);

    if (item.type === 'history' || item.type === 'trending') {
      handleRerunRecentSearch(item.text, e);
      return;
    }

    if (item.type === 'channel' && item.channel) {
      onSelectChannel(item.channel.id);
      setSearchQuery('');
    } else if (item.type === 'title' && item.video && onSelectVideo) {
      setSearchQuery(item.text);
      onSelectVideo(item.video);
    } else {
      setSearchQuery(item.text);
      onNavigate('home');
      if (onSearchSubmit) {
        const dummyEvent = { preventDefault: () => {} } as React.FormEvent;
        onSearchSubmit(dummyEvent, item.text);
      }
    }
  };

  const handleRemoveHistoryItem = (e: React.MouseEvent, termToRemove: string) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = removeDetailedRecentSearch(termToRemove);
    setDetailedSearches(updated);
    setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
  };

  const handleClearAllHistory = (keepPinned: boolean = true) => {
    const updated = clearDetailedRecentSearches(keepPinned);
    setDetailedSearches(updated);
    setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: keepPinned ? 'Cleared recent searches (pinned queries kept)' : 'Personal search history cleared from local storage',
      })
    );
  };

  const handleClearSearchHistory = () => {
    const updated = clearDetailedRecentSearches(false);
    setDetailedSearches(updated);
    setRecentSearches([]);
    window.dispatchEvent(
      new CustomEvent('videx_show_toast', {
        detail: 'Personal search history cleared from local storage',
      })
    );
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSearchSuggestions || suggestions.length === 0) {
      if (e.key === 'ArrowDown') {
        setShowSearchSuggestions(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestionItem(suggestions[selectedSuggestionIndex], e);
      } else {
        if (searchQuery.trim()) {
          const updated = persistDetailedRecentSearch(searchQuery);
          setDetailedSearches(updated);
          setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
        }
        setShowSearchSuggestions(false);
      }
    } else if (e.key === 'Escape') {
      setShowSearchSuggestions(false);
      setSelectedSuggestionIndex(-1);
    }
  };

  const renderHighlightedMatch = (text: string, query: string) => {
    if (!query.trim()) return <span className="truncate">{text}</span>;
    const q = query.trim();
    const index = text.toLowerCase().indexOf(q.toLowerCase());
    if (index === -1) return <span className="truncate">{text}</span>;

    const before = text.substring(0, index);
    const match = text.substring(index, index + q.length);
    const after = text.substring(index + q.length);

    return (
      <span className="truncate">
        <span>{before}</span>
        <span className="font-extrabold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-0.5 rounded">
          {match}
        </span>
        <span>{after}</span>
      </span>
    );
  };

  const currentUserName = currentUser?.displayName || (localProfileName && localProfileName !== 'West Godavari' && localProfileName !== 'Tadepalligudem' ? localProfileName : 'Citizen Reporter');
  const currentUserAvatar = currentUser?.photoURL || (localProfileAvatar && localProfileAvatar !== DEFAULT_AVATAR ? localProfileAvatar : '');

  return (
    <header
      className={`sticky top-0 w-full z-50 flex items-center justify-between h-[64px] px-4 bg-zinc-300 dark:bg-zinc-950 backdrop-blur-md border-b-2 border-zinc-400 dark:border-zinc-700 text-zinc-900 dark:text-white transition-colors ${
        isHeaderScrolled ? 'shadow-md border-zinc-500 dark:border-zinc-600 bg-zinc-350 dark:bg-black' : 'shadow-xs border-zinc-400 dark:border-zinc-700'
      }`}
    >
      {/* Left section: Logo & Filters Button */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">


        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 cursor-pointer select-none group ml-0.5 sm:ml-1 shrink-0"
          title="Videx News - Home"
        >
          <VidexLogoIcon className="w-9 h-9 sm:w-10 sm:h-10 shadow-md rounded-xl overflow-hidden group-hover:scale-105 transition-transform shrink-0" borderColor="#000000" />
          <div className="relative inline-flex items-center">
            <span 
              className="text-[21px] sm:text-[28px] md:text-[32px] font-black tracking-tight text-[#00008B] dark:text-[#5c7cfa] font-sans inline-block leading-none"
              style={{ 
                transform: 'scaleY(1.3)', 
                transformOrigin: 'left center',
                textShadow: '0.5px 0.5px 0px rgba(255,255,255,0.8), -0.5px -0.5px 0px rgba(255,255,255,0.8), 0.5px -0.5px 0px rgba(255,255,255,0.8), -0.5px 0.5px 0px rgba(255,255,255,0.8)'
              }}
            >
              Videx News
            </span>
            <span 
              className="ml-0.5 sm:ml-1 self-start -mt-1.5 sm:-mt-2 w-[19px] h-[19px] sm:w-[22px] sm:h-[22px] rounded-full border-[0.75px] border-red-600 dark:border-red-500 text-red-600 dark:text-red-500 flex items-center justify-center text-[9px] sm:text-[11px] font-black select-none shrink-0"
              title={`Videx News Edition: ${userCountry || 'IN'}`}
            >
              {userCountry || 'IN'}
            </span>
          </div>
        </div>

        {/* Header Category Filters Dropdown (Always displayed in Header) */}
        {onSelectCategory && (
          <div className="flex items-center gap-1.5 ml-1 sm:ml-2 pl-2 sm:pl-3 border-l border-zinc-400 dark:border-zinc-700 shrink-0">
            <div className="relative">
              <select
                id="header-category-dropdown-filter"
                aria-label="Filter videos by category"
                value={selectedCategory && selectedCategory !== 'All' ? selectedCategory : 'All Categories'}
                onChange={(e) => {
                  const val = e.target.value;
                  onSelectCategory(val === 'All Categories' ? 'All' : val);
                }}
                className="bg-white/90 dark:bg-zinc-900/90 text-zinc-900 dark:text-white rounded-xl pl-2.5 sm:pl-3 pr-7 sm:pr-8 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer appearance-none transition-all shadow-xs border border-zinc-300 dark:border-zinc-700 max-w-[120px] sm:max-w-[170px] truncate"
              >
                {(() => {
                  const cats = new Set<string>();
                  if (categories && Array.isArray(categories)) {
                    categories.forEach((c) => {
                      if (c && c !== 'All' && c !== 'All Categories') cats.add(c.trim());
                    });
                  }
                  (videos || []).forEach((v) => {
                    if (v.category && v.category.trim().length > 0 && v.category !== 'All' && v.category !== 'All Categories') {
                      cats.add(v.category.trim());
                    }
                  });
                  const sorted = Array.from(cats).sort();
                  const list = ['All Categories', ...sorted];
                  return list.map((cat) => (
                    <option key={cat} value={cat} className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white py-1">
                      {cat}
                    </option>
                  ));
                })()}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        )}

      </div>

      {/* Middle section: Search Bar */}
      <div className="flex items-center justify-center flex-1 min-w-0 max-w-3xl mx-2 sm:mx-4 gap-2 sm:gap-3">
        <div className="relative flex items-center flex-1 min-w-0 max-w-lg">
        <form
          onSubmit={(e) => {
            if (searchQuery.trim()) {
              const updated = persistDetailedRecentSearch(searchQuery);
              setDetailedSearches(updated);
              setRecentSearches(updated.map(i => i.query).slice(0, MAX_RECENT_SEARCHES));
            }
            setShowSearchSuggestions(false);
            onSearchSubmit(e);
          }}
          className="flex items-center w-full"
        >
          <div className="relative flex items-center w-full">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              onBlur={() => {
                // Short timeout to allow click event on dropdown items to fire
                setTimeout(() => setShowSearchSuggestions(false), 250);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search videos, channels, or topics..."
              className="w-full h-9 pl-4 pr-11 text-sm bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded-l-full focus:outline-none focus:border-blue-500 dark:focus:border-blue-500 transition-colors placeholder:text-zinc-500 dark:placeholder:text-zinc-400"
              id="input-main-search"
              autoComplete="off"
            />
            {Boolean(searchQuery && searchQuery.length > 0) && (
              <button
                type="button"
                id="btn-clear-search"
                title="Clear search query"
                aria-label="Clear search query"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setSearchQuery('');
                  if (searchInputRef.current) {
                    searchInputRef.current.focus();
                  }
                }}
                className="absolute right-3 p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all flex items-center justify-center cursor-pointer active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="h-9 px-5 bg-zinc-100 dark:bg-zinc-800 border border-l-0 border-zinc-300 dark:border-zinc-700 rounded-r-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            id="btn-submit-search"
          >
            <Search className="w-4.5 h-4.5" />
          </button>
        </form>

        <button
          onClick={onVoiceSearchOpen}
          className="ml-1 sm:ml-3 p-1 hidden sm:flex bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full text-zinc-700 dark:text-zinc-200 transition-colors shrink-0"
          title="Search with voice"
          id="btn-voice-search"
        >
          <Mic className="w-5 h-5" />
        </button>

        {/* Real-time search suggestions & recent searches dropdown */}
        {showSearchSuggestions && (
          <div
            onMouseDown={(e) => {
              // Prevent input blur when clicking inside the dropdown
              e.preventDefault();
            }}
            className="absolute top-[53px] left-0 right-0 sm:right-14 bg-white/98 dark:bg-zinc-900/98 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 overflow-hidden divide-y divide-zinc-100 dark:divide-zinc-800/80 animate-in fade-in zoom-in-95 duration-150"
            id="search-suggestions-dropdown"
          >
            {/* Header / Sub-bar */}
            <div className="px-4 py-2.5 bg-zinc-50/90 dark:bg-zinc-950/70 flex items-center justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-400 border-b border-zinc-100 dark:border-zinc-800/80">
              <span className="flex items-center gap-1.5">
                {searchQuery.trim() ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    <span>Search Suggestions ({suggestions.length})</span>
                  </>
                ) : selectedRecentCategory === 'trending' ? (
                  <>
                    <Flame className="w-3.5 h-3.5 text-red-500 fill-current" />
                    <span>Trending News Topics ({trendingTopics.length})</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                    <span>Recent Searches</span>
                    {detailedSearches.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                        {detailedSearches.length}
                      </span>
                    )}
                  </>
                )}
              </span>
              <div className="flex items-center gap-2">
                {detailedSearches.length > 0 && !searchQuery.trim() && (
                  <button
                    id="btn-clear-search-history"
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleClearSearchHistory();
                    }}
                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 px-2.5 py-1 rounded-lg border border-red-100 dark:border-red-900/30 active:scale-95 whitespace-nowrap"
                    title="Clear your personal search history stored in local storage"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Clear Search History</span>
                  </button>
                )}
                <span className="text-[11px] font-normal text-zinc-400 dark:text-zinc-500 hidden sm:inline">
                  ↑↓ Navigate • ↵ Select
                </span>
              </div>
            </div>

            {/* Categorized Filter Tabs (Only shown when browsing without active query) */}
            {!searchQuery.trim() && detailedSearches.length > 0 && (
              <div className="px-3 py-2 bg-zinc-100/70 dark:bg-zinc-950/60 border-b border-zinc-200/70 dark:border-zinc-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedRecentCategory('all');
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selectedRecentCategory === 'all'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700/60'
                  }`}
                >
                  <span>All</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    selectedRecentCategory === 'all' ? 'bg-white/20 text-white' : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-500'
                  }`}>
                    {detailedSearches.length}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedRecentCategory('pinned');
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selectedRecentCategory === 'pinned'
                      ? 'bg-amber-500 text-blue-950 font-bold shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700/60'
                  }`}
                  title="Pinned queries for quick access"
                >
                  <Pin className={`w-3.5 h-3.5 ${selectedRecentCategory === 'pinned' ? 'fill-current' : 'text-amber-500'}`} />
                  <span>Pinned</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    selectedRecentCategory === 'pinned' ? 'bg-black/20 text-blue-950' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                  }`}>
                    {pinnedQueries.length}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedRecentCategory('today');
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selectedRecentCategory === 'today'
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700/60'
                  }`}
                  title="Queries searched today"
                >
                  <Clock className={`w-3.5 h-3.5 ${selectedRecentCategory === 'today' ? 'text-white' : 'text-emerald-500'}`} />
                  <span>Recent Today</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    selectedRecentCategory === 'today' ? 'bg-white/20 text-white' : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  }`}>
                    {todayQueries.length}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedRecentCategory('frequent');
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selectedRecentCategory === 'frequent'
                      ? 'bg-orange-600 text-white font-bold shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700/60'
                  }`}
                  title="Most frequently searched queries"
                >
                  <Flame className={`w-3.5 h-3.5 ${selectedRecentCategory === 'frequent' ? 'fill-current text-white' : 'text-orange-500 fill-current'}`} />
                  <span>Most Frequent</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    selectedRecentCategory === 'frequent' ? 'bg-white/20 text-white' : 'bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300'
                  }`}>
                    {frequentQueries.length}
                  </span>
                </button>

                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedRecentCategory('trending');
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selectedRecentCategory === 'trending'
                      ? 'bg-red-600 text-white font-bold shadow-xs'
                      : 'bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200/80 dark:border-zinc-700/60'
                  }`}
                  title="Trending news topics from Firestore & local cache"
                >
                  <Flame className={`w-3.5 h-3.5 ${selectedRecentCategory === 'trending' ? 'fill-current text-white' : 'text-red-500 fill-current'}`} />
                  <span>Trending</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    selectedRecentCategory === 'trending' ? 'bg-white/20 text-white' : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                  }`}>
                    {trendingTopics.length}
                  </span>
                </button>
              </div>
            )}

            {/* Empty state per category */}
            {!searchQuery.trim() && suggestions.length === 0 && (
              <div className="px-4 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400 flex flex-col items-center justify-center gap-2 bg-zinc-50/50 dark:bg-zinc-950/30">
                {selectedRecentCategory === 'pinned' ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-1">
                      <Pin className="w-5 h-5 fill-current" />
                    </div>
                    <span className="font-bold text-sm text-zinc-700 dark:text-zinc-200">No Pinned Queries Yet</span>
                    <p className="text-xs max-w-xs text-zinc-500 dark:text-zinc-400">
                      Click the pin icon beside any recent query in the list to pin it for quick 1-click access.
                    </p>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSelectedRecentCategory('all');
                      }}
                      className="mt-1 px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      View All Recent Searches
                    </button>
                  </>
                ) : selectedRecentCategory === 'today' ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1">
                      <Clock className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-sm text-zinc-700 dark:text-zinc-200">No Searches Today</span>
                    <p className="text-xs max-w-xs text-zinc-500 dark:text-zinc-400">
                      Queries you search today will automatically appear here for quick access.
                    </p>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSelectedRecentCategory('all');
                      }}
                      className="mt-1 px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      View All Recent Searches
                    </button>
                  </>
                ) : selectedRecentCategory === 'all' ? (
                  <>
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-1">
                      <Clock className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-sm text-zinc-700 dark:text-zinc-200">Search History is Clean</span>
                    <p className="text-xs max-w-xs text-zinc-500 dark:text-zinc-400">
                      Your search history has been cleared from local storage. Recent searches will appear here for fast access.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center mb-1">
                      <Flame className="w-5 h-5 fill-current" />
                    </div>
                    <span className="font-bold text-sm text-zinc-700 dark:text-zinc-200">No Frequent Searches</span>
                    <p className="text-xs max-w-xs text-zinc-500 dark:text-zinc-400">
                      Searches you repeat frequently will be ranked and highlighted here.
                    </p>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSelectedRecentCategory('all');
                      }}
                      className="mt-1 px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      View All Recent Searches
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="max-h-[380px] overflow-y-auto py-1 divide-y divide-zinc-50 dark:divide-zinc-800/40">
              {suggestions.map((item, idx) => {
                const isSelected = selectedSuggestionIndex === idx;
                return (
                  <div
                    key={item.id}
                    onMouseDown={(e) => handleSelectSuggestionItem(item, e)}
                    onMouseEnter={() => setSelectedSuggestionIndex(idx)}
                    className={`flex items-center justify-between px-3.5 py-2.5 cursor-pointer transition-colors group ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100'
                        : 'hover:bg-zinc-100/90 dark:hover:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                      {/* Icon depending on type */}
                      {item.type === 'history' ? (
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                          item.isPinned
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 ring-1 ring-amber-400/50'
                            : 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 group-hover:scale-105'
                        }`}>
                          {item.isPinned ? (
                            <Pin className="w-4 h-4 fill-current rotate-45 text-amber-500" />
                          ) : (
                            <Clock className="w-4 h-4" />
                          )}
                        </div>
                      ) : item.type === 'trending' ? (
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500/15 via-orange-500/10 to-amber-500/15 dark:from-red-950/70 dark:via-orange-950/50 dark:to-amber-950/60 flex items-center justify-center shrink-0 text-red-600 dark:text-red-400 border border-red-200/60 dark:border-red-900/50 group-hover:scale-105 transition-transform shadow-2xs">
                          <Flame className="w-4 h-4 text-red-600 dark:text-red-400 fill-current animate-pulse" />
                        </div>
                      ) : item.type === 'tag' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
                          <Tag className="w-4 h-4" />
                        </div>
                      ) : item.type === 'title' ? (
                        item.video ? (
                          <div className="relative w-10 h-7 rounded-md overflow-hidden shrink-0 bg-zinc-200 dark:bg-zinc-800">
                            <img
                              src={getVideoThumbnail(item.video.thumbnailUrl || item.video.thumbnail)}
                              onError={handleThumbnailError}
                              alt=""
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="w-3 h-3 text-white fill-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center shrink-0 text-red-600 dark:text-red-400">
                            <PlayCircle className="w-4 h-4" />
                          </div>
                        )
                      ) : item.type === 'channel' ? (
                        <div className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-950/40 flex items-center justify-center shrink-0 text-red-600 dark:text-red-400 font-bold text-sm select-none">
                          {item.channel?.name?.charAt(0) || 'C'}
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-400">
                          <Search className="w-4 h-4" />
                        </div>
                      )}

                      {/* Suggestion Text and Secondary Context */}
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-medium leading-tight truncate flex items-center gap-2">
                          <span className="truncate">{renderHighlightedMatch(item.text, searchQuery)}</span>
                          {item.isPinned && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9.5px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-300/40">
                              <Pin className="w-2.5 h-2.5 fill-current" />
                              Pinned
                            </span>
                          )}
                        </div>
                        {item.type === 'trending' && (
                          <div className="text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="flex items-center gap-1 font-bold text-red-600 dark:text-red-400">
                              <Flame className="w-2.5 h-2.5 fill-current" />
                              <span>{item.badge || 'Trending News'}</span>
                            </span>
                            {item.category && (
                              <>
                                <span>•</span>
                                <span className="font-medium text-zinc-500 dark:text-zinc-400">{item.category}</span>
                              </>
                            )}
                            {item.count && (
                              <>
                                <span>•</span>
                                <span>{item.count.toLocaleString()} searches</span>
                              </>
                            )}
                          </div>
                        )}
                        {item.type === 'history' && (
                          <div className="text-[11px] text-zinc-400 dark:text-zinc-500 flex items-center gap-2 mt-0.5">
                            {item.lastSearchedAt && (
                              <span className="flex items-center gap-1">
                                <span>{formatSearchTimestamp(item.lastSearchedAt)}</span>
                              </span>
                            )}
                            {Boolean(item.count && item.count > 1) && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-0.5 font-semibold text-zinc-500 dark:text-zinc-400">
                                  <Flame className="w-2.5 h-2.5 text-orange-500 fill-current" />
                                  <span>{item.count} searches</span>
                                </span>
                              </>
                            )}
                          </div>
                        )}
                        {item.type === 'title' && item.video && (
                          <div className="text-[12px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5 truncate">
                            <span>{item.video.channelName}</span>
                            <span>•</span>
                            <span>{item.video.duration}</span>
                          </div>
                        )}
                        {item.type === 'tag' && item.count && (
                          <div className="text-[12px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                            <Tag className="w-3 h-3" />
                            <span>{item.count} matching video{item.count > 1 ? 's' : ''}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right side badge / actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.type === 'history' ? (
                        <div className="flex items-center gap-1">
                          {/* Pin Query Button */}
                          <button
                            type="button"
                            id={`btn-pin-${item.id}`}
                            onMouseDown={(e) => handleTogglePinItem(e, item.text)}
                            onClick={(e) => handleTogglePinItem(e, item.text)}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer active:scale-90 ${
                              item.isPinned
                                ? 'bg-amber-400/20 text-amber-600 dark:text-amber-400 hover:bg-amber-400/30 ring-1 ring-amber-400/50'
                                : 'text-zinc-400 hover:text-amber-500 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                            title={item.isPinned ? `Unpin "${item.text}"` : `Pin "${item.text}" for quick access`}
                            aria-label={item.isPinned ? `Unpin ${item.text}` : `Pin ${item.text} for quick access`}
                          >
                            <Pin className={`w-3.5 h-3.5 ${item.isPinned ? 'fill-current text-amber-500' : ''}`} />
                          </button>

                          {/* Re-run Button */}
                          <button
                            type="button"
                            id={`btn-rerun-${item.id}`}
                            onMouseDown={(e) => handleRerunRecentSearch(item.text, e)}
                            onClick={(e) => handleRerunRecentSearch(item.text, e)}
                            className="px-2 py-0.5 text-xs font-semibold rounded-md bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/50 flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-2xs"
                            title={`Re-run search: "${item.text}"`}
                            aria-label={`Re-run search for ${item.text}`}
                          >
                            <RotateCcw className="w-3 h-3 text-blue-500 shrink-0" />
                            <span className="text-[11px] font-bold">Re-run</span>
                          </button>

                          {/* Remove Button */}
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleRemoveHistoryItem(e, item.text);
                            }}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                            className="p-1.5 rounded-full text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                            title={`Remove "${item.text}" from recent searches`}
                            aria-label={`Remove "${item.text}" from recent searches`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : item.type === 'trending' ? (
                        <div className="flex items-center gap-1.5">
                          {item.category && (
                            <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                              {item.category}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-bold bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 border border-red-200/60 dark:border-red-900/50 rounded-md transition-colors">
                            <Flame className="w-3 h-3 fill-current text-red-500 animate-pulse" />
                            <span>Trending</span>
                          </span>
                        </div>
                      ) : item.type === 'title' ? (
                        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 rounded-md">
                          <Play className="w-2.5 h-2.5 fill-current" />
                          Play Video
                        </span>
                      ) : item.type === 'tag' ? (
                        <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-md">
                          {(item.tag || item.text).replace(/^#/, '')}
                        </span>
                      ) : (
                        <ArrowUpLeft className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* Right section: Action Controls */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Go Live Button */}
        <button
          onClick={onOpenLive}
          className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center justify-center shadow-md shadow-red-600/30 transition-all cursor-pointer active:scale-95 shrink-0"
          title="Go Live Now • Start Live Broadcast Studio"
          id="btn-header-go-live"
        >
          <Radio className="w-4 h-4" />
        </button>

        {/* Refresh Feed Button */}
        <button
          onClick={handleRefreshClick}
          disabled={isRefreshing}
          className={`p-1 rounded-xl transition-all duration-300 active:scale-95 group flex items-center justify-center ${
            isRefreshing 
              ? 'text-indigo-600 bg-transparent cursor-wait' 
              : 'bg-transparent hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
          }`}
          title="Refresh latest news & feeds"
          aria-label="Refresh latest feeds"
          id="btn-header-refresh"
        >
          <RotateCw className={`w-[18px] h-[18px] transition-all duration-500 ${isRefreshing ? 'animate-spin text-indigo-600 dark:text-indigo-400' : 'group-hover:rotate-180'}`} />
        </button>

        {/* Scan QR Code to Install Mobile App */}
        <div className="relative shrink-0" ref={qrMenuRef}>
          <button
            type="button"
            onClick={() => {
              setShowQrMenu((prev) => !prev);
              setShowNotifications(false);
              setShowProfileMenu(false);
            }}
            className={`p-1 sm:px-2 sm:py-1 rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
              showQrMenu
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                : 'bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400'
            }`}
            title="Scan QR code to install the mobile app"
            aria-label="Scan QR code to install the mobile app"
            aria-expanded={showQrMenu}
            id="btn-header-qr-install"
          >
            <span className="hidden sm:inline-flex p-0.5 bg-white rounded-md border border-zinc-200 shrink-0">
              <QRCodeSVG
                value={mobileInstallUrl}
                size={24}
                level="L"
                includeMargin={false}
                bgColor="#FFFFFF"
                fgColor="#111827"
                title="Scan to install Videx News mobile app"
              />
            </span>
            <QrCode className="w-4 h-4 sm:hidden" />
          </button>

          {showQrMenu && (
            <div
              className="absolute right-0 mt-2 w-72 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 p-4 text-center text-zinc-900 dark:text-zinc-100"
              id="popover-header-qr-install"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-left">
                  <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-xs font-extrabold tracking-tight">Install Videx News App</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrMenu(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  aria-label="Close QR popup"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mb-3">
                Scan this QR code with your phone camera to open and install Videx News.
              </p>

              <div className="inline-flex p-2.5 bg-white rounded-xl border border-zinc-200 shadow-xs mb-3">
                <QRCodeSVG
                  value={mobileInstallUrl}
                  size={156}
                  level="M"
                  includeMargin={true}
                  bgColor="#FFFFFF"
                  fgColor="#111827"
                  title="Scan to install Videx News mobile app"
                />
              </div>

              <div className="text-[10px] text-zinc-500 dark:text-zinc-400 space-y-1 mb-3 text-left bg-zinc-50 dark:bg-zinc-800/70 rounded-xl p-2.5 border border-zinc-100 dark:border-zinc-700/60">
                <div>
                  <span className="font-bold text-zinc-700 dark:text-zinc-200">Android:</span> Open in Chrome &rarr; tap <em>Install App</em>
                </div>
                <div>
                  <span className="font-bold text-zinc-700 dark:text-zinc-200">iPhone:</span> Open in Safari &rarr; <em>Share</em> &rarr; <em>Add to Home Screen</em>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {isPwaInstallable && !isPwaInstalled && (
                  <button
                    type="button"
                    onClick={async () => {
                      await triggerPwaInstall();
                      setShowQrMenu(false);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install on This Device</span>
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyQrLink}
                    className="flex-1 py-1.5 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedQrLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  {onOpenAndroidAppModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowQrMenu(false);
                        onOpenAndroidAppModal();
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#000033] hover:bg-blue-950 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>App Guide</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
              setShowQrMenu(false);
            }}
            className="relative p-1.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors"
            id="btn-notifications"
          >
            <Bell className="w-5 h-5 sm:w-6 sm:h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 z-10 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-normal text-white bg-red-600 rounded-full border-2 border-white dark:border-zinc-900 shadow-sm pointer-events-none">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-700">
                <span className="font-semibold text-sm text-zinc-900 dark:text-white">Notifications</span>
                <div className="flex gap-3">
                  <span className="text-sm text-blue-600 dark:text-blue-400 font-medium cursor-pointer">
                    Mark all read
                  </span>
                  <span onClick={onClearAllNotifications} className="text-sm text-red-600 dark:text-red-400 font-medium cursor-pointer">
                    Clear All
                  </span>
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-700/50">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-sm text-zinc-500">No new notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (n.query) {
                          window.dispatchEvent(new CustomEvent('videx_perform_search', { detail: n.query }));
                        } else if (n.videoId) {
                          onSelectNotification(n.videoId);
                        }
                        setShowNotifications(false);
                      }}
                      className={`flex gap-3 p-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-700/50 transition-colors ${
                        n.isUnread ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="w-[47px] h-[47px] rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center font-extrabold text-lg shrink-0 select-none">
                        {n.channelName?.charAt(0) || 'N'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          {n.isGlobalImpact && (
                            <span className="px-1.5 py-0.2 rounded bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-0.5">
                              🌐 Global Impact
                            </span>
                          )}
                          {n.isUrgentOverride && !n.isGlobalImpact && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-0.5">
                              🚨 Urgent Alert
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2">
                          {n.title}
                        </p>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 block">
                          {n.timeAgo}
                        </span>
                      </div>
                      <img
                        src={getVideoThumbnail(n.thumbnailUrl)}
                        onError={handleThumbnailError}
                        alt="Thumbnail"
                        className="w-14 h-9 rounded object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  ))
                )}
              </div>


            </div>
          )}
        </div>



        {/* Header Sign In Button (Displayed when not signed in) */}
        {!isUserSignedIn && (
          <button
            id="btn-header-signin"
            onClick={() => {
              if (onOpenAuthModal) onOpenAuthModal('signin');
              else onSignInWithGoogle?.();
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold text-white bg-blue-900 hover:bg-blue-950 dark:bg-blue-800 dark:hover:bg-blue-900 shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
            title="Sign In with Google / Gmail"
          >
            <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            <span className="whitespace-nowrap font-bold">Sign In</span>
          </button>
        )}



        {/* User Profile Container (Displays User Image on header for signed-in status) */}
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          {isUserSignedIn && (
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
                setShowQrMenu(false);
              }}
              className="relative p-0.5 rounded-full hover:ring-2 hover:ring-blue-500 dark:hover:ring-blue-400 focus:outline-none transition-all cursor-pointer group active:scale-95 shrink-0"
              id="btn-profile-menu"
              title="Profile"
              aria-label="Open profile menu"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden ring-2 ring-emerald-500/80 shadow-sm bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center group-hover:scale-105 transition-transform">
                {currentUserAvatar ? (
                  <img
                    src={currentUserAvatar}
                    alt="Profile"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-xs sm:text-sm">
                    {currentUserName.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span
                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 shadow-xs"
                title="Online"
              />
            </button>
          )}

          {showProfileMenu && (
            <div className="absolute right-0 top-[53px] mt-2 w-64 sm:w-[18.2rem] bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-2xl shadow-2xl z-50 py-0 text-zinc-800 dark:text-zinc-200 text-sm overflow-hidden max-h-[85vh] overflow-y-auto">
              {isUserSignedIn ? null : (
                <div className="px-4 py-3 bg-amber-50/90 dark:bg-amber-950/60 border-b border-amber-200/80 dark:border-amber-800/60 space-y-2">
                  <button
                    type="button"
                    id="btn-menu-sign-in"
                    onClick={() => {
                      setShowProfileMenu(false);
                      if (onOpenAuthModal) onOpenAuthModal('signin');
                      else onSignInWithGoogle?.();
                    }}
                    className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In Now</span>
                  </button>
                </div>
              )}

              {/* User Account Info - Scaled to fit 25% reduced container */}
              <div 
                id="btn-user-profile-header-card"
                onClick={() => {
                  onNavigate('user-console');
                  setShowProfileMenu(false);
                }}
                className="flex items-start gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-700 cursor-pointer hover:bg-zinc-100/80 dark:hover:bg-zinc-700/50 transition-colors group relative"
                title="Click profile card to view account profile"
              >
                <div className="relative shrink-0 mt-0.5">
                  <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 shadow-md ring-2 ring-emerald-500/80 group-hover:scale-105 transition-transform">
                    {currentUserAvatar ? (
                      <img
                        src={currentUserAvatar}
                        alt="Profile"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-600 text-white font-black text-lg">
                        {currentUserName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span
                    className={`absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-800 ${
                      isUserSignedIn ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                    }`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="text-sm font-black text-zinc-900 dark:text-white truncate">
                      {currentUserName}
                    </p>
                    {isSessionAdFree && (
                      <span
                        id="header-profile-ad-free-badge"
                        title="Go Ad-Free session is active"
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 text-[9.5px] font-extrabold tracking-wide shrink-0"
                      >
                        <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                        <span>Ad-Free</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
                    {currentUser?.email || 'Citizen Account'}
                  </p>
                </div>
              </div>





                {/* Dark / Light Mode Toggle Button (Latest Style Segmented Switch) */}
                {toggleDarkMode && (
                  <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-850/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Appearance</span>
                    </div>

                    <div className="flex items-center bg-zinc-200/80 dark:bg-zinc-900 p-0.5 rounded-full border border-zinc-300/60 dark:border-zinc-700/80 shadow-inner">
                      <button
                        type="button"
                        onClick={() => {
                          if (isDarkMode && toggleDarkMode) toggleDarkMode();
                          setShowProfileMenu(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          !isDarkMode
                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                            : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                        title="Switch to Light Mode"
                      >
                        <Sun className="w-3 h-3 text-amber-500" />
                        <span>Light</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!isDarkMode && toggleDarkMode) toggleDarkMode();
                          setShowProfileMenu(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          isDarkMode
                            ? 'bg-zinc-800 text-white shadow-xs'
                            : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                        title="Switch to Dark Mode"
                      >
                        <Moon className="w-3 h-3 text-blue-400" />
                        <span>Dark</span>
                      </button>
                    </div>
                  </div>
                )}

              {/* Dashboard Section */}
              <div className="py-2 border-b border-zinc-200 dark:border-zinc-700">
                <div className="px-4 pb-1.5 flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-1.5">
                    Dashboard
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 rounded">
                    Activity Hub
                  </span>
                </div>

                <button
                  id="btn-user-dropdown-post-video"
                  type="button"
                  onClick={() => {
                    onOpenUpload('video');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Upload className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                    <span className="text-zinc-900 dark:text-white font-semibold text-[13.5px]">Post Video</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <VideoCreateHoverButton
                  id="btn-user-dropdown-video-create"
                  variant="dropdown"
                  label="Video Create"
                  onClick={() => {
                    setIsHeaderVideoSettingsOpen(true);
                    setShowProfileMenu(false);
                  }}
                />

                <button
                  id="btn-user-dropdown-video-posting"
                  type="button"
                  onClick={() => {
                    onNavigate('video-posting');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <PlusCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-zinc-900 dark:text-white font-medium text-[13.5px]">Video Posting</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                {!isSessionAdFree && (
                  <button
                    id="btn-user-dropdown-ad-space"
                    type="button"
                    onClick={() => {
                      if (onOpenAdSpace) onOpenAdSpace();
                      else onNavigate('adspace');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer group"
                    title="Ad Space & Sponsor Portal"
                  >
                    <div className="flex items-center gap-3">
                      <Megaphone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="text-zinc-900 dark:text-white font-medium text-[13.5px]">Ad Space</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      Sponsor
                    </span>
                  </button>
                )}

                <button
                  id="btn-user-dropdown-create-short"
                  onClick={() => {
                    onOpenUpload('short');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-900 dark:text-white font-medium text-[13.5px]">Create Short</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-300">
                    HOT
                  </span>
                </button>

















                <button
                  onClick={() => {
                    onNavigate('my-videos');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-900 dark:text-white font-medium text-[13.5px]">My Videos</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>




                <button
                  onClick={() => {
                    onNavigate('my-shorts');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-900 dark:text-white font-medium text-[13.5px]">My Shorts</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>






              </div>

              {/* Google Account & Contacts */}
              <div className="py-2 border-b border-zinc-200 dark:border-zinc-700">
                <button 
                  onClick={() => {
                    onNavigate('invite-contacts');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer"
                >
                  <span>Invite Gmail Contacts</span>
                </button>
              </div>




              <div className="py-2 border-b border-zinc-200 dark:border-zinc-700">
                <button
                  type="button"
                  id="header-menu-profile-settings"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent('videx_open_settings_modal', { detail: { tab: 'profile' } })
                    );
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="font-semibold text-zinc-900 dark:text-white text-[13.5px]">Profile Settings</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button
                  type="button"
                  id="header-menu-settings"
                  onClick={() => {
                    onNavigate('Settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Settings className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0" />
                    <span className="font-semibold text-zinc-900 dark:text-white text-[13.5px]">Settings</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button
                  type="button"
                  id="header-menu-channel-settings"
                  onClick={() => {
                    onNavigate('channel-settings');
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Tv className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                    <span className="font-semibold text-zinc-900 dark:text-white text-[13.5px]">Channel Settings</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>



                

                

                {/* Country, State & City Location Settings inside User Profile Menu */}
                <div
                  id="profile-location-settings-section"
                  className="px-4 py-2.5 mt-1 border-t border-zinc-100 dark:border-zinc-700/70 space-y-2 bg-zinc-50/70 dark:bg-zinc-900/40"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
                      <span>Location Filter</span>
                    </span>
                    {(selectedState !== 'all' || selectedCity !== 'all') && (
                      <button
                        type="button"
                        id="btn-profile-reset-location"
                        onClick={handleResetLocationFilters}
                        className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  {/* Country */}
                  <div className="space-y-1">
                    <label htmlFor="profile-country-dropdown" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                      Country
                    </label>
                    <select
                      id="profile-country-dropdown"
                      aria-label="Filter by Country"
                      value={userCountry}
                      onChange={(e) => handleCountrySelectChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                    >
                      {COUNTRIES.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name} ({country.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* State */}
                  <div className="space-y-1">
                    <label htmlFor="profile-state-dropdown" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                      State
                    </label>
                    <select
                      id="profile-state-dropdown"
                      aria-label="Filter by State"
                      value={selectedState}
                      onChange={(e) => handleStateSelectChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                    >
                      <option value="all">All States</option>
                      {availableStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* City */}
                  <div className="space-y-1">
                    <label htmlFor="profile-city-dropdown" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                      City
                    </label>
                    <select
                      id="profile-city-dropdown"
                      aria-label="Filter by City"
                      value={selectedCity}
                      onChange={(e) => handleCitySelectChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                    >
                      <option value="all">All Cities</option>
                      {availableCities.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="py-2">
                {isUserSignedIn && (
                  <div className="pt-1.5 mt-1.5 border-t border-zinc-200 dark:border-zinc-700">
                    <button 
                      onClick={() => {
                        onNavigate('Feedback');
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-700/60 transition-colors"
                    >
                      <span>Send feedback</span>
                    </button>
                    {onSignOut && (
                      <button 
                        id="btn-profile-bottom-signout"
                        onClick={() => {
                          onSignOut();
                          setShowProfileMenu(false);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors text-red-600 dark:text-red-400 font-semibold cursor-pointer"
                      >
                        <span>Sign out</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Properties (2) Modal for Builder Portfolio */}
      <SavedPropertiesModal
        isOpen={isSavedPropertiesOpen}
        onClose={() => setIsSavedPropertiesOpen(false)}
        onPostNewAd={() => {
          setIsSavedPropertiesOpen(false);
          onNavigate('sponsored-ad');
        }}
      />
      {/* 16:9 Video Create Settings Modal */}
      <VideoCreateSettingsModal
        isOpen={isHeaderVideoSettingsOpen}
        onClose={() => setIsHeaderVideoSettingsOpen(false)}
        currentUser={currentUser}
        channels={channels}
        onPublishVideo={(video) => {
          window.dispatchEvent(new CustomEvent('videx_show_toast', { detail: '🚀 Video created with 16:9 frame settings!' }));
        }}
        onOpenStudio={() => {
          onNavigate('studio');
        }}
      />
    </header>
  );
};
